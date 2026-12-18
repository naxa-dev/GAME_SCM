import { chooseAiAction } from '../ai/aiPlayer';
import { pxElementIcon, pxIcon, pxSkillIcon } from '../art/pixelIcons';
import { factionOf, type Faction } from '../art/factions';
import { bossLook, bossScene, renderCharacterSpriteHtml, renderFaceHtml, renderFieldUnitHtml } from '../art/svgArt';
import { SPRITE_HEIGHT } from '../art/spriteSizes';
import { bgm } from '../audio/bgm';
import { sfx } from '../audio/sfx';
import { getCard, MASTERS, SKILLS, TRIBES } from '../data/cards';
import {
  applyAction,
  canSlotAttack,
  getActiveTribes,
  getAttackTargets,
  getCreaturePlayOptions,
  getEffectiveAtk,
  getMasterSkillTargets,
  getSpellTargets,
  getValidMoves,
  hasSkill,
  isOccupied,
  newGame,
  predictAttack,
} from '../engine/gameEngine';
import type { Action, ElementType, GameEvent, GameState, MasterDef, StageDef } from '../types';
import { playBossAttack, playFactionHit, type BossKind } from './bossFx';
import { cardTypeLabel, gradeClass, renderCardDetailModalHtml, renderCardFace } from './cardHtml';
import { josa } from './josa';
import { playFx, preloadFx } from './fxSprites';
import { StagGuardian } from './stagGuardian';
import { PixelVfxLayer, projectileStyleForSpell, weaponStyleForMotif } from './pixelVfx';

export interface BattleResultPayload {
  won: boolean;
  draw: boolean;
  turns: number;
  stage?: StageDef;
}

export interface BattleConfig {
  playerName: string;
  playerMaster: MasterDef['id'];
  playerDeck: string[];
  enemyName: string;
  enemyMaster: MasterDef['id'];
  enemyDeck: string[];
  enemyHp?: number;
  enemyManaBonus?: number;
  difficulty: 'easy' | 'normal' | 'hard';
  stage?: StageDef;
  guardian?: StageDef['guardian'];
  enemySprite?: string;
  hasNextStage?: boolean;
  onFinish: (result: BattleResultPayload) => { rewardGold: number; firstClearBonus: number };
  onNextStage?: () => void;
  onGoShop?: () => void;
  onExit: () => void;
}

type UiSelection =
  | { kind: 'none' }
  | { kind: 'hand'; handIdx: number; sacPicked: number[] }
  | { kind: 'unit'; slot: number }
  | { kind: 'move'; from: number | null }
  | { kind: 'skill' };

/** The three drawn frames of every figure. */
type UnitPose = 'idle' | 'wind' | 'strike';

/** Half width / half height of a board tile and board metrics, in art pixels. */
const BOARD_GAP = 0.6;

/**
 * How far one step moves on screen, in art pixels. Wide screens use a true isometric grid;
 * phones held upright turn it steeper, so the board fills the height and figures stay apart.
 */
const GRID = {
  wide: { colX: 34, colY: 17, depthX: 34, depthY: 17, width: 258 },
  tall: { colX: 41, colY: 17, depthX: 17, depthY: 41, width: 214 },
};

type LayoutMode = 'portrait' | 'mobile-landscape' | 'desktop';

function detectLayoutMode(): LayoutMode {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (h > w * 1.02) return 'portrait';
  if (h <= 540) return 'mobile-landscape';
  return 'desktop';
}

export class BattleController {
  private root: HTMLElement;
  private domLayer: HTMLElement;
  private battleShell: HTMLElement;
  private vfx: PixelVfxLayer;
  private cfg: BattleConfig;
  private state: GameState;
  private sel: UiSelection = { kind: 'none' };
  private busy = false;
  private destroyed = false;
  private fastMode = false;
  private modalCardId: string | null = null;
  private message = '';
  private finishReported = false;
  /** Numbers live above the board, so redrawing the board never wipes them. */
  private floatLayer: HTMLElement;
  private recentFloats = new Map<string, number>();
  /** Blows already shown at the moment they connected. */
  private landed = new WeakSet<GameEvent>();
  private rewardSummary: { rewardGold: number; firstClearBonus: number } | null = null;
  private layoutMode: LayoutMode = 'portrait';
  private onResizeBound: () => void;
  private battleLog: string[] = [];
  private showLog = false;
  private guardian: StagGuardian | null = null;
  private sceneEl: HTMLElement;
  private sceneName = '';
  private firstSeen = new Map<number, number>();
  /** Kept because an attacker may already be gone when its attack is reported. */
  private lastAttacker = '생물';
  /** A boss stays off the board until its arrival has played. */
  private arriving: { side: 0 | 1; slot: number } | null = null;
  private confirmExit = false;
  private kingTurn = -1;
  private dockClosedAt = -1e9;
  private handMovedAt = -1e9;
  private handSize = -1;
  /** Damage already in the state but not yet shown, so numbers drop when the blow is seen. */
  private pending = new Map<string, number>();
  /** Boss whose backdrop is showing: the last UR creature that arrived and still stands. */
  private lastBoss: { side: 0 | 1; cardId: string } | null = null;
  /** Screen pixels per art pixel, and the centre of the player's back-left tile. */
  private px = 2;
  private origin = { x: 0, y: 0 };
  private shellSize = { w: 1, h: 1 };

  constructor(root: HTMLElement, cfg: BattleConfig) {
    this.root = root;
    this.cfg = cfg;
    this.layoutMode = detectLayoutMode();

    const { state } = newGame({
      players: [
        { name: cfg.playerName, masterId: cfg.playerMaster, deck: cfg.playerDeck },
        {
          name: cfg.enemyName,
          masterId: cfg.enemyMaster,
          deck: cfg.enemyDeck,
          hp: cfg.enemyHp,
          manaBonus: cfg.enemyManaBonus ?? 0,
        },
      ],
      first: Math.random() < 0.5 ? 0 : 1,
    });
    this.state = state;

    this.root.innerHTML = `<div class="scm-battle"><div class="scm-dom-layer"></div></div>`;
    this.battleShell = this.root.querySelector('.scm-battle') as HTMLElement;
    this.domLayer = this.root.querySelector('.scm-dom-layer') as HTMLElement;
    this.sceneEl = document.createElement('div');
    this.sceneEl.className = 'battle-scene';
    this.sceneEl.innerHTML = '<i></i><i></i>';
    this.battleShell.prepend(this.sceneEl);
    this.floatLayer = document.createElement('div');
    this.floatLayer.className = 'float-layer';
    this.battleShell.appendChild(this.floatLayer);
    preloadFx();
    this.vfx = new PixelVfxLayer(this.battleShell);
    if (cfg.guardian === 'stag') this.guardian = new StagGuardian();
    this.measureBoard();

    this.onResizeBound = () => {
      if (this.destroyed) return;
      const nextMode = detectLayoutMode();
      this.vfx.syncSize(this.battleShell);
      const modeChanged = nextMode !== this.layoutMode;
      this.layoutMode = nextMode;
      this.measureBoard();
      if (modeChanged) this.render();
      else this.placeCells();
    };
    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('orientationchange', this.onResizeBound);

    const suffix = this.layoutMode === 'portrait' ? 'tall' : 'wide';
    for (const id of new Set([...cfg.playerDeck, ...cfg.enemyDeck])) {
      const scene = bossScene(getCard(id).motif);
      if (scene) new Image().src = `./assets/scenes/${scene}_${suffix}.png`;
    }

    this.message = state.cur === 0 ? '카드를 터치해 소환하거나 캐릭터를 터치하세요' : `${cfg.enemyName}의 선공입니다...`;
    this.render();

    if (this.guardian) {
      void this.showBossArrival('b_stag', 'stag', cfg.enemyName, cfg.stage?.quote ?? '만 개의 촛불이 깨어난다', 'el-water opening', 2100);
    } else if (cfg.stage) {
      this.showCutin(`${cfg.stage.name}: "${cfg.stage.quote}"`, 'normal', 1550);
    } else {
      this.showTurnBanner(state.cur === 0);
    }

    if (this.state.cur === 1) {
      this.runAiTurn();
    }
  }

  public destroy() {
    this.destroyed = true;
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('orientationchange', this.onResizeBound);
    this.guardian?.destroy();
    this.vfx.destroy();
  }

  /** Fits the isometric board to the screen so that tiles always join up exactly. */
  private measureBoard() {
    const w = this.battleShell.clientWidth || 1;
    const h = this.battleShell.clientHeight || 1;
    const boss = this.guardian !== null;
    const tall = this.layoutMode === 'portrait';
    const grid = tall ? GRID.tall : GRID.wide;
    const fit = tall ? Math.min((w - 4) / grid.width, h / 400) : Math.min(w / 330, h / (boss ? 282 : 268));
    this.px = Math.max(1, Math.floor(fit * 8) / 8);
    const vw = w / this.px;
    const vh = h / this.px;
    // The origin is the centre of the player's back-left tile.
    this.origin = {
      x: (vw - grid.width) / 2 + 36,
      y: tall ? vh * 0.5 + 34 : 124 + (vh - 240) * (boss ? 0.8 : 0.45) + (boss ? 18 : 0),
    };
    this.shellSize = { w, h };
    this.battleShell.style.setProperty('--u', `${this.px}px`);
    this.vfx.artScale = this.px / 2.2;
  }

  private placeCells() {
    this.domLayer.querySelectorAll<HTMLElement>('.iso-cell, .iso-slab').forEach(el => {
      const { x, y } = this.isoPos(Number(el.dataset.side) as 0 | 1, Number(el.dataset.slot));
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
    });
    this.settleTags();
  }

  /** Stone tiles, back to front, under every figure. */
  private renderSlabs(): string {
    const tiles: { side: 0 | 1; slot: number; x: number; y: number }[] = [];
    for (const side of [0, 1] as const) {
      for (let slot = 0; slot < 6; slot++) tiles.push({ side, slot, ...this.isoPos(side, slot) });
    }
    return tiles
      .sort((a, b) => a.y - b.y)
      .map(
        t =>
          `<div class="iso-slab ${t.side === 1 ? 'foe' : ''} ${t.slot < 3 ? 'front' : ''}" data-side="${t.side}" data-slot="${t.slot}" style="left:${t.x}%;top:${t.y}%;"></div>`
      )
      .join('');
  }

