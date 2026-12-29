import { elementMultiplier, getCard, MASTERS } from '../data/cards';
import { baseId } from '../data/grades';
import type {
  Action,
  BossMove,
  CreatureInstance,
  ElementType,
  GameEvent,
  GameState,
  MasterDef,
  MasterEquipBonus,
  MasterStyle,
  PlayerState,
  SkillId,
  TerrainId,
  Tribe,
} from '../types';

export const RULES = {
  handSize: 5,
  /** Cards drawn at the start of each turn after the first */
  drawPerTurn: 2,
  maxHand: 7,
  maxMana: 10,
  maxTraps: 2,
  maxTurns: 35,
  overheatTurn: 28,
  /** Extra souls for the second player on their first turn (balance stage 1: 1 → 2) */
  secondFirstMana: 2,
  /** Extra soul for the second player on their second turn too; games are short, so the opening tempo decides them */
  secondSecondMana: 1,
  secondFirstWard: 2,
};

/** Converts half-turn counter (`turnNo`, 1 per player/AI turn) into 1-based UI round number. */
export function getRoundNo(turnNo: number): number {
  return Math.ceil(turnNo / 2);
}

// ---------------- Deterministic RNG ----------------
export function nextRand(st: GameState): number {
  st.rng = (st.rng + 0x6d2b79f5) | 0;
  let t = st.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function shuffle<T>(st: GameState, arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(st) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------------- Creation & Cloning ----------------
export interface PlayerInit {
  name: string;
  masterId: MasterDef['id'];
  masterStyle?: MasterStyle;
  deck: string[];
  hp?: number;
  manaBonus?: number;
  noShuffle?: boolean;
  equip?: MasterEquipBonus;
}

function createPlayer(init: PlayerInit): PlayerState {
  const m = MASTERS[init.masterId];
  const baseHp = init.hp ?? m.hp;
  const hp = baseHp + (init.equip?.bonusHp ?? 0);
  const masterAtk = m.atk + (init.equip?.bonusAtk ?? 0);
  return {
    name: init.name,
    masterId: init.masterId,
    masterStyle: init.masterStyle ?? 'A',
    el: m.el,
    hp,
    maxHp: hp,
    masterAtk,
    masterSlot: 4,
    masterAtkLeft: 0,
    masterRooted: false,
    masterMovedThisTurn: false,
    deck: init.deck.slice(),
    hand: [],
    grave: [],
    board: [null, null, null, null, null, null],
    briarMines: [0, 0, 0, 0, 0, 0],
    traps: [],
    mana: 0,
    maxMana: 0,
    nextTurnManaPenalty: 0,
    turns: 0,
    manaBonus: init.manaBonus ?? 0,
    moveUsed: false,
    skillUsed: false,
    ultCharge: 0,
    redrawUsed: false,
    landShieldUsed: false,
    handSize: RULES.handSize,
    igniteProcsBySlot: [0, 0, 0, 0, 0, 0],
    equip: init.equip ? { ...init.equip } : undefined,
    equipWardLeft: init.equip?.masterWard ?? 0,
    equipRegenTicks: 0,
    equipDeathHealUsed: false,
    equipFirstSummonShieldUsed: false,
  };
}

function landMatchesCreature(landEl: ElementType, alsoTribe: Tribe | undefined, el: ElementType, tribe?: Tribe): boolean {
  return landEl === el || Boolean(alsoTribe && tribe === alsoTribe);
}

export function getLandHpBonus(st: GameState, side: 0 | 1, el: ElementType, tribe?: Tribe): number {
  if (!st.land || st.land.owner !== side) return 0;
  const landFx = getCard(st.land.cardId).landFx;
  return landFx && landMatchesCreature(landFx.element, landFx.alsoTribe, el, tribe) && landFx.allyHpBonus
    ? landFx.allyHpBonus
    : 0;
}

export function createCreature(st: GameState, cardId: string, ownerSide?: 0 | 1): CreatureInstance {
  const def = getCard(cardId);
  const skills = (def.skills ?? []).slice();
  let maxHp = def.hp ?? 1;
  if (ownerSide !== undefined) {
    maxHp += getLandHpBonus(st, ownerSide, def.el, def.tribe);
  } else if (st.land) {
    const landFx = getCard(st.land.cardId).landFx;
    if (landFx && landMatchesCreature(landFx.element, landFx.alsoTribe, def.el, def.tribe) && landFx.allyHpBonus) {
      maxHp += landFx.allyHpBonus;
    }
  }
  return {
    uid: st.uid++,
    cardId,
    el: def.el,
    tier: def.tier ?? 1,
    tribe: def.tribe,
    atk: def.atk ?? 1,
    hp: maxHp,
    maxHp,
    skills,
    shield: skills.includes('shield'),
    revivedUsed: false,
    poison: 0,
    burn: 0,
    growthStacks: 0,
    frozen: false,
    stunned: false,
    rooted: false,
    movedThisTurn: false,
    summonedThisTurn: false,
    reattackUsed: false,
    tempAtk: 0,
    tempPierce: false,
    tempDouble: false,
    killGrowthCount: 0,
    vengeanceStacks: 0,
    sick: true,
    atkLeft: 0,
  };
}

export function newGame(opts: {
  players: [PlayerInit, PlayerInit];
  seed?: number;
  first?: 0 | 1;
  terrain?: TerrainId;
  isBossStage?: boolean;
  warnMove?: BossMove;
  secondWard?: boolean;
}): { state: GameState; events: GameEvent[] } {
  const first: 0 | 1 = opts.first ?? 0;
  const second: 0 | 1 = first === 0 ? 1 : 0;
  const st: GameState = {
    p: [createPlayer(opts.players[0]), createPlayer(opts.players[1])],
    cur: first,
    first,
    turnNo: 0,
    winner: null,
    rng: ((opts.seed ?? Date.now()) >>> 0) || 1,
    uid: 1,
    land: null,
    secondFirstMana: RULES.secondFirstMana,
    terrain: opts.terrain,
    isBossStage: Boolean(opts.isBossStage),
    warnMove: opts.isBossStage ? undefined : opts.warnMove,
    bossPhase2Triggered: false,
    terrainWaterUsed: [false, false],
    terrainDarkTicks: 0,
    landDeathTicks: 0,
  };

  // Second-player tempo equalizer (+2 Ward in real shuffled duels, or when explicitly enabled)
  const applySecondWard = opts.secondWard ?? !opts.players[second].noShuffle;
  if (applySecondWard) {
    st.p[second].equipWardLeft = (st.p[second].equipWardLeft ?? 0) + RULES.secondFirstWard;
  }

  for (let i = 0; i < 2; i++) {
    if (!opts.players[i].noShuffle) {
      shuffle(st, st.p[i].deck);
    }
  }

  drawCards(st, 0, null);
  drawCards(st, 1, null);

  // Opening hand protection: guarantee at least one playable Lv.1 creature on turn 1
  for (let i = 0; i < 2; i++) {
    if (opts.players[i].noShuffle) continue;
    const P = st.p[i];
    const limit = 1 + P.manaBonus + (i === st.first ? 0 : st.secondFirstMana);
    const isOk = (id: string) => {
      const c = getCard(id);
      return c.type === 'creature' && (c.tier ?? 1) === 1 && c.cost <= limit;
    };
    if (P.hand.some(isOk)) continue;
    const deckIdx = P.deck.findIndex(isOk);
    if (deckIdx < 0) continue;
    let worstIdx = 0;
    P.hand.forEach((id, idx) => {
      if (getCard(id).cost > getCard(P.hand[worstIdx]).cost) worstIdx = idx;
    });
    const swappedOut = P.hand[worstIdx];
    P.hand[worstIdx] = P.deck.splice(deckIdx, 1)[0];
    P.deck.push(swappedOut);
  }

  const events: GameEvent[] = [];
  startTurn(st, events);
  return { state: st, events };
}

function cloneCreature(c: CreatureInstance | null): CreatureInstance | null {
  if (!c) return null;
  // Written out: the AI copies the board thousands of times a turn, and a spread is slower.
  // Required<...> turns a field added to the type but forgotten here into a type error.
  const copy: { [K in keyof Required<CreatureInstance>]: CreatureInstance[K] } = {
    uid: c.uid,
    cardId: c.cardId,
    el: c.el,
    tier: c.tier,
    tribe: c.tribe,
    atk: c.atk,
    hp: c.hp,
    maxHp: c.maxHp,
    skills: c.skills.slice(),
    shield: c.shield,
    revivedUsed: c.revivedUsed,
    poison: c.poison,
    burn: c.burn,
    growthStacks: c.growthStacks,
    ephemeral: c.ephemeral,
    frozen: c.frozen,
    stunned: c.stunned,
    rooted: c.rooted,
    movedThisTurn: c.movedThisTurn,
    summonedThisTurn: c.summonedThisTurn,
    reattackUsed: c.reattackUsed,
    tempAtk: c.tempAtk,
    atkDownNext: c.atkDownNext,
    tempPierce: c.tempPierce,
    tempDouble: c.tempDouble,
    killGrowthCount: c.killGrowthCount,
    vengeanceStacks: c.vengeanceStacks,
    sick: c.sick,
    atkLeft: c.atkLeft,
    crabProtectedThisTurn: c.crabProtectedThisTurn,
  };
  return copy;
}

function clonePlayer(P: PlayerState): PlayerState {
  return {
    ...P,
    deck: P.deck.slice(),
    hand: P.hand.slice(),
    grave: P.grave.slice(),
    board: [cloneCreature(P.board[0]), cloneCreature(P.board[1]), cloneCreature(P.board[2]), cloneCreature(P.board[3]), cloneCreature(P.board[4]), cloneCreature(P.board[5])],
    briarMines: P.briarMines ? P.briarMines.slice() : [0, 0, 0, 0, 0, 0],
    igniteProcsBySlot: P.igniteProcsBySlot ? P.igniteProcsBySlot.slice() : [0, 0, 0, 0, 0, 0],
    traps: P.traps.length ? P.traps.map(t => ({ uid: t.uid, cardId: t.cardId })) : [],
    equip: P.equip ? { ...P.equip } : undefined,
  };
}

export function cloneState(st: GameState): GameState {
  return {
    ...st,
    p: [clonePlayer(st.p[0]), clonePlayer(st.p[1])],
    land: st.land ? { ...st.land } : null,
    terrainWaterUsed: st.terrainWaterUsed ? [st.terrainWaterUsed[0], st.terrainWaterUsed[1]] : undefined,
  };
}

// ---------------- Helpers & Queries ----------------
export function hasSkill(c: CreatureInstance, skill: SkillId): boolean {
  return c.skills.includes(skill);
}

/** Left, right, then the other row, for slots 0..5 */
const NEIGHBORS: readonly (readonly number[])[] = [[1, 3], [0, 2, 4], [1, 5], [4, 0], [3, 5, 1], [4, 2]];
export function neighbors(slot: number): readonly number[] {
  return NEIGHBORS[slot];
}

export function isOccupied(P: PlayerState, slot: number): boolean {
  return slot === P.masterSlot || P.board[slot] !== null;
}

export function isSlotRooted(P: PlayerState, slot: number): boolean {
  if (slot === P.masterSlot) return Boolean(P.masterRooted);
  return Boolean(P.board[slot]?.rooted);
}

export function isProtected(st: GameState, side: 0 | 1, slot: number): boolean {
  if (slot < 3) return false;
  const P = st.p[side];
  const frontSlot = slot - 3;
  return P.board[frontSlot] !== null || P.masterSlot === frontSlot;
}

export function countUndeadInGrave(P: PlayerState): number {
  let cnt = 0;
  for (const gid of P.grave) {
    const gc = getCard(gid);
    if (gc.type === 'creature' && gc.tribe === 'undead') cnt++;
  }
  return cnt;
}

export function getEffectiveCardCost(st: GameState, side: 0 | 1, cardId: string): number {
  const def = getCard(cardId);
  let cost = def.cost;
  const P = st.p[side];
  if (def.type === 'spell') {
    if (baseId(cardId) === 'd_destroy' && countUndeadInGrave(P) >= 4) {
      cost = Math.max(def.spellFx?.minCostFloor ?? 2, cost - 1);
    }
    if ((P.nextSpellDiscount ?? 0) > 0) {
      cost = Math.max(0, cost - P.nextSpellDiscount!);
    }
  }
  return cost;
}

export function getBloodPactEffectiveCost(P: PlayerState, rawHpCost: number): number {
  if (rawHpCost <= 0) return 0;
  if (!P.equipPactMitigateUsed && (P.equip?.firstPactMitigate ?? 0) > 0) {
    return Math.max(0, rawHpCost - P.equip!.firstPactMitigate!);
  }
  return rawHpCost;
}

/** Blood Pact safety gate: Master must strictly survive (and cannot abuse 1 HP for free pacts). */
export function canPayMasterHp(P: PlayerState, rawHpCost: number): boolean {
  if (rawHpCost <= 0) return true;
  const eff = getBloodPactEffectiveCost(P, rawHpCost);
  return P.hp > Math.max(1, eff);
}

export function isArtilleryShot(P: PlayerState, slot: number, c: CreatureInstance | null): boolean {
  if (!c || slot < 3 || !hasSkill(c, 'artillery')) return false;
  return isOccupied(P, slot - 3);
}

export function getActiveTribes(st: GameState, side: 0 | 1): Tribe[] {
  const counts: Partial<Record<Tribe, number>> = {};
  for (const c of st.p[side].board) {
    if (c?.tribe) counts[c.tribe] = (counts[c.tribe] ?? 0) + 1;
  }
  return (Object.keys(counts) as Tribe[]).filter(t => (counts[t] ?? 0) >= 2);
}

export function hasTribeSynergy(st: GameState, side: 0 | 1, tribe: Tribe): boolean {
  let n = 0;
  for (const c of st.p[side].board) {
    if (c?.tribe === tribe) n++;
  }
  return n >= 2;
}

function hasSolFormationActive(P: PlayerState): boolean {
  for (let s = 0; s < 6; s++) {
    const u = P.board[s];
    if (u && baseId(u.cardId) === 'l_sol') {
      const adjAllies = neighbors(s).filter(n => P.board[n] !== null).length;
      if (adjAllies >= 2) return true;
    }
  }
  return false;
}

export function getEffectiveAtk(st: GameState, side: 0 | 1, slot: number): number {
  const P = st.p[side];
  if (slot === P.masterSlot) {
    let mAtk = P.masterAtk + (P.tempMasterAtk ?? 0);
    if (P.masterMovedThisTurn && (P.equip?.moveMasterAtkBonus ?? 0) > 0) {
      mAtk += P.equip!.moveMasterAtkBonus!;
    }
    return Math.max(0, mAtk);
  }
  const c = P.board[slot];
  if (!c) return 0;
  const bid = baseId(c.cardId);
  let atk = c.atk + (c.tempAtk ?? 0);

  for (const n of neighbors(slot)) {
    const ally = P.board[n];
    if (ally && hasSkill(ally, 'rally')) atk += 1;
  }
  // Charge keyword: +1 ATK (and Pierce) if moved this turn
  if (hasSkill(c, 'charge') && c.movedThisTurn) {
    atk += 1;
  }
  // Static positional / tribe / graveyard passives
  if (bid === 'f_whelp') {
    const hasOtherDragon =
      P.board.some((u, idx) => idx !== slot && u?.tribe === 'dragon') ||
      P.hand.some(hid => getCard(hid).tribe === 'dragon');
    if (hasOtherDragon) atk += 1;
  } else if (bid === 'f_vanguard' && slot < 3) {
    atk += 1;
  } else if (bid === 'l_squire' && slot === 1) {
    atk += 1;
  } else if (bid === 'l_guard' && neighbors(P.masterSlot).includes(slot)) {
    atk += 1;
  } else if (bid === 'd_grave_hound') {
    atk += Math.min(2, Math.floor(countUndeadInGrave(P) / 2));
  }

  if ((c.tribe === 'knight' || hasSkill(c, 'artillery')) && hasSolFormationActive(P)) {
    atk += 1;
  }

  if (c.ephemeral && (P.equip?.ephemeralAtkBonus ?? 0) > 0) {
    atk += P.equip!.ephemeralAtkBonus!;
  }

  // Tribe Synergy ATK bonuses: dragon, knight, beast, undead (not soul tokens: they switch the bond on, real undead hit harder)
  if (c.tribe && (c.tribe === 'dragon' || c.tribe === 'knight' || c.tribe === 'beast' || (c.tribe === 'undead' && !c.ephemeral)) && hasTribeSynergy(st, side, c.tribe)) {
    atk += 1;
  }
  if (st.land) {
    const fx = getCard(st.land.cardId).landFx;
    if (fx) {
      if (st.land.owner === side && landMatchesCreature(fx.element, fx.alsoTribe, c.el, c.tribe) && fx.allyAtkBonus) {
        atk += fx.allyAtkBonus;
      }
      if (fx.enemyAtkPenalty && st.land.owner !== side && (!fx.frontOnlyPenalty || slot < 3)) {
        atk = Math.max(1, atk - fx.enemyAtkPenalty);
      }
    }
  }
  if (st.terrain === 'constellation') {
    atk += 1;
  }
  return Math.max(0, atk);
}

/** Computes target-aware combat ATK (Artillery +1, Flank +1, Prey/Burn/Shatter bonuses). */
function getTargetAwareAtk(st: GameState, side: 0 | 1, from: number, to: number): {
  atk: number;
  artillery: boolean;
  flank: boolean;
  noCounter: boolean;
  doubleShatter: boolean;
} {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const isMaster = from === P.masterSlot;
  const A = isMaster ? null : P.board[from];
  let atk = getEffectiveAtk(st, side, from);
  if (!A) {
    return { atk, artillery: false, flank: false, noCounter: false, doubleShatter: false };
  }

  const bid = baseId(A.cardId);
  const artillery = isArtilleryShot(P, from, A);
  const flank = hasSkill(A, 'flank') && Math.abs((from % 3) - (to % 3)) === 1;
  if (artillery) atk += 1;
  if (flank) atk += 1;

  const D = to === OP.masterSlot ? null : OP.board[to];
  let doubleShatter = false;
  if (D) {
    const isFrozen = D.frozen || D.stunned;
    const isPrey = D.poison > 0 || Boolean(D.rooted);
    const hasNegStatus = D.burn > 0 || D.poison > 0 || isFrozen || Boolean(D.rooted);

    if (bid === 'f_mage' && D.burn > 0) atk += 1;
    if (bid === 'w_acolyte' && isFrozen) atk += 2;
    if (bid === 'w_skadi' && isFrozen) atk += 3;
    if (bid === 'w_glacier' && isFrozen) doubleShatter = true;
    if (bid === 'g_wolf' && isPrey) atk += 1;
    if (bid === 'g_archer' && isPrey) atk += 2;
    if (bid === 'g_fenrir' && hasNegStatus) atk += 1;
    if (A.tribe === 'beast' && isPrey && P.board.some(u => u && baseId(u.cardId) === 'g_beast')) {
      atk += 1;
    }
    if (st.land && st.land.owner === side) {
      const lfx = getCard(st.land.cardId).landFx;
      if (lfx?.poisonHitBonus && D.poison > 0) atk += lfx.poisonHitBonus;
    }
    if (artillery && bid === 'n_cannon' && hasNegStatus) {
      atk += 2;
    }
  }
  if (bid === 'd_grave_hound' && to >= 3 && !isOccupied(OP, to - 3)) {
    atk += 1;
  }

  const noCounter =
    hasSkill(A, 'ranged') ||
    artillery ||
    (bid === 'd_assassin' && to >= 3 && D !== null);

  return { atk, artillery, flank, noCounter, doubleShatter };
}

function hasEffectivePierce(st: GameState, side: 0 | 1, A: CreatureInstance, D: CreatureInstance | null): boolean {
  if (hasSkill(A, 'pierce') || A.tempPierce) return true;
  if (hasSkill(A, 'charge') && A.movedThisTurn) return true;
  if (st.p[side].equip?.rootedPreyPierce && (A.tribe === 'beast' || A.tribe === 'spirit') && D?.rooted) {
    return true;
  }
  return false;
}

export function elemDmg(base: number, srcEl: ElementType, dstEl: ElementType): { dmg: number; superEff: boolean } {
  const mult = elementMultiplier(srcEl, dstEl);
  return { dmg: Math.ceil(base * mult), superEff: mult > 1 };
}

export function canSlotAttack(st: GameState, side: 0 | 1, slot: number): boolean {
  if (st.winner !== null) return false;
  const P = st.p[side];
  if (slot === P.masterSlot) {
    if (P.masterAtkLeft <= 0 || getEffectiveAtk(st, side, slot) <= 0) return false;
    // Master can attack if in front row OR front slot directly ahead is empty
    if (slot >= 3 && P.board[slot - 3] !== null) return false;
    return true;
  }
  const c = P.board[slot];
  if (!c || c.atkLeft <= 0 || c.stunned || c.sick) return false;
  const rangedOrFly = hasSkill(c, 'ranged') || hasSkill(c, 'flying');
  if (hasSkill(c, 'artillery') && !rangedOrFly) {
    if (!isArtilleryShot(P, slot, c)) return false;
  } else if (slot >= 3 && !rangedOrFly) {
    return false;
  }
  return getAttackTargets(st, side, slot).length > 0 && (getEffectiveAtk(st, side, slot) > 0 || hasSkill(c, 'artillery'));
}

export function getAttackTargets(st: GameState, side: 0 | 1, fromSlot: number): number[] {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const isMaster = fromSlot === P.masterSlot;
  const attacker = isMaster ? null : P.board[fromSlot];
  if (!isMaster && !attacker) return [];

  const reach = attacker ? (hasSkill(attacker, 'ranged') || hasSkill(attacker, 'flying')) : false;
  const artilleryOnly = Boolean(attacker && !reach && isArtilleryShot(P, fromSlot, attacker));
  const candidates: number[] = [];

  if (artilleryOnly) {
    const col = fromSlot % 3;
    for (const s of [col, col + 3]) {
      if (isOccupied(OP, s)) candidates.push(s);
    }
  } else {
    const canFlankBackCreatures = Boolean(attacker && fromSlot < 3 && hasSkill(attacker, 'flank'));
    const canPantherBypass = Boolean(attacker && fromSlot < 3 && baseId(attacker.cardId) === 'g_panther' && attacker.summonedThisTurn);
    for (let s = 0; s < 6; s++) {
      if (!isOccupied(OP, s)) continue;
      if (!reach && isProtected(st, opp, s)) {
        // Flank (adjacent col) & Panther (turn-1 stealth) bypass front-row protection ONLY against back-row CREATURES, never Enemy Master!
        const isEnemyBackCreature = s >= 3 && OP.board[s] !== null;
        const flankAllowed = canFlankBackCreatures && Math.abs((fromSlot % 3) - (s % 3)) === 1;
        if (!(isEnemyBackCreature && (flankAllowed || canPantherBypass))) continue;
      }
      candidates.push(s);
    }
  }

  const taunts = candidates.filter(s => {
    const c = OP.board[s];
    return c !== null && hasSkill(c, 'taunt');
  });
  return taunts.length > 0 ? taunts : candidates;
}

export function predictAttack(
  st: GameState,
  side: 0 | 1,
  from: number,
  to: number
): { dmg: number; counter: number; superEff: boolean; shield: boolean; why?: string } {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const isMasterAtk = from === P.masterSlot;
  const A = isMasterAtk ? null : P.board[from];
  const aEl = isMasterAtk ? P.el : (A?.el ?? 'neutral');
  const tInfo = getTargetAwareAtk(st, side, from, to);
  const atk = tInfo.atk;

  if (to === OP.masterSlot) {
    let dmg = atk;
    const notes: string[] = [];
    if (tInfo.artillery) notes.push('포격 +1');
    if (tInfo.flank) notes.push('기습 +1');
    const hasGuard = neighbors(OP.masterSlot).some(ns => OP.board[ns] && baseId(OP.board[ns]!.cardId) === 'l_guard');
    if (hasGuard && dmg > 0) {
      dmg = Math.max(0, dmg - 1);
      notes.push('근위 호위 -1');
    }
    const reduct = (OP.equip?.armorDamageReduct ?? 0) > 0 && (!OP.equip?.allFirstHitReduct || !OP.equipFirstHitReductUsedThisTurn);
    if (reduct && dmg > 1) {
      dmg = Math.max(1, dmg - OP.equip!.armorDamageReduct);
      notes.push(`갑옷 -${OP.equip!.armorDamageReduct}`);
    }
    const ward = OP.equipWardLeft ?? 0;
    if (ward > 0) notes.push(`결계 ${ward}`);
    const absorbedAll = ward > 0 && dmg <= ward;
    if (ward > 0) dmg = Math.max(0, dmg - ward);

    let counter = !tInfo.noCounter && (OP.equip?.thornsReflect ?? 0) > 0 ? OP.equip!.thornsReflect : 0;
    if (counter > 0) {
      if (A && from >= 3 && P.board[from - 3] && hasSkill(P.board[from - 3]!, 'chivalry')) {
        counter = Math.max(0, counter - 1);
      }
      if (A && A.shield) counter = 0;
      else if (isMasterAtk && (P.equipWardLeft ?? 0) > 0) counter = Math.max(0, counter - P.equipWardLeft!);
    }
    if (isMasterAtk && getEffectiveAtk(st, opp, OP.masterSlot) > 0) {
      counter += Math.max(0, getEffectiveAtk(st, opp, OP.masterSlot) - Math.max(0, (P.equipWardLeft ?? 0) - (OP.equip?.thornsReflect ?? 0)));
    }
    return { dmg, counter, superEff: false, shield: absorbedAll, why: notes.join(', ') || undefined };
  }

  const D = OP.board[to];
  if (!D) return { dmg: 0, counter: 0, superEff: false, shield: false };

  const res = elemDmg(atk, aEl, D.el);
  let dmg = res.dmg;
  const why: string[] = [];
  if (tInfo.artillery) why.push('포격');
  if (tInfo.flank) why.push('기습');
  if (tInfo.doubleShatter) {
    dmg *= 2;
    why.push('쇄빙 2배');
  }
  if ((D.frozen || D.stunned) && st.land && st.land.owner !== opp) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.frozenVuln) dmg += lfx.frozenVuln;
  }
  if (res.superEff) why.push('약점');
  else if (res.dmg < atk) why.push('상성 불리');
  if (!D.shield) {
    if (to < 3 && hasSkill(D, 'chivalry')) {
      dmg = Math.max(0, dmg - 1);
      why.push('기사도 -1');
    }
    if (dmg > 0 && to < 3 && D.tribe === 'knight' && hasTribeSynergy(st, opp, 'knight')) {
      dmg = Math.max(0, dmg - 1);
      why.push('기사단 -1');
    }
    if (dmg > 0 && baseId(D.cardId) === 'w_crab' && D.crabProtectedThisTurn) {
      dmg = Math.max(0, dmg - 1);
      why.push('빙갑 -1');
    }
  } else {
    dmg = 0;
    why.push('보호막');
  }

  const mantisFirstStrikeKill =
    A !== null && baseId(A.cardId) === 'g_mantis' && D.poison > 0 && !D.shield && dmg >= D.hp;
  const skipCounter = tInfo.noCounter || mantisFirstStrikeKill;

  let attackerShielded = A !== null && A.shield;
  let masterWard = isMasterAtk ? (P.equipWardLeft ?? 0) : 0;
  let counter = 0;
  if (!skipCounter) {
    const dAtk = getEffectiveAtk(st, opp, to);
    if (dAtk > 0) {
      const cRes = elemDmg(dAtk, D.el, aEl);
      let cDmg = cRes.dmg;
      if (isMasterAtk && (P.equip?.armorDamageReduct ?? 0) > 0 && cDmg > 1) {
        // 얼음 날개 (allFirstHitReduct): only the first hit of the turn is softened, counters included
        if (!P.equip?.allFirstHitReduct) cDmg = Math.max(1, cDmg - P.equip!.armorDamageReduct);
        // A preview only reads: the real hit marks the softening as used (see dealDamage)
        else if (!P.equipFirstHitReductUsedThisTurn) cDmg = Math.max(1, cDmg - P.equip!.armorDamageReduct);
      }
      if (A && from < 3 && hasSkill(A, 'chivalry')) cDmg = Math.max(0, cDmg - 1);
      if (cDmg > 0 && A && from < 3 && A.tribe === 'knight' && hasTribeSynergy(st, side, 'knight')) {
        cDmg = Math.max(0, cDmg - 1);
      }
      if (attackerShielded && cDmg > 0) {
        attackerShielded = false;
        cDmg = 0;
      } else if (isMasterAtk && masterWard > 0 && cDmg > 0) {
        const abs = Math.min(cDmg, masterWard);
        masterWard -= abs;
        cDmg -= abs;
      }
      counter += cDmg;
    }
  }
  if (!tInfo.artillery && !mantisFirstStrikeKill && hasSkill(D, 'thorns')) {
    let tDmg = 2;
    if (A && from >= 3 && P.board[from - 3] && hasSkill(P.board[from - 3]!, 'chivalry')) {
      tDmg = Math.max(0, tDmg - 1);
    }
    if (attackerShielded && tDmg > 0) {
      attackerShielded = false;
      tDmg = 0;
    } else if (isMasterAtk && masterWard > 0 && tDmg > 0) {
      const abs = Math.min(tDmg, masterWard);
      masterWard -= abs;
      tDmg -= abs;
    }
    counter += tDmg;
  }

  return { dmg, counter, superEff: res.superEff, shield: D.shield, why: why.filter(w => w !== '약점').join(', ') || undefined };
}

