/**
 * Gate harness for balance stage 3: sets up every PvE battle the way the real game does, then plays it
 * with the real engine and the real AI. Promoted from the stage-3 prep scratch harness.
 *
 * Real path replicated (file:line as of branch deck-review):
 *  world gate  : screens.ts launchWorldStageBattle (~1270) -> getStageFor (worldMap.ts:921) -> startBattle (screens.ts:1363)
 *  tower floor : screens.ts startTowerFloor (~3242) -> towerFloor (tower.ts) -> startBattle
 *  daily candle: screens.ts 'startDaily' (~7189) -> dailyCandleFor (daily.ts) -> startBattle
 *  skirmish    : screens.ts 'startSkirmish' (~7991) -> STAGES[idx] + SKIRMISH_LEVELS -> startBattle
 *  startBattle : hero / style / equip (+courage) / withoutLookalikes / twist / terrain / isBossStage (screens.ts:1386-1430)
 *  battle      : BattleController ctor (battleView.ts:329-344) newGame(...) with first = coin flip, then applyTwist
 *  enemy AI    : battleView.ts:3188 chooseAiAction(state, cfg.difficulty)
 */
import { chooseAiAction } from '../../src/ai/aiPlayer';
import { applyAction, newGame, type PlayerInit } from '../../src/engine/gameEngine';
import { applyTwist, withoutLookalikes } from '../../src/engine/setup';
import { MASTERS } from '../../src/data/cards';
import { heroGateHp } from '../../src/data/heroGate';
import { dailyCandleFor } from '../../src/data/daily';
import { resolveMasterEquipBonus } from '../../src/data/equipment';
import type { GateTwist } from '../../src/data/gates';
import { HERO_LEVEL_XP } from '../../src/data/heroLevel';
import { skirmishDeck, SKIRMISH_LEVELS, type SkirmishLevel } from '../../src/data/skirmish';
import { STAGES } from '../../src/data/stages';
import { towerFloor } from '../../src/data/tower';
import { ALL_WORLD_STAGES, ELEMENTAL_BOSS_STAGE_IDS, getStageFor, tutorialHealth } from '../../src/data/worldMap';
import type { GameState, MasterDef, MasterEquipBonus, MasterStyle, SaveData, StageDef, TerrainId } from '../../src/types';
import { mulberry } from './simCore';

export type Difficulty = 'easy' | 'normal' | 'hard';
type HeroId = MasterDef['id'];
type Gear = { head: string; armor: string; weapon: string };

// ---------------------------------------------------------------- battles

/** Save-dependent knobs are explicit fields. */
export type Battle =
  /** Any world gate. tier = guardians already beaten (only the five elemental lands use it), hard = 검은 촛불 world,
   *  courage = health from losing streaks (screens.ts courage(): min(5,n)*6; 0 on a first try). */
  | { kind: 'world'; stageId: string; tier: number; hard: boolean; courage?: number }
  | { kind: 'tower'; floor: number }
  /** day = 'YYYY-MM-DD'. tier/open/heroesUnlocked feed dailyCandleFor's save reads. */
  | { kind: 'daily'; day: string; tier: number; open: boolean; heroesUnlocked?: HeroId[] }
  | { kind: 'skirmish'; stageIdx: number; level: SkirmishLevel };

const LAND_PREFIXES = ['forest', 'fire', 'water', 'light', 'dark'];
const isLand = (id: string) => LAND_PREFIXES.includes(id.split('_')[0]);

export function battleLabel(b: Battle): string {
  switch (b.kind) {
    case 'world':
      return `${b.hard ? 'HARD ' : ''}${b.stageId}${isLand(b.stageId) ? ` t${b.tier}` : ''}${b.courage ? ` +c${b.courage}` : ''}`;
    case 'tower':
      return `tower ${b.floor}F`;
    case 'daily':
      return `daily ${b.day} t${b.tier}`;
    case 'skirmish':
      return `skirmish ${STAGES[b.stageIdx].id} ${b.level}`;
  }
}

