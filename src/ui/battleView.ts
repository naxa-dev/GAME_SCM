import { chooseAiAction } from '../ai/aiPlayer';
import { renderCardArtSvg, renderCharacterSpriteHtml } from '../art/svgArt';
import { sfx } from '../audio/sfx';
import { ELEMENTS, getCard, MASTERS, SKILLS } from '../data/cards';
import {
  applyAction,
  canSlotAttack,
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
import { cardTypeLabel, renderCardDetailModalHtml } from './cardHtml';
import { PixelVfxLayer } from './pixelVfx';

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
  private rewardSummary: { rewardGold: number; firstClearBonus: number } | null = null;
  private isPortrait = true;
  private onResizeBound: () => void;
  private battleLog: string[] = [];
  private showLog = false;

  constructor(root: HTMLElement, cfg: BattleConfig) {
    this.root = root;
    this.cfg = cfg;
    this.isPortrait = window.innerHeight > window.innerWidth * 1.05;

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

    // Persistent shell: DOM layer + Pixel VFX Canvas sibling (so animations never reset on render!)
    this.root.innerHTML = `<div class="scm-battle"><div class="scm-dom-layer"></div></div>`;
    this.battleShell = this.root.querySelector('.scm-battle') as HTMLElement;
    this.domLayer = this.root.querySelector('.scm-dom-layer') as HTMLElement;
    this.vfx = new PixelVfxLayer(this.battleShell);

    this.onResizeBound = () => {
      if (this.destroyed) return;
      const nextP = window.innerHeight > window.innerWidth * 1.05;
      this.vfx.syncSize(this.battleShell);
      if (nextP !== this.isPortrait) {
        this.isPortrait = nextP;
        this.render();
      }
    };
    window.addEventListener('resize', this.onResizeBound);

    this.message = state.cur === 0 ? '카드를 터치해 소환하거나 캐릭터를 터치하세요' : `${cfg.enemyName}의 선공입니다...`;
    this.render();

    if (cfg.stage) {
      this.showCutin(`⚔️ ${cfg.stage.name}: "${cfg.stage.quote}"`, 'normal', 1650);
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
    this.vfx.destroy();
  }

  private isoPos(side: 0 | 1, slot: number): { x: number; y: number } {
    const col = slot % 3;
    const isFront = slot < 3;
    let depth: number;
    if (side === 1) depth = isFront ? 1.0 : 0.0;
    else depth = isFront ? 2.4 : 3.4;

    if (this.isPortrait) {
      // Mobile-first portrait isometric layout: generous row spacing so Master overhead clears front-center 소환 tag
      const x = 18.5 + col * 24.5 + depth * 3.5;
      const y = 25.5 - col * 3.4 + depth * 11.4;
      return { x, y };
    }
    // Classic Soul Card Master 4 widescreen diagonal corridor
    const x = 15.5 + depth * 12.2 + col * 11.4;
    const y = 46.5 + depth * 8.4 - col * 8.2;
    return { x, y };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, this.fastMode ? Math.round(ms * 0.45) : ms));
  }

  private getCellEl(side: 0 | 1, slot: number): HTMLElement | null {
    return this.domLayer.querySelector(`.iso-cell[data-side="${side}"][data-slot="${slot}"]`);
  }

  private showCutin(text: string, variant: 'normal' | 'trap' | 'sac' = 'normal', duration = 1250) {
    const el = document.createElement('div');
    el.className = `cutin-banner ${variant}`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), this.fastMode ? Math.round(duration * 0.55) : duration);
  }

  private showTurnBanner(isPlayer: boolean) {
    const el = document.createElement('div');
    el.className = `turn-banner ${isPlayer ? 'me' : 'opp'}`;
    el.innerHTML = `<span>${isPlayer ? 'YOUR TURN' : 'ENEMY TURN'}</span>`;
    this.battleShell.appendChild(el);
    setTimeout(() => el.remove(), this.fastMode ? 520 : 880);
  }

  private showFloat(side: 0 | 1, slot: number, text: string, cls: 'dmg' | 'super' | 'heal' | 'info') {
    const cell = this.getCellEl(side, slot);
    if (!cell) return;
    const pop = document.createElement('div');
    pop.className = `float-pop ${cls}`;
    pop.textContent = text;
    cell.appendChild(pop);
    setTimeout(() => pop.remove(), 950);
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
    fig.classList.remove('anim-summon', 'anim-sac-summon', 'anim-lunge-tl', 'anim-lunge-br', 'anim-lunge-up', 'anim-lunge-down', 'anim-hit', 'anim-warp');
    void (fig as HTMLElement).offsetWidth;
    fig.classList.add(cls);
  }

  private pushLog(line: string) {
    this.battleLog.unshift(`[T${this.state.turnNo}] ${line}`);
    if (this.battleLog.length > 16) this.battleLog.pop();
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
          const sacOrigins = ev.sacrificed.map(s => this.isoPos(ev.side, s));
          this.vfx.spawnSummon(pos.x, pos.y, def.el, isSac, sacOrigins);
          this.playBodyAnim(ev.side, ev.slot, isSac ? 'anim-sac-summon' : 'anim-summon');

          if (isSac) {
            sfx.play('sacrifice');
            this.triggerShake(true);
            this.message = `${def.name} 제물 강림!`;
            this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${def.name} 제물 강림(Lv.${def.tier})`);
            this.showCutin(`✦ 제물 강림! ${def.name} (Lv.${def.tier})`, 'sac');
          } else {
            sfx.play('summon');
            this.message = ev.side === 0 ? `${def.name} 소환 완료!` : `상대가 ${def.name}을(를) 소환했습니다`;
            this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${def.name} 소환`);
          }
          break;
        }

        case 'castSpell': {
          const def = getCard(ev.cardId);
          sfx.play('spell');
          if (!ev.countered) {
            this.message = `${def.name} 마법 발동!`;
            this.pushLog(`${ev.side === 0 ? '아군' : '적'} 마법 ${def.name} 발동`);
            const fromPos = this.isoPos(ev.side, this.state.p[ev.side].masterSlot);
            if (ev.target) {
              const toPos = this.isoPos(ev.target.side, ev.target.slot);
              this.vfx.spawnProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, def.el, true);
            } else {
              const opp: 0 | 1 = ev.side === 0 ? 1 : 0;
              const centerPos = this.isoPos(opp, 1);
              this.vfx.spawnProjectile(fromPos.x, fromPos.y, centerPos.x, centerPos.y, def.el, true);
            }
            this.showCutin(`✨ 마법 발동! ${def.name}`, 'normal', 950);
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
          this.message = `⚡ ${ev.text}`;
          this.pushLog(`⚡ 함정: ${ev.text}`);
          this.showCutin(`⚡ 함정 발동! ${ev.text}`, 'trap', 1300);
          this.render();
          await this.delay(680);
          break;
        }

        case 'landChange': {
          const def = getCard(ev.cardId);
          sfx.play('land');
          this.vfx.setLand(def.el);
          this.vfx.spawnSummon(50, 48, def.el, true);
          this.message = `🌍 랜드 지배: ${def.name}`;
          this.pushLog(`🌍 랜드 변경 → ${def.name}`);
          this.showCutin(`🌍 랜드 지배! ${def.name}`, 'normal', 1100);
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
          const opp: 0 | 1 = ev.side === 0 ? 1 : 0;
          const fromPos = this.isoPos(ev.side, ev.from);
          const toPos = this.isoPos(opp, ev.to);
          const attacker = this.state.p[ev.side].board[ev.from];
          const atkEl: ElementType = ev.isMaster ? this.state.p[ev.side].el : (attacker?.el ?? 'neutral');
          const atkName = ev.isMaster ? this.state.p[ev.side].name : (attacker ? getCard(attacker.cardId).name : '생물');
          this.message = `${atkName}의 공격!`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${atkName} 공격`);

          if (ev.ranged) {
            this.vfx.spawnProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, atkEl, false);
          } else {
            const lungeCls = this.isPortrait
              ? ev.side === 0 ? 'anim-lunge-up' : 'anim-lunge-down'
              : ev.side === 0 ? 'anim-lunge-tl' : 'anim-lunge-br';
            this.playBodyAnim(ev.side, ev.from, lungeCls);
            this.vfx.spawnSlashImpact(toPos.x, toPos.y, atkEl, false);
          }
          this.playBodyAnim(opp, ev.to, 'anim-hit');
          break;
        }

        case 'masterSkill': {
          const m = MASTERS[ev.masterId];
          sfx.play('spell');
          this.message = `★ ${m.skillName} 발동!`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 마스터 스킬 ${m.skillName}`);
          const fromPos = this.isoPos(ev.side, this.state.p[ev.side].masterSlot);
          if (ev.target) {
            const toPos = this.isoPos(ev.target.side, ev.target.slot);
            if (ev.masterId === 'sera') this.vfx.spawnHeal(toPos.x, toPos.y);
            else if (ev.masterId === 'kain') this.vfx.spawnProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'fire', true);
          }
          this.showCutin(`★ 마스터 스킬! ${m.skillName}`, 'sac', 950);
          break;
        }

        case 'dmg': {
          const heavy = ev.superEff || ev.amount >= 4 || ev.slot === this.state.p[ev.side].masterSlot;
          sfx.play(ev.superEff ? 'superHit' : 'hit');
          const pos = this.isoPos(ev.side, ev.slot);
          if (heavy) {
            this.vfx.spawnSlashImpact(pos.x, pos.y, ev.superEff ? 'light' : 'fire', true);
            this.triggerShake(ev.amount >= 5 || !!ev.superEff);
          } else {
            this.triggerShake(false);
          }
          this.playBodyAnim(ev.side, ev.slot, 'anim-hit');
          this.showFloat(ev.side, ev.slot, ev.superEff ? `약점 -${ev.amount}!` : `-${ev.amount}`, ev.superEff ? 'super' : 'dmg');
          const targetName = ev.targetName ?? (ev.slot === this.state.p[ev.side].masterSlot ? this.state.p[ev.side].name : '생물');
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${targetName} -${ev.amount} 피해${ev.superEff ? '(약점)' : ''}`);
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
          sfx.play('shield');
          this.showFloat(ev.side, ev.slot, '보호막!', 'info');
          break;

        case 'freeze':
          this.showFloat(ev.side, ev.slot, '❄️빙결', 'info');
          break;

        case 'buff': {
          sfx.play('heal');
          const pos = this.isoPos(ev.side, ev.slot);
          this.vfx.spawnHeal(pos.x, pos.y);
          this.showFloat(ev.side, ev.slot, ev.text ?? '강화!', 'info');
          break;
        }

        case 'death': {
          const def = getCard(ev.cardId);
          const pos = this.isoPos(ev.side, ev.slot);
          this.vfx.spawnDeathDissolve(pos.x, pos.y, def.el);
          this.pushLog(`💀 ${def.name} 파괴`);
          break;
        }

        case 'revive': {
          sfx.play('revive');
          const def = getCard(ev.cardId);
          const pos = this.isoPos(ev.side, ev.slot);
          this.vfx.spawnSummon(pos.x, pos.y, def.el, false);
          this.pushLog(`✨ ${def.name} 부활!`);
          this.showCutin(`✨ 부활! ${def.name} 복귀!`, 'normal', 1000);
          this.showFloat(ev.side, ev.slot, '부활!', 'heal');
          break;
        }

        case 'win':
          sfx.play(ev.winner === 0 ? 'victory' : 'defeat');
          this.message = ev.winner === 0 ? '🏆 전투 승리!' : ev.winner === -1 ? '무승부!' : '💀 전투 패배...';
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
    this.sel = { kind: 'none' };
    this.message = '카드를 선택하거나 공격할 캐릭터를 터치하세요';
    const events = applyAction(this.state, action, true);
    this.render();
    await this.handleEvents(events);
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
    await this.delay(460);

    let guard = 0;
    while (!this.destroyed && this.state.winner === null && this.state.cur === 1 && guard++ < 25) {
      const action = chooseAiAction(this.state, this.cfg.difficulty);
      const events = applyAction(this.state, action, true);
      this.render();
      await this.handleEvents(events);
      if (action.type === 'endTurn') break;
      await this.delay(520);
    }

    this.busy = false;
    if (!this.destroyed && this.state.winner === null) {
      this.message = '소환할 카드를 선택하거나 공격할 캐릭터를 터치하세요';
      this.render();
    } else if (!this.destroyed) {
      this.render();
    }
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
      this.message = `[${def.name}] 아래 '함정 세트' 버튼이나 카드를 다시 터치하세요`;
    } else if (def.type === 'land') {
      this.message = `[${def.name}] 아래 '랜드 발동' 버튼이나 카드를 다시 터치하세요`;
    } else {
      const tgts = getSpellTargets(this.state, 0, id);
      this.message = tgts[0] === null
        ? `[${def.name}] 아래 '마법 시전' 버튼이나 카드를 다시 터치하세요`
        : `[${def.name}] 마법 대상을 터치하세요`;
    }
    this.render();
  }

  private handleCellClick(side: 0 | 1, slot: number) {
    if (this.busy || this.state.winner !== null) return;
    const P = this.state.p[side];
    const unit = P.board[slot];
    const isMaster = slot === P.masterSlot;

    // 1. Hand card targeting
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
            this.message = `[${def.name}] 제물 1/2 선택! 두 번째 제물을 터치하세요`;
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

    // 2. Unit selected -> Attack enemy OR direct Move to empty own tile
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

    // 3. Explicit Move (Position Swap)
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

    // 4. Master Skill targeting
    if (this.sel.kind === 'skill' && this.state.cur === 0) {
      const tgts = getMasterSkillTargets(this.state, 0);
      if (tgts.some(t => t && t.side === side && t.slot === slot)) {
        this.executePlayerAction({ type: 'masterSkill', target: { side, slot } });
        return;
      }
    }

    // 5. Select own unit or Master
    if (side === 0 && this.state.cur === 0 && (unit || isMaster)) {
      sfx.play('click');
      this.sel = { kind: 'unit', slot };
      const canAtk = canSlotAttack(this.state, 0, slot);
      const canMv = !this.state.p[0].moveUsed && (!unit || !unit.stunned);
      if (canAtk && canMv) this.message = '공격할 생물(주황) 또는 이동할 칸(파랑)을 터치하세요';
      else if (canAtk) this.message = '공격할 적 캐릭터(주황 타일)를 터치하세요';
      else if (unit && unit.sick) this.message = '소환 후유증: 다음 턴부터 공격 가능 (✥ 이동·교체는 가능!)';
      else if (unit && slot >= 3 && !hasSkill(unit, 'ranged') && !hasSkill(unit, 'flying'))
        this.message = '뒷열 근접 캐릭터: 앞열로 이동(✥)하면 공격할 수 있습니다';
      else if (canMv) this.message = '빈 칸 이동 또는 ✥ 버튼으로 아군과 위치를 교체하세요';
      else this.message = '이번 턴 행동을 마친 캐릭터입니다 (? 버튼으로 상세 확인)';
      this.render();
      return;
    }

    // Inspect enemy unit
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
    const unit = P.board[slot];
    const isMaster = slot === P.masterSlot;
    const { x, y } = this.isoPos(side, slot);
    const zIndex = Math.round(y);

    const classes = ['iso-cell', side === 1 ? 'opp-cell' : 'me-cell'];
    if (unit || isMaster) classes.push('occupied');

    let diamondCls = 'iso-diamond';
    let overlayHtml = '';
    let contextBubbles = '';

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
          const canMv = !this.state.p[0].moveUsed && (!unit || !unit.stunned);
          const firstSkill = unit && unit.skills.length > 0 ? SKILLS[unit.skills[0]].name : null;
          contextBubbles = `
            <div class="scm-ctx-group">
              ${unit ? `<button class="scm-bubble info-b" data-inspect-card="${unit.cardId}" title="카드 상세">?</button>` : ''}
              ${canMv ? `<button class="scm-bubble move-b" data-start-move="${slot}" title="위치 교체">✥</button>` : ''}
              ${firstSkill ? `<div class="scm-skill-pill"><span>${firstSkill}</span><em class="p-dot">P</em></div>` : ''}
            </div>
          `;
        } else if (side === 1 && canSlotAttack(this.state, 0, selSlot) && getAttackTargets(this.state, 0, selSlot).includes(slot)) {
          classes.push('tgt-hit');
          diamondCls += ' dia-orange';
          const pred = predictAttack(this.state, 0, selSlot, slot);
          const superTxt = pred.superEff ? '🔥' : '';
          overlayHtml = `<div class="iso-tag hit-tag">${superTxt}⚔️${pred.dmg}${pred.counter > 0 ? `/반격${pred.counter}` : ''}</div>`;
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
                overlayHtml = `<div class="iso-tag sac-tag-iso">제물1/2✓</div>`;
              } else {
                diamondCls += ' dia-sac';
                overlayHtml = `<div class="iso-tag sac-tag-iso">${this.sel.sacPicked.length === 0 && unit.tier >= 2 ? '대제물' : '제물'}</div>`;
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

    // Distinct rival armor tint when Enemy uses same Master archetype as Player!
    const rivalTintCls = side === 1 && P.masterId === this.state.p[0].masterId ? 'rival-alt-tint' : '';

    let charHtml = '';
    if (isMaster) {
      const m = MASTERS[P.masterId];
      const clampedHp = Math.max(0, P.hp);
      charHtml = `
        <div class="sd-unit is-master el-${m.el} ${rivalTintCls}">
          <div class="sd-shadow"></div>
          <div class="sd-body idle-ground">
            ${renderCharacterSpriteHtml(m.motif, m.el, { facingDown: side === 1, tier: 2 })}
          </div>
          <div class="scm-overhead master-oh">
            <span class="oh-crown">${side === 0 ? '👑' : '💀'}</span>
            <span class="oh-atk">🗡️${P.masterAtk}</span>
            <span class="oh-hp ${clampedHp < P.maxHp ? 'hurt' : ''}">❤️${clampedHp}</span>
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
      ].filter(Boolean).join(' ');

      const fxIcons: string[] = [];
      if (isReadyUnit) fxIcons.push('⚔️');
      if (unit.sick) fxIcons.push('💤');
      if (unit.tier >= 2) fxIcons.push(`★${unit.tier}`);
      if (hasSkill(unit, 'taunt')) fxIcons.push('🛡️');
      if (hasSkill(unit, 'thorns')) fxIcons.push('🌵');
      if (hasSkill(unit, 'chivalry')) fxIcons.push('⚜️');
      if (hasSkill(unit, 'revive') && !unit.revivedUsed) fxIcons.push('✨');
      if (hasSkill(unit, 'ranged')) fxIcons.push('🏹');
      if (hasSkill(unit, 'double')) fxIcons.push('⚡');
      if (unit.shield) fxIcons.push('🔰');
      if (unit.poison > 0) fxIcons.push('☠️');
      if (unit.frozen || unit.stunned) fxIcons.push('❄️');

      charHtml = `
        <div class="${uCls}">
          <div class="sd-shadow"></div>
          <div class="sd-body ${isFloating ? 'idle-float' : 'idle-ground'}">
            ${renderCharacterSpriteHtml(def.motif, unit.el, { facingDown: side === 1, tier: unit.tier })}
            ${unit.shield ? `<div class="shield-dome"></div>` : ''}
          </div>
          <div class="scm-overhead">
            <span class="oh-atk ${effAtk > def.atk! ? 'boost' : ''}">🗡️${effAtk}</span>
            <span class="oh-hp ${unit.hp < unit.maxHp ? 'hurt' : ''}">❤️${Math.max(0, unit.hp)}</span>
            ${fxIcons.length ? `<span class="oh-fx">${fxIcons.slice(0, 3).join('')}</span>` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="${classes.join(' ')}" data-side="${side}" data-slot="${slot}" style="left:${x}%;top:${y}%;z-index:${zIndex};">
        <div class="${diamondCls}"></div>
        ${charHtml}
        ${overlayHtml}
        ${contextBubbles}
      </div>
    `;
  }

  private renderPeekHandCard(cardId: string, idx: number): string {
    const c = getCard(cardId);
    const playable = this.isCardPlayableNow(idx);
    const selected = this.sel.kind === 'hand' && this.sel.handIdx === idx;
    const headerStats =
      c.type === 'creature'
        ? `<span class="ph-atk">🗡️${c.atk}</span><span class="ph-hp">❤️${c.hp}</span><span class="ph-cost">💎${c.cost}</span>`
        : `<span class="ph-type">${cardTypeLabel(c)}</span><span class="ph-cost">💎${c.cost}</span>`;

    return `
      <div class="peek-card el-${c.el} ${playable ? 'playable' : ''} ${selected ? 'selected' : ''}" data-hand-idx="${idx}">
        <div class="ph-stats">${headerStats}</div>
        <div class="ph-name">${c.name}</div>
        <div class="ph-art">${renderCardArtSvg(c.motif, c.el)}</div>
        ${c.tier && c.tier >= 2 ? `<div class="ph-tier">제물${c.tier === 3 ? '2' : '1'}</div>` : ''}
      </div>
    `;
  }

  private renderSelectedCardDock(): string {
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
      <div class="hand-tooltip-dock el-${c.el}">
        <div class="htd-text">
          <strong>${c.name}</strong> <span class="htd-meta">(${cardTypeLabel(c)} · 💎${c.cost})</span>
          <div class="htd-desc">${c.desc}</div>
        </div>
        <div class="htd-btns">
          ${isInstant ? `<button class="btn small gold" data-act="confirmHand">${instantLabel}</button>` : ''}
          ${!P0.redrawUsed && !this.busy && this.state.cur === 0 ? `<button class="btn small ghost" data-act="redrawHand" title="턴당 1회 무료 패 교체">🔄 교체</button>` : ''}
          <button class="btn small ghost" data-inspect-card="${c.id}">?</button>
        </div>
      </div>
    `;
  }

  private renderResultModal(): string {
    if (this.state.winner === null) return '';
    const won = this.state.winner === 0;
    const draw = this.state.winner === -1;
    const title = draw ? '무승부!' : won ? '🏆 승 리!' : '💀 패 배...';
    const sub = draw
      ? '치열한 공방 끝에 승부가 나지 않았습니다.'
      : won
      ? `${this.cfg.enemyName}을(를) 제압했습니다! (총 ${this.state.turnNo}턴)`
      : '진형과 제물·함정·패 교체를 활용해 다시 도전해 보세요!';

    const rewardLine = this.rewardSummary
      ? `<div class="reward-pill">✦ 획득 골드: <strong>+${this.rewardSummary.rewardGold} G</strong>${
          this.rewardSummary.firstClearBonus > 0 ? ` (첫 클리어 +${this.rewardSummary.firstClearBonus} G 포함!)` : ''
        }</div>`
      : '';

    return `
      <div class="modal-backdrop">
        <div class="rpg-panel" style="width:min(340px,90vw);text-align:center;">
          <h2 class="retro-font" style="margin:6px 0;font-size:28px;color:${won ? 'var(--gold-bright)' : 'var(--crimson)'};">${title}</h2>
          <p style="font-size:13px;color:var(--muted);margin:6px 0 10px;font-family:'Pretendard',sans-serif;">${sub}</p>
          ${rewardLine}
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
            ${won && this.cfg.hasNextStage && this.cfg.onNextStage ? `<button class="btn gold" data-act="nextStage">다음 관문 ⚔️</button>` : ''}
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
    const m0 = MASTERS[P0.masterId];
    const m1 = MASTERS[P1.masterId];
    const landCard = this.state.land ? getCard(this.state.land.cardId) : null;

    const stageThemeEl = !landCard && this.cfg.stage ? this.cfg.stage.el : null;
    const activeThemeEl = landCard ? landCard.el : stageThemeEl;

    this.battleShell.className = `scm-battle ${this.isPortrait ? 'mode-portrait' : 'mode-landscape'} ${activeThemeEl ? `land-${activeThemeEl}` : ''}`;
    this.battleShell.style.backgroundImage = `url('./assets/iso_arena_bg.jpg')`;
    this.vfx.setLand(activeThemeEl);

    const p0Hp = Math.max(0, P0.hp);
    const p1Hp = Math.max(0, P1.hp);
    const p0HpPct = Math.max(0, Math.min(100, (p0Hp / P0.maxHp) * 100));
    const p1HpPct = Math.max(0, Math.min(100, (p1Hp / P1.maxHp) * 100));
    const p0ManaLabel = P0.mana > P0.maxMana ? `💎${P0.mana}(+${P0.mana - P0.maxMana})` : `💎${P0.mana}/${P0.maxMana}`;
    const p1ManaLabel = P1.mana > P1.maxMana ? `💎${P1.mana}` : `💎${P1.mana}/${P1.maxMana}`;
    const rivalTintCls = P1.masterId === P0.masterId ? 'rival-alt-tint' : '';

    const canSkill = !this.busy && this.state.cur === 0 && getMasterSkillTargets(this.state, 0).length > 0;
    const canEnd = !this.busy && this.state.cur === 0 && this.state.winner === null;

    const cellsHtml: string[] = [];
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(1, s));
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(0, s));

    this.domLayer.innerHTML = `
      <div class="arena-overlay"></div>

      <!-- TOP VS MASTER HEADER -->
      <div class="scm-topbar">
        <div class="vs-side vs-left">
          <div class="vs-portrait el-${m1.el} ${rivalTintCls}">${renderCharacterSpriteHtml(m1.motif, m1.el, { facingDown: true })}</div>
          <div class="vs-info">
            <div class="vs-meta">
              <span class="vs-mana">${p1ManaLabel}</span>
              <span class="vs-cards">🃏${P1.hand.length}</span>
              ${P1.traps.length ? `<span class="vs-trap-cnt">🔒${P1.traps.length}</span>` : ''}
            </div>
            <div class="vs-hpbar"><div class="vs-hpfill opp" style="width:${p1HpPct}%"></div><span>${p1Hp}/${P1.maxHp}</span></div>
            <div class="vs-name">${P1.name}</div>
          </div>
        </div>

        <div class="vs-center">
          <div class="vs-turn">T${this.state.turnNo}</div>
          <div class="vs-sys-btns">
            <button class="sys-mini" data-act="toggleLog" title="전투 로그">📜</button>
            <button class="sys-mini" data-act="speed" title="배속">${this.fastMode ? '2x' : '1x'}</button>
            <button class="sys-mini" data-act="exit" title="나가기">✕</button>
          </div>
        </div>

        <div class="vs-side vs-right">
          <div class="vs-info right">
            <div class="vs-meta right">
              <span class="vs-cards">🃏${P0.hand.length}</span>
              <span class="vs-mana">${p0ManaLabel}</span>
            </div>
            <div class="vs-hpbar"><div class="vs-hpfill me" style="width:${p0HpPct}%"></div><span>${p0Hp}/${P0.maxHp}</span></div>
            <div class="vs-name">${P0.name}</div>
          </div>
          <div class="vs-portrait el-${m0.el}">${renderCharacterSpriteHtml(m0.motif, m0.el, { facingDown: false })}</div>
        </div>
      </div>

      <!-- Yellow Retro Instruction Text + Land Chip -->
      <div class="scm-prompt-bar">
        <div class="scm-yellow-msg">${this.message}</div>
        ${landCard ? `<div class="scm-prompt-extras"><button class="scm-land-chip el-${landCard.el}" data-inspect-card="${landCard.id}">${ELEMENTS[landCard.el].icon} 랜드: ${landCard.name}</button></div>` : ''}
      </div>

      ${
        this.showLog
          ? `<div class="battle-log-drawer">
              <div class="bld-head"><span>📜 최근 전투 기록</span><button class="sys-mini" data-act="toggleLog">✕</button></div>
              <div class="bld-list">${this.battleLog.length ? this.battleLog.map(l => `<div>${l}</div>`).join('') : '<div>아직 기록이 없습니다.</div>'}</div>
            </div>`
          : ''
      }

      <!-- ISOMETRIC QUARTER-VIEW DUEL FIELD -->
      <div class="iso-stage">
        ${cellsHtml.join('')}
      </div>

      <!-- Left Edge: Set Trap Cards + Deck Count -->
      <div class="scm-left-traps">
        ${P0.traps
          .map(
            (t, i) => `
            <button class="peek-trap-card" style="top:${i * 22}px;" data-inspect-card="${t.cardId}" title="${getCard(t.cardId).name}">
              <span>✦</span>
            </button>`
          )
          .join('')}
        <div class="trap-empty-hint">덱 ${P0.deck.length} · 함정 ${P0.traps.length}/2</div>
      </div>

      <!-- Right Edge: Master Skill + MY TURN END -->
      <div class="scm-right-controls">
        <button class="scm-skill-btn ${this.sel.kind === 'skill' ? 'on' : ''}" data-act="toggleSkill" ${canSkill ? '' : 'disabled'} title="${m0.skillName}: ${m0.skillDesc}">
          ★ ${m0.skillName}<small>💎${m0.skillCost}</small>
        </button>
        <button class="scm-turn-end" data-act="endTurn" ${canEnd ? '' : 'disabled'}>
          <span class="turn-arrows">⟲</span>
          <span class="turn-txt">MY TURN<br/>END</span>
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
    `;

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
      el.onclick = () => {
        this.modalCardId = null;
        this.render();
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === 'endTurn') {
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