/**
 * The blow a player is shown before striking, tried out on a copy, so every answer a card gives back (a broken shield, a land,
 * a last word) is in the number. The rule alone missed about 1 in 50 of them. Face-down traps stay a surprise.
 */
export function previewAttack(st: GameState, side: 0 | 1, from: number, to: number): ReturnType<typeof predictAttack> {
  const pred = predictAttack(st, side, from, to);
  const foe: 0 | 1 = side === 0 ? 1 : 0;
  const copy = structuredClone(st);
  copy.p[foe].traps = [];
  try {
    const events = applyAction(copy, { type: 'attack', from, to });
    const sum = (s: 0 | 1, slot: number) =>
      events.reduce((n, e) => n + (e.kind === 'dmg' && e.side === s && e.slot === slot ? e.amount : 0), 0);
    return { ...pred, counter: sum(side, from), dmg: pred.shield ? pred.dmg : Math.max(pred.dmg, sum(foe, to)) };
  } catch {
    return pred;
  }
}

/**
 * Sacrifices a Lv.3 (boss) creature needs, counted by weight: a Lv.1 counts 1, a Lv.2 or bigger counts 2.
 * Balance stage 3 user decision: boss cards may be taken 3 to a deck, so calling one costs three sacrifices (was two).
 */
export const LV3_SACRIFICE_WEIGHT = 3;
export function sacrificeWeight(c: CreatureInstance): number {
  return c.tier >= 2 ? 2 : 1;
}

/** Extra souls to call a big creature with no sacrifice: 2 per sacrifice it would need (Lv.2 +2, Lv.3 +6) */
export function soulSummonExtra(tier: number): number {
  return tier >= 3 ? LV3_SACRIFICE_WEIGHT * 2 : tier === 2 ? 2 : 0;
}

export function getCreaturePlayOptions(
  st: GameState,
  side: 0 | 1,
  cardId: string
): { slot: number; sacrifices: number[] }[] {
  const def = getCard(cardId);
  if (def.type !== 'creature') return [];
  const P = st.p[side];
  const tier = def.tier ?? 1;

  if (tier === 1) {
    const out: { slot: number; sacrifices: number[] }[] = [];
    for (let s = 0; s < 6; s++) {
      if (!isOccupied(P, s)) out.push({ slot: s, sacrifices: [] });
    }
    return out;
  }

  const allySlots: number[] = [];
  for (let s = 0; s < 6; s++) {
    if (P.board[s] !== null) allySlots.push(s);
  }
  const forced: { slot: number; sacrifices: number[] }[] = [];
  if (P.mana >= def.cost + soulSummonExtra(tier)) {
    for (let s = 0; s < 6; s++) if (!isOccupied(P, s)) forced.push({ slot: s, sacrifices: [] });
  }

  if (tier === 2) {
    return [...allySlots.map(s => ({ slot: s, sacrifices: [s] })), ...forced];
  }

  // Lv.3: sacrifices worth LV3_SACRIFICE_WEIGHT — a Lv.2+ with one more, or three Lv.1. It lands on the last one
  // (or, when the chosen ones sit in both rows, on one in the other row too).
  const out: { slot: number; sacrifices: number[] }[] = [];
  const w = (s: number) => sacrificeWeight(P.board[s]!);
  const push = (set: number[]) => {
    const last = set[set.length - 1];
    out.push({ slot: last, sacrifices: set });
    const other = set.filter(s => (s < 3) !== (last < 3));
    if (other.length) {
      const o = other[other.length - 1];
      out.push({ slot: o, sacrifices: [...set.filter(s => s !== o), o] });
    }
  };
  for (let i = 0; i < allySlots.length; i++) {
    for (let j = i + 1; j < allySlots.length; j++) {
      const a = allySlots[i];
      const b = allySlots[j];
      if (w(a) + w(b) >= LV3_SACRIFICE_WEIGHT) {
        push([a, b]);
        continue;
      }
      for (let k = j + 1; k < allySlots.length; k++) {
        const c = allySlots[k];
        if (w(a) + w(b) + w(c) >= LV3_SACRIFICE_WEIGHT && w(c) === 1) push([a, b, c]);
      }
    }
  }
  return [...out, ...forced];
}

export function getSpellTargets(
  st: GameState,
  side: 0 | 1,
  cardId: string
): ({ side: 0 | 1; slot: number } | null)[] {
  const def = getCard(cardId);
  if (def.type !== 'spell' || !def.spellFx) return [];
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];

  if (def.spellFx.kind === 'abyssContract' && !canPayMasterHp(P, 2)) {
    return [];
  }

  if (def.spellFx.kind === 'reviveFromGrave') {
    const hasEmpty = [0, 1, 2, 3, 4, 5].some(s => !isOccupied(P, s));
    const hasDeadCreature = P.grave.some(id => getCard(id).type === 'creature');
    return hasEmpty && hasDeadCreature ? [null] : [];
  }

  switch (def.spellFx.tgt) {
    case 'none':
      return [null];
    case 'enemyCreature': {
      const out: { side: 0 | 1; slot: number }[] = [];
      for (let s = 0; s < 6; s++) if (OP.board[s]) out.push({ side: opp, slot: s });
      return out;
    }
    case 'enemyAny': {
      const out: { side: 0 | 1; slot: number }[] = [];
      for (let s = 0; s < 6; s++) if (isOccupied(OP, s)) out.push({ side: opp, slot: s });
      return out;
    }
    case 'enemySlot': {
      const out: { side: 0 | 1; slot: number }[] = [];
      for (let s = 0; s < 6; s++) {
        if (s !== OP.masterSlot) out.push({ side: opp, slot: s });
      }
      return out;
    }
    case 'enemyRow': {
      const out: { side: 0 | 1; slot: number }[] = [];
      if ([0, 1, 2].some(s => isOccupied(OP, s))) out.push({ side: opp, slot: 1 });
      if ([3, 4, 5].some(s => isOccupied(OP, s))) out.push({ side: opp, slot: 4 });
      return out.length > 0 ? out : [{ side: opp, slot: 1 }];
    }
    case 'enemyCol': {
      const out: { side: 0 | 1; slot: number }[] = [];
      for (const col of [0, 1, 2]) {
        if (isOccupied(OP, col)) out.push({ side: opp, slot: col });
        else if (isOccupied(OP, col + 3)) out.push({ side: opp, slot: col + 3 });
      }
      return out;
    }
    case 'allyCreature': {
      const out: { side: 0 | 1; slot: number }[] = [];
      for (let s = 0; s < 6; s++) if (P.board[s]) out.push({ side, slot: s });
      return out;
    }
    case 'allyAny': {
      const out: { side: 0 | 1; slot: number }[] = [];
      for (let s = 0; s < 6; s++) if (isOccupied(P, s)) out.push({ side, slot: s });
      return out;
    }
  }
}

export function getEffectiveMasterSkillCost(P: PlayerState): number {
  const m = MASTERS[P.masterId];
  const rawCost = P.masterStyle === 'B' ? m.styleBCost : m.skillCost;
  return Math.max(1, rawCost - (P.equip?.skillCostDiscount ?? 0));
}

export function getMasterSkillTargets(st: GameState, side: 0 | 1): ({ side: 0 | 1; slot: number } | null)[] {
  const P = st.p[side];
  const cost = getEffectiveMasterSkillCost(P);
  if (P.skillUsed || P.mana < cost || st.winner !== null) return [];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const style = P.masterStyle ?? 'A';

  if (P.masterId === 'kain') {
    const out: { side: 0 | 1; slot: number }[] = [];
    if (style === 'B') {
      for (let s = 0; s < 6; s++) if (OP.board[s]) out.push({ side: opp, slot: s });
    } else {
      for (let s = 0; s < 6; s++) if (isOccupied(OP, s)) out.push({ side: opp, slot: s });
    }
    return out;
  }
  if (P.masterId === 'sera') {
    const out: { side: 0 | 1; slot: number }[] = [];
    if (style === 'B') {
      for (const col of [0, 1, 2]) {
        if (isOccupied(OP, col)) out.push({ side: opp, slot: col });
        else if (isOccupied(OP, col + 3)) out.push({ side: opp, slot: col + 3 });
      }
      return out;
    }
    for (let s = 0; s < 6; s++) if (isOccupied(P, s)) out.push({ side, slot: s });
    return out;
  }
  if (P.masterId === 'nox') {
    if (style === 'B') {
      if (!canPayMasterHp(P, 2)) return [];
      const out: { side: 0 | 1; slot: number }[] = [];
      for (let s = 0; s < 6; s++) if (OP.board[s]) out.push({ side: opp, slot: s });
      return out;
    }
    const out: { side: 0 | 1; slot: number }[] = [];
    for (let s = 0; s < 6; s++) if (!isOccupied(P, s)) out.push({ side, slot: s });
    return out;
  }
  if (P.masterId === 'roan') {
    const out: { side: 0 | 1; slot: number }[] = [];
    if (style === 'B') {
      for (let s = 0; s < 6; s++) if (isOccupied(OP, s)) out.push({ side: opp, slot: s });
    } else {
      for (let s = 0; s < 6; s++) if (isOccupied(P, s)) out.push({ side, slot: s });
    }
    return out;
  }
  if (P.masterId === 'erin') {
    const out: { side: 0 | 1; slot: number }[] = [];
    if (style === 'B') {
      for (let s = 0; s < 6; s++) if (s !== OP.masterSlot) out.push({ side: opp, slot: s });
    } else {
      for (let s = 0; s < 6; s++) if (isOccupied(P, s)) out.push({ side, slot: s });
    }
    return out;
  }
  // chloe
  const out: { side: 0 | 1; slot: number }[] = [];
  if (style === 'B') {
    for (let s = 0; s < 6; s++) if (isOccupied(OP, s)) out.push({ side: opp, slot: s });
  } else {
    for (let s = 0; s < 6; s++) if (OP.board[s]) out.push({ side: opp, slot: s });
  }
  return out;
}

/** 0..1 progress toward the once-a-battle move */
export function ultimateProgress(P: PlayerState): number {
  if (P.ultUsed) return 0;
  if (P.hp * 2 <= P.maxHp) return 1;
  return Math.min(1, (P.ultCharge ?? 0) / 100);
}

export function isUltimateReady(P: PlayerState): boolean {
  return !P.ultUsed && P.hp > 0 && ultimateProgress(P) >= 1;
}

export function getUltimateTargets(st: GameState, side: 0 | 1): ({ side: 0 | 1; slot: number } | null)[] {
  const P = st.p[side];
  if (st.winner !== null || !isUltimateReady(P) || (side === 1 && st.isBossStage)) return [];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  if (P.masterId === 'kain') {
    const out: { side: 0 | 1; slot: number }[] = [];
    for (let col = 0; col < 3; col++) {
      if (isOccupied(OP, col)) out.push({ side: opp, slot: col });
      else if (isOccupied(OP, col + 3)) out.push({ side: opp, slot: col + 3 });
    }
    return out;
  }
  if (P.masterId === 'nox') {
    for (let s = 0; s < 6; s++) if (!isOccupied(P, s)) return [{ side, slot: P.masterSlot }];
    return [];
  }
  return [{ side, slot: P.masterSlot }];
}

export function getValidMoves(st: GameState, side: 0 | 1): { from: number; to: number }[] {
  const P = st.p[side];
  if (P.moveUsed || st.winner !== null) return [];
  const out: { from: number; to: number }[] = [];
  for (let a = 0; a < 6; a++) {
    const ca = P.board[a];
    if ((ca && ca.stunned) || isSlotRooted(P, a)) continue;
    for (let b = a + 1; b < 6; b++) {
      const cb = P.board[b];
      if ((cb && cb.stunned) || isSlotRooted(P, b)) continue;
      if (!isOccupied(P, a) && !isOccupied(P, b)) continue;
      out.push({ from: a, to: b });
    }
  }
  return out;
}

export function legalActions(st: GameState, includeMoves = true): Action[] {
  if (st.winner !== null) return [];
  const side = st.cur;
  const P = st.p[side];
  const actions: Action[] = [];

  const seenCard = new Set<string>();
  P.hand.forEach((id, handIdx) => {
    if (seenCard.has(id)) return;
    const def = getCard(id);
    const effCost = getEffectiveCardCost(st, side, id);
    if (effCost > P.mana) return;
    seenCard.add(id);

    if (def.type === 'creature') {
      for (const opt of getCreaturePlayOptions(st, side, id)) {
        actions.push({ type: 'playCreature', handIdx, slot: opt.slot, sacrifices: opt.sacrifices });
      }
    } else if (def.type === 'spell') {
      for (const target of getSpellTargets(st, side, id)) {
        actions.push({ type: 'playSpell', handIdx, target });
      }
    } else if (def.type === 'trap') {
      if (P.traps.length < RULES.maxTraps) {
        actions.push({ type: 'setTrap', handIdx });
      }
    } else if (def.type === 'land') {
      if (!st.land || st.land.cardId !== id || st.land.owner !== side) {
        actions.push({ type: 'playLand', handIdx });
      }
    }
  });

  for (let s = 0; s < 6; s++) {
    if (!canSlotAttack(st, side, s)) continue;
    for (const to of getAttackTargets(st, side, s)) {
      actions.push({ type: 'attack', from: s, to });
    }
  }

  for (const target of getMasterSkillTargets(st, side)) {
    actions.push({ type: 'masterSkill', target });
  }

  for (const target of getUltimateTargets(st, side)) {
    actions.push({ type: 'masterUltimate', target });
  }

  if (includeMoves) {
    for (const m of getValidMoves(st, side)) {
      actions.push({ type: 'move', from: m.from, to: m.to });
    }
  }

  actions.push({ type: 'endTurn' });
  return actions;
}

// ---------------- Internal Resolution & Archetype Engines ----------------
declare module '../types' {
  interface CreatureInstance {
    crabProtectedThisTurn?: boolean;
  }
}

function pushEv(ev: GameEvent[] | null, e: GameEvent) {
  if (ev) ev.push(e);
}

function grantShieldToCreature(st: GameState, side: 0 | 1, slot: number, ev: GameEvent[] | null, showEvent = true) {
  const P = st.p[side];
  const c = P.board[slot];
  if (!c) return;
  const wasUnshielded = !c.shield;
  c.shield = true;
  if (wasUnshielded && (P.equip?.firstShieldBonusHp ?? 0) > 0 && !P.equipShieldBonusHpUsed) {
    P.equipShieldBonusHpUsed = true;
    c.hp += P.equip!.firstShieldBonusHp!;
    c.maxHp += P.equip!.firstShieldBonusHp!;
  }
  if (showEvent) pushEv(ev, { kind: 'buff', side, slot, text: '보호막' });
}

function cleanseNegativeStatus(c: CreatureInstance) {
  c.poison = 0;
  c.burn = 0;
  c.frozen = false;
  c.stunned = false;
  c.rooted = false;
  if ((c.tempAtk ?? 0) < 0) c.tempAtk = 0;
}

function applyRoot(st: GameState, side: 0 | 1, slot: number, ev: GameEvent[] | null) {
  const P = st.p[side];
  if (slot === P.masterSlot) {
    P.masterRooted = true;
    pushEv(ev, { kind: 'buff', side, slot, text: '속박' });
  } else if (P.board[slot] && P.board[slot]!.hp > 0) {
    P.board[slot]!.rooted = true;
    pushEv(ev, { kind: 'buff', side, slot, text: '속박' });
  }
}

function checkBriarMine(st: GameState, side: 0 | 1, slot: number, ev: GameEvent[] | null) {
  const P = st.p[side];
  if (!P.briarMines || (P.briarMines[slot] ?? 0) <= 0) return;
  const c = P.board[slot];
  if (!c || c.hp <= 0) return;
  P.briarMines[slot] = 0;
  pushEv(ev, { kind: 'buff', side, slot, text: '가시포자 지뢰!' });
  dealDamage(st, side, slot, 3, ev, { isSpellOrPierce: true, isTrigger: true });
  if (P.board[slot] && P.board[slot]!.hp > 0) {
    P.board[slot]!.poison = Math.max(P.board[slot]!.poison, 3);
    applyRoot(st, side, slot, ev);
  }
}

/** Fire Burn + 3-stack Ignite (`염폭`) engine. Returns true if 3-stack detonation triggered. */
function applyBurn(
  st: GameState,
  dstSide: 0 | 1,
  dstSlot: number,
  stacks: number,
  srcSide: 0 | 1,
  ev: GameEvent[] | null
): boolean {
  if (stacks <= 0) return false;
  const DP = st.p[dstSide];
  const SP = st.p[srcSide];
  const c = DP.board[dstSlot];
  if (!c || c.hp <= 0) return false;

  c.burn = (c.burn ?? 0) + stacks;
  pushEv(ev, { kind: 'buff', side: dstSide, slot: dstSlot, text: `화상 ${c.burn}` });

  if (!DP.igniteProcsBySlot) DP.igniteProcsBySlot = [0, 0, 0, 0, 0, 0];
  if (c.burn >= 3 && (DP.igniteProcsBySlot[dstSlot] ?? 0) < 1) {
    DP.igniteProcsBySlot[dstSlot] = 1;
    c.burn = 0;
    let igniteDmg = 2;
    if ((SP.equip?.firstIgniteBonusDmg ?? 0) > 0 && !SP.equipIgniteBonusUsed) {
      SP.equipIgniteBonusUsed = true;
      igniteDmg += SP.equip!.firstIgniteBonusDmg!;
    }
    if (SP.equip?.firstIgniteRefreshSkill && !SP.equipIgniteRefreshUsed) {
      SP.equipIgniteRefreshUsed = true;
      SP.skillUsed = false;
      pushEv(ev, { kind: 'buff', side: srcSide, slot: SP.masterSlot, text: '염폭 공명: 기술 재충전' });
    }
    pushEv(ev, { kind: 'buff', side: dstSide, slot: dstSlot, text: '염폭!' });

    const col = dstSlot % 3;
    const hitSlots = [dstSlot];
    if (col > 0) hitSlots.push(dstSlot - 1);
    if (col < 2) hitSlots.push(dstSlot + 1);
    for (const hs of hitSlots) {
      if (isOccupied(DP, hs)) {
        dealDamage(st, dstSide, hs, igniteDmg, ev, { isSpellOrPierce: true, isTrigger: true });
      }
    }

    if (st.land && st.land.owner === srcSide) {
      const lfx = getCard(st.land.cardId).landFx;
      if (lfx?.igniteMasterDmg && (SP.igniteMasterProcsThisTurn ?? 0) < 2) {
        SP.igniteMasterProcsThisTurn = (SP.igniteMasterProcsThisTurn ?? 0) + 1;
        dealDamage(st, dstSide, DP.masterSlot, lfx.igniteMasterDmg, ev, { isSpellOrPierce: true, isTrigger: true });
      }
    }
    return true;
  }
  return false;
}

/** Water Forced Displacement hook (capped at 2/turn on active player's turn). */
function onEnemyDisplaced(st: GameState, moverSide: 0 | 1, victimSide: 0 | 1, newSlot: number, ev: GameEvent[] | null) {
  const VP = st.p[victimSide];
  const MP = st.p[moverSide];
  checkBriarMine(st, victimSide, newSlot, ev);
  if (!VP.board[newSlot] || VP.board[newSlot]!.hp <= 0) return;

  if (st.cur === moverSide) {
    if ((MP.equip?.firstDisplaceBonusDmg ?? 0) > 0 && !MP.equipDisplaceBonusUsed) {
      MP.equipDisplaceBonusUsed = true;
      dealDamage(st, victimSide, newSlot, MP.equip!.firstDisplaceBonusDmg!, ev, { isSpellOrPierce: true, isTrigger: true });
    }
    const undineCount = MP.board.filter(u => u && baseId(u.cardId) === 'w_undine').length;
    for (let i = 0; i < undineCount; i++) {
      if ((MP.undineProcsThisTurn ?? 0) >= 2) break;
      if (!VP.board[newSlot] || VP.board[newSlot]!.hp <= 0) break;
      MP.undineProcsThisTurn = (MP.undineProcsThisTurn ?? 0) + 1;
      dealDamage(st, victimSide, newSlot, 1, ev, { isSpellOrPierce: true, isTrigger: true });
      if (VP.board[newSlot]) {
        VP.board[newSlot]!.tempAtk = (VP.board[newSlot]!.tempAtk ?? 0) - 1;
        pushEv(ev, { kind: 'buff', side: victimSide, slot: newSlot, text: '해류 -1' });
      }
    }
    if (st.land && st.land.owner === moverSide) {
      const lfx = getCard(st.land.cardId).landFx;
      if (lfx?.forcedMoveDmg && (MP.trenchProcsThisTurn ?? 0) < 2 && VP.board[newSlot] && VP.board[newSlot]!.hp > 0) {
        MP.trenchProcsThisTurn = (MP.trenchProcsThisTurn ?? 0) + 1;
        dealDamage(st, victimSide, newSlot, lfx.forcedMoveDmg, ev, { isSpellOrPierce: true, isTrigger: true });
      }
    }
  }
}

function triggerShatterClearAndResonance(
  st: GameState,
  attackerSide: 0 | 1,
  victimSide: 0 | 1,
  victimSlot: number,
  ev: GameEvent[] | null
) {
  const VP = st.p[victimSide];
  const AP = st.p[attackerSide];
  const v = VP.board[victimSlot];
  if (v) {
    v.frozen = false;
    v.stunned = false;
  }
  if (AP.equip?.firstShatterAdjFreeze && !AP.equipShatterFreezeUsed) {
    const adj = neighbors(victimSlot).find(ns => VP.board[ns] && VP.board[ns]!.hp > 0 && !VP.board[ns]!.frozen);
    if (adj !== undefined) {
      AP.equipShatterFreezeUsed = true;
      VP.board[adj]!.frozen = true;
      pushEv(ev, { kind: 'freeze', side: victimSide, slot: adj });
    }
  }
}

