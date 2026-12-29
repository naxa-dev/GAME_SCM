import { chooseAiAction } from '../ai/aiPlayer';
import { ASSET } from './assetUrl';
import { pxElementIcon, pxIcon, pxSkillIcon } from '../art/pixelIcons';
import { factionOf, type Faction } from '../art/factions';
import { bossLook, bossScene, hasFall, preloadBossMoves, renderCharacterSpriteHtml, renderFaceHtml, renderFieldUnitHtml } from '../art/svgArt';
import { heroWinSheet } from '../art/heroLook';
import { SPRITE_HEIGHT } from '../art/spriteSizes';
import { bgm } from '../audio/bgm';
import { hitSoundFor, sfx } from '../audio/sfx';
import { ELEMENTS, getCard, MASTERS, SKILLS, TRIBES } from '../data/cards';
import { baseId, GRADE_NAMES, gradeOf } from '../data/grades';
import { getFeatureUnlockStatus, TERRAIN_DEFS } from '../data/worldMap';
import { loadSave } from '../state/storage';
import {
  applyAction,
  canSlotAttack,
  getActiveTribes,
  getAttackTargets,
  getCreaturePlayOptions,
  getEffectiveAtk,
  getEffectiveCardCost,
  getEffectiveMasterSkillCost,
  getMasterSkillTargets,
  getUltimateTargets,
  ultimateProgress,
  soulSummonExtra,
  sacrificeWeight,
  LV3_SACRIFICE_WEIGHT,
  BOSS_MOVE_TEXT,
  getRoundNo,
  getSpellTargets,
  getValidMoves,
  hasSkill,
  isArtilleryShot,
  isOccupied,
  isSlotRooted,
  newGame,
  predictAttack,
  previewAttack,
  RULES,
} from '../engine/gameEngine';
import type {
  Action,
  BattleTelemetry,
  CreatureInstance,
  BossMove,
  ElementType,
  GameEvent,
  GameState,
  MasterDef,
  MasterEquipBonus,
  MasterStyle,
  StageDef,
  TargetKind,
  TerrainId,
} from '../types';
import { playBossAttack, playFactionHit, playFinalBossSkillVfx, type BossKind } from './bossFx';
import { coachBlocks, CoachLayer, coachStep, type CoachSpot, type CoachStep } from './coach';
import { cardTypeLabel, gradeClass, renderCardDetailModalHtml, renderCardFace } from './cardHtml';
import { josa, josaRo } from './josa';
import { NORMAL_PACE, playFx, preloadFx } from './fxSprites';
import { StagGuardian } from './stagGuardian';
import { applyTwist, changeOpeningHand } from '../engine/setup';
import type { GateTwist } from '../data/gates';
import { PixelVfxLayer, projectileStyleForSpell, weaponStyleForMotif, type ProjectileStyle } from './pixelVfx';

/**
 * 2배속 is sold (and lent for 30 minutes by an ad): only that right opens it. The settings' default speed is a wish,
 * honoured only while the right holds, so choosing 2배속 there never opens it for free
 */
export function fastSpeedOpen(speedOpen?: () => boolean): boolean {
  return !speedOpen || speedOpen();
}

export interface BattleResultPayload {
  won: boolean;
  draw: boolean;
  /** Second report of one battle, after an ad revive: the loss before it was already settled */
  revived?: boolean;
  turns: number;
  stage?: StageDef;
  telemetry: BattleTelemetry;
}

export interface BattleResultSummary {
  rewardGold: number;
  firstClearBonus: number;
  starsEarned?: [boolean, boolean, boolean];
  starLabels?: [string, string, string];
  rewardChoices?: string[];
  pityTriggered?: boolean;
  bossJoinCardId?: string;
  unlockedEquipName?: string;
  /** Picture of that piece, for the prize row */
  unlockedEquipArt?: string;
  bossBonusGems?: number;
  /** What this win opened, in plain words */
  unlocked?: string;
  /** The road goes on somewhere else: text for the main button */
  onward?: string;
  /** A door this win opened that is worth walking through at once: it takes the main button */
  openNow?: { label: string; nav: 'shop' | 'craft' | 'deck' };
  /** A once-only fight (a won tower floor or today's candle): no rematch button */
  noRematch?: boolean;
  /** The unlocked line is meant for a loss too (the tower's 'next time') */
  lossNote?: boolean;
  /** Gold paid back for gear already owned: not doubled by the reward ad */
  equipRefundGold?: number;
  /** Extra health the next try at this gate starts with */
  courage?: number;
}

export interface BattleConfig {
  /** A fight in the black-candle (hard) world: its own music */
  worldHardMode?: boolean;
  playerName: string;
  playerMaster: MasterDef['id'];
  playerStyle?: MasterStyle;
  playerDeck: string[];
  playerEquip?: MasterEquipBonus;
  enemyName: string;
  enemyMaster: MasterDef['id'];
  enemyDeck: string[];
  enemyHp?: number;
  enemyManaBonus?: number;
  difficulty: 'easy' | 'normal' | 'hard';
  stage?: StageDef;
  /** Free duel: the rival's land and words, without the story's rewards */
  look?: { el: ElementType; quote: string };
  twist?: GateTwist;
  terrain?: TerrainId;
  isBossStage?: boolean;
  tutorialGuideStage?: 1 | 2;
  /** The border village's gate number until it is first beaten: the pointing hand teaches there */
  coachGate?: number;
  /** Border gates 3-5, until first cleared: the rival calls nothing more once it has this many creatures out */
  foeCreatureCap?: number;
  /** An ordinary rival's one warned blow (the first land's gates 2-5) */
  warnMove?: BossMove;
  guardian?: StageDef['guardian'];
  enemySprite?: string;
  hasNextStage?: boolean;
  onFinish: (result: BattleResultPayload) => BattleResultSummary;
  onPickRewardCard?: (cardId: string) => void;
  /**
   * A reward card tapped once (shown as picked, not yet taken): the app can keep it as the card given if the game is
   * closed before the second tap, so the card granted then is the one the player chose
   */
  onLeanRewardCard?: (cardId: string) => void;
  onNextStage?: () => void;
  /** Fight the same rival again, with whatever help losing has earned */
  onRematch?: () => void;
  onOpenNow?: (nav: 'shop' | 'craft' | 'deck') => void;
  onGoShop?: () => void;
  onExit: () => void;
  /** Default battle speed chosen in Settings (1x or 2x). */
  defaultBattleSpeed?: 1 | 2;
  /** Knows the basics already: no beginner lines */
  veteran?: boolean;
  /** Sound on or off from the in-battle menu, saved with the player's settings */
  sound?: { on: () => boolean; toggle: () => void };
  /** Card play setting from the in-battle menu, saved with the player's settings */
  setTapToPlace?: (on: boolean) => void;
  /** Whether double speed is open now (earned by an ad, or bought). Left out, it is always open. */
  speedOpen?: () => boolean;
  /** The win button's words when it leads on to more than a gate (시련의 탑: "다음 층") */
  nextLabel?: string;
  /** After a loss: the deck room, to change the cards */
  onFixDeck?: () => void;
  /** Watching an ad opens double speed for a while: uses left today, and the ad itself */
  speedAd?: { left: () => number; watch: () => Promise<true | string> };
  /** Watching an ad doubles the stage clear gold reward */
  doubleRewardAd?: { left: () => number; watch: (extraGold: number) => Promise<true | string> };
  /** Watching an ad revives the defeated player once per battle at 50% HP */
  reviveAd?: { left: () => number; watch: () => Promise<true | string> };
}

type UiSelection =
  | { kind: 'none' }
  | { kind: 'hand'; handIdx: number; sacPicked: number[] }
  | { kind: 'unit'; slot: number }
  | { kind: 'move'; from: number | null }
  | { kind: 'masterSkill' }
  | { kind: 'masterUltimate' }
  | { kind: 'skill' }
  | { kind: 'ult' }
  | { kind: 'swap' };

/** Reads CSS individual `scale` (applied before `transform`) so JS `translate(dx, dy)` never overshoots. */
export function getEffectiveBodyScale(el: HTMLElement | null): number {
  if (!el || typeof window === 'undefined' || typeof window.getComputedStyle !== 'function') return 1;
  const raw = window.getComputedStyle(el).scale;
  if (!raw || raw === 'none') return 1;
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/** The three drawn frames of every figure. */
type UnitPose = 'idle' | 'wind' | 'strike' | 'atk-down' | 'atk-down-s' | 'call' | 'win' | 'back' | 'fall';

/** Half width / half height of a board tile and board metrics, in art pixels. */
const BOARD_GAP = 0.6;

/**
 * How far one step moves on screen, in art pixels. Wide screens use a true isometric grid;
 * phones held upright turn it steeper, so the board fills the height and figures stay apart.
 */
const GRID = { colX: 41, colY: 17, depthX: 17, depthY: 43, width: 214 };
/** Upright only: extra depth (in rows) between a side's front and back rows */
const ROW_GAP = 0.3;

/** Fights finished on this device: beginner hints stop after a few */
let fightsSeen = Number(typeof localStorage === 'undefined' ? 0 : localStorage.getItem('card_road_fights') ?? 0) || 0;

export const resetHints = () => {
  fightsSeen = 0;
};

/** The same gold cog the home screen uses for settings */
const GEAR_SVG = '<img class="bt-gear-img" src="./assets/ui/gear.png" alt="" draggable="false" />';

/** Settings: false (default) plays hand cards only by dragging them onto the board; true also lets a tap on a card then a tile play it */
let tapToPlace = false;
export function syncTapToPlace(on: boolean) {
  tapToPlace = on;
}

export function syncDefaultBattleSpeed(speed: 1 | 2) {
  BattleController.setQuickPreference(speed === 2);
}

type LayoutMode = 'portrait' | 'mobile-landscape' | 'desktop';

function detectLayoutMode(): LayoutMode {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (h > w * 1.02) return 'portrait';
  if (h <= 540) return 'mobile-landscape';
  return 'desktop';
}

/** Gate 1 teaches putting creatures out: at most one card that asks for a tribute in the first hand, the rest swapped for Lv.1 creatures */
export function lightFirstHand(st: GameState) {
  const me = st.p[0];
  const isTribute = (id: string) => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) >= 2;
  const isLight = (id: string) => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1 && getCard(id).cost <= 2;
  me.hand.map((id, i) => (isTribute(id) ? i : -1)).filter(i => i >= 0).slice(1).forEach(i => {
    const at = me.deck.findIndex(isLight);
    if (at >= 0) [me.hand[i], me.deck[at]] = [me.deck[at], me.hand[i]];
  });
  // Turn 1 has one soul: a creature that costs it is in the hand, and the next two draws are small creatures too
  const cheap = (id: string) => isLight(id) && getCard(id).cost <= 1;
  if (!me.hand.some(cheap)) {
    const at = me.deck.findIndex(cheap);
    const out = me.hand.findIndex(id => !isTribute(id));
    if (at >= 0 && out >= 0) [me.hand[out], me.deck[at]] = [me.deck[at], me.hand[out]];
  }
  for (const k of [0, 1]) {
    const at = me.deck.findIndex((id, i) => i >= k && isLight(id));
    if (at > k) [me.deck[k], me.deck[at]] = [me.deck[at], me.deck[k]];
  }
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
  /** Size of the numbers now being shown (answer blows read a little smaller than the blow that drew them) */
  private floatScale = 1;
  /** A boss warning kept on screen until its strike lands (the rules clear it as the strike's turn begins) */
  private heldIntent: GameState['bossIntent'] = null;
  /** Tiles whose figure has fallen and lies there until its dust plays ("side:slot") */
  private fallen = new Set<string>();
  /** Momentary stand-in positions (a figure caught mid-dash), read by isoPos */
  private posOverride = new Map<string, { x: number; y: number }>();
  /** Weight of the blow now landing, set by the attack that lands it (Lv.2+ and heroes strike heavy); null: judge by damage */
  private blowWeight: boolean | null = null;
  /** Staggers the numbers of an area hit */
  private spreadIdx = 0;
  /** Statuses as they were before the move now playing (keyed by figure uid); null when nothing is held */
  private heldStatus: Map<number, { burn: number; poison: number; frozen: boolean; stunned: boolean; rooted?: boolean }> | null = null;
  /** Moves whose ward break was already shown (keyed by the state before the move) */
  private wardShownFor = new WeakSet<object>();
  private denyCell: string | null = null;
  private destroyed = false;
  /** Double speed: initialized from Settings defaultBattleSpeed or remembered session toggle. */
  private static quick: boolean | null = null;
  /** Great (UR) cards whose entrance was already shown this session */
  private static urSeen = new Set<string>();
  /** 결전 기술 calls already shown in full in this fight */
  private ultSeen = new Set<string>();
  public static setQuickPreference(on: boolean) {
    BattleController.quick = on;
  }
  private fastMode = false;
  /** The offer to watch an ad for double speed is on screen */
  private speedAsk = false;
  private liveLine!: HTMLElement;
  /** 끝내기 pressed once while moves were still open */
  private endAsk = false;
  /** Hand card whose 바꾸기 was pressed once, -1 when none */
  private redrawAsk = -1;
  private speedAdPending = false;
  /** Why the last ad gave no speed, shown in the offer */
  private speedAdNote = '';
  private baseRewardGold = 0;
  private doubleRewardDone = false;
  private reviveUsed = false;
  private adBusy = false;
  private resultAdNote = '';
  private modalCardId: string | null = null;
  /** The creature on the board the open card window was opened from: the window adds how it stands now */
  private modalFrom: { side: 0 | 1; slot: number } | null = null;
  private message = '';
  private finishReported = false;
  /** Numbers live above the board, so redrawing the board never wipes them. */
  private floatLayer: HTMLElement;
  private recentFloats = new Map<string, number>();
  /** Blows already shown at the moment they connected. */
  private landed = new WeakSet<GameEvent>();
  /** Status bursts already spawned on contact so handleEvents never double-plays them. */
  private vfxPlayed = new WeakSet<GameEvent>();
  private preActionState: GameState | null = null;
  private shatteredSlots = new Set<string>();
  private snaredSlots = new Set<string>();
  private rewardSummary: BattleResultSummary | null = null;
  private pickedRewardCardId: string | null = null;
  private pickedLootIdx = -1;
  /** The reward card tapped once: a second tap keeps it */
  private lootAskIdx = -1;
  /** The turn on which the tutorial first pointed at a strong-element hit (kept up for that whole turn) */
  private tutoElementTurn = -1;
  /** The reward cards have finished turning over */
  private lootTurned = false;
  private playerSpellsCast = 0;
  private playerAllyDeaths = 0;
  /** Times an empty deck cost the player health, and times a boss blow landed on the hero's tile (for the defeat advice) */
  private playerDeckOuts = 0;
  private bossHitsOnMe = 0;
  /** Held by the World Tree's roots: the rules skip its turn like ice, but vines are drawn */
  private vineHeld = new Set<number>();
  private lossTipFor: { turn: number; text: string } | null = null;
  private playerMasterSkillUsed = false;
  private playerSkillUses = 0;
  private playerUltUsed = false;
  private playerSacSummons = 0;
  private playerHighTierSummoned = false;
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
  /** A boss or Phase-2 guard stays off the board until its arrival has played. */
  private arriving = new Set<string>();
  /** Bosses already off the board by the rules, still shown until they have fallen down */
  private dying = new Map<string, NonNullable<GameState['p'][0]['board'][0]>>();
  private shakeTimer: number | null = null;
  private confirmExit = false;
  /** The in-battle menu behind the cog: log, sound, card play, leave */
  private battleMenu = false;
  private kingTurn = -1;
  private dockClosedAt = -1e9;
  /** Damage already in the state but not yet shown, so numbers drop when the blow is seen. */
  private pending = new Map<string, number>();
  /** Boss whose backdrop is showing: the last UR creature that arrived and still stands. */
  private lastBoss: { side: 0 | 1; cardId: string } | null = null;
  /** Screen pixels per art pixel, and the centre of the player's back-left tile. */
  private px = 2;
  /** A line the player asked for (the terrain's rule) holds its place until then */
  private saidUntil = 0;
  private origin = { x: 0, y: 0 };
  /** Upright steps for this screen: wider lanes and longer rows wherever the phone has room (see measureBoard) */
  private grid = { ...GRID };
  /** When the entrance left the opening hand in view */
  private openingSince = 0;
  /** Wide layout in art pixels: the player's back-left spot, then one step of depth and one column */
  private faceOff = { x: 0, y: 0, dx: 80, dy: 22, cx: 62, cy: 23 };
  /** Hits in a row this turn */
  private chain = 0;
  private finalBlow = false;
  /** Cards marked to go back before the fight starts; null once it has */
  private opening: Set<number> | null = null;
  private openingSay = '';
  /** Banners wait for the one before them */
  private bannerFree = 0;
  private kingCalled = false;
  private heartTimer: number | null = null;
  private shellSize = { w: 1, h: 1 };
  private prevHandSnapshot: string[] = [];
  private prevSelectedHandIdx = -1;
  private handRenderGen = 0;
  /** Hand card width and overlap worked out so far, by layout and hand size; emptied when the window changes */
  private handFits = new Map<string, { cw: string; ov: string }>();
  private handDealStates: ({ cardId: string; startAt: number; delayMs: number; durMs: number } | null)[] = [];
  private cardDraggingIdx = -1;
  private cardDropOrigin: { handIdx: number; x: number; y: number } | null = null;
  private hopPlayedThisAction = false;

  constructor(root: HTMLElement, cfg: BattleConfig) {
    this.root = root;
    this.cfg = cfg;
    const wantFast = BattleController.quick !== null ? BattleController.quick : cfg.defaultBattleSpeed === 2;
    this.fastMode = wantFast && this.speedIsOpen();
    // Test rig only; not part of a release build
    if (import.meta.env.DEV) (window as unknown as { bt: BattleController }).bt = this;
    this.layoutMode = detectLayoutMode();

    const { state, events } = newGame({
      players: [
        { name: cfg.playerName, masterId: cfg.playerMaster, masterStyle: cfg.playerStyle ?? 'A', deck: cfg.playerDeck, equip: cfg.playerEquip },
        {
          name: cfg.enemyName,
          masterId: cfg.enemyMaster,
          deck: cfg.enemyDeck,
          hp: cfg.enemyHp,
          manaBonus: cfg.enemyManaBonus ?? 0,
        },
      ],
      // The very first fight always opens the same way: the player moves first, onto an empty board
      first: cfg.tutorialGuideStage === 1 ? 0 : Math.random() < 0.5 ? 0 : 1,
      terrain: cfg.terrain,
      isBossStage: cfg.isBossStage,
      warnMove: cfg.warnMove,
    });
    if (cfg.tutorialGuideStage === 1) lightFirstHand(state);
    applyTwist(state, cfg.twist);
    // The very first gate teaches one thing at a time: no opening barrier, and no wall drake that trades places with the hero
    if (cfg.tutorialGuideStage === 1) {
      state.p.forEach((P, i) => {
        P.equipWardLeft = i === 0 ? P.equipWardLeft : 0;
        P.hand.forEach((id, k) => {
          if (baseId(id) !== 'n_shifter') return;
          const at = P.deck.findIndex(x => getCard(x).type === 'creature' && (getCard(x).tier ?? 1) === 1 && getCard(x).cost <= 2 && baseId(x) !== 'n_shifter');
          if (at >= 0) [P.hand[k], P.deck[at]] = [P.deck[at], id];
        });
        // Any left in the deck wait at the bottom
        P.deck.sort((a, b) => Number(baseId(a) === 'n_shifter') - Number(baseId(b) === 'n_shifter'));
      });
    }
    this.state = state;
    for (const ev of events) {
      if (ev.kind === 'terrainFx') {
        const tDef = TERRAIN_DEFS[ev.terrain];
        this.pushLog(`[지형 · ${tDef.name}] ${ev.text}`);
      }
    }

    // The spoken line sits outside the layer that is redrawn, so screen readers hear each change once
    this.root.innerHTML = `<div class="scm-battle"><p class="sr-only bt-say-live" aria-live="polite"></p><div class="scm-dom-layer"></div></div>`;
    this.battleShell = this.root.querySelector('.scm-battle') as HTMLElement;
    this.domLayer = this.root.querySelector('.scm-dom-layer') as HTMLElement;
    this.liveLine = this.root.querySelector('.bt-say-live') as HTMLElement;
    // Keyboard and switch access: Enter or Space on a board spot or a hand card does what a tap does
    this.domLayer.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const t = e.target as HTMLElement;
      if (t.classList.contains('iso-cell')) {
        e.preventDefault();
        this.handleCellClick(Number(t.dataset.side) as 0 | 1, Number(t.dataset.slot));
      } else if (t.classList.contains('peek-card')) {
        e.preventDefault();
        const idx = Number(t.dataset.handIdx);
        if (this.sel.kind === 'swap') void this.executePlayerAction({ type: 'redraw', handIdx: idx });
        else this.handleHandClick(idx);
      }
    });
    this.sceneEl = document.createElement('div');
    this.sceneEl.className = 'battle-scene';
    this.sceneEl.innerHTML = '<i></i><i></i>';
    this.battleShell.prepend(this.sceneEl);
    this.floatLayer = document.createElement('div');
    this.floatLayer.className = 'float-layer';
    this.battleShell.appendChild(this.floatLayer);
    preloadFx();
    preloadBossMoves();
    this.vfx = new PixelVfxLayer(this.battleShell);
    if (cfg.guardian === 'stag') this.guardian = new StagGuardian();
    this.measureBoard();
    this.bindDrag();
    this.bindCardDrag();
    this.startCoach();

    this.onResizeBound = () => {
      if (this.destroyed) return;
      const nextMode = detectLayoutMode();
      this.vfx.syncSize(this.battleShell);
      const modeChanged = nextMode !== this.layoutMode;
      this.layoutMode = nextMode;
      this.handFits.clear();
      this.measureBoard();
      if (modeChanged) this.render();
      else {
        this.placeCells();
        this.fitHandOverlap();
      }
    };
    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('orientationchange', this.onResizeBound);

    const suffix = this.layoutMode === 'portrait' ? 'tall' : 'wide';
    for (const id of new Set([...cfg.playerDeck, ...cfg.enemyDeck])) {
      const scene = bossScene(getCard(id).motif);
      if (scene) new Image().src = `./assets/scenes/${scene}_${suffix}.png`;
    }

    this.message = state.cur === 0 ? '카드를 끌어 전장에 놓으면 내요. 누르면 자세히 보여요' : '상대가 먼저 시작해요';
    if (!cfg.tutorialGuideStage) {
      this.opening = new Set();
      this.busy = true;
    }
    this.render();

    if (this.guardian) {
      const arrivalFile = this.state.bossPhase2Triggered || cfg.enemyName.includes('일식신황') ? 'stag_true' : 'stag';
      void this.showBossArrival('b_stag', arrivalFile, cfg.enemyName, cfg.stage?.quote ?? '칠흑성좌의 왕좌가 깨어난다', 'el-dark opening', 2100);
    } else if (cfg.isBossStage && cfg.enemySprite && bossScene(cfg.enemySprite as never)) {
      // A land guardian makes the same entrance as a great boss (shadow, light, its name), not the plain versus screen
      void this.showBossArrival(
        bossScene(cfg.enemySprite as never)!,
        cfg.enemySprite,
        cfg.enemyName,
        cfg.stage?.quote ?? '',
        `el-${cfg.stage?.el ?? 'fire'} opening`,
        2100,
        false
      );
    } else {
      this.showVersus();
    }

    // The first two lessons start straight away; later fights let the player swap the opening hand
    if (cfg.tutorialGuideStage) this.firstMove(this.guardian ? 0 : 1500);
  }

  private firstMove(wait: number) {
    if (this.state.cur === 1) window.setTimeout(() => !this.destroyed && void this.runAiTurn(), wait);
  }

  private closeOpening(change: boolean) {
    if (!this.opening) return;
    sfx.play(change ? 'cardFlip' : 'click');
    if (change) changeOpeningHand(this.state, 0, [...this.opening]);
    this.opening = null;
    this.busy = false;
    this.render();
    this.showTurnBanner(this.state.cur === 0);
    this.firstMove(700);
  }

  /** Before the first turn: tap the cards to send back, then start. */
  private renderOpening(): string {
    if (!this.opening) return '';
    const n = this.opening.size;
    return `
      <div class="bt-open" role="dialog" aria-label="처음 손패 고르기">
        <h2>처음 손패예요</h2>
        <p>${this.state.cur === 0 ? '내가 먼저 시작해요' : '상대가 먼저 시작해요'}. 바꾸고 싶은 카드를 누르세요</p>
        ${this.goalLine() ? `<p class="bt-goal">${this.goalLine()}</p>` : ''}
        <div>${this.state.p[0].hand.map((id, i) => `<button class="${this.opening!.has(i) ? 'is-back' : ''}" data-open-card="${i}" aria-pressed="${this.opening!.has(i)}" aria-label="${getCard(id).name}">${renderCardFace(getCard(id))}<small>${this.opening!.has(i) ? '바꿔요' : ''}</small></button>`).join('')}</div>
        <p class="bt-open-say">${this.openingSay ? `<b>${getCard(this.openingSay).name}</b> ${getCard(this.openingSay).desc}` : '누르면 카드 설명도 보여요'}</p>
        <button class="hp-go" data-act="openingDone">${n ? `${n}장 바꾸고 시작` : '이대로 시작'}</button>
      </div>`;
  }

  public destroy() {
    this.destroyed = true;
    if (this.shakeTimer !== null) {
      window.clearTimeout(this.shakeTimer);
      this.shakeTimer = null;
    }
    this.battleShell?.querySelectorAll('.cutin-banner, .turn-banner').forEach(el => el.remove());
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('orientationchange', this.onResizeBound);
    this.unbindDrag();
    this.unbindCardDrag();
    window.clearInterval(this.coachTimer);
    window.removeEventListener('pointerup', this.coachUp);
    window.removeEventListener('pointercancel', this.coachUp);
    this.setHeart(false);
    bgm.tense(false);
    this.guardian?.destroy();
    this.vfx.destroy();
  }

  /** Fits the isometric board to the screen so that tiles always join up exactly. */
  private measureBoard() {
    // Upright: a steep board. Wide: the same diagonal duel, stretched from corner to corner.
    const w = this.battleShell.clientWidth || 1;
    const h = this.battleShell.clientHeight || 1;
    const boss = this.guardian !== null;
    const tall = this.layoutMode === 'portrait';
    // A short phone draws a slightly smaller board, so the rival hero stands clear of the health bars
    const fit = tall ? Math.min((w - 4) / (GRID.width + 20), h / (h < 700 ? 500 : 420)) : Math.min(w / 440, h / (boss ? 300 : 292));
    this.px = Math.max(1, Math.floor(fit * 8) / 8);
    const vw = w / this.px;
    const vh = h / this.px;
    // Upright, the origin is the centre of the player's back-left tile; the board leans right, so it starts a
    // little left of centre and keeps a margin, so the rival's far column and its numbers stay on screen
    this.origin = { x: (vw - GRID.width) / 2 + 38, y: Math.min(vh * 0.5 + 74, vh - 152 / this.px - (h < 760 ? 66 : 56)) };
    if (tall) {
      // The lanes open up to the screen's sides (room for half a figure and its numbers), so a full board does not pile up
      const span = 3 * GRID.depthX + (BOARD_GAP + ROW_GAP) * GRID.depthX;
      const colX = Math.max(GRID.colX, Math.min(52, (vw - 34 - 38 - span) / 2));
      const roomy = h >= 760;
      this.grid = { ...GRID, colX, colY: roomy ? 19 : GRID.colY, depthY: roomy ? 48 : GRID.depthY };
      this.origin.x = (vw - span - 2 * colX) / 2;
      if (roomy) this.origin.y = Math.min(this.origin.y + 22, vh - 190 / this.px - 46);
    }
    if (!tall) {
      const small = this.layoutMode === 'mobile-landscape';
      // Room above the rival's back row for a giant's body, and room below for the hand
      const top = (small ? 54 : 88) / this.px + (boss ? 84 : 74);
      const bottom = vh - (small ? 120 : 190) / this.px - 10;
      // Depth runs up and right, columns down and right: 3.5 steps and 2 steps fill the room between
      const wide = Math.min(1.2, (vw - 110) / 404);
      const high = Math.max(0.62, Math.min(1.12, (bottom - top) / 124));
      this.faceOff = { x: (vw - 404 * wide) / 2 - 4, y: top + 78 * high, dx: 80 * wide, dy: 22 * high, cx: 62 * wide, cy: 23 * high };
    }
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
          `<div class="iso-slab ${t.side === 1 ? 'foe' : ''} " data-side="${t.side}" data-slot="${t.slot}" style="left:${t.x}%;top:${t.y}%;"></div>`
      )
      .join('');
  }

  /** Centre of a tile in percent of the screen. Player lower-left, rival upper-right. */
  private isoPos(side: 0 | 1, slot: number): { x: number; y: number } {
    const over = this.posOverride?.get(`${side}:${slot}`);
    if (over) return over;
    const col = slot % 3;
    const isFront = slot < 3;
    if (this.layoutMode !== 'portrait') {
      const f = this.faceOff;
      const depth = side === 0 ? (isFront ? 1 : 0) : isFront ? 2.5 : 3.5;
      const wx = f.x + f.dx * depth + f.cx * col;
      const wy = f.y - f.dy * depth + f.cy * col;
      return { x: ((wx * this.px) / this.shellSize.w) * 100, y: ((wy * this.px) / this.shellSize.h) * 100 };
    }
    const g = this.grid ?? GRID;
    // A little extra room between each side's front and back rows, so a front-row figure no longer stands on top of
    // the hero behind it (and the rival's front row clears the rival hero's stats)
    const depth = side === 0 ? (isFront ? 1 + ROW_GAP : 0) : (isFront ? 2 + ROW_GAP : 3 + ROW_GAP * 2) + BOARD_GAP - ROW_GAP;
    // The player's board hangs a little lower so a clear gap separates the two sides.
    const x = (this.origin.x + g.depthX * depth + g.colX * col - (side === 0 ? 4 : 0)) * this.px;
    const y = (this.origin.y + g.colY * col - g.depthY * depth + (side === 0 ? 8 : 0)) * this.px;
    return { x: (x / this.shellSize.w) * 100, y: (y / this.shellSize.h) * 100 };
  }

  /** A dramatic pause, kept at full length whatever the pace */
  private beat(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, this.fastMode ? ms : ms * NORMAL_PACE));
  }

  /** A staged time: `fast` at double speed, `normal` stretched by the 1x pace otherwise */
  private pace(fast: number, normal: number): number {
    return this.fastMode ? fast : Math.round(normal * NORMAL_PACE);
  }

  /** Wind-ups and freezes: only double speed shortens them, so the rival's blows keep the same weight as mine */
  private motionDelay(ms: number): Promise<void> {
    const k = this.fastMode ? 0.34 : NORMAL_PACE;
    return new Promise(resolve => setTimeout(resolve, Math.max(16, Math.round(ms * k))));
  }

  private delay(ms: number): Promise<void> {
    // The rival's turn moves along a little quicker than the player's own, so waiting never drags
    const k = this.fastMode ? 0.34 : (this.state?.cur === 1 ? 0.7 : 1) * NORMAL_PACE;
    return new Promise(resolve => setTimeout(resolve, Math.max(16, Math.round(ms * k))));
  }

  private getCellEl(side: 0 | 1, slot: number): HTMLElement | null {
    return this.domLayer.querySelector(`.iso-cell[data-side="${side}"][data-slot="${slot}"]`);
  }

  /** Runs `show` when the banner before it is gone. Small notices give up rather than lag behind the fight. */
  private queueBanner(ms: number, show: () => void, must = false) {
    const now = performance.now();
    const wait = Math.max(0, this.bannerFree - now);
    if (wait > 900 && !must) return;
    this.bannerFree = now + wait + ms * 0.82;
    if (wait === 0) show();
    else window.setTimeout(() => !this.destroyed && this.state.winner === null && show(), wait);
  }

  /** A name band; aimAt names the side being hit, so on a phone the band sits over the other side's half */
  private showCutin(text: string, variant: 'normal' | 'trap' | 'sac' = 'normal', duration = 1200, aimAt?: 0 | 1 | 'low') {
    const ms = this.fastMode ? Math.round(duration * 0.55) : Math.round(duration * NORMAL_PACE);
    this.queueBanner(ms, () => {
      if (this.destroyed || !this.battleShell?.isConnected) return;
      const el = document.createElement('div');
      el.className = `cutin-banner ${variant}`;
      if (aimAt !== undefined && this.layoutMode === 'portrait') el.style.top = aimAt === 'low' || aimAt === 1 ? '74%' : '22%';
      // On a wide screen the boss-move band goes to the top, off the struck tiles in the middle
      else if (aimAt === 'low') el.style.top = '12%';
      el.textContent = text;
      el.style.animationDuration = `${ms}ms`;
      this.battleShell.appendChild(el);
      setTimeout(() => el.remove(), ms);
    });
  }

  /** Turns a sprung trap of `owner` face up before the move it answers plays out */
  private async revealTrapFirst(events: GameEvent[], owner: 0 | 1) {
    const trap = events.find(e => e.kind === 'triggerTrap' && e.side === owner);
    if (!trap || !this.vfxPlayed || this.vfxPlayed.has(trap) || !this.battleShell) return;
    this.vfxPlayed.add(trap);
    sfx.play('trap');
    this.showTrapFlipReveal((trap as Extract<GameEvent, { kind: 'triggerTrap' }>).cardId, owner);
    const at = this.isoPos(owner, this.state.p[owner].masterSlot);
    this.vfx.spawnTrapBurst(at.x, at.y);
    this.triggerShake('sm');
    await this.motionDelay(360);
  }

  /** The dust cloud at a giant's feet as it falls */
  private spawnGiantDust(pos: { x: number; y: number }) {
    if (!this.battleShell) return;
    playFx(this.battleShell, 'giant_fall_dust', {
      from: pos,
      dur: this.pace(300, 480),
      steps: 4,
      keys: [
        { y: 6, sx: 1.25, sy: 1.25, alpha: 0.95 },
        { y: 6, sx: 1.5, sy: 1.4, alpha: 1, at: 0.5 },
        { y: 6, sx: 1.7, sy: 1.5, alpha: 0 },
      ],
    });
  }

  /** Dust ring, warm golden embers and cyan soul shards at a defeated hero's feet (first frame of fall). */
  private spawnHeroKoBurst(pos: { x: number; y: number }) {
    if (!this.battleShell) return;
    playFx(this.battleShell, 'hero_ko_burst', {
      from: pos,
      dur: this.pace(380, 620),
      steps: 6,
      keys: [
        { y: 6, sx: 1.15, sy: 1.15, alpha: 1 },
        { y: 6, sx: 1.35, sy: 1.35, alpha: 1, at: 0.55 },
        { y: 6, sx: 1.45, sy: 1.4, alpha: 0 },
      ],
    });
  }

  /** Buried fire mine ("작열의 지뢰") exploding straight up under an attacker's feet. */
  private spawnMineBurst(pos: { x: number; y: number }) {
    if (!this.battleShell) return;
    sfx.play('hitFire');
    playFx(this.battleShell, 'mine_burst', {
      from: pos,
      dur: this.pace(340, 560),
      steps: 6,
      keys: [
        { y: 6, sx: 1.15, sy: 1.15, alpha: 1 },
        { y: 6, sx: 1.32, sy: 1.32, alpha: 1, at: 0.55 },
        { y: 6, sx: 1.25, sy: 1.25, alpha: 0 },
      ],
    });
  }

  /** A rallying 결전 기술: a pillar of light (or Roan's silver-navy war banner) rises on each ally in turn */
  private async rallyPillars(side: 0 | 1, slots: number[], el: ElementType, call: string) {
    const isBanner = el === 'neutral';
    slots.forEach((s, i) => {
      const ap = this.isoPos(side, s);
      this.vfx.spawnCastCircle(ap.x, ap.y, el);
      playFx(this.battleShell, isBanner ? 'roan_banner' : 'star_pillar', {
        from: ap,
        dur: isBanner ? this.pace(400, 640) : 620,
        // Banners go up one after another, not all at once
        delay: i * (isBanner ? 90 : 50),
        steps: isBanner ? 3 : 5,
        // Drawn at its own size only (no fractional stretch): the banner is planted from below and its cloth sways a pixel;
        // the pillar rises out of the ground
        keys: isBanner
          ? [
              { y: 8, alpha: 0.96 },
              { y: 2, alpha: 1, at: 0.2 },
              { y: 2, x: 1, at: 0.38 },
              { y: 2, x: 0, at: 0.54 },
              { y: 2, x: 1, at: 0.7 },
              { y: 2, x: 0, alpha: 0.95, at: 0.85 },
              { y: 2, alpha: 0 },
            ]
          : [
              { y: 6, up: 0 },
              { y: 6, up: 1, at: 0.3 },
              { y: 6, up: 1, at: 0.75 },
              { y: 6, up: 1, alpha: 0 },
            ],
      });
    });
    sfx.play('spell');
    this.showTacticalCallout(side, this.state.p[side].masterSlot, call, el === 'light' ? 'light' : 'tactical', true);
    await this.delay(260 + slots.length * (isBanner ? 90 : 50));
  }

  /** Sets the line above the board and shows it at once, without waiting for the next full redraw */
  private sayNow(text: string) {
    this.message = text;
    const say = this.domLayer?.querySelector('.scm-yellow-msg');
    if (say) say.textContent = text;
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
    // The marble hall is twice as bright as every other field: toned down, so white wings and pale figures stand out
    next.classList.toggle('is-pale', name.startsWith('light_'));
    next.classList.add('on');
    prev.classList.remove('on');
  }

  private arrivalKey(side: 0 | 1, slot: number): string {
    return `${side}:${slot}`;
  }

  /** Backdrop priority: standing UR boss, Stag King, land card, stage element. */
  private currentScene(): string {
    const suffix = this.layoutMode === 'portrait' ? 'tall' : 'wide';
    const standing = ([0, 1] as const).flatMap(side =>
      this.state.p[side].board.flatMap(u => (u && bossScene(getCard(u.cardId).motif) ? [{ side, cardId: u.cardId }] : []))
    );
    if (this.arriving.size > 0) return this.sceneName || `neutral_${suffix}`;
    const boss = standing.find(u => u.side === this.lastBoss?.side && u.cardId === this.lastBoss?.cardId) ?? standing[0];
    if (this.guardian) return `b_stag_${suffix}`;
    if (boss) return `${bossScene(getCard(boss.cardId).motif)}_${suffix}`;
    // The first stage is a training ground, not a volcano
    const id = this.cfg.stage?.id ?? '';
    // The border's fights are held in the garrison's yard, not in a cathedral
    if (id.startsWith('border_') && !this.state.land) return `drill_${suffix}`;
    const home = id === 'st1' ? 'neutral' : (this.cfg.stage ?? this.cfg.look)?.el ?? 'neutral';
    const el = this.state.land ? getCard(this.state.land.cardId).el : home;
    return `${el}_${suffix}`;
  }

  /** Shadow first, then light, then the name. Shared by every boss. */
  private async showBossArrival(scene: string, file: string, name: string, line: string, elCls: string, ms: number, setBg = true): Promise<void> {
    const dur = Math.round(this.fastMode ? ms * 0.46 : ms * 0.82 * NORMAL_PACE);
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
      if (!this.destroyed && !this.guardian && setBg) this.setScene(`${scene}_${suffix}`, true);
    }, dur * 0.45);
    if (elCls.includes('opening')) {
      // The entrance takes the tap itself: it moves on to the opening hand and presses nothing under it
      this.openingSince = Infinity;
      await new Promise<void>(resolve => {
        el.onclick = () => resolve();
        setTimeout(resolve, dur);
      });
      this.openingSince = Date.now();
    } else await new Promise(resolve => setTimeout(resolve, dur));
    el.remove();
  }

  private async showRarityDescent(cardId: string): Promise<void> {
    const def = getCard(cardId);
    if (def.rarity !== 'SR' && def.rarity !== 'UR') return;

    const scene = bossScene(def.motif);
    if (scene) {
      // The first entrance of a great card plays in full; later ones in the same session are shorter
      const seen = BattleController.urSeen.has(def.motif);
      BattleController.urSeen.add(def.motif);
      await this.showBossArrival(scene, def.motif, def.name, def.flavor, `el-${def.el}${seen ? ' is-again' : ''}`, seen ? 1150 : 1700);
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
    await this.delay(490);
    overlay.remove();
  }

  /** Both fighters crash in from their corners before the first turn. A tap moves on. */
  private showVersus() {
    const me = MASTERS[this.cfg.playerMaster];
    const foe = MASTERS[this.cfg.enemyMaster];
    const file = this.cfg.enemySprite ?? foe.motif.replace('master_', '');
    const nh = SPRITE_HEIGHT[file] ?? 54;
    const quote = (this.cfg.stage ?? this.cfg.look)?.quote;
    const isRivalMirror = ['kain', 'sera', 'nox', 'roan', 'erin', 'chloe'].includes(file);
    const el = document.createElement('div');
    el.className = `bt-vs ${nh > 70 ? 'is-giant' : ''} ${isRivalMirror ? 'is-rival-mirror' : ''}`.trim();
    el.innerHTML = `
      <section class="el-${me.el}">${renderCharacterSpriteHtml(me.motif)}<h2>${this.cfg.playerName}</h2></section>
      <section class="el-${(this.cfg.stage ?? this.cfg.look)?.el ?? foe.el} ${isRivalMirror ? 'is-rival-mirror' : ''}"><img class="px-sprite" src="./assets/sprites/${file}.png" alt="" style="--nh:${nh}" /><h2>${this.cfg.enemyName}</h2>${quote ? `<p>${quote}</p>` : ''}</section>
      <b>VS</b>${this.cfg.twist ? `<em>${this.cfg.twist.text}</em>` : ''}
      <i class="vs-scene" style="--tall:url('${ASSET}scenes/${this.currentScene().replace(/_(tall|wide)$/, '')}_tall.png');--wide:url('${ASSET}scenes/${this.currentScene().replace(/_(tall|wide)$/, '')}_wide.png')"></i>`;
    const gone = () => {
      if (el.isConnected) this.openingSince = Date.now();
      el.remove();
    };
    this.openingSince = Infinity;
    el.onclick = gone;
    this.battleShell.appendChild(el);
    sfx.play('versus');
    window.setTimeout(() => this.triggerShake('heavy'), 330);
    window.setTimeout(() => {
      if (!el.isConnected) return;
      el.classList.add('is-out');
      window.setTimeout(gone, 260);
      if (!this.destroyed && !this.opening) this.showTurnBanner(this.state.cur === 0);
    }, 1650);
  }

  /** Pulls the camera toward a spot; 1 lets it go back. */
  private camera(zoom: number, at?: { x: number; y: number }, ms = 170) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const st = this.battleShell.style;
    if (at) {
      st.setProperty('--cam-x', `${at.x}%`);
      st.setProperty('--cam-y', `${at.y - 6}%`);
    }
    st.setProperty('--cam-ms', `${ms}ms`);
    st.setProperty('--zoom', String(zoom));
    this.zoom = zoom;
    this.battleShell.classList.toggle('is-near', zoom > 1);
  }
  private zoom = 1;

  private overlay(cls: string, ms: number, at?: { x: number; y: number }) {
    const el = document.createElement('div');
    el.className = cls;
    if (at) {
      el.style.setProperty('--cam-x', `${at.x}%`);
      el.style.setProperty('--cam-y', `${at.y - 6}%`);
    }
    this.battleShell.appendChild(el);
    window.setTimeout(() => el.remove(), ms);
    return el;
  }

  /** Before the blow lands: the bigger it will be, the closer the camera and the longer the breath. */
  private async stageBlow(action: Action, before: GameState, events: GameEvent[]) {
    const side = before.cur;
    const opp: 0 | 1 = side === 0 ? 1 : 0;
    if (action.type === 'endTurn') return;
    const win = events.some(e => e.kind === 'win' && e.winner === side);
    const hits = events.filter(e => e.kind === 'dmg' && e.side === opp) as Extract<GameEvent, { kind: 'dmg' }>[];
    if (win) {
      const at = this.isoPos(opp, before.p[opp].masterSlot);
      this.finalBlow = true;
      this.battleShell.classList.add('is-final');
      sfx.play('cineHush');
      bgm.duck(2600);
      this.camera(this.layoutMode === 'portrait' ? 1.22 : 1.24, at, 620);
      await this.beat(this.fastMode ? 160 : 220);
      return;
    }
    const worst = hits.reduce((m, e) => Math.max(m, e.amount), 0);
    const kills = events.some(e => e.kind === 'death' && e.side === opp);
    if (action.type === 'attack' && (worst >= 4 || kills)) {
      this.camera(worst >= 6 ? 1.16 : 1.1, this.isoPos(opp, action.to), 130);
      // A blow on a hero skips the breath: its hit already runs longer (hero panel, answer blow) and must stay under 0.9s
      if (action.to !== before.p[opp].masterSlot) await this.beat(kills ? 40 : 70);
    }
  }

  /** After the blow: count the chain and let the camera go. */
  private async settleBlow(action: Action, before: GameState, events: GameEvent[]) {
    const opp: 0 | 1 = before.cur === 0 ? 1 : 0;
    if (this.finalBlow) {
      await this.beat(this.fastMode ? 140 : 220);
      this.camera(1, undefined, 420);
      // The dark lifts over 180ms (three steps), and the win or fall pose starts only once the board is bright again
      this.battleShell.classList.add('is-final-out');
      this.battleShell.classList.remove('is-final');
      this.finalBlow = false;
      await this.beat(this.fastMode ? 120 : 150);
      this.battleShell.classList.remove('is-final-out');
      return;
    }
    if (action.type === 'attack' && events.some(e => e.kind === 'dmg' && e.side === opp)) {
      this.chain++;
      if (this.chain >= 2) {
        const el = this.overlay(`bt-chain ${before.cur === 1 ? 'is-foe' : ''}`, 700);
        el.innerHTML = `<b>${this.chain}</b>연속!`;
        sfx.play('chain');
      }
    }
    if (this.zoom !== 1) this.camera(1, undefined, 240);
  }

  /** The hand holds no creature that could come out even with every soul, and a swap is still free */
  private stuck(): boolean {
    const P = this.state.p[0];
    if (this.busy || this.state.cur !== 0 || P.redrawUsed || !P.deck.length) return false;
    const mine = P.board.flatMap(c => (c ? [c] : []));
    const fits = (id: string) => {
      const c = getCard(id);
      const effCost = getEffectiveCardCost(this.state, 0, id);
      // Counts next turn's soul too, so a card that just needs one more turn never reads as stuck
      if (c.type !== 'creature' || effCost > Math.max(P.mana, P.maxMana + 1)) return false;
      const lv = c.tier ?? 1;
      return lv === 1 || (lv === 2 ? mine.length >= 1 : mine.length >= 2 || mine.some(x => x.tier >= 2));
    };
    return mine.length < 2 && !P.hand.some(fits);
  }

  private giantRival(): boolean {
    return Boolean(this.guardian) || (SPRITE_HEIGHT[this.cfg.enemySprite ?? ''] ?? 50) > 70;
  }

  /** A giant rival on the left of the board: the notices go to the empty right side, off its face */
  private noticeRight(): boolean {
    const slot = this.state.p[1].masterSlot;
    if (!this.giantRival()) return false;
    const xs = [0, 1, 2, 3, 4, 5].map(i => this.isoPos(1, i).x);
    return this.isoPos(1, slot).x < xs.reduce((a, b) => a + b, 0) / 6 - 12;
  }

  /** One line under the turn number: what is worth doing now. */
  private idleHint(): string {
    if (this.stuck()) return '손에 낼 수 있는 생물 카드가 없어요. 카드 바꾸기를 눌러 보세요';
    const left = this.state.p[0].deck.length;
    if (left === 0) return '덱이 비었어요. 카드를 못 뽑을 때마다 체력이 줄어요';
    if (left <= 4) return `${Math.ceil(left / RULES.drawPerTurn)}턴 뒤 덱이 비어요. 그 뒤에는 체력이 줄어요`;
    if (fightsSeen > 6 || this.cfg.veteran || getRoundNo(this.state.turnNo) > 3) return '';
    if ([0, 1, 2, 3, 4, 5].some(i => canSlotAttack(this.state, 0, i))) return '밝은 캐릭터의 칸을 누르고 붉은 적을 눌러 공격해요';
    if (this.state.p[0].hand.some((_, i) => this.isCardPlayableNow(i))) return '카드를 끌어 전장에 내요';
    return getUltimateTargets(this.state, 0).length ? '별 버튼을 누르면 결전 기술을 써요' : '다 했으면 끝내기를 눌러요';
  }

  /** Resolves a board pointer click/press to the closest eligible slot on `side` so back-row hero sprites never steal front-row small unit clicks. */
  public resolveBoardSlotAtPoint(
    side: 0 | 1,
    rawSlot: number,
    clientX?: number,
    clientY?: number,
    viaAimedBadge = false
  ): number {
    if (viaAimedBadge) return rawSlot;
    if (
      typeof clientX !== 'number' ||
      typeof clientY !== 'number' ||
      !Number.isFinite(clientX) ||
      !Number.isFinite(clientY) ||
      (clientX === 0 && clientY === 0)
    ) {
      return rawSlot;
    }
    const b = this.battleShell?.getBoundingClientRect?.();
    const w = b && b.width > 0 ? b.width : this.shellSize.w;
    const h = b && b.height > 0 ? b.height : this.shellSize.h;
    if (w <= 1 || h <= 1) return rawSlot;

    const lx = clientX - (b?.left ?? 0);
    const ly = clientY - (b?.top ?? 0);
    const P = this.state.p[side];

    let bestSlot = rawSlot;
    let bestDist = Infinity;
    for (let s = 0; s < 6; s++) {
      const occ = isOccupied(P, s);
      const hasMine = (P.briarMines?.[s] ?? 0) > 0;
      if (s !== rawSlot && !occ && !hasMine && this.sel.kind === 'none') continue;
      const iso = this.isoPos(side, s);
      const tx = (iso.x / 100) * w;
      const ty = (iso.y / 100) * h;
      const topY = occ ? ty - 24 * this.px : ty - 5 * this.px;
      const botY = occ ? ty + 3 * this.px : ty + 5 * this.px;
      const cy = Math.max(topY, Math.min(botY, ly));
      const d = Math.hypot((lx - tx) * 1.15, ly - cy);
      if (d < bestDist) {
        bestDist = d;
        bestSlot = s;
      }
    }
    return bestDist <= 34 * this.px ? bestSlot : rawSlot;
  }

  /** A tap on my giant's body picks the giant, unless a smaller figure stands right under the finger */
  private giantBodyHit(e: MouseEvent, side: 0 | 1, rawSlot: number): { side: 0 | 1; slot: number } | null {
    if (!(e.target as HTMLElement | null)?.closest?.('.sd-unit.is-boss .unit-hit') || side !== 0) return null;
    const b = this.battleShell.getBoundingClientRect();
    let best: { side: 0 | 1; slot: number } = { side, slot: rawSlot };
    let near = 13 * this.px;
    for (const s of [0, 1] as const) {
      for (let k = 0; k < 6; k++) {
        if ((s === side && k === rawSlot) || !isOccupied(this.state.p[s], k)) continue;
        const at = this.isoPos(s, k);
        const dx = Math.abs(e.clientX - b.left - (at.x / 100) * b.width);
        const dy = (at.y / 100) * b.height - (e.clientY - b.top);
        if (dx < near && dy > -6 * this.px && dy < 40 * this.px) {
          near = dx;
          best = { side: s, slot: k };
        }
      }
    }
    return best;
  }

  public resolveCreatureCardDropSlot(
    handIdx: number,
    slot: number
  ): { kind: 'play'; action: Action } | { kind: 'sac1'; slot: number } | null {
    const P0 = this.state.p[0];
    const id = P0.hand[handIdx];
    if (!id || !this.isCardPlayableNow(handIdx)) return null;
    const def = getCard(id);
    if (def.type !== 'creature') return null;
    const tier = def.tier ?? 1;
    const canSoul = tier >= 2 && this.canSoulSummon(id, tier);
    const alreadyPicked =
      this.sel.kind === 'hand' && this.sel.handIdx === handIdx ? this.sel.sacPicked : [];
    const unit = P0.board[slot];
    const empty = !isOccupied(P0, slot);

    if (tier === 1 && empty) {
      return { kind: 'play', action: { type: 'playCreature', handIdx, slot, sacrifices: [] } };
    }
    if (tier === 2 && unit) {
      return { kind: 'play', action: { type: 'playCreature', handIdx, slot, sacrifices: [slot] } };
    }
    if (tier === 2 && empty && canSoul) {
      return { kind: 'play', action: { type: 'playCreature', handIdx, slot, sacrifices: [] } };
    }
    if (tier === 3 && unit && !alreadyPicked.includes(slot)) {
      const next = [...alreadyPicked, slot];
      if (this.sacWeight(next) >= LV3_SACRIFICE_WEIGHT) {
        return { kind: 'play', action: { type: 'playCreature', handIdx, slot, sacrifices: next } };
      }
      if (this.sacWeight(next) + this.sacWeight(this.otherSacSlots(next)) >= LV3_SACRIFICE_WEIGHT) {
        return { kind: 'sac1', slot };
      }
    }
    if (tier === 3 && empty && alreadyPicked.length === 0 && canSoul) {
      return { kind: 'play', action: { type: 'playCreature', handIdx, slot, sacrifices: [] } };
    }
    return null;
  }

  public applyFirstSacrificeDrop(handIdx: number, slot: number) {
    sfx.play('click');
    const before = this.sel.kind === 'hand' && this.sel.handIdx === handIdx ? this.sel.sacPicked : [];
    const picked = before.includes(slot) ? before : [...before, slot];
    this.sel = { kind: 'hand', handIdx, sacPicked: picked };
    this.message = this.sacMoreHint(picked);
    this.render();
  }

  /** Weight of chosen sacrifices for a Lv.3: a Lv.1 counts 1, a Lv.2+ counts 2 */
  private sacWeight(slots: number[]): number {
    const P0 = this.state.p[0];
    return slots.reduce((sum, s) => sum + (P0.board[s] ? sacrificeWeight(P0.board[s]!) : 0), 0);
  }

  /** My creatures not chosen yet */
  private otherSacSlots(picked: number[]): number[] {
    const P0 = this.state.p[0];
    return [0, 1, 2, 3, 4, 5].filter(s => P0.board[s] && !picked.includes(s));
  }

  private sacMoreHint(picked: number[]): string {
    const left = LV3_SACRIFICE_WEIGHT - this.sacWeight(picked);
    // The count says how far along the offering is, so a tap that changed nothing is never mistaken for progress
    const got = `제물 ${LV3_SACRIFICE_WEIGHT - left} / ${LV3_SACRIFICE_WEIGHT}`;
    return left >= 2
      ? `${got} · 내 생물 칸을 더 눌러요 (Lv.1 둘이나 Lv.2 하나)`
      : `${got} · 내 Lv.1 생물 칸을 하나 더 눌러요. 마지막으로 고른 칸에 나타나요`;
  }
  /** Centre of a figure in screen pixels of the battle */
  private spotPx(side: 0 | 1, slot: number): { x: number; y: number } {
    const at = this.isoPos(side, slot);
    return { x: (at.x / 100) * this.shellSize.w, y: (at.y / 100) * this.shellSize.h - 20 * this.px };
  }

  /** Arrows from the picked attacker to everyone it can reach; the one under the pointer is drawn bold. */
  private drawAim(to?: { x: number; y: number }, hot: number | null = null) {
    this.battleShell.querySelector('.bt-aim')?.remove();
    if (this.sel.kind !== 'unit' || this.busy || !canSlotAttack(this.state, 0, this.sel.slot)) return;
    const from = this.spotPx(0, this.sel.slot);
    const targets = getAttackTargets(this.state, 0, this.sel.slot);
    const arrow = (end: { x: number; y: number }, cls: string) => {
      const lift = Math.min(120, Math.hypot(end.x - from.x, end.y - from.y) * 0.24);
      const cx = (from.x + end.x) / 2;
      const cy = (from.y + end.y) / 2 - lift;
      const a = Math.atan2(end.y - cy, end.x - cx);
      const size = cls === 'is-hot' ? 24 : 13;
      const tip = (d: number, k: number) => `${(end.x + Math.cos(a + d) * k).toFixed(1)},${(end.y + Math.sin(a + d) * k).toFixed(1)}`;
      return `<g class="${cls}"><path d="M${from.x.toFixed(1)},${from.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${end.x.toFixed(1)},${end.y.toFixed(1)}"/><polygon points="${tip(0, size)} ${tip(2.35, size)} ${tip(-2.35, size)}"/></g>`;
    };
    // The bold arrow stops at the target's edge: its face and numbers stay readable
    const short = (end: { x: number; y: number }) => {
      const d = Math.hypot(end.x - from.x, end.y - from.y);
      const k = Math.max(0.4, 1 - (30 * this.px) / Math.max(1, d));
      return { x: from.x + (end.x - from.x) * k, y: from.y + (end.y - from.y) * k };
    };
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('class', 'bt-aim');
    el.innerHTML =
      targets.filter(t => t !== hot).map(t => arrow(this.spotPx(1, t), '')).join('') +
      (hot !== null ? arrow(short(this.spotPx(1, hot)), 'is-hot') : to ? arrow(to, 'is-free') : '');
    this.battleShell.appendChild(el);
    this.domLayer.querySelectorAll('.opp-cell.is-aimed').forEach(c => c.classList.remove('is-aimed'));
    if (hot !== null) this.getCellEl(1, hot)?.classList.add('is-aimed');
  }

  /** The reachable enemy nearest the pointer, if the pointer is on or near one. */
  private targetNear(x: number, y: number): number | null {
    if (this.sel.kind !== 'unit' || !canSlotAttack(this.state, 0, this.sel.slot)) return null;
    let best: number | null = null;
    let near = 38 * this.px;
    for (const t of getAttackTargets(this.state, 0, this.sel.slot)) {
      const at = this.spotPx(1, t);
      const d = Math.hypot((x - at.x) * 1.15, y - at.y);
      if (d < near) {
        near = d;
        best = t;
      }
    }
    return best;
  }

  /** Whichever enemy stands nearest the pointer, reachable or not */
  private foeNear(x: number, y: number): number | null {
    let best: number | null = null;
    let near = 38 * this.px;
    for (let k = 0; k < 6; k++) {
      if (!isOccupied(this.state.p[1], k)) continue;
      const at = this.spotPx(1, k);
      const d = Math.hypot((x - at.x) * 1.15, y - at.y);
      if (d < near) {
        near = d;
        best = k;
      }
    }
    return best;
  }

  /** Grab a ready figure, pull it onto an enemy, let go. A plain tap still works as before. */
  private bindDrag() {
    let from: { slot: number; x: number; y: number } | null = null;
    // A figure that cannot attack was grabbed: say why once it is pulled, instead of doing nothing
    let refused: { slot: number; x: number; y: number; said: boolean } | null = null;
    const local = (e: PointerEvent) => {
      const b = this.battleShell.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    const move = (e: PointerEvent) => {
      const at = local(e);
      if (refused && !refused.said && Math.hypot(e.clientX - refused.x, e.clientY - refused.y) > 14) {
        refused.said = true;
        sfx.play('click');
        this.showNote(0, refused.slot, this.cannotAttackWhy(refused.slot));
        const body = this.getCellEl(0, refused.slot)?.querySelector<HTMLElement>('.sd-body');
        if (body) {
          body.classList.remove('deny-shake');
          void body.offsetWidth;
          body.classList.add('deny-shake');
        }
      }
      if (from && !this.dragging && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 12) {
        this.dragging = true;
        this.sel = { kind: 'unit', slot: from.slot };
        sfx.play('click');
        this.render();
      }
      if (this.dragging || (this.sel.kind === 'unit' && e.pointerType === 'mouse')) this.drawAim(this.dragging ? at : undefined, this.targetNear(at.x, at.y));
    };
    const up = (e: PointerEvent) => {
      const was = this.dragging;
      const pulled = from ?? refused;
      from = null;
      refused = null;
      this.dragging = false;
      // Let go over a free tile of one's own: the figure walks there, whether or not it could attack
      if (pulled && e.type === 'pointerup' && !this.busy && Math.hypot(e.clientX - pulled.x, e.clientY - pulled.y) > 14) {
        const p = local(e);
        // The tile itself counts as well as the place where the figure's body would stand
        const box = this.battleShell.getBoundingClientRect();
        const far = (k: number) => {
          const c = this.spotPx(0, k);
          const t = this.isoPos(0, k);
          return Math.min(
            Math.hypot(p.x - c.x, (p.y - c.y) * 1.6),
            Math.hypot(p.x - (t.x / 100) * box.width, (p.y - (t.y / 100) * box.height) * 1.6)
          );
        };
        const to = getValidMoves(this.state, 0)
          .filter(m => m.from === pulled.slot && far(m.to) < 30 * this.px)
          .sort((m, n) => far(m.to) - far(n.to))[0]?.to;
        if (to !== undefined) {
          this.dragEndAt = performance.now();
          void this.executePlayerAction({ type: 'move', from: pulled.slot, to });
          return;
        }
        const shut = [0, 1, 2, 3, 4, 5].filter(k => !isOccupied(this.state.p[0], k) && far(k) < 30 * this.px).sort((m, n) => far(m) - far(n))[0];
        if (shut !== undefined && this.state.cur === 0) {
          this.dragEndAt = performance.now();
          this.sel = { kind: 'none' };
          this.render();
          this.showNote(0, shut, this.cannotMoveWhy());
          return;
        }
      }
      if (!was || this.sel.kind !== 'unit') return;
      this.dragEndAt = performance.now();
      const at = local(e);
      const hit = e.type === 'pointerup' ? this.targetNear(at.x, at.y) : null;
      if (hit !== null) void this.executePlayerAction({ type: 'attack', from: this.sel.slot, to: hit });
      else {
        // Let go over an enemy that cannot be reached: say which rule stops it, never nothing
        const slot = e.type === 'pointerup' ? this.foeNear(at.x, at.y) : null;
        if (slot !== null) this.refuseTarget(this.sel.slot, slot);
        else this.drawAim();
      }
    };
    this.battleShell.addEventListener('pointerdown', e => {
      const cell = (e.target as HTMLElement).closest<HTMLElement>('.me-cell');
      if (!cell || !(e.target as HTMLElement).closest('.unit-hit, .iso-diamond, .scm-overhead') || this.busy) return;
      // Touch holds on to the pressed element, which the next render replaces
      const held = e.target as HTMLElement;
      if (held.hasPointerCapture?.(e.pointerId)) held.releasePointerCapture(e.pointerId);
      const rawSlot = Number(cell.dataset.slot);
      const onTile = Boolean((e.target as HTMLElement).closest('.iso-diamond'));
      const body = this.giantBodyHit(e, 0, rawSlot);
      if (body?.side === 1) return;
      const slot = body?.slot ?? this.resolveBoardSlotAtPoint(0, rawSlot, e.clientX, e.clientY, onTile);
      if ((this.sel.kind === 'none' || this.sel.kind === 'unit') && canSlotAttack(this.state, 0, slot)) from = { slot, x: e.clientX, y: e.clientY };
      else if (this.state.cur === 0 && this.sel.kind === 'none' && isOccupied(this.state.p[0], slot)) refused = { slot, x: e.clientX, y: e.clientY, said: false };
    });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    this.unbindDrag = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }
  private dragging = false;
  private dragEndAt = 0;
  private unbindDrag: () => void = () => {};
  private unbindCardDrag: () => void = () => {};

  /** Direct drag-and-drop card play from hand (mobile touch + desktop mouse), preserving 100% tap-to-play. */
  private bindCardDrag() {
    type CardDragHit =
      | { kind: 'cell'; side: 0 | 1; slot: number; action: Action; isCreatureTile: boolean }
      | { kind: 'sac1'; side: 0; slot: number; isCreatureTile: true }
      | { kind: 'armed'; action: Action }
      | null;

    let pressed: {
      handIdx: number;
      pointerId: number;
      startX: number;
      startY: number;
      lastX: number;
      vx: number;
      denied?: boolean;
    } | null = null;
    let ghostEl: HTMLElement | null = null;
    let preDragSel: UiSelection | null = null;
    let preDragMsg = '';

    const local = (e: PointerEvent) => {
      const b = this.battleShell.getBoundingClientRect();
      if (b.width > 0 && b.height > 0) this.shellSize = { w: b.width, h: b.height };
      return { x: e.clientX - b.left, y: e.clientY - b.top, w: b.width, h: b.height };
    };

    const clearDropHighlights = () => {
      this.domLayer.querySelectorAll('.iso-cell.is-drop-hot').forEach(el => el.classList.remove('is-drop-hot'));
    };

    const cellDist = (at: { x: number; y: number }, side: 0 | 1, slot: number): number => {
      const iso = this.isoPos(side, slot);
      const tileX = (iso.x / 100) * this.shellSize.w;
      const tileY = (iso.y / 100) * this.shellSize.h;
      const spot = this.spotPx(side, slot);
      return Math.min(Math.hypot(at.x - tileX, at.y - tileY), Math.hypot(at.x - spot.x, at.y - spot.y));
    };

    const hitTestCardDrop = (handIdx: number, at: { x: number; y: number; w: number; h: number }): CardDragHit => {
      if (this.busy || this.state.cur !== 0 || this.state.winner !== null || !this.isCardPlayableNow(handIdx)) {
        return null;
      }
      const P0 = this.state.p[0];
      const id = P0.hand[handIdx];
      if (!id) return null;
      const def = getCard(id);

      if (def.type === 'creature') {
        let bestHit: CardDragHit = null;
        let bestDist = 42 * this.px;

        for (let slot = 0; slot < 6; slot++) {
          const dropRes = this.resolveCreatureCardDropSlot(handIdx, slot);
          if (!dropRes) continue;

          const d = cellDist(at, 0, slot);
          if (d < bestDist) {
            bestDist = d;
            bestHit =
              dropRes.kind === 'sac1'
                ? { kind: 'sac1', side: 0, slot, isCreatureTile: true }
                : { kind: 'cell', side: 0, slot, action: dropRes.action, isCreatureTile: true };
          }
        }

        return bestHit;
      }

      if (def.type === 'spell') {
        const tgts = getSpellTargets(this.state, 0, id);
        if (tgts.length > 0 && tgts[0] !== null) {
          let bestSide: 0 | 1 = 1;
          let bestSlot = -1;
          let bestTarget: { side: 0 | 1; slot: number } | null = null;
          let bestDist = 44 * this.px;

          for (const side of [0, 1] as const) {
            for (let slot = 0; slot < 6; slot++) {
              const resolved = this.resolveSpellTarget(id, side, slot);
              if (!resolved) continue;
              const d = cellDist(at, side, slot);
              if (d < bestDist) {
                bestDist = d;
                bestSide = side;
                bestSlot = slot;
                bestTarget = resolved;
              }
            }
          }

          if (bestTarget && bestSlot >= 0) {
            return {
              kind: 'cell',
              side: bestSide,
              slot: bestSlot,
              action: { type: 'playSpell', handIdx, target: bestTarget },
              isCreatureTile: false,
            };
          }
          return null;
        }

        const shellH = at.h || this.shellSize.h;
        if (shellH > 0 && at.y < shellH * 0.72) {
          return { kind: 'armed', action: { type: 'playSpell', handIdx, target: null } };
        }
        return null;
      }

      const shellH = at.h || this.shellSize.h;
      if (shellH > 0 && at.y < shellH * 0.72) {
        if (def.type === 'trap') return { kind: 'armed', action: { type: 'setTrap', handIdx } };
        if (def.type === 'land') return { kind: 'armed', action: { type: 'playLand', handIdx } };
      }
      return null;
    };

    const abortDrag = () => {
      const dragIdx = this.cardDraggingIdx;
      pressed = null;
      preDragSel = null;
      this.cardDraggingIdx = -1;
      this.battleShell.classList.remove('is-card-dragging');
      clearDropHighlights();
      if (ghostEl) {
        ghostEl.remove();
        ghostEl = null;
      }
      if (dragIdx >= 0) {
        this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${dragIdx}"]`)?.classList.remove('is-dragging-out');
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (
        this.busy ||
        this.state.cur !== 0 ||
        this.state.winner !== null ||
        this.sel.kind === 'swap' ||
        this.opening ||
        this.modalCardId ||
        this.confirmExit ||
        this.speedAsk
      ) {
        return;
      }
      const cardEl = (e.target as HTMLElement).closest<HTMLElement>('[data-hand-idx]');
      if (!cardEl) return;
      const held = e.target as HTMLElement;
      if (held.hasPointerCapture?.(e.pointerId)) held.releasePointerCapture(e.pointerId);
      const handIdx = Number(cardEl.dataset.handIdx);
      if (Number.isNaN(handIdx) || !this.state.p[0].hand[handIdx]) return;

      pressed = {
        handIdx,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        vx: 0,
      };
    };

    const onMove = (e: PointerEvent) => {
      if (!pressed || e.pointerId !== pressed.pointerId) return;
      if (this.busy || this.state.cur !== 0 || this.state.winner !== null || this.sel.kind === 'swap') {
        abortDrag();
        return;
      }

      const dxStart = e.clientX - pressed.startX;
      const dyStart = e.clientY - pressed.startY;
      const dist = Math.hypot(dxStart, dyStart);

      if (this.cardDraggingIdx < 0) {
        if (dist <= 14 || (dyStart >= -4 && dist <= 24)) return;
        if (!this.isCardPlayableNow(pressed.handIdx)) {
          // Say why once per press, and give the card a small shake
          if (!pressed.denied) {
            pressed.denied = true;
            if (!this.busy && this.state.cur === 0) {
              sfx.play('click');
              this.message = this.unplayableReason(pressed.handIdx);
              const msg = this.domLayer.querySelector<HTMLElement>('.scm-yellow-msg');
              if (msg) msg.textContent = this.message;
              this.pulseBusyHint();
            }
            const el = this.domLayer.querySelector<HTMLElement>(`.scm-hand .peek-card[data-hand-idx="${pressed.handIdx}"]`);
            if (el) {
              el.classList.remove('deny-shake');
              void el.offsetWidth;
              el.classList.add('deny-shake');
              setTimeout(() => el.classList.remove('deny-shake'), 400);
            }
          }
          return;
        }

        const handIdx = pressed.handIdx;
        preDragSel = this.sel;
        preDragMsg = this.message;
        this.cardDraggingIdx = handIdx;
        this.battleShell.classList.add('is-card-dragging');
        this.showLog = false;
        const id = this.state.p[0].hand[handIdx];
        const def = getCard(id);

        if (this.sel.kind !== 'hand' || this.sel.handIdx !== handIdx) {
          this.sel = { kind: 'hand', handIdx, sacPicked: [] };
          sfx.play('click');
          if (def.type === 'creature') {
            const tier = def.tier ?? 1;
            this.message = tier === 1 ? '초록 칸에 놓거나 눌러 소환하세요' : this.highTierLine(id, tier, true);
          } else if (def.type === 'spell' && getSpellTargets(this.state, 0, id)[0] !== null) {
            this.message = `[${def.name}] 대상 위에 놓아요`;
          } else {
            this.message = `[${def.name}] 전장 위로 끌어 놓으면 ${def.type === 'trap' ? '함정을 놓아요' : '발동해요'}`;
          }
          this.render();
        }
        this.battleShell.classList.add('is-card-dragging');
        this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${handIdx}"]`)?.classList.add('is-dragging-out');

        const effCost = getEffectiveCardCost(this.state, 0, id);
        const faceHtml =
          effCost < def.cost
            ? renderCardFace(def).replace(
                /<div class="tcg-cost" title="소울 \d+">([\s\S]*?)<span>\d+<\/span><\/div>/,
                `<div class="tcg-cost is-discounted" title="할인 비용 ${effCost} (기본 ${def.cost})">$1<span>${effCost}</span></div>`
              )
            : renderCardFace(def);
        ghostEl?.remove();
        ghostEl = document.createElement('div');
        ghostEl.className = `hand-drag-ghost el-${def.el} ${gradeClass(id)}`;
        ghostEl.innerHTML = faceHtml;
        this.battleShell.appendChild(ghostEl);
      }

      if (this.cardDraggingIdx < 0 || !ghostEl) return;

      const at = local(e);
      const instVx = e.clientX - pressed.lastX;
      pressed.lastX = e.clientX;
      pressed.vx = pressed.vx * 0.52 + instVx * 0.48;
      const tiltZ = Math.max(-13, Math.min(13, pressed.vx * 0.42));

      const hit = hitTestCardDrop(this.cardDraggingIdx, at);
      clearDropHighlights();
      if (hit?.kind === 'cell' || hit?.kind === 'sac1') {
        const def = getCard(this.state.p[0].hand[this.cardDraggingIdx]);
        if (!hit.isCreatureTile && def.type === 'spell' && def.spellFx?.tgt === 'enemyRow') {
          const rowBase = hit.slot >= 3 ? 3 : 0;
          [rowBase, rowBase + 1, rowBase + 2].forEach(s => this.getCellEl(hit.side, s)?.classList.add('is-drop-hot'));
        } else if (!hit.isCreatureTile && def.type === 'spell' && def.spellFx?.tgt === 'enemyCol') {
          const col = hit.slot % 3;
          [col, col + 3].forEach(s => this.getCellEl(hit.side, s)?.classList.add('is-drop-hot'));
        } else {
          this.getCellEl(hit.side, hit.slot)?.classList.add('is-drop-hot');
        }
      }

      const overCreatureTile = (hit?.kind === 'cell' || hit?.kind === 'sac1') && hit.isCreatureTile;
      ghostEl.style.left = `${at.x}px`;
      ghostEl.style.top = `${at.y}px`;
      ghostEl.classList.toggle('is-over-tile', Boolean(overCreatureTile));
      ghostEl.classList.toggle('is-armed', hit !== null);
      if (overCreatureTile) {
        // Over a tile the card shrinks and floats above the finger, so the tile it lands on stays in sight
        ghostEl.style.transform = `translateY(-34px) rotateZ(${(tiltZ * 0.45).toFixed(2)}deg) scale(0.5)`;
      } else {
        ghostEl.style.transform = `perspective(640px) rotateZ(${tiltZ.toFixed(2)}deg) rotateX(10deg) scale(0.92)`;
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!pressed || e.pointerId !== pressed.pointerId) return;
      const dragIdx = this.cardDraggingIdx;
      const savedSel = preDragSel;
      const savedMsg = preDragMsg;
      pressed = null;
      preDragSel = null;
      this.cardDraggingIdx = -1;
      this.battleShell.classList.remove('is-card-dragging');
      clearDropHighlights();

      if (dragIdx < 0 || !ghostEl) {
        ghostEl?.remove();
        ghostEl = null;
        return;
      }

      this.dragEndAt = performance.now();
      const at = local(e);
      const hit = e.type === 'pointerup' ? hitTestCardDrop(dragIdx, at) : null;

      if (hit !== null) {
        if (hit.kind === 'sac1') {
          ghostEl.remove();
          ghostEl = null;
          this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${dragIdx}"]`)?.classList.remove('is-dragging-out');
          this.applyFirstSacrificeDrop(dragIdx, hit.slot);
          return;
        }
        this.cardDropOrigin = { handIdx: dragIdx, x: at.x, y: at.y };
        ghostEl.remove();
        ghostEl = null;
        void this.executePlayerAction(hit.action);
        return;
      }

      // Restore pre-drag selection before measuring return coordinates so post-return snap is 0px
      if (savedSel && (savedSel.kind !== 'hand' || savedSel.handIdx !== dragIdx)) {
        this.sel = savedSel;
        this.message = savedMsg;
        this.render();
        this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${dragIdx}"]`)?.classList.add('is-dragging-out');
      }

      // Let go over the field where it cannot be played: say what it needs, over the nearest tile
      const shut = getCard(this.state.p[0].hand[dragIdx]);
      if (e.type === 'pointerup' && at.y < (at.h || this.shellSize.h) * 0.72 && (shut.type === 'creature' || shut.type === 'spell')) {
        const near = ([0, 1] as const).flatMap(side => [0, 1, 2, 3, 4, 5].map(slot => ({ side, slot, d: cellDist(at, side, slot) }))).sort((a, b) => a.d - b.d)[0];
        const tier = shut.tier ?? 1;
        this.showNote(near.side, near.slot, shut.type === 'spell' ? '빛나는 대상 위에 놓아요' : tier >= 2 ? '제물로 바칠 내 생물 위에 놓아요' : '초록 칸에 놓아요');
      }

      const returningGhost = ghostEl;
      ghostEl = null;
      const handCardEl = this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${dragIdx}"]`);
      if (handCardEl && at.w > 0 && at.h > 0) {
        const hr = handCardEl.getBoundingClientRect();
        const b = this.battleShell.getBoundingClientRect();
        const backX = hr.left - b.left + hr.width / 2;
        const backY = hr.top - b.top + hr.height / 2;
        returningGhost.classList.remove('is-armed', 'is-over-tile');
        returningGhost.style.transition =
          'left 150ms cubic-bezier(0.22, 1, 0.36, 1), top 150ms cubic-bezier(0.22, 1, 0.36, 1), transform 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease';
        window.requestAnimationFrame(() => {
          returningGhost.style.left = `${backX}px`;
          returningGhost.style.top = `${backY}px`;
          returningGhost.style.transform = 'scale(0.84)';
          returningGhost.style.opacity = '0';
        });
        window.setTimeout(() => {
          returningGhost.remove();
          this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${dragIdx}"]`)?.classList.remove('is-dragging-out');
        }, 155);
      } else {
        returningGhost.remove();
        handCardEl?.classList.remove('is-dragging-out');
      }
    };

    this.battleShell.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    this.unbindCardDrag = () => {
      abortDrag();
      this.battleShell.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }

  /** The instant of contact, shared by every kind of hit. */
  private strikeFeel(side: 0 | 1, slot: number, amount: number, strong: boolean) {
    const at = this.isoPos(side, slot);
    if (this.finalBlow) {
      if (this.battleShell.querySelector('.bt-lines.is-big')) return;
      const lost = side === 0;
      const k = this.fastMode ? 0.6 : NORMAL_PACE;
      if (!lost) this.overlay('bt-flash', 700 * k);
      this.overlay(`bt-lines is-big ${lost ? 'is-lose' : ''}`, 620 * k, at);
      if (!lost) {
        const ko = this.overlay('bt-ko', 900 * k, at);
        ko.textContent = '격파!';
        if (this.fastMode) ko.style.animationDuration = `${900 * k}ms`;
      }
      sfx.play('cineBoom');
      this.triggerShake('heavy');
      void this.hitStop(420, true);
      return;
    }
    if (strong) {
      // A heavy blow on my hero draws speed lines too, a little shorter; the rival taking one of my creatures does not
      // (a common sight on its turn, so the whole screen is not lined for it)
      if (side === 1 || slot === this.state.p[0].masterSlot) this.overlay('bt-lines', side === 1 ? 260 : 200, at);
      sfx.play('thump');
    }
    if (side === 0 && slot === this.state.p[0].masterSlot) {
      // An answer blow (drawn smaller) only tints the edge faintly
      this.overlay('bt-ouch', 420).style.setProperty('--a', String(this.floatScale < 1 ? 0.18 : Math.min(0.6, 0.3 + amount * 0.05)));
    }
  }

  /** What the two sides could do to each other's master right now, read from the board only. */
  private outlook(): { danger: boolean; chance: boolean } {
    const none = { danger: false, chance: false };
    if (this.state.winner !== null) return none;
    const [me, foe] = this.state.p;
    // Only attackers that can get past my creatures count
    const hits = (i: number) => getAttackTargets(this.state, 1, i).includes(me.masterSlot);
    const threat = foe.board.reduce((sum, u, i) => {
      if (!u || u.frozen || u.stunned) return sum;
      const free = i < 3 || hasSkill(u, 'ranged') || hasSkill(u, 'flying');
      return free && hits(i) ? sum + getEffectiveAtk(this.state, 1, i) * (hasSkill(u, 'double') ? 2 : 1) : sum;
    }, hits(foe.masterSlot) ? foe.masterAtk : 0);
    let blow = 0;
    if (this.state.cur === 0 && !this.busy) {
      for (let i = 0; i < 6; i++) {
        if (!canSlotAttack(this.state, 0, i) || !getAttackTargets(this.state, 0, i).includes(foe.masterSlot)) continue;
        const hit = predictAttack(this.state, 0, i, foe.masterSlot);
        if (!hit.shield) blow += hit.dmg;
      }
    }
    // A boss's warned blow on my hero's tile comes on top of the ordinary attacks
    const move = this.state.bossIntent;
    const boss = move?.slots.includes(me.masterSlot) ? (move.dmg ?? 0) : 0;
    return { danger: me.hp > 0 && threat + boss >= me.hp, chance: blow >= foe.hp && foe.hp > 0 };
  }

  private setHeart(on: boolean) {
    if (on === (this.heartTimer !== null)) return;
    if (!on) {
      window.clearInterval(this.heartTimer!);
      this.heartTimer = null;
      return;
    }
    sfx.play('heart');
    this.heartTimer = window.setInterval(() => !document.hidden && sfx.play('heart'), 1050);
  }

  /** My hero's health when the rival's turn began: my next banner says what that turn took */
  private hpBeforeFoe: number | null = null;
  private showTurnBanner(isPlayer: boolean, quick = false) {
    this.chain = 0;
    const lost = isPlayer && this.hpBeforeFoe !== null ? this.hpBeforeFoe - this.state.p[0].hp : 0;
    this.hpBeforeFoe = isPlayer ? null : this.state.p[0].hp;
    sfx.play(isPlayer ? 'turnMe' : 'turnFoe');
    // Before a boss move the band is short, so the move is not kept waiting behind it
    const ms = quick ? this.pace(300, 420) : this.pace(420, 640);
    this.queueBanner(ms, () => {
      const el = document.createElement('div');
      // The combo word gives way to the band
      this.battleShell.querySelectorAll('.bt-chain').forEach(c => c.remove());
      el.className = `turn-banner ${isPlayer ? 'me' : 'opp'}`;
      el.innerHTML = `<span>${isPlayer ? '내 차례' : '상대 차례'}</span>${lost > 0 ? `<small>받은 피해 ${lost}</small>` : ''}`;
      this.battleShell.appendChild(el);
      el.style.animationDuration = `${ms}ms`;
      setTimeout(() => el.remove(), ms);
    });
  }

  private showFloat(side: 0 | 1, slot: number, text: string, cls: 'dmg' | 'super' | 'heal' | 'info' | 'info block', amount = 0, scale = 1): HTMLElement {
    const at = this.isoPos(side, slot);
    const key = `${side}:${slot}`;
    const stack = this.recentFloats.get(key) ?? 0;
    this.recentFloats.set(key, stack + 1);
    // An effect that destroys outright counts as 99 in the rules; the player reads what happened, not the number
    if (amount >= 99) {
      text = '처치!';
      amount = 1;
    }
    const pop = document.createElement('div');
    // Damage to my own figures reads smaller and duller; damage I deal reads big
    pop.className = `float-pop ${cls}${(cls === 'dmg' || cls === 'super') && side === 0 ? ' on-me' : ''}`;
    pop.textContent = text;
    // Long words near an edge are pulled in, so they are never cut by the screen side
    const edge = text.length > 6 ? 24 : 10;
    // A second number on the same tile sits a little higher and comes a beat later, so "-4" and "-2!" never read as "-4-2!"
    pop.style.left = `${Math.max(edge, Math.min(100 - edge, at.x))}%`;
    // Never higher than just under the top lines (the hint and its warnings), so a number is never laid over them
    // Over a creature the number sits just above its head (higher read as a hit on the row behind); over a hero, higher
    const isHero = slot === this.state.p[side].masterSlot;
    // A rival front-row figure with the rival hero right behind it (above it on a phone) keeps its number low, so the
    // number is never read off the hero's name plate
    const heroBehind = this.layoutMode === 'portrait' && side === 1 && slot < 3 && this.state.p[1].masterSlot === slot + 3;
    const lift = isHero ? 62 : heroBehind ? 30 : 44;
    pop.style.top = `max(${this.layoutMode === 'portrait' ? 22 : 16}%, calc(${at.y}% - ${lift + Math.min(stack, 3) * 22} * var(--u)))`;
    // Damage I take grows slowly and stops at 48px, so it never outshouts the damage I deal
    if (amount) {
      // The weakness bonus only grows big blows, so a small "-2!" never outshouts the "-7" before it
      const base = side === 0 && !this.finalBlow ? Math.min(26 + amount * 3, 40) : Math.min(40 + amount * (cls === 'super' && amount >= 4 ? 8 : 6), 72);
      pop.style.fontSize = `${Math.round(base * scale * this.floatScale * Math.max(0.9, Math.min(1.5, this.px / 2.1)))}px`;
    }
    // Numbers leave sooner at double speed, so they never hang over an empty tile
    const life = this.pace(680, 1050);
    if (this.fastMode) pop.style.animationDuration = `${life}ms`;
    const lag = stack === 0 ? 0 : this.pace(60, 96);
    if (lag) window.setTimeout(() => !this.destroyed && this.floatLayer.appendChild(pop), lag);
    else this.floatLayer.appendChild(pop);
    setTimeout(() => {
      pop.remove();
      this.recentFloats.set(key, Math.max(0, (this.recentFloats.get(key) ?? 1) - 1));
    }, life + lag);
    return pop;
  }

  private spawnImpactFlash(side: 0 | 1, slot: number, heavy = false, counter = false) {
    const at = this.isoPos(side, slot);
    const ring = document.createElement('div');
    const myHero = side === 0 && slot === this.state.p[0].masterSlot;
    ring.className = `impact-flash-burst ${heavy ? 'heavy' : ''}${myHero ? ' on-hero' : ''}${counter ? ' counter' : ''}`;
    ring.style.left = `${at.x}%`;
    ring.style.top = `calc(${at.y}% - ${myHero ? 24 : 14} * var(--u))`;
    this.floatLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 340);
  }

  private nextCallout = 0;
  private showTacticalCallout(
    side: 0 | 1,
    slot: number,
    text: string,
    tone: 'weak' | 'fire' | 'undead' | 'water' | 'ice' | 'forest' | 'light' | 'tactical',
    big = false
  ) {
    const at = this.isoPos(side, slot);
    const el = document.createElement('div');
    el.className = `tactical-callout tone-${tone}${big ? ' is-big' : ''}`;
    el.textContent = text;
    // A long call near a screen edge is pulled in, so it is never cut
    const edge = text.length > 6 ? 26 : 12;
    el.style.left = `${Math.max(edge, Math.min(100 - edge, at.x))}%`;
    // Callouts sit at the figure's feet, so they never land on the damage number rising above its head
    el.style.top = `calc(${at.y}% + 10 * var(--u))`;
    const life = this.pace(660, 1100);
    if (this.fastMode) el.style.animationDuration = `${life}ms`;
    // Calls that come together take turns, so three burns never pile into one block
    const now = performance.now();
    const at0 = Math.max(now, this.nextCallout);
    this.nextCallout = at0 + this.pace(90, 150);
    const lag = Math.min(at0 - now, 600);
    const put = () => {
      if (this.destroyed) return;
      const others = [...this.floatLayer.querySelectorAll<HTMLElement>('.tactical-callout')];
      this.floatLayer.appendChild(el);
      // Whole on the screen whatever its length, and under a call that is still up at the same spot
      const room = this.shellSize.w;
      const half = el.offsetWidth / 2 + 6;
      if (room > 0 && half * 2 < room) el.style.left = `${Math.min(room - half, Math.max(half, (at.x / 100) * room))}px`;
      const under = others.filter(o => Math.abs(o.offsetLeft - el.offsetLeft) < (o.offsetWidth + el.offsetWidth) / 2 && Math.abs(o.offsetTop - el.offsetTop) < o.offsetHeight);
      if (under.length) el.style.top = `${Math.max(...under.map(o => o.offsetTop + o.offsetHeight)) + 3}px`;
    };
    if (lag > 8) window.setTimeout(put, lag);
    else put();
    setTimeout(() => el.remove(), life + lag);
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

  /** Hero equipment ward hemisphere flash & fracture (`fx/ward_dome.png`, 4 frames of 48x48). */
  private spawnHeroWardDome(pos: { x: number; y: number }) {
    if (!this.battleShell) return;
    playFx(this.battleShell, 'ward_dome', {
      from: pos,
      dur: this.pace(280, 480),
      steps: 4,
      keys: [
        { y: 6, sx: 1.18, sy: 1.18, alpha: 1 },
        { y: 6, sx: 1.24, sy: 1.24, alpha: 1, at: 0.72 },
        { y: 6, sx: 1.32, sy: 1.3, alpha: 0 },
      ],
    });
  }

  /** The number, the recoil and the lost health appear together, on contact. */
  private landHits(events: GameEvent[], side: 0 | 1, slot?: number) {
    for (const ev of events) {
      if (ev.kind === 'triggerTrap') return;
      if ((ev.kind !== 'dmg' && ev.kind !== 'shieldBlock') || ev.side !== side || (slot !== undefined && ev.slot !== slot) || this.landed.has(ev)) continue;
      this.landed.add(ev);
      const pos = this.isoPos(side, ev.slot);
      const key = `${side}:${ev.slot}`;
      if (ev.kind === 'shieldBlock') {
        sfx.play('shield');
        this.getCellEl(side, ev.slot)?.querySelector('.sd-body')?.classList.add('blocked-hit');
        window.setTimeout(() => this.getCellEl(side, ev.slot)?.querySelector('.sd-body')?.classList.remove('blocked-hit'), 420);
        let wardWord = '방어!';
        if (ev.slot === this.state.p[side].masterSlot) {
          this.spawnHeroWardDome(pos);
          // A ward that soaks the whole blow says how much it took, like a ward that soaks part of it
          const before = this.preActionState;
          const soaked = before ? (before.p[side].equipWardLeft ?? 0) - (this.state.p[side].equipWardLeft ?? 0) : 0;
          if (before && soaked > 0 && !this.wardShownFor.has(before)) {
            this.wardShownFor.add(before);
            wardWord = `결계 -${soaked}`;
          }
        }
        this.getCellEl(side, ev.slot)?.querySelector('.shield-dome')?.classList.add('shatter');
        this.vfx.spawnShieldShatter(pos.x, pos.y);
        // The word comes a beat after the shards, so it is read over a clear figure
        window.setTimeout(() => !this.destroyed && this.showFloat(side, ev.slot, wardWord, 'info block'), this.pace(60, 120));
      } else {
        const heavy = ev.amount >= 5 || Boolean(ev.superEff);
        // Several tiles hit at once: smaller numbers and light bursts, a little apart in time, so the row stays readable
        const spread = slot === undefined && events.filter(e => e.kind === 'dmg' && e.side === side).length >= 3;
        sfx.play(ev.superEff ? 'superHit' : 'hit');
        // An answer blow (drawn smaller) never gets the heavy burst: its own small one, below the blow it answers
        const answer = this.floatScale < 1;
        this.spawnImpactFlash(side, ev.slot, !answer && !spread && (ev.amount >= 3 || Boolean(ev.superEff)), answer);
        const word = ev.superEff ? `-${ev.amount}!` : `-${ev.amount}`;
        const numCls = ev.superEff ? 'super' : 'dmg';
        if (spread) {
          const lag = (this.spreadIdx++ % 6) * 40;
          window.setTimeout(() => !this.destroyed && this.showFloat(side, ev.slot, word, numCls, ev.amount, 0.65), lag);
        } else this.showFloat(side, ev.slot, word, numCls, ev.amount);
        // A light blow leaves the figure's look: a pale flash instead of a white silhouette
        if (ev.amount < 3) {
          const body = this.getCellEl(side, ev.slot)?.querySelector('.sd-body');
          body?.classList.add('soft-hit');
          window.setTimeout(() => body?.classList.remove('soft-hit'), 420);
        }
        if (ev.superEff) this.showTacticalCallout(side, ev.slot, '약점!', 'weak');
        // A hero's ward that soaked part of the blow breaks visibly, with how much it took
        const before = this.preActionState;
        if (before && ev.slot === this.state.p[side].masterSlot && !this.wardShownFor.has(before)) {
          const soaked = (before.p[side].equipWardLeft ?? 0) - (this.state.p[side].equipWardLeft ?? 0);
          if (soaked > 0) {
            this.wardShownFor.add(before);
            this.spawnHeroWardDome(pos);
            this.vfx.spawnShieldShatter(pos.x, pos.y);
            this.showTacticalCallout(side, ev.slot, `결계 -${soaked}`, 'water');
          }
        }
        if (slot === undefined) this.playBodyAnim(side, ev.slot, 'anim-hit');
        this.dropHealth(side, ev.slot, ev.amount);
        const curUnit = this.state.p[side].board[ev.slot];
        const prevUnit = curUnit
          ? this.preActionState?.p[side].board.find(u => u?.uid === curUnit.uid) ?? this.preActionState?.p[side].board[ev.slot]
          : this.preActionState?.p[side].board[ev.slot];
        if (prevUnit && (prevUnit.frozen || prevUnit.stunned) && !this.shatteredSlots.has(key)) {
          this.shatteredSlots.add(key);
          this.vfx.spawnIceShatter(pos.x, pos.y, true);
        }
        this.triggerShake(this.floatScale < 1 ? 'sm' : heavy ? 'heavy' : ev.amount >= 3 ? 'md' : 'sm');
        this.strikeFeel(side, ev.slot, ev.amount, this.blowWeight ?? (heavy || ev.amount >= 4));
      }
      // Trigger on-contact freeze / root snare VFX immediately at the moment of impact
      for (const sev of events) {
        if (sev.kind === 'triggerTrap') break;
        if ((sev.kind !== 'freeze' && sev.kind !== 'buff') || sev.side !== side || sev.slot !== ev.slot || this.vfxPlayed.has(sev)) continue;
        if (sev.kind === 'freeze') {
          this.vfxPlayed.add(sev);
          this.vfx.spawnIceShatter(pos.x, pos.y, false);
        } else if (sev.kind === 'buff' && sev.text === '속박' && !this.snaredSlots.has(key)) {
          this.vfxPlayed.add(sev);
          this.snaredSlots.add(key);
          this.vfx.spawnRootSnare(pos.x, pos.y);
        }
      }
      if (!this.snaredSlots.has(key) && this.preActionState && !isSlotRooted(this.preActionState.p[side], ev.slot) && isSlotRooted(this.state.p[side], ev.slot)) {
        this.snaredSlots.add(key);
        this.vfx.spawnRootSnare(pos.x, pos.y);
      }
      if (slot !== undefined) return;
    }
  }

  private dropHealth(side: 0 | 1, slot: number, amount: number) {
    const P = this.state.p[side];
    if (slot === P.masterSlot) {
      const me = this.domLayer.querySelector(side === 0 ? '.bt-me' : '.bt-foe');
      const label = me?.querySelector('.hud-bar b');
      const fill = me?.querySelector<HTMLElement>('.bt-hp');
      if (!label || !fill) return;
      const left = Math.max(0, parseInt(label.textContent ?? '0', 10) - amount);
      fill.style.setProperty('--v', `${(left / P.maxHp) * 100}%`);
      label.textContent = String(left);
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
  private platePicks = new Map<string, number>();
  private settleTags() {
    const u = this.px;
    const stage = this.battleShell.getBoundingClientRect();
    type Box = { x: number; y: number; w: number; h: number };
    const over = (a: Box, b: Box) =>
      Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const walls: Box[] = Array.from(this.domLayer.querySelectorAll('.bt-me, .bt-foe, .bt-center, .bt-gear, .scm-yellow-msg, .bt-state, .bt-soul, .bt-act, .bt-swap, .scm-hand, .bt-dock:not(.is-top), .warn-tag')).map(el => {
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
      const crownLift = side === 0 && unit.classList.contains('is-master') && !big ? 11 : 0;
      const tall = (parseFloat(unit.style.getPropertyValue('--h')) || 50) + crownLift;
      const lean = (parseFloat(getComputedStyle(unit.querySelector('.sd-body') ?? unit).translate) || 0) / u;
      const body = stag ? box(-46, -98, 92, 106) : big ? box(lean - 40, -110, 80, 116) : box(-15, 5 - tall, 30, tall);
      const head = stag ? box(-50, -100, 62, 60) : big ? box(lean - 28, -114, 57, 48) : box(-14, 5 - tall, 28, Math.min(26, tall * 0.55));
      const spots = big
        ? [[0, 15], [0, 6], [lean, -112], [18, 8], [-18, 8], [34, 12], [-34, 12], [44, -12], [-44, -12], [lean, -34], [56, 0], [-56, 0]]
        : [[0, 9], [0, 17], [18, 13], [-18, 13], [0, 25], [30, 8], [-30, 8], [36, -8], [-36, -8], [0, -8], [0, -tall - 3], [22, -tall + 2], [-22, -tall + 2]];
      // An aim label may sit on its own target: that is where the blow will land
      const aimed = tag.classList.contains('aimed');
      if (aimed && !big) spots.push([0, -tall / 2], [0, -tall / 2 + 8]);
      const key = `${side}:${cell.dataset.slot}:${this.state.p[side].board[Number(cell.dataset.slot)]?.uid ?? 'hero'}`;
      return [{ tag, cx, cy, big, aimed, body, head, spots, w: tag.offsetWidth, h: tag.offsetHeight, pick: 0, key, z: Number(cell.style.getPropertyValue('--z')) || 0 }];
    });
    const tagBox = (f: (typeof figs)[number], i: number): Box => ({ x: f.cx + f.spots[i][0] * u - f.w / 2, y: f.cy + f.spots[i][1] * u - f.h / 2, w: f.w, h: f.h });
    for (let pass = 0; pass < 4; pass++) {
      for (const f of figs) {
        let best = Infinity;
        let pick = 0;
        f.spots.forEach((_, i) => {
          const b = tagBox(f, i);
          const area = b.w * b.h;
          // At the feet whenever it can be: numbers over a head read as the figure behind
          let cost = i * (f.big ? 0.03 : 0.12) + (over(b, f.head) / area) * (f.aimed ? 0.3 : f.big ? 1.4 : 2) + (over(b, f.body) / area) * (f.aimed ? 0 : 0.1);
          for (const w of walls) cost += (over(b, w) / area) * 8;
          if (b.x < 2 || b.y < 2 || b.x + b.w > this.shellSize.w - 2) cost += 8;
          const mx = b.x + b.w / 2;
          const my = b.y + b.h / 2;
          const own = Math.hypot(mx - f.cx, my - f.cy);
          for (const g of figs) {
            if (g === f) continue;
            cost += (over(b, g.head) / area) * (g.big ? 3.5 : 8) + (over(b, g.body) / area) * (g.big ? 0.6 : 1.6) + (over(b, tagBox(g, g.pick)) / area) * 8;
            // A giant drawn in front would cover the rival's plate, and any figure in front would cover an attack preview
            if (g.z > f.z && f.key.startsWith('1') && (g.big || f.aimed)) cost += (over(b, g.big ? g.body : { ...g.body, x: g.body.x - 9 * u, w: g.body.w + 18 * u }) / area) * (g.big ? 6 : 8);
            // Nearer to someone else's feet than to its own: it would read as theirs
            if (Math.hypot(mx - g.cx, my - g.cy) < own) cost += 3;
          }
          // A plate keeps the place it had unless something now stands in its way
          if (this.platePicks.get(f.key) === i) cost -= 0.8;
          if (cost < best) {
            best = cost;
            pick = i;
          }
        });
        f.pick = pick;
      }
    }
    this.platePicks = new Map(figs.map(f => [f.key, f.pick]));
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
        const b0 = boxOf(p);
        // Never under a button or a panel: out of it by the shorter way, up or to the left
        for (const w of walls) {
          if (w.y < this.shellSize.h * 0.45 || over(b0, w) <= 0) continue;
          const up = b0.y + b0.h - w.y + 2;
          const left = b0.x + b0.w - w.x + 2;
          const right = w.x + w.w - b0.x + 2;
          const side = left <= right || w.x + w.w + b0.w > this.shellSize.w ? -left : right;
          if (up <= Math.abs(side)) p.y -= up;
          else p.x += side;
          moved = true;
          break;
        }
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
      f.tag.classList.toggle('is-high', f.big && f.cy + py0 < this.shellSize.h * 0.2);
      f.tag.parentElement?.querySelector('.tag-lead')?.remove();
    }
  }

  private triggerShake(level: 'sm' | 'md' | 'heavy' | boolean = 'sm') {
    const tier = typeof level === 'boolean' ? (level ? 'heavy' : 'sm') : level;
    const cls = tier === 'heavy' ? 'shake-heavy' : tier === 'md' ? 'shake-md' : 'shake-sm';
    const shaking = ['shake', 'shake-sm', 'shake-md', 'shake-heavy'].some(c => this.battleShell.classList.contains(c));
    this.battleShell.classList.remove('shake', 'shake-sm', 'shake-md', 'shake-heavy');
    // Laying the page out here is dear; only a shake already running needs it, to start over
    if (shaking) void this.battleShell.offsetWidth;
    this.battleShell.classList.add(cls);
    if (this.shakeTimer !== null) window.clearTimeout(this.shakeTimer);
    this.shakeTimer = window.setTimeout(() => {
      this.shakeTimer = null;
      if (!this.destroyed) this.battleShell.classList.remove('shake', 'shake-sm', 'shake-md', 'shake-heavy');
    }, 420);
    sfx.buzz(tier === 'heavy' ? [25, 20, 35] : tier === 'md' ? 18 : 10);
  }

  private playBodyAnim(side: 0 | 1, slot: number, cls: string) {
    const cell = this.getCellEl(side, slot);
    const fig = cell?.querySelector('.sd-body');
    if (!fig) return;
    const moves = ['anim-summon', 'anim-sac-summon', 'anim-lunge-tl', 'anim-lunge-br', 'anim-lunge-up', 'anim-lunge-down', 'anim-hit', 'anim-warp', 'anim-hop-land', 'anim-cast'];
    const moving = moves.some(c => fig.classList.contains(c));
    fig.classList.remove(...moves);
    if (moving) void (fig as HTMLElement).offsetWidth;
    fig.classList.add(cls);
    if (cls === 'anim-hit') {
      if (side === 1 && this.guardian && slot === this.state.p[1].masterSlot) this.guardian.hurt();
      this.getCellEl(side, slot)?.querySelector('.ghost')?.remove();
      fig.classList.add('struck');
      setTimeout(() => fig.classList.remove('struck'), 700);
    }
  }

  private setPose(side: 0 | 1, slot: number, pose: UnitPose) {
    const fu = this.getCellEl(side, slot)?.querySelector<HTMLElement>('.field-unit');
    if (!fu) return;
    if (pose === 'atk-down' || pose === 'atk-down-s') {
      if (!fu.dataset.baseBg) fu.dataset.baseBg = fu.style.backgroundImage;
      fu.style.backgroundImage =
        pose === 'atk-down-s' ? "url('./assets/units/dragon_atk_down_s.png')" : "url('./assets/units/dragon_atk_down.png')";
      fu.dataset.pose = pose;
      return;
    }
    if (pose === 'call') {
      const base = fu.dataset.baseBg || fu.style.backgroundImage;
      const m = base.match(/\/(dragon|leviathan|treant|seraph|demon)(?:_[123])?_moves\.png/);
      if (m) {
        if (!fu.dataset.baseBg) fu.dataset.baseBg = fu.style.backgroundImage;
        fu.style.backgroundImage = `url('./assets/units/${m[1]}_call.png')`;
        fu.dataset.pose = 'call';
        return;
      }
      fu.dataset.pose = 'wind';
      return;
    }
    if (pose === 'win') {
      const heroId = this.state.p[side].masterId;
      const winPic = side === 0 ? heroWinSheet(heroId) : null;
      if (!fu.dataset.baseBg) fu.dataset.baseBg = fu.style.backgroundImage;
      fu.style.backgroundImage = `url('${winPic?.url ?? `./assets/gear/${heroId}_win.png`}')`;
      fu.classList.add('moves', 'moves-160');
      fu.dataset.pose = 'win';
      // The body hops up while the weapon rises (battle.css winHop / winBob)
      fu.closest('.sd-unit')?.classList.add('is-winning');
      return;
    }
    if (fu.dataset.baseBg) {
      fu.style.backgroundImage = fu.dataset.baseBg;
      delete fu.dataset.baseBg;
    }
    // Figures with a motion sheet step back into their stance instead of snapping to it
    fu.dataset.pose = pose === 'idle' && fu.classList.contains('moves') ? 'back' : pose;
  }

  /** Extra time for a raised weapon to be seen, when there are drawn frames for it */
  private windTime(side: 0 | 1, slot: number): number {
    return this.getCellEl(side, slot)?.querySelector('.field-unit.moves') ? 60 : 0;
  }

  /** A few frozen frames on contact: the cheapest way to make a hit feel heavy. */
  /** A white flash and a short freeze on rival figures about to fall */
  private async killFlash(list: { side: 0 | 1; slot: number }[]) {
    if (!list.length) return;
    for (const d of list) {
      const fu = this.getCellEl(d.side, d.slot)?.querySelector<HTMLElement>('.field-unit');
      // A filter-only flash: a CSS animation here would replace the fall frames and stand the figure back up
      if (fu && typeof fu.animate === 'function') {
        // A giant covers a quarter of the screen: a softer, shorter flash so it never reads as a glare
        const giant = fu.classList.contains('boss') || !!fu.closest('.sd-unit.is-boss');
        fu.animate(
          [{ filter: giant ? 'brightness(1.8)' : 'brightness(3) saturate(0)' }, { filter: 'brightness(1)' }],
          { duration: giant ? 160 : 320, easing: 'ease-out' },
        );
      }
    }
    await this.hitStop(this.fastMode ? 50 : 80);
  }

  private async hitStop(ms: number, full = false) {
    this.battleShell.classList.add('hit-stop');
    await (full ? this.beat(ms) : this.motionDelay(ms));
    this.battleShell.classList.remove('hit-stop');
  }

  /** Spawns 2-3 translucent pixel afterimage ghosts along a fast melee charge/flank/swift dash. */
  private spawnDashAfterimages(atkCell: HTMLElement, bodyEl: HTMLElement, dx: number, dy: number, el: ElementType, bodyScale = 1) {
    const fu = bodyEl.querySelector<HTMLElement>('.field-unit');
    if (!fu) return;
    const fractions = [0.22, 0.48, 0.74];
    fractions.forEach((f, idx) => {
      const ghostBody = document.createElement('div');
      ghostBody.className = `sd-body dash-afterimage el-${el}`;
      const cloneFu = fu.cloneNode(true) as HTMLElement;
      cloneFu.dataset.pose = 'strike';
      ghostBody.appendChild(cloneFu);
      if (bodyScale !== 1) ghostBody.style.scale = String(bodyScale);
      ghostBody.style.transform = `translate(${(dx * f).toFixed(1)}px, ${(dy * f).toFixed(1)}px)`;
      ghostBody.style.animationDelay = `${idx * (this.pace(14, 24))}ms`;
      atkCell.appendChild(ghostBody);
      window.setTimeout(() => ghostBody.remove(), 310);
    });
  }

  private pushLog(line: string) {
    this.battleLog.unshift(`[${getRoundNo(this.state.turnNo)}턴] ${line}`);
    if (this.battleLog.length > 16) this.battleLog.pop();
  }

  /** Rising purple poison bubbles (poison_bubble.png, 3 frames) when poison lands or triggers. */
  private spawnPoisonBubbles(pos: { x: number; y: number }) {
    if (!this.battleShell) return;
    for (let k = 0; k < 2; k++) {
      const ox = k === 0 ? -7 : 8;
      playFx(this.battleShell, 'poison_bubble', {
        from: pos,
        dur: this.pace(320, 560),
        delay: k * (this.pace(55, 95)),
        steps: 3,
        keys: [
          { x: ox, y: 2, sx: 1.15, sy: 1.15, alpha: 0.95 },
          { x: ox + (k === 0 ? -2 : 2), y: -16, sx: 1.3, sy: 1.3, alpha: 1, at: 0.65 },
          { x: ox, y: -25, sx: 1.35, sy: 1.35, alpha: 0 },
        ],
      });
    }
  }

  /** 성광의 거울 (l_trap_mirror): mirror shield flashes & cracks before reflecting a holyBeam back at the attacker. */
  private async playMirrorReflectIfTriggered(
    events: GameEvent[],
    atkSide: 0 | 1,
    atkSlot: number,
    defSide: 0 | 1,
    defSlot: number,
    fromPos: { x: number; y: number },
    toPos: { x: number; y: number }
  ): Promise<boolean> {
    const mirrored = events.some(e => e.kind === 'triggerTrap' && e.side === defSide && baseId(e.cardId) === 'l_trap_mirror');
    if (!mirrored) return false;
    if (this.battleShell) {
      playFx(this.battleShell, 'mirror_plate', {
        from: toPos,
        dur: this.pace(320, 540),
        steps: 5,
        keys: [
          { y: 6, sx: 1.15, sy: 1.15, alpha: 1 },
          { y: 6, sx: 1.25, sy: 1.25, alpha: 1, at: 0.45 },
          { y: 6, sx: 1.32, sy: 1.32, alpha: 0 },
        ],
      });
    }
    sfx.play('shield');
    this.showFloat(defSide, defSlot, '성광 반사!', 'info block');
    await this.vfx.spawnDetailedProjectile(toPos.x, toPos.y, fromPos.x, fromPos.y, 'holyBeam', 'light', this.fastMode);
    this.playBodyAnim(atkSide, atkSlot, 'anim-hit');
    this.landHits(events, atkSide, atkSlot);
    return true;
  }

  private async playPreActionChoreography(action: Action, before: GameState, events: GameEvent[]) {
    this.hopPlayedThisAction = false;
    const side = before.cur;
    const opp: 0 | 1 = side === 0 ? 1 : 0;
    const P = before.p[side];
    const OP = before.p[opp];
    this.vfx.syncSize(this.battleShell);

    // The Stag King fights for himself: slam, then soul fire on the target.
    if (this.guardian && side === 1 && (action.type === 'playSpell' || action.type === 'masterSkill' || (action.type === 'attack' && action.from === P.masterSlot))) {
      // A plain attack keeps only the end of his wind-up so the blow comes within a second; spells keep more of it
      const wait = this.guardian.attack(action.type === 'attack' ? 760 : 460);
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
      // The line names who strikes now, before the blow, not the one before
      this.sayNow(`${isMaster ? P.name : getCard(attacker!.cardId).name}의 공격!`);
      // A trap sprung by this attack turns face up first, so the reason is seen before the blow it changes
      await this.revealTrapFirst(events, opp);
      if (events.some(e => e.kind === 'triggerTrap' && e.side === opp && baseId(e.cardId) === 'f_trap_mine')) {
        this.spawnMineBurst(fromPos);
        this.playBodyAnim(side, action.from, 'anim-hit');
      }

      if (this.guardian && side === 1 && this.kingTurn !== before.turnNo) {
        // Looks only: he lowers his antlers and soul fire passes to the one about to strike
        this.kingTurn = before.turnNo;
        const king = this.isoPos(1, before.p[1].masterSlot);
        // A plain attack: a shorter wind-up than his big moves, which keep the full swing
        const ready = this.guardian.attack(760);
        await this.delay(ready);
        sfx.play('spell');
        for (let i = 0; i < 4; i++) {
          playFx(this.battleShell, 'soul_puff', {
            from: king, to: fromPos, centred: true, dur: this.pace(180, 340), delay: i * 50,
            keys: [{ go: 0, x: -36, y: -34, sx: 0.5, sy: 0.5 }, { go: 0.5, x: -30 + i * 8, y: -44, at: 0.5 }, { go: 1, y: -16, sx: 0.7, sy: 0.7 }],
          });
        }
        await this.delay(380);
        playFactionHit(this.vfx, 'undead', fromPos, true, 1, this.fastMode);
        await this.delay(160);
      }

      if (bossScene(atkMotif)) {
        // On a phone the drawn breath frames never quite point at the target: the dragon keeps its wind-up pose there and
        // the coded breath from its mouth does the work (pose for the attack, effect from the mouth)
        const isDragonDownRange = atkMotif === 'dragon' && side === 1 && toPos.y - fromPos.y > 8 && this.layoutMode !== 'portrait';
        const dragonPose: UnitPose = isDragonDownRange
          ? Math.abs(toPos.x - fromPos.x) <= 15
            ? 'atk-down-s'
            : toPos.x < fromPos.x - 15
              ? 'atk-down'
              : 'wind'
          : 'wind';
        const dragonDown = dragonPose === 'atk-down' || dragonPose === 'atk-down-s';
        this.setPose(side, action.from, dragonPose);
        sfx.play('spell');
        // A dragon on a phone has no strike frame to show, so it goes straight to the breath and keeps the blow under 1s
        const phoneDragon = atkMotif === 'dragon' && this.layoutMode === 'portrait';
        await this.delay(phoneDragon ? 70 : 90);
        // The pose only shows the attack; the fire itself flies from the mouth to the target in code. A drawn breath that
        // points away from the target (the dragon's side-on strike frame on a phone) is not shown: the wind-up pose stays
        if (!dragonDown && !phoneDragon) this.setPose(side, action.from, 'strike');
        this.triggerShake('md');
        if (phoneDragon) {
          // The breath pushes the body back a whole 2px for a moment (it has no strike frame to show the effort)
          const recoil = toPos.x >= fromPos.x ? -2 : 2;
          this.getCellEl(side, action.from)?.querySelector<HTMLElement>('.sd-body')?.animate?.(
            [{ transform: `translate(${recoil}px, 1px)` }, { transform: 'translate(0, 0)' }],
            { duration: this.pace(70, 120), easing: 'steps(2)' }
          );
        }
        await playBossAttack(this.vfx, atkMotif as BossKind, fromPos, toPos, this.fastMode);
        if (!(await this.playMirrorReflectIfTriggered(events, side, action.from, opp, action.to, fromPos, toPos))) {
          this.playBodyAnim(opp, action.to, 'anim-hit');
          this.landHits(events, opp, action.to);
        }
        sfx.play('superHit');
        this.triggerShake('heavy');
        await this.hitStop(80);
        await this.delay(phoneDragon ? 60 : 135);
        this.setPose(side, action.from, 'idle');
        return;
      }

      const isArtillery = attacker !== null && isArtilleryShot(P, action.from, attacker);
      if (isArtillery) {
        const mountSlot = action.from - 3;
        const mountPos = this.isoPos(side, mountSlot);
        const dir = toPos.x >= fromPos.x ? 1 : -1;
        const atkCell = this.getCellEl(side, action.from);
        const bodyEl = atkCell?.querySelector('.sd-body') as HTMLElement | null;

        // Brief golden spotter ring on the front-row mount ally (포다리)
        const artScale = getEffectiveBodyScale(bodyEl);
        this.vfx.spawnCastCircle(mountPos.x, mountPos.y, 'light');
        this.playBodyAnim(side, mountSlot, 'anim-cast');
        this.setPose(side, action.from, 'wind');
        if (bodyEl) {
          bodyEl.classList.add('striking');
          bodyEl.style.transition = `transform ${this.pace(55, 105)}ms ease-out`;
          bodyEl.style.transform = `translate(${((-dir * 3) / artScale).toFixed(1)}px, ${(1 / artScale).toFixed(1)}px) scale(1.04, 0.95)`;
        }
        await this.delay(70 + this.windTime(side, action.from));

        // Cannon recoil + directional muzzle blast + high parabolic mortar shell over mount
        this.setPose(side, action.from, 'strike');
        sfx.play('spell');
        if (bodyEl) {
          bodyEl.style.transition = `transform ${this.pace(45, 80)}ms cubic-bezier(0.16, 1, 0.3, 1)`;
          bodyEl.style.transform = `translate(${((-dir * 6) / artScale).toFixed(1)}px, ${(2 / artScale).toFixed(1)}px) scale(1.06, 0.92)`;
        }
        this.vfx.spawnMuzzleBlast(fromPos.x, fromPos.y, dir, atkEl, toPos);
        this.triggerShake('sm');
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'artilleryShell', atkEl, this.fastMode);

        if (!(await this.playMirrorReflectIfTriggered(events, side, action.from, opp, action.to, fromPos, toPos))) {
          playFactionHit(this.vfx, faction, toPos, true, dir, this.fastMode);
          sfx.play(hitSoundFor(atkEl));
          this.playBodyAnim(opp, action.to, 'anim-hit');
          const shell = events.filter(e => e.kind === 'dmg' && e.side === opp && e.slot === action.to).reduce((m, e) => m + (e as { amount: number }).amount, 0);
          this.blowWeight = (attacker?.tier ?? 1) >= 3 ? true : shell >= 4;
          this.landHits(events, opp, action.to);
          this.blowWeight = null;
        }
        this.triggerShake('md');
        await this.hitStop(66);
        if (bodyEl) {
          bodyEl.style.transition = `transform ${this.pace(60, 120)}ms ease-out`;
          bodyEl.style.transform = '';
        }
        await this.delay(50);
        bodyEl?.classList.remove('striking');
        this.setPose(side, action.from, 'idle');
        return;
      }

      if (isRanged) {
        // A bow draws back (below); only casters get the circle on the floor, so it never upstages the arrow
        const bowman = atkMotif.startsWith('archer') || (attacker !== null && baseId(attacker.cardId) === 'g_archer');
        if (!bowman) this.vfx.spawnCastCircle(fromPos.x, fromPos.y, atkEl);
        this.setPose(side, action.from, 'wind');
        const atkBody = this.getCellEl(side, action.from)?.querySelector<HTMLElement>('.sd-body') ?? null;
        const rScale = getEffectiveBodyScale(atkBody);
        const rDir = toPos.x >= fromPos.x ? 1 : -1;
        if (atkBody) {
          atkBody.style.transition = `transform ${this.pace(55, 100)}ms ease-out`;
          atkBody.style.transform = `translate(${((-rDir * 3) / rScale).toFixed(1)}px, ${(1 / rScale).toFixed(1)}px) scale(1.04, 0.95)`;
        }
        sfx.play('spell');
        await this.delay(90 + this.windTime(side, action.from));
        this.setPose(side, action.from, 'strike');
        if (atkBody) {
          atkBody.style.transition = `transform ${this.pace(45, 85)}ms cubic-bezier(0.16, 1, 0.3, 1)`;
          atkBody.style.transform = `translate(${((-rDir * 7) / rScale).toFixed(1)}px, ${(1 / rScale).toFixed(1)}px) scale(0.97, 1.03)`;
        }
        const cardBase = attacker ? baseId(attacker.cardId) : '';
        const projStyle: ProjectileStyle =
          cardBase === 'g_archer'
            ? 'poisonArrow'
            : cardBase === 'g_shroom' || (atkEl === 'forest' && attacker !== null && hasSkill(attacker, 'poison'))
              ? 'poisonSpore'
              : atkEl === 'light'
               ? 'holySpear'
               : atkEl === 'dark'
                 ? 'shadowBolt'
                 : ['archer', 'archer_fire', 'archer_light', 'archer_neutral'].includes(atkMotif)
                   ? 'arrow'
                   : atkEl === 'fire'
                     ? 'fireball'
                     : atkEl === 'water'
                       ? 'iceSpear'
                       : 'magicOrb';
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, projStyle, atkEl, this.fastMode);
        if (!(await this.playMirrorReflectIfTriggered(events, side, action.from, opp, action.to, fromPos, toPos))) {
          if (projStyle === 'poisonSpore' || projStyle === 'poisonArrow') this.spawnPoisonBubbles(toPos);
          playFactionHit(this.vfx, faction, toPos, false, rDir, this.fastMode);
          sfx.play(hitSoundFor(atkEl));
          this.playBodyAnim(opp, action.to, 'anim-hit');
          // Shots follow the melee rule: Lv.3 heavy, otherwise speed lines only from 4 damage (a small "-2!" stays small)
          const shot = events.filter(e => e.kind === 'dmg' && e.side === opp && e.slot === action.to).reduce((m, e) => m + (e as { amount: number }).amount, 0);
          this.blowWeight = (attacker?.tier ?? 1) >= 3 ? true : shot >= 4;
          this.landHits(events, opp, action.to);
          this.blowWeight = null;
        }
        await this.hitStop(55);
        if (atkBody) {
          atkBody.style.transition = `transform ${this.pace(55, 110)}ms ease-out`;
          atkBody.style.transform = '';
        }
        this.setPose(side, action.from, 'idle');
        return;
      }

      const atkCell = this.getCellEl(side, action.from);
      const defCell = this.getCellEl(opp, action.to);
      const bodyEl = atkCell?.querySelector('.sd-body') as HTMLElement | null;

      if (bodyEl && atkCell && defCell) {
        const r1 = atkCell.getBoundingClientRect();
        const r2 = defCell.getBoundingClientRect();
        // Divide screen-space delta by CSS individual `scale` so high-tier/rival units hit the exact impact point
        const bodyScale = getEffectiveBodyScale(bodyEl);
        // Stops just short of the target, so attacker and victim stay apart on contact (shorter still on a mostly
        // vertical dash, where the two figures would stack on a phone)
        const reach = Math.abs(r2.top - r1.top) > Math.abs(r2.left - r1.left) ? 0.62 : 0.76;
        const dx = ((r2.left - r1.left) * reach) / (this.zoom * bodyScale);
        const dy = ((r2.top - r1.top) * reach) / (this.zoom * bodyScale);
        // Bigger fighters and heroes crouch deeper and leave afterimages: their blows read heavier
        const big = isMaster || (attacker?.tier ?? 1) >= 2;
        // A small figure's crouch is deep enough to read on a phone, and short
        const crouchDip = (big ? 3.5 : 3) / bodyScale;
        const hasDashTrail =
          isMaster ||
          (attacker !== null &&
            (hasSkill(attacker, 'charge') || hasSkill(attacker, 'flank') || hasSkill(attacker, 'swift') || (attacker.tier ?? 1) >= 2));

        // 1. Anticipation crouch
        bodyEl.classList.add('striking');
        this.setPose(side, action.from, 'wind');
        bodyEl.style.transition = `transform ${this.pace(55, 105)}ms cubic-bezier(0.32, 0, 0.67, 0)`;
        bodyEl.style.transform = `translate(${(-dx * (big ? 0.15 : 0.16)).toFixed(1)}px, ${(-dy * (big ? 0.15 : 0.16) + crouchDip).toFixed(1)}px) ${big ? 'scale(1.09, 0.9)' : 'scale(1.06, 0.93)'}`;
        await this.motionDelay((big ? 120 : 80) + this.windTime(side, action.from));

        // 2. Accelerated strike lunge + translucent pixel afterimages
        this.vfx.spawnDashDust(fromPos.x, fromPos.y, toPos.x, toPos.y, atkEl);
        if (hasDashTrail) this.spawnDashAfterimages(atkCell, bodyEl, dx, dy, atkEl, bodyScale);
        sfx.play('move');
        const lungeMs = isMaster ? 120 : big ? 115 : 90;
        // The wait matches the dash exactly, so the number never comes up before the attacker arrives
        bodyEl.style.transition = `transform ${this.fastMode ? Math.round(lungeMs * 0.34) : Math.round(lungeMs * NORMAL_PACE)}ms cubic-bezier(0.16, 1, 0.3, 1)`;
        bodyEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.03, 0.97)`;
        await this.motionDelay(lungeMs);

        // 3. Contact slash, impact bursts & hit-stop
        this.setPose(side, action.from, 'strike');
        const dealt = events.filter(e => e.kind === 'dmg' && e.side === opp && e.slot === action.to).reduce((m, e) => m + (e as { amount: number }).amount, 0);
        const heavy = (isMaster && dealt >= 3) || (attacker?.tier ?? 1) >= 2 || Boolean(attacker && hasSkill(attacker, 'charge') && attacker.movedThisTurn);
        // A blow stopped by a shield shows the shield breaking, not a slash going through
        // A trap that cancels the blow (no damage reaches the target) reads as a block too
        const blocked =
          events.some(e => e.kind === 'shieldBlock' && e.side === opp && e.slot === action.to) ||
          (events.some(e => e.kind === 'triggerTrap' && e.side === opp) && !events.some(e => e.kind === 'dmg' && e.side === opp && e.slot === action.to));
        const mirrored = await this.playMirrorReflectIfTriggered(events, side, action.from, opp, action.to, fromPos, toPos);
        if (!mirrored && blocked && !events.some(e => e.kind === 'shieldBlock' && e.side === opp && e.slot === action.to)) {
          this.vfx.spawnShieldShatter(toPos.x, toPos.y);
          this.showFloat(opp, action.to, '막힘!', 'info block');
        }
        if (!blocked) this.vfx.spawnWeaponSwing(toPos.x, toPos.y, weaponStyleForMotif(atkMotif), atkEl, heavy, dx < 0 ? -1 : 1);
        if (!mirrored) {
          // A blocked or light blow picks its softer recoil before the recoil starts, so its first frame is never a white silhouette
          const struckBody = this.getCellEl(opp, action.to)?.querySelector('.sd-body');
          const preCls = blocked ? 'blocked-hit' : dealt > 0 && dealt < 3 ? 'soft-hit' : '';
          if (struckBody && preCls) {
            struckBody.classList.add(preCls);
            window.setTimeout(() => struckBody.classList.remove(preCls), 420);
          }
          this.playBodyAnim(opp, action.to, 'anim-hit');
          // Lv.3 lands heavy blows (speed lines) whatever the damage; Lv.2 only from 4 damage, so the common blow is not
          // dressed like the great ones; Lv.1 stays light; a hero by its damage
          // Right after a sprung trap the blow lands without speed lines: the trap's burst already filled the screen
          const trapSprung = events.some(e => e.kind === 'triggerTrap');
          this.blowWeight = trapSprung ? false : isMaster ? null : (attacker?.tier ?? 1) >= 3 ? true : big ? dealt >= 4 : false;
          this.landHits(events, opp, action.to);
          this.blowWeight = null;
          // The answer blow follows a beat later on the attacker's own tile, as it springs home, so its number never sits
          // on top of the number it just dealt
          window.setTimeout(() => {
            if (this.destroyed) return;
            // The answer blow always lands light (no speed lines, small shake), so it never outshouts the blow itself
            this.floatScale = 0.75;
            this.blowWeight = false;
            this.landHits(events, side, action.from);
            this.blowWeight = null;
            this.floatScale = 1;
          }, this.pace(70, 140));
        }
        if (!blocked) playFactionHit(this.vfx, faction, toPos, heavy, dx < 0 ? -1 : 1, this.fastMode);
        sfx.play(hitSoundFor(atkEl));
        if (faction === 'fallen') void this.vfx.spawnDetailedProjectile(toPos.x, toPos.y, fromPos.x, fromPos.y, 'drainOrb', 'dark', this.fastMode);
        if (faction === 'abyss') this.getCellEl(opp, action.to)?.querySelector('.sd-body')?.classList.add('washed');
        this.triggerShake(heavy ? 'heavy' : 'md');
        // A killing blow freezes a little less: the fall that follows carries the weight
        const killing = events.some(e => e.kind === 'death' && e.side === opp);
        // A blow on a hero freezes a little less and springs home a little sooner, so it ends within 0.9s
        const onHero = action.to === OP.masterSlot;
        await this.hitStop(heavy ? (killing || onHero ? 60 : 90) : 45);
        if (!onHero) await this.delay(30);

        // 4. Agile arcing spring-vault return with mid-air lift
        this.setPose(side, action.from, 'idle');
        const retMs = onHero ? this.pace(55, 100) : this.pace(60, 120);
        const liftY = Math.max(10, Math.round(11 * (this.px / 2))) / bodyScale;
        bodyEl.style.transition = 'none';
        bodyEl.style.transform = '';
        if (typeof bodyEl.animate === 'function') {
          const anim = bodyEl.animate(
            [
              { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.96, 1.04)` },
              { transform: `translate(${(dx * 0.46).toFixed(1)}px, ${(dy * 0.46 - liftY).toFixed(1)}px) scale(0.98, 1.03)`, offset: 0.46 },
              { transform: `translate(0px, ${crouchDip.toFixed(1)}px) scale(1.04, 0.95)`, offset: 0.88 },
              { transform: 'translate(0px, 0px) scale(1, 1)' },
            ],
            { duration: retMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
          await anim.finished.catch(() => {});
        } else {
          await this.delay(retMs);
        }
        bodyEl.style.transition = '';
        bodyEl.classList.remove('striking');
      }
      return;
    }

    if (action.type === 'playSpell') {
      const id = P.hand[action.handIdx];
      if (!id) return;
      const def = getCard(id);
      const fromPos = this.isoPos(side, P.masterSlot);
      // Name the spell before it lands, so the banner never covers the damage numbers
      if (events.some(e => e.kind === 'castSpell' && !e.countered)) this.showCutin(def.name, 'normal', 520, action.target?.side ?? opp);
      await this.playCardCastRitual(side, action.handIdx, id, fromPos, 'spell');
      this.vfx.spawnCastCircle(fromPos.x, fromPos.y, def.el);
      // The card has just shown the spell: the caster's raised pose is held shorter (spell hit within 1s)
      await this.masterCast(side, P.masterSlot, true);
      if (events.some(e => e.kind === 'castSpell' && e.countered)) {
        // The countering trap shows first, then the spell flies a third of the way and shatters in the air
        await this.revealTrapFirst(events, opp);
        const aim = action.target ? this.isoPos(action.target.side, action.target.slot) : this.isoPos(opp, OP.masterSlot);
        // It breaks over the open floor before the caster's own front row, never over a rival figure
        // The gap between the two front rows is found from the board itself (a fixed share of the way sat over a figure
        // on a phone): the shot stops where its path crosses that gap
        const [myFront, foeFront] = [this.isoPos(0, 1), this.isoPos(1, 1)];
        const alongY = Math.abs(aim.y - fromPos.y) >= Math.abs(aim.x - fromPos.x);
        const gap = alongY ? (myFront.y + foeFront.y) / 2 : (myFront.x + foeFront.x) / 2;
        const start = alongY ? fromPos.y : fromPos.x;
        const span = (alongY ? aim.y : aim.x) - start;
        const f = Math.abs(span) > 1 ? Math.max(0.3, Math.min(0.85, (gap - start) / span)) : 0.62;
        const mid = { x: fromPos.x + (aim.x - fromPos.x) * f, y: fromPos.y + (aim.y - fromPos.y) * f };
        // Nothing bursts where it stops (no fire pillar on the figure behind): only the shield breaks
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, mid.x, mid.y, projectileStyleForSpell(id, def.el), def.el, this.fastMode, undefined, true);
        this.vfx.spawnShieldShatter(mid.x, mid.y);
        sfx.play('trap');
        this.triggerShake('sm');
        await this.hitStop(70);
        await this.delay(160);
        return;
      }

      const fx = def.spellFx;
      if (!fx) return;
      const foes = () => this.landHits(events, opp);
      if (
        fx.kind === 'healAll' ||
        fx.kind === 'buff' ||
        fx.kind === 'draw' ||
        fx.kind === 'reviveFromGrave' ||
        fx.kind === 'chargeAdvance' ||
        fx.kind === 'bloomGrowHeal' ||
        fx.kind === 'formationCleanse' ||
        fx.kind === 'knightOathCol'
      ) {
        if (action.target) {
          const tp = this.isoPos(action.target.side, action.target.slot);
          this.vfx.spawnHeal(tp.x, tp.y);
          // The blessed figure itself answers (a lift with its cast frames), so the boon is seen on the body, not only in words
          this.playBodyAnim(action.target.side, action.target.slot, 'anim-cast');
          await this.delay(220);
        } else {
          this.vfx.spawnHeal(fromPos.x, fromPos.y);
          await this.delay(130);
        }
        return;
      }

      if (fx.kind === 'sacDrawRequiem') {
        if (action.target) {
          const tp = this.isoPos(action.target.side, action.target.slot);
          await this.vfx.spawnDetailedProjectile(tp.x, tp.y, fromPos.x, fromPos.y, 'drainOrb', 'dark', this.fastMode);
        }
        foes();
        return;
      }

      const style = projectileStyleForSpell(id, def.el);
      if (fx.kind === 'rowDmg' || fx.kind === 'rowDmgBurnChoice') {
        const rowBase = action.target && action.target.slot >= 3 ? 3 : 0;
        const targets = [rowBase, rowBase + 1, rowBase + 2].map(s => this.isoPos(opp, s));
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, targets[1].x, targets[1].y, 'meteorRain', def.el, this.fastMode, targets);
        foes();
      } else if (fx.kind === 'allEnemyDmg' || fx.kind === 'blizzardPushFreeze' || fx.kind === 'natureWrath') {
        const targets = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s]).map(s => this.isoPos(opp, s));
        if (def.el === 'neutral') {
          // A colourless wave rolls out over the rival's whole side instead of raining squares
          const mid = this.isoPos(opp, 1);
          const back = this.isoPos(opp, 4);
          this.vfx.spawnShockwave((mid.x + back.x) / 2, (mid.y + back.y) / 2, def.el);
          // A whole-side spell shakes harder than a row spell, so it never looks the smaller of the two
          this.triggerShake('heavy');
          await this.delay(320);
        } else {
          await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, 50, 40, 'meteorRain', def.el, this.fastMode, targets.length ? targets : [this.isoPos(opp, 1)]);
        }
        foes();
      } else if ((fx.kind === 'colDmg' || fx.kind === 'quakeColRoot' || fx.kind === 'judgementShieldLaser') && action.target) {
        const col = action.target.slot % 3;
        const targets = [col, col + 3].map(s => this.isoPos(opp, s));
        const colStyle = fx.kind === 'judgementShieldLaser' ? 'holyBeam' : 'quakeCol';
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, targets[0].x, targets[0].y, colStyle, def.el, this.fastMode, targets);
        foes();
      } else if (action.target) {
        const toPos = this.isoPos(action.target.side, action.target.slot);
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, style, def.el, this.fastMode);
        const struck = !!OP.board[action.target.slot] || action.target.slot === OP.masterSlot;
        if (struck) {
          this.playBodyAnim(action.target.side, action.target.slot, 'anim-hit');
        }
        this.landHits(events, action.target.side, action.target.slot);
        foes();
        // A short freeze and a small shake on impact, so a single spell lands with some weight
        if (struck && action.target.side === opp) {
          this.triggerShake('sm');
          await this.hitStop(60);
        }
        if (fx.kind === 'stealLife' || fx.kind === 'bloodDrain' || fx.kind === 'abyssContract') {
          void this.vfx.spawnDetailedProjectile(toPos.x, toPos.y, fromPos.x, fromPos.y, 'drainOrb', 'dark', this.fastMode);
        }
      }
      return;
    }

    if (action.type === 'masterSkill') {
      const m = MASTERS[P.masterId];
      const style = P.masterStyle ?? 'A';
      const fromPos = this.isoPos(side, P.masterSlot);
      // The skill is named as it starts, away from the side it hits, not after the damage
      const skillName = side === 1 && this.guardian ? '영혼 촛불' : style === 'B' ? m.styleBName : m.skillName;
      this.sayNow(`${skillName} 발동!`);
      this.showCutin(skillName, 'sac', 650, action.target?.side ?? opp);
      this.vfx.spawnCastCircle(fromPos.x, fromPos.y, m.el);
      await this.masterCast(side, P.masterSlot);
      if (action.target) {
        const toPos = this.isoPos(action.target.side, action.target.slot);
        if (P.masterId === 'kain') {
          const flipSlash = toPos.x < fromPos.x;
          if (style !== 'B') {
            sfx.play('hitFire');
            playFx(this.battleShell, 'flame_slash', {
              from: fromPos,
              to: toPos,
              centred: true,
              flip: flipSlash,
              dur: this.pace(240, 420),
              steps: 6,
              keys: [
                { go: 0.32, y: -16, sx: 0.85, sy: 0.85, alpha: 0.95 },
                { go: 0.92, y: -18, sx: 1.25, sy: 1.25, alpha: 1, at: 0.45 },
                { go: 1.04, y: -18, sx: 1.38, sy: 1.38, alpha: 1, at: 0.78 },
                { go: 1.08, y: -20, sx: 1.46, sy: 1.46, alpha: 0 },
              ],
            });
            await this.delay(190);
          } else {
            await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'fireball', 'fire', this.fastMode);
          }
          playFactionHit(this.vfx, 'inferno', toPos, style === 'B', flipSlash ? -1 : 1, this.fastMode);
          this.playBodyAnim(action.target.side, action.target.slot, 'anim-hit');
          this.landHits(events, action.target.side, action.target.slot);
        } else if (P.masterId === 'sera') {
          if (style === 'B') {
            const donorSlot = [0, 1, 2, 3, 4, 5].find(s => P.board[s]?.shield === true);
            if (donorSlot !== undefined) {
              const donorPos = this.isoPos(side, donorSlot);
              this.getCellEl(side, donorSlot)?.querySelector('.shield-dome')?.classList.add('shatter');
              this.vfx.spawnWardCrest(donorPos.x, donorPos.y, 'light');
              sfx.play('shield');
            }
            const col = action.target.slot % 3;
            const hitSlot = isOccupied(OP, col) ? col : isOccupied(OP, col + 3) ? col + 3 : OP.masterSlot;
            const hitPos = this.isoPos(opp, hitSlot);
            this.vfx.spawnWardCrest(fromPos.x, fromPos.y, 'light');
            await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, hitPos.x, hitPos.y, 'holyBeam', 'light', this.fastMode);
            this.playBodyAnim(opp, hitSlot, 'anim-hit');
            this.landHits(events, opp, hitSlot);
          } else {
            await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'holyBeam', 'light', this.fastMode);
            this.vfx.spawnHeal(toPos.x, toPos.y);
            this.vfx.spawnWardCrest(toPos.x, toPos.y, 'light');
          }
        } else if (P.masterId === 'nox') {
          if (style === 'B') {
            this.landHits(events, side, P.masterSlot);
            await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'shadowBolt', 'dark', this.fastMode);
            this.playBodyAnim(action.target.side, action.target.slot, 'anim-hit');
            this.landHits(events, action.target.side, action.target.slot);
            await this.vfx.spawnDetailedProjectile(toPos.x, toPos.y, fromPos.x, fromPos.y, 'drainOrb', 'dark', this.fastMode);
          } else {
            await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'shadowBolt', 'dark', this.fastMode);
            this.vfx.spawnCastCircle(toPos.x, toPos.y, 'dark');
          }
        } else if (P.masterId === 'roan') {
          if (style === 'B') {
            this.vfx.spawnMuzzleBlast(fromPos.x, fromPos.y, toPos.x >= fromPos.x ? 1 : -1, 'neutral');
            await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'arrow', 'neutral', this.fastMode);
            this.playBodyAnim(action.target.side, action.target.slot, 'anim-hit');
            this.landHits(events, action.target.side, action.target.slot);
          } else {
            // A rallying order: Roan's silver-navy war banner rises behind him while the ally rallies
            if (this.battleShell) {
              playFx(this.battleShell, 'roan_banner', {
                from: fromPos,
                dur: this.pace(380, 620),
                steps: 3,
                // Its own size only: it rises a few pixels in steps instead of swelling by a fraction
                keys: [
                  { y: 0, alpha: 0.96 },
                  { y: -6, alpha: 1, at: 0.3 },
                  { y: -6, alpha: 0.95, at: 0.85 },
                  { y: -6, alpha: 0 },
                ],
              });
            }
            this.vfx.spawnCastCircle(toPos.x, toPos.y, 'light');
            this.vfx.spawnWardCrest(toPos.x, toPos.y, 'neutral');
            this.vfx.spawnHeal(toPos.x, toPos.y);
            this.playBodyAnim(action.target.side, action.target.slot, 'anim-cast');
            this.showTacticalCallout(action.target.side, action.target.slot, '재정비!', 'tactical');
            await this.delay(220);
          }
        } else if (P.masterId === 'erin') {
          if (style === 'B') {
            await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'poisonSpore', 'forest', this.fastMode);
            this.vfx.spawnRootSnare(toPos.x, toPos.y);
            if (OP.board[action.target.slot]) {
              this.playBodyAnim(action.target.side, action.target.slot, 'anim-hit');
              this.landHits(events, action.target.side, action.target.slot);
            }
          } else {
            this.vfx.spawnCastCircle(toPos.x, toPos.y, 'forest');
            this.vfx.spawnHeal(toPos.x, toPos.y);
            const rootEv = events.find(
              (e): e is Extract<GameEvent, { kind: 'buff' }> => e.kind === 'buff' && e.side === opp && e.text === '속박'
            );
            if (rootEv) {
              const rp = this.isoPos(opp, rootEv.slot);
              await this.vfx.spawnDetailedProjectile(toPos.x, toPos.y, rp.x, rp.y, 'poisonSpore', 'forest', this.fastMode);
              this.vfx.spawnRootSnare(rp.x, rp.y);
            }
          }
        } else if (P.masterId === 'chloe') {
          await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, toPos.x, toPos.y, 'iceSpear', 'water', this.fastMode);
          this.vfx.spawnIceShatter(toPos.x, toPos.y, style === 'B');
          this.playBodyAnim(action.target.side, action.target.slot, 'anim-hit');
          this.landHits(events, action.target.side, action.target.slot);
        }
      }
      return;
    }

    if (action.type === 'masterUltimate') {
      const m = MASTERS[P.masterId];
      const fromPos = this.isoPos(side, P.masterSlot);
      // 결전 기술 gets its own call first: the board dims, the hero's name and the move's name come up big
      sfx.play('summonUR');
      this.sayNow(`${m.ultName}!`);
      if (this.battleShell) {
        // The first call of a hero's 결전 기술 in a fight is held in full; later ones in the same fight are shorter
        const ultKey = `${side}:${P.masterId}`;
        const ultAgain = this.ultSeen.has(ultKey);
        this.ultSeen.add(ultKey);
        // A rival who only borrows a hero's rules shows its own figure, never that hero's portrait
        const ownFace = side === 0 || !this.cfg.enemySprite || this.cfg.enemySprite === P.masterId;
        const call = this.overlay(`bt-ult-call hero-${P.masterId} ${side === 1 ? 'is-foe' : ''} ${ownFace ? '' : 'is-sprite'}`, this.pace(760, ultAgain ? 850 : 1250));
        // On a wide screen the call is a thin band at the top: it is kept short, so the hero's own move is seen sooner
        const wide = this.layoutMode !== 'portrait';
        if (wide && !this.fastMode) call.style.animationDuration = '700ms';
        else if (ultAgain && !this.fastMode) call.style.animationDuration = '850ms';
        call.innerHTML = `<img class="ulc-art" src="./assets/sprites/${ownFace ? `ult_${P.masterId}` : this.cfg.enemySprite}.png" alt="" draggable="false" /><small>${P.name} · 결전 기술</small><b>${m.ultName}</b>`;
        this.battleShell.classList.add('ult-dim');
        this.triggerShake('md');
        // The hero starts moving while the call fades (no blank beat between the two)
        await this.beat(this.fastMode ? 360 : wide ? 440 : ultAgain ? 420 : 640);
        this.battleShell.classList.remove('ult-dim');
      }
      if (!this.finalBlow) this.camera(1.1, fromPos, 150);
      this.vfx.spawnCastCircle(fromPos.x, fromPos.y, m.el);
      await this.masterCast(side, P.masterSlot, true);

      if (P.masterId === 'kain') {
        const col = (action.target?.slot ?? OP.masterSlot) % 3;
        const hitSlots = [col, col + 3].filter(s => isOccupied(OP, s));
        const colPositions = (hitSlots.length ? hitSlots : [col, col + 3]).map(s => this.isoPos(opp, s));
        const colBottom = colPositions.reduce((a, b) => (a.y >= b.y ? a : b), colPositions[0]);
        if (!this.finalBlow) this.camera(1.2, colPositions[0], 140);
        if (this.battleShell) {
          playFx(this.battleShell, 'kain_issen', {
            from: colBottom,
            dur: this.pace(280, 460),
            steps: 6,
            keys: [
              { y: 12, sx: 1.35, sy: 1.25, alpha: 1 },
              { y: 12, sx: 1.5, sy: 1.3, alpha: 1, at: 0.55 },
              { y: 12, sx: 1.35, sy: 1.25, alpha: 0 },
            ],
          });
        }
        await this.delay(this.fastMode ? 170 : 280);
        for (const s of hitSlots) {
          const hp = this.isoPos(opp, s);
          playFactionHit(this.vfx, 'inferno', hp, true, hp.x >= fromPos.x ? 1 : -1, this.fastMode);
          this.playBodyAnim(opp, s, 'anim-hit');
          this.landHits(events, opp, s);
        }
        this.triggerShake('heavy');
        await this.hitStop(140);
      } else if (P.masterId === 'sera') {
        const allySlots = [P.masterSlot, ...[0, 1, 2, 3, 4, 5].filter(s => P.board[s] !== null)];
        // A pillar of light comes down on Sera herself (a beam from a point to the same point drew a stray stroke)
        if (this.battleShell) {
          playFx(this.battleShell, 'star_pillar', {
            from: fromPos, dur: this.pace(360, 620),
            // Twice its drawn size (a whole number, pixels kept square), taller than Sera herself
            keys: [
              { y: 6, up: 0, sx: 2, sy: 2 },
              { y: 6, up: 1, sx: 2, sy: 2, at: 0.3 },
              { y: 6, up: 1, sx: 2, sy: 2, at: 0.75 },
              { y: 6, up: 1, sx: 2, sy: 2, alpha: 0 },
            ],
          });
        }
        await this.delay(this.fastMode ? 120 : 220);
        for (const s of allySlots) {
          const ap = this.isoPos(side, s);
          this.vfx.spawnHeal(ap.x, ap.y);
          this.vfx.spawnWardCrest(ap.x, ap.y, 'light');
        }
        await this.rallyPillars(side, allySlots, 'light', '전군 축복!');
      } else if (P.masterId === 'nox') {
        const sumSlots = events
          .filter((e): e is Extract<GameEvent, { kind: 'summon' }> => e.kind === 'summon' && e.side === side)
          .map(e => e.slot);
        for (const s of sumSlots) {
          const sp = this.isoPos(side, s);
          this.vfx.spawnCastCircle(sp.x, sp.y, 'dark');
        }
        const foeMasterPos = this.isoPos(opp, OP.masterSlot);
        if (!this.finalBlow) this.camera(1.1, foeMasterPos, 140);
        // The rising legion fires with Nox: a bolt from each summoning circle, a beat apart, so the move reads as an army
        sumSlots.forEach((s, i) => {
          const sp = this.isoPos(side, s);
          window.setTimeout(() => {
            if (!this.destroyed) void this.vfx.spawnDetailedProjectile(sp.x, sp.y, foeMasterPos.x, foeMasterPos.y, 'shadowBolt', 'dark', this.fastMode);
          }, this.pace(30, 60) * (i + 1));
        });
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, foeMasterPos.x, foeMasterPos.y, 'shadowBolt', 'dark', this.fastMode);
        playFactionHit(this.vfx, 'abyss', foeMasterPos, true, foeMasterPos.x >= fromPos.x ? 1 : -1, this.fastMode);
        this.playBodyAnim(opp, OP.masterSlot, 'anim-hit');
        this.landHits(events, opp, OP.masterSlot);
        this.triggerShake('heavy');
        await this.hitStop(110);
      } else if (P.masterId === 'roan') {
        const allySlots = [P.masterSlot, ...[0, 1, 2, 3, 4, 5].filter(s => P.board[s] !== null)];
        this.vfx.spawnMuzzleBlast(fromPos.x, fromPos.y, side === 0 ? 1 : -1, 'neutral');
        for (const s of allySlots) {
          const ap = this.isoPos(side, s);
          this.vfx.spawnWardCrest(ap.x, ap.y, 'neutral');
          this.vfx.spawnHeal(ap.x, ap.y);
        }
        this.triggerShake('md');
        await this.rallyPillars(side, allySlots, 'neutral', '전군 진격!');
      } else if (P.masterId === 'erin') {
        const allySlots = [P.masterSlot, ...[0, 1, 2, 3, 4, 5].filter(s => P.board[s] !== null)];
        for (const s of allySlots) {
          const ap = this.isoPos(side, s);
          this.vfx.spawnCastCircle(ap.x, ap.y, 'forest');
          this.vfx.spawnHeal(ap.x, ap.y);
        }
        const foeSlots = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
        if (foeSlots.length > 0) {
          await Promise.all(
            foeSlots.map(s => {
              const fp = this.isoPos(opp, s);
              return this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, fp.x, fp.y, 'poisonSpore', 'forest', this.fastMode);
            })
          );
          for (const s of foeSlots) {
            const fp = this.isoPos(opp, s);
            this.vfx.spawnRootSnare(fp.x, fp.y);
            this.spawnPoisonBubbles(fp);
          }
        }
        await this.delay(120);
      } else if (P.masterId === 'chloe') {
        const foeSlots = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
        const rainTargets = (foeSlots.length ? foeSlots : [OP.masterSlot]).map(s => this.isoPos(opp, s));
        const waveY = rainTargets.reduce((acc, p) => acc + p.y, 0) / rainTargets.length + 6;
        if (!this.finalBlow) this.camera(1.1, rainTargets[0], 140);
        if (this.battleShell) {
          playFx(this.battleShell, 'great_wave', {
            from: { x: 24, y: waveY },
            to: { x: 76, y: waveY },
            dur: this.pace(360, 600),
            steps: 8,
            keys: [
              { go: 0, sx: 1.25, sy: 1.25, alpha: 0.95 },
              { go: 0.72, sx: 1.45, sy: 1.4, alpha: 1, at: 0.68 },
              { go: 1, sx: 1.45, sy: 1.4, alpha: 1, at: 0.88 },
              { go: 1, sx: 1.45, sy: 1.38, alpha: 0 },
            ],
          });
        }
        await this.vfx.spawnDetailedProjectile(fromPos.x, fromPos.y, rainTargets[0].x, rainTargets[0].y, 'meteorRain', 'water', this.fastMode, rainTargets);
        for (const s of foeSlots) {
          const fp = this.isoPos(opp, s);
          this.vfx.spawnIceShatter(fp.x, fp.y, true);
          this.playBodyAnim(opp, s, 'anim-hit');
        }
        this.triggerShake('heavy');
        await this.hitStop(75);
      }
      // A 결전 기술 that hits: everything struck freezes a moment longer and the screen shakes once more, so it lands
      // heavier than any card
      if (events.some(e => e.kind === 'dmg' && e.side === opp)) {
        this.triggerShake('heavy');
        await this.hitStop(120);
      }
      return;
    }

    if (action.type === 'playCreature') {
      const cardId = P.hand[action.handIdx];
      const dst = this.isoPos(side, action.slot);
      if (cardId) {
        await this.playCardSummonRitual(side, action.handIdx, cardId, dst, action.sacrifices ?? []);
      } else if (action.sacrifices && action.sacrifices.length > 0) {
        const origins = action.sacrifices.map(s => this.isoPos(side, s));
        sfx.play('sacrifice');
        await this.vfx.spawnSacrificeOrbs(origins, dst.x, dst.y, this.fastMode);
      }
      return;
    }

    if (action.type === 'setTrap') {
      const cardId = P.hand[action.handIdx];
      const dst = this.isoPos(side, P.masterSlot);
      if (cardId) {
        await this.playCardCastRitual(side, action.handIdx, cardId, { x: dst.x + (side === 0 ? -10 : 10), y: dst.y + 4 }, 'trap');
      }
      return;
    }

    if (action.type === 'playLand') {
      const cardId = P.hand[action.handIdx];
      if (cardId) {
        await this.playCardCastRitual(side, action.handIdx, cardId, { x: 50, y: 46 }, 'land');
      }
      return;
    }

    if (action.type === 'move') {
      const fromPos = this.isoPos(side, action.from);
      const toPos = this.isoPos(side, action.to);
      const fromPx = this.spotPx(side, action.from);
      const toPx = this.spotPx(side, action.to);
      const dx = (toPx.x - fromPx.x) / this.zoom;
      const dy = (toPx.y - fromPx.y) / this.zoom;

      const hasFrom = Boolean(P.board[action.from] || action.from === P.masterSlot);
      const hasTo = Boolean(P.board[action.to] || action.to === P.masterSlot);
      const fromBody = hasFrom ? this.getCellEl(side, action.from)?.querySelector<HTMLElement>('.sd-body') ?? null : null;
      const toBody = hasTo ? this.getCellEl(side, action.to)?.querySelector<HTMLElement>('.sd-body') ?? null : null;
      if (!fromBody && !toBody) return;

      const fromEl: ElementType = action.from === P.masterSlot ? P.el : (P.board[action.from]?.el ?? P.el);
      const toEl: ElementType = action.to === P.masterSlot ? P.el : (P.board[action.to]?.el ?? P.el);

      this.hopPlayedThisAction = true;
      sfx.play('move');
      if (fromBody) {
        this.setPose(side, action.from, 'wind');
        this.vfx.spawnMoveFootsteps(fromPos.x, fromPos.y, toPos.x, toPos.y, fromEl);
      }
      if (toBody) {
        this.setPose(side, action.to, 'wind');
        this.vfx.spawnMoveFootsteps(toPos.x, toPos.y, fromPos.x, fromPos.y, toEl);
      }

      const dur = this.pace(85, 165);
      const liftY = Math.max(9, Math.round(11 * (this.px / 2)));

      const hopBody = (body: HTMLElement, rawVx: number, rawVy: number, rawArcLift: number): Promise<unknown> => {
        const bodyScale = getEffectiveBodyScale(body);
        const vx = rawVx / bodyScale;
        const vy = rawVy / bodyScale;
        const arcLift = rawArcLift / bodyScale;
        const leanDeg = Math.max(-7, Math.min(7, rawVx * 0.08));
        body.classList.add('striking');
        if (typeof body.animate !== 'function') {
          return this.delay(dur);
        }
        const anim = body.animate(
          [
            { transform: 'translate(0px, 0px) rotate(0deg) scale(1.06, 0.92)' },
            { transform: `translate(${(vx * 0.5).toFixed(1)}px, ${(vy * 0.5 - arcLift).toFixed(1)}px) rotate(${leanDeg.toFixed(1)}deg) scale(0.95, 1.06)`, offset: 0.48 },
            { transform: `translate(${vx.toFixed(1)}px, ${vy.toFixed(1)}px) rotate(0deg) scale(1.05, 0.94)` },
          ],
          { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        return anim.finished.catch(() => {});
      };

      const jobs: Promise<unknown>[] = [];
      if (fromBody) jobs.push(hopBody(fromBody, dx, dy, liftY));
      if (toBody) jobs.push(hopBody(toBody, -dx, -dy, fromBody ? Math.round(liftY * 0.65) : liftY));
      await Promise.all(jobs);
      if (fromBody) this.setPose(side, action.from, 'idle');
      if (toBody) this.setPose(side, action.to, 'idle');
      fromBody?.classList.remove('striking');
      toBody?.classList.remove('striking');
      return;
    }
  }

  /**
   * Visceral "Card-to-Creature Summoning Ritual":
   * Physical TCG card flies from hand onto the target isometric tile -> slams flat as a glowing
   * magic card seal -> (absorbs tribute soul streams if Lv.2/3) -> erupts a vertical light pillar
   * as the living pixel character materializes directly out of the card!
   */
  private async playCardSummonRitual(
    side: 0 | 1,
    handIdx: number,
    cardId: string,
    dst: { x: number; y: number },
    sacrifices: number[]
  ) {
    sfx.play('cardPlay');
    const def = getCard(cardId);
    const shellRect = this.battleShell.getBoundingClientRect();
    if (!shellRect.width || !shellRect.height) return;

    const { x: startX, y: startY } = this.liftHandCard(side, handIdx, shellRect);

    const endX = (dst.x / 100) * shellRect.width;
    const endY = (dst.y / 100) * shellRect.height;

    const layer = document.createElement('div');
    layer.className = `ritual-layer el-${def.el}`;
    const cardEl = document.createElement('div');
    cardEl.className = `ritual-card-flight el-${def.el} ${gradeClass(cardId)}`;
    cardEl.innerHTML = side === 1
      ? `<img class="ritual-back" src="./assets/cards/back.png" alt="" />`
      : renderCardFace(def, { nameless: true });
    cardEl.style.left = `${startX}px`;
    cardEl.style.top = `${startY}px`;
    cardEl.style.transform = side === 0 ? 'scale(0.92)' : 'scale(0.55) rotateY(180deg)';
    layer.appendChild(cardEl);
    this.battleShell.appendChild(layer);

    const flightMs = this.pace(80, 160);
    sfx.play('move');
    // Step 1: Arc flight onto the isometric tile & slam flat into floor perspective!
    requestAnimationFrame(() => {
      if (side === 1) {
        setTimeout(() => {
          if (!this.destroyed) cardEl.innerHTML = renderCardFace(def, { nameless: true });
        }, flightMs * 0.45);
      }
      cardEl.style.transition = `left ${flightMs}ms cubic-bezier(0.22, 1, 0.36, 1), top ${flightMs}ms cubic-bezier(0.22, 1, 0.36, 1), transform ${flightMs}ms cubic-bezier(0.22, 1, 0.36, 1), filter ${flightMs}ms ease`;
      cardEl.style.left = `${endX}px`;
      cardEl.style.top = `${endY}px`;
      cardEl.style.transform = 'perspective(640px) rotateX(58deg) rotateZ(-26deg) scale(0.76)';
    });
    await this.delay(flightMs);

    // Step 2: Isometric Runic Card Seal expands under the slammed card!
    const seal = document.createElement('div');
    seal.className = `ritual-floor-seal el-${def.el}`;
    seal.style.left = `${endX}px`;
    seal.style.top = `${endY}px`;
    layer.appendChild(seal);
    cardEl.style.filter = 'brightness(1.55) drop-shadow(0 0 14px var(--el, #ffd978))';

    if (sacrifices.length > 0) {
      const origins = sacrifices.map(s => this.isoPos(side, s));
      sfx.play('sacrifice');
      await this.vfx.spawnSacrificeOrbs(origins, dst.x, dst.y, this.fastMode);
    } else {
      await this.delay(this.fastMode ? 45 : 85);
    }

    // Step 3: Blazing Light Pillar erupts upward out of the card as it dissolves into the monster!
    const pillar = document.createElement('div');
    pillar.className = `ritual-light-pillar el-${def.el}`;
    pillar.style.left = `${endX}px`;
    pillar.style.top = `${endY}px`;
    layer.appendChild(pillar);

    const burstMs = this.pace(75, 140);
    cardEl.style.transition = `transform ${burstMs}ms ease-out, opacity ${burstMs}ms ease-out, filter ${burstMs}ms ease-out`;
    cardEl.style.transform = 'perspective(640px) rotateX(58deg) rotateZ(-26deg) scale(1.18) translateZ(26px)';
    cardEl.style.filter = 'brightness(3.5)';
    cardEl.style.opacity = '0';

    await this.delay(burstMs);
    setTimeout(() => layer.remove(), 260);
  }

  /** Where a played card starts its flight (drop point, its hand slot, or the default corner); dims the hand card. */
  private liftHandCard(side: 0 | 1, handIdx: number, shellRect: DOMRect): { x: number; y: number } {
    const handCardEl = side === 0 ? this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${handIdx}"]`) : null;
    const dropOrigin = side === 0 && this.cardDropOrigin?.handIdx === handIdx ? this.cardDropOrigin : null;
    if (dropOrigin) this.cardDropOrigin = null;
    let startX = side === 0 ? shellRect.width * 0.45 : shellRect.width - 70;
    let startY = side === 0 ? shellRect.height - 54 : 44;
    if (dropOrigin) {
      startX = dropOrigin.x;
      startY = dropOrigin.y;
      if (handCardEl) handCardEl.style.opacity = '0.15';
    } else if (handCardEl) {
      const hr = handCardEl.getBoundingClientRect();
      startX = hr.left - shellRect.left + hr.width / 2;
      startY = hr.top - shellRect.top + hr.height / 2;
      handCardEl.style.opacity = '0.15';
    }
    return { x: startX, y: startY };
  }

  /** Physical Card Activation for Spells, Face-Down Traps, and Lands */
  private async playCardCastRitual(
    side: 0 | 1,
    handIdx: number,
    cardId: string,
    dst: { x: number; y: number },
    mode: 'spell' | 'trap' | 'land'
  ) {
    sfx.play('cardPlay');
    const def = getCard(cardId);
    const shellRect = this.battleShell.getBoundingClientRect();
    if (!shellRect.width || !shellRect.height) return;

    const { x: startX, y: startY } = this.liftHandCard(side, handIdx, shellRect);

    const endX = (dst.x / 100) * shellRect.width;
    const endY = (dst.y / 100) * shellRect.height - (mode === 'spell' ? 28 : 0);

    const layer = document.createElement('div');
    layer.className = `ritual-layer el-${def.el}`;
    const cardEl = document.createElement('div');
    cardEl.className = `ritual-card-flight el-${def.el} ${gradeClass(cardId)}`;
    cardEl.innerHTML = mode === 'trap'
      ? `<img class="ritual-back" src="./assets/cards/back.png" alt="" />`
      : renderCardFace(def, { nameless: true });
    cardEl.style.left = `${startX}px`;
    cardEl.style.top = `${startY}px`;
    layer.appendChild(cardEl);
    this.battleShell.appendChild(layer);

    const ms = mode === 'spell' ? this.pace(70, 115) : this.pace(80, 145);
    requestAnimationFrame(() => {
      cardEl.style.transition = `all ${ms}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      cardEl.style.left = `${endX}px`;
      cardEl.style.top = `${endY}px`;
      cardEl.style.transform =
        mode === 'trap'
          ? 'perspective(640px) rotateX(56deg) rotateZ(-22deg) scale(0.68)'
          : mode === 'land'
            ? 'scale(1.08)'
            : 'translateY(-10px) scale(0.96)';
      cardEl.style.filter = mode === 'trap' ? 'drop-shadow(0 0 12px #b76eff)' : 'brightness(1.35) drop-shadow(0 0 16px var(--el, #ffd978))';
    });
    await this.delay(ms);

    const seal = document.createElement('div');
    seal.className = `ritual-floor-seal el-${mode === 'trap' ? 'dark' : def.el}`;
    seal.style.left = `${endX}px`;
    seal.style.top = `${endY + (mode === 'spell' ? 26 : 0)}px`;
    layer.appendChild(seal);

    const fadeMs = this.pace(65, 115);
    cardEl.style.transition = `all ${fadeMs}ms ease-out`;
    cardEl.style.opacity = '0';
    cardEl.style.transform += mode === 'trap' ? ' scale(0.5)' : ' scale(1.22)';
    cardEl.style.filter = 'brightness(2.8)';
    // A spell's caster starts moving while the card is still fading, so a single spell lands sooner
    if (mode !== 'spell') await this.delay(fadeMs);
    setTimeout(() => layer.remove(), 220 + (mode === 'spell' ? fadeMs : 0));
  }

  /** Dramatic Yu-Gi-Oh Style Face-Down -> Face-Up Trap Card Flip Reveal! */
  /** The sprung trap card turns face up beside its owner's side, off the middle where its damage lands */
  private showTrapFlipReveal(cardId: string, owner?: 0 | 1) {
    const def = getCard(cardId);
    const el = document.createElement('div');
    el.className = 'trap-flip-reveal';
    // My own sprung trap stands smaller, higher and further to the side, off my hero and the figure it protects
    const mine = owner === 0 && this.layoutMode === 'portrait';
    if (owner !== undefined && this.layoutMode === 'portrait') {
      el.classList.add('is-aside');
      if (mine) el.classList.add('is-mine');
      el.style.top = owner === 1 ? '30%' : '50%';
    }
    el.innerHTML = `
      ${renderCardFace(def)}
      <div class="trap-flip-tag">함정 ${def.name}</div>
    `;
    const showMs = mine ? 760 : 980;
    if (mine) el.style.animationDuration = `${showMs - 30}ms`;
    this.battleShell.appendChild(el);
    setTimeout(() => el.remove(), showMs);
  }

  private showBossPhase2Cutin(bossName: string, text: string) {
    this.battleShell.querySelectorAll('.cutin-banner').forEach(x => x.remove());
    this.bannerFree = 0;
    this.queueBanner(1200, () => {
      const el = document.createElement('div');
      // Low on a phone, so the boss that has just changed shape stays in view; the god king is named by his true form
      el.className = `boss-phase2-cutin ${this.layoutMode === 'portrait' ? 'is-low' : ''}`;
      const shown = this.guardian ? '칠흑성좌의 일식신황' : bossName;
      const sprite = this.cfg.enemySprite;
      const art = this.guardian ? 'boss/stag_true' : sprite && bossScene(sprite as never) ? `boss/${sprite}` : sprite ? `sprites/${sprite}` : '';
      el.innerHTML = `${art ? `<img class="bp2-art" src="./assets/${art}.png" alt="" draggable="false" onerror="this.remove()" />` : ''}<div class="bp2-kicker">보스가 분노했어요</div><strong class="bp2-name">${shown}</strong><span class="bp2-desc">${text}</span>`;
      el.style.animationDuration = '1.2s';
      this.battleShell.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    }, true);
  }

  private claimLootCard(cardId: string, idx: number) {
    if (this.pickedRewardCardId) return;
    this.pickedLootIdx = idx;
    setTimeout(() => (this.lootTurned = true), 1900);
    this.pickedRewardCardId = cardId;
    this.cfg.onPickRewardCard?.(cardId);
    sfx.play(gradeOf(cardId) >= 4 ? 'summonSR' : 'summonRare');
    this.render();
  }

  /** A reward card looked at closely can be taken from its own window */
  private lootTakeDock(cardId: string): string | undefined {
    const choices = this.rewardSummary?.rewardChoices;
    const idx = choices?.indexOf(cardId) ?? -1;
    if (this.pickedRewardCardId || idx < 0 || this.state.winner !== 0) return undefined;
    return `<div class="hm-go"><button class="hp-go" data-take-loot="${cardId}" data-loot-idx="${idx}">이 카드 가져가기</button></div>`;
  }

  /** A reward card is still waiting to be picked: point at the cards instead of leaving */
  private askLootPick(): boolean {
    if (this.pickedRewardCardId || !this.rewardSummary?.rewardChoices?.length || this.state.winner !== 0) return false;
    // A card already tapped once is the one wanted: leaving takes it, instead of asking again
    const asked = this.rewardSummary.rewardChoices[this.lootAskIdx];
    if (this.lootAskIdx >= 0 && asked) {
      this.claimLootCard(asked, this.lootAskIdx);
      return false;
    }
    sfx.play('click');
    const row = this.domLayer.querySelector<HTMLElement>('.bt-loot');
    const line = this.domLayer.querySelector<HTMLElement>('.bt-pick');
    if (line) line.textContent = '먼저 카드 한 장을 골라요';
    if (row) {
      row.classList.remove('need-pick');
      void row.offsetWidth;
      row.classList.add('need-pick');
    }
    return true;
  }

  private async masterCast(side: 0 | 1, slot: number, quick = false) {
    sfx.play('spell');
    this.setPose(side, slot, 'wind');
    await this.delay((quick ? 85 : 155) + this.windTime(side, slot));
    // A spellcaster does not swing a blade: it holds its raised-hands frame and lifts two pixels as the magic leaves
    const caster = slot === this.state.p[side].masterSlot && ['sera', 'nox', 'erin', 'chloe'].includes(this.state.p[side].masterId);
    if (caster) {
      const body = this.getCellEl(side, slot)?.querySelector<HTMLElement>('.sd-body');
      body?.animate?.(
        [{ translate: '0 0' }, { translate: '0 -2px', offset: 0.5 }, { translate: '0 0' }],
        { duration: this.pace(140, 240), easing: 'steps(2, end)' },
      );
    } else {
      this.setPose(side, slot, 'strike');
    }
    await this.delay(65);
    void this.delay(caster ? 170 : 320).then(() => this.setPose(side, slot, 'idle'));
  }

  private async handleEvents(events: GameEvent[]) {
    this.vfx.syncSize(this.battleShell);

    const nonBossDeaths = events.filter(
      (e): e is Extract<GameEvent, { kind: 'death' }> =>
        e.kind === 'death' &&
        e.slot !== this.state.p[e.side].masterSlot &&
        !bossScene(getCard(e.cardId).motif)
    );
    const parallelNonBossFall = nonBossDeaths.length > 1;
    let parallelFallDone = false;
    /** Start-of-turn burn / poison ticks: whether the turn started in this batch, how many were shown, ticks per figure */
    let turnStarted = false;
    let ticksShown = 0;
    const tickCount = new Map<number, number>();
    /** Figures already given their 격파! in this batch, so a figure removed mid-batch never gets a second one */
    const koCalled = new Set<string>();
    /** Boon words already shown in this batch */
    const buffWords = new Set<string>();

    for (const ev of events) {
      if (this.destroyed) return;
      switch (ev.kind) {
        case 'turnStart':
          if (ev.turnNo > 1) this.showTurnBanner(ev.side === 0, events.some(e => e.kind === 'bossStrike'));
          turnStarted = true;
          break;

        case 'summon': {
          const def = getCard(ev.cardId);
          const isSac = ev.sacrificed.length > 0;
          if (ev.side === 0 && ((def.tier ?? 1) >= 2 || isSac)) {
            this.playerHighTierSummoned = true;
          }
          if (ev.side === 0 && isSac) this.playerSacSummons++;
          const pos = this.isoPos(ev.side, ev.slot);
          // The line says what just came out, not an old hint like "내 생물이 없어요"
          this.sayNow(`${def.name} 등장!`);

          if (def.rarity === 'UR') {
            this.lastBoss = { side: ev.side, cardId: ev.cardId };
            await this.showRarityDescent(ev.cardId);
            this.arriving.delete(this.arrivalKey(ev.side, ev.slot));
            this.render();
            this.setScene(this.currentScene());
            this.triggerShake(true);
            this.vfx.spawnSummon(pos.x, pos.y, def.el, true);
            this.playBodyAnim(ev.side, ev.slot, 'anim-sac-summon');
          } else if (def.rarity === 'SR') {
            sfx.play('summonSR');
            this.triggerShake(true);
            await this.showRarityDescent(ev.cardId);
            this.arriving.delete(this.arrivalKey(ev.side, ev.slot));
            this.render();
            this.vfx.spawnSummon(pos.x, pos.y, def.el, true);
            this.playBodyAnim(ev.side, ev.slot, 'anim-sac-summon');
          } else if (def.rarity === 'R' || isSac) {
            if (this.arriving.delete(this.arrivalKey(ev.side, ev.slot))) {
              this.render();
            }
            sfx.play(isSac ? 'sacrifice' : 'summonRare');
            this.vfx.spawnSummon(pos.x, pos.y, def.el, isSac);
            this.playBodyAnim(ev.side, ev.slot, isSac ? 'anim-sac-summon' : 'anim-summon');
            if (isSac) {
              this.triggerShake(true);
              // The band goes to the summoner's half, off the rival tiles its entry blow lands on
              this.showCutin(`제물 소환 ${def.name}`, 'sac', 800, ev.side === 0 ? 1 : 0);
            }
          } else {
            if (this.arriving.delete(this.arrivalKey(ev.side, ev.slot))) {
              this.render();
            }
            sfx.play('summon');
            this.vfx.spawnSummon(pos.x, pos.y, def.el, false);
            this.playBodyAnim(ev.side, ev.slot, 'anim-summon');
          }

          if (ev.cardId === 'd_skeleton' && events.filter(x => x.kind === 'summon').length > 1) {
            this.showTacticalCallout(ev.side, ev.slot, '해골 소생!', 'undead');
          }

          if (def.motif !== 'token') this.message = isSac
            ? `${def.name} 나왔어요!`
            : ev.side === 0
            ? `${def.name} 나왔어요!`
            : `상대가 ${josa(def.name, '을', '를')} 불렀어요`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${def.name}${isSac ? `  제물 소환` : ' 소환'}`);
          break;
        }

        case 'tribeSynergy': {
          const tr = TRIBES[ev.tribe];
          this.pushLog(`[${tr.name}] ${ev.text}`);
          if (ev.tribe === 'knight' || ev.tribe === 'spirit') {
            this.showTacticalCallout(ev.side, this.state.p[ev.side].masterSlot, `${tr.name} 결속`, ev.tribe === 'spirit' ? 'forest' : 'light');
          } else {
            this.showCutin(ev.text.startsWith(tr.name) ? ev.text : `${tr.name} ${ev.text}`, 'normal', 900);
          }
          break;
        }

        case 'castSpell': {
          const def = getCard(ev.cardId);
          if (ev.side === 0) this.playerSpellsCast++;
          if (!ev.countered) {
            this.message = def.name;
            this.pushLog(`${ev.side === 0 ? '아군' : '적'} 마법 ${def.name} 발동`);
          }
          break;
        }

        case 'setTrap':
          sfx.play('click');
          this.message = ev.side === 0 ? '함정을 놓았어요' : '상대가 함정을 놓았어요';
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 함정 세트`);
          break;

        case 'triggerTrap': {
          const trapPos = this.isoPos(ev.side, this.state.p[ev.side].masterSlot);
          const trapShownEarly = Boolean(this.vfxPlayed?.has(ev));
          if (!trapShownEarly) {
            sfx.play('trap');
            this.showTrapFlipReveal(ev.cardId, ev.side);
            this.vfx.spawnTrapBurst(trapPos.x, trapPos.y);
            if (baseId(ev.cardId) === 'f_trap_mine') {
              const idx = events.indexOf(ev);
              const victim = events
                .slice(idx + 1)
                .find((e): e is Extract<GameEvent, { kind: 'dmg' }> => e.kind === 'dmg' && e.side !== ev.side);
              if (victim) this.spawnMineBurst(this.isoPos(victim.side, victim.slot));
            }
            this.triggerShake(true);
          }
          const trapMsg = ev.text.includes('발동') ? ev.text : `함정 발동! ${ev.text}`;
          this.message = trapMsg;
          this.pushLog(`함정: ${ev.text}`);
          // The flipped trap card already names it: one line at the top is enough, no second banner over the card
          this.render();
          // A trap already turned face up before the blow needs no second pause: its effect follows at once
          if (!trapShownEarly) await this.delay(420);
          break;
        }

        case 'landChange': {
          const def = getCard(ev.cardId);
          sfx.play('land');
          this.vfx.setLand(def.el);
          this.vfx.spawnSummon(50, 48, def.el, true);
          this.message = `땅이 바뀌었어요: ${def.name}`;
          this.pushLog(`땅이 바뀌었어요: ${def.name}`);
          this.showCutin(def.name, 'normal', 1050);
          break;
        }

        case 'move':
          if (!this.hopPlayedThisAction) sfx.play('move');
          if (ev.side !== this.state.cur) {
            this.playBodyAnim(ev.side, ev.from, 'anim-warp');
            this.playBodyAnim(ev.side, ev.to, 'anim-warp');
            const pA = this.isoPos(ev.side, ev.from);
            const pB = this.isoPos(ev.side, ev.to);
            playFactionHit(this.vfx, 'abyss', pA, true, -1, this.fastMode);
            playFactionHit(this.vfx, 'abyss', pB, true, 1, this.fastMode);
            this.triggerShake('md');
            this.showTacticalCallout(ev.side, ev.from, '해일 진형 역전!', 'water');
            this.message = '해일이 상대의 앞줄과 뒷줄을 뒤바꿨어요';
            this.pushLog('해일이 적의 앞줄과 뒷줄을 바꿈');
          } else {
            const landCls = this.hopPlayedThisAction ? 'anim-hop-land' : 'anim-warp';
            this.playBodyAnim(ev.side, ev.from, landCls);
            this.playBodyAnim(ev.side, ev.to, landCls);
            this.message = ev.side === 0 ? '자리를 바꿨어요' : '상대가 자리를 바꿨어요';
            this.pushLog(`${ev.side === 0 ? '아군' : '적'} 위치 이동`);
          }
          break;

        case 'redraw':
          sfx.play('move');
          this.message = ev.side === 0 ? '카드를 한 장 바꿨어요' : '상대가 카드를 한 장 바꿨어요';
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 패 1장 교체`);
          break;

        case 'attack': {
          const attacker = this.state.p[ev.side].board[ev.from];
          const atkName = ev.isMaster ? this.state.p[ev.side].name : (attacker ? getCard(attacker.cardId).name : this.lastAttacker);
          this.message = `${atkName}의 공격!`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${atkName} 공격`);
          break;
        }

        case 'masterSkill': {
          if (ev.side === 0) {
            this.playerMasterSkillUsed = true;
            this.playerSkillUses++;
          }
          const m = MASTERS[ev.masterId];
          const isStyleB = this.state.p[ev.side].masterStyle === 'B';
          const skill = ev.side === 1 && this.guardian ? '영혼 촛불' : isStyleB ? m.styleBName : m.skillName;
          this.message = `${skill} 발동!`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 주인공 기술 ${skill}`);
          break;
        }

        case 'dmg': {
          const targetName = ev.targetName ?? (ev.slot === this.state.p[ev.side].masterSlot ? this.state.p[ev.side].name : '생물');
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} ${targetName} ${ev.amount >= 99 ? '처치' : `-${ev.amount} 피해${ev.superEff ? '(약점)' : ''}`}`);
          if (this.landed.has(ev)) break;
          const key = `${ev.side}:${ev.slot}`;
          if (this.pending.has(key)) {
            this.pending.set(key, Math.max(0, this.pending.get(key)! - ev.amount));
            this.dropHealth(ev.side, ev.slot, ev.amount);
          }
          const dmgPos = this.isoPos(ev.side, ev.slot);
          const curUnit = this.state.p[ev.side].board[ev.slot];
          const prevUnit = curUnit
            ? this.preActionState?.p[ev.side].board.find(u => u?.uid === curUnit.uid) ?? this.preActionState?.p[ev.side].board[ev.slot]
            : this.preActionState?.p[ev.side].board[ev.slot];
          if (prevUnit && (prevUnit.frozen || prevUnit.stunned) && !this.shatteredSlots.has(key)) {
            this.shatteredSlots.add(key);
            this.vfx.spawnIceShatter(dmgPos.x, dmgPos.y, true);
          }
          // Burn and poison ticks at the start of a turn: after the turn band, one by one, each in its own colour and look
          if (turnStarted && prevUnit && ev.slot !== this.state.p[ev.side].masterSlot && (prevUnit.burn > 0 || prevUnit.poison > 0)) {
            const n = tickCount.get(prevUnit.uid) ?? 0;
            tickCount.set(prevUnit.uid, n + 1);
            const isPoison = prevUnit.poison > 0 && n === 0;
            await this.delay(ticksShown === 0 ? (this.fastMode ? 200 : 450) : 150);
            ticksShown++;
            if (isPoison) this.spawnPoisonBubbles(dmgPos);
            else playFactionHit(this.vfx, 'inferno', dmgPos, false, 1, this.fastMode);
            sfx.play('hit');
            this.playBodyAnim(ev.side, ev.slot, 'anim-hit');
            this.showFloat(ev.side, ev.slot, `-${ev.amount}`, 'dmg', ev.amount).classList.add(isPoison ? 'tick-poison' : 'tick-burn');
            break;
          }
          sfx.play(ev.superEff ? 'superHit' : 'hit');
          this.spawnImpactFlash(ev.side, ev.slot, ev.amount >= 3 || Boolean(ev.superEff));
          playFactionHit(this.vfx, 'none', dmgPos, ev.amount >= 4, 1, this.fastMode);
          this.triggerShake(ev.amount >= 5 || ev.superEff ? 'heavy' : ev.amount >= 3 ? 'md' : 'sm');
          this.playBodyAnim(ev.side, ev.slot, 'anim-hit');
          // Damage that follows a sprung trap lands without speed lines: the trap's burst already filled the screen
          this.strikeFeel(ev.side, ev.slot, ev.amount, ev.amount >= 4 && !events.some(e => e.kind === 'triggerTrap'));
          this.showFloat(ev.side, ev.slot, ev.superEff ? `-${ev.amount}!` : `-${ev.amount}`, ev.superEff ? 'super' : 'dmg', ev.amount);
          if (ev.superEff) this.showTacticalCallout(ev.side, ev.slot, '약점!', 'weak');
          break;
        }

        case 'heal': {
          sfx.play('heal');
          const pos = this.isoPos(ev.side, ev.slot);
          this.vfx.spawnHeal(pos.x, pos.y);
          this.showFloat(ev.side, ev.slot, `+${ev.amount}`, 'heal');
          break;
        }

        case 'shieldBlock': {
          if (this.landed.has(ev)) break;
          const pos = this.isoPos(ev.side, ev.slot);
          if (ev.slot === this.state.p[ev.side].masterSlot) this.spawnHeroWardDome(pos);
          this.vfx.spawnWardCrest(pos.x, pos.y, 'light');
          sfx.play('shield');
          this.showFloat(ev.side, ev.slot, '방어!', 'info');
          break;
        }

        case 'freeze': {
          const vines = this.vineHeld.has(this.state.p[ev.side].board[ev.slot]?.uid ?? -2);
          if (!this.vfxPlayed?.has(ev)) {
            this.vfxPlayed.add(ev);
            const pos = this.isoPos(ev.side, ev.slot);
            if (vines) this.vfx.spawnRootSnare(pos.x, pos.y);
            else this.vfx.spawnIceShatter(pos.x, pos.y, false);
          }
          this.showTacticalCallout(ev.side, ev.slot, vines ? '뿌리에 묶였어요!' : '얼었어요!', vines ? 'forest' : 'ice');
          break;
        }

        case 'buff': {
          const pos = this.isoPos(ev.side, ev.slot);
          const key = `${ev.side}:${ev.slot}`;
          const rawTxt = ev.text ?? '';
          const txt = rawTxt.replace(/\bATK\b/g, '공격력').replace(/\bHP\b/g, '체력');
          if (txt === '속박') {
            if (!this.vfxPlayed?.has(ev) && !this.snaredSlots?.has(key)) {
              this.vfxPlayed?.add(ev);
              this.snaredSlots?.add(key);
              this.vfx.spawnRootSnare(pos.x, pos.y);
            }
            sfx.play('trap');
            this.showTacticalCallout(ev.side, ev.slot, '속박!', 'forest');
          } else if (txt.includes('매설') || txt.includes('포자')) {
            this.snaredSlots?.add(key);
            sfx.play('trap');
            this.vfx.spawnRootSnare(pos.x, pos.y);
            this.showTacticalCallout(ev.side, ev.slot, txt.includes('지뢰') ? '포자덫 폭발!' : '포자덫 매설!', 'forest');
          } else if (
            rawTxt.includes('ATK -') ||
            txt.includes('공격력 -') ||
            txt.includes('갈취') ||
            txt.includes('약화') ||
            txt.includes('강탈') ||
            txt.includes('소울 -') ||
            txt.includes('해류 -')
          ) {
            sfx.play('spell');
            this.vfx.spawnCastCircle(pos.x, pos.y, 'dark');
            this.showTacticalCallout(ev.side, ev.slot, txt, 'undead');
          } else if (txt === '맹독') {
            sfx.play('trap');
            this.vfx.spawnCastCircle(pos.x, pos.y, 'dark');
            this.spawnPoisonBubbles(pos);
            this.showTacticalCallout(ev.side, ev.slot, '맹독!', 'undead');
          } else if (txt.startsWith('화상') || txt === '염폭!') {
            sfx.play('hit');
            this.vfx.spawnCastCircle(pos.x, pos.y, 'fire');
            this.showTacticalCallout(ev.side, ev.slot, txt, 'fire');
          } else if (txt.includes('왕의 교대')) {
            sfx.play('shield');
            this.vfx.spawnWardCrest(pos.x, pos.y, 'light');
            this.showTacticalCallout(ev.side, ev.slot, txt, 'light');
          } else if (txt === '보호막' || txt.startsWith('결계') || txt === '빙갑 수비') {
            sfx.play('shield');
            this.vfx.spawnWardCrest(pos.x, pos.y, txt === '빙갑 수비' ? 'water' : 'light');
            this.showTacticalCallout(ev.side, ev.slot, txt, txt === '빙갑 수비' ? 'ice' : 'light');
          } else {
            sfx.play('heal');
            this.vfx.spawnHeal(pos.x, pos.y);
            if (txt.startsWith('성장')) {
              this.showTacticalCallout(ev.side, ev.slot, '성장 +1', 'forest');
            } else if (txt === '성광 보호막') {
              this.showTacticalCallout(ev.side, ev.slot, '성광 수호!', 'light');
            } else if (txt === '기동 재충전') {
              this.showTacticalCallout(ev.side, ev.slot, '기동 재충전!', 'tactical');
            } else {
              // The same boon on several figures at once (a 결전 rally): the words once, then only the numbers on the
              // others, so the labels never pile up and get cut
              const word = txt || '강화';
              if (buffWords.has(word)) {
                const nums = word.match(/^[+-]\d+(?:\s*\/\s*[+-]?\d+)?/)?.[0];
                if (nums) this.showFloat(ev.side, ev.slot, nums, 'info');
              } else {
                buffWords.add(word);
                this.showFloat(ev.side, ev.slot, word, 'info');
              }
            }
          }
          break;
        }

        case 'death': {
          let calledOut = false;
          let dustDone = false;
          const def = getCard(ev.cardId);
          if (ev.side === 0 && !def.tokenOnly && !ev.ephemeral) this.playerAllyDeaths++;
          const pos = this.isoPos(ev.side, ev.slot);
          const isMasterSlot = ev.slot === this.state.p[ev.side].masterSlot;
          const isBossUnit = Boolean(bossScene(def.motif));
          if (parallelNonBossFall && !isMasterSlot && !isBossUnit) {
            if (!parallelFallDone) {
              parallelFallDone = true;
              const animatedDeaths = nonBossDeaths.filter(d => this.windTime(d.side, d.slot) > 0);
              if (animatedDeaths.length > 0) {
                const foeFalls = animatedDeaths.filter(d => d.side === 1);
                for (const d of foeFalls) {
                  koCalled.add(`${d.side}:${d.slot}`);
                  // Three or more at once get one big "N체 격파!" instead of a pill on every tile
                  if (foeFalls.length < 3) this.showTacticalCallout(1, d.slot, '격파!', 'weak');
                }
                if (foeFalls.length >= 3 && this.battleShell) {
                  const front = this.isoPos(1, 1);
                  const ko = this.overlay('bt-ko is-multi', this.pace(600, 1000), { x: front.x, y: front.y + 30 });
                  ko.style.animationDelay = `${this.pace(80, 160)}ms`;
                  ko.textContent = `${foeFalls.length}체 격파!`;
                  if (this.fastMode) ko.style.animationDuration = '600ms';
                }
                await this.killFlash(animatedDeaths.filter(d => d.side === 1));
                for (const d of animatedDeaths) this.setPose(d.side, d.slot, 'fall');
                await this.delay(320);
                // A fallen figure is taken off, never stood back up for a moment before it vanishes
                for (const d of animatedDeaths) {
                  this.dying.delete(this.arrivalKey(d.side, d.slot));
                  if (!this.state.p[d.side].board[d.slot]) this.getCellEl(d.side, d.slot)?.querySelector('.sd-unit')?.remove();
                  else this.setPose(d.side, d.slot, 'idle');
                }
              }
            }
          } else if (this.windTime(ev.side, ev.slot) && !isMasterSlot) {
            if (ev.side === 1) {
              calledOut = true;
              this.showTacticalCallout(ev.side, ev.slot, '격파!', 'weak', isBossUnit || (def.tier ?? 1) >= 3);
              await this.killFlash([ev]);
            }
            this.setPose(ev.side, ev.slot, 'fall');
            if (isBossUnit || (def.tier ?? 1) >= 3) {
              // A giant plays its whole fall: it buckles, hits the ground with a shake on the impact frame,
              // lies still for a moment, then sinks away in its dust cloud (no bright flash on the way out)
              const giantFu = this.getCellEl(ev.side, ev.slot)?.querySelector<HTMLElement>('.field-unit.moves');
              const fallMs = this.fastMode ? 600 : 1000;
              if (giantFu) giantFu.style.animationDuration = `${fallMs}ms`;
              const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
              if (giantFu) await sleep(Math.round(fallMs * 0.33));
              this.triggerShake('heavy');
              this.spawnGiantDust(pos);
              await this.hitStop(90);
              await sleep(giantFu ? Math.round(fallMs * 0.45) : this.fastMode ? 70 : 250);
              this.getCellEl(ev.side, ev.slot)?.querySelector('.sd-unit')?.classList.add('is-ko', 'ko-soft');
              this.vfx.spawnDeathDissolve(pos.x, pos.y, def.el, true);
              dustDone = true;
              await this.delay(260);
              this.dying.delete(this.arrivalKey(ev.side, ev.slot));
              if (!this.state.p[ev.side].board[ev.slot]) this.getCellEl(ev.side, ev.slot)?.querySelector('.sd-unit')?.remove();
              else this.setPose(ev.side, ev.slot, 'idle');
            } else {
              // A small figure falls while the fight moves on: the move does not wait for the fall to finish
              dustDone = true;
              const side = ev.side;
              const slot = ev.slot;
              this.fallen.add(`${side}:${slot}`);
              window.setTimeout(() => {
                if (this.destroyed) return;
                this.fallen.delete(`${side}:${slot}`);
                this.dying.delete(this.arrivalKey(side, slot));
                if (!this.state.p[side].board[slot]) this.getCellEl(side, slot)?.querySelector('.sd-unit')?.remove();
                else this.setPose(side, slot, 'idle');
                this.vfx.spawnDeathDissolve(pos.x, pos.y, def.el, false);
              }, this.pace(100, 260));
            }
          }
          const giant = isBossUnit || (def.tier ?? 1) >= 3;
          if (!dustDone) {
            if (giant) this.spawnGiantDust(pos);
            this.vfx.spawnDeathDissolve(pos.x, pos.y, def.el, giant);
          }
          sfx.play('kill');
          // Every rival figure I take down gets the callout; my own losses stay quieter
          if (ev.side === 1) {
            this.triggerShake((def.tier ?? 1) >= 2 ? 'heavy' : 'md');
            if (!calledOut && !koCalled.has(`${ev.side}:${ev.slot}`)) {
              koCalled.add(`${ev.side}:${ev.slot}`);
              this.showTacticalCallout(ev.side, ev.slot, '격파!', 'weak', giant);
            }
          } else {
            this.triggerShake((def.tier ?? 1) >= 2 ? 'md' : 'sm');
          }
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
          this.showCutin(`${def.name} 부활`, 'normal', 820);
          this.showTacticalCallout(ev.side, ev.slot, '부활!', 'undead');
          break;
        }

        case 'deckOut': {
          if (ev.side === 0) this.playerDeckOuts++;
          const mSlot = this.state.p[ev.side].masterSlot;
          this.triggerShake('sm');
          this.showTacticalCallout(ev.side, mSlot, `카드가 없어요 -${ev.amount}`, 'undead');
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 카드가 없어 체력 -${ev.amount}`);
          break;
        }

        case 'collapse': {
          const mSlot = this.state.p[ev.side].masterSlot;
          this.showTacticalCallout(ev.side, mSlot, `전장 과열 -${ev.amount}`, 'fire');
          this.pushLog(`${ev.side === 0 ? '나' : '상대'}: 싸움이 길어져 체력 -${ev.amount}`);
          break;
        }

        case 'terrainFx': {
          const tDef = TERRAIN_DEFS[ev.terrain];
          this.pushLog(`[지형 · ${tDef.name}] ${ev.text}`);
          break;
        }

        case 'masterUltimate': {
          const m = MASTERS[ev.masterId];
          if (ev.side === 0) this.playerUltUsed = true;
          this.message = `${m.ultName}!`;
          this.pushLog(`${ev.side === 0 ? '아군' : '적'} 결전 기술 ${m.ultName}`);
          break;
        }

        case 'bossIntent': {
          sfx.play('trap');
          if (this.guardian) this.guardian.call();
          // The red band says what is coming; the line above only points at the red tiles
          this.message = '빨간 칸을 보세요. 다음 차례에 공격이 떨어져요';
          this.pushLog(`[예고] ${ev.name}: ${ev.text}`);
          this.render();
          if (!this.guardian) this.setPose(1, this.state.p[1].masterSlot, 'call');
          await this.delay(this.fastMode ? 280 : 520);
          if (!this.guardian) this.setPose(1, this.state.p[1].masterSlot, 'idle');
          break;
        }

        case 'bossStrike': {
          if (ev.slots.includes(this.state.p[0].masterSlot)) this.bossHitsOnMe++;
          if (ev.move === 'roots') for (const s of ev.slots) this.vineHeld.add(this.state.p[0].board[s]?.uid ?? -1);
          this.sayNow(`${ev.name}!`);
          // The move is named as the boss winds up, not after the blow. Low on a phone: the boss above and the struck tiles stay in view
          // Starts after a "상대 차례" band still on screen, so the two never overlap
          // Waits for a "상대 차례" band still on screen (up to 0.4 s), so the move never goes off under it without a long blank
          for (let w = 0; w < 2 && this.battleShell?.querySelector('.turn-banner:not(.end-word)'); w++) await this.delay(100);
          // A band still up is taken off, so it and the move's name are never on screen together
          this.battleShell?.querySelectorAll('.turn-banner:not(.end-word)').forEach(el => el.remove());
          this.bannerFree = 0;
          this.showCutin(ev.text, 'trap', 950, 'low');
          const bossSlot = this.state.p[1].masterSlot;
          const landBossMoves = !this.guardian && !!this.getCellEl(1, bossSlot)?.querySelector('.field-unit.moves');
          if (this.guardian) {
            // The full swing plays before the blow lands
            const releaseMs = this.guardian.attack(460);
            // The effect starts as the swing comes down, not after it has fully settled
            await this.beat(this.fastMode ? releaseMs * 0.45 : (releaseMs * 0.75) / NORMAL_PACE);
          } else if (landBossMoves) {
            // A land guardian winds up with its drawn frames, so the move comes from its body, not from nowhere.
            // A dragon on a phone keeps the wind-up: its drawn breath points sideways there
            this.setPose(1, bossSlot, 'wind');
            await this.motionDelay(this.fastMode ? 160 : 210);
            if (!(this.cfg.enemySprite === 'dragon' && this.layoutMode === 'portrait')) this.setPose(1, bossSlot, 'strike');
          }
          sfx.play('superHit');
          this.triggerShake('heavy');
          this.pushLog(`${ev.name}: ${ev.text}`);
          const kingPos = this.isoPos(1, this.state.p[1].masterSlot);
          const targets = ev.slots.map(s => this.isoPos(0, s));
          await playFinalBossSkillVfx(this.vfx, ev.move, kingPos, targets, this.fastMode);
          this.heldIntent = null;
          // A warned tile left empty is a good read by the player: say so
          let missed = ev.slots.some(s => isOccupied(this.preActionState?.p[0] ?? this.state.p[0], s));
          for (const s of ev.slots) {
            if (isOccupied(this.preActionState?.p[0] ?? this.state.p[0], s)) this.playBodyAnim(0, s, 'anim-hit');
            else if (!missed) {
              missed = true;
              this.showNote(0, s, '피했어요!');
            }
          }
          await this.hitStop(80);
          if (landBossMoves) this.setPose(1, bossSlot, 'idle');
          await this.delay(this.fastMode ? 120 : 200);
          break;
        }

        case 'bossPhase2': {
          sfx.play('summonUR');
          this.triggerShake('heavy');
          // The change of shape comes first, then the band, so eyes are on the boss when it transforms
          const growMs = this.guardian?.rage() ?? 0;
          if (!this.guardian) {
            // A land guardian's rage shows on its body: it swells, then settles a little smaller, with two red pulses
            const bossPos = this.isoPos(1, this.state.p[1].masterSlot);
            const body = this.getCellEl(1, this.state.p[1].masterSlot)?.querySelector<HTMLElement>('.sd-body');
            body?.animate?.(
              [{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.35 }, { transform: 'scale(1.04)', offset: 0.7 }, { transform: 'scale(1)' }],
              { duration: this.pace(300, 520), easing: 'cubic-bezier(.2, 1.4, .4, 1)' }
            );
            this.vfx.spawnCastCircle(bossPos.x, bossPos.y, 'fire');
            window.setTimeout(() => !this.destroyed && this.vfx.spawnCastCircle(bossPos.x, bossPos.y, 'fire'), this.pace(200, 380));
            await this.beat(this.fastMode ? 260 : 420);
          }
          // Let the change of shape finish before the band comes up
          if (this.guardian) await this.beat(this.fastMode ? growMs * 0.6 : growMs / NORMAL_PACE + 150);
          this.showBossPhase2Cutin(ev.bossName, ev.text);
          this.message = `${josa(ev.bossName, '이', '가')} 분노했어요!`;
          this.pushLog(`[2페이즈 각성] ${ev.bossName}: ${ev.text}`);
          this.render();
          await this.delay(this.fastMode ? 480 : 920);
          break;
        }

        case 'win':
          sfx.play(ev.winner === 0 ? 'victory' : 'defeat');
          this.message = ev.winner === 0 ? '이겼어요!' : ev.winner === -1 ? '비겼어요' : '졌어요';
          if (ev.winner !== -1) {
            const line = this.domLayer.querySelector('.scm-yellow-msg');
            if (line) line.textContent = this.message;
            if (ev.winner === 0) this.setPose(0, this.state.p[0].masterSlot, 'win');
            const down = ev.winner === 0 ? 1 : 0;
            // The rival who beat me answers with a small 2u bob (giants and the stag king keep their own stance)
            if (down === 0) {
              const rival = this.getCellEl(1, this.state.p[1].masterSlot)?.querySelector('.sd-unit');
              if (rival && !rival.classList.contains('is-boss')) rival.classList.add('is-winning');
            }
            // The fight is over: the warned tiles of a boss move that will never come stop blinking
            this.state.bossIntent = null;
            this.heldIntent = null;
            this.domLayer.querySelectorAll('.dia-danger').forEach(el => el.classList.remove('dia-danger'));
            this.domLayer.querySelectorAll('.warn-tag').forEach(el => el.remove());
            this.domLayer.querySelectorAll('.is-warned').forEach(el => el.classList.remove('is-warned'));
            this.domLayer.querySelector('.bt-alert.is-warn')?.remove();
            if (down === 1 && this.guardian) {
              const fallMs = this.guardian.fall() / (this.fastMode ? 1 : NORMAL_PACE);
              await this.beat(Math.max(0, fallMs - 200));
              // His last moment: he scatters into dust and soul sparks instead of only lying down like any boss
              const kingAt = this.isoPos(1, this.state.p[1].masterSlot);
              this.spawnGiantDust(kingAt);
              this.vfx.spawnDeathDissolve(kingAt.x, kingAt.y - 6, 'dark', true);
              playFactionHit(this.vfx, 'undead', kingAt, true, 1, this.fastMode);
              this.triggerShake('heavy');
              void this.hitStop(90);
              await this.beat(450);
              // The last fight ends in light: it spreads from where he stood, with his name, before the result comes up
              const dawn = this.overlay('bt-dawn', 5000, kingAt);
              dawn.innerHTML = `<b>${josa(this.cfg.enemyName, '을', '를')} 쓰러뜨렸어요</b><span>최후의 승리</span>`;
              sfx.play('cineBoom');
              await this.beat(1900);
            }
            else if (this.windTime(down, this.state.p[down].masterSlot)) {
              const downAt = this.isoPos(down, this.state.p[down].masterSlot);
              this.setPose(down, this.state.p[down].masterSlot, 'fall');
              // A giant rival hero (a land guardian) also sinks and fades, so it never stays standing over its defeat
              const giant = down === 1 && Boolean(this.cfg.enemySprite && (SPRITE_HEIGHT[this.cfg.enemySprite] ?? 50) > 70);
              if (!giant) this.spawnHeroKoBurst(downAt);
              // Every beaten hero sinks away in a burst of dust after the fall, instead of lying still before the result
              // My own beaten hero lies still for a moment after the whole fall before fading to grey
              await this.beat(giant ? 380 : down === 0 ? 720 : 340);
              // A giant sinks into its dust without the bright start of a hero's fade (that lit the red dragon up pink)
              this.getCellEl(down, this.state.p[down].masterSlot)?.querySelector('.sd-unit')?.classList.add('is-ko', ...(down === 0 ? ['ko-lose'] : giant ? ['ko-soft'] : []));
              if (giant) this.spawnGiantDust(downAt);
              this.vfx.spawnDeathDissolve(downAt.x, downAt.y, this.state.p[down].el, true);
              await this.beat(giant ? 520 : 300);
            } else {
              // Heroes without a fall motion sink and fade, so a beaten hero never stays standing
              const downAt = this.isoPos(down, this.state.p[down].masterSlot);
              this.spawnHeroKoBurst(downAt);
              this.getCellEl(down, this.state.p[down].masterSlot)?.querySelector('.sd-unit')?.classList.add('is-ko');
              await this.beat(800);
            }
            // A short look at my hero's landing win pose, then one big word before the result screen
            if (down === 1) await this.beat(260);
            // The last boss already ended in light with his own words: no second ribbon over the empty board
            const word = document.createElement('div');
            word.className = `turn-banner end-word ${down === 1 ? 'me' : 'opp'}`;
            word.textContent = down === 1 ? '승리' : '패배';
            if (!(down === 1 && this.guardian)) {
              this.battleShell.appendChild(word);
              await this.beat(down === 1 ? 600 : 800);
              word.remove();
            }
          }
          // Left mid-animation: the fight is settled by whoever left, never twice
          if (this.destroyed) return;
          this.reportFinish(ev.winner);
          break;
      }
    }
    if (this.preActionState) {
      for (const sSide of [0, 1] as const) {
        for (let sl = 0; sl < 6; sl++) {
          const key = `${sSide}:${sl}`;
          if (!this.snaredSlots.has(key) && !isSlotRooted(this.preActionState.p[sSide], sl) && isSlotRooted(this.state.p[sSide], sl)) {
            this.snaredSlots.add(key);
            const pos = this.isoPos(sSide, sl);
            this.vfx.spawnRootSnare(pos.x, pos.y);
          }
        }
      }
    }
    this.arriving.clear();
    // The move's events have played: statuses may now show as they are
    if (this.heldStatus) {
      this.heldStatus = null;
      if (!this.destroyed && this.domLayer) this.render();
    }
  }

  /** Settles the fight once: the game's own record, rewards and the result screen's numbers */
  private reportFinish(winner: number | null): void {
    if (!this.finishReported) {
      this.finishReported = true;
      if (!this.reviveUsed) localStorage.setItem('card_road_fights', String(++fightsSeen));
      this.rewardSummary = this.cfg.onFinish({
        revived: this.reviveUsed,
        won: winner === 0,
        draw: winner === -1,
        turns: this.state.turnNo,
        stage: this.cfg.stage,
        telemetry: {
          roundsElapsed: getRoundNo(this.state.turnNo),
          playerHp: Math.max(0, this.state.p[0].hp),
          playerMaxHp: this.state.p[0].maxHp,
          playerSpellsCast: this.playerSpellsCast,
          playerAllyDeaths: this.playerAllyDeaths,
          playerMasterSkillUsed: this.playerMasterSkillUsed,
          playerSkillUses: this.playerSkillUses,
          playerUltUsed: this.playerUltUsed,
          playerSacSummons: this.playerSacSummons,
          playerMaster: this.cfg.playerMaster,
          playerHighTierSummoned: this.playerHighTierSummoned,
        },
      });
      this.baseRewardGold = Math.max(0, (this.rewardSummary?.rewardGold ?? 0) - (this.rewardSummary?.equipRefundGold ?? 0));
      this.resultAdNote = '';
    }
  }

  /** A move, guarded: an error in its animation unlocks the board instead of freezing the fight, then is reported */
  /** Tutorial lessons already learned in gates 1-2 (kept across both gates, so a done move is never asked again) */
  private tutoDone(): Record<string, boolean> {
    try {
      return JSON.parse(localStorage.getItem('card_road_tuto_done') ?? '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  }

  private markTuto(key: string) {
    // The element lesson goes on past gates 1-2: their decks do not always give a strong hit to try
    if (!this.cfg.tutorialGuideStage && !this.cfg.coachGate && key !== 'element') return;
    const done = this.tutoDone();
    if (done[key]) return;
    done[key] = true;
    try {
      localStorage.setItem('card_road_tuto_done', JSON.stringify(done));
    } catch {
      /* storage full or blocked: the hint may simply come once more */
    }
  }

  private noteTutorialAction(action: Action) {
    if (action.type === 'attack' && predictAttack(this.state, 0, action.from, action.to).superEff) this.markTuto('element');
    if (!this.cfg.tutorialGuideStage && !this.cfg.coachGate) return;
    if (action.type === 'attack') {
      this.markTuto('attack');
    } else if (action.type === 'playCreature') {
      this.markTuto('summon');
      const tier = getCard(this.state.p[0].hand[action.handIdx] ?? '').tier ?? 1;
      if (tier >= 2) this.markTuto('sac');
    } else if (action.type === 'move') this.markTuto('move');
    else if (action.type === 'masterSkill') this.markTuto('skill');
    else if (action.type === 'masterUltimate') this.markTuto('ult');
    else if (action.type === 'endTurn') this.markTuto('end');
  }

  /** Any of my fighters can hit a rival it is strong against (1.5x) right now */
  private canStrongHit(): boolean {
    return this.strongHit() !== null;
  }

  /** The first such hit: who strikes whom */
  private strongHit(): { from: number; to: number } | null {
    for (const from of [0, 1, 2, 3, 4, 5]) {
      if (!canSlotAttack(this.state, 0, from)) continue;
      // Only a blow worth making is shown as the example: not one a shield swallows or one that costs the attacker its life
      const own = this.state.p[0];
      const life = from === own.masterSlot ? own.hp : own.board[from]?.hp ?? 0;
      const to = getAttackTargets(this.state, 0, from).find(t => {
        const hit = previewAttack(this.state, 0, from, t);
        return hit.superEff && !hit.shield && hit.dmg > 0 && hit.counter < life;
      });
      if (to !== undefined) return { from, to };
    }
    return null;
  }

  /** The element rule told with the two fighters on the board ("불꽃 임프(화염)로 …"), so it can be tried at once */
  private strongHitLine(): string {
    const hit = this.strongHit();
    if (!hit) return '';
    const [a, b] = ([[0, hit.from], [1, hit.to]] as const).map(([side, slot]) => {
      const P = this.state.p[side];
      if (slot === P.masterSlot) return { name: MASTERS[P.masterId].name.split(' ').pop() ?? '', el: MASTERS[P.masterId].el };
      const u = P.board[slot];
      return { name: u ? getCard(u.cardId).name : '', el: u ? getCard(u.cardId).el : MASTERS[P.masterId].el };
    });
    const [ea, eb] = [ELEMENTS[a.el].name, ELEMENTS[b.el].name];
    return `${ea}${josa(ea, '은', '는').slice(ea.length)} ${eb}에 강해요. ${a.name}${josaRo(a.name).slice(a.name.length)} ${b.name}${josa(b.name, '을', '를').slice(b.name.length)} 치면 1.5배예요`;
  }

  /** What picking a Lv.2/Lv.3 creature says: the sacrifice rule once in the tutorial, and the soul way when no one can be offered */
  private highTierLine(id: string, tier: number, dragging: boolean): string {
    const extra = soulSummonExtra(tier);
    const soulOk = this.canSoulSummon(id, tier);
    const hasOwn = this.state.p[0].board.some(Boolean);
    let intro = '';
    if (this.cfg.tutorialGuideStage && tier === 2 && !this.tutoDone().lv2Told) {
      this.markTuto('lv2Told');
      intro = 'Lv.2는 내 생물 하나를 바쳐서 불러요. ';
    }
    if (!hasOwn && soulOk) return `${intro}바칠 생물이 없으면 소울을 ${extra} 더 내고 빈 칸에 불러요`;
    const soul = soulOk ? ` 빈 칸은 소울 +${extra}` : '';
    if (tier === 2) return `${intro}${dragging ? '제물 칸에 놓거나 눌러 소환하세요.' : '제물로 바칠 내 생물 위로 끌어 놓아요.'}${soul}`;
    return dragging ? `제물 칸에 놓거나 눌러 소환하세요.${soul}` : `제물 위로 끌어 놓아요. 생물 셋이 필요해요(Lv.2는 둘로 쳐요).${soul}`;
  }

  // ---------- The pointing hand ----------
  private coach: CoachLayer | null = null;
  private coachTimer = 0;
  private coachPassed = new Set<string>();
  private coachTurn = -1;
  private coachTouch = 0;
  private coachHeld = false;

  private coachNow(): CoachStep | null {
    if (!this.cfg.coachGate || this.busy || this.opening || this.modalCardId || this.battleMenu || this.confirmExit || this.speedAsk || this.showLog) return null;
    if (this.sel.kind === 'swap' || this.sel.kind === 'move' || (this.sel.kind === 'hand' && this.sel.sacPicked.length)) return null;
    if (this.coachTurn !== this.state.turnNo) {
      this.coachTurn = this.state.turnNo;
      this.coachPassed.clear();
      this.coachTouch = performance.now();
    }
    return coachStep(this.state, {
      done: this.tutoDone(),
      passed: this.coachPassed,
      gate: this.cfg.coachGate,
      idle: performance.now() - this.coachTouch > (this.cfg.coachGate <= 2 ? 6000 : 12000),
      hand: this.sel.kind === 'hand' ? this.sel.handIdx : null,
      unit: this.sel.kind === 'unit' ? this.sel.slot : null,
      ultPicked: this.isUltSel(),
      skillPicked: this.isSkillSel(),
    });
  }

  private tickCoach() {
    if (!this.coach || this.destroyed) return;
    // Out of the way while a finger is down, and while "내 차례" is still up
    if (this.coachHeld || this.battleShell.querySelector('.turn-banner, .bt-vs, .cutin-banner')) return this.coach.hide();
    this.coach.show(this.coachNow(), s => this.coachSpot(s), this.shellSize);
  }

  private coachSpot(s: CoachSpot): { x: number; y: number; w: number; h: number; px: number; py: number } | null {
    const shell = this.battleShell.getBoundingClientRect();
    if ('slot' in s) {
      const at = this.isoPos(s.side, s.slot);
      const cx = (at.x / 100) * this.shellSize.w;
      const cy = (at.y / 100) * this.shellSize.h;
      const u = this.px;
      const stands = isOccupied(this.state.p[s.side], s.slot);
      // Heroes are drawn larger than creatures: the light takes in the whole figure and its numbers
      const hero = s.slot === this.state.p[s.side].masterSlot;
      const w = (hero && s.side === 1 ? 72 : stands ? 56 : 46) * u;
      const top = cy - (hero && s.side === 1 ? 70 : stands ? 52 : 14) * u;
      return { x: cx - w / 2, y: top, w, h: cy + (stands ? 22 : 16) * u - top, px: cx, py: cy - (stands ? 16 * u : 0) };
    }
    const el = 'hand' in s ? this.domLayer.querySelector<HTMLElement>(`[data-hand-idx="${s.hand}"]`) : this.domLayer.querySelector<HTMLElement>(`.bt-bar [data-act="${s.act}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    // A tucked card is pointed at on the strip the next one leaves open
    const next = 'hand' in s ? el.nextElementSibling?.getBoundingClientRect() : undefined;
    const w = next && next.left > r.left && next.left < r.right ? next.left - r.left : r.width;
    const x = r.left - shell.left;
    const y = r.top - shell.top;
    return { x: x - 3, y: y - 3, w: w + 6, h: r.height + 6, px: x + w / 2, py: y + r.height * 0.42 };
  }

  private startCoach() {
    if (!this.cfg.coachGate) return;
    this.coach = new CoachLayer(this.battleShell);
    this.coachTouch = performance.now();
    this.battleShell.addEventListener('pointerdown', () => {
      this.coachHeld = true;
      this.coachTouch = performance.now();
      this.coach?.hide();
    });
    window.addEventListener('pointerup', this.coachUp);
    window.addEventListener('pointercancel', this.coachUp);
    this.coachTimer = window.setInterval(() => this.tickCoach(), 200);
  }
  private coachUp = () => {
    this.coachHeld = false;
  };

  /** A must-do step is waiting and this move would skip it: nothing happens but the hand jumping */
  private coachRefuses(action: Action): boolean {
    const step = this.coachNow();
    if (!coachBlocks(step, action)) {
      if (step && !step.forced) this.coachPassed.add(step.key);
      return false;
    }
    sfx.play('click');
    this.sel = { kind: 'none' };
    this.message = step!.key === 'summon' ? '먼저 생물을 한 장 내 보세요' : '먼저 한 번 공격해 보세요';
    this.render();
    this.tickCoach();
    this.coach?.nudge();
    return true;
  }

  private async executePlayerAction(action: Action) {
    if (this.coachRefuses(action)) return;
    this.noteTutorialAction(action);
    try {
      await this.runPlayerAction(action);
    } catch (err) {
      this.recoverAfterError();
      throw err;
    }
  }

  /** After a failed animation: the rules already moved on, so the board is unlocked and redrawn from the state */
  private recoverAfterError(): void {
    if (this.destroyed) return;
    this.pending.clear();
    this.preActionState = null;
    if (this.state.winner === null && this.state.cur === 1) applyAction(this.state, { type: 'endTurn' }, true);
    // The fight ended while the error struck: settle it, so the result screen (and the way out) appears
    if (this.state.winner !== null && !this.finishReported) this.reportFinish(this.state.winner);
    this.busy = false;
    this.render();
  }

  private async runPlayerAction(action: Action) {
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return;
    // Any move ends a pending second-tap question: the board it asked about has changed
    this.endAsk = false;
    this.redrawAsk = -1;
    this.busy = true;
    // A move made while "내 차례" still shows clears it, so the banner never covers the move
    this.battleShell?.querySelectorAll('.turn-banner.me').forEach(el => el.remove());
    this.sel = { kind: 'none' };
    this.message = this.idleHint();
    this.render();

    const before = structuredClone(this.state);
    this.preActionState = before;
    this.shatteredSlots.clear();
    this.snaredSlots.clear();
    if (action.type === 'redraw' && action.handIdx >= 0 && action.handIdx < this.prevHandSnapshot.length) {
      this.prevHandSnapshot[action.handIdx] = '__SWAP__';
      this.handDealStates[action.handIdx] = null;
    } else if (
      (action.type === 'playCreature' || action.type === 'playSpell' || action.type === 'setTrap' || action.type === 'playLand') &&
      action.handIdx >= 0 &&
      action.handIdx < this.prevHandSnapshot.length
    ) {
      this.prevHandSnapshot.splice(action.handIdx, 1);
      this.handDealStates.splice(action.handIdx, 1);
    }
    const events = applyAction(this.state, action, true);
    await this.stageBlow(action, before, events);
    if (this.destroyed) return;
    await this.playPreActionChoreography(action, before, events);
    this.cardDropOrigin = null;
    if (this.destroyed) return;
    this.holdDamage(events);

    this.hideArrivals(events, before);
    this.render();
    const ending = events.filter(e => e.kind === 'win');
    await this.handleEvents(events.filter(e => e.kind !== 'win'));
    await this.settleBlow(action, before, events);
    await this.handleEvents(ending);
    this.preActionState = null;
    if (this.destroyed) return;
    this.pending.clear();
    this.busy = false;
    this.render();

    if (this.state.winner !== null) return;

    if ((this.state.cur as 0 | 1) === 1) {
      await this.runAiTurn();
    }
  }

  private async runAiTurn() {
    try {
      await this.playAiTurn();
    } catch (err) {
      this.recoverAfterError();
      throw err;
    }
  }

  /** Gates 1 and 2 teach: once the rival has two (then three) creatures out, it stops spending souls and only fights */
  private aiView(): GameState {
    const cap = this.cfg.tutorialGuideStage ? this.cfg.tutorialGuideStage + 1 : this.cfg.foeCreatureCap;
    if (!cap || this.state.p[1].board.filter(Boolean).length < cap) return this.state;
    const st = structuredClone(this.state);
    st.p[1].mana = 0;
    return st;
  }

  private async playAiTurn() {
    this.busy = true;
    this.sel = { kind: 'none' };
    this.message = '상대 차례예요';
    this.render();
    if (this.guardian && !this.kingCalled) {
      this.kingCalled = true;
      // The king tosses his antlers and the candles flare before he commands
      this.guardian.call();
      const at = this.isoPos(1, this.state.p[1].masterSlot);
      playFactionHit(this.vfx, 'undead', { x: at.x, y: at.y - 6 }, true, -1, this.fastMode);
      sfx.play('sacrifice');
      await this.delay(340);
    }
    await this.delay(220);

    let guard = 0;
    const foeTurnStart = performance.now();
    while (!this.destroyed && this.state.winner === null && this.state.cur === 1 && guard++ < 25) {
      const action = chooseAiAction(this.aiView(), this.cfg.difficulty);
      const line = this.domLayer.querySelector('.scm-yellow-msg');
      if (line) line.textContent = '상대 차례예요';
      const before = structuredClone(this.state);
      this.preActionState = before;
      this.shatteredSlots.clear();
      this.snaredSlots.clear();
      const mySlot = before.p[0].masterSlot;
      const events = applyAction(this.state, action, true);
      const striker = action.type === 'attack' ? before.p[1].board[action.from] : null;
      if (striker) for (const e of events) if (e.kind === 'dmg' && e.side === 0 && e.slot === mySlot) this.hurtBy.set(striker.cardId, (this.hurtBy.get(striker.cardId) ?? 0) + e.amount);
      if (action.type !== 'endTurn') {
        await this.stageBlow(action, before, events);
        if (this.destroyed) return;
        await this.playPreActionChoreography(action, before, events);
        if (this.destroyed) return;
      }
      this.holdDamage(events);
      this.hideArrivals(events, before);
      this.render();
      const ending = events.filter(e => e.kind === 'win');
      await this.handleEvents(events.filter(e => e.kind !== 'win'));
      await this.settleBlow(action, before, events);
      await this.handleEvents(ending);
      this.preActionState = null;
      if (this.destroyed) return;
      this.pending.clear();
      if (action.type === 'endTurn') break;
      // A short breath between the rival's moves, so each one can be followed; halved once the turn runs long
      await this.delay(performance.now() - foeTurnStart > 5000 ? 200 : 480);
    }

    if (!this.destroyed && this.state.winner === null && this.state.cur === 1) {
      const before = structuredClone(this.state);
      this.preActionState = before;
      this.shatteredSlots.clear();
      this.snaredSlots.clear();
      const endEvs = applyAction(this.state, { type: 'endTurn' }, true);
      this.holdDamage(endEvs);
      this.hideArrivals(endEvs, before);
      this.render();
      await this.handleEvents(endEvs);
      this.preActionState = null;
      this.pending.clear();
    }

    this.busy = false;
    if (!this.destroyed && this.state.winner === null) {
      this.message = this.idleHint();
      this.render();
    } else if (!this.destroyed) {
      this.render();
    }
  }

  private isSkillSel(): boolean {
    return this.sel.kind === 'masterSkill' || this.sel.kind === 'skill';
  }

  private isUltSel(): boolean {
    return this.sel.kind === 'masterUltimate' || this.sel.kind === 'ult';
  }

  /** Summoning and moving pick tiles; offering a sacrifice picks a figure, so bodies stay tappable. */
  private needsTiles(): boolean {
    if (this.sel.kind === 'move') return true;
    if (this.isSkillSel()) {
      const P0 = this.state.p[0];
      return P0.masterId === 'nox' && (P0.masterStyle ?? 'A') === 'A';
    }
    if (this.sel.kind !== 'hand') return false;
    const c = getCard(this.state.p[0].hand[this.sel.handIdx]);
    return c.type === 'creature' && (c.tier ?? 1) === 1;
  }

  private hideArrivals(events: GameEvent[], before: GameState) {
    this.heldIntent = events.some(e => e.kind === 'bossStrike') ? before.bossIntent ?? null : null;
    this.arriving.clear();
    this.dying.clear();
    // Statuses of figures already on the board stay as they were until the move's events have played
    this.heldStatus = new Map();
    for (const side of [0, 1] as const) {
      for (const u of before.p[side].board) {
        if (u) this.heldStatus.set(u.uid, { burn: u.burn, poison: u.poison, frozen: u.frozen, stunned: u.stunned, rooted: u.rooted });
      }
    }
    for (const e of events) {
      const unit = e.kind === 'death' ? before.p[e.side].board[e.slot] : null;
      if (e.kind === 'death' && unit && !this.state.p[e.side].board[e.slot] && hasFall(getCard(unit.cardId).motif)) this.dying.set(this.arrivalKey(e.side, e.slot), unit);
    }
    const hasBossPhase2 = events.some(e => e.kind === 'bossPhase2');
    for (const e of events) {
      if (e.kind !== 'summon') continue;
      if (['SR', 'UR'].includes(getCard(e.cardId).rarity) || (hasBossPhase2 && e.side === 1)) {
        this.arriving.add(this.arrivalKey(e.side, e.slot));
      }
    }
  }

  private isSameOwnedLand(cardId: string): boolean {
    return Boolean(this.state.land && this.state.land.owner === 0 && baseId(this.state.land.cardId) === baseId(cardId));
  }

  /** A big creature can be called onto an empty tile without a sacrifice by paying extra souls */
  private canSoulSummon(cardId: string, tier: number): boolean {
    return this.state.p[0].mana >= getEffectiveCardCost(this.state, 0, cardId) + soulSummonExtra(tier);
  }

  private resolveSpellTarget(cardId: string, side: 0 | 1, slot: number): { side: 0 | 1; slot: number } | null {
    const def = getCard(cardId);
    const tgts = getSpellTargets(this.state, 0, cardId);
    const tgtKind: TargetKind | undefined = def.spellFx?.tgt;
    if (tgtKind === 'enemyRow') {
      return tgts.find(t => t && t.side === side && (t.slot >= 3) === (slot >= 3)) ?? null;
    }
    if (tgtKind === 'enemyCol') {
      return tgts.find(t => t && t.side === side && t.slot % 3 === slot % 3) ?? null;
    }
    return tgts.find(t => t && t.side === side && t.slot === slot) ?? null;
  }

  private isValidSkillHighlightCell(side: 0 | 1, slot: number): boolean {
    const tgts = getMasterSkillTargets(this.state, 0);
    if (tgts.some(t => t !== null && t.side === side && t.slot === slot)) return true;
    const P0 = this.state.p[0];
    if (P0.masterId === 'sera' && (P0.masterStyle ?? 'A') === 'B') {
      return side === 1 && isOccupied(this.state.p[1], slot) && tgts.some(t => t !== null && t.side === 1 && t.slot % 3 === slot % 3);
    }
    return false;
  }

  private resolveSkillTarget(side: 0 | 1, slot: number): { side: 0 | 1; slot: number } | null {
    const tgts = getMasterSkillTargets(this.state, 0);
    const exact = tgts.find(t => t !== null && t.side === side && t.slot === slot);
    if (exact) return exact;
    const P0 = this.state.p[0];
    if (P0.masterId === 'sera' && (P0.masterStyle ?? 'A') === 'B' && side === 1 && isOccupied(this.state.p[1], slot)) {
      return tgts.find(t => t !== null && t.side === 1 && t.slot % 3 === slot % 3) ?? null;
    }
    return null;
  }

  private isValidUltHighlightCell(side: 0 | 1, slot: number): boolean {
    const tgts = getUltimateTargets(this.state, 0);
    if (this.state.p[0].masterId === 'kain') {
      return side === 1 && isOccupied(this.state.p[1], slot) && tgts.some(t => t !== null && t.side === 1 && t.slot % 3 === slot % 3);
    }
    return tgts.some(t => t !== null && t.side === side && t.slot === slot);
  }

  private resolveUltTarget(side: 0 | 1, slot: number): { side: 0 | 1; slot: number } | null {
    const tgts = getUltimateTargets(this.state, 0);
    if (this.state.p[0].masterId === 'kain') {
      if (side !== 1) return null;
      return tgts.find(t => t !== null && t.side === 1 && t.slot % 3 === slot % 3) ?? null;
    }
    return (tgts[0] as { side: 0 | 1; slot: number } | null | undefined) ?? null;
  }

  private ultInvalidTargetHint(): string {
    const P0 = this.state.p[0];
    const m = MASTERS[P0.masterId];
    if (P0.masterId === 'kain') {
      return `[${m.ultName}] 주황빛으로 표시된 적 세로줄을 눌러 주세요`;
    }
    if (P0.masterId === 'nox') {
      return `[${m.ultName}] 영혼을 부를 내 전장의 빈 칸이 필요해요`;
    }
    return `[${m.ultName}] ${m.ultDesc}`;
  }

  private skillInvalidTargetHint(): string {
    const P0 = this.state.p[0];
    const m = MASTERS[P0.masterId];
    const style = P0.masterStyle ?? 'A';
    const name = style === 'B' ? m.styleBName : m.skillName;
    if (P0.masterId === 'nox' && style === 'A') return `[${name}] 내 전장의 빈 칸을 눌러 주세요`;
    if ((P0.masterId === 'sera' && style === 'A') || (P0.masterId === 'roan' && style === 'A') || (P0.masterId === 'erin' && style === 'A')) {
      return `[${name}] 빛나는 내 주인공이나 아군 생물을 눌러 주세요`;
    }
    if ((P0.masterId === 'kain' && style === 'B') || (P0.masterId === 'nox' && style === 'B') || (P0.masterId === 'chloe' && style === 'A')) {
      return `[${name}] 적 주인공이 아닌 적 생물을 눌러 주세요`;
    }
    if (P0.masterId === 'erin' && style === 'B') {
      return `[${name}] 적 생물이나 적의 빈 칸을 눌러 주세요`;
    }
    return `[${name}] 주황빛으로 표시된 적 대상을 눌러 주세요`;
  }

  private isCardPlayableNow(handIdx: number): boolean {
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return false;
    const P = this.state.p[0];
    const id = P.hand[handIdx];
    const def = getCard(id);
    if (getEffectiveCardCost(this.state, 0, id) > P.mana) return false;
    if (def.type === 'creature') return getCreaturePlayOptions(this.state, 0, id).length > 0;
    if (def.type === 'spell') return getSpellTargets(this.state, 0, id).length > 0;
    if (def.type === 'trap') return P.traps.length < 2;
    if (def.type === 'land') return !this.isSameOwnedLand(id);
    return false;
  }

  /** Why a hand card cannot be played right now, in plain words */
  private unplayableReason(handIdx: number): string {
    const id = this.state.p[0].hand[handIdx];
    const def = getCard(id);
    const effCost = getEffectiveCardCost(this.state, 0, id);
    if (this.state.cur !== 0) return '상대 차례에는 낼 수 없어요';
    if (effCost > this.state.p[0].mana) return `소울이 ${effCost - this.state.p[0].mana}만큼 모자라요`;
    if (def.type === 'land' && this.isSameOwnedLand(id)) return '이미 같은 땅이에요';
    if (def.type === 'creature' && (def.tier ?? 1) >= 2)
      return (def.tier === 2 ? 'Lv.2는 내 생물 하나를 바치거나' : 'Lv.3은 내 생물 셋(Lv.2는 둘로 쳐요)\u2060을 바치거나') +
        ` 소울을 ${soulSummonExtra(def.tier ?? 2)} 더 내면 나와요`;
    if (def.type === 'creature') return '빈 칸이 없어요';
    if (def.type === 'trap') return '함정은 2장까지 놓을 수 있어요';
    return '지금은 쓸 곳이 없어요';
  }

  private pulseBusyHint() {
    const msg = this.domLayer.querySelector<HTMLElement>('.scm-yellow-msg');
    if (!msg) return;
    msg.classList.remove('busy-pulse');
    void msg.offsetWidth;
    msg.classList.add('busy-pulse');
    setTimeout(() => msg.classList.remove('busy-pulse'), 220);
  }

  private isSacPicking(): boolean {
    if (this.sel.kind !== 'hand') return false;
    const c = getCard(this.state.p[0].hand[this.sel.handIdx]);
    return c.type === 'creature' && (c.tier ?? 1) >= 2 && this.isCardPlayableNow(this.sel.handIdx);
  }

  private isSpellTargeting(): boolean {
    if (this.sel.kind !== 'hand') return false;
    const c = getCard(this.state.p[0].hand[this.sel.handIdx]);
    if (c.type !== 'spell' || !this.isCardPlayableNow(this.sel.handIdx)) return false;
    return getSpellTargets(this.state, 0, c.id)[0] !== null;
  }

  private handleHandClick(handIdx: number) {
    this.showLog = false;
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) {
      if (this.busy) this.pulseBusyHint();
      return;
    }
    const id = this.state.p[0].hand[handIdx];
    const def = getCard(id);
    sfx.play('click');

    if (this.sel.kind === 'hand' && this.sel.handIdx === handIdx) {
      if (tapToPlace && this.isCardPlayableNow(handIdx)) {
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
      this.message = this.unplayableReason(handIdx);
      if (def.type === 'land' && this.isSameOwnedLand(id) && getEffectiveCardCost(this.state, 0, id) <= this.state.p[0].mana) this.showCutin('이미 같은 땅이에요', 'normal', 950);
    } else if (def.type === 'creature') {
      if ((def.tier ?? 1) >= 2) this.message = this.highTierLine(id, def.tier ?? 1, false);
      else this.message = '초록 칸으로 끌어 놓거나 초록 칸을 누르면 소환돼요';
    } else if (def.type === 'trap') {
      this.message = '전장 위로 끌어 놓거나 함정 놓기를 누르세요';
    } else if (def.type === 'land') {
      this.message = '전장 위로 끌어 놓거나 땅 바꾸기를 누르세요';
    } else {
      const tgts = getSpellTargets(this.state, 0, id);
      const tgtKind = def.spellFx?.tgt;
      this.message = tgts[0] === null
        ? `[${def.name}] 전장 위로 끌어 놓거나 '쓰기'를 누르세요`
        : tgtKind === 'enemyRow'
          ? `[${def.name}] 공격할 적 가로줄로 끌어 놓아요`
          : tgtKind === 'enemyCol'
            ? `[${def.name}] 공격할 적 세로줄로 끌어 놓아요`
            : tgtKind === 'enemySlot'
              ? `[${def.name}] 적 생물이나 빈 칸으로 끌어 놓아요`
              : `[${def.name}] 마법을 쓸 대상으로 끌어 놓아요`;
    }
    this.render();
  }

  private handleCellClick(side: 0 | 1, slot: number) {
    // The click a browser sends right after a drag is not a tap
    if (performance.now() - this.dragEndAt < 120) return;
    if (this.busy || this.state.winner !== null) {
      if (this.busy) this.pulseBusyHint();
      return;
    }
    const P = this.state.p[side];
    const unit = P.board[slot];
    const isMaster = slot === P.masterSlot;

    // Active Master Ultimate & Master Skill MUST take top click priority over unit selection & card inspect modals
    if (this.isUltSel() && this.state.cur === 0 && this.state.p[0].masterId !== 'kain' && this.resolveUltTarget(side, slot)) {
      // Used once a fight: only its own button sets it off. A tap on the board puts it away and does what that tap always does
      this.sel = { kind: 'none' };
      this.message = this.idleHint();
    }
    if (this.isUltSel() && this.state.cur === 0) {
      const hit = this.resolveUltTarget(side, slot);
      if (hit) {
        this.executePlayerAction({ type: 'masterUltimate', target: hit });
        return;
      }
      sfx.play('click');
      this.message = this.ultInvalidTargetHint();
      this.denyCell = `${side}:${slot}`;
      this.render();
      window.setTimeout(() => {
        if (this.denyCell === `${side}:${slot}`) {
          this.denyCell = null;
          this.render();
        }
      }, 420);
      return;
    }

    if (this.isSkillSel() && this.state.cur === 0) {
      const hit = this.resolveSkillTarget(side, slot);
      if (hit) {
        this.executePlayerAction({ type: 'masterSkill', target: hit });
        return;
      }
      sfx.play('click');
      this.message = this.skillInvalidTargetHint();
      this.denyCell = `${side}:${slot}`;
      this.render();
      window.setTimeout(() => {
        if (this.denyCell === `${side}:${slot}`) {
          this.denyCell = null;
          this.render();
        }
      }, 420);
      return;
    }

    // Drag-only play: a tap on a lit spot plays the card there, as a drop would; a tap anywhere else puts the card back
    // (a second sacrifice after a drop still taps)
    const lit = this.getCellEl(side, slot)?.querySelector(':scope > :first-child');
    const onLitSpot = Boolean(lit && /\bdia-(summon|sac|orange|ally)\b/.test(lit.className)) || Boolean(this.getCellEl(side, slot)?.classList.contains('tgt-hit'));
    if (!tapToPlace && this.sel.kind === 'hand' && this.sel.sacPicked.length === 0 && !onLitSpot) {
      const back = getCard(this.state.p[0].hand[this.sel.handIdx]);
      this.sel = { kind: 'none' };
      this.message = this.idleHint();
      // Drawn at once, whatever was tapped: a card that still looks picked but is not would ignore every tap after this
      this.render();
      if (!unit && !isMaster) {
        if (side === 0 && back.type === 'creature' && (back.tier ?? 1) >= 2) this.showNote(0, slot, '제물로 바칠 내 생물을 눌러요');
        return;
      }
    }

    if (this.sel.kind === 'hand' && this.state.cur === 0) {
      const handIdx = this.sel.handIdx;
      const id = this.state.p[0].hand[handIdx];
      const def = getCard(id);

      if (this.isCardPlayableNow(handIdx)) {
        if (def.type === 'creature' && side === 0) {
          const tier = def.tier ?? 1;
          if (!isOccupied(this.state.p[0], slot) && (tier === 1 || (this.sel.sacPicked.length === 0 && this.canSoulSummon(id, tier)))) {
            this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [] });
            return;
          }
          if (tier === 2 && unit) {
            this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [slot] });
            return;
          }
          if (tier === 3 && unit) {
            if (this.sel.sacPicked.includes(slot)) {
              this.sel.sacPicked = this.sel.sacPicked.filter(s => s !== slot);
              this.render();
              return;
            }
            const nextPicked = [...this.sel.sacPicked, slot];
            if (this.sacWeight(nextPicked) >= LV3_SACRIFICE_WEIGHT) {
              this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: nextPicked });
              return;
            }
            if (this.sacWeight(nextPicked) + this.sacWeight(this.otherSacSlots(nextPicked)) < LV3_SACRIFICE_WEIGHT) {
              this.message = '제물이 모자라요. 생물 셋이 필요해요(Lv.2는 둘로 쳐요)';
              this.render();
              return;
            }
            sfx.play('click');
            this.sel.sacPicked = nextPicked;
            this.message = this.sacMoreHint(nextPicked);
            this.render();
            return;
          }
        }
        if (def.type === 'spell') {
          const hit = this.resolveSpellTarget(id, side, slot);
          if (hit) {
            this.executePlayerAction({ type: 'playSpell', handIdx, target: hit });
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
      // A free tile that is not lit: say why it does not walk there
      if (side === 0 && !isOccupied(this.state.p[0], slot)) {
        sfx.play('click');
        this.sel = { kind: 'none' };
        this.render();
        this.showNote(0, slot, this.cannotMoveWhy());
        return;
      }
    }

    if (this.sel.kind === 'move' && this.state.cur === 0 && side === 0) {
      const validMoves = getValidMoves(this.state, 0);
      if (this.sel.from === null) {
        if (validMoves.some(m => m.from === slot || m.to === slot)) {
          sfx.play('click');
          this.sel = { kind: 'move', from: slot };
          this.message = '옮길 칸을 누르세요';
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

    if (side === 0 && this.state.cur === 0 && (unit || isMaster)) {
      sfx.play('click');
      const canAtk = canSlotAttack(this.state, 0, slot);
      const isRooted = unit ? Boolean(unit.rooted) : Boolean(this.state.p[0].masterRooted);
      const canMv = !this.state.p[0].moveUsed && !isRooted && (!unit || !unit.stunned);
      // Nothing left to do with it at all: just the note, nothing is picked
      if (!canAtk && !canMv) {
        this.showNote(0, slot, this.cannotAttackWhy(slot));
        if (this.sel.kind !== 'none') {
          this.sel = { kind: 'none' };
          this.render();
        }
        return;
      }
      this.sel = { kind: 'unit', slot };
      if (unit && (unit.frozen || unit.stunned)) this.message = this.vineHeld.has(unit.uid) ? '뿌리에 묶여서 이번 차례는 쉬어요' : '얼어붙어서 이번 차례는 쉬어요';
      else if (isRooted && !canAtk) this.message = '속박돼서 이번 차례는 자리를 옮길 수 없어요';
      else if (isRooted && canAtk) this.message = '공격은 가능하지만 속박돼서 자리를 옮길 수 없어요';
      else if (canAtk && canMv) this.message = '붉은 적을 누르면 공격, 파란 칸을 누르면 이동해요';
      else if (canAtk) this.message = '공격할 붉은 적을 누르세요';
      else if (unit && unit.sick) this.message = '방금 나왔어요. 다음 차례부터 공격해요';
      else if (this.artilleryWhy(slot)) this.message = this.artilleryWhy(slot);
      else if (unit && slot >= 3 && !hasSkill(unit, 'ranged') && !hasSkill(unit, 'flying'))
        this.message = '앞줄로 옮기면 공격할 수 있어요';
      else if (canMv) this.message = '파란 칸으로 옮길 수 있어요';
      else this.message = '이번 차례는 다 움직였어요';
      // The reason is said once: over the figure only when the line at the top says something else
      const why = canAtk ? '' : this.cannotAttackWhy(slot);
      if (isMaster && why.startsWith('앞 칸')) this.message = canMv ? '앞의 내 생물이 막고 있어요. 옆 칸으로 옮기면 공격할 수 있어요' : why;
      else if (why && why !== this.message) this.showNote(0, slot, why);
      this.render();
      return;
    }

    if (side === 1 && (unit || isMaster) && this.sel.kind === 'unit') {
      this.refuseTarget(this.sel.slot, slot);
      return;
    }

    if (side === 1 && unit) {
      sfx.play('click');
      this.modalCardId = unit.cardId;
      this.modalFrom = { side: 1, slot };
      this.render();
      return;
    }

    if (side === 1 && isMaster && this.sel.kind === 'none') {
      sfx.play('click');
      const F = this.state.p[1];
      const f = MASTERS[F.masterId];
      const b = F.masterStyle === 'B';
      this.message = `상대 기술 '${b ? f.styleBName : f.skillName}': ${this.foeWords(b ? f.styleBDesc : f.skillDesc)}`;
      this.saidUntil = Date.now() + 5000;
      this.render();
      window.setTimeout(() => { if (!this.destroyed && !this.busy && Date.now() >= this.saidUntil) this.render(); }, 5100);
      return;
    }

    if (this.sel.kind !== 'none') {
      this.sel = { kind: 'none' };
      this.render();
    }
  }

  /** Whether a figure is shown darker because it cannot act now (see renderIsoCell) */
  private isSpent(side: 0 | 1, slot: number): boolean {
    const st = this.state;
    if (st.winner !== null) return false;
    const P = st.p[side];
    const unit = P.board[slot];
    const isMaster = slot === P.masterSlot;
    // Heroes never grey out: a grey hero reads as beaten
    if (!unit || isMaster) return false;
    if (side === 0) return st.cur === 0 && !this.busy && !canSlotAttack(st, 0, slot);
    if (st.cur === 1) return !canSlotAttack(st, 1, slot);
    return Boolean(unit && (unit.frozen || unit.stunned));
  }

  /** A bombardier fires only over a friend in front of it, down its own column; '' for everyone else */
  private artilleryWhy(slot: number): string {
    const P0 = this.state.p[0];
    const unit = P0.board[slot];
    if (!unit || unit.atkLeft <= 0 || !hasSkill(unit, 'artillery') || hasSkill(unit, 'ranged') || hasSkill(unit, 'flying')) return '';
    if (slot < 3) return '뒷줄로 옮기면 포를 쏠 수 있어요';
    if (!isOccupied(P0, slot - 3)) return '앞에 아군이 있어야 포를 쏴요';
    return getAttackTargets(this.state, 0, slot).length ? '' : '같은 세로줄에 적이 없어요';
  }

  /** Why a figure of mine does not walk to a free tile */
  private cannotMoveWhy(): string {
    return this.state.p[0].moveUsed ? '이동은 한 차례에 한 번만 할 수 있어요' : '지금은 옮길 수 없어요';
  }

  /** Why my figure on this tile cannot attack now, in plain words */
  private cannotAttackWhy(slot: number): string {
    const P0 = this.state.p[0];
    const unit = P0.board[slot];
    if (unit?.frozen || unit?.stunned) return this.vineHeld.has(unit.uid) ? '뿌리에 묶여서 쉬어요' : '얼어붙어서 쉬어요';
    if (unit?.sick) return '방금 나왔어요. 다음 차례부터 공격해요';
    const gun = this.artilleryWhy(slot);
    if (gun) return gun;
    // The hero strikes from the back row as long as the tile ahead is free
    if (slot === P0.masterSlot && slot >= 3 && P0.masterAtkLeft > 0)
      return P0.board[slot - 3] ? '앞 칸을 비우면 공격할 수 있어요' : '지금은 공격할 수 없어요';
    if (slot === P0.masterSlot) return '이번 차례는 공격을 마쳤어요';
    if (slot >= 3 && (!unit || (!hasSkill(unit, 'ranged') && !hasSkill(unit, 'flying')))) return '뒷줄에서는 공격할 수 없어요';
    return '이번 차례는 공격을 마쳤어요';
  }

  /** An enemy out of reach was picked: the rule in words over it, and the creature that stands in the way shakes */
  private refuseTarget(from: number, slot: number) {
    const foe = this.state.p[1];
    const nameAt = (k: number) => (foe.board[k] ? getCard(foe.board[k]!.cardId).name : '상대 주인공');
    const reach = getAttackTargets(this.state, 0, from);
    const guard = reach.find(k => foe.board[k] && hasSkill(foe.board[k]!, 'taunt'));
    const front = slot - 3;
    let block = slot;
    let why = '이 자리에서는 닿지 않아요';
    if (!canSlotAttack(this.state, 0, from)) why = this.cannotAttackWhy(from);
    else if (guard !== undefined) {
      why = `도발하는 ${josa(nameAt(guard), '을', '를')} 먼저 공격해요`;
      block = guard;
    } else if (slot >= 3 && isOccupied(foe, front)) {
      why = `앞을 막는 ${nameAt(front)}부터 쓰러뜨려요`;
      block = front;
    }
    sfx.play('click');
    this.denyCell = `1:${block}`;
    this.render();
    this.showNote(1, slot, why);
    const key = this.denyCell;
    window.setTimeout(() => { if (this.denyCell === key) { this.denyCell = null; this.render(); } }, 450);
  }

  /** The damage badge a spell, hero skill or 결전 기술 shows on its target */
  private cutHtml({ cut, weak }: { cut: number; weak: boolean }, hp: number, hero: boolean): string {
    if (cut <= 0) return '';
    const kills = cut >= hp;
    return `<span class="oh-pred ${kills ? 'is-lethal' : weak ? 'is-weak' : ''}">${kills ? (hero ? '승리! ' : pxIcon('skull', 16)) : weak ? '약점 ' : ''}-${cut}</span>`;
  }

  /** What a spell, hero skill or 결전 기술 would take off an enemy, tried out on a copy (face-down traps stay a surprise) */
  private damageTo(action: Action, slot: number): { cut: number; weak: boolean } {
    const st = structuredClone(this.state);
    st.p[1].traps = [];
    const hpAt = () => (slot === st.p[1].masterSlot ? st.p[1].hp : st.p[1].board[slot]?.hp ?? 0);
    const was = hpAt();
    let weak = false;
    let blow = 0;
    try {
      for (const e of applyAction(st, action)) {
        if (e.kind !== 'dmg' || e.side !== 1 || e.slot !== slot) continue;
        weak ||= Boolean(e.superEff);
        if (e.amount < 99) blow = Math.max(blow, e.amount);
      }
    } catch {
      return { cut: 0, weak };
    }
    const cut = Math.max(0, was - Math.max(0, hpAt()));
    // A killing blow shows its whole strength, the same number that lands
    return { cut: cut >= was && cut > 0 ? Math.max(cut, blow) : cut, weak };
  }

  /** A short line that rises from a figure and fades away */
  private showNote(side: 0 | 1, slot: number, text: string) {
    const at = this.isoPos(side, slot);
    this.floatLayer.querySelectorAll(`.float-note[data-at="${side}:${slot}"]`).forEach(el => el.remove());
    const note = document.createElement('div');
    note.className = 'float-note';
    note.setAttribute('role', 'status');
    note.dataset.at = `${side}:${slot}`;
    note.textContent = text;
    note.style.left = `${at.x}%`;
    note.style.top = `calc(${at.y}% - 46 * var(--u))`;
    this.floatLayer.appendChild(note);
    // Kept whole on the screen: a note over an outer column slides inwards
    const room = this.shellSize.w;
    const half = note.offsetWidth / 2 + 6;
    const cx = (at.x / 100) * room;
    if (half * 2 < room) note.style.left = `${Math.min(room - half, Math.max(half, cx))}px`;
    setTimeout(() => note.remove(), 1400);
  }

  private renderIsoCell(side: 0 | 1, slot: number): string {
    const P = this.state.p[side];
    const unit = this.arriving.has(this.arrivalKey(side, slot)) ? null : P.board[slot] ?? this.dying.get(this.arrivalKey(side, slot)) ?? null;
    const isMaster = slot === P.masterSlot;
    const { x, y } = this.isoPos(side, slot);
    // The rival hero stands out over the creatures in front of it; a giant boss instead sees through them
    const foeMaster = side === 1 && slot === P.masterSlot;
    const giantFoe = this.guardian !== null || Boolean(this.cfg.enemySprite && (SPRITE_HEIGHT[this.cfg.enemySprite] ?? 50) > 70);
    // The rival hero is lifted over its own small creatures, but never over a giant one standing in front of it
    const foeGiantOnBoard = side === 1 && P.board.some(u => u && bossScene(getCard(u.cardId).motif) !== null);
    // My front row stands farther from the camera than my back row, so a big hero behind would hide it:
    // front-row figures are drawn over the back row instead
    // Upright, a giant in the right lane leans over its neighbour: that creature is drawn in front of the wing
    const leaned = side === 1 && giantFoe && !isMaster && this.layoutMode === 'portrait' && P.masterSlot % 3 === 2 && slot === P.masterSlot - 1;
    const zIndex = Math.round(y) + (foeMaster && !giantFoe && !foeGiantOnBoard ? 40 : 0) + (side === 0 && slot < 3 ? 30 : 0);

    const hasBriarMine = !unit && !isMaster && (P.briarMines?.[slot] ?? 0) > 0;
    const classes = ['iso-cell', side === 1 ? 'opp-cell' : 'me-cell'];
    if (leaned && unit) classes.push('beside-giant');
    if (this.denyCell === `${side}:${slot}`) classes.push('deny');
    if (side === 1 && slot < 3 && giantFoe && Math.abs((slot % 3) - (P.masterSlot % 3)) <= 1) classes.push('before-giant');
    if (unit || isMaster) classes.push('occupied');
    if (hasBriarMine) classes.push('slot-briar-mine');

    let diamondCls = 'iso-diamond';
    let overlayHtml = '';
    let predHtml = '';

    // A full board: plates keep attack, health and one mark, so they leave the figures visible
    const packed = this.state.p[0].board.filter(Boolean).length + this.state.p[1].board.filter(Boolean).length >= 7;
    // My giant in the front row turns glassy while rivals stand behind it
    if (side === 0 && slot < 3 && unit && bossScene(getCard(unit.cardId).motif) && this.state.p[1].board.slice(0, 3).some(Boolean)) classes.push('thin-giant');
    const canActNow = !this.busy && this.state.cur === 0 && this.state.winner === null;
    const isReadyUnit = side === 0 && canActNow && canSlotAttack(this.state, 0, slot);

    // Figures that cannot act step back a little: mine on my turn when they cannot attack; the rival's on their
    // turn when they cannot attack, and on my turn when frozen or stunned (they will sit out their next turn)
    if (this.isSpent(side, slot)) classes.push('spent');
    // An enraged boss hero keeps a red glow for the rest of the fight
    if (side === 1 && slot === P.masterSlot && this.state.bossPhase2Triggered) classes.push('enraged');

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
          const pred = previewAttack(this.state, 0, selSlot, slot);
          const foeCurHp = isMaster ? P.hp : (unit?.hp ?? 99);
          const isLethal = !pred.shield && pred.dmg >= foeCurHp;
          if (isLethal) classes.push('lethal-hit');
          const mine = selSlot === this.state.p[0].masterSlot ? this.state.p[0].hp : (this.state.p[0].board[selSlot]?.hp ?? 99);
          // A counter that fells the attacker carries its own red skull
          const counterTxt = pred.counter > 0 ? `<small class="${pred.counter >= mine ? 'is-fatal' : ''}">${pred.counter >= mine ? pxIcon('skull', 13) : ''}반격 -${pred.counter}</small>` : '';
          if (isLethal && isMaster) {
            predHtml = `<span class="oh-pred is-lethal">승리! -${pred.dmg}</span>`;
          } else if (isLethal) {
            predHtml = `<span class="oh-pred is-lethal">${pxIcon('skull', 16)}-${pred.dmg}${counterTxt}</span>`;
          } else {
            const superTag = pred.superEff ? '약점 ' : '';
            const whyTxt = pred.why && !pred.shield ? `<small class="oh-why">${pred.why}</small>` : '';
            predHtml = `<span class="oh-pred ${pred.superEff ? 'is-weak' : ''}">${pred.shield ? '방어' : `${superTag}-${pred.dmg}`}${whyTxt}${counterTxt}</span>`;
          }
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
            } else if (tier >= 2 && !isOccupied(this.state.p[0], slot) && this.sel.sacPicked.length === 0 && this.canSoulSummon(id, tier)) {
              diamondCls += ' dia-summon dia-soul';
              overlayHtml = `<div class="iso-tag sum-tag">소울 +${soulSummonExtra(tier)}</div>`;
            } else if (tier === 2 && unit) {
              classes.push('sac-eligible');
              diamondCls += ' dia-sac';
              overlayHtml = `<div class="iso-tag sac-tag-iso">제물</div>`;
            } else if (tier === 3 && unit) {
              classes.push('sac-eligible');
              if (this.sel.sacPicked.includes(slot)) {
                diamondCls += ' dia-sac-picked';
                overlayHtml = `<div class="iso-tag sac-tag-iso">고름</div>`;
              } else {
                diamondCls += ' dia-sac';
                const completes = this.sacWeight([...this.sel.sacPicked, slot]) >= LV3_SACRIFICE_WEIGHT;
                overlayHtml = `<div class="iso-tag sac-tag-iso">${completes && this.sel.sacPicked.length > 0 ? '여기 등장' : unit.tier >= 2 ? '대제물' : '제물'}</div>`;
              }
            }
          } else if (def.type === 'spell') {
            const aim = this.resolveSpellTarget(id, side, slot);
            if (aim) {
              classes.push('tgt-hit');
              const cut = side === 1 && (unit || isMaster) ? this.damageTo({ type: 'playSpell', handIdx: this.sel.handIdx, target: aim }, slot) : { cut: 0, weak: false };
              predHtml = this.cutHtml(cut, isMaster ? P.hp : unit?.hp ?? 0, isMaster);
              diamondCls += side === 1 ? ' dia-orange' : unit || isMaster ? ' dia-ally' : ' dia-summon';
              if (side === 1 && !unit && !isMaster && def.spellFx?.kind === 'briarSeedMine' && !overlayHtml) {
                overlayHtml = '<div class="iso-tag">매설</div>';
              }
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
      } else if (this.isUltSel()) {
        if (this.isValidUltHighlightCell(side, slot)) {
          classes.push('tgt-hit');
          if (side === 1 && (unit || isMaster)) predHtml = this.cutHtml(this.damageTo({ type: 'masterUltimate', target: this.resolveUltTarget(side, slot) ?? { side, slot } }, slot), isMaster ? P.hp : unit!.hp, isMaster);
          diamondCls += ' dia-orange';
        }
      } else if (this.isSkillSel()) {
        if (this.isValidSkillHighlightCell(side, slot)) {
          classes.push('tgt-hit');
          const P0 = this.state.p[0];
          if (side === 1) {
            diamondCls += ' dia-orange';
            if (unit || isMaster) predHtml = this.cutHtml(this.damageTo({ type: 'masterSkill', target: this.resolveSkillTarget(side, slot) ?? { side, slot } }, slot), isMaster ? P.hp : unit!.hp, isMaster);
            if (P0.masterId === 'erin' && (P0.masterStyle ?? 'A') === 'B' && !unit && !isMaster && !overlayHtml) {
              overlayHtml = '<div class="iso-tag">매설</div>';
            }
          } else if (!unit && !isMaster) {
            diamondCls += ' dia-summon';
            if (!overlayHtml) overlayHtml = '<div class="iso-tag sum-tag">소환</div>';
          } else {
            diamondCls += ' dia-ally';
          }
        }
      }
    }

    if (predHtml.includes('is-lethal') && !classes.includes('lethal-hit')) classes.push('lethal-hit');
    // The warned tiles stay red until the blow lands, even after the rules have already moved past the warning
    const warned = side === 0 && (this.state.bossIntent ?? this.heldIntent)?.slots.includes(slot);
    if (warned) {
      classes.push('is-warned');
      diamondCls += ' dia-danger';
      if (!overlayHtml) overlayHtml = `<div class="iso-tag warn-tag">위험</div>`;
    }
    // What the coming blow takes, on the plate of whoever stands there
    const warnDmg = warned ? (this.state.bossIntent ?? this.heldIntent)?.dmg : 0;
    const warnAttr = warned ? ` data-warn="${warnDmg ? `-${warnDmg}` : '위험'}"` : '';

    const sameMaster = side === 1 && P.masterId === this.state.p[0].masterId;

    // Anyone standing behind a giant still shows through it
    const giant = (p: 0 | 1, row: number) => this.state.p[p].board.some((u, i) => u && i < row && bossScene(getCard(u.cardId).motif) && !this.arriving.has(this.arrivalKey(p, i)));
    const behind = this.layoutMode !== 'portrait' ? false : side === 1 ? slot >= 3 && P.board[slot - 3] !== null : slot < 3 && (P.board[slot + 3] !== null || P.masterSlot === slot + 3);
    // My own hero and creatures show through my giant standing before or beside them
    const underMyGiant = P.board.some((u, i) => u && i !== slot && bossScene(getCard(u.cardId).motif) && Math.abs((i % 3) - (slot % 3)) <= 1 && (i < 3 ? slot >= 3 || i > slot : slot >= 3 && i > slot));
    // A giant boss hero hides whoever stands behind it
    const behindBoss = side === 1 && giantFoe && !isMaster && y < this.isoPos(1, P.masterSlot).y && Math.abs((slot % 3) - (P.masterSlot % 3)) <= 1;
    const veiled = this.layoutMode === 'portrait' && (behindBoss || (side === 1 && (giant(0, 6) || (slot >= 3 && giant(1, 3)))) || behind || (side === 0 && underMyGiant));
    const ghost = (html: string, cls: string) => (veiled ? `<div class="sd-body ghost ${cls}">${html}</div>` : '');

    // Spread idle starts over the whole cycle, so the two sides never breathe as mirror images
    // (offset by 0.19s, so no tile starts exactly at zero together with the page)
    const rawIdle = -(((side * 7 + slot) * 0.37 + 0.19) % 1.68);
    const idleDelay = (rawIdle === 0 ? 0 : rawIdle).toFixed(2);
    let charHtml = '';
    if (isMaster) {
      const m = MASTERS[P.masterId];
      const king = side === 1 && this.guardian !== null;
      const giantBossSprite =
        side === 1 &&
        Boolean(this.cfg.enemySprite && (SPRITE_HEIGHT[this.cfg.enemySprite] ?? 50) > 70);
      const sameLook = side === 1 && (this.cfg.enemySprite ? this.cfg.enemySprite === this.state.p[0].masterId : sameMaster);
      const figure = renderFieldUnitHtml(m.motif, side === 1, {
        rivalColors: sameLook,
        sprite: side === 1 ? this.cfg.enemySprite : undefined,
        ownHero: side === 0,
      });
      const tall = SPRITE_HEIGHT[(side === 1 && this.cfg.enemySprite) || P.masterId] ?? 50;
      charHtml = `
        <div class="sd-unit is-master ${side === 1 ? 'is-rival is-foe-hero' : ''} el-${m.el} ${P.masterRooted ? 'is-rooted' : ''} ${king ? 'is-boss is-stag' : giantBossSprite ? 'is-boss' : ''}" data-hero="${(side === 1 && this.cfg.enemySprite) || P.masterId}" style="--h:${tall};--idle-delay:${idleDelay}s;">
          <div class="sd-shadow"></div>
          ${side === 1 && !king ? `<div class="foe-sigil el-${m.el}" aria-hidden="true"></div>` : ''}
          <div class="sd-body idle-ground">
            ${side === 1 && this.guardian ? `<div class="stag-place"></div><div class="unit-hit"></div>` : figure}
            ${P.masterRooted ? '<i class="st-fx st-root"></i>' : ''}
          </div>
          ${king ? '' : ghost(figure, 'idle-ground')}
          <div class="scm-overhead master-oh ${predHtml ? 'aimed' : ''}"${warnAttr}>
            ${predHtml}
            ${side === 1 && this.guardian ? `<span class="oh-name foe-plate">${this.state.bossPhase2Triggered ? '일식신황' : '성좌신왕'}</span>` : side === 1 ? `<span class="oh-name foe-plate">${P.name.split(' ').pop()}</span>` : pxIcon('crown', 14)}
            <span class="oh-atk">${pxIcon('sword', 11)}${getEffectiveAtk(this.state, side, slot)}</span>
            ${side === 1 ? `<span class="oh-hp foe-hp">${pxIcon('heart', 11)}${this.shownHp(1, slot, P.hp)}</span>` : ''}
            ${(P.equipWardLeft ?? 0) > 0 ? `<span class="oh-fx oh-ward" title="결계 ${P.equipWardLeft} 피해 흡수">${pxIcon('shield', 12)}<b>${P.equipWardLeft}</b></span>` : ''}
            ${P.masterRooted ? `<span class="oh-root-badge" title="속박: 자리 이동 불가">${pxIcon('root', 11)}속박</span>` : ''}
          </div>
        </div>
      `;
    } else if (unit) {
      const def = getCard(unit.cardId);
      // While a move plays out, statuses show as they were before it, so a burn never appears ahead of its fire
      const st = this.heldStatus?.get(unit.uid) ?? unit;
      const vined = (st.frozen || st.stunned) && this.vineHeld.has(unit.uid);
      // One that has just fallen has left the rules' board already: its plate keeps its own attack, and its health runs out as the blow lands
      const effAtk = P.board[slot] ? getEffectiveAtk(this.state, side, slot) : unit.atk;
      const isFloating =
        hasSkill(unit, 'flying') ||
        ['wisp', 'wisp_fire', 'wisp_water', 'wisp_cherub', 'wisp_undead', 'token', 'bone_soul'].includes(def.motif);
      const actedDim = side === 0 && !unit.sick && unit.atkLeft <= 0 ? 'is-acted' : '';
      const uCls = [
        'sd-unit',
        `el-${unit.el}`,
        `tier-${unit.tier}`,
        unit.shield ? 'has-shield' : '',
        (st.frozen || st.stunned) && !vined ? 'is-frozen' : '',
        st.rooted || vined ? 'is-rooted' : '',
        st.burn > 0 ? 'is-burning' : '',
        st.poison > 0 ? 'is-poisoned' : '',
        unit.sick ? 'is-sick' : '',
        actedDim,
        def.motif === 'stag' ? 'is-boss is-stag' : bossScene(def.motif) ? 'is-boss' : '',
      ].filter(Boolean).join(' ');

      const big = bossScene(def.motif) !== null;
      const figure = renderFieldUnitHtml(def.motif, side === 1, { look: bossLook(def.motif, unit.hp / unit.maxHp, this.turnsStanding(unit.uid)) });

      const fxIcons: string[] = [];
      // Active combat statuses take priority over static passives so shield/freeze/burn/poison/root never get truncated!
      if (unit.shield) fxIcons.push(pxIcon('shield', 14));
      if ((st.frozen || st.stunned) && !vined) fxIcons.push(pxIcon('freeze', 14));
      if (st.rooted || vined) fxIcons.push(pxIcon('root', 14));
      if (st.burn > 0) fxIcons.push(pxIcon('burn', 14));
      if (st.poison > 0) fxIcons.push(pxIcon('poison', 14));
      if (hasSkill(unit, 'taunt')) fxIcons.push(pxSkillIcon('taunt', 14));
      if (hasSkill(unit, 'thorns')) fxIcons.push(pxSkillIcon('thorns', 14));
      if (hasSkill(unit, 'chivalry')) fxIcons.push(pxSkillIcon('chivalry', 14));
      if (hasSkill(unit, 'revive') && !unit.revivedUsed) fxIcons.push(pxSkillIcon('revive', 14));
      if (hasSkill(unit, 'ranged')) fxIcons.push(pxSkillIcon('ranged', 14));
      if (hasSkill(unit, 'double')) fxIcons.push(pxSkillIcon('double', 14));

      const unitGrade = gradeOf(unit.cardId);
      const uScale = big
        ? 1
        : Number(
            (
              // Small creatures stand clearly smaller so the big ones (Lv.3 and the giant boss cards) feel big
              ((unit.tier ?? 1) === 3 ? 1.12 : (unit.tier ?? 1) === 2 ? 0.94 : 0.78) +
              (def.rarity === 'SR' ? 0.06 : def.rarity === 'R' ? 0.02 : 0) +
              (unitGrade - 1) * 0.02
            ).toFixed(3)
          );

      charHtml = `
        <div class="${uCls}" style="--h:${Math.round(((SPRITE_HEIGHT[def.motif] ?? 48) + (isFloating ? 5 : 0)) * uScale)};--u-scale:${uScale};--idle-delay:${idleDelay}s;">
          <div class="sd-shadow"></div>
          <div class="sd-body ${isFloating ? 'idle-float' : 'idle-ground'}">
            ${figure}
            ${st.burn > 0 ? '<i class="st-fx st-burn"></i>' : ''}
            ${st.poison > 0 ? '<i class="st-fx st-poison"></i>' : ''}
            ${(st.frozen || st.stunned) && !vined ? '<i class="st-fx st-ice"></i>' : ''}
            ${st.rooted || vined ? '<i class="st-fx st-root"></i>' : ''}
            ${unit.shield ? `<div class="shield-dome"></div>` : ''}
          </div>
          ${big ? '' : ghost(figure, isFloating ? 'idle-float' : 'idle-ground')}
          <div class="scm-overhead ${predHtml ? 'aimed' : ''}"${warnAttr}>
            ${predHtml}
            ${bossScene(def.motif) && side === 0 ? `<span class="oh-name">${def.name.split(' ').pop()}</span>` : ''}
            <span class="oh-atk ${effAtk > def.atk! ? 'boost' : ''}">${pxIcon('sword', 11)}${effAtk}</span>
            <span class="oh-hp ${unit.hp < unit.maxHp ? 'hurt' : ''}">${pxIcon('heart', 11)}${P.board[slot] ? this.shownHp(side, slot, unit.hp) : Math.min(unit.hp, this.shownHp(side, slot, 0))}</span>
            ${fxIcons.length ? `<span class="oh-fx">${fxIcons.slice(0, packed ? 1 : 2).join('')}${packed && fxIcons.length > 1 ? `<b>+${fxIcons.length - 1}</b>` : ''}</span>` : ''}
          </div>
        </div>
      `;
    }

    const briarHtml = hasBriarMine
      ? `<i class="briar-mine-pod" aria-hidden="true"></i><div class="briar-mine-badge" title="가시포자 포자덫 (남은 ${P.briarMines![slot]}턴 · 진입/소환 시 3 피해·맹독·속박)">${pxIcon('poison', 10)}포자덫</div>`
      : '';

    return `
      <div class="${classes.join(' ')}" data-side="${side}" data-slot="${slot}" style="left:${x}%;top:${y}%;--z:${zIndex};" role="button" tabindex="${this.state.cur === 0 && this.state.winner === null ? 0 : -1}" aria-label="${side === 0 ? '내' : '상대'} ${slot < 3 ? '앞줄' : '뒷줄'} ${(slot % 3) + 1}번, ${isMaster ? `주인공 ${P.name}, 체력 ${P.hp}` : unit ? `${getCard(unit.cardId).name}, 공격 ${unit.atk} 체력 ${unit.hp}` : '빈 칸'}${overlayHtml ? `, ${overlayHtml.replace(/<[^>]+>/g, '')}` : ''}">
        <div class="${diamondCls}"></div>
        ${charHtml}
        ${briarHtml}
        ${overlayHtml}
      </div>
    `;
  }

  private computeHandDealDelays(hand: string[]): (number | null)[] {
    if (this.opening !== null) return hand.map(() => null);
    this.handRenderGen++;
    const now = performance.now();
    const prev = this.prevHandSnapshot;
    const curr = hand;
    const m = prev.length;
    const n = curr.length;

    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (prev[i] !== '__SWAP__' && prev[i] === curr[j]) {
          dp[i][j] = 1 + dp[i + 1][j + 1];
        } else {
          dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
    }

    const matchedPrevIdx = new Array<number>(n).fill(-1);
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (prev[i] === '__SWAP__') {
        i++;
        j++;
      } else if (prev[i] === curr[j]) {
        matchedPrevIdx[j] = i;
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }

    const durMs = this.fastMode ? 240 : 380;
    const stepMs = this.fastMode ? 32 : 58;
    let newOrder = 0;
    const nextDealStates: ({ cardId: string; startAt: number; delayMs: number; durMs: number } | null)[] = new Array(n).fill(null);
    const dealDelays: (number | null)[] = new Array(n).fill(null);

    for (let idx = 0; idx < n; idx++) {
      if (this.sel.kind === 'hand' && this.sel.handIdx === idx) {
        nextDealStates[idx] = null;
        dealDelays[idx] = null;
        continue;
      }
      const oldIdx = matchedPrevIdx[idx];
      if (oldIdx === -1) {
        const delayMs = newOrder * stepMs;
        newOrder++;
        nextDealStates[idx] = { cardId: curr[idx], startAt: now, delayMs, durMs };
        dealDelays[idx] = delayMs;
      } else {
        const prevDeal = this.handDealStates[oldIdx];
        if (prevDeal && prevDeal.cardId === curr[idx]) {
          const elapsed = now - prevDeal.startAt;
          if (elapsed < prevDeal.delayMs + prevDeal.durMs) {
            nextDealStates[idx] = prevDeal;
            dealDelays[idx] = Math.round(prevDeal.delayMs - elapsed);
          }
        }
      }
    }
    this.handDealStates = nextDealStates;
    return dealDelays;
  }

  /**
   * Hand cards keep one size however many there are. They always overlap by about a third, and more
   * when they would not fit, each one tucking under the next.
   */
  private fitHandOverlap() {
    const hand = this.domLayer.querySelector<HTMLElement>('.scm-hand');
    const first = hand?.querySelector<HTMLElement>('.peek-card');
    if (!hand || !first) return;
    const n = hand.children.length;
    const key = `${this.layoutMode}:${n}:${window.innerWidth}x${window.innerHeight}`;
    const put = (name: '--cw' | '--ov', value: string) => {
      if (hand.style.getPropertyValue(name) !== value) hand.style.setProperty(name, value);
    };
    const known = this.handFits.get(key);
    if (known) {
      put('--cw', known.cw);
      put('--ov', known.ov);
      return;
    }
    // A full hand on an upright phone uses slightly smaller cards so each one still shows a usable strip
    hand.style.removeProperty('--cw');
    if (this.layoutMode === 'portrait' && n >= 7) hand.style.setProperty('--cw', `${Math.round(first.offsetWidth * 0.86)}px`);
    const room = Math.min(hand.clientWidth, this.battleShell.clientWidth) - 24;
    const cw = first.offsetWidth;
    // Upright phones keep the tucked fan; with room to spare (landscape, big screens) cards sit side by side so every name shows
    const loosest = this.layoutMode === 'portrait' ? -cw * 0.3 : 6;
    const step = n > 1 ? Math.min(loosest, (room - n * cw) / (n - 1)) : 0;
    hand.style.setProperty('--ov', `${Math.floor(step)}px`);
    // Each reading lays the whole page out again, so it is done once per hand size (not while the page has no size yet)
    if (cw > 0 && room > 0) this.handFits.set(key, { cw: hand.style.getPropertyValue('--cw'), ov: hand.style.getPropertyValue('--ov') });
  }

  /** `stateOnly`: the card on the page is kept, so its picture is left out and only its state is written */
  private renderPeekHandCard(cardId: string, idx: number, dealDelayMs: number | null = null, stateOnly = false): string {
    const c = getCard(cardId);
    const P0 = this.state.p[0];
    const count = P0.hand.length;
    const mid = (count - 1) / 2;
    const d = idx - mid;
    const fanRot = `${(d * 1.9).toFixed(2)}deg`;
    const fanY = `${(Math.abs(d) * Math.abs(d) * 1.15).toFixed(1)}px`;

    const effCost = getEffectiveCardCost(this.state, 0, cardId);
    const discounted = effCost < c.cost;
    const faceHtml = stateOnly ? '' : discounted
      ? renderCardFace(c).replace(
          /<div class="tcg-cost" title="소울 \d+">([\s\S]*?)<span>\d+<\/span><\/div>/,
          `<div class="tcg-cost is-discounted" title="할인 비용 ${effCost} (기본 ${c.cost})">$1<span>${effCost}</span></div>`
        )
      : renderCardFace(c);
    const playable = this.isCardPlayableNow(idx);
    const selected = this.sel.kind === 'hand' && this.sel.handIdx === idx;
    const justPicked = selected && this.prevSelectedHandIdx !== idx;
    const isDealing = !selected && dealDelayMs !== null;
    const isDraggingOut = this.cardDraggingIdx === idx || this.cardDropOrigin?.handIdx === idx;
    // Too dear for the souls left this turn: the card steps back so the playable ones stand out
    const pricey = this.state.cur === 0 && this.state.winner === null && effCost > P0.mana;
    // Souls enough for the number on the card, but Lv.2 and Lv.3 also ask for a sacrifice: the card says so itself
    // (shown before it is asked for as well: green when it can be paid now, red when not)
    const tier = c.tier ?? 1;
    const needsGift = !pricey && !this.busy && this.state.cur === 0 && this.state.winner === null && c.type === 'creature' && tier >= 2;
    const bySoul = playable && !P0.board.some(Boolean);
    const inlineVars = `--fan-rot:${fanRot};--fan-y:${fanY};${isDealing ? `--deal-delay:${dealDelayMs}ms;` : ''}`;
    return `
      <div class="peek-card ${c.name.length >= 8 ? 'name-xl' : c.name.length >= 7 ? 'name-l' : ''} ${gradeClass(c.id)} ${playable ? 'playable' : ''} ${selected ? 'selected' : ''} ${justPicked ? 'just-picked' : ''} ${isDealing ? 'is-dealing' : ''} ${isDraggingOut ? 'is-dragging-out' : ''} ${discounted ? 'is-discounted' : ''} ${pricey ? 'is-pricey' : ''} ${!playable && !this.busy && this.state.cur === 0 ? 'is-shut' : ''}" data-hand-idx="${idx}" data-card-sig="${cardId}|${effCost}" data-gen="${this.handRenderGen}" style="${inlineVars}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${c.name}, 소울 ${effCost}${c.type === 'creature' ? `, 공격 ${c.atk} 체력 ${c.hp}` : `, ${cardTypeLabel(c)}`}${playable ? '' : ', 지금은 낼 수 없음'}">
        ${faceHtml}${needsGift ? `<i class="pk-need ${playable ? 'is-ok' : ''}">${bySoul ? `소울 +${soulSummonExtra(tier)}` : `제물 ${tier === 2 ? 1 : 3}`}</i>` : ''}
      </div>
    `;
  }

  /** The cog menu: what a player may want mid-fight, in one place */
  private renderBattleMenu(): string {
    const soundOn = this.cfg.sound ? this.cfg.sound.on() : true;
    return `
      <div class="modal-backdrop bt-ask bt-menu" role="dialog" aria-modal="true" aria-label="전투 메뉴">
        <div>
          <h2 class="cr-name">전투 메뉴</h2>
          <div class="bt-menu-list">
            <button data-act="menuLog"><b>지나온 일</b><span>${this.battleLog.length}개</span></button>
            <button data-act="speed"><b>전투 속도</b><span>${this.fastMode ? '2배속' : '1배속'}</span></button>
            ${this.cfg.sound ? `<button data-act="menuSound"><b>소리</b><span>${soundOn ? '켜짐' : '꺼짐'}</span></button>` : ''}
            ${this.cfg.setTapToPlace ? `<button data-act="menuTapPlace"><b>카드 내는 방법</b><span>${tapToPlace ? '끌기 + 누르기' : '끌기'}</span></button>` : ''}
          </div>
          <div class="hm-go"><button class="hp-go" data-act="closeBattleMenu">계속 싸우기</button><button class="hm-duel" data-act="askExit">나가기</button></div>
        </div>
      </div>`;
  }

  /** The whole warning sentence is on the message line right now, so the short plate steps aside */
  private warnOpen(): boolean {
    return Boolean(this.state.bossIntent) && Date.now() < this.saidUntil && this.message.endsWith(this.state.bossIntent!.text);
  }

  /** The boss warning in a few words: the red tiles show where, this says how much. A tap opens the whole sentence. */
  private warnShort(): string {
    const it = this.state.bossIntent;
    if (!it) return '';
    const n = /(\d+)[^\d]*피해/.exec(it.text)?.[1];
    const where = it.kind === 'tide' ? '앞줄 전체' : it.kind === 'eclipseCleave' ? '빨간 가로줄' : it.kind === 'breath' || it.kind === 'harvest' || it.kind === 'eclipseApocalypse' ? '빨간 세로줄' : '빨간 칸';
    return `다음 차례 <i>${where}${n ? ` ${n} 피해` : ''}</i>`;
  }

  /** Name, skills and actions of the picked figure, kept off the battlefield. */
  /** What acts on a creature right now, with the turns left; a spent shield or revival is not listed among its skills */
  private stateChips(u: CreatureInstance): string {
    const chip = (icon: string, text: string, bad = true) => `<span class="bt-skill ${bad ? 'is-bad' : ''}">${icon} ${text}</span>`;
    const skills = u.skills
      .filter(s => (s !== 'shield' || u.shield) && (s !== 'revive' || !u.revivedUsed))
      .map(s => chip(pxSkillIcon(s, 14), SKILLS[s].name, false));
    if (u.shield && !u.skills.includes('shield')) skills.push(chip(pxIcon('shield', 14), '보호막', false));
    if (u.poison > 0) skills.push(chip(pxIcon('poison', 14), `중독 ${u.poison}턴`));
    if (u.burn > 0) skills.push(chip(pxIcon('burn', 14), `화상 ${u.burn}턴`));
    if (u.frozen || u.stunned) skills.push(chip(pxIcon(this.vineHeld.has(u.uid) ? 'root' : 'freeze', 14), '다음 차례 쉼'));
    if (u.rooted) skills.push(chip(pxIcon('root', 14), '속박'));
    return skills.join('');
  }

  /** The card window opened from the board: attack and health as they stand, and why they differ from the card */
  private nowHtml(): string {
    const from = this.modalFrom;
    const u = from ? this.state.p[from.side].board[from.slot] : null;
    if (!from || !u || u.cardId !== this.modalCardId) return '';
    const c = getCard(u.cardId);
    const atk = getEffectiveAtk(this.state, from.side, from.slot);
    const signed = (n: number) => `${n > 0 ? '+' : ''}${n}`;
    const gained = u.atk - (c.atk ?? 0);
    const around = atk - u.atk;
    const why = [gained ? `전투 중 공격 ${signed(gained)}` : '', around ? `결속·땅·자리로 공격 ${signed(around)}` : '', u.maxHp !== c.hp ? `최대 체력 ${signed(u.maxHp - (c.hp ?? 0))}` : ''].filter(Boolean).join(', ');
    return `<div class="bt-now"><p><b>지금</b>${pxIcon('sword', 14)}${atk} ${pxIcon('heart', 14)}${u.hp}/${u.maxHp}${why ? `<small>${why}</small>` : ''}</p><p>${this.stateChips(u)}</p></div>`;
  }

  private renderSelectedUnitDock(slot: number): string {
    const P0 = this.state.p[0];
    const unit = P0.board[slot];
    const master = MASTERS[P0.masterId];
    if (!unit && slot !== P0.masterSlot) return '';
    const c = unit ? getCard(unit.cardId) : null;
    const isRooted = unit ? Boolean(unit.rooted) : Boolean(P0.masterRooted);
    const canMv = !P0.moveUsed && !isRooted && (!unit || !unit.stunned);
    const why = canSlotAttack(this.state, 0, slot)
      ? (isRooted ? '속박돼서 자리를 옮길 수 없어요' : '')
      : unit?.frozen || unit?.stunned
        ? this.vineHeld.has(unit.uid) ? '뿌리에 묶여서 쉬어요' : '얼어붙어서 쉬어요'
        : isRooted
          ? '속박돼서 자리를 옮길 수 없어요'
          : unit?.sick
            ? '다음 차례부터 공격해요'
            : this.artilleryWhy(slot)
              ? this.artilleryWhy(slot)
            : slot >= 3 && P0.board[slot - 3] && !unit
              ? '앞에 아군이 있어서 공격할 수 없어요'
              : unit && slot >= 3 && !hasSkill(unit, 'ranged') && !hasSkill(unit, 'flying')
                ? '앞줄로 옮기면 공격할 수 있어요'
                : '이번 차례 공격을 마쳤어요';
    const skills = unit ? this.stateChips(unit) : isRooted ? `<span class="bt-skill bt-root-pill">${pxIcon('root', 14)} 속박</span>` : '';
    return `
      <div class="bt-dock is-unit el-${c?.el ?? master.el}">
        <div class="bt-say">
          <h3>${c ? c.name : master.name.split(' ').pop()}</h3>
          <p>${slot < 3 ? '앞줄' : '뒷줄'}${skills}${why ? ` <span class="bt-why">${why}</span>` : ''}</p>
        </div>
        <div class="bt-links">
          ${c ? `<button data-inspect-card="${c.id}" data-from-slot="${slot}">자세히</button>` : ''}
          <button data-act="deselect">취소</button>
        </div>
        ${canMv ? `<button class="bt-sub" data-start-move="${slot}">옮기기</button>` : ''}
      </div>
    `;
  }

  private renderSelectedCardDock(): string {
    if (this.sel.kind === 'unit') return this.renderSelectedUnitDock(this.sel.slot);
    // Moving, swapping or aiming a hero skill: a way out that back also presses
    // (a hero skill already has 취소 on its own button; so has 카인's 결전 기술, the others fire on the second press)
    if (this.isSkillSel() || (this.isUltSel() && this.state.p[0].masterId === 'kain')) return '';
    if (this.sel.kind === 'move' || this.sel.kind === 'swap' || this.isUltSel()) {
      return `<div class="bt-dock is-mini"><div class="bt-links"><button data-act="deselect">취소</button></div></div>`;
    }
    if (this.sel.kind !== 'hand') return '';
    const P0 = this.state.p[0];
    const hIdx = this.sel.handIdx;
    const id = P0.hand[hIdx];
    if (!id) return '';
    const c = getCard(id);
    const effCost = getEffectiveCardCost(this.state, 0, id);
    const discounted = effCost < c.cost;
    const playable = this.isCardPlayableNow(hIdx);
    const isInstant =
      playable &&
      (c.type === 'trap' || c.type === 'land' || (c.type === 'spell' && getSpellTargets(this.state, 0, c.id)[0] === null));
    const instantLabel = c.type === 'trap' ? '함정 놓기' : c.type === 'land' ? '땅 바꾸기' : '쓰기';

    // A big copy of the picked card, so every word on it can be read; it never takes taps, and hides while dragging
    const face = discounted
      ? renderCardFace(c).replace(
          /<div class="tcg-cost" title="소울 \d+">([\s\S]*?)<span>\d+<\/span><\/div>/,
          `<div class="tcg-cost is-discounted" title="할인 비용 ${effCost} (기본 ${c.cost})">$1<span>${effCost}</span></div>`
        )
      : renderCardFace(c);
    return `
      <div class="hand-preview ${gradeClass(c.id)}" aria-hidden="true">${face}</div>
      <div class="bt-dock ${playable && c.type === 'creature' ? 'is-top' : ''} el-${c.el} ${gradeClass(c.id)}">
        <div class="bt-say">
          <h3>${c.name}<small>${c.type === 'creature' ? `Lv.${c.tier ?? 1}` : cardTypeLabel(c)}${discounted ? ` · <em class="bt-disc">소울 ${effCost} (기본 ${c.cost})</em>` : ''}</small></h3>
          <p>${c.desc}</p>
          ${playable && c.type === 'creature' ? `<p class="bt-do">${this.message}</p>` : ''}
        </div>
        <div class="bt-links">
          ${!P0.redrawUsed && P0.deck.length > 0 && !this.busy && this.state.cur === 0 ? `<button class="${this.redrawAsk === hIdx ? 'is-asking' : ''}" data-act="redrawHand" title="한 차례에 한 번">${this.redrawAsk === hIdx ? '정말 바꾸기' : '바꾸기'}</button>` : ''}
          <button data-inspect-card="${c.id}">자세히</button>
          <button data-act="deselect">취소</button>
        </div>
        ${isInstant ? `<button class="bt-main" data-act="confirmHand">${instantLabel}</button>` : ''}
      </div>
    `;
  }

  private deckScreenOpen(): boolean {
    const sid = this.cfg.stage?.id;
    if (sid !== 'border_1' && sid !== 'border_2') return true;
    try {
      return getFeatureUnlockStatus(loadSave(), 'deck').unlocked;
    } catch {
      return false;
    }
  }

  /** A rival who borrows a hero's skill is called by its own name, not by a hero the player may not have met */
  private foeWords(text: string): string {
    const hero = MASTERS[this.state.p[1].masterId].name.split(' ').pop()!;
    const own = this.cfg.enemyName.split(' ').pop()!;
    if (hero === own) return text;
    return text
      .replace(new RegExp(`${hero}(이|가)(?= )`, 'g'), josa(own, '이', '가'))
      .replace(new RegExp(`${hero}(은|는)(?= )`, 'g'), josa(own, '은', '는'))
      .replace(new RegExp(`${hero}(을|를)(?= )`, 'g'), josa(own, '을', '를'))
      .split(hero)
      .join(own);
  }

  /** What each rival creature took from my hero by attacking, by card */
  private hurtBy = new Map<string, number>();

  /** One piece of advice drawn from how this fight was lost */
  private lossTip(): string {
    // Kept for this defeat: the result screen can be drawn more than once
    if (this.lossTipFor?.turn === this.state.turnNo) return this.lossTipFor.text;
    const text = this.pickLossTip();
    this.lossTipFor = { turn: this.state.turnNo, text };
    return text;
  }

  /** On a phone held upright the ultimate sits beside the souls, otherwise at the lower right */
  private ultWhere(): string {
    return this.layoutMode === 'portrait' ? '소울 옆' : '오른쪽 아래';
  }

  private pickLossTip(): string {
    const [me, foe] = this.state.p;
    const m = MASTERS[me.masterId];
    const hand = me.hand.map(id => getCard(id));
    const units = [me, foe].map(p => p.board.filter(c => c && c.hp > 0).length);
    // Said plainly, not as a nudge next to the revive ad (balance stage 6, 13+ review)
    if (foe.hp <= 6) return '거의 이겼어요. 다시 싸우면 이길 수 있어요';

    // What really went wrong, the most telling first: each line is only here when it happened in this fight
    const why: string[] = [];
    // One turn that took most of what was left is the plainest cause of all
    const burst = this.hpBeforeFoe !== null ? this.hpBeforeFoe - Math.max(0, me.hp) : 0;
    if (burst >= 10) why.push(`상대의 한 차례에 체력 ${burst}을 잃었어요. ${me.masterSlot < 3 ? '주인공을 뒷줄로 옮기고 앞에 생물을 세워 보세요' : '주인공 앞에 튼튼한 생물을 세워 막아 보세요'}`);
    const [worst, took] = [...this.hurtBy].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
    if (took >= 10) {
      const c = getCard(worst);
      const how = c.skills?.includes('growth') ? '차례마다 강해지니 나오자마자 쓰러뜨려 보세요' : c.skills?.includes('flying') || c.skills?.includes('ranged') ? '앞줄을 넘어 때리니 먼저 쓰러뜨려 보세요' : '먼저 쓰러뜨리거나 주인공 앞을 생물로 막아 보세요';
      why.push(`${c.name}에게 가장 많이 맞았어요(${took} 피해). ${how}`);
    }
    if (this.playerDeckOuts > 0) why.push('카드를 다 써서 체력이 깎였어요. 상대 주인공을 더 일찍 노려 보세요');
    if (this.bossHitsOnMe >= 2) why.push('보스의 큰 공격을 여러 번 맞았어요. 빨간 칸에서 주인공을 미리 옮겨 보세요');
    if (units[1] >= 3 && units[1] >= units[0] + 2) why.push(`상대 생물이 ${units[1]}마리나 남았어요. 주인공보다 상대 생물을 먼저 쓰러뜨려 보세요`);
    if (!me.ultUsed && ultimateProgress(me) >= 1) why.push(`결전 기술 '${m.ultName}'${josa(m.ultName, '을', '를').slice(m.ultName.length)} 못 썼어요. ${this.ultWhere()} 별 버튼이에요`);
    if (hand.filter(c => c.type === 'trap').length >= 2) why.push('함정이 손에 남았어요. 상대 차례가 오기 전에 미리 놓아 보세요');
    if (!this.playerHighTierSummoned && hand.some(c => (c.tier ?? 1) >= 2)) why.push('큰 생물을 못 불렀어요. 바칠 생물이 없으면 소울을 더 내고 빈 칸에 부를 수 있어요');
    if (this.playerAllyDeaths >= 5) why.push('내 생물이 많이 쓰러졌어요. 튼튼한 생물을 앞줄에 세워 보세요');
    if (getRoundNo(this.state.turnNo) <= 6) why.push('초반에 밀렸어요. 처음 손패에서 비싼 카드를 싼 생물로 바꿔 보세요');
    if (!this.playerMasterSkillUsed) why.push(`소울이 남으면 주인공 기술 '${me.masterStyle === 'B' ? m.styleBName : m.skillName}'도 써 보세요`);

    const spare = ['상성이 좋은 상대를 노리면 1.5배로 때려요. 카드 오른쪽 위 속성을 보세요'];
    // Only once the deck screen is open (it opens after gate 2 of the border village)
    if (this.deckScreenOpen()) spare.push('덱 화면의 자동 완성으로 더 강한 카드를 넣어 보세요');
    // The next true cause rather than the same line twice; general advice only when no cause was seen
    const tips = why.length ? why : spare;
    const last = localStorage.getItem('card_road_last_tip') ?? '';
    const pick = tips.find(t => t !== last) ?? tips[0];
    localStorage.setItem('card_road_last_tip', pick);
    return pick;
  }


  /** What to aim for at this gate, in one line */
  private goalLine(): string {
    const rule = (this.cfg.stage as { star3Rule?: { label: string } } | undefined)?.star3Rule;
    return [this.cfg.twist?.text, rule ? `세 번째 별: ${rule.label}` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('');
  }

  /** The winner (or the rival who won) on the result screen always shows whole: when the reward lines leave less room,
   *  the drawing steps down one whole pixel size at a time until its head is inside the screen */
  private fitResultFigure() {
    const modal = this.domLayer.querySelector<HTMLElement>('.bt-result');
    const img = modal?.querySelector<HTMLElement>('.hp-figure .px-sprite');
    if (modal) {
      // The last light lifts straight onto the result: the empty board never shows in between
      const dawn = this.battleShell.querySelector<HTMLElement>('.bt-dawn:not(.is-lifting)');
      dawn?.classList.add('is-lifting');
      if (dawn) window.setTimeout(() => dawn.remove(), 450);
    }
    if (!modal || !img) return;
    modal.style.removeProperty('--n');
    modal.classList.remove('is-tight', 'no-figure');
    // When the result has to scroll (a very low wide screen), the backdrop picture covers the whole scrolled height
    const scene = modal.querySelector<HTMLElement>(':scope > .hp-scene');
    if (scene) {
      scene.style.removeProperty('height');
      if (modal.scrollHeight > modal.clientHeight + 1) scene.style.height = `${modal.scrollHeight}px`;
    }
    const n = parseFloat(getComputedStyle(modal).getPropertyValue('--n')) || 4;
    const fig = img.closest<HTMLElement>('.hp-figure');
    // The figure box clips its drawing, so the head must stay under the box's own top edge (and inside the screen)
    const room = () => {
      const box = img.getBoundingClientRect();
      const top = Math.max(0, modal.getBoundingClientRect().top, fig?.getBoundingClientRect().top ?? 0) + 10;
      return { box, top, steps: Math.floor((box.bottom - top) / (box.height / n)) };
    };
    let r = room();
    if (r.box.height <= 0 || r.box.top >= r.top) return;
    // Not even one whole pixel size fits: the small star captions step aside first, then the figure is left out rather than cut
    if (r.steps < 1) {
      modal.classList.add('is-tight');
      r = room();
    }
    if (r.steps < 1) {
      modal.classList.add('no-figure');
      return;
    }
    if (r.steps < n) modal.style.setProperty('--n', String(r.steps), 'important');
  }

  private renderResultModal(): string {
    if (this.state.winner === null || !this.finishReported || this.busy) return '';
    this.battleShell.querySelectorAll('.cutin-banner, .turn-banner').forEach(el => el.remove());
    const won = this.state.winner === 0;
    const draw = this.state.winner === -1;
    const byTurnJudge = this.state.p[0].hp > 0 && this.state.p[1].hp > 0;
    // A loss is only "close" when the rival was nearly down
    const foeLeft = this.state.p[1].hp / Math.max(1, this.state.p[1].maxHp);
    const title = draw ? '비겼어요' : won ? (this.guardian ? '최후의 승리' : '승리') : foeLeft <= 0.25 ? '아쉽게 졌어요' : foeLeft <= 0.6 ? '졌어요' : '이번엔 졌어요';
    const left = this.state.p.map(x => Math.round((x.hp / x.maxHp) * 100));
    const sub = byTurnJudge
      ? `시간이 다 되어 남은 체력으로 정했어요 (${left[0]}% 대 ${left[1]}%)`
      : won
        ? `${josa(this.cfg.enemyName, '을', '를')} ${getRoundNo(this.state.turnNo)}턴 만에 이겼어요`
        : draw
          ? '끝까지 승부가 나지 않았어요'
          : `상대 체력 ${Math.max(1, this.state.p[1].hp)} 남음 · ${this.lossTip()}`;
    const rs = this.rewardSummary;
    const m = MASTERS[this.state.p[won || draw ? 0 : 1].masterId];
    const foeFile = this.guardian ? 'stag' : (this.cfg.enemySprite ?? m.motif.replace('master_', ''));
    const figure =
      won || draw
        ? renderCharacterSpriteHtml(m.motif)
        : `<img class="px-sprite" src="./assets/sprites/${foeFile}.png" alt="" draggable="false" style="--nh:${SPRITE_HEIGHT[foeFile] ?? 54};--sp-flip:-1" />`;
    const scene = this.currentScene().replace(/_(tall|wide)$/, '');

    const stars =
      won && rs?.starsEarned && rs.starLabels
        ? `<ul class="bt-stars">${rs.starsEarned.map((ok, i) => `<li class="${ok ? 'on' : ''}">${pxIcon('star', 34)}<small>${rs.starLabels![i]}</small></li>`).join('')}</ul>${rs.starsEarned.some(ok => !ok) ? `<p class="bt-star-hint">${rs.starLabels.filter((_, i) => !rs.starsEarned![i]).join(' · ')}</p>` : ''}`
        : '';
    const gains = [
      rs && rs.rewardGold > 0 ? `${pxIcon('gold', 15)} <b>${rs.rewardGold}</b>골드` : '',
      won && rs?.bossBonusGems ? `${pxIcon('gem', 15)} <b>${rs.bossBonusGems}</b>개` : '',
    ].filter(Boolean);
    // When the unlock line already says who joins (the ending), the join is not said twice: the gear goes on that line
    const joinName = won && rs?.bossJoinCardId ? getCard(rs.bossJoinCardId).name : '';
    const joinSaid = Boolean(joinName && rs?.unlocked?.includes(joinName));
    const join =
      joinName && !joinSaid
        ? `<p class="sm-sure">${josa(joinName, '이', '가')} 함께해요${rs?.unlockedEquipName ? `. 장비 '${rs.unlockedEquipName}'도 얻었어요` : ''}</p>`
        : '';
    const unlockLine = rs?.unlocked ? `${rs.unlocked}${joinSaid && rs.unlockedEquipName ? `<span class="bt-unlock-sep"> · </span><span class="bt-unlock-gear">장비 '${rs.unlockedEquipName}'도 얻었어요</span>` : ''}` : '';
    const picked = this.pickedRewardCardId;
    const loot =
      won && rs?.rewardChoices && rs.rewardChoices.length > 0
        ? `<p class="bt-pick" role="status">${
            picked
              ? `${josa(getCard(picked).name, '을', '를')} 가졌어요`
              : this.lootAskIdx >= 0 && rs.rewardChoices[this.lootAskIdx]
                ? `<span class="bt-pick-t">${getCard(rs.rewardChoices[this.lootAskIdx]).name} · 한 번 더 누르면 가져요</span> <button class="bt-loot-look" data-inspect-card="${rs.rewardChoices[this.lootAskIdx]}">자세히</button>`
                : rs.pityTriggered
                  ? '희귀 등급 이상이 꼭 있어요! 가질 카드 한 장을 골라요'
                  : '가질 카드 한 장을 골라요'
          }</p>
          <div class="bt-loot is-faceup ${picked ? 'is-open' : ''} ${this.lootTurned ? 'is-still' : ''}">
            ${rs.rewardChoices
              .map(
                (cid, idx) =>
                  `<button class="g${gradeOf(cid)} ${this.pickedLootIdx === idx ? 'is-picked' : picked ? 'is-out' : this.lootAskIdx === idx ? 'is-asked' : ''}" data-pick-loot="${cid}" data-loot-idx="${idx}" ${picked ? 'disabled' : ''} aria-label="${getCard(cid).name}, ${GRADE_NAMES[gradeOf(cid)]}"><span class="bt-flip">${renderCardFace(getCard(cid))}</span><small>${GRADE_NAMES[gradeOf(cid)]}</small></button>`
              )
              .join('')}
          </div>`
        : '';
    const canNext = won && this.cfg.hasNextStage && this.cfg.onNextStage;
    const onward = won && !canNext ? rs?.onward : '';
    const opens = won && this.cfg.onOpenNow ? rs?.openNow : undefined;
    const canDoubleAd = Boolean(won && rs && this.baseRewardGold > 0 && !this.doubleRewardDone && (this.cfg.doubleRewardAd?.left() ?? 0) > 0);
    const canReviveAd = Boolean(!won && !draw && !byTurnJudge && !this.reviveUsed && (this.cfg.reviveAd?.left() ?? 0) > 0);
    const adRowHtml = this.doubleRewardDone
      ? '<p class="bt-ad-done">✦ 광고 보상으로 골드를 2배 받았어요!</p>'
      : canDoubleAd
        ? `<button class="bt-ad-btn" data-act="doubleRewardAd" ${this.adBusy ? 'disabled' : ''}>${this.adBusy ? '광고 불러오는 중…' : `광고 보고 보상 2배 받기 (+${this.baseRewardGold}골드)`}</button>`
        : canReviveAd
          ? `<button class="bt-ad-btn is-revive" data-act="reviveAd" ${this.adBusy ? 'disabled' : ''}>${this.adBusy ? '광고 불러오는 중…' : `광고 보고 부활하기 (체력 50% · 남은 ${this.cfg.reviveAd!.left()}회)`}</button>`
          : '';
    // After a loss the deck fix takes the second button; 나가기 moves to the top link, so three buttons never crowd a phone
    const fixDeck = !won && !draw && Boolean(this.cfg.onFixDeck);
    const adNoteHtml = this.resultAdNote ? `<p class="bt-ad-note">${this.resultAdNote}</p>` : '';

    return `
      <div class="modal-backdrop hero-pick card-room bt-result ${won ? 'won' : draw ? 'draw' : 'lost'} ${loot ? 'has-loot' : ''} ${won && (rs?.bossJoinCardId || rs?.unlockedEquipArt) ? 'has-prize' : ''} ${won && this.guardian ? 'is-finale' : ''} el-${m.el} ${!won && !draw && (SPRITE_HEIGHT[foeFile] ?? 54) > 70 ? 'is-giant' : ''}" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${scene}_tall.png');--wide:url('${ASSET}scenes/${scene}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          ${fixDeck ? '<button class="hp-link" data-act="exit">나가기</button>' : canNext && !onward ? `<button class="hp-link bt-exit-top ${opens ? 'is-only' : ''}" data-act="exit">나가기</button>` : '<span></span>'}
          ${this.cfg.onGoShop && !opens ? '<button class="hp-link" data-act="goShop">소환하러 가기</button>' : ''}
        </div>
        <div class="hp-figure">
          ${won ? '<i class="op-rays" aria-hidden="true"></i>' : ''}
          <i class="hp-light"></i><i class="hp-shadow"></i>
          ${figure}
          ${won && (rs?.bossJoinCardId || rs?.unlockedEquipArt) ? `<div class="bt-prize" aria-hidden="true">${rs.bossJoinCardId ? `<span class="is-card"><img src="./assets/sprites/${getCard(rs.bossJoinCardId).motif}.png" alt="" draggable="false" onerror="this.parentElement.remove()" /><small>새 동료</small></span>` : ''}${rs.unlockedEquipArt ? `<span class="is-gear"><img src="${rs.unlockedEquipArt}" alt="" draggable="false" /><small>새 장비</small></span>` : ''}</div>` : ''}
        </div>
        <div class="hp-copy">
          <h2 class="hp-name">${title}</h2>
          <p class="cr-desc">${sub}</p>
          ${stars}
          ${gains.length ? `<p class="bt-gain">${gains.map(g => `<span>${g}</span>`).join('')}</p>` : ''}
          ${join}
          ${unlockLine && (won || rs?.lossNote) ? `<p class="bt-unlock ${/^주인공 경험치 [^·✦<]*$/.test(unlockLine) ? 'is-plain' : ''}">${unlockLine}</p>` : ''}
        </div>
        <div class="hp-dock">
          ${loot}
          ${adRowHtml}
          ${adNoteHtml}
          <div class="hm-go">
            ${opens ? `<button class="hp-go" data-act="openNow">${opens.label}</button>${canNext ? `<button class="hm-duel" data-act="nextStage">${this.cfg.nextLabel ?? '다음 관문'}</button>` : ''}` : canNext ? `<button class="hp-go" data-act="nextStage">${this.cfg.nextLabel ?? '다음 관문'}</button>` : onward ? `<button class="hp-go" data-act="exit">${onward}</button>` : `<button class="hp-go" data-act="rematch">다시 싸우기${rs?.courage ? ` <span>체력 +${rs.courage}</span>` : ''}</button>`}
            ${!opens && (canNext || onward) && !rs?.noRematch ? '<button class="hm-duel" data-act="rematch">다시 싸우기</button>' : ''}
            ${fixDeck ? '<button class="hm-duel" data-act="fixDeck">덱 고치기</button>' : ''}
            ${opens || onward || fixDeck ? '' : '<button class="hm-duel" data-act="exit">나가기</button>'}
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

    const picking = this.sel.kind === 'hand' || this.sel.kind === 'unit';
    const activeShakes = ['shake', 'shake-sm', 'shake-md', 'shake-heavy'].filter(c => this.battleShell.classList.contains(c));
    this.battleShell.className = `scm-battle mode-${this.layoutMode} ${activeThemeEl ? `land-${activeThemeEl}` : ''} ${picking ? 'picking' : ''} ${this.sel.kind === 'unit' ? 'picking-unit' : ''} ${this.cardDraggingIdx >= 0 ? 'is-card-dragging' : ''} ${this.sceneName.startsWith('b_') ? 'scene-boss' : ''} ${this.state.winner !== null && this.finishReported && !this.busy ? 'ended' : ''} ${this.modalCardId || this.confirmExit || this.speedAsk || this.battleMenu ? 'modal-open' : ''} ${activeShakes.join(' ')}`.trim();
    this.setScene(this.currentScene());
    bgm.play(this.guardian ? 'stag' : this.sceneName.startsWith('b_') ? 'boss' : this.cfg.worldHardMode ? 'hard' : 'battle');
    this.guardian?.setHp(this.shownHp(1, P1.masterSlot, P1.hp), P1.maxHp);
    this.vfx.setLand(activeThemeEl);
    const view = this.outlook();
    const tense = this.state.winner === null && (view.danger || (P0.hp > 0 && P0.hp <= 10));
    this.battleShell.classList.toggle('foe-turn', this.state.cur === 1 && this.state.winner === null);
    this.battleShell.classList.toggle('is-final', this.finalBlow);
    this.setHeart(tense);
    bgm.tense(tense || view.chance);

    const p0Hp = this.shownHp(0, P0.masterSlot, P0.hp);
    const p1Hp = this.shownHp(1, P1.masterSlot, P1.hp);
    const meCrisis = p0Hp > 0 && p0Hp <= 10 && this.state.winner === null;
    const foeCrisis = p1Hp > 0 && p1Hp <= 10 && this.state.winner === null;
    // Guardians never use a 결전 기술 (their warned blows take its place), so only an ordinary rival shows the gauge
    const foeUlt = P1.ultUsed || this.cfg.isBossStage || this.guardian ? 0 : ultimateProgress(P1);
    const p0HpPct = Math.max(0, Math.min(100, (p0Hp / P0.maxHp) * 100));
    const p1HpPct = Math.max(0, Math.min(100, (p1Hp / P1.maxHp) * 100));
    // Active Tribe Synergies on Player Board!
    const myTribes = getActiveTribes(this.state, 0);
    const tribePillsHtml = myTribes
      .map(t => `<span>${TRIBES[t].name} 결속</span>`)
      .join('');

    const terrainDef = this.state.terrain ? TERRAIN_DEFS[this.state.terrain] : null;
    const canSkill = !this.busy && this.state.cur === 0 && getMasterSkillTargets(this.state, 0).length > 0;
    let tutoBannerHtml = '';
    if (this.cfg.tutorialGuideStage && this.state.winner === null && this.state.cur === 0 && !this.busy) {
      // Summon, attack, sacrifice, move, ultimate and end of turn are shown by the pointing hand (coach.ts); only the element rule needs words
      const done = this.tutoDone();
      const strong = this.canStrongHit();
      if (strong && !done.elementTold) {
        this.tutoElementTurn = this.state.turnNo;
        this.markTuto('elementTold');
      }
      if (strong && done.summon && done.attack && this.tutoElementTurn === this.state.turnNo && !done.element) tutoBannerHtml = this.strongHitLine();
    } else if (!this.cfg.tutorialGuideStage && this.state.winner === null && this.state.cur === 0 && !this.busy && !this.tutoDone().element && this.strongHit()) {
      // Later fights: said on one turn a fight, until the player has landed such a hit once
      if (this.tutoElementTurn < 0) this.tutoElementTurn = this.state.turnNo;
      if (this.tutoElementTurn === this.state.turnNo) tutoBannerHtml = this.strongHitLine();
    }
    const canUlt = !this.busy && this.state.cur === 0 && getUltimateTargets(this.state, 0).length > 0;
    const canEnd = !this.busy && this.state.cur === 0 && this.state.winner === null;
    // Nothing left to play or attack with: the end button asks to be pressed
    const spent = canEnd && !canSkill && !canUlt && !P0.hand.some((_, k) => this.isCardPlayableNow(k)) && ![0, 1, 2, 3, 4, 5].some(k => canSlotAttack(this.state, 0, k));
    const gems = Math.min(10, Math.max(P0.maxMana, P0.mana));
    const skillName = P0.masterStyle === 'B' ? m0.styleBName : m0.skillName;

    const handDealDelays = this.computeHandDealDelays(P0.hand);
    const prevHandEl = this.opening === null ? this.domLayer.querySelector<HTMLElement>('.scm-hand') : null;
    const nextHandSigs = P0.hand.map(cid => `${cid}|${getEffectiveCardCost(this.state, 0, cid)}`);
    const prevCardEls = prevHandEl ? Array.from(prevHandEl.querySelectorAll<HTMLElement>('.peek-card')) : [];
    const canPatchLiveHand =
      prevHandEl !== null &&
      prevCardEls.length === P0.hand.length &&
      prevCardEls.every((el, idx) => el.dataset.cardSig === nextHandSigs[idx]) &&
      handDealDelays.every(d => d === null);

    const foeSpriteKey = this.guardian ? 'stag' : (this.cfg.enemySprite ?? m1.motif.replace('master_', ''));
    const isRivalMirror = !this.guardian && ['kain', 'sera', 'nox', 'roan', 'erin', 'chloe'].includes(foeSpriteKey);

    const cellsHtml: string[] = [];
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(1, s));
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(0, s));

    const fresh = document.createElement('template');
    fresh.innerHTML = `
      ${meCrisis || foeCrisis ? `<div class="crisis-vignette ${meCrisis ? 'me' : 'foe'}" aria-hidden="true"></div>` : ''}
      <div class="bt-foe ${isRivalMirror ? 'is-rival-mirror' : ''} ${foeCrisis ? 'is-low' : ''} ${p1Hp <= 0 ? 'is-down' : ''} ${foeUlt >= 1 ? 'is-ult-ready' : ''} ${view.chance ? 'is-prey' : ''}">
        ${renderFaceHtml(m1.motif, m1.el, foeSpriteKey)}
        <div>
          <p class="bt-name" title="${P1.name}">${P1.name.length > 9 && this.layoutMode === 'portrait' ? P1.name.split(' ').slice(-2).join(' ') : P1.name}</p>
          <p class="hud-bar"><b>${p1Hp}</b></p>
          <i class="bt-hp" style="--v:${p1HpPct}%"></i>
          ${foeUlt ? `<i class="bt-ultbar ${foeUlt >= 1 ? 'is-full' : ''}" style="--v:${Math.round(foeUlt * 100)}%" title="상대 결전 기술 ${m1.ultName}"></i>` : ''}
          <p class="bt-more"><span title="소울">${pxIcon('mana', 12)} ${P1.mana}</span><span title="손에 든 카드">${pxIcon('card', 12)} ${P1.hand.length}</span>${P1.traps.length ? `<span title="함정">${pxIcon('lock', 12)} ${P1.traps.length}</span>` : ''}</p>
        </div>
      </div>

      <div class="bt-me ${meCrisis ? 'is-low' : ''} ${view.danger ? 'is-danger' : ''}">
        ${renderFaceHtml(m0.motif, m0.el)}
        <div>
          <p class="bt-name">${P0.name}</p>
          <p class="hud-bar"><b>${p0Hp}</b></p>
          <i class="bt-hp" style="--v:${p0HpPct}%"></i>
          ${P0.ultUsed ? '' : `<i class="bt-ultbar ${ultimateProgress(P0) >= 1 ? 'is-full' : ''}" style="--v:${Math.round(ultimateProgress(P0) * 100)}%" title="결전 기술 ${MASTERS[P0.masterId].ultName}: 소환·공격·이동·피격으로 차올라요"></i>`}
          <p class="bt-more"><span class="${P0.deck.length <= 4 ? 'is-few' : ''}" title="남은 덱">${pxIcon('card', 12)} ${P0.deck.length}</span>${P0.traps.length ? `<button data-inspect-card="${P0.traps[0].cardId}" title="${P0.traps.map(t => getCard(t.cardId).name).join(', ')}">${pxIcon('lock', 12)} 함정${P0.traps.length > 1 ? ` ${P0.traps.length}` : ''}</button>` : ''}</p>
        </div>
      </div>

      <div class="bt-center">
        <b class="bt-turn">${getRoundNo(this.state.turnNo)}<small>턴</small>${getRoundNo(this.state.turnNo) >= RULES.maxTurns - 10 ? `<em class="bt-left" title="${RULES.maxTurns}턴이 지나면 남은 체력으로 승부를 정해요">${RULES.maxTurns - getRoundNo(this.state.turnNo) + 1}턴 남음</em>` : ''}</b>
        <button class="bt-speed ${this.fastMode ? 'on' : ''}" data-act="speed" aria-pressed="${this.fastMode}">${this.fastMode ? '2배속' : '1배속'}</button>
      </div>
      <button class="bt-gear" data-act="openBattleMenu" aria-label="전투 메뉴" title="전투 메뉴">${GEAR_SVG}</button>
      <div class="bt-mid ${this.giantRival() ? 'is-giant' : ''} ${this.noticeRight() ? 'is-right' : ''} ${this.isSkillSel() || this.isUltSel() ? 'is-aim' : ''}">
        <p class="scm-yellow-msg ${this.message.startsWith('상대 기술') ? 'is-wide' : ''} ${this.sel.kind === 'none' && tutoBannerHtml ? 'is-guide' : ''}" role="status">${this.endAsk || this.state.winner !== null ? this.message : this.sel.kind === 'none' && tutoBannerHtml ? tutoBannerHtml : this.sel.kind === 'none' && canEnd ? (Date.now() < this.saidUntil ? this.message : this.state.bossIntent || this.cfg.tutorialGuideStage ? '' : this.idleHint()) : this.message}</p>
        ${this.state.bossIntent && this.state.winner === null && (this.sel.kind === 'none' || this.sel.kind === 'unit' || this.sel.kind === 'move') && !this.warnOpen() ? `<button class="bt-alert is-warn" data-act="bossInfo" aria-label="${BOSS_MOVE_TEXT[this.state.bossIntent.kind].name}: ${this.state.bossIntent.text}"><b>${BOSS_MOVE_TEXT[this.state.bossIntent.kind].name}</b><span>${this.warnShort()}</span>${view.danger && this.state.cur === 0 ? '<em>질 수 있어요!</em>' : ''}</button>` : view.chance && this.sel.kind === 'none' ? '<p class="bt-alert is-chance">지금 이길 수 있어요!</p>' : view.danger && this.state.cur === 0 && this.sel.kind === 'none' ? '<p class="bt-alert">위험! 다음 공격에 질 수 있어요</p>' : ''}
        ${foeUlt >= 1 && this.state.winner === null && this.state.cur === 0 && !this.busy && this.sel.kind === 'none' ? `<p class="bt-foeult">${pxIcon('star', 13)} 상대 결전 기술 준비됨</p>` : ''}
        ${landCard || tribePillsHtml || terrainDef ? `<p class="bt-state">${terrainDef ? `<button data-act="terrainInfo" title="${terrainDef.fullDesc}">${pxElementIcon(terrainDef.el, 13)} ${terrainDef.name}</button>` : ''}${landCard ? `<button data-inspect-card="${landCard.id}">${pxElementIcon(landCard.el, 13)} ${landCard.name}</button>` : ''}${tribePillsHtml}</p>` : ''}
      </div>

      ${
        this.showLog
          ? `<div class="bt-log" data-act="toggleLog"><button class="hp-link bt-log-close" type="button">닫기</button><section>${this.goalLine() ? `<p class="bt-goal">${this.goalLine()}</p>` : ''}<h3>지나온 일</h3>${this.battleLog.length ? this.battleLog.map(l => `<p>${l}</p>`).join('') : '<p>아직 없어요</p>'}</section></div>`
          : ''
      }

      <!-- ISOMETRIC QUARTER-VIEW DUEL FIELD -->
      <div class="iso-stage ${this.needsTiles() ? 'tiles-only' : ''} ${this.isSacPicking() ? 'sac-picking' : ''} ${this.state.p[0].board.filter(Boolean).length + this.state.p[1].board.filter(Boolean).length >= 7 ? 'is-packed' : ''} ${this.sel.kind !== 'none' ? 'is-choosing' : ''} ${this.isSkillSel() || this.isUltSel() || this.isSpellTargeting() || (this.sel.kind === 'unit' && canSlotAttack(this.state, 0, this.sel.slot)) ? 'targeting' : ''}">
        ${this.renderSlabs()}
        ${cellsHtml.join('')}
      </div>

      <!-- Souls, master skill and end of turn, next to the hand -->
      <div class="bt-bar">
        <div class="bt-soul" role="img" aria-label="소울 ${P0.mana}, 최대 ${P0.maxMana}${P0.mana > P0.maxMana ? `, 이번 차례 보너스 ${P0.mana - P0.maxMana}` : ''}">
          <p>${pxIcon('mana', 22)}<b>${P0.mana}</b>${P0.mana > P0.maxMana ? `<em class="bt-soul-bonus">+${P0.mana - P0.maxMana} 이번 차례</em>` : `/ ${P0.maxMana}`}</p>
          <span>${Array.from({ length: gems }, (_, k) => `<i class="${k < P0.mana ? 'on' : ''}"></i>`).join('')}</span>
        </div>
        ${!this.busy && this.sel.kind !== 'swap' && this.stuck() ? '<button class="bt-swap" data-act="startSwap">카드 바꾸기</button>' : ''}
        ${canUlt || this.isUltSel() ? `<button class="bt-act bt-act-ult ${this.isUltSel() ? 'on' : ''}" data-act="toggleUlt" title="결전 기술 ${m0.ultName}: ${m0.ultDesc}" aria-label="결전 기술 ${m0.ultName}">${pxIcon('star', 22)}<span class="bt-act-name ${!this.isUltSel() && m0.ultName.length >= 7 ? 'is-long' : ''}">${this.isUltSel() ? (P0.masterId !== 'kain' ? '쓰기' : '취소') : m0.ultName}</span></button>` : ''}
        <button class="bt-act bt-act-skill ${this.isSkillSel() ? 'on' : ''}" data-act="toggleSkill" ${canSkill || this.isSkillSel() ? '' : 'disabled'} title="${skillName}: ${P0.masterStyle === 'B' ? m0.styleBDesc : m0.skillDesc}" aria-label="주인공 기술 ${skillName}, 소울 ${getEffectiveMasterSkillCost(P0)}">${m0.el === 'neutral' ? pxIcon('rally', 22) : pxElementIcon(m0.el, 22)}<span class="bt-act-name ${!this.isSkillSel() && skillName.length >= 7 ? 'is-long' : ''}">${this.isSkillSel() ? '취소' : skillName}</span><em class="bt-act-cost">${pxIcon('mana', 10)}${getEffectiveMasterSkillCost(P0)}</em></button>
        <button class="bt-act bt-act-end ${spent || this.endAsk ? 'is-due' : ''}" data-act="endTurn" ${canEnd ? '' : 'disabled'} aria-label="${this.endAsk ? '정말 차례 끝내기' : canEnd || this.state.cur === 0 ? '차례 끝내기' : '상대 차례'}">${pxIcon('turnEnd', 22)}<span class="bt-act-name">${this.endAsk ? '정말 끝내기' : canEnd || this.state.cur === 0 ? '끝내기' : '상대 차례'}</span></button>
      </div>

      <!-- Picked card or figure -->
      ${this.renderSelectedCardDock()}

      <!-- BOTTOM PEEK HAND STRIP -->
      <div class="scm-hand" data-count="${P0.hand.length}">
        ${P0.hand.map((id, idx) => this.renderPeekHandCard(id, idx, handDealDelays[idx], canPatchLiveHand)).join('')}
      </div>

      ${this.renderOpening()}
      ${this.renderResultModal()}
      ${this.modalCardId ? renderCardDetailModalHtml(this.modalCardId, undefined, undefined, undefined, undefined, this.lootTakeDock(this.modalCardId), undefined, {}, this.nowHtml()) : ''}
      ${this.battleMenu && !this.confirmExit && this.state.winner === null ? this.renderBattleMenu() : ''}
      ${
        this.confirmExit && this.state.winner === null
          ? `<div class="modal-backdrop bt-ask" role="dialog" aria-modal="true" aria-label="전투를 그만둘까요?"><div><h2 class="cr-name">전투를 그만둘까요?</h2><p>이번 전투의 보상은 받지 못해요</p><div class="hm-go"><button class="hp-go" data-act="stay">계속 싸우기</button><button class="hm-duel" data-act="exit">그만두기</button></div></div></div>`
          : ''
      }
      ${this.renderSpeedAsk()}
    `;
    // A hand whose cards did not change stays on the page (only its states are updated below); all else is replaced around it
    const freshHand = canPatchLiveHand ? fresh.content.querySelector<HTMLElement>('.scm-hand') : null;
    if (freshHand && prevHandEl?.parentNode === this.domLayer) {
      const nodes = [...fresh.content.childNodes];
      const at = nodes.indexOf(freshHand);
      for (const old of [...this.domLayer.childNodes]) if (old !== prevHandEl) old.remove();
      prevHandEl.before(...nodes.slice(0, at));
      prevHandEl.after(...nodes.slice(at + 1));
    } else this.domLayer.replaceChildren(fresh.content);
    // Figures already fallen (still shown while their dust plays) are redrawn lying down, never standing again
    for (const key of this.fallen ?? []) {
      const [fs, fl] = key.split(':').map(Number) as [0 | 1, number];
      const fu = this.getCellEl(fs, fl)?.querySelector<HTMLElement>('.field-unit');
      if (fu) fu.dataset.pose = 'down';
    }

    // Say what changed: the guide line, then the turn's warning, once each
    const spoken = [this.domLayer.querySelector('.scm-yellow-msg')?.textContent, this.domLayer.querySelector('.bt-alert')?.textContent].filter(Boolean).join('. ');
    if (spoken && this.liveLine.textContent !== spoken) this.liveLine.textContent = spoken;
    if (prevHandEl) {
      if (freshHand) {
        const freshCards = Array.from(freshHand.querySelectorAll<HTMLElement>('.peek-card'));
        prevHandEl.dataset.count = String(P0.hand.length);
        prevCardEls.forEach((liveCard, idx) => {
          const nextCard = freshCards[idx];
          if (!nextCard) return;
          liveCard.dataset.handIdx = String(idx);
          liveCard.dataset.gen = nextCard.dataset.gen;
          // The kept card also takes the new card's spoken state (playable now, picked)
          for (const attr of ['aria-label', 'aria-pressed', 'tabindex']) liveCard.setAttribute(attr, nextCard.getAttribute(attr) ?? '');
          for (const cls of ['playable', 'selected', 'just-picked', 'is-dealing', 'is-dragging-out', 'is-discounted', 'is-pricey', 'is-shut']) {
            liveCard.classList.toggle(cls, nextCard.classList.contains(cls));
          }
          const need = nextCard.querySelector('.pk-need');
          liveCard.querySelector('.pk-need')?.remove();
          if (need) liveCard.appendChild(need);
          liveCard.style.setProperty('--fan-rot', nextCard.style.getPropertyValue('--fan-rot'));
          liveCard.style.setProperty('--fan-y', nextCard.style.getPropertyValue('--fan-y'));
          liveCard.style.removeProperty('--deal-delay');
        });
      }
    }

    if (this.guardian) {
      this.domLayer.querySelector('.stag-place')?.replaceWith(this.guardian.el);
      this.guardian.settle();
    }
    this.settleTags();
    this.drawAim();
    this.clampTooltipDock();
    this.fitResultFigure();
    this.bindEvents();
    if (!this.opening) {
      this.prevHandSnapshot = P0.hand.slice();
    }
    this.prevSelectedHandIdx = this.sel.kind === 'hand' ? this.sel.handIdx : -1;
  }

  /** What is still open this turn, in words ("공격 2 · 카드 1"), or '' when nothing is */
  private movesLeft(): string {
    if (this.state.cur !== 0 || this.state.winner !== null) return '';
    const P0 = this.state.p[0];
    const attacks = [0, 1, 2, 3, 4, 5].filter(k => canSlotAttack(this.state, 0, k)).length;
    // Traps and lands can wait for any turn, so they never hold the turn up
    const cards = P0.hand.filter((id, k) => this.isCardPlayableNow(k) && ['creature', 'spell'].includes(getCard(id).type)).length;
    return [attacks ? `공격 ${attacks}번` : '', cards ? `카드 ${cards}장` : ''].filter(Boolean).join(' · ');
  }

  private speedIsOpen(): boolean {
    return fastSpeedOpen(this.cfg.speedOpen);
  }

  private renderSpeedAsk(): string {
    if (!this.speedAsk) return '';
    const left = this.cfg.speedAd?.left() ?? 0;
    const go = this.speedAdPending
      ? `<button class="hp-go" disabled>광고 불러오는 중…</button>`
      : left > 0
        ? `<button class="hp-go" data-act="speedAd">광고 보고 30분 2배속 켜기</button>`
        : `<button class="hp-go" disabled>내일 또 볼 수 있어요</button>`;
    const note = this.speedAdNote ? `<br><small>${this.speedAdNote}</small>` : '';
    return `<div class="modal-backdrop bt-ask" role="dialog" aria-modal="true" aria-label="전투 2배속"><div><h2 class="cr-name">전투 2배속</h2><p>광고를 보면 30분 동안 전투가 2배로 빨라져요<br><small>오늘 ${left}번 남았어요</small>${note}</p><div class="hm-go">${go}<button class="hm-duel" data-act="speedNo">닫기</button></div></div></div>`;
  }

  private clampTooltipDock() {
    const dock = this.domLayer.querySelector<HTMLElement>('.bt-dock');
    if (!dock || typeof window === 'undefined') return;
    const vw = window.innerWidth || this.shellSize.w;
    if (vw <= 0) return;
    const hostRect = this.domLayer.getBoundingClientRect();
    const rect = dock.getBoundingClientRect();
    const tipWidth = rect.width || dock.offsetWidth;
    if (tipWidth <= 0) return;
    const minLeft = Math.max(8, hostRect.left + 8);
    const maxRight = Math.min(vw - 8, hostRect.right - 8);
    if (rect.left < minLeft || rect.right > maxRight) {
      const targetScreenX = Math.max(minLeft, Math.min(maxRight - tipWidth, rect.left));
      dock.style.left = `${Math.round(targetScreenX - hostRect.left)}px`;
      dock.style.right = 'auto';
      dock.style.transform = 'none';
    }
  }

  private bindEvents() {
    this.domLayer.querySelectorAll<HTMLElement>('.iso-cell').forEach(el => {
      const side = Number(el.dataset.side) as 0 | 1;
      const rawSlot = Number(el.dataset.slot);
      el.onclick = e => {
        e.stopPropagation();
        const viaAimed = Boolean((e.target as HTMLElement | null)?.closest?.('.scm-overhead.aimed'));
        const hit = this.giantBodyHit(e, side, rawSlot);
        if (hit) return this.handleCellClick(hit.side, hit.slot);
        const near = this.resolveBoardSlotAtPoint(side, rawSlot, e.clientX, e.clientY, viaAimed);
        // With a figure picked, a tap on a rival's body means that rival, not the free tile behind its tall drawing
        const slot = side === 1 && this.sel.kind === 'unit' && isOccupied(this.state.p[1], rawSlot) && !isOccupied(this.state.p[1], near) ? rawSlot : near;
        this.handleCellClick(side, slot);
      };
      el.querySelectorAll<HTMLElement>('.iso-diamond, .scm-overhead').forEach(sub => {
        sub.onclick = e => {
          e.stopPropagation();
          // Figures are picked by the floor tile they stand on: a tap on a tile is exactly that tile
          const onTile = sub.classList.contains('iso-diamond');
          const viaAimed = onTile || sub.classList.contains('aimed') || Boolean((e.target as HTMLElement | null)?.closest?.('.scm-overhead.aimed'));
          const slot = this.resolveBoardSlotAtPoint(side, rawSlot, e.clientX, e.clientY, viaAimed);
          this.handleCellClick(side, slot);
        };
      });
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-start-move]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        const fromSlot = Number(btn.dataset.startMove);
        this.sel = { kind: 'move', from: fromSlot };
        this.message = '옮길 칸을 누르세요';
        this.render();
      };
    });

    this.fitHandOverlap();

    this.domLayer.querySelectorAll<HTMLElement>('[data-hand-idx]').forEach(el => {
      el.onclick = () => {
        if (performance.now() - this.dragEndAt < 160) return;
        const handIdx = Number(el.dataset.handIdx);
        if (this.sel.kind === 'swap') void this.executePlayerAction({ type: 'redraw', handIdx });
        else this.handleHandClick(handIdx);
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-open-card]').forEach(el => {
      el.onclick = () => {
        const i = Number(el.dataset.openCard);
        sfx.play('click');
        if (!this.opening!.delete(i)) this.opening!.add(i);
        this.openingSay = this.state.p[0].hand[i];
        this.render();
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-inspect-card]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        this.modalCardId = el.dataset.inspectCard!;
        this.modalFrom = el.dataset.fromSlot ? { side: 0, slot: Number(el.dataset.fromSlot) } : null;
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

    this.domLayer.querySelectorAll<HTMLElement>('[data-take-loot]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        this.modalCardId = null;
        this.lootAskIdx = Number(btn.dataset.lootIdx);
        this.claimLootCard(btn.dataset.takeLoot!, Number(btn.dataset.lootIdx));
      };
    });

    this.domLayer.querySelectorAll<HTMLElement>('[data-pick-loot]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        if ((btn as HTMLButtonElement).disabled) return;
        const idx = Number(btn.dataset.lootIdx);
        // First tap shows which card; the second keeps it, so a slip of the finger is never final
        if (this.lootAskIdx !== idx) {
          sfx.play('click');
          this.lootAskIdx = idx;
          this.cfg.onLeanRewardCard?.(btn.dataset.pickLoot!);
          this.render();
          return;
        }
        this.claimLootCard(btn.dataset.pickLoot!, idx);
      };
    });

    // Tapping outside the battle menu closes it
    const menuBack = this.domLayer.querySelector<HTMLElement>('.bt-menu');
    if (menuBack) menuBack.onclick = e => {
      if (e.target !== menuBack) return;
      this.battleMenu = false;
      this.render();
    };
    this.domLayer.querySelectorAll<HTMLElement>('[data-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === 'endTurn') {
          // A second tap meant for a dock button that just closed lands here: ignore it; so is a tap while cards are still moving
          if (performance.now() - this.dockClosedAt < 250 || this.busy) return;
          sfx.play('click');
          // Moves still open: the first tap says what is left, the second ends the turn
          if (this.coachRefuses({ type: 'endTurn' })) return;
          const left = this.movesLeft();
          const danger = this.outlook().danger;
          if ((left || danger) && !this.endAsk) {
            this.endAsk = true;
            this.message = danger ? `지금 끝내면 질 수 있어요!${left ? ` ${left} 남았어요` : ' 한 번 더 누르면 끝내요'}` : `${left} 남았어요. 한 번 더 누르면 차례를 끝내요`;
            this.render();
            window.setTimeout(() => {
              if (!this.endAsk) return;
              this.endAsk = false;
              // The question goes with the button it belonged to
              if (this.message.includes('한 번 더 누르면')) this.message = '';
              if (!this.destroyed && !this.busy) this.render();
            }, 3000);
            return;
          }
          this.endAsk = false;
          this.executePlayerAction({ type: 'endTurn' });
        } else if (act === 'toggleUlt') {
          sfx.play('click');
          const m = MASTERS[this.state.p[0].masterId];
          const tgts = getUltimateTargets(this.state, 0);
          const instantUlt = this.state.p[0].masterId !== 'kain' && tgts.length > 0;
          if (this.isUltSel() && instantUlt) {
            // Second press: the once-per-fight move goes off
            this.executePlayerAction({ type: 'masterUltimate', target: tgts[0] });
            return;
          } else if (this.isUltSel()) {
            this.sel = { kind: 'none' };
            this.message = this.idleHint();
          } else {
            // First press only explains it; it is used once per fight, so it never fires by accident
            this.sel = { kind: 'masterUltimate' };
            this.message =
              this.state.p[0].masterId === 'kain'
                ? `${m.ultName}: 불길을 보낼 세로줄의 적을 누르세요`
                : m.id === 'roan' && !this.state.p[0].board.some(Boolean)
                  ? '지금은 힘을 받을 내 생물이 없어요. 생물을 낸 뒤에 쓰세요'
                  : `${m.ultName}: ${m.ultDesc} 버튼을 한 번 더 누르면 써요`;
          }
          this.render();
        } else if (act === 'toggleSkill') {
          sfx.play('click');
          const P0 = this.state.p[0];
          const m = MASTERS[P0.masterId];
          if (this.isSkillSel()) {
            this.sel = { kind: 'none' };
            this.message = this.idleHint();
          } else {
            this.sel = { kind: 'masterSkill' };
            this.message = P0.masterStyle === 'B' ? m.styleBDesc : m.skillDesc;
          }
          this.render();
        } else if (act === 'confirmHand' && this.sel.kind === 'hand') {
          const hIdx = this.sel.handIdx;
          const c = getCard(this.state.p[0].hand[hIdx]);
          if (c.type === 'trap') this.executePlayerAction({ type: 'setTrap', handIdx: hIdx });
          else if (c.type === 'land') {
            if (this.isSameOwnedLand(c.id)) {
              this.message = '이미 같은 땅이에요';
              this.showCutin('이미 같은 땅이에요', 'normal', 950);
              this.render();
            } else {
              this.executePlayerAction({ type: 'playLand', handIdx: hIdx });
            }
          } else if (c.type === 'spell') this.executePlayerAction({ type: 'playSpell', handIdx: hIdx, target: null });
        } else if (act === 'openingDone') {
          // The tap that waves the entrance away (or lands in its last moment) must not also start the fight unseen
          if (Date.now() < this.openingSince + 900) return;
          this.closeOpening((this.opening?.size ?? 0) > 0);
        } else if (act === 'startSwap') {
          sfx.play('click');
          this.sel = { kind: 'swap' };
          this.message = '바꿀 카드를 누르세요';
          this.render();
        } else if (act === 'redrawHand' && this.sel.kind === 'hand') {
          // Once a turn and not to be undone: the first tap asks
          if (this.redrawAsk !== this.sel.handIdx) {
            sfx.play('click');
            this.redrawAsk = this.sel.handIdx;
            this.message = '한 번 더 누르면 이 카드를 덱의 다른 카드와 바꿔요 (한 차례에 한 번)';
            this.render();
            return;
          }
          this.redrawAsk = -1;
          this.executePlayerAction({ type: 'redraw', handIdx: this.sel.handIdx });
        } else if (act === 'bossInfo' && this.state.bossIntent) {
          sfx.play('click');
          this.message = `${BOSS_MOVE_TEXT[this.state.bossIntent.kind].name}: ${this.state.bossIntent.text}`;
          this.saidUntil = Date.now() + 4000;
          this.render();
          window.setTimeout(() => !this.destroyed && !this.busy && this.sel.kind === 'none' && this.render(), 4100);
        } else if (act === 'terrainInfo' && this.state.terrain) {
          sfx.play('click');
          const tDef = TERRAIN_DEFS[this.state.terrain];
          this.message = `${tDef.name}: ${tDef.fullDesc}`;
          this.saidUntil = Date.now() + 4000;
          this.render();
          window.setTimeout(() => !this.destroyed && !this.busy && this.sel.kind === 'none' && this.render(), 4100);
        } else if (act === 'openBattleMenu' || act === 'closeBattleMenu') {
          sfx.play('click');
          this.battleMenu = act === 'openBattleMenu';
          this.render();
        } else if (act === 'menuLog') {
          sfx.play('click');
          this.battleMenu = false;
          this.showLog = true;
          this.render();
        } else if (act === 'menuSound' && this.cfg.sound) {
          this.cfg.sound.toggle();
          sfx.play('click');
          this.render();
        } else if (act === 'menuTapPlace' && this.cfg.setTapToPlace) {
          sfx.play('click');
          this.cfg.setTapToPlace(!tapToPlace);
          this.render();
        } else if (act === 'toggleLog') {
          sfx.play('click');
          this.showLog = !this.showLog;
          this.render();
        } else if (act === 'speed') {
          sfx.play('click');
          if (this.fastMode || this.speedIsOpen()) {
            this.fastMode = !this.fastMode;
            BattleController.quick = this.fastMode;
          } else {
            this.speedAsk = true;
            this.battleMenu = false;
          }
          this.render();
        } else if (act === 'speedAd') {
          if (this.speedAdPending || !this.cfg.speedAd) return;
          this.speedAdPending = true;
          this.render();
          void this.cfg.speedAd.watch().then(res => {
            this.speedAdPending = false;
            if (this.destroyed) return;
            // Once earned, speed stays on for the rest of this battle even if the time runs out mid-fight
            if (res === true) {
              sfx.play('victory');
              this.fastMode = true;
              BattleController.quick = true;
              this.speedAsk = false;
            } else {
              sfx.play('click');
              this.speedAdNote = res;
            }
            this.render();
          });
        } else if (act === 'doubleRewardAd') {
          if (this.adBusy || this.doubleRewardDone || !this.cfg.doubleRewardAd || this.baseRewardGold <= 0) return;
          this.adBusy = true;
          this.resultAdNote = '';
          this.render();
          void this.cfg.doubleRewardAd.watch(this.baseRewardGold).then(res => {
            this.adBusy = false;
            if (this.destroyed) return;
            if (res === true) {
              sfx.play('victory');
              this.doubleRewardDone = true;
              if (this.rewardSummary) this.rewardSummary.rewardGold += this.baseRewardGold;
            } else {
              sfx.play('click');
              this.resultAdNote = res;
            }
            this.render();
          });
        } else if (act === 'reviveAd') {
          if (this.adBusy || this.reviveUsed || !this.cfg.reviveAd) return;
          this.adBusy = true;
          this.resultAdNote = '';
          this.render();
          void this.cfg.reviveAd.watch().then(res => {
            this.adBusy = false;
            if (this.destroyed) return;
            if (res === true) {
              this.reviveUsed = true;
              this.finishReported = false;
              this.rewardSummary = null;
              this.state.winner = null;
              this.state.p[0].hp = Math.max(1, Math.ceil(this.state.p[0].maxHp * 0.5));
              this.setPose(0, this.state.p[0].masterSlot, 'idle');
              // Lost on the rival's turn: that turn ends now, and whatever it brings (a draw, the round limit) plays out
              const evs = this.state.cur === 1 ? applyAction(this.state, { type: 'endTurn' }, true) : [];
              this.message = '다시 일어섰어요! 내 차례예요';
              sfx.play('revive');
              this.showCutin('영혼의 불꽃으로 다시 일어섰어요!', 'normal', 1100);
              this.render();
              if (evs.length) {
                this.busy = true;
                // The events open my turn with their own banner; if the fight ends there, the redraw shows the result
                void this.handleEvents(evs).finally(() => {
                  this.busy = false;
                  if (this.destroyed) return;
                  if (this.state.winner !== null && !this.finishReported) this.reportFinish(this.state.winner);
                  this.render();
                });
              } else this.showTurnBanner(this.state.cur === 0);
            } else {
              sfx.play('click');
              this.resultAdNote = res;
              this.render();
            }
          });
        } else if (act === 'speedNo') {
          if (this.speedAdPending) return;
          sfx.play('click');
          this.speedAsk = false;
          this.speedAdNote = '';
          this.render();
        } else if (act === 'fixDeck' && this.cfg.onFixDeck) {
          sfx.play('click');
          this.cfg.onFixDeck();
        } else if (act === 'deselect') {
          sfx.play('click');
          this.dockClosedAt = performance.now();
          this.redrawAsk = -1;
          this.sel = { kind: 'none' };
          this.message = this.idleHint();
          this.render();
        } else if (act === 'askExit' || act === 'stay') {
          sfx.play('click');
          this.confirmExit = act === 'askExit';
          if (act === 'stay') this.battleMenu = false;
          this.render();
        } else if (act === 'exit') {
          if (this.askLootPick()) return;
          sfx.play('click');
          this.destroy();
          this.cfg.onExit();
        } else if (act === 'rematch') {
          if (this.askLootPick()) return;
          sfx.play('click');
          this.destroy();
          if (this.cfg.onRematch) this.cfg.onRematch();
          else new BattleController(this.root, this.cfg);
        } else if (act === 'nextStage' && this.cfg.onNextStage) {
          if (this.askLootPick()) return;
          sfx.play('click');
          this.destroy();
          this.cfg.onNextStage();
        } else if (act === 'openNow' && this.cfg.onOpenNow && this.rewardSummary?.openNow) {
          if (this.askLootPick()) return;
          sfx.play('click');
          const { nav } = this.rewardSummary.openNow;
          this.destroy();
          this.cfg.onOpenNow(nav);
        } else if (act === 'goShop' && this.cfg.onGoShop) {
          if (this.askLootPick()) return;
          sfx.play('click');
          this.destroy();
          this.cfg.onGoShop();
        }
      };
    });
  }
}