export interface ListOpts {
  towerMaxFloor?: number;
  /** Days for the daily candle (default: the 7 days starting 2026-12-27, one per weekday rule) */
  dailyDays?: string[];
  dailyTiers?: number[];
  /** Include the stag in the free duel (only open once star_5 is cleared) */
  skirmishFinale?: boolean;
}

/** Every PvE battle: world gates (normal + hard, lands at tiers 0-4), tower floors, daily candles, skirmish. */
export function listBattles(o: ListOpts = {}): Battle[] {
  const out: Battle[] = [];
  for (const hard of [false, true]) {
    for (const s of ALL_WORLD_STAGES) {
      const tiers = isLand(s.id) ? [0, 1, 2, 3, 4] : [0];
      for (const tier of tiers) out.push({ kind: 'world', stageId: s.id, tier, hard });
    }
  }
  for (let f = 1; f <= (o.towerMaxFloor ?? 50); f++) out.push({ kind: 'tower', floor: f });
  const days = o.dailyDays ?? ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'];
  for (const day of days) for (const tier of o.dailyTiers ?? [0]) out.push({ kind: 'daily', day, tier, open: true });
  STAGES.forEach((st, i) => {
    if (st.guardian && !o.skirmishFinale) return; // the stag needs SKIRMISH_FINALE_STAGE cleared (screens.ts:2360)
    for (const level of Object.keys(SKIRMISH_LEVELS) as SkirmishLevel[]) out.push({ kind: 'skirmish', stageIdx: i, level });
  });
  return out;
}

// ---------------------------------------------------------------- player

export interface Player {
  masterId: HeroId;
  deck: string[];
  /** Full bonus as the game would pass it. If given, used as-is (hero level NOT added again). */
  equip?: MasterEquipBonus;
  /** Gear ids worn (default: none, as DEFAULT_MASTER_EQUIP). Used with heroLevel when `equip` is absent. */
  gear?: Gear;
  /** 1..10, default 1 */
  heroLevel?: number;
  /** Style B only counts at hero level 3+ (screens.ts:1386 isStyleBUnlocked) */
  style?: MasterStyle;
}

/** Synthetic save carrying only what the real resolvers read. */
function fakeSave(p: Partial<SaveData>): SaveData {
  return { clearedStages: [], hardClearedStages: [], wins: 0, decks: [], activeDeckIdx: 0, ...p } as unknown as SaveData;
}

/** equipment.ts:413 resolveMasterEquipBonus = gear + addHeroLevelBonus(heroLevel) (heroLevel.ts:68) */
export function playerEquip(p: Player, hero: HeroId): MasterEquipBonus {
  if (p.equip) return { ...p.equip };
  const lv = Math.max(1, Math.min(10, p.heroLevel ?? 1));
  const save = fakeSave({
    heroXp: { [hero]: HERO_LEVEL_XP[lv - 1] } as SaveData['heroXp'],
    masterEquip: p.gear ? ({ [hero]: p.gear } as SaveData['masterEquip']) : undefined,
  });
  return resolveMasterEquipBonus(save, hero);
}

// ---------------------------------------------------------------- setup

export interface BattleSetup {
  label: string;
  players: [PlayerInit, PlayerInit];
  terrain?: TerrainId;
  isBossStage: boolean;
  twist?: GateTwist;
  /** Enemy AI level (player side always 'normal') */
  difficulty: Difficulty;
  /** Info for review */
  enemyName: string;
  stageId: string;
  heroOverride?: HeroId;
  lookalikeSprite?: string;
}

/** Save for a land gate at a given tier: `tier` guardians of other lands beaten, this gate not yet cleared. */
function tierSave(stageId: string, tier: number, hard: boolean): SaveData {
  const own = `${stageId.split('_')[0]}_15`;
  const bosses = (ELEMENTAL_BOSS_STAGE_IDS as readonly string[]).filter(b => b !== own).slice(0, Math.min(4, tier));
  const cleared = ['border_5', ...bosses];
  return fakeSave(hard ? { clearedStages: ['border_5', 'star_5'], hardClearedStages: cleared } : { clearedStages: cleared });
}