/** Light Aegis (`천벌`) hook whenever an ally shield breaks or is actively discharged. */
function onAllyShieldLost(
  st: GameState,
  side: 0 | 1,
  slot: number,
  ev: GameEvent[] | null,
  attackerOppSlot?: number,
  isTrigger?: boolean
) {
  if (isTrigger) return;
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const c = P.board[slot];
  const aegisBonus = P.equip?.aegisBonusDmg ?? 0;

  if (c && baseId(c.cardId) === 'l_wisp' && attackerOppSlot !== undefined && isOccupied(OP, attackerOppSlot)) {
    dealDamage(st, opp, attackerOppSlot, 2 + aegisBonus, ev, { isSpellOrPierce: true, isTrigger: true });
  }
  if (c && baseId(c.cardId) === 'l_seraph') {
    c.tempAtk = (c.tempAtk ?? 0) + 1;
    if (attackerOppSlot !== undefined && isOccupied(OP, attackerOppSlot)) {
      dealDamage(st, opp, attackerOppSlot, 2 + aegisBonus, ev, { isSpellOrPierce: true, isTrigger: true });
    }
  }
  if (st.land && st.land.owner === side && !P.firstShieldPopUsedThisTurn) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.firstShieldPopDmg && attackerOppSlot !== undefined && isOccupied(OP, attackerOppSlot)) {
      P.firstShieldPopUsedThisTurn = true;
      dealDamage(st, opp, attackerOppSlot, lfx.firstShieldPopDmg + aegisBonus, ev, { isSpellOrPierce: true, isTrigger: true });
    }
  }

  // Archon passive (capped at 3 procs/turn across player)
  for (let s = 0; s < 6; s++) {
    const u = P.board[s];
    if (!u || u.hp <= 0 || baseId(u.cardId) !== 'l_archon') continue;
    if ((P.archonProcsThisTurn ?? 0) >= 3) break;
    P.archonProcsThisTurn = (P.archonProcsThisTurn ?? 0) + 1;
    const col = s % 3;
    const enemyUnits = [0, 1, 2, 3, 4, 5].filter(es => OP.board[es] && OP.board[es]!.hp > 0);
    if (enemyUnits.length > 0) {
      const pick =
        OP.board[col] && OP.board[col]!.hp > 0
          ? col
          : OP.board[col + 3] && OP.board[col + 3]!.hp > 0
            ? col + 3
            : enemyUnits[0];
      dealDamage(st, opp, pick, 2 + aegisBonus, ev, { isSpellOrPierce: true, isTrigger: true });
    } else {
      dealDamage(st, opp, OP.masterSlot, 1, ev, { isSpellOrPierce: true, isTrigger: true });
    }
  }
}

/** Blood Pact payment (bypasses Ward, does not grant Ult charge, triggers Dark Pact Land & 3-Set). */
function payMasterHp(st: GameState, side: 0 | 1, rawCost: number, ev: GameEvent[] | null): boolean {
  const P = st.p[side];
  if (!canPayMasterHp(P, rawCost)) return false;
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  let eff = rawCost;
  if (!P.equipPactMitigateUsed && (P.equip?.firstPactMitigate ?? 0) > 0) {
    P.equipPactMitigateUsed = true;
    eff = Math.max(0, rawCost - P.equip!.firstPactMitigate!);
  }
  if (eff > 0) {
    P.hp -= eff;
    pushEv(ev, { kind: 'dmg', side, slot: P.masterSlot, amount: eff, targetName: P.name });
  }
  P.selfDamagedThisTurn = true;

  if (st.land && st.land.owner === side && !P.pactDrainUsedThisTurn) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.selfHarmDrain) {
      P.pactDrainUsedThisTurn = true;
      const got = dealDamage(st, opp, OP.masterSlot, lfx.selfHarmDrain, ev, { isSpellOrPierce: true, isTrigger: true });
      if (got.dealt > 0) healSlot(st, side, P.masterSlot, got.dealt, ev);
    }
  }
  if (P.equip?.firstReviveOrPactDraw && !P.equipRevivePactDrawUsed) {
    P.equipRevivePactDrawUsed = true;
    drawCards(st, side, ev, 1);
  }
  return true;
}

/** Global 1/turn cap on stealing enemy next-turn Soul. */
function stealEnemyNextTurnMana(st: GameState, side: 0 | 1, ev: GameEvent[] | null) {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  if (P.soulStolenThisTurn) return;
  P.soulStolenThisTurn = true;
  OP.nextTurnManaPenalty = Math.min(1, (OP.nextTurnManaPenalty ?? 0) + 1);
  pushEv(ev, { kind: 'buff', side: opp, slot: OP.masterSlot, text: '다음 턴 소울 -1' });
}

/** Executes `[유언]` (`onDeath`) + shared ally-loss passives (Lantern Wraith, Cerberus, Graveyard, Dark Head). */
function triggerDeathrattleAndLossHooks(
  st: GameState,
  side: 0 | 1,
  slot: number,
  c: CreatureInstance,
  ev: GameEvent[] | null,
  isSacrifice: boolean
) {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const def = getCard(c.cardId);

  if (def.onDeath) {
    const col = slot % 3;
    switch (def.onDeath.kind) {
      case 'cinderSplashBurn': {
        for (const tc of [col - 1, col, col + 1]) {
          if (tc < 0 || tc > 2) continue;
          const targetSlot = OP.board[tc] ? tc : OP.board[tc + 3] ? tc + 3 : -1;
          if (targetSlot >= 0) applyBurn(st, opp, targetSlot, def.onDeath.value, side, ev);
        }
        break;
      }
      case 'shroomColPoison': {
        for (const ts of [col, col + 3]) {
          if (OP.board[ts] && OP.board[ts]!.hp > 0) {
            OP.board[ts]!.poison = Math.max(OP.board[ts]!.poison, 3);
            pushEv(ev, { kind: 'buff', side: opp, slot: ts, text: '맹독' });
          }
        }
        break;
      }
      case 'spawnBoneSoul': {
        const empty = [0, 1, 2, 3, 4, 5].find(s => !isOccupied(P, s));
        if (empty !== undefined) {
          const tok = createCreature(st, 'tok_bone_soul', side);
          tok.ephemeral = true;
          P.board[empty] = tok;
          pushEv(ev, { kind: 'summon', side, slot: empty, cardId: 'tok_bone_soul', sacrificed: [] });
        }
        break;
      }
    }
  }

  // Lantern Wraith: sitting in back row behind a front-row ally that died or was sacrificed (1/turn)
  if (slot < 3 && P.board[slot + 3] && baseId(P.board[slot + 3]!.cardId) === 'd_lantern_wraith' && (P.lanternProcsThisTurn ?? 0) < 1) {
    P.lanternProcsThisTurn = (P.lanternProcsThisTurn ?? 0) + 1;
    dealDamage(st, opp, OP.masterSlot, 1, ev, { isSpellOrPierce: true, isTrigger: true });
    healSlot(st, side, P.masterSlot, 1, ev);
  }

  // Cerberus: permanent +1 ATK on ally death/sacrifice (max +2)
  for (let s = 0; s < 6; s++) {
    const u = P.board[s];
    if (u && u.hp > 0 && baseId(u.cardId) === 'f_cerberus' && (u.vengeanceStacks ?? 0) < 2) {
      u.vengeanceStacks = (u.vengeanceStacks ?? 0) + 1;
      u.atk += 1;
      pushEv(ev, { kind: 'buff', side, slot: s, text: '업화 +1' });
    }
  }

  // Dark Head Equipment: first ally death/sacrifice grants +1 Soul
  if (P.equip?.firstDeathGainMana && !P.equipDeathManaUsed) {
    P.equipDeathManaUsed = true;
    P.mana = Math.min(RULES.maxMana, P.mana + 1);
  }

  // Dark Land (`d_land`): +1 Soul (1/turn) and 1 dmg to enemy Master (1/turn, non-token) on ally death OR sacrifice
  if (st.land && st.land.owner === side) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.onDeathManaAndBurn) {
      if (!P.graveManaUsedThisTurn) {
        P.graveManaUsedThisTurn = true;
        P.mana = Math.min(RULES.maxMana, P.mana + 1);
      }
      if (!getCard(c.cardId).tokenOnly && (P.graveBurnProcsThisTurn ?? 0) < 1) {
        P.graveBurnProcsThisTurn = (P.graveBurnProcsThisTurn ?? 0) + 1;
        dealDamage(st, opp, OP.masterSlot, 1, ev, { isSpellOrPierce: true, isTrigger: true });
      }
    }
  }

  // Forest Mire Land (`g_land_mire`): poisoned enemy death drains 1 HP
  if (!isSacrifice && c.poison > 0 && st.land && st.land.owner === opp) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.poisonDeathDrain) {
      dealDamage(st, side, P.masterSlot, lfx.poisonDeathDrain, ev, { isSpellOrPierce: true, isTrigger: true });
      healSlot(st, opp, OP.masterSlot, lfx.poisonDeathDrain, ev);
    }
  }
}

function dealDamage(
  st: GameState,
  side: 0 | 1,
  slot: number,
  amount: number,
  ev: GameEvent[] | null,
  opts?: {
    ignoreShield?: boolean;
    superEff?: boolean;
    isSpellOrPierce?: boolean;
    isCombat?: boolean;
    isTrigger?: boolean;
    attackerOppSlot?: number;
  }
): { dealt: number; over: number } {
  if (amount <= 0) return { dealt: 0, over: 0 };
  const P = st.p[side];

  // Chivalry back-row protection from pierce/spell damage
  if (opts?.isSpellOrPierce && slot >= 3) {
    const front = P.board[slot - 3];
    if (front && hasSkill(front, 'chivalry')) {
      amount = Math.max(0, amount - 1);
      if (amount === 0) return { dealt: 0, over: 0 };
    }
  }

  if (slot === P.masterSlot) {
    if (opts?.isCombat) {
      const hasGuard = neighbors(P.masterSlot).some(ns => P.board[ns] && baseId(P.board[ns]!.cardId) === 'l_guard');
      if (hasGuard) {
        amount = Math.max(0, amount - 1);
        if (amount <= 0) return { dealt: 0, over: 0 };
      }
    }
    if ((P.equip?.armorDamageReduct ?? 0) > 0 && amount > 1) {
      if (P.equip?.allFirstHitReduct) {
        if (!P.equipFirstHitReductUsedThisTurn) {
          P.equipFirstHitReductUsedThisTurn = true;
          amount = Math.max(1, amount - P.equip!.armorDamageReduct);
        }
      } else if (opts?.isCombat) {
        amount = Math.max(1, amount - P.equip!.armorDamageReduct);
      }
    }
    if (!opts?.ignoreShield && (P.equipWardLeft ?? 0) > 0) {
      const hadWard = P.equipWardLeft!;
      const absorbed = Math.min(amount, hadWard);
      P.equipWardLeft! -= absorbed;
      amount -= absorbed;
      if (hadWard > 0 && P.equipWardLeft === 0 && P.equip?.wardBreakFrontShield && !P.equipWardBreakShieldUsed) {
        P.equipWardBreakShieldUsed = true;
        const frontAlly = [0, 1, 2, 3, 4, 5].find(s => P.board[s] && !P.board[s]!.shield);
        if (frontAlly !== undefined) grantShieldToCreature(st, side, frontAlly, ev);
      }
      if (amount <= 0) {
        pushEv(ev, { kind: 'shieldBlock', side, slot });
        return { dealt: 0, over: 0 };
      }
    }
    if (side === 0 && !P.heldOn && P.hp > 10 && P.hp - amount <= 0) {
      P.heldOn = true;
      amount = P.hp - 1;
      pushEv(ev, { kind: 'buff', side, slot, text: '버텨냈어요! 체력 1' });
    }
    P.hp -= amount;
    P.ultCharge = (P.ultCharge ?? 0) + amount * 4;
    if (side === 1) st.p[0].ultCharge = (st.p[0].ultCharge ?? 0) + amount * 2;
    pushEv(ev, { kind: 'dmg', side, slot, amount, superEff: opts?.superEff, targetName: P.name });
    if (side === 1 && st.isBossStage && !st.bossPhase2Triggered && P.hp > 0 && P.hp * 2 <= P.maxHp) {
      triggerBossPhase2(st, ev);
    }
    return { dealt: amount, over: 0 };
  }

  const c = P.board[slot];
  if (!c) return { dealt: 0, over: 0 };

  if ((c.frozen || c.stunned) && st.land && st.land.owner !== side) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.frozenVuln) amount += lfx.frozenVuln;
  }

  if (c.shield && !opts?.ignoreShield) {
    c.shield = false;
    pushEv(ev, { kind: 'shieldBlock', side, slot });
    onAllyShieldLost(st, side, slot, ev, opts?.attackerOppSlot, opts?.isTrigger);
    return { dealt: 0, over: 0 };
  }

  if (opts?.isCombat && slot < 3 && hasSkill(c, 'chivalry')) {
    amount = Math.max(0, amount - 1);
    if (amount === 0) return { dealt: 0, over: 0 };
  }
  if (opts?.isCombat && slot < 3 && c.tribe === 'knight' && hasTribeSynergy(st, side, 'knight')) {
    amount = Math.max(0, amount - 1);
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'knight', text: '기사단 결속: 앞줄이 피해를 1 덜 받아요' });
    if (amount === 0) return { dealt: 0, over: 0 };
  }
  if (baseId(c.cardId) === 'w_crab' && c.crabProtectedThisTurn && amount > 0) {
    amount = Math.max(0, amount - 1);
    if (amount === 0) return { dealt: 0, over: 0 };
  }

  const before = Math.max(0, c.hp);
  c.hp -= amount;
  pushEv(ev, { kind: 'dmg', side, slot, amount, superEff: opts?.superEff, targetName: getCard(c.cardId).name });
  return { dealt: Math.min(amount, before), over: Math.max(0, amount - before) };
}

function triggerBossPhase2(st: GameState, ev: GameEvent[] | null) {
  st.bossPhase2Triggered = true;
  const B = st.p[1];
  if ((st.terrain ?? 'border') !== 'border') B.masterAtk += 1;

  const guardsByTerrain: Record<TerrainId, [string, string]> = {
    border: ['n_merc', 'n_merc'],
    forest: ['g_shroom', 'g_archer'],
    fire: ['f_wolf', 'f_knight'],
    water: ['w_crab', 'w_siren'],
    light: ['l_cleric', 'l_griffin'],
    dark: ['d_skeleton', 'd_assassin'],
    constellation: ['d_bone_knight', 'd_reaper'],
  };
  const guardIds = guardsByTerrain[st.terrain ?? 'border'];

  const terrain = st.terrain ?? 'border';
  const Pl = st.p[0];
  const anger: Record<TerrainId, string> = {
    border: '부하 모두 공격력 +1',
    forest: '부하 모두 보호막',
    fire: '내 생물 모두 화상',
    water: '내 가장 센 생물이 얼어붙어요',
    light: '보스가 빛의 결계 6을 둘러요',
    dark: '내 주인공의 생명 2를 빨아들여요',
    constellation: '일식신황 각성! 별빛 결계 4·부하 전원 +1/+1',
  };
  for (let s = 0; s < 6; s++) {
    const c = B.board[s];
    if (c && (terrain === 'border' || terrain === 'constellation')) c.atk += 1;
    if (c && terrain === 'constellation') { c.hp += 1; c.maxHp += 1; }
    if (c && terrain === 'forest') c.shield = true;
    const m = Pl.board[s];
    // Balance stage 3: fire anger burn 2 → 1, water anger freezes only the strongest creature (was the whole front row)
    if (m && terrain === 'fire') m.burn = Math.max(m.burn ?? 0, 1);
  }
  if (terrain === 'water') {
    let best = -1;
    for (let s = 0; s < 6; s++) {
      const m = Pl.board[s];
      if (m && (best < 0 || m.atk + m.hp > Pl.board[best]!.atk + Pl.board[best]!.hp)) best = s;
    }
    if (best >= 0) {
      Pl.board[best]!.frozen = true;
      pushEv(ev, { kind: 'freeze', side: 0, slot: best });
    }
  }
  if (terrain === 'light') B.equipWardLeft = (B.equipWardLeft ?? 0) + 6;
  if (terrain === 'constellation') B.equipWardLeft = (B.equipWardLeft ?? 0) + 4;

  pushEv(ev, {
    kind: 'bossPhase2',
    bossName: B.name,
    text: `분노! ${terrain === 'border' ? '' : '공격력 +1, '}${anger[terrain]}. 이제 매 차례 예고 공격을 해요`,
  });
  if (terrain === 'dark') {
    const got = dealDamage(st, 0, Pl.masterSlot, 2, ev, { isSpellOrPierce: true });
    healSlot(st, 1, B.masterSlot, got.dealt, ev);
  }

  // Balance (god king merge): the constellation boss's eclipse moves already strike every turn, so it calls no phase 2 guard
  const maxGuards = terrain === 'constellation' ? 0 : 1;
  let spawned = 0;
  for (const s of [3, 5, 0, 2, 1]) {
    if (spawned >= maxGuards) break;
    if (s === B.masterSlot || B.board[s] !== null) continue;
    const gid = guardIds[spawned % guardIds.length];
    const cr = createCreature(st, gid, 1);
    cr.ephemeral = true;
    B.board[s] = cr;
    pushEv(ev, { kind: 'summon', side: 1, slot: s, cardId: gid, sacrificed: [] });
    spawned++;
  }
}

function healSlot(st: GameState, side: 0 | 1, slot: number, amount: number, ev: GameEvent[] | null) {
  if (amount <= 0) return;
  const P = st.p[side];
  if (slot === P.masterSlot) {
    if (P.hp <= 0) return;
    const effAmt = st.terrain === 'light' ? amount + 1 : amount;
    let gain = Math.min(effAmt, P.maxHp - P.hp);
    if (side === 1 && st.isBossStage) {
      gain = Math.min(gain, Math.max(0, st.bossHealLeft ?? BOSS_HEAL_CAP));
      st.bossHealLeft = (st.bossHealLeft ?? BOSS_HEAL_CAP) - gain;
    }
    if (gain > 0) {
      P.hp += gain;
      pushEv(ev, { kind: 'heal', side, slot, amount: gain });
    }
    return;
  }
  const c = P.board[slot];
  if (!c || c.hp <= 0) return;
  const gain = Math.min(amount, c.maxHp - c.hp);
  if (gain > 0) {
    c.hp += gain;
    pushEv(ev, { kind: 'heal', side, slot, amount: gain });
  }
}

function popMatchingTrap(
  st: GameState,
  side: 0 | 1,
  trigger: 'onEnemyAttack' | 'onEnemySummon' | 'onEnemySpell' | 'onAllyDeath'
) {
  const P = st.p[side];
  const idx = P.traps.findIndex(t => getCard(t.cardId).trapFx?.trigger === trigger);
  if (idx < 0) return null;
  const [trap] = P.traps.splice(idx, 1);
  P.grave.push(trap.cardId);
  return trap;
}

function swapBoardPair(P: PlayerState, from: number, to: number) {
  const tmp = P.board[from];
  P.board[from] = P.board[to];
  P.board[to] = tmp;
  if (P.masterSlot === from) P.masterSlot = to;
  else if (P.masterSlot === to) P.masterSlot = from;
}

function reanimateBestFromGrave(
  st: GameState,
  side: 0 | 1,
  ev: GameEvent[] | null,
  opts?: { halfStatsTaunt?: boolean; maxTier?: number; preferSlot?: number }
): number | null {
  const P = st.p[side];
  const empty =
    opts?.preferSlot !== undefined && !isOccupied(P, opts.preferSlot)
      ? opts.preferSlot
      : [0, 1, 2, 3, 4, 5].find(s => !isOccupied(P, s));
  if (empty === undefined) return null;

  let bestIdx = -1;
  let bestScore = -1;
  P.grave.forEach((gid, idx) => {
    const gc = getCard(gid);
    if (gc.type === 'creature' && (opts?.maxTier === undefined || (gc.tier ?? 1) <= opts.maxTier)) {
      const sc = (gc.tier ?? 1) * 10 + (gc.atk ?? 0) + (gc.hp ?? 0);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    }
  });
  if (bestIdx < 0) return null;

  const revId = P.grave.splice(bestIdx, 1)[0];
  const cr = createCreature(st, revId, side);
  cr.ephemeral = true;
  if (opts?.halfStatsTaunt) {
    cr.atk = Math.max(1, Math.ceil(cr.atk / 2));
    cr.maxHp = Math.max(1, Math.ceil(cr.maxHp / 2));
    cr.hp = cr.maxHp;
    if (!hasSkill(cr, 'taunt')) cr.skills.push('taunt');
  }
  if (hasSkill(cr, 'swift')) cr.sick = false;
  cr.atkLeft = hasSkill(cr, 'double') ? 2 : 1;
  P.board[empty] = cr;
  pushEv(ev, { kind: 'revive', side, slot: empty, cardId: revId });

  if (P.equip?.firstReviveOrPactDraw && !P.equipRevivePactDrawUsed) {
    P.equipRevivePactDrawUsed = true;
    drawCards(st, side, ev, 1);
  }
  return empty;
}