  /** Centre of a tile in percent of the screen. Player lower-left, rival upper-right. */
  private isoPos(side: 0 | 1, slot: number): { x: number; y: number } {
    const g = this.layoutMode === 'portrait' ? GRID.tall : GRID.wide;
    const col = slot % 3;
    const isFront = slot < 3;
    const depth = side === 0 ? (isFront ? 1 : 0) : (isFront ? 2 : 3) + BOARD_GAP;
    // The player's board hangs a little lower so a clear gap separates the two sides.
    const x = (this.origin.x + g.depthX * depth + g.colX * col - (side === 0 ? 4 : 0)) * this.px;
    const y = (this.origin.y + g.colY * col - g.depthY * depth + (side === 0 ? 8 : 0)) * this.px;
    return { x: (x / this.shellSize.w) * 100, y: (y / this.shellSize.h) * 100 };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, this.fastMode ? Math.round(ms * 0.45) : ms));
  }

  private getCellEl(side: 0 | 1, slot: number): HTMLElement | null {
    return this.domLayer.querySelector(`.iso-cell[data-side="${side}"][data-slot="${slot}"]`);
  }

  private showCutin(text: string, variant: 'normal' | 'trap' | 'sac' = 'normal', duration = 1200) {
    const el = document.createElement('div');
    el.className = `cutin-banner ${variant}`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), this.fastMode ? Math.round(duration * 0.55) : duration);
  }

  /** Turns a creature has been on the board, counted by the screen only. */
  private turnsStanding(uid: number): number {
    if (!this.firstSeen.has(uid)) this.firstSeen.set(uid, this.state.turnNo);
    return this.state.turnNo - this.firstSeen.get(uid)!;
  }

  private setScene(name: string, atOnce = false) {
    if (name === this.sceneName) return;
    this.sceneName = name;
    const [front, back] = Array.from(this.sceneEl.children) as HTMLElement[];
    const next = front.classList.contains('on') ? back : front;
    const prev = next === front ? back : front;
    this.sceneEl.classList.toggle('instant', atOnce || !prev.style.backgroundImage);
    next.style.backgroundImage = `url('./assets/scenes/${name}.png')`;
    next.classList.add('on');
    prev.classList.remove('on');
  }

  /** Backdrop priority: standing UR boss, Stag King, land card, stage element. */
  private currentScene(): string {
    const suffix = this.layoutMode === 'portrait' ? 'tall' : 'wide';
    const standing = ([0, 1] as const).flatMap(side =>
      this.state.p[side].board.flatMap(u => (u && bossScene(getCard(u.cardId).motif) ? [{ side, cardId: u.cardId }] : []))
    );
    if (this.arriving) return this.sceneName || `neutral_${suffix}`;
    const boss = standing.find(u => u.side === this.lastBoss?.side && u.cardId === this.lastBoss?.cardId) ?? standing[0];
    if (this.guardian) return `b_stag_${suffix}`;
    if (boss) return `${bossScene(getCard(boss.cardId).motif)}_${suffix}`;
    // The first stage is a training ground, not a volcano
    const home = this.cfg.stage?.id === 'st1' ? 'neutral' : this.cfg.stage?.el ?? 'neutral';
    const el = this.state.land ? getCard(this.state.land.cardId).el : home;
    return `${el}_${suffix}`;
  }

  /** Shadow first, then light, then the name. Shared by every boss. */
  private async showBossArrival(scene: string, file: string, name: string, line: string, elCls: string, ms: number): Promise<void> {
    const dur = this.fastMode ? ms * 0.6 : ms;
    const suffix = this.layoutMode === 'portrait' ? 'tall' : 'wide';
    const el = document.createElement('div');
    el.className = `boss-arrival ${elCls}`;
    el.style.setProperty('--dur', String(dur));
    el.innerHTML = `
      <div class="ba-scene" style="background-image:url('./assets/scenes/${scene}_${suffix}.png')"></div>
      <img class="ba-figure" src="./assets/boss/${file}.png" alt="" />
      <div class="ba-title"><small>${line}</small><strong>${name}</strong></div>`;
    this.battleShell.appendChild(el);
    setTimeout(() => {
      if (this.destroyed) return;
      sfx.play('summonUR');
      this.triggerShake(true);
    }, dur * 0.34);
    setTimeout(() => {
      if (!this.destroyed && !this.guardian) this.setScene(`${scene}_${suffix}`, true);
    }, dur * 0.45);
    await new Promise(resolve => setTimeout(resolve, dur));
    el.remove();
  }

  private async showRarityDescent(cardId: string): Promise<void> {
    const def = getCard(cardId);
    if (def.rarity !== 'SR' && def.rarity !== 'UR') return;

    const scene = bossScene(def.motif);
    if (scene) {
      await this.showBossArrival(scene, scene.slice(2), def.name, def.flavor, `el-${def.el}`, 2000);
      return;
    }
    const overlay = document.createElement('div');
    overlay.className = `descent-overlay el-${def.el}`;
    overlay.innerHTML = `
      <div class="descent-ribbon">
        ${renderCharacterSpriteHtml(def.motif)}
        <div>
          <div class="descent-kicker">영웅 소환</div>
          <div class="descent-name">${def.name}</div>
          <div class="descent-sub">공격력 ${def.atk} · 체력 ${def.hp}</div>
        </div>
      </div>
    `;
    this.battleShell.appendChild(overlay);
    await this.delay(720);
    overlay.remove();
  }

  private showTurnBanner(isPlayer: boolean) {
    const el = document.createElement('div');
    el.className = `turn-banner ${isPlayer ? 'me' : 'opp'}`;
    el.innerHTML = `<span>${isPlayer ? '내 턴' : '상대 턴'}</span>`;
    this.battleShell.appendChild(el);
    setTimeout(() => el.remove(), this.fastMode ? 520 : 880);
  }

  private showFloat(side: 0 | 1, slot: number, text: string, cls: 'dmg' | 'super' | 'heal' | 'info', amount = 0) {
    const at = this.isoPos(side, slot);
    const key = `${side}:${slot}`;
    const stack = this.recentFloats.get(key) ?? 0;
    this.recentFloats.set(key, stack + 1);
    const pop = document.createElement('div');
    pop.className = `float-pop ${cls}`;
    pop.textContent = text;
    pop.style.left = `${at.x}%`;
    pop.style.top = `calc(${at.y}% - ${38 + stack * 15} * var(--u))`;
    if (amount) pop.style.fontSize = `${cls === 'super' ? Math.min(40 + amount * 2, 56) : Math.min(44 + amount * 3, 66)}px`;
    this.floatLayer.appendChild(pop);
    setTimeout(() => {
      pop.remove();
      this.recentFloats.set(key, Math.max(0, (this.recentFloats.get(key) ?? 1) - 1));
    }, 1050);
  }

  private holdDamage(events: GameEvent[]) {
    this.pending.clear();
    for (const ev of events) {
      if (ev.kind !== 'dmg' || this.landed.has(ev)) continue;
      const key = `${ev.side}:${ev.slot}`;
      this.pending.set(key, (this.pending.get(key) ?? 0) + ev.amount);
    }
  }

  /** Health as the player has seen it so far. */
  private shownHp(side: 0 | 1, slot: number, hp: number): number {
    return Math.max(0, hp) + (this.pending.get(`${side}:${slot}`) ?? 0);
  }

  /** The number, the recoil and the lost health appear together, on contact. */
  private landHits(events: GameEvent[], side: 0 | 1, slot?: number) {
    for (const ev of events) {
      if (ev.kind === 'triggerTrap') return;
      if ((ev.kind !== 'dmg' && ev.kind !== 'shieldBlock') || ev.side !== side || (slot !== undefined && ev.slot !== slot) || this.landed.has(ev)) continue;
      this.landed.add(ev);
      if (ev.kind === 'shieldBlock') {
        sfx.play('shield');
        this.getCellEl(side, ev.slot)?.querySelector('.shield-dome')?.classList.add('shatter');
        this.showFloat(side, ev.slot, '방어!', 'info');
      } else {
        sfx.play(ev.superEff ? 'superHit' : 'hit');
        this.showFloat(side, ev.slot, ev.superEff ? `약점 -${ev.amount}!` : `-${ev.amount}`, ev.superEff ? 'super' : 'dmg', ev.amount);
        if (slot === undefined) this.playBodyAnim(side, ev.slot, 'anim-hit');
        this.dropHealth(side, ev.slot, ev.amount);
        if (ev.amount >= 5 || ev.superEff) this.triggerShake(true);
      }
      if (slot !== undefined) return;
    }
  }

  private dropHealth(side: 0 | 1, slot: number, amount: number) {
    const P = this.state.p[side];
    if (slot === P.masterSlot) {
      const bar = this.domLayer.querySelector(side === 0 ? '.hud-player .hud-bar' : '.hud-rival .hud-bar');
      const label = bar?.querySelector('b');
      const fill = bar?.querySelector('i');
      if (!label || !fill) return;
      const left = Math.max(0, parseInt(label.textContent ?? '0', 10) - amount);
      fill.style.width = `${(left / P.maxHp) * 100}%`;
      label.textContent = `${left} / ${P.maxHp}`;
      label.classList.add('drop');
      return;
    }
    const tag = this.getCellEl(side, slot)?.querySelector('.oh-hp');
    const num = tag?.lastChild;
    if (!tag || !num) return;
    num.textContent = String(Math.max(0, Number(num.textContent) - amount));
    tag.classList.add('hurt', 'drop');
  }

  /**
   * Slides every stat tag to the spot where it hides the least: never a face, never another tag,
   * never under the buttons. Figures are measured in art pixels, so this costs one layout read.
   */
  private settleTags() {
    const u = this.px;
    const stage = this.battleShell.getBoundingClientRect();
    type Box = { x: number; y: number; w: number; h: number };
    const over = (a: Box, b: Box) =>
      Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const walls: Box[] = Array.from(this.domLayer.querySelectorAll('.hud .face, .hud-col, .hud-sys, .scm-yellow-msg, .scm-prompt-extras, .scm-right-controls, .scm-hand, .hand-tooltip-dock')).map(el => {
      const r = el.getBoundingClientRect();
      return { x: r.left - stage.left, y: r.top - stage.top, w: r.width, h: r.height };
    });
    const figs = Array.from(this.domLayer.querySelectorAll<HTMLElement>('.iso-cell')).flatMap(cell => {
      const unit = cell.querySelector<HTMLElement>('.sd-unit');
      const tag = cell.querySelector<HTMLElement>('.scm-overhead');
      if (!unit || !tag) return [];
      const side = Number(cell.dataset.side) as 0 | 1;
      const at = this.isoPos(side, Number(cell.dataset.slot));
      const cx = (at.x / 100) * this.shellSize.w;
      const cy = (at.y / 100) * this.shellSize.h;
      const box = (x: number, y: number, w: number, h: number): Box => ({ x: cx + x * u, y: cy + y * u, w: w * u, h: h * u });
      const stag = unit.classList.contains('is-stag');
      const big = unit.classList.contains('is-boss');
      const tall = parseFloat(unit.style.getPropertyValue('--h')) || 50;
      const lean = (parseFloat(getComputedStyle(unit.querySelector('.sd-body') ?? unit).translate) || 0) / u;
      const body = stag ? box(-46, -98, 92, 106) : big ? box(lean - 40, -110, 80, 116) : box(-15, 5 - tall, 30, tall);
      const head = stag ? box(-50, -100, 62, 60) : big ? box(lean - 28, -114, 57, 48) : box(-14, 5 - tall, 28, Math.min(26, tall * 0.55));
      const spots = big
        ? [[0, -2], [0, 17], [18, 8], [-18, 8], [34, 12], [-34, 12], [44, -12], [-44, -12], [lean, -34], [56, 0], [-56, 0]]
        : [[0, 17], [0, 9], [0, -tall - 3], [20, 17], [-20, 17], [0, 25], [30, 8], [-30, 8], [22, -tall + 2], [-22, -tall + 2], [36, -8], [-36, -8], [0, -8]];
      // An aim label may sit on its own target: that is where the blow will land
      const aimed = tag.classList.contains('aimed');
      if (aimed && !big) spots.push([0, -tall / 2], [0, -tall / 2 + 8]);
      return [{ tag, cx, cy, big, aimed, body, head, spots, w: tag.offsetWidth, h: tag.offsetHeight, pick: 0 }];
    });
    const tagBox = (f: (typeof figs)[number], i: number): Box => ({ x: f.cx + f.spots[i][0] * u - f.w / 2, y: f.cy + f.spots[i][1] * u - f.h / 2, w: f.w, h: f.h });
    for (let pass = 0; pass < 4; pass++) {
      for (const f of figs) {
        let best = Infinity;
        let pick = 0;
        f.spots.forEach((_, i) => {
          const b = tagBox(f, i);
          const area = b.w * b.h;
          let cost = i * 0.03 + (over(b, f.head) / area) * (f.aimed ? 0.3 : f.big ? 1.4 : 2) + (over(b, f.body) / area) * (f.aimed ? 0 : 0.1);
          for (const w of walls) cost += (over(b, w) / area) * 8;
          if (b.x < 2 || b.y < 2 || b.x + b.w > this.shellSize.w - 2) cost += 8;
          const mx = b.x + b.w / 2;
          const my = b.y + b.h / 2;
          const own = Math.hypot(mx - f.cx, my - f.cy);
          for (const g of figs) {
            if (g === f) continue;
            cost += (over(b, g.head) / area) * (g.big ? 2 : 4) + (over(b, g.body) / area) * (g.big ? 0.4 : 1.2) + (over(b, tagBox(g, g.pick)) / area) * 7;
            // Nearer to someone else's feet than to its own: it would read as theirs
            if (Math.hypot(mx - g.cx, my - g.cy) < own) cost += 0.7;
          }
          if (cost < best) {
            best = cost;
            pick = i;
          }
        });
        f.pick = pick;
      }
    }
    const place = figs.map(f => ({ f, x: f.spots[f.pick][0] * u, y: f.spots[f.pick][1] * u }));
    const boxOf = (p: (typeof place)[number]): Box => ({ x: p.f.cx + p.x - p.f.w / 2, y: p.f.cy + p.y - p.f.h / 2, w: p.f.w, h: p.f.h });
    for (let round = 0; round < 30; round++) {
      let moved = false;
      for (let i = 0; i < place.length; i++) {
        for (let j = i + 1; j < place.length; j++) {
          const a = boxOf(place[i]);
          const b = boxOf(place[j]);
          const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (dx <= 0 || dy <= 0) continue;
          moved = true;
          // split the smaller way out; vertical moves keep each tag over its own column
          if (dy + 2 <= dx * 1.6) {
            const s = (dy + 2) / 2;
            const up = a.y + a.h / 2 <= b.y + b.h / 2 ? -1 : 1;
            place[i].y += up * s;
            place[j].y -= up * s;
          } else {
            const s = (dx + 2) / 2;
            const left = a.x + a.w / 2 <= b.x + b.w / 2 ? -1 : 1;
            place[i].x += left * s;
            place[j].x -= left * s;
          }
        }
      }
      for (const p of place) {
        const b = boxOf(p);
        if (b.x < 2) p.x += 2 - b.x;
        if (b.x + b.w > this.shellSize.w - 2) p.x -= b.x + b.w - (this.shellSize.w - 2);
      }
      if (!moved) break;
    }
    for (const { f, x: px0, y: py0 } of place) {
      const x = px0 / u;
      const y = py0 / u;
      f.tag.style.left = `calc(50% + ${Math.round(x * u)}px)`;
      f.tag.style.top = `calc(50% + ${Math.round(y * u - f.h / 2)}px)`;
      const far = Math.hypot(x, y - 6) * u;
      let lead = f.tag.parentElement?.querySelector<HTMLElement>('.tag-lead');
      if (far > 26 * u && Math.abs(x) > 12) {
        if (!lead) {
          lead = document.createElement('i');
          lead.className = 'tag-lead';
          f.tag.before(lead);
        }
        lead.style.width = `${Math.round(far)}px`;
        lead.style.transform = `rotate(${Math.atan2(y - 6, x)}rad)`;
      } else lead?.remove();
    }
  }

  private triggerShake(heavy = false) {
    this.battleShell.classList.remove('shake', 'shake-heavy');
    void this.battleShell.offsetWidth;
    this.battleShell.classList.add(heavy ? 'shake-heavy' : 'shake');
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(heavy ? [25, 20, 35] : 14); } catch { /* ignore */ }
    }
  }

  private playBodyAnim(side: 0 | 1, slot: number, cls: string) {
    const cell = this.getCellEl(side, slot);
    const fig = cell?.querySelector('.sd-body');
    if (!fig) return;
    fig.classList.remove('anim-summon', 'anim-sac-summon', 'anim-lunge-tl', 'anim-lunge-br', 'anim-lunge-up', 'anim-lunge-down', 'anim-hit', 'anim-warp', 'anim-cast');
    void (fig as HTMLElement).offsetWidth;
    fig.classList.add(cls);
    if (cls === 'anim-hit') {
      this.getCellEl(side, slot)?.querySelector('.ghost')?.remove();
      fig.classList.add('struck');
      setTimeout(() => fig.classList.remove('struck'), 700);
    }
  }

  private setPose(side: 0 | 1, slot: number, pose: UnitPose) {
    const fu = this.getCellEl(side, slot)?.querySelector<HTMLElement>('.field-unit');
    if (fu) fu.dataset.pose = pose;
  }

  /** A few frozen frames on contact: the cheapest way to make a hit feel heavy. */
  private async hitStop(ms: number) {
    this.battleShell.classList.add('hit-stop');
    await this.delay(ms);
    this.battleShell.classList.remove('hit-stop');
  }

  private pushLog(line: string) {
    this.battleLog.unshift(`[${Math.ceil(this.state.turnNo / 2)}턴] ${line}`);
    if (this.battleLog.length > 16) this.battleLog.pop();
  }

  private async playPreActionChoreography(action: Action, before: GameState, events: GameEvent[]) {
    const side = before.cur;
    const opp: 0 | 1 = side === 0 ? 1 : 0;
    const P = before.p[side];
    const OP = before.p[opp];
    this.vfx.syncSize(this.battleShell);

    // The Stag King fights for himself: slam, then soul fire on the target.
    if (this.guardian && side === 1 && (action.type === 'playSpell' || action.type === 'masterSkill' || (action.type === 'attack' && action.from === P.masterSlot))) {
      const wait = this.guardian.attack();
      await new Promise(resolve => setTimeout(resolve, this.fastMode ? wait * 0.5 : wait));
      const target =
        action.type === 'attack'
          ? { side: opp, slot: action.to }
          : action.target ?? { side: opp, slot: OP.masterSlot };
      if (action.type !== 'playSpell' || target.side === opp) {
        const here = this.isoPos(1, P.masterSlot);
        const to = this.isoPos(target.side, target.slot);
        await playBossAttack(this.vfx, 'stag', here, to, this.fastMode);
        this.playBodyAnim(target.side, target.slot, 'anim-hit');
        this.landHits(events, target.side, target.slot);
        this.triggerShake(true);
        await this.hitStop(90);
      }
      return;
    }

    if (action.type === 'attack') {
      const isMaster = action.from === P.masterSlot;
      const attacker = isMaster ? null : P.board[action.from];
      if (!isMaster && !attacker) return;
      const atkEl: ElementType = isMaster ? P.el : attacker!.el;
      const atkMotif = isMaster ? MASTERS[P.masterId].motif : getCard(attacker!.cardId).motif;
      const faction: Faction = factionOf(isMaster ? { id: P.masterId, el: P.el } : getCard(attacker!.cardId));
      const isRanged = attacker !== null && hasSkill(attacker, 'ranged');
      const fromPos = this.isoPos(side, action.from);
      const toPos = this.isoPos(opp, action.to);
      if (attacker) this.lastAttacker = getCard(attacker.cardId).name;

      if (this.guardian && side === 1 && this.kingTurn !== before.turnNo) {
        // Looks only: he lowers his antlers and soul fire passes to the one about to strike
        this.kingTurn = before.turnNo;
        const king = this.isoPos(1, before.p[1].masterSlot);
        const ready = this.guardian.attack() * 0.8;
        await this.delay(ready);
        sfx.play('spell');
        for (let i = 0; i < 4; i++) {
          playFx(this.battleShell, 'soul_puff', {
            from: king, to: fromPos, centred: true, dur: this.fastMode ? 180 : 340, delay: i * 50,
            keys: [{ go: 0, x: -36, y: -34, sx: 0.5, sy: 0.5 }, { go: 0.5, x: -30 + i * 8, y: -44, at: 0.5 }, { go: 1, y: -16, sx: 0.7, sy: 0.7 }],
          });
        }
        await this.delay(380);
        playFactionHit(this.vfx, 'undead', fromPos, true, 1, this.fastMode);
        await this.delay(160);
      }

      if (bossScene(atkMotif)) {
        this.setPose(side, action.from, 'wind');
        sfx.play('spell');
        await this.delay(340);
        this.setPose(side, action.from, 'strike');
        this.triggerShake(false);
        await playBossAttack(this.vfx, atkMotif as BossKind, fromPos, toPos, this.fastMode);
        this.playBodyAnim(opp, action.to, 'anim-hit');
        this.landHits(events, opp, action.to);
        sfx.play('superHit');
        this.triggerShake(true);
        await this.hitStop(110);
        await this.delay(220);
        this.setPose(side, action.from, 'idle');
        return;
      }

      if (isRanged) {
        this.vfx.spawnCastCircle(fromPos.x, fromPos.y, atkEl);
        this.setPose(side, action.from, 'wind');
        sfx.play('spell');
        await this.delay(200);
        this.setPose(side, action.from, 'strike');
        const projStyle = atkMotif === 'archer' ? 'arrow' : atkEl === 'fire' ? 'fireball' : atkEl === 'water' ? 'iceSpear' : 'magicOrb';
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, projStyle, atkEl, this.fastMode);
        playFactionHit(this.vfx, faction, toPos, false, side === 0 ? 1 : -1, this.fastMode);
        this.playBodyAnim(opp, action.to, 'anim-hit');
        this.landHits(events, opp, action.to);
        await this.hitStop(60);
        this.setPose(side, action.from, 'idle');
        return;
      }

      const atkCell = this.getCellEl(side, action.from);
      const defCell = this.getCellEl(opp, action.to);
      const bodyEl = atkCell?.querySelector('.sd-body') as HTMLElement | null;

      if (bodyEl && atkCell && defCell) {
        const r1 = atkCell.getBoundingClientRect();
        const r2 = defCell.getBoundingClientRect();
        const dx = (r2.left - r1.left) * 0.86;
        const dy = (r2.top - r1.top) * 0.86;
        bodyEl.classList.add('striking');
        this.setPose(side, action.from, 'wind');
        bodyEl.style.transition = 'transform 120ms steps(3)';
        bodyEl.style.transform = `translate(${-dx * 0.09}px, ${-dy * 0.09}px)`;
        await this.delay(210);

        this.vfx.spawnDashDust(fromPos.x, fromPos.y, toPos.x, toPos.y, atkEl);
        sfx.play('move');
        bodyEl.style.transition = `transform ${this.fastMode ? 60 : 110}ms steps(4)`;
        bodyEl.style.transform = `translate(${dx}px, ${dy}px)`;
        await this.delay(115);

        this.setPose(side, action.from, 'strike');
        const heavy = (attacker?.tier ?? 1) >= 2;
        this.vfx.spawnWeaponSwing(toPos.x, toPos.y, weaponStyleForMotif(atkMotif), atkEl, heavy, dx < 0 ? -1 : 1);
        this.playBodyAnim(opp, action.to, 'anim-hit');
        this.landHits(events, opp, action.to);
        playFactionHit(this.vfx, faction, toPos, heavy, dx < 0 ? -1 : 1, this.fastMode);
        sfx.play('hit');
        if (faction === 'fallen') void this.vfx.spawnDetailedProjectile(toPos.x, toPos.y, fromPos.x, fromPos.y, 'drainOrb', 'dark', this.fastMode);
        if (faction === 'abyss') this.getCellEl(opp, action.to)?.querySelector('.sd-body')?.classList.add('washed');
        this.triggerShake(heavy);
        await this.hitStop(heavy ? 140 : 110);
        await this.delay(130);

        this.setPose(side, action.from, 'idle');
        bodyEl.style.transition = `transform ${this.fastMode ? 80 : 150}ms steps(5)`;
        bodyEl.style.transform = '';
        await this.delay(150);
        bodyEl.classList.remove('striking');
      }
      return;
    }

    if (action.type === 'playSpell') {
      const id = P.hand[action.handIdx];
      if (!id) return;
      const def = getCard(id);
      const fromPos = this.isoPos(side, P.masterSlot);
      this.vfx.spawnCastCircle(fromPos.x, fromPos.y, def.el);
      await this.masterCast(side, P.masterSlot);

      const fx = def.spellFx;
      if (!fx) return;
      const foes = () => this.landHits(events, opp);
      if (fx.kind === 'healAll' || fx.kind === 'buff' || fx.kind === 'draw' || fx.kind === 'reviveFromGrave') {
        if (action.target) {
          const tp = this.isoPos(action.target.side, action.target.slot);
          this.vfx.spawnHeal(tp.x, tp.y);
        } else {
          this.vfx.spawnHeal(fromPos.x, fromPos.y);
        }
        await this.delay(130);
        return;
      }

      const style = projectileStyleForSpell(id, def.el);
      if (fx.kind === 'rowDmg') {
        const targets = [0, 1, 2].map(s => this.isoPos(opp, s));
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, targets[1].x, targets[1].y, 'meteorRain', def.el, this.fastMode, targets);
        foes();
      } else if (fx.kind === 'allEnemyDmg') {
        const targets = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s]).map(s => this.isoPos(opp, s));
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, 50, 40, 'meteorRain', def.el, this.fastMode, targets.length ? targets : [this.isoPos(opp, 1)]);
        foes();
      } else if (fx.kind === 'colDmg' && action.target) {
        const col = action.target.slot % 3;
        const targets = [col, col + 3].map(s => this.isoPos(opp, s));
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, targets[0].x, targets[0].y, 'quakeCol', def.el, this.fastMode, targets);
        foes();
      } else if (action.target) {
        const toPos = this.isoPos(action.target.side, action.target.slot);
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, style, def.el, this.fastMode);
        this.playBodyAnim(action.target.side, action.target.slot, 'anim-hit');
        this.landHits(events, action.target.side, action.target.slot);
        if (fx.kind === 'stealLife') {
          void this.vfx.spawnDetailedProjectile(toPos.x, toPos.y, fromPos.x, fromPos.y, 'drainOrb', 'dark', this.fastMode);
        }
      }
      return;
    }

    if (action.type === 'masterSkill') {
      const m = MASTERS[P.masterId];
      const fromPos = this.isoPos(side, P.masterSlot);
      this.vfx.spawnCastCircle(fromPos.x, fromPos.y, m.el);
      await this.masterCast(side, P.masterSlot);
      if (action.target) {
        const toPos = this.isoPos(action.target.side, action.target.slot);
        if (P.masterId === 'kain') {
          await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'fireball', 'fire', this.fastMode);
          this.landHits(events, action.target.side, action.target.slot);
        } else if (P.masterId === 'sera') {
          await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'holyBeam', 'light', this.fastMode);
        }
      }
      return;
    }

    if (action.type === 'playCreature' && action.sacrifices && action.sacrifices.length > 0) {
      const origins = action.sacrifices.map(s => this.isoPos(side, s));
      const dst = this.isoPos(side, action.slot);
      sfx.play('sacrifice');
      await this.vfx.spawnSacrificeOrbs(origins, dst.x, dst.y, this.fastMode);
    }
  }

  private async masterCast(side: 0 | 1, slot: number) {
    sfx.play('spell');
    this.setPose(side, slot, 'wind');
    await this.delay(230);
    this.setPose(side, slot, 'strike');
    await this.delay(90);
    void this.delay(420).then(() => this.setPose(side, slot, 'idle'));
  }

  private async handleEvents(events: GameEvent[]) {
    this.vfx.syncSize(this.battleShell);

    for (const ev of events) {
      if (this.destroyed) return;
      switch (ev.kind) {
        case 'turnStart':
          if (ev.turnNo > 1) this.showTurnBanner(ev.side === 0);
          break;

        case 'summon': {
          const def = getCard(ev.cardId);
          const isSac = ev.sacrificed.length > 0;
          const pos = this.isoPos(ev.side, ev.slot);

          if (def.rarity === 'UR') {
            this.lastBoss = { side: ev.side, cardId: ev.cardId };
            await this.showRarityDescent(ev.cardId);
            this.arriving = null;
            this.render();
            this.setScene(this.currentScene());
            this.triggerShake(true);
            this.vfx.spawnSummon(pos.x, pos.y, def.el, true);
            this.playBodyAnim(ev.side, ev.slot, 'anim-sac-summon');
          } else if (def.rarity === 'SR') {
            sfx.play('summonSR');
            this.triggerShake(true);
            await this.showRarityDescent(ev.cardId);
            this.arriving = null;
            this.render();
            this.vfx.spawnSummon(pos.x, pos.y, def.el, true);
            this.playBodyAnim(ev.side, ev.slot, 'anim-sac-summon');
          } else if (def.rarity === 'R' || isSac) {
            sfx.play(isSac ? 'sacrifice' : 'summonRare');
            this.vfx.spawnSummon(pos.x, pos.y, def.el, isSac);
            this.playBodyAnim(ev.side, ev.slot, isSac ? 'anim-sac-summon' : 'anim-summon');
            if (isSac) {
              this.triggerShake(true);
              this.showCutin(`✦ 제물 강림! ${def.name} (Lv.${def.tier})`, 'sac', 950);
            }
          } else {
            sfx.play('summon');
            this.vfx.spawnSummon(pos.x, pos.y, def.el, false);
            this.playBodyAnim(ev.side, ev.slot, 'anim-summon');
          }

          if (def.motif !== 'token') this.message = isSac
            ? `${def.name} 제물 강림!`
            : ev.side === 0
            ? `${def.name} 소환 완료!`
            : `상대가 ${josa(def.name, '을', '를')} 소환했습니다`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${def.name}${isSac ? ` 제물 강림(Lv.${def.tier})` : ' 소환'}`);
          break;
        }

        case 'tribeSynergy': {
          const tr = TRIBES[ev.tribe];
          this.pushLog(`[${tr.name}] ${ev.text}`);
          this.showCutin(`✦ [${tr.name}] ${ev.text}`, 'normal', 900);
          break;
        }

        case 'castSpell': {
          const def = getCard(ev.cardId);
          if (!ev.countered) {
            this.message = `${def.name} 마법 발동!`;
            this.pushLog(`${ev.side === 0 ? '아군' : '적'} 마법 ${def.name} 발동`);
            this.showCutin(`${def.name} 발동!`, 'normal', 800);
          }
          break;
        }

        case 'setTrap':
          sfx.play('click');
          this.message = ev.side === 0 ? '함정 카드를 뒷면으로 세트했습니다' : '상대가 함정 카드를 세트했습니다!';
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 함정 세트`);
          break;

        case 'triggerTrap': {
          sfx.play('trap');
          const trapPos = this.isoPos(ev.side, this.state.p[ev.side].masterSlot);
          this.vfx.spawnTrapBurst(trapPos.x, trapPos.y);
          this.triggerShake(true);
          this.message = `함정 발동! ${ev.text}`;
          this.pushLog(`함정: ${ev.text}`);
          this.showCutin(`함정 발동! ${ev.text}`, 'trap', 1250);
          this.render();
          await this.delay(650);
          break;
        }

        case 'landChange': {
          const def = getCard(ev.cardId);
          sfx.play('land');
          this.vfx.setLand(def.el);
          this.vfx.spawnSummon(50, 48, def.el, true);
          this.message = `랜드 지배: ${def.name}`;
          this.pushLog(`랜드 변경 → ${def.name}`);
          this.showCutin(`랜드 지배 · ${def.name}`, 'normal', 1050);
          break;
        }

        case 'move':
          sfx.play('move');
          this.playBodyAnim(ev.side, ev.from, 'anim-warp');
          this.playBodyAnim(ev.side, ev.to, 'anim-warp');
          this.message = ev.side === 0 ? '진형 위치를 교체했습니다' : '상대가 진형 위치를 바꿨습니다!';
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 위치 이동`);
          break;

        case 'redraw':
          sfx.play('move');
          this.message = '패를 1장 교체해 새 카드를 뽑았습니다!';
          this.pushLog('아군 패 1장 교체');
          break;

        case 'attack': {
          const attacker = this.state.p[ev.side].board[ev.from];
          const atkName = ev.isMaster ? this.state.p[ev.side].name : (attacker ? getCard(attacker.cardId).name : this.lastAttacker);
          this.message = `${atkName}의 공격!`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${atkName} 공격`);
          break;
        }

        case 'masterSkill': {
          const m = MASTERS[ev.masterId];
          const skill = ev.side === 1 && this.guardian ? '영혼 촛불' : m.skillName;
          this.message = `${skill} 발동!`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 마스터 스킬 ${skill}`);
          this.showCutin(`마스터 스킬 · ${skill}`, 'sac', 650);
          break;
        }

        case 'dmg': {
          const targetName = ev.targetName ?? (ev.slot === this.state.p[ev.side].masterSlot ? this.state.p[ev.side].name : '생물');
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${targetName} -${ev.amount} 피해${ev.superEff ? '(약점)' : ''}`);
          if (this.landed.has(ev)) break;
          const key = `${ev.side}:${ev.slot}`;
          if (this.pending.has(key)) {
            this.pending.set(key, Math.max(0, this.pending.get(key)! - ev.amount));
            this.dropHealth(ev.side, ev.slot, ev.amount);
          }
          sfx.play(ev.superEff ? 'superHit' : 'hit');
          playFactionHit(this.vfx, 'none', this.isoPos(ev.side, ev.slot), ev.amount >= 4, 1, this.fastMode);
          this.triggerShake(ev.amount >= 5 || !!ev.superEff);
          this.playBodyAnim(ev.side, ev.slot, 'anim-hit');
          this.showFloat(ev.side, ev.slot, ev.superEff ? `약점 -${ev.amount}!` : `-${ev.amount}`, ev.superEff ? 'super' : 'dmg', ev.amount);
          break;
        }

        case 'heal': {
          sfx.play('heal');
          const pos = this.isoPos(ev.side, ev.slot);
          this.vfx.spawnHeal(pos.x, pos.y);
          this.showFloat(ev.side, ev.slot, `+${ev.amount}`, 'heal');
          break;
        }

        case 'shieldBlock':
          playFactionHit(this.vfx, 'heaven', this.isoPos(ev.side, ev.slot), true, 1, this.fastMode);
          if (this.landed.has(ev)) break;
          sfx.play('shield');
          this.showFloat(ev.side, ev.slot, '방어!', 'info');
          break;

        case 'freeze':
          this.showFloat(ev.side, ev.slot, '빙결', 'info');
          break;

        case 'buff': {
          sfx.play('heal');
          const pos = this.isoPos(ev.side, ev.slot);
          this.vfx.spawnHeal(pos.x, pos.y);
          this.showFloat(ev.side, ev.slot, ev.text ?? '강화', 'info');
          break;
        }

        case 'death': {
          const def = getCard(ev.cardId);
          const pos = this.isoPos(ev.side, ev.slot);
          this.vfx.spawnDeathDissolve(pos.x, pos.y, def.el);
          this.pushLog(`${def.name} 파괴`);
          break;
        }

        case 'revive': {
          sfx.play('revive');
          const def = getCard(ev.cardId);
          const pos = this.isoPos(ev.side, ev.slot);
          playFactionHit(this.vfx, 'undead', pos, true, 1, this.fastMode);
          this.vfx.spawnSummon(pos.x, pos.y, def.el, false);
          this.pushLog(`${def.name} 부활!`);
          this.showCutin(`부활 · ${def.name}`, 'normal', 950);
          this.showFloat(ev.side, ev.slot, '부활!', 'heal');
          break;
        }

        case 'win':
          sfx.play(ev.winner === 0 ? 'victory' : 'defeat');
          this.message = ev.winner === 0 ? '전투 승리!' : ev.winner === -1 ? '무승부!' : '전투 패배...';
          if (!this.finishReported) {
            this.finishReported = true;
            this.rewardSummary = this.cfg.onFinish({
              won: ev.winner === 0,
              draw: ev.winner === -1,
              turns: this.state.turnNo,
              stage: this.cfg.stage,
            });
          }
          break;
      }
    }
  }

  private async executePlayerAction(action: Action) {
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return;
    this.busy = true;
    this.sel = { kind: 'none' };
    this.message = '카드를 선택하거나 공격할 캐릭터를 터치하세요';
    this.render();

    const before = structuredClone(this.state);
    const events = applyAction(this.state, action, true);
    await this.playPreActionChoreography(action, before, events);
    if (this.destroyed) return;
    this.holdDamage(events);

    this.hideArrivals(events);
    this.render();
    await this.handleEvents(events);
    this.pending.clear();
    this.busy = false;
    this.render();

    if (this.state.winner !== null) return;

    if ((this.state.cur as 0 | 1) === 1) {
      await this.runAiTurn();
    }
  }

  private async runAiTurn() {
    this.busy = true;
    this.sel = { kind: 'none' };
    this.message = `${this.cfg.enemyName}의 턴 진행 중...`;
    this.render();
    if (this.guardian) {
      // The king tosses his antlers and the candles flare before he commands
      this.guardian.call();
      const at = this.isoPos(1, this.state.p[1].masterSlot);
      playFactionHit(this.vfx, 'undead', { x: at.x, y: at.y - 6 }, true, -1, this.fastMode);
      sfx.play('sacrifice');
      await this.delay(500);
    }
    await this.delay(400);

    let guard = 0;
    while (!this.destroyed && this.state.winner === null && this.state.cur === 1 && guard++ < 25) {
      const action = chooseAiAction(this.state, this.cfg.difficulty);
      const line = this.domLayer.querySelector('.scm-yellow-msg');
      if (line) line.textContent = `${this.cfg.enemyName}의 턴 진행 중...`;
      const before = structuredClone(this.state);
      const events = applyAction(this.state, action, true);
      if (action.type !== 'endTurn') {
        await this.playPreActionChoreography(action, before, events);
        if (this.destroyed) return;
      }
      this.holdDamage(events);
      this.hideArrivals(events);
      this.render();
      await this.handleEvents(events);
      this.pending.clear();
      if (action.type === 'endTurn') break;
      await this.delay(440);
    }

    this.busy = false;
    if (!this.destroyed && this.state.winner === null) {
      this.message = '소환할 카드를 선택하거나 공격할 캐릭터를 터치하세요';
      this.render();
    } else if (!this.destroyed) {
      this.render();
    }
  }

  /** Summoning and moving pick tiles; offering a sacrifice picks a figure, so bodies stay tappable. */
  private needsTiles(): boolean {
    if (this.sel.kind === 'move') return true;
    if (this.sel.kind !== 'hand') return false;
    const c = getCard(this.state.p[0].hand[this.sel.handIdx]);
    return c.type === 'creature' && (c.tier ?? 1) === 1;
  }

  private hideArrivals(events: GameEvent[]) {
    const ev = events.find(e => e.kind === 'summon' && ['SR', 'UR'].includes(getCard(e.cardId).rarity));
    this.arriving = ev && ev.kind === 'summon' ? { side: ev.side, slot: ev.slot } : null;
  }

  private isCardPlayableNow(handIdx: number): boolean {
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return false;
    const P = this.state.p[0];
    const id = P.hand[handIdx];
    const def = getCard(id);
    if (def.cost > P.mana) return false;
    if (def.type === 'creature') return getCreaturePlayOptions(this.state, 0, id).length > 0;
    if (def.type === 'spell') return getSpellTargets(this.state, 0, id).length > 0;
    if (def.type === 'trap') return P.traps.length < 2;
    if (def.type === 'land') return true;
    return false;
  }

  private handleHandClick(handIdx: number) {
    if (performance.now() - this.handMovedAt < 420) return;
    this.showLog = false;
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return;
    const id = this.state.p[0].hand[handIdx];
    const def = getCard(id);
    sfx.play('click');

    if (this.sel.kind === 'hand' && this.sel.handIdx === handIdx) {
      if (this.isCardPlayableNow(handIdx)) {
        if (def.type === 'trap') { this.executePlayerAction({ type: 'setTrap', handIdx }); return; }
        if (def.type === 'land') { this.executePlayerAction({ type: 'playLand', handIdx }); return; }
        if (def.type === 'spell' && getSpellTargets(this.state, 0, id)[0] === null) {
          this.executePlayerAction({ type: 'playSpell', handIdx, target: null });
          return;
        }
      }
      this.sel = { kind: 'none' };
      this.render();
      return;
    }

    this.sel = { kind: 'hand', handIdx, sacPicked: [] };
    if (!this.isCardPlayableNow(handIdx)) {
      if (def.cost > this.state.p[0].mana) {
        this.message = `소울 부족! (필요 ${def.cost} / 보유 ${this.state.p[0].mana})`;
      } else if (def.type === 'creature' && (def.tier ?? 1) >= 2) {
        this.message = def.tier === 2
          ? 'Lv.2 제물 소환: 필드의 아군 1체를 제물로 바쳐야 합니다'
          : 'Lv.3 제물 소환: 아군 2체(또는 Lv.2 1체)가 필요합니다';
      } else if (def.type === 'trap') {
        this.message = '함정은 최대 2장까지 세트할 수 있습니다';
      } else {
        this.message = '지금 사용할 수 있는 대상이 없습니다';
      }
    } else if (def.type === 'creature') {
      if (def.tier === 2) this.message = `[${def.name}] 제물로 바칠 아군 캐릭터를 터치하세요`;
      else if (def.tier === 3) this.message = `[${def.name}] Lv.2 1체 또는 아군 2체를 제물로 터치하세요`;
      else this.message = `[${def.name}] 소환할 초록 마름모 칸을 터치하세요`;
    } else if (def.type === 'trap') {
      this.message = `[${def.name}] '함정 세트' 버튼이나 카드를 다시 터치하세요`;
    } else if (def.type === 'land') {
      this.message = `[${def.name}] '랜드 발동' 버튼이나 카드를 다시 터치하세요`;
    } else {
      const tgts = getSpellTargets(this.state, 0, id);
      this.message = tgts[0] === null
        ? `[${def.name}] '마법 시전' 버튼이나 카드를 다시 터치하세요`
        : `[${def.name}] 마법 대상을 터치하세요`;
    }
    this.render();
  }

  private handleCellClick(side: 0 | 1, slot: number) {
    if (this.busy || this.state.winner !== null) return;
    const P = this.state.p[side];
    const unit = P.board[slot];
    const isMaster = slot === P.masterSlot;

    if (this.sel.kind === 'hand' && this.state.cur === 0) {
      const handIdx = this.sel.handIdx;
      const id = this.state.p[0].hand[handIdx];
      const def = getCard(id);

      if (this.isCardPlayableNow(handIdx)) {
        if (def.type === 'creature' && side === 0) {
          const tier = def.tier ?? 1;
          if (tier === 1 && !isOccupied(this.state.p[0], slot)) {
            this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [] });
            return;
          }
          if (tier === 2 && unit) {
            this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [slot] });
            return;
          }
          if (tier === 3 && unit) {
            if (this.sel.sacPicked.length === 0 && unit.tier >= 2) {
              this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [slot] });
              return;
            }
            if (this.sel.sacPicked.includes(slot)) {
              this.sel.sacPicked = this.sel.sacPicked.filter(s => s !== slot);
              this.render();
              return;
            }
            const nextPicked = [...this.sel.sacPicked, slot];
            if (nextPicked.length === 2) {
              this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: nextPicked });
              return;
            }
            sfx.play('click');
            this.sel.sacPicked = nextPicked;
            this.message = `[${def.name}] 제물 1/2 선택! 두 번째로 고른 칸에 나타납니다 (앞줄 추천)`;
            this.render();
            return;
          }
        }
        if (def.type === 'spell') {
          const tgts = getSpellTargets(this.state, 0, id);
          if (tgts.some(t => t && t.side === side && t.slot === slot)) {
            this.executePlayerAction({ type: 'playSpell', handIdx, target: { side, slot } });
            return;
          }
        }
      }
    }

    if (this.sel.kind === 'unit' && this.state.cur === 0) {
      const selSlot = this.sel.slot;
      if (side === 1 && canSlotAttack(this.state, 0, selSlot)) {
        const targets = getAttackTargets(this.state, 0, selSlot);
        if (targets.includes(slot)) {
          this.executePlayerAction({ type: 'attack', from: selSlot, to: slot });
          return;
        }
      }
      if (side === 0 && slot === selSlot) {
        this.sel = { kind: 'none' };
        this.render();
        return;
      }
      if (side === 0 && !isOccupied(this.state.p[0], slot) && !this.state.p[0].moveUsed) {
        const validMoves = getValidMoves(this.state, 0);
        if (validMoves.some(m => (m.from === selSlot && m.to === slot) || (m.to === selSlot && m.from === slot))) {
          this.executePlayerAction({ type: 'move', from: selSlot, to: slot });
          return;
        }
      }
    }

    if (this.sel.kind === 'move' && this.state.cur === 0 && side === 0) {
      const validMoves = getValidMoves(this.state, 0);
      if (this.sel.from === null) {
        if (validMoves.some(m => m.from === slot || m.to === slot)) {
          sfx.play('click');
          this.sel = { kind: 'move', from: slot };
          this.message = '위치를 맞바꿀 아군 칸을 터치하세요';
          this.render();
        }
        return;
      }
      if (slot === this.sel.from) {
        this.sel = { kind: 'none' };
        this.render();
        return;
      }
      const fromSlot = this.sel.from;
      const ok = validMoves.some(
        m => (m.from === fromSlot && m.to === slot) || (m.to === fromSlot && m.from === slot)
      );
      if (ok) {
        this.executePlayerAction({ type: 'move', from: fromSlot, to: slot });
        return;
      }
    }

    if (this.sel.kind === 'skill' && this.state.cur === 0) {
      const tgts = getMasterSkillTargets(this.state, 0);
      if (tgts.some(t => t && t.side === side && t.slot === slot)) {
        this.executePlayerAction({ type: 'masterSkill', target: { side, slot } });
        return;
      }
    }

    if (side === 0 && this.state.cur === 0 && (unit || isMaster)) {
      sfx.play('click');
      this.sel = { kind: 'unit', slot };
      const canAtk = canSlotAttack(this.state, 0, slot);
      const canMv = !this.state.p[0].moveUsed && (!unit || !unit.stunned);
      if (unit && (unit.frozen || unit.stunned)) this.message = '얼어붙어 이번 턴은 쉽니다';
      else if (canAtk && canMv) this.message = '공격할 생물(주황) 또는 이동할 칸(파랑)을 터치하세요';
      else if (canAtk) this.message = '공격할 적 캐릭터(주황 타일)를 터치하세요';
      else if (unit && unit.sick) this.message = '소환 후유증: 다음 턴부터 공격 가능 (이동·교체는 가능!)';
      else if (unit && slot >= 3 && !hasSkill(unit, 'ranged') && !hasSkill(unit, 'flying'))
        this.message = '뒷열 근접 캐릭터: 앞열로 이동하면 공격할 수 있습니다';
      else if (canMv) this.message = '빈 칸 이동 또는 교체 버튼으로 위치를 바꾸세요';
      else this.message = '이번 턴 행동을 마친 캐릭터입니다 (? 버튼으로 상세 확인)';
      this.render();
      return;
    }

    if (side === 1 && (unit || isMaster) && this.sel.kind === 'unit') {
      const from = this.sel.slot;
      this.message = !canSlotAttack(this.state, 0, from)
        ? '지금은 공격할 수 없는 캐릭터입니다'
        : slot >= 3 && this.state.p[1].board[slot - 3]
          ? '앞줄이 지키고 있어 공격할 수 없습니다'
          : '도발한 적을 먼저 공격해야 합니다';
      this.render();
      return;
    }

    if (side === 1 && unit) {
      sfx.play('click');
      this.modalCardId = unit.cardId;
      this.render();
      return;
    }

    if (this.sel.kind !== 'none') {
      this.sel = { kind: 'none' };
      this.render();
    }
  }

  private renderIsoCell(side: 0 | 1, slot: number): string {
    const P = this.state.p[side];
    const unit = this.arriving?.side === side && this.arriving.slot === slot ? null : P.board[slot];
    const isMaster = slot === P.masterSlot;
    const { x, y } = this.isoPos(side, slot);
    const zIndex = Math.round(y);

    const classes = ['iso-cell', side === 1 ? 'opp-cell' : 'me-cell'];
    if (unit || isMaster) classes.push('occupied');

    let diamondCls = 'iso-diamond';
    let overlayHtml = '';
    let predHtml = '';

    const canActNow = !this.busy && this.state.cur === 0 && this.state.winner === null;
    const isReadyUnit = side === 0 && canActNow && canSlotAttack(this.state, 0, slot);

    if (canActNow) {
      if (isReadyUnit && this.sel.kind === 'none') {
        classes.push('ready');
      }

      if (this.sel.kind === 'unit') {
        const selSlot = this.sel.slot;
        if (side === 0 && selSlot === slot) {
          classes.push('sel');
          diamondCls += ' dia-cyan';
        } else if (side === 1 && canSlotAttack(this.state, 0, selSlot) && getAttackTargets(this.state, 0, selSlot).includes(slot)) {
          classes.push('tgt-hit');
          diamondCls += ' dia-orange';
          const pred = predictAttack(this.state, 0, selSlot, slot);
          const superTag = pred.superEff ? `약점 ` : '';
          predHtml = `<span class="oh-pred">${superTag}피해 ${pred.dmg}${pred.counter > 0 ? ` ${pred.counter > getEffectiveAtk(this.state, 1, slot) ? '약점' : ''}반격 ${pred.counter}` : ''}</span>`;
        } else if (side === 0 && !isOccupied(this.state.p[0], slot) && !this.state.p[0].moveUsed) {
          const valid = getValidMoves(this.state, 0);
          if (valid.some(m => (m.from === selSlot && m.to === slot) || (m.to === selSlot && m.from === slot))) {
            diamondCls += ' dia-move';
          }
        }
      } else if (this.sel.kind === 'hand') {
        const id = this.state.p[0].hand[this.sel.handIdx];
        const def = getCard(id);
        if (this.isCardPlayableNow(this.sel.handIdx)) {
          if (def.type === 'creature' && side === 0) {
            const tier = def.tier ?? 1;
            if (tier === 1 && !isOccupied(this.state.p[0], slot)) {
              diamondCls += ' dia-summon';
              overlayHtml = `<div class="iso-tag sum-tag">소환</div>`;
            } else if (tier === 2 && unit) {
              diamondCls += ' dia-sac';
              overlayHtml = `<div class="iso-tag sac-tag-iso">제물(1)</div>`;
            } else if (tier === 3 && unit) {
              if (this.sel.sacPicked.includes(slot)) {
                diamondCls += ' dia-sac-picked';
                overlayHtml = `<div class="iso-tag sac-tag-iso">제물1/2</div>`;
              } else {
                diamondCls += ' dia-sac';
                overlayHtml = `<div class="iso-tag sac-tag-iso">${this.sel.sacPicked.length === 1 ? '여기 등장' : unit.tier >= 2 ? '대제물' : '제물'}</div>`;
              }
            }
          } else if (def.type === 'spell') {
            const tgts = getSpellTargets(this.state, 0, id);
            if (tgts.some(t => t && t.side === side && t.slot === slot)) {
              diamondCls += side === 1 ? ' dia-orange' : ' dia-summon';
            }
          }
        }
      } else if (this.sel.kind === 'move' && side === 0) {
        const valid = getValidMoves(this.state, 0);
        if (this.sel.from === slot) {
          classes.push('sel');
          diamondCls += ' dia-cyan';
        } else if (this.sel.from === null) {
          if (valid.some(m => m.from === slot || m.to === slot)) diamondCls += ' dia-move';
        } else {
          const fromSlot = this.sel.from;
          if (valid.some(m => (m.from === fromSlot && m.to === slot) || (m.to === fromSlot && m.from === slot))) {
            diamondCls += ' dia-move';
            overlayHtml = `<div class="iso-tag move-tag">교체</div>`;
          }
        }
      } else if (this.sel.kind === 'skill') {
        const tgts = getMasterSkillTargets(this.state, 0);
        if (tgts.some(t => t && t.side === side && t.slot === slot)) {
          diamondCls += side === 1 ? ' dia-orange' : ' dia-summon';
        }
      }
    }

    const sameMaster = side === 1 && P.masterId === this.state.p[0].masterId;

    // Anyone standing behind a giant still shows through it
    const giant = (p: 0 | 1, row: number) => this.state.p[p].board.some((u, i) => u && i < row && bossScene(getCard(u.cardId).motif) && !(this.arriving?.side === p && this.arriving.slot === i));
    const behind = side === 1 ? slot >= 3 && P.board[slot - 3] !== null : slot < 3 && (P.board[slot + 3] !== null || P.masterSlot === slot + 3);
    const veiled = (side === 1 && (giant(0, 6) || (slot >= 3 && giant(1, 3)))) || behind;
    const ghost = (html: string, cls: string) => (veiled ? `<div class="sd-body ghost ${cls}">${html}</div>` : '');

    let charHtml = '';
    if (isMaster) {
      const m = MASTERS[P.masterId];
      const king = side === 1 && this.guardian !== null;
      const figure = renderFieldUnitHtml(m.motif, side === 1, { rivalColors: sameMaster && !this.cfg.enemySprite, sprite: side === 1 ? this.cfg.enemySprite : undefined });
      const tall = SPRITE_HEIGHT[(side === 1 && this.cfg.enemySprite) || m.motif] ?? 50;
      charHtml = `
        <div class="sd-unit is-master el-${m.el} ${king ? 'is-boss is-stag' : ''}" style="--h:${tall};">
          <div class="sd-shadow"></div>
          <div class="sd-body idle-ground">
            ${side === 1 && this.guardian ? `<div class="stag-place"></div><div class="unit-hit"></div>` : figure}
          </div>
          ${king ? '' : ghost(figure, 'idle-ground')}
          <div class="scm-overhead master-oh ${predHtml ? 'aimed' : ''}">
            ${predHtml}
            ${side === 1 && this.guardian ? '<span class="oh-name">사슴왕</span>' : pxIcon(side === 0 ? 'crown' : 'skull', 14)}
            <span class="oh-atk">${pxIcon('sword', 11)}${P.masterAtk}</span>
          </div>
        </div>
      `;
    } else if (unit) {
      const def = getCard(unit.cardId);
      const effAtk = getEffectiveAtk(this.state, side, slot);
      const isFloating = hasSkill(unit, 'flying') || def.motif === 'wisp' || def.motif === 'token';
      const actedDim = side === 0 && !unit.sick && unit.atkLeft <= 0 ? 'is-acted' : '';
      const uCls = [
        'sd-unit',
        `el-${unit.el}`,
        `tier-${unit.tier}`,
        unit.shield ? 'has-shield' : '',
        unit.frozen || unit.stunned ? 'is-frozen' : '',
        unit.poison > 0 ? 'is-poisoned' : '',
        unit.sick ? 'is-sick' : '',
        actedDim,
        bossScene(def.motif) ? 'is-boss' : '',
      ].filter(Boolean).join(' ');

      const big = bossScene(def.motif) !== null;
      const figure = renderFieldUnitHtml(def.motif, side === 1, { look: bossLook(def.motif, unit.hp / unit.maxHp, this.turnsStanding(unit.uid)) });

      const fxIcons: string[] = [];
      if (unit.sick || actedDim) fxIcons.push(pxIcon('sleep', 14));
      if (hasSkill(unit, 'taunt')) fxIcons.push(pxSkillIcon('taunt', 14));
      if (hasSkill(unit, 'thorns')) fxIcons.push(pxSkillIcon('thorns', 14));
      if (hasSkill(unit, 'chivalry')) fxIcons.push(pxSkillIcon('chivalry', 14));
      if (hasSkill(unit, 'revive') && !unit.revivedUsed) fxIcons.push(pxSkillIcon('revive', 14));
      if (hasSkill(unit, 'ranged')) fxIcons.push(pxSkillIcon('ranged', 14));
      if (hasSkill(unit, 'double')) fxIcons.push(pxSkillIcon('double', 14));
      if (unit.shield) fxIcons.push(pxIcon('shield', 14));
      if (unit.poison > 0) fxIcons.push(pxIcon('poison', 14));
      if (unit.frozen || unit.stunned) fxIcons.push(pxIcon('freeze', 14));

      charHtml = `
        <div class="${uCls}" style="--h:${(SPRITE_HEIGHT[def.motif] ?? 48) + (isFloating ? 5 : 0)};">
          <div class="sd-shadow"></div>
          <div class="sd-body ${isFloating ? 'idle-float' : 'idle-ground'}">
            ${figure}
            ${unit.shield ? `<div class="shield-dome"></div>` : ''}
          </div>
          ${big ? '' : ghost(figure, isFloating ? 'idle-float' : 'idle-ground')}
          <div class="scm-overhead ${predHtml ? 'aimed' : ''}">
            ${predHtml}
            ${bossScene(def.motif) ? `<span class="oh-name">${def.name.split(' ').pop()}</span>` : ''}
            <span class="oh-atk ${effAtk > def.atk! ? 'boost' : ''}">${pxIcon('sword', 11)}${effAtk}</span>
            <span class="oh-hp ${unit.hp < unit.maxHp ? 'hurt' : ''}">${pxIcon('heart', 11)}${this.shownHp(side, slot, unit.hp)}</span>
            ${fxIcons.length ? `<span class="oh-fx">${fxIcons.slice(0, 2).join('')}</span>` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="${classes.join(' ')}" data-side="${side}" data-slot="${slot}" style="left:${x}%;top:${y}%;--z:${zIndex};">
        <div class="${diamondCls}"></div>
        ${charHtml}
        ${overlayHtml}
      </div>
    `;
  }

  private renderPeekHandCard(cardId: string, idx: number): string {
    const c = getCard(cardId);
    const playable = this.isCardPlayableNow(idx);
    const selected = this.sel.kind === 'hand' && this.sel.handIdx === idx;
    return `
      <div class="peek-card ${c.name.length >= 8 ? 'name-xl' : c.name.length >= 7 ? 'name-l' : ''} ${gradeClass(c.id)} ${playable ? 'playable' : ''} ${selected ? 'selected' : ''}" data-hand-idx="${idx}">
        ${renderCardFace(c)}
        ${c.tier && c.tier >= 2 ? `<div class="ph-tier">제물${c.tier === 3 ? '2' : '1'}</div>` : ''}
      </div>
    `;
  }

  /** Name, skills and actions of the picked figure, kept off the battlefield. */
  private renderSelectedUnitDock(slot: number): string {
    const P0 = this.state.p[0];
    const unit = P0.board[slot];
    const master = MASTERS[P0.masterId];
    if (!unit && slot !== P0.masterSlot) return '';
    const c = unit ? getCard(unit.cardId) : null;
    const canMv = !P0.moveUsed && (!unit || !unit.stunned);
    const why = canSlotAttack(this.state, 0, slot)
      ? ''
      : unit?.frozen || unit?.stunned
        ? '얼어붙어 이번 턴은 쉽니다'
        : unit?.sick
          ? '방금 나와서 다음 턴부터 공격합니다'
          : slot >= 3 && P0.board[slot - 3] && !unit
            ? '앞에 아군이 있어 공격할 수 없습니다'
            : unit && slot >= 3 && !hasSkill(unit, 'ranged') && !hasSkill(unit, 'flying')
              ? '뒷줄에서는 닿지 않습니다. 앞줄로 옮기세요'
              : '이번 턴 공격을 마쳤습니다';
    const skills = unit ? unit.skills.map(s => `<span class="dock-skill">${pxSkillIcon(s, 14)}${SKILLS[s].name}</span>`).join('') : '';
    return `
      <div class="hand-tooltip-dock unit-dock ${c ? gradeClass(c.id) : ''}">
        <div class="htd-text">
          ${c ? c.name : master.name}
          <div class="htd-desc">${slot < 3 ? '앞줄' : '뒷줄'}${skills ? ` · ${skills}` : ''}</div>
          ${why ? `<div class="htd-why">${why}</div>` : ''}
        </div>
        <div class="htd-btns row">
          <button class="btn ghost" data-act="deselect">취소</button>
          ${canMv ? `<button class="btn" data-start-move="${slot}">${pxIcon('move', 16)} 이동</button>` : ''}
          ${c ? `<button class="btn ghost" data-inspect-card="${c.id}" aria-label="카드 상세">?</button>` : ''}
        </div>
      </div>
    `;
  }

  private renderSelectedCardDock(): string {
    if (this.sel.kind === 'unit') return this.renderSelectedUnitDock(this.sel.slot);
    if (this.sel.kind !== 'hand') return '';
    const P0 = this.state.p[0];
    const hIdx = this.sel.handIdx;
    const id = P0.hand[hIdx];
    if (!id) return '';
    const c = getCard(id);
    const playable = this.isCardPlayableNow(hIdx);
    const isInstant =
      playable &&
      (c.type === 'trap' || c.type === 'land' || (c.type === 'spell' && getSpellTargets(this.state, 0, c.id)[0] === null));
    const instantLabel = c.type === 'trap' ? '함정 세트' : c.type === 'land' ? '랜드 발동' : '마법 시전';

    return `
      <div class="hand-tooltip-dock el-${c.el} ${gradeClass(c.id)}">
        <div class="htd-text">
          <strong>${c.name}</strong> <span class="htd-meta">${c.tribe ? `[${TRIBES[c.tribe].name}] ` : ''}${cardTypeLabel(c)} · ${pxIcon('mana', 10)}${c.cost}</span>
          <div class="htd-desc">${c.desc}</div>
        </div>
        <div class="htd-btns">
          <button class="btn small ghost" data-act="deselect">취소</button>
          ${isInstant ? `<button class="btn small gold" data-act="confirmHand">${instantLabel}</button>` : ''}
          ${!P0.redrawUsed && !this.busy && this.state.cur === 0 ? `<button class="btn small ghost" data-act="redrawHand" title="턴당 1회 무료 패 교체">${pxIcon('redraw', 12)} 교체</button>` : ''}
          <button class="btn small ghost" data-inspect-card="${c.id}">자세히</button>
        </div>
      </div>
    `;
  }

  private renderResultModal(): string {
    if (this.state.winner === null || !this.finishReported || this.busy) return '';
    document.querySelectorAll('.cutin-banner, .turn-banner').forEach(el => el.remove());
    const won = this.state.winner === 0;
    const draw = this.state.winner === -1;
    const title = draw ? '무승부!' : won ? '승리!' : '패배...';
    const sub = draw
      ? '치열한 공방 끝에 승부가 나지 않았습니다.'
      : won
      ? `${josa(this.cfg.enemyName, '을', '를')} 제압했습니다! (총 ${Math.ceil(this.state.turnNo / 2)}턴)`
      : '진형과 제물·함정·종족 시너지를 조합해 다시 도전해 보세요!';

    const rewardLine = this.rewardSummary
      ? `<div class="reward-pill">${pxIcon('gold', 13)} <span>획득 골드 <strong>+${this.rewardSummary.rewardGold} G</strong></span>${
          this.rewardSummary.firstClearBonus > 0 ? `<small>첫 클리어 +${this.rewardSummary.firstClearBonus} G</small>` : ''
        }</div>`
      : '';

    return `
      <div class="modal-backdrop">
        <div class="rpg-panel result-panel ${won ? 'won' : 'lost'}">
          <div class="result-scene" style="background-image:url('./assets/scenes/${this.currentScene().replace('_tall', '_wide')}.png')">${
            !won && !draw && this.guardian
              ? '<img class="result-king" src="./assets/boss/stag.png" alt="" />'
              : renderFieldUnitHtml(MASTERS[this.state.p[won || draw ? 0 : 1].masterId].motif, !won && !draw, { sprite: won || draw ? undefined : this.cfg.enemySprite })
          }</div>
          <h2 class="result-title ${won || draw ? '' : 'lose'}">${title}</h2>
          <p class="result-sub">${sub}</p>
          ${rewardLine}
          <div class="result-btns">
            ${won && this.cfg.hasNextStage && this.cfg.onNextStage ? `<button class="btn gold" data-act="nextStage">다음 관문</button>` : ''}
            <button class="btn ${won ? 'ghost' : 'gold'}" data-act="rematch">다시 대전</button>
            ${this.cfg.onGoShop ? `<button class="btn ghost" data-act="goShop">카드 상점</button>` : ''}
            <button class="btn ghost" data-act="exit">나가기</button>
          </div>
        </div>
      </div>
    `;
  }

  public render() {
    if (this.destroyed) return;
    const P0 = this.state.p[0];
    const P1 = this.state.p[1];
    if (P0.hand.length !== this.handSize) {
      if (this.handSize >= 0) this.handMovedAt = performance.now();
      this.handSize = P0.hand.length;
    }
    const m0 = MASTERS[P0.masterId];
    const m1 = MASTERS[P1.masterId];
    const landCard = this.state.land ? getCard(this.state.land.cardId) : null;
    const stageThemeEl = !landCard && this.cfg.stage ? this.cfg.stage.el : null;
    const activeThemeEl = landCard ? landCard.el : stageThemeEl;

    const picking = this.sel.kind === 'hand' || this.sel.kind === 'unit';
    this.battleShell.className = `scm-battle mode-${this.layoutMode} ${activeThemeEl ? `land-${activeThemeEl}` : ''} ${picking ? 'picking' : ''} ${this.sel.kind === 'unit' ? 'picking-unit' : ''} ${this.sceneName.startsWith('b_') ? 'scene-boss' : ''} ${this.state.winner !== null && this.finishReported && !this.busy ? 'ended' : ''} ${this.modalCardId || this.confirmExit ? 'modal-open' : ''}`;
    this.setScene(this.currentScene());
    bgm.play(this.guardian ? 'stag' : this.sceneName.startsWith('b_') ? 'boss' : 'battle');
    this.guardian?.setHp(this.shownHp(1, P1.masterSlot, P1.hp), P1.maxHp);
    this.vfx.setLand(activeThemeEl);

    const p0Hp = this.shownHp(0, P0.masterSlot, P0.hp);
    const p1Hp = this.shownHp(1, P1.masterSlot, P1.hp);
    const p0HpPct = Math.max(0, Math.min(100, (p0Hp / P0.maxHp) * 100));
    const p1HpPct = Math.max(0, Math.min(100, (p1Hp / P1.maxHp) * 100));
    const p0ManaLabel = P0.mana > P0.maxMana ? `${P0.mana}(+${P0.mana - P0.maxMana})` : `${P0.mana}/${P0.maxMana}`;
    const p1ManaLabel = P1.mana > P1.maxMana ? `${P1.mana}` : `${P1.mana}/${P1.maxMana}`;
    // Active Tribe Synergies on Player Board!
    const myTribes = getActiveTribes(this.state, 0);
    const tribePillsHtml = myTribes
      .map(t => `<span class="scm-tribe-chip" style="border-color:${TRIBES[t].color};color:${TRIBES[t].color};">${TRIBES[t].name} 결속</span>`)
      .join('');

    const canSkill = !this.busy && this.state.cur === 0 && getMasterSkillTargets(this.state, 0).length > 0;
    const canEnd = !this.busy && this.state.cur === 0 && this.state.winner === null;

    const cellsHtml: string[] = [];
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(1, s));
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(0, s));

    this.domLayer.innerHTML = `
      <div class="hud hud-player">
        ${renderFaceHtml(m0.motif, m0.el)}
        <div class="hud-col">
          <div class="hud-name">${P0.name}</div>
          <div class="hud-bar"><i style="width:${p0HpPct}%"></i><b>${p0Hp} / ${P0.maxHp}</b></div>
          <div class="hud-row">
            <span class="hud-gems" title="마나">${Array.from({ length: Math.max(P0.maxMana, P0.mana) }, (_, i) => `<i class="${i < P0.mana ? 'on' : ''}"></i>`).join('')}</span>
            <span>${p0ManaLabel}</span>
          </div>
          <div class="hud-traps">
            <span class="hud-row"><span title="남은 덱">${pxIcon('card', 14)}${P0.deck.length}</span></span>
            ${P0.traps.map(t => `<button class="peek-trap-card" data-inspect-card="${t.cardId}" title="${getCard(t.cardId).name}">${pxIcon('lock', 14)}함정</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="hud hud-rival">
        ${renderFaceHtml(m1.motif, m1.el, this.guardian ? 'stag' : this.cfg.enemySprite)}
        <div class="hud-col">
          <div class="hud-name">${P1.name}</div>
          <div class="hud-bar"><i style="width:${p1HpPct}%"></i><b>${p1Hp} / ${P1.maxHp}</b></div>
          <div class="hud-row">
            <span title="마나">${pxIcon('mana', 14)}${p1ManaLabel}</span>
            <span title="손패">${pxIcon('card', 14)}${P1.hand.length}</span>
            ${P1.traps.length ? `<span title="함정">${pxIcon('lock', 14)}${P1.traps.length}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="hud-center">
        <div class="hud-sys">
          <div class="vs-turn">${Math.ceil(this.state.turnNo / 2)}턴</div>
          <button class="sys-mini" data-act="toggleLog" title="전투 로그" aria-label="전투 로그">${pxIcon('scroll', 16)}</button>
          <button class="sys-mini" data-act="speed" title="배속" aria-label="배속">${this.fastMode ? '2배' : '1배'}</button>
          <button class="sys-mini" data-act="askExit" title="나가기" aria-label="나가기">✕</button>
        </div>
        <div class="scm-yellow-msg">${this.message}</div>
        ${
          landCard || tribePillsHtml
            ? `<div class="scm-prompt-extras">
                ${landCard ? `<button class="scm-land-chip el-${landCard.el}" data-inspect-card="${landCard.id}">${pxElementIcon(landCard.el, 14)} ${landCard.name}</button>` : ''}
                ${tribePillsHtml}
              </div>`
            : ''
        }
      </div>

      ${
        this.showLog
          ? `<div class="log-shade" data-act="toggleLog"></div><div class="battle-log-drawer">
              <div class="bld-head"><span>${pxIcon('scroll', 13)} 최근 전투 기록</span><button class="sys-mini" data-act="toggleLog">✕</button></div>
              <div class="bld-list">${this.battleLog.length ? this.battleLog.map(l => `<div>${l}</div>`).join('') : '<div>아직 기록이 없습니다.</div>'}</div>
            </div>`
          : ''
      }

      <!-- ISOMETRIC QUARTER-VIEW DUEL FIELD -->
      <div class="iso-stage ${this.needsTiles() ? 'tiles-only' : ''} ${this.sel.kind === 'skill' || (this.sel.kind === 'unit' && canSlotAttack(this.state, 0, this.sel.slot)) ? 'targeting' : ''}">
        ${this.renderSlabs()}
        ${cellsHtml.join('')}
      </div>

      <!-- Right Edge: Master Skill + MY TURN END -->
      <div class="scm-right-controls">
        <button class="scm-skill-btn ${this.sel.kind === 'skill' ? 'on' : ''}" data-act="toggleSkill" ${canSkill ? '' : 'disabled'} title="${m0.skillName}: ${m0.skillDesc}">
          <span>${pxIcon('star', 14)} ${m0.skillName}</span>
          <small>${pxIcon('mana', 10)}${m0.skillCost}</small>
        </button>
        <button class="scm-turn-end" data-act="endTurn" ${canEnd ? '' : 'disabled'}>
          <span class="turn-bell"></span>
          <span class="turn-txt">턴 종료</span>
        </button>
      </div>

      <!-- Floating Selected Hand Card Tooltip + Instant Cast / Redraw Dock -->
      ${this.renderSelectedCardDock()}

      <!-- BOTTOM PEEK HAND STRIP -->
      <div class="scm-hand">
        ${P0.hand.map((id, idx) => this.renderPeekHandCard(id, idx)).join('')}
      </div>

      ${this.modalCardId ? renderCardDetailModalHtml(this.modalCardId) : ''}
      ${this.renderResultModal()}
      ${
        this.confirmExit && this.state.winner === null
          ? `<div class="modal-backdrop"><div class="rpg-panel result-panel"><h2 class="result-title small">전투를 포기할까요?</h2><p class="result-sub">이번 전투의 보상은 받지 못합니다.</p><div class="result-btns"><button class="btn gold" data-act="stay">계속 싸우기</button><button class="btn ghost" data-act="exit">포기하고 나가기</button></div></div></div>`
          : ''
      }
    `;

    if (this.guardian) this.domLayer.querySelector('.stag-place')?.replaceWith(this.guardian.el);
    this.settleTags();
    this.bindEvents();
  }

  private bindEvents() {
    this.domLayer.querySelectorAll<HTMLElement>('.iso-cell').forEach(el => {
      el.onclick = () => {
        const side = Number(el.dataset.side) as 0 | 1;
        const slot = Number(el.dataset.slot);
        this.handleCellClick(side, slot);
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-start-move]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        const fromSlot = Number(btn.dataset.startMove);
        this.sel = { kind: 'move', from: fromSlot };
        this.message = '이동하거나 위치를 맞바꿀 아군 칸을 터치하세요';
        this.render();
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-hand-idx]').forEach(el => {
      el.onclick = () => this.handleHandClick(Number(el.dataset.handIdx));
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-inspect-card]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        this.modalCardId = el.dataset.inspectCard!;
        this.render();
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-close-modal]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.modalCardId = null;
        this.render();
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === 'endTurn') {
          // A second tap meant for a dock button that just closed lands here: ignore it
          if (performance.now() - this.dockClosedAt < 650) return;
          sfx.play('click');
          this.executePlayerAction({ type: 'endTurn' });
        } else if (act === 'toggleSkill') {
          sfx.play('click');
          const m = MASTERS[this.state.p[0].masterId];
          if (this.sel.kind === 'skill') {
            this.sel = { kind: 'none' };
            this.message = '마스터 스킬을 취소했습니다';
          } else {
            this.sel = { kind: 'skill' };
            this.message = `[${m.skillName}] ${m.skillDesc}`;
          }
          this.render();
        } else if (act === 'confirmHand' && this.sel.kind === 'hand') {
          const hIdx = this.sel.handIdx;
          const c = getCard(this.state.p[0].hand[hIdx]);
          if (c.type === 'trap') this.executePlayerAction({ type: 'setTrap', handIdx: hIdx });
          else if (c.type === 'land') this.executePlayerAction({ type: 'playLand', handIdx: hIdx });
          else if (c.type === 'spell') this.executePlayerAction({ type: 'playSpell', handIdx: hIdx, target: null });
        } else if (act === 'redrawHand' && this.sel.kind === 'hand') {
          this.executePlayerAction({ type: 'redraw', handIdx: this.sel.handIdx });
        } else if (act === 'toggleLog') {
          sfx.play('click');
          this.showLog = !this.showLog;
          this.render();
        } else if (act === 'speed') {
          sfx.play('click');
          this.fastMode = !this.fastMode;
          this.render();
        } else if (act === 'deselect') {
          sfx.play('click');
          this.dockClosedAt = performance.now();
          this.sel = { kind: 'none' };
          this.message = '카드를 고르거나 캐릭터를 터치하세요';
          this.render();
        } else if (act === 'askExit' || act === 'stay') {
          sfx.play('click');
          this.confirmExit = act === 'askExit';
          this.render();
        } else if (act === 'exit') {
          sfx.play('click');
          this.destroy();
          this.cfg.onExit();
        } else if (act === 'rematch') {
          sfx.play('click');
          this.destroy();
          new BattleController(this.root, this.cfg);
        } else if (act === 'nextStage' && this.cfg.onNextStage) {
          sfx.play('click');
          this.destroy();
          this.cfg.onNextStage();
        } else if (act === 'goShop' && this.cfg.onGoShop) {
          sfx.play('click');
          this.destroy();
          this.cfg.onGoShop();
        }
      };
    });
  }
}

export function formatCardQuickLine(cardId: string): string {
  const c = getCard(cardId);
  return `${c.name} (${cardTypeLabel(c)} · 비용 ${c.cost}) — ${c.desc}`;
}