/** The arguments screens.ts startBattle receives, per entry point. */
interface StartOpts {
  enemyName: string;
  enemyMaster: HeroId;
  enemyDeck: string[];
  enemyHp?: number;
  enemyManaBonus?: number;
  difficulty: Difficulty;
  stage?: StageDef;
  guardian?: StageDef['guardian'];
  enemySprite?: string;
  twist?: GateTwist;
  terrain?: TerrainId;
  isBossStage: boolean;
  hero?: HeroId;
  courage: number;
  stageId: string;
}

function startOpts(b: Battle): StartOpts {
  if (b.kind === 'world') {
    // screens.ts:1272 getStageFor(this.save, base.id, hard) ?? base
    const st = getStageFor(tierSave(b.stageId, b.tier, b.hard), b.stageId, b.hard);
    if (!st) throw new Error(`no stage ${b.stageId}`);
    return {
      enemyName: st.name, enemyMaster: st.masterId, enemyDeck: st.deck, enemyHp: st.hp, enemyManaBonus: st.manaBonus,
      difficulty: st.difficulty, stage: st, guardian: st.guardian, enemySprite: st.sprite,
      twist: st.twist, terrain: st.terrain,
      // screens.ts:1427 ws?.nodeKind === 'boss' || guardian || tower guardian
      isBossStage: st.nodeKind === 'boss' || Boolean(st.guardian),
      courage: (b.courage ?? 0) + tutorialHealth(st.id, b.hard, b.tier), stageId: st.id,
    };
  }
  if (b.kind === 'tower') {
    // screens.ts startTowerFloor: no `stage`, no `guardian` passed
    const tf = towerFloor(b.floor);
    return {
      enemyName: tf.stage.name, enemyMaster: tf.stage.masterId, enemyDeck: tf.stage.deck, enemyHp: tf.stage.hp,
      enemyManaBonus: tf.stage.manaBonus, difficulty: tf.stage.difficulty, enemySprite: tf.stage.sprite,
      twist: tf.twist, terrain: tf.stage.terrain, isBossStage: tf.isGuardian, courage: 0, stageId: tf.stage.id,
    };
  }
  if (b.kind === 'daily') {
    const save = fakeSave({
      clearedStages: [...(b.open ? ['border_5'] : []), ...(ELEMENTAL_BOSS_STAGE_IDS as readonly string[]).slice(0, Math.min(4, b.tier))],
      heroesUnlocked: b.heroesUnlocked,
    });
    const dc = dailyCandleFor(save, b.day);
    return {
      enemyName: dc.stage.name, enemyMaster: dc.stage.masterId, enemyDeck: dc.stage.deck, enemyHp: dc.stage.hp,
      enemyManaBonus: dc.stage.manaBonus, difficulty: dc.stage.difficulty, enemySprite: dc.stage.sprite,
      twist: dc.twist, terrain: dc.stage.terrain, isBossStage: false, hero: dc.hero, courage: 0, stageId: dc.stage.id,
    };
  }
  const st = STAGES[b.stageIdx];
  const lv = SKIRMISH_LEVELS[b.level];
  return {
    enemyName: st.name, enemyMaster: st.masterId, enemyDeck: st.deck, enemyHp: lv.hp, enemyManaBonus: lv.manaBonus,
    difficulty: b.level, guardian: st.guardian, enemySprite: st.sprite,
    twist: undefined, terrain: undefined, isBossStage: Boolean(st.guardian), courage: 0, stageId: st.id,
  };
}