function resolveDeaths(st: GameState, ev: GameEvent[] | null, lastAttacker?: { side: 0 | 1; slot: number }) {
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 8) {
    changed = false;
    for (let s = 0; s < 2; s++) {
      const side = s as 0 | 1;
      const P = st.p[side];
      const opp: 0 | 1 = side === 0 ? 1 : 0;
      const OP = st.p[opp];
      for (let slot = 0; slot < 6; slot++) {
        const c = P.board[slot];
        if (!c || c.hp > 0) continue;

        // 1. Check innate Revive skill
        if (hasSkill(c, 'revive') && !c.revivedUsed) {
          c.revivedUsed = true;
          const isPhoenix = baseId(c.cardId) === 'f_phoenix';
          c.hp = Math.min(c.maxHp, isPhoenix ? 3 : 2);
          c.poison = 0;
          c.burn = 0;
          pushEv(ev, { kind: 'revive', side, slot, cardId: c.cardId });
          if (isPhoenix) {
            const mirror = slot;
            const cross = [mirror, ...neighbors(mirror)].filter((v, i, a) => a.indexOf(v) === i);
            for (const ts of cross) {
              if (isOccupied(OP, ts)) {
                dealDamage(st, opp, ts, 1, ev, { isSpellOrPierce: true, isTrigger: true });
                if (OP.board[ts]) applyBurn(st, opp, ts, 1, side, ev);
              }
            }
          }
          changed = true;
          continue;
        }

        // 2. Check onAllyDeath trap before removing
        const deathTrap = popMatchingTrap(st, side, 'onAllyDeath');
        if (deathTrap) {
          const def = getCard(deathTrap.cardId);
          const fx = def.trapFx!;
          if (fx.kind === 'reviveAlly') {
            c.hp = Math.min(c.maxHp, fx.value ?? 3);
            c.poison = 0;
            c.burn = 0;
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 되살아났어요` });
            pushEv(ev, { kind: 'revive', side, slot, cardId: c.cardId });
            changed = true;
            continue;
          }
          if (fx.kind === 'miracleGrace') {
            c.hp = 1;
            cleanseNegativeStatus(c);
            grantShieldToCreature(st, side, slot, ev, false);
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 체력 1 생존·보호막` });
            const punishSlot =
              lastAttacker && lastAttacker.side === opp && isOccupied(OP, lastAttacker.slot)
                ? lastAttacker.slot
                : OP.board[slot % 3]
                  ? slot % 3
                  : OP.masterSlot;
            dealDamage(st, opp, punishSlot, fx.value ?? 3, ev, { isSpellOrPierce: true, isTrigger: true });
            changed = true;
            continue;
          }

          P.board[slot] = null;
          if (!getCard(c.cardId).tokenOnly && !c.ephemeral) P.grave.push(c.cardId);
          pushEv(ev, { kind: 'death', side, slot, cardId: c.cardId, ephemeral: Boolean(c.ephemeral) });
          changed = true;

          if (fx.kind === 'vengeanceNova' || fx.kind === 'emberFrontScorch') {
            const val = fx.value ?? 2;
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 적 전체 ${val} 피해` });
            for (let os = 0; os < 6; os++) {
              if (isOccupied(OP, os)) {
                dealDamage(st, opp, os, val, ev, { isSpellOrPierce: true, isTrigger: true });
                if (fx.kind === 'emberFrontScorch' && slot < 3 && OP.board[os]) {
                  applyBurn(st, opp, os, 1, side, ev);
                }
              }
            }
          } else if (fx.kind === 'sporeBloomSpawn') {
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 가시덩굴수 개화` });
            const col = slot % 3;
            for (const os of [col, col + 3, col - 1, col + 1]) {
              if (os >= 0 && os < 6 && OP.board[os]) {
                OP.board[os]!.poison = Math.max(OP.board[os]!.poison, 3);
                applyRoot(st, opp, os, ev);
              }
            }
            if (!isOccupied(P, slot)) {
              const beast = createCreature(st, 'tok_vine_beast', side);
              beast.ephemeral = true;
              beast.sick = false;
              beast.atkLeft = 1;
              // Inherited growth, plus a graded spore trap's value (balance stage 4)
              const grow = c.growthStacks + (fx.value ?? 0);
              if (grow > 0) {
                beast.atk += grow;
                beast.hp += grow;
                beast.maxHp += grow;
              }
              P.board[slot] = beast;
              pushEv(ev, { kind: 'summon', side, slot, cardId: 'tok_vine_beast', sacrificed: [] });
            }
          } else if (fx.kind === 'graveHandRoot') {
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 해골 소생·속박` });
            if (!isOccupied(P, slot)) {
              const sk = createCreature(st, 'd_skeleton', side);
              sk.ephemeral = true;
              P.board[slot] = sk;
              pushEv(ev, { kind: 'summon', side, slot, cardId: 'd_skeleton', sacrificed: [] });
            }
            const punishSlot =
              lastAttacker && lastAttacker.side === opp && isOccupied(OP, lastAttacker.slot)
                ? lastAttacker.slot
                : OP.board[slot % 3]
                  ? slot % 3
                  : -1;
            if (punishSlot >= 0) {
              dealDamage(st, opp, punishSlot, fx.value ?? 2, ev, { isSpellOrPierce: true, isTrigger: true });
              applyRoot(st, opp, punishSlot, ev);
            }
          }
        } else {
          P.board[slot] = null;
          if (!getCard(c.cardId).tokenOnly && !c.ephemeral) P.grave.push(c.cardId);
          pushEv(ev, { kind: 'death', side, slot, cardId: c.cardId, ephemeral: Boolean(c.ephemeral) });
          changed = true;
        }

        // 2.5 Fire Burn Death Explosion: burning creature explodes for 1 ember damage to its own Master!
        if (c.burn > 0) {
          dealDamage(st, side, P.masterSlot, 1, ev, { isSpellOrPierce: true, isTrigger: true });
        }

        // 2.6 Master Equipment: First Ally Death Soul Heal
        if ((P.equip?.firstAllyDeathHeal ?? 0) > 0 && !P.equipDeathHealUsed) {
          P.equipDeathHealUsed = true;
          healSlot(st, side, P.masterSlot, P.equip!.firstAllyDeathHeal, ev);
        }

        // 2.7 Dark Terrain (영혼 공명)
        if (st.terrain === 'dark' && (st.terrainDarkTicks ?? 0) < 2) {
          st.terrainDarkTicks = (st.terrainDarkTicks ?? 0) + 1;
          const curM = st.p[st.cur];
          healSlot(st, st.cur, curM.masterSlot, 1, ev);
        }

        // 3. Undead Tribe Synergy (non-token creatures, max 2/turn)
        if (
          c.tribe === 'undead' &&
          !getCard(c.cardId).tokenOnly &&
          (P.undeadSynergyProcsThisTurn ?? 0) < 2 &&
          st.p[side].board.some(u => u?.tribe === 'undead')
        ) {
          P.undeadSynergyProcsThisTurn = (P.undeadSynergyProcsThisTurn ?? 0) + 1;
          healSlot(st, side, P.masterSlot, 1, ev);
          dealDamage(st, opp, OP.masterSlot, 1, ev, { isSpellOrPierce: true, isTrigger: true });
          pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'undead', text: '언데드 결속: 영혼 흡수' });
        }

        // 4. Deathrattle & shared ally-loss hooks (Graveyard, Lantern Wraith, Cerberus, Mire)
        triggerDeathrattleAndLossHooks(st, side, slot, c, ev, false);
      }
    }
  }

  if (st.winner === null) {
    const d0 = st.p[0].hp <= 0;
    const d1 = st.p[1].hp <= 0;
    if (d0 && d1) st.winner = st.cur;
    else if (d0) st.winner = 1;
    else if (d1) st.winner = 0;
    if (st.winner !== null) pushEv(ev, { kind: 'win', winner: st.winner });
  }
}

function drawCards(st: GameState, side: 0 | 1, ev: GameEvent[] | null, exactCount?: number) {
  const P = st.p[side];
  let drawn = 0;
  const targetCount = exactCount ?? Math.max(0, P.handSize - P.hand.length);
  while (drawn < targetCount && P.hand.length < RULES.maxHand) {
    if (P.deck.length === 0) {
      if (st.turnNo >= 1) {
        P.deckOuts = (P.deckOuts ?? 0) + 1;
        dealDamage(st, side, P.masterSlot, P.deckOuts, ev, { ignoreShield: true });
        pushEv(ev, { kind: 'deckOut', side, amount: P.deckOuts });
        resolveDeaths(st, ev);
      }
      break;
    }
    P.hand.push(P.deck.shift()!);
    drawn++;
  }
  if (drawn > 0) pushEv(ev, { kind: 'draw', side, count: drawn });
  // A full hand takes no card: said over the player's hero, so a promised draw never fails in silence
  else if (side === 0 && exactCount && P.hand.length >= RULES.maxHand) pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: '손패가 가득 차 못 뽑았어요' });
}

function startTurn(st: GameState, ev: GameEvent[] | null) {
  const side = st.cur;
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const P = st.p[side];
  const OP = st.p[opp];
  st.turnNo++;
  P.turns++;
  P.maxMana = Math.min(RULES.maxMana, P.turns + P.manaBonus);
  P.mana = P.maxMana;
  if (side !== st.first && P.turns === 1) {
    P.mana = Math.min(RULES.maxMana, P.mana + st.secondFirstMana);
  }
  if (side !== st.first && P.turns === 2) {
    P.mana = Math.min(RULES.maxMana, P.mana + RULES.secondSecondMana);
  }
  if (P.turns === 1 && (P.equip?.firstTurnMana ?? 0) > 0) {
    P.mana = Math.min(RULES.maxMana, P.mana + P.equip!.firstTurnMana);
  }
  if (P.turns === 5 && (P.equip?.fifthTurnMana ?? 0) > 0) {
    P.mana = Math.min(RULES.maxMana, P.mana + P.equip!.fifthTurnMana!);
    pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: `장비: 소울 +${P.equip!.fifthTurnMana}` });
  }
  if (st.terrain === 'border' && P.turns === 1) {
    P.mana = Math.min(RULES.maxMana, P.mana + 1);
    pushEv(ev, { kind: 'terrainFx', terrain: 'border', text: '첫 차례 소울 +1' });
  }
  if (st.terrain === 'constellation') {
    P.mana = Math.min(RULES.maxMana, P.mana + 1);
    if (st.turnNo === 1) {
      pushEv(ev, { kind: 'terrainFx', terrain: 'constellation', text: '차례마다 소울 +1, 모든 생물 공격력 +1' });
    }
  }
  if ((P.nextTurnManaPenalty ?? 0) > 0) {
    P.mana = Math.max(0, P.mana - P.nextTurnManaPenalty!);
    P.nextTurnManaPenalty = 0;
  }

  st.terrainDarkTicks = 0;
  st.landDeathTicks = 0;
  st.bossHealLeft = BOSS_HEAL_CAP;
  P.moveUsed = false;
  P.skillUsed = false;
  P.redrawUsed = false;
  P.landShieldUsed = false;
  P.masterAtkLeft = 1;
  P.masterMovedThisTurn = false;
  P.selfDamagedThisTurn = false;
  P.soulStolenThisTurn = false;
  P.undineProcsThisTurn = 0;
  P.trenchProcsThisTurn = 0;
  P.trenchMoveSwappedThisTurn = false;
  P.archonProcsThisTurn = 0;
  P.igniteProcsBySlot = [0, 0, 0, 0, 0, 0];
  OP.igniteProcsBySlot = [0, 0, 0, 0, 0, 0];
  P.igniteMasterProcsThisTurn = 0;
  P.arenaBuffProcsThisTurn = 0;
  P.graveManaUsedThisTurn = false;
  P.graveBurnProcsThisTurn = 0;
  P.lanternProcsThisTurn = 0;
  P.undeadSynergyProcsThisTurn = 0;
  P.pactDrainUsedThisTurn = false;
  P.surtMoveUsedThisTurn = false;
  P.firstShieldPopUsedThisTurn = false;
  P.firstForestSummonUsedThisTurn = false;
  P.nextSpellDiscount = 0;
  P.tempMasterAtk = P.nextTurnMasterAtk ?? 0;
  P.nextTurnMasterAtk = 0;
  P.equipFirstHitReductUsedThisTurn = false;
  if ((P.equipFreezeCooldown ?? 0) > 0) P.equipFreezeCooldown!--;

  // Tick down Briar Spore Mines on active player's empty slots
  if (P.briarMines) {
    for (let s = 0; s < 6; s++) {
      if (P.briarMines[s] > 0) P.briarMines[s]--;
    }
  }

  pushEv(ev, { kind: 'turnStart', side, turnNo: st.turnNo });

  if (getRoundNo(st.turnNo) >= RULES.overheatTurn) {
    dealDamage(st, side, P.masterSlot, 1, ev, { ignoreShield: true });
    pushEv(ev, { kind: 'collapse', side, amount: 1 });
    resolveDeaths(st, ev);
    if (st.winner !== null) return;
  }

  // Master Equipment Start-of-Turn Regen (up to 4 ticks when injured)
  if ((P.equip?.turnRegen ?? 0) > 0 && (P.equipRegenTicks ?? 0) < 4 && P.hp > 0 && P.hp < P.maxHp) {
    P.equipRegenTicks = (P.equipRegenTicks ?? 0) + 1;
    healSlot(st, side, P.masterSlot, P.equip!.turnRegen, ev);
  }

  // Active land start-of-turn effects
  if (st.land && st.land.owner === side) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.startTurnMasterHeal) {
      healSlot(st, side, P.masterSlot, lfx.startTurnMasterHeal, ev);
    }
    if (lfx?.startTurnElemHeal) {
      for (let s = 0; s < 6; s++) {
        const c = P.board[s];
        if (c && c.el === lfx.element) healSlot(st, side, s, lfx.startTurnElemHeal, ev);
      }
    }
    if (lfx?.slot1StartHeal && P.board[1]) {
      healSlot(st, side, 1, lfx.slot1StartHeal, ev);
    }
  }

  // Forest Terrain (신록의 숨결)
  if (st.terrain === 'forest') {
    let healedAny = false;
    for (const s of [0, 1, 2]) {
      if (P.board[s] && P.board[s]!.hp < P.board[s]!.maxHp) {
        healSlot(st, side, s, 1, ev);
        healedAny = true;
      }
    }
    if (healedAny) pushEv(ev, { kind: 'terrainFx', terrain: 'forest', text: '숲의 숨결: 앞줄 체력 +1' });
  }

  // Spirit Tribe Synergy
  if (hasTribeSynergy(st, side, 'spirit')) {
    for (let s = 0; s < 6; s++) {
      const c = P.board[s];
      if (c && c.tribe === 'spirit') healSlot(st, side, s, 1, ev);
    }
    healSlot(st, side, P.masterSlot, 1, ev);
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'spirit', text: '정령 결속: 체력 +1' });
  }

  // Creature upkeep + Worldtree / Warden / Stag King start-of-turn passives
  for (let s = 0; s < 6; s++) {
    const c = P.board[s];
    if (!c) continue;
    c.movedThisTurn = false;
    c.summonedThisTurn = false;
    c.reattackUsed = false;
    c.tempAtk = -(c.atkDownNext ?? 0);
    c.atkDownNext = 0;
    c.tempPierce = false;
    c.tempDouble = false;
    c.crabProtectedThisTurn = false;

    if (c.poison > 0) {
      c.poison--;
      dealDamage(st, side, s, 1, ev, { ignoreShield: true });
    }
    if (c.burn > 0 && c.hp > 0) {
      dealDamage(st, side, s, 1, ev, { ignoreShield: true });
      if (c.hp > 0) c.burn--;
    }
    if (hasSkill(c, 'growth') && c.hp > 0 && c.growthStacks < 3) {
      c.growthStacks++;
      c.atk += 1;
      c.hp += 1;
      c.maxHp += 1;
      pushEv(ev, { kind: 'buff', side, slot: s, text: '자랐어요 +1' });
    }
    if (hasSkill(c, 'regen') && c.hp > 0) {
      healSlot(st, side, s, 2, ev);
    }

    const bid = baseId(c.cardId);
    if (bid === 'g_warden' && c.hp > 0) {
      const col = s % 3;
      if (col > 0 && P.board[s - 1]) healSlot(st, side, s - 1, 1, ev);
      if (col < 2 && P.board[s + 1]) healSlot(st, side, s + 1, 1, ev);
    } else if (bid === 'g_treant' && c.hp > 0) {
      const col = s % 3;
      const oppFront = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
      if (oppFront >= 0) applyRoot(st, opp, oppFront, ev);
      for (const ns of neighbors(s)) {
        if (P.board[ns]) healSlot(st, side, ns, 1, ev);
      }
    } else if (bid === 'd_stag' && c.hp > 0) {
      const hasEphemeralDead = P.board.some(u => u && u.ephemeral && u.tribe === 'undead');
      if (!hasEphemeralDead) {
        reanimateBestFromGrave(st, side, ev, { halfStatsTaunt: true, maxTier: 2 });
      }
      healSlot(st, side, P.masterSlot, 1, ev);
    }

    c.sick = false;
    c.atkLeft = hasSkill(c, 'double') ? 2 : 1;
    c.stunned = c.frozen;
    c.frozen = false;
  }

  resolveDeaths(st, ev);
  if (st.winner !== null) return;
  if (P.turns > 1) drawCards(st, side, ev, RULES.drawPerTurn);

  if (side === 1 && (st.isBossStage || st.warnMove)) bossTurnStart(st, ev);
}

function endTurn(st: GameState, ev: GameEvent[] | null) {
  const side = st.cur;
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const P = st.p[side];
  const OP = st.p[opp];

  // Fire Terrain (용암 열기)
  if (st.terrain === 'fire') {
    let hitAny = false;
    for (const s of [0, 1, 2]) {
      const u = P.board[s];
      if (u && u.el !== 'fire') {
        dealDamage(st, side, s, 1, ev, { isSpellOrPierce: true });
        hitAny = true;
      }
    }
    if (hitAny) {
      pushEv(ev, { kind: 'terrainFx', terrain: 'fire', text: '용암 열기: 앞줄 1 피해' });
      resolveDeaths(st, ev);
      if (st.winner !== null) return;
    }
  }

  // Land end-of-turn effects (Volcano / Citadel)
  if (st.land && st.land.owner === side) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.endTurnEnemyFrontDmg) {
      for (const s of [0, 1, 2]) {
        if (OP.board[s] && OP.board[s]!.el !== 'fire') {
          dealDamage(st, opp, s, lfx.endTurnEnemyFrontDmg, ev, { isSpellOrPierce: true });
        }
      }
      resolveDeaths(st, ev);
    }
    if (lfx?.endTurnFrontBurn) {
      const frontEnemies = [0, 1, 2].filter(s => OP.board[s] !== null);
      if (frontEnemies.length > 0) {
        const pick = frontEnemies[Math.floor(nextRand(st) * frontEnemies.length)];
        applyBurn(st, opp, pick, lfx.endTurnFrontBurn, side, ev);
        resolveDeaths(st, ev);
      }
    }
    if (lfx?.phalanxColEndDmg) {
      let shots = 0;
      for (const col of [0, 1, 2]) {
        if (shots >= 2) break;
        if (isOccupied(P, col) && isOccupied(P, col + 3)) {
          const tgt = isOccupied(OP, col) ? col : isOccupied(OP, col + 3) ? col + 3 : -1;
          if (tgt >= 0) {
            dealDamage(st, opp, tgt, lfx.phalanxColEndDmg, ev, { isSpellOrPierce: true, isTrigger: true });
            shots++;
          }
        }
      }
      if (shots > 0) resolveDeaths(st, ev);
    }
  }

  if (st.winner !== null) return;

  P.masterRooted = false;
  P.masterMovedThisTurn = false;
  for (let s = 0; s < 6; s++) {
    const c = P.board[s];
    if (c) {
      c.stunned = false;
      c.rooted = false;
      c.movedThisTurn = false;
      c.tempAtk = 0;
      c.tempPierce = false;
      c.tempDouble = false;
      c.crabProtectedThisTurn = false;
    }
  }

  if (side === 1 && (st.isBossStage || st.warnMove)) bossTurnEnd(st, ev);

  if (st.turnNo >= RULES.maxTurns * 2) {
    const r0 = st.p[0].hp / Math.max(1, st.p[0].maxHp);
    const r1 = st.p[1].hp / Math.max(1, st.p[1].maxHp);
    if (Math.abs(r0 - r1) > 1e-6) {
      st.winner = r0 > r1 ? 0 : 1;
    } else if (st.p[0].hp !== st.p[1].hp) {
      st.winner = st.p[0].hp > st.p[1].hp ? 0 : 1;
    } else {
      st.winner = st.first === 0 ? 1 : 0;
    }
    pushEv(ev, { kind: 'win', winner: st.winner });
    return;
  }

  st.cur = opp;
  startTurn(st, ev);
}

function applyLandChange(st: GameState, side: 0 | 1, cardId: string, ev: GameEvent[] | null) {
  if (st.land) {
    const oldFx = getCard(st.land.cardId).landFx;
    const oldOwner = st.land.owner;
    if (oldFx?.allyHpBonus) {
      for (let s = 0; s < 6; s++) {
        const c = st.p[oldOwner].board[s];
        if (c && landMatchesCreature(oldFx.element, oldFx.alsoTribe, c.el, c.tribe)) {
          c.maxHp = Math.max(1, c.maxHp - oldFx.allyHpBonus);
          c.hp = Math.min(c.hp, c.maxHp);
        }
      }
    }
  }

  st.land = { cardId, owner: side };
  pushEv(ev, { kind: 'landChange', side, cardId });

  const newFx = getCard(cardId).landFx;
  if (newFx?.allyHpBonus) {
    for (let s = 0; s < 6; s++) {
      const c = st.p[side].board[s];
      if (c && landMatchesCreature(newFx.element, newFx.alsoTribe, c.el, c.tribe)) {
        c.maxHp += newFx.allyHpBonus;
        c.hp += newFx.allyHpBonus;
      }
    }
  }
}

function pushEnemySideways(st: GameState, moverSide: 0 | 1, opp: 0 | 1, fromSlot: number, ev: GameEvent[] | null): boolean {
  const OP = st.p[opp];
  if (!OP.board[fromSlot]) return false;
  const rowBase = fromSlot < 3 ? 0 : 3;
  const col = fromSlot % 3;
  const candidates = [col - 1, col + 1].filter(c => c >= 0 && c <= 2).map(c => rowBase + c);
  const dest = candidates.find(s => !isOccupied(OP, s));
  if (dest === undefined) return false;
  swapBoardPair(OP, fromSlot, dest);
  pushEv(ev, { kind: 'move', side: opp, from: fromSlot, to: dest });
  onEnemyDisplaced(st, moverSide, opp, dest, ev);
  return true;
}

function doPlayCreature(
  st: GameState,
  side: 0 | 1,
  handIdx: number,
  slot: number,
  sacrifices: number[],
  ev: GameEvent[] | null
) {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const cardId = P.hand[handIdx];
  const def = getCard(cardId);
  const bid = baseId(cardId);
  P.mana -= def.cost;
  if ((def.tier ?? 1) >= 2 && sacrifices.length === 0) P.mana = Math.max(0, P.mana - soulSummonExtra(def.tier ?? 1));
  P.hand.splice(handIdx, 1);
  P.ultCharge = (P.ultCharge ?? 0) + 12;

  // Process sacrifices & inheritance hooks
  let souls = 0;
  let inheritedGrowth = 0;
  let inheritedWispShield = false;
  let skeletonGraveDraw = 0;
  let sacrificedFront = false;
  let sacrificedBack = false;
  const sacrificedUnits: { slot: number; c: CreatureInstance }[] = [];

  for (const sacSlot of sacrifices) {
    const sac = P.board[sacSlot];
    if (!sac) continue;
    if (sacSlot < 3) sacrificedFront = true;
    else sacrificedBack = true;
    if (sac.cardId === 'tok_soul') souls++;
    if (baseId(sac.cardId) === 'g_sprout' && sac.growthStacks > 0) {
      inheritedGrowth += sac.growthStacks;
    }
    if (baseId(sac.cardId) === 'l_wisp' && sac.shield && def.el === 'light') {
      inheritedWispShield = true;
    }
    if (baseId(sac.cardId) === 'd_skeleton' && P.grave.length >= 3) {
      skeletonGraveDraw++;
    }
    P.board[sacSlot] = null;
    if (!getCard(sac.cardId).tokenOnly && !sac.ephemeral) P.grave.push(sac.cardId);
    sacrificedUnits.push({ slot: sacSlot, c: sac });
  }

  let landingSlot = slot;
  const cr = createCreature(st, cardId, side);
  cr.summonedThisTurn = true;
  if (hasSkill(cr, 'swift')) cr.sick = false;
  cr.atkLeft = hasSkill(cr, 'double') ? 2 : 1;

  if (souls > 0) {
    cr.atk += souls;
    cr.hp += souls;
    cr.maxHp += souls;
  }
  if (inheritedGrowth > 0) {
    cr.atk += inheritedGrowth;
    cr.hp += inheritedGrowth;
    cr.maxHp += inheritedGrowth;
    cr.growthStacks = Math.min(3, cr.growthStacks + inheritedGrowth);
  }
  if (inheritedWispShield) cr.shield = true;

  // Forest 2-Set Equipment Resonance: first sacrifice summon gains +1/+1
  if (sacrifices.length > 0 && P.equip?.firstSacBonusGrow && !P.equipSacGrowUsed) {
    P.equipSacGrowUsed = true;
    // Balance stage 4: +0/+1 (the +1/+1 was worth four times the set budget)
    cr.hp += 1;
    cr.maxHp += 1;
  }

  // Floor mark of fire: the first summoned creature gains attack
  if ((P.equip?.firstSummonAtk ?? 0) > 0 && !P.equipFirstSummonAtkUsed) {
    P.equipFirstSummonAtkUsed = true;
    cr.atk += P.equip!.firstSummonAtk!;
    pushEv(ev, { kind: 'buff', side, slot: landingSlot, text: `장비: 공격력 +${P.equip!.firstSummonAtk}` });
  }

  // Forest Head Equipment: first Beast/Spirit gains HP
  if ((cr.tribe === 'beast' || cr.tribe === 'spirit') && (P.equip?.firstBeastSpiritHp ?? 0) > 0 && !P.equipBeastSpiritUsed) {
    P.equipBeastSpiritUsed = true;
    cr.hp += P.equip!.firstBeastSpiritHp!;
    cr.maxHp += P.equip!.firstBeastSpiritHp!;
    pushEv(ev, { kind: 'buff', side, slot: landingSlot, text: `장비: 체력 +${P.equip!.firstBeastSpiritHp}` });
  }

  // Bone Executioner Knight (`d_bone_knight`): front vs back sacrifice stance
  if (bid === 'd_bone_knight' && sacrifices.length > 0) {
    if (sacrificedFront) {
      if (!hasSkill(cr, 'taunt')) cr.skills.push('taunt');
      cr.shield = true;
    }
    if (sacrificedBack) {
      const emptyFront = !isOccupied(P, landingSlot % 3)
        ? landingSlot % 3
        : [0, 1, 2].find(fs => !isOccupied(P, fs));
      if (emptyFront !== undefined) landingSlot = emptyFront;
      cr.sick = false;
      cr.tempAtk = (cr.tempAtk ?? 0) + 1;
    }
  }

  // Vampire (`d_vampire`): back-row sacrifice allows 2 HP blood pact for Swift
  if (bid === 'd_vampire' && sacrificedBack && canPayMasterHp(P, 2)) {
    if (payMasterHp(st, side, 2, ev)) cr.sick = false;
  }

  // Active Land on-summon hooks
  if (st.land && st.land.owner === side) {
    const lfx = getCard(st.land.cardId).landFx;
    if (!cr.shield && lfx?.onSummonShield && !P.landShieldUsed) {
      cr.shield = true;
      P.landShieldUsed = true;
    }
    if (lfx?.firstSummonGrow && cr.el === 'forest' && !P.firstForestSummonUsedThisTurn) {
      P.firstForestSummonUsedThisTurn = true;
      cr.atk += lfx.firstSummonGrow;
      cr.hp += lfx.firstSummonGrow;
      cr.maxHp += lfx.firstSummonGrow;
      if (hasSkill(cr, 'growth')) cr.growthStacks = Math.min(3, cr.growthStacks + 1);
    }
    if (lfx?.moveOrFrontTempAtk && landingSlot < 3 && (P.arenaBuffProcsThisTurn ?? 0) < 2) {
      P.arenaBuffProcsThisTurn = (P.arenaBuffProcsThisTurn ?? 0) + 1;
      cr.tempAtk = (cr.tempAtk ?? 0) + lfx.moveOrFrontTempAtk;
    }
  }

  // Master Equipment: First summoned ally receives Holy Shield
  if (!cr.shield && P.equip?.firstSummonShield && !P.equipFirstSummonShieldUsed) {
    cr.shield = true;
    P.equipFirstSummonShieldUsed = true;
  }

  // Water Terrain (혹한의 빙원)
  if (!cr.shield && st.terrain === 'water') {
    if (!st.terrainWaterUsed) st.terrainWaterUsed = [false, false];
    if (!st.terrainWaterUsed[side]) {
      st.terrainWaterUsed[side] = true;
      cr.shield = true;
      pushEv(ev, { kind: 'terrainFx', terrain: 'water', text: '얼음 땅: 처음 부른 생물에게 보호막' });
    }
  }

  P.board[landingSlot] = cr;
  pushEv(ev, { kind: 'summon', side, slot: landingSlot, cardId, sacrificed: sacrifices.slice() });
  if (souls > 0) pushEv(ev, { kind: 'buff', side, slot: landingSlot, text: `영혼 +${souls}` });
  if (inheritedGrowth > 0) pushEv(ev, { kind: 'buff', side, slot: landingSlot, text: `성장 계승 +${inheritedGrowth}` });

  // Trigger Deathrattle (`[유언]`) & sacrifice hooks AFTER placing summoned creature so tokens spawn on remaining empty tiles!
  for (const sacItem of sacrificedUnits) {
    triggerDeathrattleAndLossHooks(st, side, sacItem.slot, sacItem.c, ev, true);
  }
  if (skeletonGraveDraw > 0) {
    drawCards(st, side, ev, Math.min(2, skeletonGraveDraw));
  }

  // Check Briar Spore Mine on landing slot
  checkBriarMine(st, side, landingSlot, ev);
  resolveDeaths(st, ev);
  if (st.winner !== null) return;

  // Tribe on-summon synergies!
  if (P.board[landingSlot] === cr && cr.hp > 0) {
    if (cr.tribe === 'beast' && hasTribeSynergy(st, side, 'beast')) {
      cr.sick = false;
      pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'beast', text: '야수 결속: 바로 공격' });
    }
    if (cr.tribe === 'dragon' && hasTribeSynergy(st, side, 'dragon')) {
      dealDamage(st, opp, OP.masterSlot, 2, ev, { isSpellOrPierce: true });
      pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'dragon', text: '용족 결속: 2 피해' });
      resolveDeaths(st, ev);
      if (st.winner !== null) return;
    }
  }

  // Enemy onEnemySummon traps
  let currentSlot = landingSlot;
  if (P.board[currentSlot] === cr && cr.hp > 0) {
    const trap = popMatchingTrap(st, opp, 'onEnemySummon');
    if (trap) {
      const tDef = getCard(trap.cardId);
      const tfx = tDef.trapFx!;
      if (tfx.kind === 'damageSummoned') {
        const val = tfx.value ?? 3;
        pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해` });
        dealDamage(st, side, currentSlot, val, ev, { isSpellOrPierce: true, isTrigger: true });
      } else if (tfx.kind === 'caltropFrontBurn') {
        const val = tfx.value ?? 2;
        pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해·화상` });
        dealDamage(st, side, currentSlot, val, ev, { isSpellOrPierce: true, isTrigger: true });
        if (P.board[currentSlot] && P.board[currentSlot]!.hp > 0) {
          applyBurn(st, side, currentSlot, currentSlot < 3 ? 2 : 1, opp, ev);
        }
      } else if (tfx.kind === 'undertowFlipRow') {
        const val = tfx.value ?? 2;
        pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해·강제 표류` });
        dealDamage(st, side, currentSlot, val, ev, { isSpellOrPierce: true, isTrigger: true });
        if (P.board[currentSlot] && P.board[currentSlot]!.hp > 0) {
          const otherRow = currentSlot < 3 ? [3, 4, 5] : [0, 1, 2];
          const preferred = currentSlot < 3 ? currentSlot + 3 : currentSlot - 3;
          const dest = !isOccupied(P, preferred) ? preferred : otherRow.find(os => !isOccupied(P, os));
          if (dest !== undefined) {
            swapBoardPair(P, currentSlot, dest);
            pushEv(ev, { kind: 'move', side, from: currentSlot, to: dest });
            currentSlot = dest;
            onEnemyDisplaced(st, opp, side, currentSlot, ev);
          }
        }
      } else if (tfx.kind === 'thornPoisonRoot') {
        const val = tfx.value ?? 2;
        pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해·맹독·속박` });
        dealDamage(st, side, currentSlot, val, ev, { isSpellOrPierce: true, isTrigger: true });
        if (P.board[currentSlot] && P.board[currentSlot]!.hp > 0) {
          P.board[currentSlot]!.poison = Math.max(P.board[currentSlot]!.poison, 3);
          applyRoot(st, side, currentSlot, ev);
        }
      } else if (tfx.kind === 'sanctuaryColShield') {
        const val = tfx.value ?? 2;
        const col = currentSlot % 3;
        pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 성역 결계` });
        for (const os of [col, col + 3]) {
          if (os === OP.masterSlot) OP.equipWardLeft = (OP.equipWardLeft ?? 0) + 2;
          else if (OP.board[os]) grantShieldToCreature(st, opp, os, ev);
        }
        if (currentSlot < 3) {
          dealDamage(st, side, currentSlot, val, ev, { isSpellOrPierce: true, isTrigger: true });
        }
      } else if (tfx.kind === 'weakenSummoned') {
        const val = tfx.value ?? 2;
        cr.atk = Math.max(1, cr.atk - val);
        cr.frozen = true;
        cr.stunned = true;
        cr.sick = true;
        pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 공격력 -${val}, 얼었어요` });
        pushEv(ev, { kind: 'freeze', side, slot: currentSlot });
      } else if (tfx.kind === 'shackleAbsorbRoot') {
        const val = tfx.value ?? 2;
        cr.atk = Math.max(1, cr.atk - val);
        applyRoot(st, side, currentSlot, ev);
        OP.nextTurnMasterAtk = (OP.nextTurnMasterAtk ?? 0) + 1;
        pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 공격력 -${val}·속박` });
      }
      resolveDeaths(st, ev);
      if (st.winner !== null) return;
    }
  }

  // On-Summon effect (1-touch slot-deterministic based on `currentSlot` & `col = currentSlot % 3`)
  if (P.board[currentSlot] === cr && cr.hp > 0 && def.onSummon) {
    const fx = def.onSummon;
    const col = currentSlot % 3;

    const grantShieldToAllies = (count: number) => {
      const unshielded = [0, 1, 2, 3, 4, 5].filter(s => s !== currentSlot && P.board[s] !== null && !P.board[s]!.shield);
      for (const s of unshielded.slice(0, count)) {
        grantShieldToCreature(st, side, s, ev);
      }
    };

    const summonSkeletons = (count: number, preferGrave = false) => {
      for (let i = 0; i < count; i++) {
        const empty = [0, 1, 2, 3, 4, 5].find(s => !isOccupied(P, s));
        if (empty === undefined) break;
        const graveIdx = preferGrave
          ? P.grave.findIndex(gid => baseId(gid) === 'd_skeleton')
          : -1;
        if (graveIdx >= 0) {
          const skId = P.grave.splice(graveIdx, 1)[0];
          const sk = createCreature(st, skId, side);
          sk.ephemeral = true;
          P.board[empty] = sk;
          pushEv(ev, { kind: 'revive', side, slot: empty, cardId: skId });
        } else {
          const sk = createCreature(st, 'd_skeleton', side);
          sk.ephemeral = true;
          P.board[empty] = sk;
          pushEv(ev, { kind: 'summon', side, slot: empty, cardId: 'd_skeleton', sacrificed: [] });
        }
      }
    };

    switch (fx.kind) {
      case 'dmgEnemyRandom': {
        const targets = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
        if (targets.length > 0) {
          const pick = targets[Math.floor(nextRand(st) * targets.length)];
          const d = elemDmg(fx.value, def.el, OP.board[pick]!.el);
          dealDamage(st, opp, pick, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        } else {
          dealDamage(st, opp, OP.masterSlot, fx.value, ev, { isSpellOrPierce: true });
        }
        break;
      }
      case 'dmgEnemyMaster':
        dealDamage(st, opp, OP.masterSlot, fx.value, ev, { isSpellOrPierce: true });
        break;
      case 'healMaster':
        healSlot(st, side, P.masterSlot, fx.value, ev);
        break;
      case 'healAllies':
        healSlot(st, side, P.masterSlot, fx.value, ev);
        for (let s = 0; s < 6; s++) if (P.board[s]) healSlot(st, side, s, fx.value, ev);
        break;
      case 'draw':
        drawCards(st, side, ev, fx.value);
        break;
      case 'buffAllies':
        for (let s = 0; s < 6; s++) {
          const ally = P.board[s];
          if (ally && s !== currentSlot) {
            ally.atk += fx.value;
            ally.hp += fx.value2 ?? 0;
            ally.maxHp += fx.value2 ?? 0;
            pushEv(ev, { kind: 'buff', side, slot: s, text: `+${fx.value}/+${fx.value2 ?? 0}` });
          }
        }
        break;
      case 'freezeRandom': {
        const targets = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
        shuffle(st, targets);
        for (const t of targets.slice(0, fx.value)) {
          OP.board[t]!.frozen = true;
          pushEv(ev, { kind: 'freeze', side: opp, slot: t });
        }
        break;
      }
      case 'gainMana':
        P.mana = Math.min(RULES.maxMana, P.mana + fx.value);
        break;
      case 'summonToken': {
        const empty = [0, 1, 2, 3, 4, 5].find(s => !isOccupied(P, s));
        if (empty !== undefined) {
          P.board[empty] = createCreature(st, 'tok_soul', side);
          pushEv(ev, { kind: 'summon', side, slot: empty, cardId: 'tok_soul', sacrificed: [] });
        }
        break;
      }
      case 'summonSkeleton':
        summonSkeletons(fx.value, false);
        break;
      case 'swapEnemyCol': {
        if (isOccupied(OP, col) || isOccupied(OP, col + 3)) {
          swapBoardPair(OP, col, col + 3);
          pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
          if (OP.board[col]) onEnemyDisplaced(st, side, opp, col, ev);
          if (OP.board[col + 3]) onEnemyDisplaced(st, side, opp, col + 3, ev);
        }
        if (fx.value > 0) drawCards(st, side, ev, fx.value);
        break;
      }
      case 'swapEnemyRows': {
        for (const cCol of [0, 1, 2]) {
          if (isOccupied(OP, cCol) || isOccupied(OP, cCol + 3)) {
            swapBoardPair(OP, cCol, cCol + 3);
            pushEv(ev, { kind: 'move', side: opp, from: cCol, to: cCol + 3 });
          }
        }
        const targets = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
        shuffle(st, targets);
        for (const t of targets.slice(0, fx.value)) {
          OP.board[t]!.frozen = true;
          pushEv(ev, { kind: 'freeze', side: opp, slot: t });
        }
        break;
      }
      case 'grantAllyShield':
        grantShieldToAllies(fx.value);
        break;
      case 'tacticalRefresh':
        P.moveUsed = false;
        if (fx.value > 0) healSlot(st, side, P.masterSlot, fx.value, ev);
        pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '한 번 더 옮기기' });
        break;

      // ---- 120-card Fire arrivals ----
      case 'burnOppFront': {
        if (OP.board[col]) applyBurn(st, opp, col, fx.value, side, ev);
        break;
      }
      case 'wingSwiftBurn': {
        if (col === 0 || col === 2) {
          cr.tempAtk = (cr.tempAtk ?? 0) + fx.value;
          if (!hasSkill(cr, 'burn')) cr.skills.push('burn');
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '측면 강습 +1·화상' });
        }
        break;
      }
      case 'dmgColFrontBurn': {
        const tgt = isOccupied(OP, col) ? col : isOccupied(OP, col + 3) ? col + 3 : -1;
        if (tgt >= 0) {
          const dstEl = tgt === OP.masterSlot ? 'neutral' : (OP.board[tgt]?.el ?? 'neutral');
          const d = elemDmg(fx.value, def.el, dstEl);
          dealDamage(st, opp, tgt, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          if (OP.board[tgt] && OP.board[tgt]!.hp > 0) applyBurn(st, opp, tgt, 1, side, ev);
        }
        break;
      }
      case 'dmgAdjColsBurn': {
        for (const ac of [col - 1, col + 1]) {
          if (ac < 0 || ac > 2) continue;
          const tgt = OP.board[ac] ? ac : OP.board[ac + 3] ? ac + 3 : -1;
          if (tgt >= 0 && OP.board[tgt]) {
            const d = elemDmg(fx.value, def.el, OP.board[tgt]!.el);
            dealDamage(st, opp, tgt, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
            if (OP.board[tgt] && OP.board[tgt]!.hp > 0) applyBurn(st, opp, tgt, 1, side, ev);
          }
        }
        break;
      }
      case 'bahamutIgniteAll': {
        dealDamage(st, opp, OP.masterSlot, fx.value, ev, { isSpellOrPierce: true });
        for (let s = 0; s < 6; s++) {
          if (OP.board[s] && OP.board[s]!.hp > 0) applyBurn(st, opp, s, 1, side, ev);
        }
        break;
      }
      case 'surtVanguardCommand': {
        if (currentSlot < 3) {
          P.moveUsed = false;
          for (const fs of [0, 1, 2]) {
            if (fs !== currentSlot && P.board[fs]) {
              P.board[fs]!.tempAtk = (P.board[fs]!.tempAtk ?? 0) + fx.value;
              pushEv(ev, { kind: 'buff', side, slot: fs, text: `앞줄 +${fx.value}` });
            }
          }
        }
        break;
      }

      // ---- 120-card Water arrivals ----
      case 'pushOppFrontBack': {
        if (OP.board[col] && !isOccupied(OP, col + 3)) {
          swapBoardPair(OP, col, col + 3);
          pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
          onEnemyDisplaced(st, side, opp, col + 3, ev);
        }
        break;
      }
      case 'pikePushSide': {
        if (currentSlot < 3 && OP.board[col]) {
          const d = elemDmg(fx.value, def.el, OP.board[col]!.el);
          dealDamage(st, opp, col, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          if (OP.board[col] && OP.board[col]!.hp > 0) {
            pushEnemySideways(st, side, opp, col, ev);
          }
        }
        break;
      }
      case 'trapFreezeOpp': {
        if (P.traps.length > 0) {
          const tgt = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
          if (tgt >= 0 && OP.board[tgt]) {
            OP.board[tgt]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot: tgt });
          }
        }
        break;
      }
      case 'sirenLureFreeze': {
        const destSlot = !isOccupied(OP, col) ? col : !isOccupied(OP, col + 3) ? col + 3 : -1;
        const adjSlots = [col - 1, col + 1]
          .filter(cIdx => cIdx >= 0 && cIdx <= 2)
          .flatMap(cIdx => [cIdx, cIdx + 3])
          .filter(s => OP.board[s] !== null);
        if (destSlot >= 0 && adjSlots.length > 0) {
          adjSlots.sort((a, b) => getEffectiveAtk(st, opp, b) - getEffectiveAtk(st, opp, a));
          const pick = adjSlots[0];
          swapBoardPair(OP, pick, destSlot);
          pushEv(ev, { kind: 'move', side: opp, from: pick, to: destSlot });
          if (OP.board[destSlot]) {
            OP.board[destSlot]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot: destSlot });
          }
          onEnemyDisplaced(st, side, opp, destSlot, ev);
        } else {
          const fallback = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : adjSlots[0];
          if (fallback !== undefined && OP.board[fallback]) {
            OP.board[fallback]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot: fallback });
          }
        }
        break;
      }
      case 'swapColDmgDraw': {
        const frontC = OP.board[col] !== null;
        const backC = OP.board[col + 3] !== null;
        if ((frontC || backC) && OP.masterSlot !== col && OP.masterSlot !== col + 3) {
          swapBoardPair(OP, col, col + 3);
          pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
          for (const ts of [col, col + 3]) {
            if (OP.board[ts]) {
              const d = elemDmg(fx.value, def.el, OP.board[ts]!.el);
              dealDamage(st, opp, ts, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
              if (OP.board[ts] && OP.board[ts]!.hp > 0) onEnemyDisplaced(st, side, opp, ts, ev);
            }
          }
        } else {
          for (const ts of [col, col + 3]) {
            if (OP.board[ts]) {
              const d = elemDmg(fx.value, def.el, OP.board[ts]!.el);
              dealDamage(st, opp, ts, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
            }
          }
        }
        drawCards(st, side, ev, 1);
        break;
      }
      case 'krakenPullFront': {
        let backPick = OP.board[col + 3] ? col + 3 : -1;
        if (backPick < 0) {
          const backs = [3, 4, 5].filter(s => OP.board[s] !== null);
          backs.sort((a, b) => getEffectiveAtk(st, opp, b) - getEffectiveAtk(st, opp, a));
          if (backs.length > 0) backPick = backs[0];
        }
        if (backPick >= 0 && OP.board[backPick]) {
          const frontSlot = backPick - 3;
          let landed = backPick;
          if (OP.masterSlot !== frontSlot) {
            swapBoardPair(OP, frontSlot, backPick);
            pushEv(ev, { kind: 'move', side: opp, from: backPick, to: frontSlot });
            landed = frontSlot;
          }
          if (OP.board[landed]) {
            const d = elemDmg(fx.value, def.el, OP.board[landed]!.el);
            dealDamage(st, opp, landed, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
            if (OP.board[landed] && OP.board[landed]!.hp > 0) {
              applyRoot(st, opp, landed, ev);
              onEnemyDisplaced(st, side, opp, landed, ev);
            }
          }
        }
        break;
      }
      case 'leviathanInvertDmg': {
        const allowHeroSwap = !P.leviathanHeroInvertUsed;
        if (allowHeroSwap) P.leviathanHeroInvertUsed = true;
        for (const cCol of [0, 1, 2]) {
          const hasHeroInCol = OP.masterSlot === cCol || OP.masterSlot === cCol + 3;
          if (hasHeroInCol && !allowHeroSwap) continue;
          if (isOccupied(OP, cCol) || isOccupied(OP, cCol + 3)) {
            swapBoardPair(OP, cCol, cCol + 3);
            pushEv(ev, { kind: 'move', side: opp, from: cCol, to: cCol + 3 });
            for (const ts of [cCol, cCol + 3]) {
              if (OP.board[ts]) {
                dealDamage(st, opp, ts, fx.value, ev, { isSpellOrPierce: true });
                if (OP.board[ts] && OP.board[ts]!.hp > 0) onEnemyDisplaced(st, side, opp, ts, ev);
              }
            }
          }
        }
        break;
      }
      case 'skadiFreezeCol': {
        for (const ts of [col, col + 3]) {
          if (OP.board[ts]) {
            OP.board[ts]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot: ts });
          }
        }
        break;
      }

      // ---- 120-card Forest arrivals ----
      case 'poisonOppFront': {
        const tgt = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
        if (tgt >= 0 && OP.board[tgt]) {
          OP.board[tgt]!.poison = Math.max(OP.board[tgt]!.poison, 3);
          pushEv(ev, { kind: 'buff', side: opp, slot: tgt, text: '맹독' });
        }
        break;
      }
      case 'drakePreyRush': {
        const frontEnemy = OP.board[col];
        if (frontEnemy && (frontEnemy.poison > 0 || frontEnemy.rooted)) {
          cr.sick = false;
          cr.tempAtk = (cr.tempAtk ?? 0) + fx.value;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '포식 돌진!' });
        }
        break;
      }
      case 'golemHealRoot': {
        healSlot(st, side, P.masterSlot, fx.value, ev);
        const tgt = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
        if (tgt >= 0) applyRoot(st, opp, tgt, ev);
        break;
      }
      case 'beastBuffPrey': {
        for (let s = 0; s < 6; s++) {
          const ally = P.board[s];
          if (ally && s !== currentSlot) {
            ally.atk += fx.value;
            ally.hp += fx.value2 ?? 1;
            ally.maxHp += fx.value2 ?? 1;
            pushEv(ev, { kind: 'buff', side, slot: s, text: `+${fx.value}/+${fx.value2 ?? 1}` });
          }
        }
        break;
      }
      case 'lindwurmRootGrow': {
        for (const rc of [col - 1, col, col + 1]) {
          if (rc >= 0 && rc <= 2 && OP.board[rc]) applyRoot(st, opp, rc, ev);
        }
        for (let s = 0; s < 6; s++) {
          const ally = P.board[s];
          if (ally && s !== currentSlot && hasSkill(ally, 'growth') && ally.growthStacks < 3) {
            ally.growthStacks++;
            ally.atk += 1;
            ally.hp += 1;
            ally.maxHp += 1;
            pushEv(ev, { kind: 'buff', side, slot: s, text: '성장 +1' });
          }
        }
        break;
      }
      case 'treantHealRootAll': {
        healSlot(st, side, P.masterSlot, fx.value, ev);
        for (let s = 0; s < 6; s++) if (P.board[s]) healSlot(st, side, s, fx.value, ev);
        for (const fs of [0, 1, 2]) if (OP.board[fs]) applyRoot(st, opp, fs, ev);
        break;
      }
      case 'fenrirPoisonRoot': {
        for (const fs of [0, 1, 2]) {
          if (OP.board[fs]) {
            OP.board[fs]!.poison = Math.max(OP.board[fs]!.poison, 3);
            pushEv(ev, { kind: 'buff', side: opp, slot: fs, text: '맹독' });
          }
        }
        const enemies = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
        if (enemies.length > 0) {
          enemies.sort((a, b) => OP.board[a]!.hp - OP.board[b]!.hp);
          applyRoot(st, opp, enemies[0], ev);
        }
        break;
      }

      // ---- 120-card Light arrivals ----
      case 'clericCleanseFrontShield': {
        healSlot(st, side, P.masterSlot, fx.value, ev);
        const frontAllySlot = currentSlot >= 3 ? currentSlot - 3 : -1;
        if (frontAllySlot >= 0 && P.board[frontAllySlot]) {
          cleanseNegativeStatus(P.board[frontAllySlot]!);
          grantShieldToCreature(st, side, frontAllySlot, ev);
        }
        break;
      }
      case 'cherubDischargeRay': {
        const donor = [0, 1, 2, 3, 4, 5].find(s => s !== currentSlot && P.board[s] && P.board[s]!.shield);
        if (donor !== undefined) {
          P.board[donor]!.shield = false;
          onAllyShieldLost(st, side, donor, ev, undefined, false);
          const tgt = isOccupied(OP, col) ? col : isOccupied(OP, col + 3) ? col + 3 : OP.masterSlot;
          const dstEl = tgt === OP.masterSlot ? 'neutral' : (OP.board[tgt]?.el ?? 'neutral');
          const d = elemDmg(fx.value, def.el, dstEl);
          dealDamage(st, opp, tgt, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        }
        break;
      }
      case 'paladinCastleShield':
      case 'castleColShield': {
        const partner = currentSlot < 3 ? currentSlot + 3 : currentSlot - 3;
        // The paladin only ever steps forward: it never pushes the ally in front of it into the front row
        // and the gargoyle never sends its own hero there either
        const stepsForward = fx.kind === 'paladinCastleShield' ? currentSlot >= 3 : !(currentSlot < 3 && partner === P.masterSlot);
        if (stepsForward && isOccupied(P, partner) && !isSlotRooted(P, partner)) {
          swapBoardPair(P, currentSlot, partner);
          pushEv(ev, { kind: 'move', side, from: currentSlot, to: partner });
          const oldSlot = currentSlot;
          currentSlot = partner;
          cr.movedThisTurn = true;
          if (oldSlot === P.masterSlot) {
            P.equipWardLeft = (P.equipWardLeft ?? 0) + 2;
            P.masterMovedThisTurn = true;
          } else if (P.board[oldSlot]) {
            P.board[oldSlot]!.movedThisTurn = true;
            grantShieldToCreature(st, side, oldSlot, ev);
          }
        } else if (fx.kind === 'castleColShield') {
          P.moveUsed = false;
        } else {
          grantShieldToAllies(1);
        }
        break;
      }
      case 'pegasusWingSwift': {
        if (currentSlot === 0 || currentSlot === 2) {
          cr.sick = false;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '양익 강습: 속공' });
        }
        break;
      }
      case 'valkyrieShieldSurge': {
        grantShieldToAllies(1);
        const shieldCnt = P.board.filter(u => u && u.shield).length;
        const boost = Math.min(2, shieldCnt);
        if (boost > 0) {
          cr.tempAtk = (cr.tempAtk ?? 0) + boost;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: `성광 공명 +${boost}` });
        }
        break;
      }
      case 'seraphAegisJudgment': {
        let alreadyShielded = 0;
        for (let s = 0; s < 6; s++) {
          const u = P.board[s];
          if (!u || s === currentSlot) continue;
          if (u.shield) alreadyShielded++;
          else grantShieldToCreature(st, side, s, ev);
        }
        const bursts = Math.min(3, alreadyShielded);
        for (let i = 0; i < bursts; i++) {
          const enemies = [0, 1, 2, 3, 4, 5].filter(es => OP.board[es] && OP.board[es]!.hp > 0);
          const pick = enemies.length > 0 ? enemies[0] : OP.masterSlot;
          dealDamage(st, opp, pick, fx.value, ev, { isSpellOrPierce: true });
        }
        break;
      }
      case 'solCrossPhalanx': {
        let adjCount = 0;
        for (const ns of neighbors(currentSlot)) {
          if (P.board[ns]) {
            adjCount++;
            grantShieldToCreature(st, side, ns, ev);
          }
        }
        if (!hasSkill(cr, 'rally')) cr.skills.push('rally');
        if (adjCount >= 2) {
          cr.sick = false;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '십자 결집: 속공!' });
        }
        break;
      }

      // ---- 120-card Dark Undead & Fallen arrivals ----
      case 'boneKnightSacMode':
        break;
      case 'reaperColHarvest': {
        for (const ts of [col, col + 3]) {
          if (isOccupied(OP, ts)) {
            const dstEl = ts === OP.masterSlot ? 'neutral' : (OP.board[ts]?.el ?? 'neutral');
            const d = elemDmg(fx.value, def.el, dstEl);
            dealDamage(st, opp, ts, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          }
        }
        if (countUndeadInGrave(P) >= 2) {
          summonSkeletons(1, true);
        }
        break;
      }
      case 'stagReviveHalf': {
        grantShieldToCreature(st, side, currentSlot, ev);
        for (const ts of [col, col + 3]) {
          if (OP.board[ts]) {
            const d = elemDmg(2, def.el, OP.board[ts]!.el);
            dealDamage(st, opp, ts, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          }
        }
        const hasEphemeralDead = P.board.some(u => u && u.ephemeral && u.tribe === 'undead');
        if (!hasEphemeralDead) {
          reanimateBestFromGrave(st, side, ev, { halfStatsTaunt: true, maxTier: 2 });
        }
        break;
      }
      case 'batBloodSwift': {
        if (P.selfDamagedThisTurn) {
          cr.sick = false;
          cr.tempAtk = (cr.tempAtk ?? 0) + fx.value;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '피의 광기 +1·속공' });
        }
        break;
      }
      case 'pactImpStealSwap': {
        if (payMasterHp(st, side, 1, ev)) {
          const tgt = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
          if (tgt >= 0 && OP.board[tgt]) {
            OP.board[tgt]!.tempAtk = (OP.board[tgt]!.tempAtk ?? 0) - 1;
            cr.tempAtk = (cr.tempAtk ?? 0) + 1;
          }
          const partner = currentSlot < 3 ? currentSlot + 3 : currentSlot - 3;
          if (isOccupied(P, partner) && !isSlotRooted(P, partner)) {
            swapBoardPair(P, currentSlot, partner);
            pushEv(ev, { kind: 'move', side, from: currentSlot, to: partner });
            const oldSlot = currentSlot;
            currentSlot = partner;
            cr.movedThisTurn = true;
            if (P.board[oldSlot]) P.board[oldSlot]!.movedThisTurn = true;
          }
        }
        break;
      }
      case 'vampireColSteal': {
        let stolen = 0;
        for (const ts of [col, col + 3]) {
          const enemy = OP.board[ts];
          if (enemy && enemy.atk > 1 && stolen < 2) {
            enemy.atk -= 1;
            stolen++;
            pushEv(ev, { kind: 'buff', side: opp, slot: ts, text: 'ATK -1 강탈' });
          }
        }
        if (stolen > 0) {
          cr.atk += stolen;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: `ATK +${stolen}` });
        }
        break;
      }
      case 'usurerStealMana': {
        if (payMasterHp(st, side, 2, ev)) {
          stealEnemyNextTurnMana(st, side, ev);
        }
        break;
      }
      case 'demonBloodLord': {
        if (payMasterHp(st, side, 3, ev)) {
          stealEnemyNextTurnMana(st, side, ev);
          const enemies = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] && OP.board[s]!.atk > 1);
          let stolen = 0;
          for (const es of enemies.slice(0, 2)) {
            OP.board[es]!.atk -= 1;
            stolen++;
          }
          if (stolen > 0) {
            cr.atk += stolen;
            pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: `무력 강탈 +${stolen}` });
          }
        }
        break;
      }

      // ---- 120-card Neutral arrivals ----
      case 'scoutDisarmDraw': {
        let removed = false;
        if (OP.traps.length > 0) {
          const [rm] = OP.traps.splice(0, 1);
          OP.grave.push(rm.cardId);
          removed = true;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '적 함정 해체!' });
        } else if (st.land && st.land.owner === opp) {
          const oldFx = getCard(st.land.cardId).landFx;
          if (oldFx?.allyHpBonus) {
            for (let s = 0; s < 6; s++) {
              const u = OP.board[s];
              if (u && landMatchesCreature(oldFx.element, oldFx.alsoTribe, u.el, u.tribe)) {
                u.maxHp = Math.max(1, u.maxHp - oldFx.allyHpBonus);
                u.hp = Math.min(u.hp, u.maxHp);
              }
            }
          }
          st.land = null;
          removed = true;
          pushEv(ev, { kind: 'buff', side, slot: currentSlot, text: '적 지형 철거!' });
        }
        if (removed) drawCards(st, side, ev, 1);
        break;
      }
      case 'cannonColBurn': {
        for (const ts of [col, col + 3]) {
          if (OP.board[ts]) applyBurn(st, opp, ts, 1, side, ev);
        }
        break;
      }
    }

    if (fx.burnEnemyFront) {
      for (const s of [0, 1, 2]) {
        if (OP.board[s]) applyBurn(st, opp, s, 2, side, ev);
      }
    }
    if (fx.bonusGrantShield) {
      grantShieldToAllies(fx.bonusGrantShield);
    }
    if (fx.bonusSkeletonFromGrave && P.grave.length > 0) {
      summonSkeletons(1, true);
    }

    resolveDeaths(st, ev);
  }
  resolveDeaths(st, ev);
}

function doPlaySpell(
  st: GameState,
  side: 0 | 1,
  handIdx: number,
  target: { side: 0 | 1; slot: number } | null | undefined,
  ev: GameEvent[] | null
) {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const cardId = P.hand[handIdx];
  const def = getCard(cardId);
  const effCost = getEffectiveCardCost(st, side, cardId);
  P.mana -= effCost;
  P.nextSpellDiscount = 0;
  P.hand.splice(handIdx, 1);
  P.grave.push(cardId);
  P.ultCharge = (P.ultCharge ?? 0) + 12;

  // Enemy Soul Usurer (`d_soul_usurer`) passive: drains 1 HP when opponent casts a spell
  for (let s = 0; s < 6; s++) {
    const u = OP.board[s];
    if (u && u.hp > 0 && baseId(u.cardId) === 'd_soul_usurer') {
      const got = dealDamage(st, side, P.masterSlot, 1, ev, { isSpellOrPierce: true, isTrigger: true });
      if (got.dealt > 0) healSlot(st, opp, OP.masterSlot, got.dealt, ev);
      break;
    }
  }

  // Check enemy counterSpell trap!
  const counterTrap = popMatchingTrap(st, opp, 'onEnemySpell');
  if (counterTrap) {
    const tDef = getCard(counterTrap.cardId);
    const val = tDef.trapFx?.value ?? 2;
    pushEv(ev, { kind: 'castSpell', side, cardId, target, countered: true });
    pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: counterTrap.cardId, text: `${tDef.name} 발동! 마법을 막았어요` });
    dealDamage(st, side, P.masterSlot, val, ev, { isSpellOrPierce: true, isTrigger: true });
    if (tDef.trapFx?.kind === 'counterSpellFreeze') {
      const strongest = [0, 1, 2, 3, 4, 5]
        .filter(s => P.board[s] !== null)
        .sort((a, b) => getEffectiveAtk(st, side, b) - getEffectiveAtk(st, side, a))[0];
      if (strongest !== undefined && P.board[strongest]) {
        P.board[strongest]!.frozen = true;
        pushEv(ev, { kind: 'freeze', side, slot: strongest });
      }
    }
    resolveDeaths(st, ev);
    return;
  }

  pushEv(ev, { kind: 'castSpell', side, cardId, target });
  const fx = def.spellFx!;
  if (fx.bonusHealMaster) {
    healSlot(st, side, P.masterSlot, fx.bonusHealMaster, ev);
  }

  switch (fx.kind) {
    case 'dmg':
    case 'dmgBurn': {
      const slot = target!.slot;
      const dstEl = slot === OP.masterSlot ? 'neutral' : (OP.board[slot]?.el ?? 'neutral');
      const d = elemDmg(fx.value ?? 2, def.el, dstEl);
      dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      if (fx.kind === 'dmgBurn' && slot !== OP.masterSlot && OP.board[slot] && OP.board[slot]!.hp > 0) {
        applyBurn(st, opp, slot, 1, side, ev);
      }
      break;
    }
    case 'chargeAdvance': {
      const s = target!.slot;
      const T = P.board[s];
      if (T) {
        T.atk += fx.atk ?? 2;
        T.hp += fx.hp ?? 2;
        T.maxHp += fx.hp ?? 2;
        if (!hasSkill(T, 'pierce')) T.skills.push('pierce');
        pushEv(ev, { kind: 'buff', side, slot: s, text: `+${fx.atk ?? 2}/+${fx.hp ?? 2}·관통` });
        if (s >= 3) {
          const front = !isOccupied(P, s - 3) ? s - 3 : [0, 1, 2].find(fs => !isOccupied(P, fs));
          if (front !== undefined && !isSlotRooted(P, s)) {
            swapBoardPair(P, s, front);
            T.movedThisTurn = true;
            pushEv(ev, { kind: 'move', side, from: s, to: front });
          }
        }
      }
      break;
    }
    case 'rowDmgBurnChoice': {
      const isBackRow = (target?.slot ?? 1) >= 3;
      const rowSlots = isBackRow ? [3, 4, 5] : [0, 1, 2];
      for (const s of rowSlots) {
        if (s === OP.masterSlot) {
          dealDamage(st, opp, s, 1, ev, { isSpellOrPierce: true });
        } else if (OP.board[s]) {
          const d = elemDmg(fx.value ?? 3, def.el, OP.board[s]!.el);
          dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          if (OP.board[s] && OP.board[s]!.hp > 0) applyBurn(st, opp, s, 1, side, ev);
        }
      }
      break;
    }
    case 'detonateBurnDraw': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D) {
        const d = elemDmg(fx.value ?? 2, def.el, D.el);
        dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        let ignited = false;
        if (OP.board[slot] && OP.board[slot]!.hp > 0) {
          ignited = applyBurn(st, opp, slot, 2, side, ev);
        } else if ((D.burn ?? 0) + 2 >= 3) {
          ignited = true;
        }
        if (ignited) {
          if (OP.board[slot]) OP.board[slot]!.ephemeral = true;
          drawCards(st, side, ev, 1);
        }
      }
      break;
    }
    case 'iceboltShatter': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D) {
        const wasFrozen = D.frozen || D.stunned;
        const baseAmt = (fx.value ?? 2) + (wasFrozen ? 2 : 0);
        const d = elemDmg(baseAmt, def.el, D.el);
        dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (wasFrozen) {
          triggerShatterClearAndResonance(st, side, opp, slot, ev);
          if (slot < 3 && isOccupied(OP, slot + 3)) {
            dealDamage(st, opp, slot + 3, 2, ev, { isSpellOrPierce: true });
          }
        } else if (OP.board[slot] && OP.board[slot]!.hp > 0) {
          OP.board[slot]!.frozen = true;
          pushEv(ev, { kind: 'freeze', side: opp, slot });
        }
      }
      break;
    }
    case 'riptidePushHeal': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D) {
        const d = elemDmg(fx.value ?? 2, def.el, D.el);
        dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (OP.board[slot] && OP.board[slot]!.hp > 0) {
          const adjEmpty = neighbors(slot).find(ns => !isOccupied(OP, ns));
          if (adjEmpty !== undefined) {
            swapBoardPair(OP, slot, adjEmpty);
            pushEv(ev, { kind: 'move', side: opp, from: slot, to: adjEmpty });
            onEnemyDisplaced(st, side, opp, adjEmpty, ev);
          }
        }
      }
      const hadUsedMove = P.moveUsed;
      P.moveUsed = false;
      if (hadUsedMove) {
        for (const bs of [3, 4, 5]) if (P.board[bs]) healSlot(st, side, bs, 2, ev);
      }
      break;
    }
    case 'blizzardPushFreeze': {
      for (const s of [0, 1, 2]) {
        const D = OP.board[s];
        if (!D) continue;
        const d = elemDmg(fx.value ?? 2, def.el, D.el);
        dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (OP.board[s] && OP.board[s]!.hp > 0) {
          if (!isOccupied(OP, s + 3)) {
            swapBoardPair(OP, s, s + 3);
            pushEv(ev, { kind: 'move', side: opp, from: s, to: s + 3 });
            onEnemyDisplaced(st, side, opp, s + 3, ev);
          } else {
            OP.board[s]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot: s });
          }
        }
      }
      break;
    }
    case 'absoluteShatter': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D) {
        const wasFrozen = D.frozen || D.stunned;
        if (wasFrozen) {
          const baseAmt = D.tier <= 2 ? Math.max((fx.value ?? 3) * 2, D.hp + (D.shield ? 0 : 1)) : (fx.value ?? 3) * 2;
          const d = elemDmg(baseAmt, def.el, D.el);
          dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          triggerShatterClearAndResonance(st, side, opp, slot, ev);
          for (const ns of neighbors(slot)) {
            if (isOccupied(OP, ns)) {
              dealDamage(st, opp, ns, 2, ev, { isSpellOrPierce: true });
            }
          }
        } else {
          const d = elemDmg(fx.value ?? 3, def.el, D.el);
          dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          if (OP.board[slot] && OP.board[slot]!.hp > 0) {
            OP.board[slot]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot });
          }
        }
      }
      break;
    }
    case 'bloomGrowHeal': {
      const s = target!.slot;
      const T = P.board[s];
      if (T) {
        T.atk += fx.atk ?? 2;
        T.hp += fx.hp ?? 2;
        T.maxHp += fx.hp ?? 2;
        if (hasSkill(T, 'growth') && T.growthStacks < 3) {
          T.growthStacks++;
          T.atk += 1;
          T.hp += 1;
          T.maxHp += 1;
        }
        pushEv(ev, { kind: 'buff', side, slot: s, text: `+${fx.atk ?? 2}/+${fx.hp ?? 2}` });
        const col = s % 3;
        if (col > 0 && P.board[s - 1]) healSlot(st, side, s - 1, 1, ev);
        if (col < 2 && P.board[s + 1]) healSlot(st, side, s + 1, 1, ev);
      }
      break;
    }
    case 'briarSeedMine': {
      const s = target!.slot;
      if (OP.board[s]) {
        const d = elemDmg(fx.value ?? 2, def.el, OP.board[s]!.el);
        dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (OP.board[s] && OP.board[s]!.hp > 0) {
          OP.board[s]!.poison = Math.max(OP.board[s]!.poison, 3);
        }
      } else if (s !== OP.masterSlot) {
        if (!OP.briarMines) OP.briarMines = [0, 0, 0, 0, 0, 0];
        OP.briarMines[s] = 2;
        pushEv(ev, { kind: 'buff', side: opp, slot: s, text: '가시포자 매설' });
      }
      break;
    }
    case 'quakeColRoot': {
      const col = target!.slot % 3;
      for (const s of [col, col + 3]) {
        if (s === OP.masterSlot) {
          dealDamage(st, opp, s, fx.value ?? 2, ev, { isSpellOrPierce: true });
          applyRoot(st, opp, s, ev);
        } else if (OP.board[s]) {
          const bonus = OP.board[s]!.rooted ? 2 : 0;
          const d = elemDmg((fx.value ?? 2) + bonus, def.el, OP.board[s]!.el);
          dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          if (OP.board[s] && OP.board[s]!.hp > 0) applyRoot(st, opp, s, ev);
        }
      }
      break;
    }
    case 'natureWrath': {
      let killedAny = false;
      for (let s = 0; s < 6; s++) {
        const D = OP.board[s];
        if (!D) continue;
        const extra = (D.rooted ? 1 : 0) + (D.poison > 0 ? 1 : 0);
        const d = elemDmg((fx.value ?? 2) + extra, def.el, D.el);
        dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (!OP.board[s] || OP.board[s]!.hp <= 0) killedAny = true;
      }
      if (killedAny) {
        for (let s = 0; s < 6; s++) {
          const u = P.board[s];
          if (u && (u.tribe === 'beast' || u.tribe === 'spirit')) {
            u.atk += 1;
            u.hp += 1;
            u.maxHp += 1;
            pushEv(ev, { kind: 'buff', side, slot: s, text: '+1/+1' });
          }
        }
      }
      break;
    }
    case 'formationCleanse': {
      const s = target!.slot;
      const T = P.board[s];
      P.moveUsed = false;
      if (T) {
        cleanseNegativeStatus(T);
        grantShieldToCreature(st, side, s, ev);
        const hasAdj = neighbors(s).some(ns => P.board[ns] !== null);
        if (hasAdj) {
          const aBoost = fx.atk ?? 1;
          const hBoost = fx.hp ?? 1;
          T.atk += aBoost;
          T.hp += hBoost;
          T.maxHp += hBoost;
          pushEv(ev, { kind: 'buff', side, slot: s, text: `+${aBoost}/+${hBoost}` });
        }
      }
      break;
    }
    case 'holyRayPurge': {
      const slot = target!.slot;
      const dstEl = slot === OP.masterSlot ? 'neutral' : (OP.board[slot]?.el ?? 'neutral');
      const d = elemDmg(fx.value ?? 3, def.el, dstEl);
      const targetUnit = slot === OP.masterSlot ? null : OP.board[slot];
      dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      if (targetUnit && targetUnit.hp <= 0) {
        targetUnit.ephemeral = true;
        targetUnit.revivedUsed = true;
        const gIdx = OP.grave.findIndex(gid => getCard(gid).type === 'creature');
        if (gIdx >= 0) OP.grave.splice(gIdx, 1);
      }
      break;
    }
    case 'knightOathCol': {
      const s = target!.slot;
      const T = P.board[s];
      if (T) {
        T.atk += fx.atk ?? 2;
        T.hp += fx.hp ?? 3;
        T.maxHp += fx.hp ?? 3;
        if (!hasSkill(T, 'chivalry')) T.skills.push('chivalry');
        pushEv(ev, { kind: 'buff', side, slot: s, text: `+${fx.atk ?? 2}/+${fx.hp ?? 3}·기사도` });
        const partner = s < 3 ? s + 3 : s - 3;
        if (P.board[partner]) {
          P.board[partner]!.atk += 1;
          grantShieldToCreature(st, side, partner, ev);
        }
      }
      break;
    }
    case 'judgementShieldLaser': {
      const col = target!.slot % 3;
      let discharged = 0;
      for (let s = 0; s < 6 && discharged < 2; s++) {
        if (P.board[s] && P.board[s]!.shield) {
          P.board[s]!.shield = false;
          discharged++;
          onAllyShieldLost(st, side, s, ev, undefined, false);
        }
      }
      const totalCreatureDmg = (fx.value ?? 3) + discharged * 2;
      const masterDmg = Math.min(5, totalCreatureDmg);
      for (const s of [col, col + 3]) {
        if (s === OP.masterSlot) {
          dealDamage(st, opp, s, masterDmg, ev, { isSpellOrPierce: true });
        } else if (OP.board[s]) {
          const d = elemDmg(totalCreatureDmg, def.el, OP.board[s]!.el);
          dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        }
      }
      break;
    }
    case 'sacDrawRequiem': {
      const s = target!.slot;
      const victim = P.board[s];
      if (victim) {
        const col = s % 3;
        const wasFront = s < 3;
        P.board[s] = null;
        if (!getCard(victim.cardId).tokenOnly && !victim.ephemeral) P.grave.push(victim.cardId);
        pushEv(ev, { kind: 'death', side, slot: s, cardId: victim.cardId, ephemeral: Boolean(victim.ephemeral) });
        triggerDeathrattleAndLossHooks(st, side, s, victim, ev, true);
        drawCards(st, side, ev, 2);
        if (wasFront && OP.board[col]) {
          const d = elemDmg(fx.value ?? 2, def.el, OP.board[col]!.el);
          dealDamage(st, opp, col, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        }
      }
      break;
    }
    case 'destroy':
    case 'destroyUndeadDisc': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D) {
        D.hp = 0;
        pushEv(ev, { kind: 'dmg', side: opp, slot, amount: 99 });
        if (fx.kind === 'destroyUndeadDisc' && slot < 3 && countUndeadInGrave(P) >= 4) {
          const empty = [0, 1, 2, 3, 4, 5].find(es => !isOccupied(P, es));
          if (empty !== undefined) {
            const tok = createCreature(st, 'tok_bone_soul', side);
            tok.ephemeral = true;
            P.board[empty] = tok;
            pushEv(ev, { kind: 'summon', side, slot: empty, cardId: 'tok_bone_soul', sacrificed: [] });
          }
        }
      }
      break;
    }
    case 'stealLife':
    case 'bloodDrain': {
      const slot = target!.slot;
      const boost = fx.kind === 'bloodDrain' && (P.selfDamagedThisTurn || P.hp * 2 <= P.maxHp) ? 1 : 0;
      const raw = (fx.value ?? 2) + boost;
      const dstEl = slot === OP.masterSlot ? 'neutral' : (OP.board[slot]?.el ?? 'neutral');
      const d = elemDmg(raw, def.el, dstEl);
      const got = dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      healSlot(st, side, P.masterSlot, Math.max(2 + boost, got.dealt), ev);
      break;
    }
    case 'abyssContract': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D && payMasterHp(st, side, 2, ev)) {
        const curAtk = Math.max(1, D.atk);
        const steal = Math.max(1, Math.ceil(curAtk / 2));
        D.atk = Math.max(0, D.atk - steal);
        pushEv(ev, { kind: 'buff', side: opp, slot, text: `ATK -${steal}` });
        const allies = [0, 1, 2, 3, 4, 5].filter(s => P.board[s] !== null);
        if (allies.length > 0) {
          allies.sort((a, b) => getEffectiveAtk(st, side, a) - getEffectiveAtk(st, side, b));
          const weakest = allies[0];
          P.board[weakest]!.atk += steal;
          pushEv(ev, { kind: 'buff', side, slot: weakest, text: `ATK +${steal} 찬탈` });
        }
        const col = slot % 3;
        if (OP.masterSlot !== col && OP.masterSlot !== col + 3 && (OP.board[col] || OP.board[col + 3])) {
          swapBoardPair(OP, col, col + 3);
          pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
        }
      }
      break;
    }
    case 'freezeDmg': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D) {
        const d = elemDmg(fx.value ?? 2, def.el, D.el);
        dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        D.frozen = true;
        pushEv(ev, { kind: 'freeze', side: opp, slot });
      }
      break;
    }
    case 'damageAndStun': {
      const slot = target!.slot;
      const amt = fx.value ?? 3;
      if (slot === OP.masterSlot) {
        dealDamage(st, opp, slot, amt, ev, { isSpellOrPierce: true });
      } else if (OP.board[slot]) {
        const D = OP.board[slot]!;
        const d = elemDmg(amt, def.el, D.el);
        dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (D.hp > 0) {
          D.frozen = true;
          pushEv(ev, { kind: 'freeze', side: opp, slot });
        }
      }
      break;
    }
    case 'rowDmg':
      for (const s of [0, 1, 2]) {
        const D = OP.board[s];
        if (D) {
          const d = elemDmg(fx.value ?? 3, def.el, D.el);
          dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        }
      }
      break;
    case 'colDmg': {
      const col = target!.slot % 3;
      for (const s of [col, col + 3]) {
        if (s === OP.masterSlot) {
          dealDamage(st, opp, s, fx.value ?? 4, ev, { isSpellOrPierce: true });
        } else if (OP.board[s]) {
          const d = elemDmg(fx.value ?? 4, def.el, OP.board[s]!.el);
          dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        }
      }
      break;
    }
    case 'allEnemyDmg':
      for (let s = 0; s < 6; s++) {
        if (OP.board[s]) {
          dealDamage(st, opp, s, fx.value ?? 3, ev, { isSpellOrPierce: true });
          if (baseId(cardId) === 'n_nova' && s < 3 && OP.board[s] && OP.board[s]!.hp > 0) {
            applyRoot(st, opp, s, ev);
          }
        }
      }
      break;
    case 'healAll':
      healSlot(st, side, P.masterSlot, fx.value ?? 3, ev);
      for (let s = 0; s < 6; s++) if (P.board[s]) healSlot(st, side, s, fx.value ?? 3, ev);
      break;
    case 'buff': {
      const T = P.board[target!.slot];
      if (T) {
        T.atk += fx.atk ?? 0;
        T.hp += fx.hp ?? 0;
        T.maxHp += fx.hp ?? 0;
        if (fx.skill && !hasSkill(T, fx.skill)) {
          T.skills.push(fx.skill);
          if (fx.skill === 'shield') grantShieldToCreature(st, side, target!.slot, ev, false);
        }
        pushEv(ev, { kind: 'buff', side, slot: target!.slot, text: `+${fx.atk ?? 0}/+${fx.hp ?? 0}` });
      }
      break;
    }
    case 'draw':
      drawCards(st, side, ev, Math.min(2, fx.value ?? 2));
      if (baseId(cardId) === 'n_scroll') P.redrawUsed = false;
      if (st.winner !== null) return;
      break;
    case 'reviveFromGrave': {
      reanimateBestFromGrave(st, side, ev);
      if (baseId(cardId) === 'n_elixir') {
        P.moveUsed = false;
        let foeBestIdx = -1;
        let foeBestSc = -1;
        OP.grave.forEach((gid, idx) => {
          const gc = getCard(gid);
          if (gc.type === 'creature') {
            const sc = (gc.tier ?? 1) * 10 + (gc.atk ?? 0) + (gc.hp ?? 0);
            if (sc > foeBestSc) {
              foeBestSc = sc;
              foeBestIdx = idx;
            }
          }
        });
        if (foeBestIdx >= 0) OP.grave.splice(foeBestIdx, 1);
      }
      break;
    }
  }

  // Arcane Tribe Synergy
  if (hasTribeSynergy(st, side, 'arcane')) {
    const enemyUnits = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
    const zapSlot = enemyUnits.length > 0 ? enemyUnits[Math.floor(nextRand(st) * enemyUnits.length)] : OP.masterSlot;
    dealDamage(st, opp, zapSlot, 2, ev, { isSpellOrPierce: true });
    P.equipWardLeft = (P.equipWardLeft ?? 0) + 1;
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'arcane', text: '마도 결속: 2 피해·결계 +1' });
  }

  resolveDeaths(st, ev);
}