export function setupBattle(b: Battle, player: Player): BattleSetup {
  const o = startOpts(b);
  // screens.ts:1384 hero = opts.daily?.hero ?? deck.masterId (the deck itself is NOT swapped for the daily hero)
  const hero = o.hero ?? player.masterId;
  const lv = player.heroLevel ?? 1;
  const style: MasterStyle = lv >= 3 ? player.style ?? 'A' : 'A';
  const equip = playerEquip(player, hero);
  equip.bonusHp += o.courage; // screens.ts:1389, world gates only
  // screens.ts:1405 precedence: (guardian ?? stage.guardian) ? undefined : (enemySprite ?? stage.sprite)
  const lookalike = o.guardian ?? o.stage?.guardian ?? ((b.kind === 'world' && o.isBossStage) || (b.kind === 'tower' && o.isBossStage)) ? undefined : o.enemySprite ?? o.stage?.sprite;
  return {
    label: battleLabel(b),
    players: [
      { name: MASTERS[hero].name.split(' ').pop() ?? '플레이어', masterId: hero, masterStyle: style, deck: player.deck, equip },
      { name: o.enemyName, masterId: o.enemyMaster, deck: withoutLookalikes(b.kind === 'skirmish' ? skirmishDeck(o.enemyDeck, player.deck, b.level) : o.enemyDeck, lookalike), hp: b.kind === 'skirmish' || o.enemyHp === undefined ? o.enemyHp : heroGateHp(o.enemyHp, hero, b.kind === 'world' ? b.stageId : undefined, b.kind !== 'world' || b.hard), manaBonus: o.enemyManaBonus ?? 0 },
    ],
    terrain: o.terrain,
    isBossStage: o.isBossStage,
    twist: o.twist,
    difficulty: o.difficulty,
    enemyName: o.enemyName,
    stageId: o.stageId,
    heroOverride: o.hero,
    lookalikeSprite: lookalike,
  };
}

// ---------------------------------------------------------------- run

export interface BattleResult {
  winner: 0 | 1 | null;
  first: 0 | 1;
  turnNo: number;
  hpLeft: [number, number];
  state: GameState;
}

/** The real game flips a coin for who goes first (battleView.ts:340); here it comes from the seed unless given. */
export function firstFor(seed: number): 0 | 1 {
  return mulberry(seed ^ 0x51ed270b)() < 0.5 ? 0 : 1;
}

export function runBattle(b: Battle | BattleSetup, player: Player, seed: number, opt: { first?: 0 | 1; guard?: number } = {}): BattleResult {
  const s = 'players' in b ? b : setupBattle(b, player);
  const first = opt.first ?? firstFor(seed);
  // battleView.ts:329-344 (secondWard left to newGame's default, as the game does)
  // ENEMY_HP_MULT (sim experiments): scale the rival master's health
  const hpMult = Number(process.env.ENEMY_HP_MULT ?? 1);
  const players = hpMult === 1 ? s.players : s.players.map((pl, i) => (i === 1 ? { ...pl, hp: Math.round((pl.hp ?? 30) * hpMult) } : pl)) as typeof s.players;
  const { state } = newGame({ players, seed, first, terrain: s.terrain, isBossStage: s.isBossStage });
  applyTwist(state, s.twist);
  const rng = mulberry(seed ^ 0x9e3779b9);
  let guard = 0;
  const limit = opt.guard ?? 600;
  while (state.winner === null && guard++ < limit) {
    const a = chooseAiAction(state, state.cur === 0 ? 'normal' : ((process.env.ENEMY_AI as Difficulty) || s.difficulty), rng);
    applyAction(state, a, true);
  }
  const w = state.winner as 0 | 1 | null;
  return { winner: w === 0 || w === 1 ? w : null, first, turnNo: state.turnNo, hpLeft: [state.p[0].hp, state.p[1].hp], state };
}

/** Grade histogram like "g1:12 g2:8 g3:4" */
export function gradeSummary(deck: string[]): string {
  const h = new Map<number, number>();
  for (const id of deck) {
    const i = id.indexOf('~');
    const g = i < 0 ? 1 : Number(id.slice(i + 1));
    h.set(g, (h.get(g) ?? 0) + 1);
  }
  return [...h.entries()].sort((a, b) => a[0] - b[0]).map(([g, n]) => `g${g}:${n}`).join(' ');
}