function doAttack(st: GameState, side: 0 | 1, from: number, to: number, ev: GameEvent[] | null) {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const isMaster = from === P.masterSlot;
  const A = isMaster ? null : P.board[from];
  if (!isMaster && !A) return;

  const tInfoInitial = getTargetAwareAtk(st, side, from, to);
  const ranged = A !== null && (hasSkill(A, 'ranged') || tInfoInitial.artillery);
  pushEv(ev, { kind: 'attack', side, from, to, isMaster, ranged });
  if (isMaster) {
    P.masterAtkLeft--;
    P.ultCharge = (P.ultCharge ?? 0) + 18;
    if ((P.equip?.masterAttackHealNeighbor ?? 0) > 0) {
      const injuredNeighbor = neighbors(P.masterSlot).find(ns => P.board[ns] && P.board[ns]!.hp < P.board[ns]!.maxHp);
      if (injuredNeighbor !== undefined) healSlot(st, side, injuredNeighbor, P.equip!.masterAttackHealNeighbor!, ev);
    }
  } else {
    A!.atkLeft--;
  }

  // Check enemy onEnemyAttack traps BEFORE combat!
  const trap = popMatchingTrap(st, opp, 'onEnemyAttack');
  if (trap) {
    const tDef = getCard(trap.cardId);
    const tfx = tDef.trapFx!;
    if (tfx.kind === 'reflectAttack' || tfx.kind === 'mirrorShieldReflect') {
      // A graded mirror reflects its value on top (balance stage 4)
      const atkVal = getTargetAwareAtk(st, side, from, to).atk + (tfx.kind === 'mirrorShieldReflect' ? tfx.value ?? 0 : 0);
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${atkVal} 피해를 되돌려줬어요` });
      if (tfx.kind === 'mirrorShieldReflect' && to !== OP.masterSlot && OP.board[to]) {
        grantShieldToCreature(st, opp, to, ev);
      }
      dealDamage(st, side, from, atkVal, ev, { isSpellOrPierce: true, isTrigger: true });
      resolveDeaths(st, ev);
      return;
    }
    if (tfx.kind === 'freezeNegate' || tfx.kind === 'freezeNegatePull') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 막고 얼렸어요` });
      if (A) {
        A.frozen = true;
        A.stunned = true;
        pushEv(ev, { kind: 'freeze', side, slot: from });
        if (tfx.kind === 'freezeNegatePull' && from >= 3 && !isOccupied(P, from - 3)) {
          swapBoardPair(P, from, from - 3);
          pushEv(ev, { kind: 'move', side, from, to: from - 3 });
          onEnemyDisplaced(st, opp, side, from - 3, ev);
        }
        // A graded ice trap also bites (balance stage 4)
        const at = P.board[from] === A ? from : from - 3;
        if ((tfx.value ?? 0) > 0 && P.board[at] === A) {
          dealDamage(st, side, at, tfx.value!, ev, { isSpellOrPierce: true, isTrigger: true });
          resolveDeaths(st, ev);
        }
      }
      return;
    }
    if (tfx.kind === 'damageAttacker' || tfx.kind === 'mineBurn') {
      const val = tfx.value ?? 4;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해` });
      dealDamage(st, side, from, val, ev, { isSpellOrPierce: true, isTrigger: true });
      if (tfx.kind === 'mineBurn' && A && P.board[from] === A && A.hp > 0) {
        applyBurn(st, side, from, 1, opp, ev);
      }
      resolveDeaths(st, ev);
      if (st.winner !== null || (!isMaster && P.board[from] !== A)) return;
    }
    if (tfx.kind === 'grantShield') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${to === OP.masterSlot ? '체력 3 회복' : '보호막'}` });
      if (to === OP.masterSlot) {
        healSlot(st, opp, to, 3, ev);
      } else if (OP.board[to]) {
        grantShieldToCreature(st, opp, to, ev, false);
        OP.board[to]!.hp += tfx.value ?? 2;
        OP.board[to]!.maxHp += tfx.value ?? 2;
        pushEv(ev, { kind: 'buff', side: opp, slot: to, text: '보호막, 체력 +2' });
      }
    }
    if (tfx.kind === 'barkHardenRoot') {
      const val = tfx.value ?? 3;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 경화·속박` });
      if (to === OP.masterSlot) {
        healSlot(st, opp, to, val, ev);
        dealDamage(st, side, from, 2, ev, { isSpellOrPierce: true, isTrigger: true });
      } else if (OP.board[to]) {
        OP.board[to]!.hp += val;
        OP.board[to]!.maxHp += val;
        if (!hasSkill(OP.board[to]!, 'thorns')) OP.board[to]!.skills.push('thorns');
        pushEv(ev, { kind: 'buff', side: opp, slot: to, text: `체력 +${val}·반사` });
      }
      applyRoot(st, side, from, ev);
      resolveDeaths(st, ev);
      if (st.winner !== null || (!isMaster && P.board[from] !== A)) return;
    }
    if (tfx.kind === 'curseAttacker') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 공격력 -2, 중독` });
      if (A) {
        A.atk = Math.max(1, A.atk - (tfx.value ?? 2));
        A.poison = Math.max(A.poison, 3);
      }
    }
    if (tfx.kind === 'abyssStealLife') {
      const val = tfx.value ?? 2;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 무력 강탈·흡혈` });
      if (A) A.atk = Math.max(1, A.atk - val);
      const got = dealDamage(st, side, P.masterSlot, 2, ev, { isSpellOrPierce: true, isTrigger: true });
      if (got.dealt > 0) healSlot(st, opp, OP.masterSlot, got.dealt, ev);
      resolveDeaths(st, ev);
      if (st.winner !== null) return;
    }
    if (tfx.kind === 'ambushPinSwap') {
      const val = tfx.value ?? 3;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해·속박·교란` });
      dealDamage(st, side, from, val, ev, { isSpellOrPierce: true, isTrigger: true });
      resolveDeaths(st, ev);
      if (st.winner !== null) return;
      if (isOccupied(P, from)) applyRoot(st, side, from, ev);
      const col = from % 3;
      if (P.masterSlot !== col && P.masterSlot !== col + 3 && (P.board[col] || P.board[col + 3])) {
        swapBoardPair(P, col, col + 3);
        pushEv(ev, { kind: 'move', side, from: col, to: col + 3 });
      }
      if (!isMaster && P.board[from] !== A) return;
    }
  }

  const tInfo = getTargetAwareAtk(st, side, from, to);
  const atk = tInfo.atk;
  const aEl = isMaster ? P.el : A!.el;
  const attackerHasLifesteal =
    Boolean(A && hasSkill(A, 'lifesteal')) ||
    Boolean(
      A &&
      from === 1 &&
      st.land &&
      st.land.owner === side &&
      getCard(st.land.cardId).landFx?.slot1Lifesteal
    );

  // Target is Enemy Master
  if (to === OP.masterSlot) {
    const res = dealDamage(st, opp, to, atk, ev, { isCombat: true, attackerOppSlot: from });
    if (attackerHasLifesteal && res.dealt > 0) {
      healSlot(st, side, P.masterSlot, res.dealt, ev);
    }
    if (isMaster && res.dealt > 0 && (P.equip?.onMasterHitLifesteal ?? 0) > 0) {
      healSlot(st, side, P.masterSlot, P.equip!.onMasterHitLifesteal, ev);
    }
    if (!tInfo.noCounter && (OP.equip?.thornsReflect ?? 0) > 0) {
      dealDamage(st, side, from, OP.equip!.thornsReflect, ev, { isSpellOrPierce: true, isTrigger: true });
    }
    if (isMaster && OP.hp > 0 && getEffectiveAtk(st, opp, OP.masterSlot) > 0) {
      dealDamage(st, side, from, getEffectiveAtk(st, opp, OP.masterSlot), ev, { isCombat: true });
    }
    resolveDeaths(st, ev, { side, slot: from });
    return;
  }

  // Target is Enemy Creature
  const D = OP.board[to];
  if (!D) return;
  const bid = A ? baseId(A.cardId) : '';
  const wasFrozen = D.frozen || D.stunned;
  const wasPoisoned = D.poison > 0;

  // Neutral Siege Cannon: consume 1 negative status on target when firing artillery
  if (A && tInfo.artillery && bid === 'n_cannon') {
    if (D.burn > 0) D.burn = 0;
    else if (D.poison > 0) D.poison = 0;
    else if (D.frozen || D.stunned) { D.frozen = false; D.stunned = false; }
    else if (D.rooted) D.rooted = false;
  }

  const strike = elemDmg(atk, aEl, D.el);
  const strikeDmg = tInfo.doubleShatter ? strike.dmg * 2 : strike.dmg;
  const res = dealDamage(st, opp, to, strikeDmg, ev, {
    superEff: strike.superEff,
    isCombat: true,
    attackerOppSlot: from,
  });

  // Water Shatter clear & Skadi cross splash
  if (A && wasFrozen && (bid === 'w_glacier' || bid === 'w_skadi')) {
    triggerShatterClearAndResonance(st, side, opp, to, ev);
    if (bid === 'w_skadi') {
      for (const ns of neighbors(to)) {
        if (isOccupied(OP, ns)) {
          dealDamage(st, opp, ns, 2, ev, { isSpellOrPierce: true, isTrigger: true });
        }
      }
    }
  }

  if (isMaster && res.dealt > 0) {
    if ((P.equip?.onMasterHitLifesteal ?? 0) > 0) {
      healSlot(st, side, P.masterSlot, P.equip!.onMasterHitLifesteal, ev);
    }
    if (D.hp > 0 && (P.equip?.onMasterHitBurn ?? 0) > 0) {
      applyBurn(st, opp, to, P.equip!.onMasterHitBurn, side, ev);
    }
    if (D.hp > 0 && (P.equip?.onMasterHitFreeze || (P.equip?.meleeFreezeEvery2Turns && from < 3 && (P.equipFreezeCooldown ?? 0) <= 0))) {
      if (P.equip?.meleeFreezeEvery2Turns) P.equipFreezeCooldown = 2;
      D.frozen = true;
      pushEv(ev, { kind: 'freeze', side: opp, slot: to });
    }
    if (D.hp > 0 && (P.equip?.onMasterHitPoison ?? 0) > 0) {
      D.poison = Math.max(D.poison, P.equip!.onMasterHitPoison);
    }
  }

  if (A && res.dealt > 0) {
    if (hasSkill(A, 'poison') && D.hp > 0) {
      D.poison = Math.max(D.poison, 3);
    }
    if (hasSkill(A, 'root') && D.hp > 0) {
      applyRoot(st, opp, to, ev);
    }
    if (hasSkill(A, 'burn') && D.hp > 0) {
      const burnStacks =
        (bid === 'f_cannoneer' && tInfo.artillery) || (bid === 'f_mage' && D.burn > 0) ? 2 : 1;
      applyBurn(st, opp, to, burnStacks, side, ev);
    }
    if (bid === 'w_cannon' && tInfo.artillery && D.hp > 0) {
      D.frozen = true;
      pushEv(ev, { kind: 'freeze', side: opp, slot: to });
    }
    if (bid === 'w_wyrm' && to >= 3) {
      if (D.hp > 0) {
        D.frozen = true;
        pushEv(ev, { kind: 'freeze', side: opp, slot: to });
      }
    }
    if (bid === 'w_leviathan' && D.hp > 0) {
      const other = to < 3 ? to + 3 : to - 3;
      if (OP.masterSlot !== other) {
        swapBoardPair(OP, to, other);
        pushEv(ev, { kind: 'move', side: opp, from: to, to: other });
        onEnemyDisplaced(st, side, opp, other, ev);
      }
    }
  }

  if (A && !tInfo.artillery && hasSkill(D, 'frostbite')) {
    A.frozen = true;
    pushEv(ev, { kind: 'freeze', side, slot: from });
  }
  if (A && res.dealt > 0 && hasSkill(A, 'frostbite') && D.hp > 0) {
    D.frozen = true;
    pushEv(ev, { kind: 'freeze', side: opp, slot: to });
  }
  if (attackerHasLifesteal && res.dealt > 0) {
    healSlot(st, side, P.masterSlot, res.dealt, ev);
  }
  if (A && hasEffectivePierce(st, side, A, D) && to < 3 && res.over > 0) {
    const behind = to + 3;
    if (isOccupied(OP, behind)) {
      dealDamage(st, opp, behind, res.over, ev, { isSpellOrPierce: true });
    }
  }

  const mantisFirstStrikeKill = Boolean(A && bid === 'g_mantis' && wasPoisoned && D.hp <= 0);

  // Simultaneous counterattack (skipped on ranged, artillery, assassin back-stab, or mantis first-strike kill)
  const counterAtk = tInfo.noCounter || mantisFirstStrikeKill ? 0 : getEffectiveAtk(st, opp, to);
  if (counterAtk > 0) {
    const cStrike = elemDmg(counterAtk, D.el, aEl);
    const cRes = dealDamage(st, side, from, cStrike.dmg, ev, { superEff: cStrike.superEff, isCombat: true });
    if (A && A.hp > 0 && cRes.dealt > 0 && hasSkill(D, 'poison')) {
      A.poison = Math.max(A.poison, 3);
    }
    if (A && A.hp > 0 && cRes.dealt > 0 && hasSkill(D, 'burn')) {
      applyBurn(st, side, from, 1, opp, ev);
    }
  }

  if (!tInfo.artillery && !mantisFirstStrikeKill && hasSkill(D, 'thorns')) {
    dealDamage(st, side, from, 2, ev, { isSpellOrPierce: true, isTrigger: true });
  }

  // On-kill predator bonuses (Wolf, Panther, Fenrir)
  if (A && A.hp > 0 && D.hp <= 0) {
    if (bid === 'g_wolf' && (A.killGrowthCount ?? 0) < 2) {
      A.killGrowthCount = (A.killGrowthCount ?? 0) + 1;
      A.atk += 1;
      A.hp += 1;
      A.maxHp += 1;
      pushEv(ev, { kind: 'buff', side, slot: from, text: '포식 성장 +1' });
    } else if (bid === 'g_panther' && wasPoisoned) {
      A.atk += 1;
      A.hp += 1;
      A.maxHp += 1;
      healSlot(st, side, P.masterSlot, 2, ev);
      pushEv(ev, { kind: 'buff', side, slot: from, text: '포식 +1/+1' });
    } else if (bid === 'g_fenrir' && !A.reattackUsed && OP.board.some((u, us) => u !== null && us !== to && u.hp > 0)) {
      A.reattackUsed = true;
      A.atkLeft += 1;
      pushEv(ev, { kind: 'buff', side, slot: from, text: '연속 사냥!' });
    }
  }

  // Wyrm hit-and-run retreat to empty back slot
  if (A && A.hp > 0 && bid === 'w_wyrm' && to >= 3 && from < 3) {
    const emptyBack = !isOccupied(P, from + 3) ? from + 3 : [3, 4, 5].find(bs => !isOccupied(P, bs));
    if (emptyBack !== undefined) {
      swapBoardPair(P, from, emptyBack);
      pushEv(ev, { kind: 'move', side, from, to: emptyBack });
    }
  }

  resolveDeaths(st, ev, { side, slot: from });
}

function doMove(st: GameState, side: 0 | 1, from: number, to: number, ev: GameEvent[] | null) {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  if (P.moveUsed || from === to) return;
  if (isSlotRooted(P, from) || isSlotRooted(P, to)) return;

  P.moveUsed = true;
  if (P.equip?.rainbowExtraMove && !P.equipRainbowMoveUsed) {
    P.equipRainbowMoveUsed = true;
    P.moveUsed = false;
    pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: '추가 자리 이동!' });
  }
  P.ultCharge = (P.ultCharge ?? 0) + 8;

  const masterInvolved = from === P.masterSlot || to === P.masterSlot;
  const allySwapWithMaster =
    masterInvolved && ((from === P.masterSlot && P.board[to] !== null) || (to === P.masterSlot && P.board[from] !== null));

  swapBoardPair(P, from, to);
  pushEv(ev, { kind: 'move', side, from, to });

  if (masterInvolved) P.masterMovedThisTurn = true;
  for (const s of [from, to]) {
    const c = P.board[s];
    if (!c) continue;
    c.movedThisTurn = true;
    const bid = baseId(c.cardId);

    // Fire Arena Land (`f_land_arena`): moved ally gains +1 tempAtk (max 2/turn)
    if (st.land && st.land.owner === side) {
      const lfx = getCard(st.land.cardId).landFx;
      if (lfx?.moveOrFrontTempAtk && (P.arenaBuffProcsThisTurn ?? 0) < 2) {
        P.arenaBuffProcsThisTurn = (P.arenaBuffProcsThisTurn ?? 0) + 1;
        c.tempAtk = (c.tempAtk ?? 0) + lfx.moveOrFrontTempAtk;
      }
    }

    // Cerberus moving into front row gains Double attack this turn
    if (bid === 'f_cerberus' && s < 3 && !c.tempDouble && !hasSkill(c, 'double')) {
      c.tempDouble = true;
      c.atkLeft += 1;
      pushEv(ev, { kind: 'buff', side, slot: s, text: '앞줄 돌입: 연타!' });
    }

    // Surt moving triggers column fire wave (1/turn)
    if (bid === 'f_surt' && !P.surtMoveUsedThisTurn) {
      P.surtMoveUsedThisTurn = true;
      const col = s % 3;
      for (const es of [col, col + 3]) {
        if (es === OP.masterSlot) {
          dealDamage(st, opp, es, 1, ev, { isSpellOrPierce: true, isTrigger: true });
        } else if (OP.board[es]) {
          dealDamage(st, opp, es, 2, ev, { isSpellOrPierce: true, isTrigger: true });
        }
      }
    }

    // Crab horizontal slide: once per battle heal 2 & -1 incoming dmg this turn
    if (bid === 'w_crab' && (from < 3) === (to < 3) && !P.crabSkillUsed) {
      P.crabSkillUsed = true;
      c.crabProtectedThisTurn = true;
      healSlot(st, side, s, 2, ev);
      pushEv(ev, { kind: 'buff', side, slot: s, text: '빙갑 수비' });
    }
  }

  // Royal Swap (`왕의 교대`, Lv.6 Master passive) when Master swaps directly with an ally creature!
  if (allySwapWithMaster && P.equip?.royalSwapUnlocked) {
    const allySlot = P.masterSlot === from ? to : from;
    const ally = P.board[allySlot];
    if (ally) {
      if (P.masterId === 'kain') {
        ally.tempAtk = (ally.tempAtk ?? 0) + 1;
        ally.tempPierce = true;
        pushEv(ev, { kind: 'buff', side, slot: allySlot, text: '왕의 교대: 돌격!' });
      } else if (P.masterId === 'sera') {
        cleanseNegativeStatus(ally);
        healSlot(st, side, allySlot, 1, ev);
        pushEv(ev, { kind: 'buff', side, slot: allySlot, text: '왕의 교대: 정화' });
      } else if (P.masterId === 'nox') {
        const col = P.masterSlot % 3;
        const foe = OP.board[col] ?? OP.board[col + 3];
        const foeSlot = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
        if (foe && foeSlot >= 0) {
          // −2 now and through the rival's next turn (balance stage 4: it was −1 and cleared before the rival could attack)
          foe.tempAtk = (foe.tempAtk ?? 0) - 2;
          foe.atkDownNext = (foe.atkDownNext ?? 0) + 2;
          pushEv(ev, { kind: 'buff', side: opp, slot: foeSlot, text: '왕의 교대: ATK -2' });
        }
      } else if (P.masterId === 'roan') {
        grantShieldToCreature(st, side, allySlot, ev, false);
        ally.tempAtk = (ally.tempAtk ?? 0) + 1;
        pushEv(ev, { kind: 'buff', side, slot: allySlot, text: '왕의 교대: 보호막·ATK +1' });
      } else if (P.masterId === 'erin') {
        ally.atk += 1;
        ally.hp += 1;
        ally.maxHp += 1;
        pushEv(ev, { kind: 'buff', side, slot: allySlot, text: '왕의 교대: +1/+1' });
        for (const col of [P.masterSlot % 3, allySlot % 3]) {
          const foeSlot = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
          if (foeSlot >= 0) {
            applyRoot(st, opp, foeSlot, ev);
            break;
          }
        }
      } else if (P.masterId === 'chloe') {
        P.equipWardLeft = (P.equipWardLeft ?? 0) + 1;
        pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: '왕의 교대: 결계 +1' });
        for (const col of [P.masterSlot % 3, allySlot % 3]) {
          if (OP.masterSlot !== col && OP.masterSlot !== col + 3 && (OP.board[col] || OP.board[col + 3])) {
            swapBoardPair(OP, col, col + 3);
            pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
            if (OP.board[col]) onEnemyDisplaced(st, side, opp, col, ev);
            if (OP.board[col + 3]) onEnemyDisplaced(st, side, opp, col + 3, ev);
            break;
          }
        }
      }
    }
  }

  // Water Trench Land (`w_land_trench`): first move swaps enemy creatures in destination column
  if (st.land && st.land.owner === side && !P.trenchMoveSwappedThisTurn) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.moveSwapEnemyCol) {
      const col = to % 3;
      if (OP.masterSlot !== col && OP.masterSlot !== col + 3 && (OP.board[col] || OP.board[col + 3])) {
        P.trenchMoveSwappedThisTurn = true;
        swapBoardPair(OP, col, col + 3);
        pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
        if (OP.board[col]) onEnemyDisplaced(st, side, opp, col, ev);
        if (OP.board[col + 3]) onEnemyDisplaced(st, side, opp, col + 3, ev);
      }
    }
  }

  resolveDeaths(st, ev);
}

function doMasterSkill(
  st: GameState,
  side: 0 | 1,
  target: { side: 0 | 1; slot: number } | null | undefined,
  ev: GameEvent[] | null
) {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const cost = getEffectiveMasterSkillCost(P);
  if (P.skillUsed || P.mana < cost) return;
  const style = P.masterStyle ?? 'A';

  if (P.masterId === 'nox' && style === 'B' && !canPayMasterHp(P, 2)) return;

  P.skillUsed = true;
  P.mana -= cost;
  P.ultCharge = (P.ultCharge ?? 0) + 18;
  const pwrBonus = P.equip?.skillPowerBonus ?? 0;
  const skillBurn = P.equip?.skillHitBurn ?? 0;
  pushEv(ev, { kind: 'masterSkill', side, masterId: P.masterId, target });

  if (P.masterId === 'kain' && target) {
    if (style === 'B') {
      // [염라 작열인]: 1 (+pwrBonus) fire dmg + 2 Burn stacks; refund 1 Soul if Ignite triggers!
      const victim = OP.board[target.slot];
      if (victim) {
        const d = elemDmg(1 + pwrBonus, 'fire', victim.el);
        dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        let ignited = false;
        if (OP.board[target.slot] && OP.board[target.slot]!.hp > 0) {
          ignited = applyBurn(st, opp, target.slot, 2 + skillBurn, side, ev);
        }
        if (ignited) {
          P.mana = Math.min(RULES.maxMana, P.mana + 1);
          pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: '염폭 환급 +1소울' });
        }
        resolveDeaths(st, ev);
      }
    } else {
      const isHero = target.slot === OP.masterSlot;
      const victim = isHero ? null : OP.board[target.slot];
      const dstEl = isHero ? 'neutral' : (victim?.el ?? 'neutral');
      const base = (P.masterSlot < 3 ? 3 : 2) + pwrBonus;
      const d = elemDmg(base, 'fire', dstEl);
      dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      if (victim && victim.hp > 0 && skillBurn > 0) {
        applyBurn(st, opp, target.slot, skillBurn, side, ev);
      }
      resolveDeaths(st, ev);
      if (victim && OP.board[target.slot] !== victim && st.winner === null) {
        P.masterAtkLeft += 1;
        pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: '한 번 더 공격' });
      }
    }
  } else if (P.masterId === 'sera' && target) {
    if (style === 'B') {
      // [성좌의 심판]: discharge 1 ally shield (+1 judgment dmg & +1 Ward; or +2 Ward if none) -> Light beam to frontmost enemy in target col
      const donor = [0, 1, 2, 3, 4, 5].find(s => P.board[s] && P.board[s]!.shield);
      const baseDmg = donor !== undefined ? 5 + pwrBonus : 4 + pwrBonus;
      if (donor !== undefined) {
        P.board[donor]!.shield = false;
        onAllyShieldLost(st, side, donor, ev, undefined, false);
        P.equipWardLeft = (P.equipWardLeft ?? 0) + 1;
      } else {
        P.equipWardLeft = (P.equipWardLeft ?? 0) + 2;
        pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: '결계 +2' });
      }
      const col = target.slot % 3;
      const hitSlot = isOccupied(OP, col) ? col : isOccupied(OP, col + 3) ? col + 3 : OP.masterSlot;
      const dstEl = hitSlot === OP.masterSlot ? 'neutral' : (OP.board[hitSlot]?.el ?? 'neutral');
      const d = elemDmg(baseDmg, 'light', dstEl);
      dealDamage(st, opp, hitSlot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      resolveDeaths(st, ev);
    } else {
      if (target.slot === P.masterSlot) {
        healSlot(st, side, P.masterSlot, 3 + pwrBonus, ev);
        P.equipWardLeft = (P.equipWardLeft ?? 0) + 2;
        for (const n of neighbors(P.masterSlot)) {
          const c = P.board[n];
          if (c && !c.shield) grantShieldToCreature(st, side, n, ev);
        }
      } else if (P.board[target.slot]) {
        const c = P.board[target.slot]!;
        const boost = 2 + pwrBonus;
        c.hp += boost;
        c.maxHp += boost;
        c.atk += 1;
        grantShieldToCreature(st, side, target.slot, ev, false);
        pushEv(ev, { kind: 'buff', side, slot: target.slot, text: `공격 +1, 체력 +${boost}, 보호막` });
        if (neighbors(P.masterSlot).includes(target.slot)) healSlot(st, side, P.masterSlot, 2, ev);
      }
    }
  } else if (P.masterId === 'nox' && target) {
    if (style === 'B') {
      // [피의 갈취]: pay 2 HP -> deal 1 (+pwrBonus) Dark dmg, steal 1 ATK this turn from enemy creature & next spell costs -1!
      const victim = OP.board[target.slot];
      if (victim && payMasterHp(st, side, 2, ev)) {
        const d = elemDmg(1 + pwrBonus, 'dark', victim.el);
        dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (OP.board[target.slot]) {
          OP.board[target.slot]!.tempAtk = (OP.board[target.slot]!.tempAtk ?? 0) - 1;
          pushEv(ev, { kind: 'buff', side: opp, slot: target.slot, text: 'ATK -1 갈취' });
        }
        P.tempMasterAtk = (P.tempMasterAtk ?? 0) + 1;
        P.nextSpellDiscount = (P.nextSpellDiscount ?? 0) + 1;
        resolveDeaths(st, ev);
      }
    } else if (!isOccupied(P, target.slot)) {
      // Fixed 1/1 Soul Token (no longer balloons into 1-cost 3/3!); skillPowerBonus heals Nox instead of free face burn!
      const tok = createCreature(st, 'tok_soul', side);
      P.board[target.slot] = tok;
      pushEv(ev, { kind: 'summon', side, slot: target.slot, cardId: 'tok_soul', sacrificed: [] });
      if (pwrBonus > 0) {
        healSlot(st, side, P.masterSlot, pwrBonus, ev);
      }
    }
  } else if (P.masterId === 'roan' && target) {
    if (style === 'B') {
      // [공성 일제사격]: 적 하나에게 무속성 2 피해(내 뒷줄에 원거리·포격 아군이 있으면 +1, 대상에 해로운 상태가 있으면 +1 추가 피해)
      const isHero = target.slot === OP.masterSlot;
      const victim = isHero ? null : OP.board[target.slot];
      if (!isHero && !victim) return;
      const hasBackSupport = [3, 4, 5].some(
        s => P.board[s] !== null && (hasSkill(P.board[s]!, 'ranged') || hasSkill(P.board[s]!, 'artillery'))
      );
      const hasDebuff = isHero
        ? Boolean(OP.masterRooted)
        : Boolean(
            victim &&
              (victim.poison > 0 ||
                victim.burn > 0 ||
                victim.frozen ||
                victim.stunned ||
                victim.rooted ||
                (victim.tempAtk ?? 0) < 0)
          );
      const dmg = 2 + pwrBonus + (hasBackSupport ? 1 : 0) + (hasDebuff ? 1 : 0);
      dealDamage(st, opp, target.slot, dmg, ev, { isSpellOrPierce: true });
      if (victim && OP.board[target.slot] && OP.board[target.slot]!.hp > 0 && skillBurn > 0) {
        applyBurn(st, opp, target.slot, skillBurn, side, ev);
      }
      resolveDeaths(st, ev);
    } else {
      // [전술 재정비]: 내 생물이나 로안에게 이번 차례 공격력 +1(앞줄이면 +2)과 1 회복, 자리 이동 재충전
      const boost = (target.slot < 3 ? 2 : 1) + pwrBonus;
      if (target.slot === P.masterSlot) {
        P.tempMasterAtk = (P.tempMasterAtk ?? 0) + boost;
        healSlot(st, side, P.masterSlot, 1 + pwrBonus, ev);
        pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: `공격 +${boost}·이동 충전` });
      } else if (P.board[target.slot]) {
        const c = P.board[target.slot]!;
        c.tempAtk = (c.tempAtk ?? 0) + boost;
        healSlot(st, side, target.slot, 1 + pwrBonus, ev);
        pushEv(ev, { kind: 'buff', side, slot: target.slot, text: `공격 +${boost}·이동 충전` });
      }
      P.moveUsed = false;
    }
  } else if (P.masterId === 'erin' && target) {
    if (style === 'B') {
      // [가시덩굴 포박]: 적 생물 대지 2 피해·맹독 1·1차례 속박(이미 속박·중독이면 내 야수·정령 1체 +1/+1). 적 빈 칸 지정 시 2턴 포자덫 매설
      const victim = OP.board[target.slot];
      if (victim) {
        const alreadyAfflicted = Boolean(victim.rooted) || victim.poison > 0;
        const d = elemDmg(2 + pwrBonus, 'forest', victim.el);
        dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (OP.board[target.slot] && OP.board[target.slot]!.hp > 0) {
          OP.board[target.slot]!.poison += 1;
          applyRoot(st, opp, target.slot, ev);
          if (skillBurn > 0) applyBurn(st, opp, target.slot, skillBurn, side, ev);
        }
        if (alreadyAfflicted) {
          const allySlot = [0, 1, 2, 3, 4, 5].find(
            s => P.board[s] !== null && (P.board[s]!.tribe === 'beast' || P.board[s]!.tribe === 'spirit')
          );
          if (allySlot !== undefined) {
            const u = P.board[allySlot]!;
            u.atk += 1;
            u.hp += 1;
            u.maxHp += 1;
            pushEv(ev, { kind: 'buff', side, slot: allySlot, text: '+1/+1 성장' });
          }
        }
        resolveDeaths(st, ev);
      } else if (target.slot !== OP.masterSlot) {
        if (!OP.briarMines) OP.briarMines = [0, 0, 0, 0, 0, 0];
        OP.briarMines[target.slot] = 2;
        pushEv(ev, { kind: 'buff', side: opp, slot: target.slot, text: '가시포자 매설' });
      }
    } else {
      // [신록의 성장식]: 내 생물 +1/+2(야수·정령이면 추가 +1/+1) 및 맞은편 열 최전방 적 생물 1차례 속박. 에린 지정 시 3 회복·적 앞줄 1체 속박
      if (target.slot === P.masterSlot) {
        healSlot(st, side, P.masterSlot, 3 + pwrBonus, ev);
        const prefCol = P.masterSlot % 3;
        const frontCand =
          (OP.board[prefCol] && !OP.board[prefCol]!.rooted ? prefCol : undefined) ??
          [0, 1, 2].find(s => OP.board[s] && !OP.board[s]!.rooted) ??
          [0, 1, 2].find(s => OP.board[s] !== null);
        if (frontCand !== undefined) applyRoot(st, opp, frontCand, ev);
      } else if (P.board[target.slot]) {
        const c = P.board[target.slot]!;
        const isNature = c.tribe === 'beast' || c.tribe === 'spirit';
        const atkAdd = 1 + (isNature ? 1 : 0);
        const hpAdd = 2 + pwrBonus + (isNature ? 1 : 0);
        c.atk += atkAdd;
        c.hp += hpAdd;
        c.maxHp += hpAdd;
        pushEv(ev, { kind: 'buff', side, slot: target.slot, text: `+${atkAdd}/+${hpAdd}` });
        const col = target.slot % 3;
        const foeSlot = OP.board[col] ? col : OP.board[col + 3] ? col + 3 : -1;
        if (foeSlot >= 0) applyRoot(st, opp, foeSlot, ev);
      }
    }
  } else if (P.masterId === 'chloe' && target) {
    if (style === 'B') {
      // [절대영도 쇄빙창]: 얼어붙은 적에게 쇄빙 냉기 4 피해와 인접 적 1체 빙결. 얼지 않은 적 생물 냉기 2 피해·1차례 빙결(적 주인공 냉기 2 피해)
      if (target.slot === OP.masterSlot) {
        const d = elemDmg(2 + pwrBonus, 'water', 'neutral');
        dealDamage(st, opp, target.slot, d.dmg, ev, { isSpellOrPierce: true });
        resolveDeaths(st, ev);
      } else if (OP.board[target.slot]) {
        const victim = OP.board[target.slot]!;
        const wasFrozen = victim.frozen || victim.stunned;
        if (wasFrozen) {
          const d = elemDmg(4 + pwrBonus, 'water', victim.el);
          dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          const adj =
            neighbors(target.slot).find(ns => OP.board[ns] && OP.board[ns]!.hp > 0 && !OP.board[ns]!.frozen) ??
            neighbors(target.slot).find(ns => OP.board[ns] && OP.board[ns]!.hp > 0);
          if (adj !== undefined) {
            OP.board[adj]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot: adj });
          }
          triggerShatterClearAndResonance(st, side, opp, target.slot, ev);
        } else {
          const d = elemDmg(2 + pwrBonus, 'water', victim.el);
          dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
          if (OP.board[target.slot] && OP.board[target.slot]!.hp > 0) {
            OP.board[target.slot]!.frozen = true;
            pushEv(ev, { kind: 'freeze', side: opp, slot: target.slot });
          }
        }
        if (OP.board[target.slot] && OP.board[target.slot]!.hp > 0 && skillBurn > 0) {
          applyBurn(st, opp, target.slot, skillBurn, side, ev);
        }
        resolveDeaths(st, ev);
      }
    } else {
      // [빙결 역류진]: 적 생물 냉기 2 피해 + 그 세로줄 적 앞줄·뒷줄 강제 교환 + 1차례 빙결(교환 불가 시 +2 피해)
      const victim = OP.board[target.slot];
      if (victim) {
        const col = target.slot % 3;
        const canSwap = OP.masterSlot !== col && OP.masterSlot !== col + 3;
        const baseDmg = (canSwap ? 2 : 4) + pwrBonus;
        const d = elemDmg(baseDmg, 'water', victim.el);
        dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        if (OP.board[target.slot] === victim && victim.hp > 0 && skillBurn > 0) {
          applyBurn(st, opp, target.slot, skillBurn, side, ev);
        }
        resolveDeaths(st, ev);
        if (canSwap && (OP.board[col] || OP.board[col + 3])) {
          swapBoardPair(OP, col, col + 3);
          pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
          if (OP.board[col]) onEnemyDisplaced(st, side, opp, col, ev);
          if (OP.board[col + 3]) onEnemyDisplaced(st, side, opp, col + 3, ev);
        }
        const finalSlot = OP.board.indexOf(victim);
        if (finalSlot >= 0 && victim.hp > 0) {
          victim.frozen = true;
          pushEv(ev, { kind: 'freeze', side: opp, slot: finalSlot });
        }
        resolveDeaths(st, ev);
      }
    }
  }
}

function doMasterUltimate(
  st: GameState,
  side: 0 | 1,
  target: { side: 0 | 1; slot: number } | null | undefined,
  ev: GameEvent[] | null
) {
  const P = st.p[side];
  if (!isUltimateReady(P)) return;
  P.ultUsed = true;
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  pushEv(ev, { kind: 'masterUltimate', side, masterId: P.masterId, target });

  if (P.masterId === 'kain') {
    if (!target) return;
    const col = target.slot % 3;
    for (const s of [col, col + 3]) {
      if (!isOccupied(OP, s)) continue;
      const dstEl = s === OP.masterSlot ? 'neutral' : (OP.board[s]?.el ?? 'neutral');
      const d = elemDmg(4, 'fire', dstEl);
      dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
    }
    resolveDeaths(st, ev);
  } else if (P.masterId === 'sera') {
    healSlot(st, side, P.masterSlot, 6, ev);
    for (let s = 0; s < 6; s++) {
      const c = P.board[s];
      if (!c) continue;
      grantShieldToCreature(st, side, s, ev, false);
      c.hp += 1;
      c.maxHp += 1;
      pushEv(ev, { kind: 'buff', side, slot: s, text: '성역의 빛' });
    }
  } else if (P.masterId === 'nox') {
    let called = 0;
    for (const s of [0, 1, 2, 3, 4, 5]) {
      if (called >= 3) break;
      if (isOccupied(P, s)) continue;
      P.board[s] = createCreature(st, 'tok_soul', side);
      pushEv(ev, { kind: 'summon', side, slot: s, cardId: 'tok_soul', sacrificed: [] });
      called++;
    }
    if (called > 0) {
      dealDamage(st, opp, OP.masterSlot, called, ev, { isSpellOrPierce: true });
      resolveDeaths(st, ev);
    }
  } else if (P.masterId === 'roan') {
    for (let s = 0; s < 6; s++) {
      const c = P.board[s];
      if (!c) continue;
      c.atk += 1;
      c.hp += 1;
      c.maxHp += 1;
      grantShieldToCreature(st, side, s, ev, false);
      pushEv(ev, { kind: 'buff', side, slot: s, text: '총력 기동령 +1/+1·보호막' });
    }
    P.moveUsed = false;
    drawCards(st, side, ev, 2);
  } else if (P.masterId === 'erin') {
    healSlot(st, side, P.masterSlot, 4, ev);
    for (let s = 0; s < 6; s++) {
      const c = P.board[s];
      if (!c) continue;
      c.atk += 1;
      c.hp += 2;
      c.maxHp += 2;
      if (!hasSkill(c, 'pierce')) c.skills.push('pierce');
      pushEv(ev, { kind: 'buff', side, slot: s, text: '세계수의 대개화 +1/+2·관통' });
    }
    for (let s = 0; s < 6; s++) {
      const foe = OP.board[s];
      if (!foe || foe.hp <= 0) continue;
      foe.poison += 1;
      applyRoot(st, opp, s, ev);
    }
  } else if (P.masterId === 'chloe') {
    for (const col of [0, 1, 2]) {
      if (OP.masterSlot !== col && OP.masterSlot !== col + 3 && (OP.board[col] || OP.board[col + 3])) {
        swapBoardPair(OP, col, col + 3);
        pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
        if (OP.board[col]) onEnemyDisplaced(st, side, opp, col, ev);
        if (OP.board[col + 3]) onEnemyDisplaced(st, side, opp, col + 3, ev);
      }
    }
    for (let s = 0; s < 6; s++) {
      const foe = OP.board[s];
      if (!foe || foe.hp <= 0) continue;
      const d = elemDmg(2, 'water', foe.el);
      dealDamage(st, opp, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      if (OP.board[s] && OP.board[s]!.hp > 0) {
        OP.board[s]!.frozen = true;
        pushEv(ev, { kind: 'freeze', side: opp, slot: s });
      }
    }
    resolveDeaths(st, ev);
  }
}

// ---------------- Boss warned blows ----------------
const BOSS_HEAL_CAP = 4;

const BOSS_MOVES: Partial<Record<TerrainId, BossMove[]>> = {
  border: ['charge'],
  forest: ['roots'],
  fire: ['breath'],
  water: ['tide'],
  light: ['judgement'],
  dark: ['harvest'],
  constellation: ['eclipseCleave', 'astralSeal', 'eclipseApocalypse'],
};

export const BOSS_MOVE_TEXT: Record<BossMove, { name: string; warn: string; hit: string }> = {
  charge: { name: '돌격', warn: '다음 차례에 빨간 칸으로 돌진해요 ({d} 피해). 비켜 서세요', hit: '돌격!' },
  roots: { name: '휘감는 뿌리', warn: '다음 차례에 빨간 칸을 뿌리로 묶어요 ({d} 피해, 한 차례 쉬기)', hit: '뿌리가 휘감았어요' },
  breath: { name: '용의 숨결', warn: '다음 차례에 빨간 세로줄에 불을 뿜어요 (앞뒤 모두 {d} 피해, 약점이면 더 아파요)', hit: '용의 숨결!' },
  tide: { name: '해일', warn: '다음 차례에 해일이 앞줄을 덮쳐요 (앞줄 모두 {d} 피해). 뒷줄로 물러나세요', hit: '해일!' },
  judgement: { name: '심판의 빛', warn: '다음 차례에 빨간 칸에 빛이 떨어져요 ({d} 피해). 비켜 서세요', hit: '심판의 빛!' },
  harvest: { name: '영혼 수확', warn: '다음 차례에 빨간 세로줄의 생명을 빨아들여요 ({d} 피해, 그만큼 회복)', hit: '영혼 수확!' },
  eclipseCleave: { name: '칠흑일식 참격', warn: '다음 차례에 빨간 가로줄 전체를 성좌 대검으로 베어요 ({d} 관통 피해). 다른 줄로 피하세요', hit: '칠흑일식 참격!' },
  astralSeal: { name: '성좌의 촛불봉인', warn: '다음 차례에 빨간 칸을 성좌의 촛불사슬로 봉인해요 ({d} 피해와 화상)', hit: '성좌의 촛불봉인!' },
  eclipseApocalypse: { name: '일식신황의 종언', warn: '다음 차례에 빨간 세로줄에 개기일식이 떨어져요 (앞뒤 {d} 피해·생명 흡수)', hit: '일식신황의 종언!' },
};

// Balance stage 3: tide (hits the whole front row) and breath were the two moves that turned bosses into walls (3 → 2)
const BOSS_MOVE_DMG: Record<BossMove, number> = {
  charge: 3,
  roots: 2,
  breath: 2,
  tide: 2,
  judgement: 5,
  harvest: 3,
  // Balance (god king merge): a whole-row cleave hits like tide, so it lands as tide does (3 → 2); the column blast 4 → 3
  eclipseCleave: 2,
  astralSeal: 2,
  eclipseApocalypse: 3,
};
function bossBlow(st: GameState, kind: BossMove): number {
  // An ordinary rival's warned blow is a lesson, never a guardian's full strength
  return st.warnMove ? (kind === 'tide' ? 1 : Math.min(3, BOSS_MOVE_DMG[kind])) : BOSS_MOVE_DMG[kind] + (st.bossPhase2Triggered ? 1 : 0);
}

function slotWorth(P: PlayerState, s: number): number {
  if (s === P.masterSlot) return 7;
  const c = P.board[s];
  return c ? c.atk + c.hp + c.tier * 2 : 0;
}

function pickBossSlots(st: GameState, move: BossMove): number[] {
  const P = st.p[0];
  const best = (options: number[][]) => {
    let pick = options[0];
    let top = -1;
    for (const o of options) {
      const w = o.reduce((a, s) => a + slotWorth(P, s), 0) + nextRand(st) * 0.5;
      if (w > top) { top = w; pick = o; }
    }
    return pick;
  };
  const columns = [[0, 3], [1, 4], [2, 5]];
  switch (move) {
    case 'charge':
      return best(columns.map(([f, b]) => [isOccupied(P, f) || !isOccupied(P, b) ? f : b]));
    case 'roots': {
      const units = [0, 1, 2, 3, 4, 5].filter(s => P.board[s]);
      return units.length ? best(units.map(s => [s])) : [];
    }
    case 'breath':
    case 'harvest':
    case 'eclipseApocalypse':
      return best(columns);
    case 'tide':
      return [0, 1, 2];
    case 'eclipseCleave':
      return best([[0, 1, 2], [3, 4, 5]]);
    case 'astralSeal': {
      const units = [0, 1, 2, 3, 4, 5]
        .filter(s => P.board[s])
        .sort((a, b) => slotWorth(P, b) - slotWorth(P, a));
      const limit = st.bossPhase2Triggered ? 2 : 1;
      return units.length ? units.slice(0, limit) : [P.masterSlot];
    }
    case 'judgement':
      return best([0, 1, 2, 3, 4, 5].filter(s => isOccupied(P, s)).map(s => [s]));
  }
}

function bossTurnStart(st: GameState, ev: GameEvent[] | null) {
  st.bossTurns = (st.bossTurns ?? 0) + 1;
  const intent = st.bossIntent;
  if (!intent || st.winner !== null) return;
  st.bossIntent = null;
  const B = st.p[1];
  const P = st.p[0];
  const t = BOSS_MOVE_TEXT[intent.kind];
  const blow = (kind: BossMove) => intent.dmg ?? bossBlow(st, kind);
  pushEv(ev, { kind: 'bossStrike', name: B.name, text: t.hit, slots: intent.slots.slice(), move: intent.kind });
  let drained = 0;
  for (const s of intent.slots) {
    if (!isOccupied(P, s)) continue;
    const dstEl = s === P.masterSlot ? P.el : (P.board[s]?.el ?? 'neutral');
    switch (intent.kind) {
      case 'charge':
      case 'tide':
        dealDamage(st, 0, s, blow(intent.kind), ev, { isSpellOrPierce: true });
        break;
      case 'eclipseCleave': {
        if (st.bossPhase2Triggered && P.board[s]?.shield) {
          P.board[s]!.shield = false;
          pushEv(ev, { kind: 'shieldBlock', side: 0, slot: s });
        }
        dealDamage(st, 0, s, blow('eclipseCleave'), ev, { isSpellOrPierce: true });
        break;
      }
      case 'breath': {
        const d = elemDmg(blow('breath'), B.el, dstEl);
        dealDamage(st, 0, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        break;
      }
      case 'judgement':
        dealDamage(st, 0, s, blow('judgement'), ev, { isSpellOrPierce: true });
        break;
      case 'roots': {
        dealDamage(st, 0, s, blow('roots'), ev, { isSpellOrPierce: true });
        const c = P.board[s];
        if (c && c.hp > 0) {
          c.frozen = true;
          pushEv(ev, { kind: 'freeze', side: 0, slot: s });
        }
        break;
      }
      case 'astralSeal': {
        dealDamage(st, 0, s, blow('astralSeal'), ev, { isSpellOrPierce: true });
        const c = P.board[s];
        if (c && c.hp > 0) {
          c.burn = Math.max(c.burn ?? 0, 1);
        }
        break;
      }
      case 'harvest':
        drained += dealDamage(st, 0, s, blow('harvest'), ev, { isSpellOrPierce: true }).dealt;
        break;
      case 'eclipseApocalypse':
        drained += dealDamage(st, 0, s, blow('eclipseApocalypse'), ev, { isSpellOrPierce: true }).dealt;
        break;
    }
  }
  if (drained > 0) healSlot(st, 1, B.masterSlot, Math.min(intent.kind === 'eclipseApocalypse' ? 3 : drained, drained), ev);
  resolveDeaths(st, ev);
}

function bossTurnEnd(st: GameState, ev: GameEvent[] | null) {
  if (st.winner !== null) return;
  const moves = st.warnMove ? [st.warnMove] : BOSS_MOVES[st.terrain ?? 'border'];
  if (!moves) return;
  const turns = st.bossTurns ?? 0;
  if (!st.bossPhase2Triggered && turns % 2 === 1) return;
  const kind = moves[Math.floor(turns / (st.bossPhase2Triggered ? 1 : 2)) % moves.length];
  const slots = pickBossSlots(st, kind);
  if (!slots.length) return;
  const dmg = bossBlow(st, kind);
  const warn = BOSS_MOVE_TEXT[kind].warn.replace('{d}', String(dmg));
  st.bossIntent = { kind, slots, text: warn, dmg };
  pushEv(ev, { kind: 'bossIntent', name: st.p[1].name, text: warn, slots: slots.slice() });
}

// ---------------- Public Apply ----------------
export function applyAction(st: GameState, action: Action, wantEvents = true): GameEvent[] {
  const ev: GameEvent[] | null = wantEvents ? [] : null;
  if (st.winner !== null) return ev ?? [];
  const side = st.cur;
  const P = st.p[side];

  switch (action.type) {
    case 'playCreature':
      doPlayCreature(st, side, action.handIdx, action.slot, action.sacrifices ?? [], ev);
      break;
    case 'playSpell':
      doPlaySpell(st, side, action.handIdx, action.target, ev);
      break;
    case 'setTrap': {
      const id = P.hand[action.handIdx];
      const def = getCard(id);
      if (P.traps.length < RULES.maxTraps && P.mana >= def.cost) {
        P.mana -= def.cost;
        P.hand.splice(action.handIdx, 1);
        P.traps.push({ uid: st.uid++, cardId: id });
        pushEv(ev, { kind: 'setTrap', side });
      }
      break;
    }
    case 'playLand': {
      const id = P.hand[action.handIdx];
      const def = getCard(id);
      if (P.mana >= def.cost) {
        P.mana -= def.cost;
        P.hand.splice(action.handIdx, 1);
        P.grave.push(id);
        applyLandChange(st, side, id, ev);
      }
      break;
    }
    case 'attack':
      doAttack(st, side, action.from, action.to, ev);
      break;
    case 'move':
      doMove(st, side, action.from, action.to, ev);
      break;
    case 'redraw': {
      if (!P.redrawUsed && P.deck.length > 0 && action.handIdx >= 0 && action.handIdx < P.hand.length) {
        P.redrawUsed = true;
        if (P.turns === 1 && P.equip?.rainbowExtraRedraw && !P.equipRainbowRedrawUsed) {
          P.equipRainbowRedrawUsed = true;
          P.redrawUsed = false;
        }
        const [oldId] = P.hand.splice(action.handIdx, 1);
        P.deck.push(oldId);
        const drawn = P.deck.shift();
        if (drawn) P.hand.splice(action.handIdx, 0, drawn);
        pushEv(ev, { kind: 'redraw', side, oldCardId: oldId });
      }
      break;
    }
    case 'masterSkill':
      doMasterSkill(st, side, action.target, ev);
      break;
    case 'masterUltimate':
      doMasterUltimate(st, side, action.target, ev);
      break;
    case 'endTurn':
      endTurn(st, ev);
      break;
  }

  return ev ?? [];
}
