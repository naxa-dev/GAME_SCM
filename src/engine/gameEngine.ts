import { elementMultiplier, getCard, MASTERS } from '../data/cards';
import type {
  Action,
  BossMove,
  CreatureInstance,
  ElementType,
  GameEvent,
  GameState,
  MasterDef,
  MasterEquipBonus,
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
  /** From this round the candle burns low: each hero loses health at the start of their turn, more as it goes on */
  overheatTurn: 11,
  secondFirstMana: 1,
};

/** Most of a hero's own marks (Kain's embers, Sera's light, Nox's soul flames) held at once */
export const EMBER_MAX = 3;
/** What each hero's marks are called */
export const MARK_NAME: Record<string, string> = { kain: '불씨', sera: '빛', nox: '혼불' };

/** The player's hero gains one mark, up to the most */
function gainMark(st: GameState, side: 0 | 1, ev: GameEvent[] | null) {
  const P = st.p[side];
  if ((P.embers ?? 0) >= EMBER_MAX) return;
  P.embers = (P.embers ?? 0) + 1;
  pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: `${MARK_NAME[P.masterId]} ${P.embers}` });
}

export function overheatDamage(round: number): number {
  return round < RULES.overheatTurn ? 0 : 1 + Math.floor((round - RULES.overheatTurn) / 2);
}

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
    el: m.el,
    hp,
    maxHp: hp,
    masterAtk,
    masterSlot: 4,
    masterAtkLeft: 0,
    deck: init.deck.slice(),
    hand: [],
    grave: [],
    board: [null, null, null, null, null, null],
    traps: [],
    mana: 0,
    maxMana: 0,
    turns: 0,
    manaBonus: init.manaBonus ?? 0,
    moveUsed: false,
    skillUsed: false,
    redrawUsed: false,
    landShieldUsed: false,
    handSize: RULES.handSize,
    equip: init.equip ? { ...init.equip } : undefined,
    equipWardLeft: init.equip?.masterWard ?? 0,
    equipRegenTicks: 0,
    equipDeathHealUsed: false,
    equipFirstSummonShieldUsed: false,
  };
}

export function getLandHpBonus(st: GameState, side: 0 | 1, el: ElementType): number {
  if (!st.land || st.land.owner !== side) return 0;
  const landFx = getCard(st.land.cardId).landFx;
  return landFx && landFx.element === el && landFx.allyHpBonus ? landFx.allyHpBonus : 0;
}

export function createCreature(st: GameState, cardId: string, ownerSide?: 0 | 1): CreatureInstance {
  const def = getCard(cardId);
  const skills = (def.skills ?? []).slice();
  let maxHp = def.hp ?? 1;
  if (ownerSide !== undefined) {
    maxHp += getLandHpBonus(st, ownerSide, def.el);
  } else if (st.land) {
    const landFx = getCard(st.land.cardId).landFx;
    if (landFx && landFx.element === def.el && landFx.allyHpBonus) {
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
}): { state: GameState; events: GameEvent[] } {
  const first: 0 | 1 = opts.first ?? 0;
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
    bossPhase2Triggered: false,
    terrainWaterUsed: [false, false],
    terrainDarkTicks: 0,
    landDeathTicks: 0,
  };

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

  // ...and a second small creature for the next turn, so the first two turns are a real exchange, not a wait
  for (let i = 0; i < 2; i++) {
    if (opts.players[i].noShuffle) continue;
    const P = st.p[i];
    const limit = 2 + P.manaBonus + (i === st.first ? 0 : st.secondFirstMana);
    const isSmall = (id: string) => {
      const c = getCard(id);
      return c.type === 'creature' && (c.tier ?? 1) === 1 && c.cost <= limit;
    };
    if (P.hand.filter(isSmall).length >= 2) continue;
    const deckIdx = P.deck.findIndex(isSmall);
    if (deckIdx < 0) continue;
    // Give back the costliest card that is not one of the small creatures
    let worstIdx = -1;
    P.hand.forEach((id, idx) => {
      if (isSmall(id)) return;
      if (worstIdx < 0 || getCard(id).cost > getCard(P.hand[worstIdx]).cost) worstIdx = idx;
    });
    if (worstIdx < 0) continue;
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
  return { ...c, skills: c.skills.slice() };
}

function clonePlayer(P: PlayerState): PlayerState {
  return {
    ...P,
    deck: P.deck.slice(),
    hand: P.hand.slice(),
    grave: P.grave.slice(),
    board: P.board.map(cloneCreature),
    traps: P.traps.map(t => ({ ...t })),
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

export function neighbors(slot: number): number[] {
  const row = slot >= 3 ? 1 : 0;
  const col = slot % 3;
  const out: number[] = [];
  if (col > 0) out.push(slot - 1);
  if (col < 2) out.push(slot + 1);
  out.push(row === 0 ? slot + 3 : slot - 3);
  return out;
}

export function isOccupied(P: PlayerState, slot: number): boolean {
  return slot === P.masterSlot || P.board[slot] !== null;
}

export function isProtected(st: GameState, side: 0 | 1, slot: number): boolean {
  if (slot < 3) return false;
  const P = st.p[side];
  const frontSlot = slot - 3;
  return P.board[frontSlot] !== null || P.masterSlot === frontSlot;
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

export function getEffectiveAtk(st: GameState, side: 0 | 1, slot: number): number {
  const P = st.p[side];
  if (slot === P.masterSlot) return Math.max(0, P.masterAtk);
  const c = P.board[slot];
  if (!c) return 0;
  let atk = c.atk;
  for (const n of neighbors(slot)) {
    const ally = P.board[n];
    if (ally && hasSkill(ally, 'rally')) atk += 1;
  }
  // Tribe Synergy ATK bonuses: dragon, knight, beast!
  if (c.tribe && (c.tribe === 'dragon' || c.tribe === 'knight' || c.tribe === 'beast') && hasTribeSynergy(st, side, c.tribe)) {
    atk += 1;
  }
  if (st.land) {
    const fx = getCard(st.land.cardId).landFx;
    if (fx) {
      if (st.land.owner === side && fx.element === c.el && fx.allyAtkBonus) atk += fx.allyAtkBonus;
      if (fx.enemyAtkPenalty && st.land.owner !== side) {
        atk = Math.max(1, atk - fx.enemyAtkPenalty);
      }
    }
  }
  if (st.terrain === 'constellation') {
    atk += 1;
  }
  return Math.max(0, atk);
}

export function elemDmg(base: number, srcEl: ElementType, dstEl: ElementType): { dmg: number; superEff: boolean } {
  const mult = elementMultiplier(srcEl, dstEl);
  return { dmg: Math.ceil(base * mult), superEff: mult > 1 };
}

export function canSlotAttack(st: GameState, side: 0 | 1, slot: number): boolean {
  if (st.winner !== null) return false;
  const P = st.p[side];
  if (slot === P.masterSlot) {
    if (P.masterAtkLeft <= 0 || P.masterAtk <= 0) return false;
    // Master can attack if in front row OR front slot directly ahead is empty
    if (slot >= 3 && P.board[slot - 3] !== null) return false;
    return true;
  }
  const c = P.board[slot];
  if (!c || c.atkLeft <= 0 || c.stunned || c.sick) return false;
  if (slot >= 3 && !hasSkill(c, 'ranged') && !hasSkill(c, 'flying')) return false;
  return getEffectiveAtk(st, side, slot) > 0;
}

export function getAttackTargets(st: GameState, side: 0 | 1, fromSlot: number): number[] {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const isMaster = fromSlot === P.masterSlot;
  const attacker = isMaster ? null : P.board[fromSlot];
  if (!isMaster && !attacker) return [];

  const reach = attacker ? (hasSkill(attacker, 'ranged') || hasSkill(attacker, 'flying')) : false;
  const candidates: number[] = [];
  for (let s = 0; s < 6; s++) {
    if (!isOccupied(OP, s)) continue;
    if (!reach && isProtected(st, opp, s)) continue;
    candidates.push(s);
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
  const atk = getEffectiveAtk(st, side, from);
  const ranged = A !== null && hasSkill(A, 'ranged');

  if (to === OP.masterSlot) {
    let dmg = atk;
    const notes: string[] = [];
    if ((OP.equip?.armorDamageReduct ?? 0) > 0 && dmg > 1) {
      dmg = Math.max(1, dmg - OP.equip!.armorDamageReduct);
      notes.push(`갑옷 -${OP.equip!.armorDamageReduct}`);
    }
    const ward = OP.equipWardLeft ?? 0;
    if (ward > 0) notes.push(`결계 ${ward}`);
    const absorbedAll = ward > 0 && dmg <= ward;
    if (ward > 0) dmg = Math.max(0, dmg - ward);

    let counter = !ranged && (OP.equip?.thornsReflect ?? 0) > 0 ? OP.equip!.thornsReflect : 0;
    if (counter > 0) {
      if (A && from >= 3 && P.board[from - 3] && hasSkill(P.board[from - 3]!, 'chivalry')) {
        counter = Math.max(0, counter - 1);
      }
      if (A && A.shield) counter = 0;
      else if (isMasterAtk && (P.equipWardLeft ?? 0) > 0) counter = Math.max(0, counter - P.equipWardLeft!);
    }
    if (isMasterAtk && OP.masterAtk > 0) {
      counter += Math.max(0, OP.masterAtk - Math.max(0, (P.equipWardLeft ?? 0) - (OP.equip?.thornsReflect ?? 0)));
      notes.push('주인공 반격');
    }
    return { dmg, counter, superEff: false, shield: absorbedAll, why: notes.join(', ') || undefined };
  }

  const D = OP.board[to];
  if (!D) return { dmg: 0, counter: 0, superEff: false, shield: false };

  const res = elemDmg(atk, aEl, D.el);
  let dmg = res.dmg;
  const why: string[] = [];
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
  } else {
    dmg = 0;
    why.push('보호막');
  }

  let attackerShielded = A !== null && A.shield;
  let masterWard = isMasterAtk ? (P.equipWardLeft ?? 0) : 0;
  let counter = 0;
  if (!ranged) {
    const dAtk = getEffectiveAtk(st, opp, to);
    if (dAtk > 0) {
      const cRes = elemDmg(dAtk, D.el, aEl);
      let cDmg = cRes.dmg;
      if (isMasterAtk && (P.equip?.armorDamageReduct ?? 0) > 0 && cDmg > 1) {
        cDmg = Math.max(1, cDmg - P.equip!.armorDamageReduct);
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
  if (hasSkill(D, 'thorns')) {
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

/** Extra souls to call a big creature with no sacrifice: +2 for tier 2, +4 for tier 3 */
export function soulSummonExtra(tier: number): number {
  return Math.max(0, (tier - 1) * 2);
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
  // Without anyone to give, a big creature can still be called onto an empty tile for extra souls
  const forced: { slot: number; sacrifices: number[] }[] = [];
  if (P.mana >= def.cost + soulSummonExtra(tier)) {
    for (let s = 0; s < 6; s++) if (!isOccupied(P, s)) forced.push({ slot: s, sacrifices: [] });
  }

  if (tier === 2) {
    return [...allySlots.map(s => ({ slot: s, sacrifices: [s] })), ...forced];
  }

  // tier === 3: either 1 sacrifice of tier>=2, OR 2 distinct sacrifices
  const out: { slot: number; sacrifices: number[] }[] = [];
  for (const s of allySlots) {
    const c = P.board[s]!;
    if (c.tier >= 2) {
      out.push({ slot: s, sacrifices: [s] });
    }
  }
  for (let i = 0; i < allySlots.length; i++) {
    for (let j = i + 1; j < allySlots.length; j++) {
      const a = allySlots[i];
      const b = allySlots[j];
      // Land on b or a (for legal actions include landing on b, and allow landing on a if different row)
      out.push({ slot: b, sacrifices: [a, b] });
      if ((a < 3) !== (b < 3)) {
        out.push({ slot: a, sacrifices: [b, a] });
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
  return Math.max(1, m.skillCost - (P.equip?.skillCostDiscount ?? 0));
}

export function getMasterSkillTargets(st: GameState, side: 0 | 1): ({ side: 0 | 1; slot: number } | null)[] {
  const P = st.p[side];
  const cost = getEffectiveMasterSkillCost(P);
  if (P.skillUsed || P.mana < cost || st.winner !== null) return [];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];

  if (P.masterId === 'kain') {
    const out: { side: 0 | 1; slot: number }[] = [];
    for (let s = 0; s < 6; s++) if (isOccupied(OP, s)) out.push({ side: opp, slot: s });
    return out;
  }
  if (P.masterId === 'sera') {
    const out: { side: 0 | 1; slot: number }[] = [];
    for (let s = 0; s < 6; s++) if (isOccupied(P, s)) out.push({ side, slot: s });
    return out;
  }
  // nox: summon 1/1 token on empty slot
  const out: { side: 0 | 1; slot: number }[] = [];
  for (let s = 0; s < 6; s++) if (!isOccupied(P, s)) out.push({ side, slot: s });
  return out;
}

/** Charge the once-a-battle move needs: half the hero's full health */
export function ultimateNeed(P: PlayerState): number {
  return Math.max(1, Math.ceil(P.maxHp / 2));
}

/** 0..1 progress toward the once-a-battle move */
export function ultimateProgress(P: PlayerState): number {
  if (P.ultUsed) return 0;
  if (P.hp * 2 <= P.maxHp) return 1;
  return Math.min(1, (P.ultCharge ?? 0) / ultimateNeed(P));
}

/** The once-a-battle move opens once the gauge is full: hits taken, hits dealt to the rival hero,
 *  or dropping to half health. Healing never takes it away again. */
export function isUltimateReady(P: PlayerState): boolean {
  return !P.ultUsed && P.hp > 0 && ultimateProgress(P) >= 1;
}

export function getUltimateTargets(st: GameState, side: 0 | 1): ({ side: 0 | 1; slot: number } | null)[] {
  const P = st.p[side];
  // Bosses grow angry at half health instead (phase 2), so they have no once-a-battle move of their own
  if (st.winner !== null || !isUltimateReady(P) || (side === 1 && st.isBossStage)) return [];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  if (P.masterId === 'kain') {
    // One target per column: the strike hits front and back of it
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
    if (ca && ca.stunned) continue;
    for (let b = a + 1; b < 6; b++) {
      const cb = P.board[b];
      if (cb && cb.stunned) continue;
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

  // Cards in hand (deduplicate by cardId)
  const seenCard = new Set<string>();
  P.hand.forEach((id, handIdx) => {
    if (seenCard.has(id)) return;
    const def = getCard(id);
    if (def.cost > P.mana) return;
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
      // Avoid redundant same-land play by same owner
      if (!st.land || st.land.cardId !== id || st.land.owner !== side) {
        actions.push({ type: 'playLand', handIdx });
      }
    }
  });

  // Attacks (creatures + master)
  for (let s = 0; s < 6; s++) {
    if (!canSlotAttack(st, side, s)) continue;
    for (const to of getAttackTargets(st, side, s)) {
      actions.push({ type: 'attack', from: s, to });
    }
  }

  // Master Skill
  for (const target of getMasterSkillTargets(st, side)) {
    actions.push({ type: 'masterSkill', target });
  }

  for (const target of getUltimateTargets(st, side)) {
    actions.push({ type: 'masterUltimate', target });
  }

  // Position Swaps
  if (includeMoves) {
    for (const m of getValidMoves(st, side)) {
      actions.push({ type: 'move', from: m.from, to: m.to });
    }
  }

  actions.push({ type: 'endTurn' });
  return actions;
}

// ---------------- Internal Resolution ----------------
function pushEv(ev: GameEvent[] | null, e: GameEvent) {
  if (ev) ev.push(e);
}

function dealDamage(
  st: GameState,
  side: 0 | 1,
  slot: number,
  amount: number,
  ev: GameEvent[] | null,
  opts?: { ignoreShield?: boolean; superEff?: boolean; isSpellOrPierce?: boolean; isCombat?: boolean }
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
    if (opts?.isCombat && (P.equip?.armorDamageReduct ?? 0) > 0 && amount > 1) {
      amount = Math.max(1, amount - P.equip!.armorDamageReduct);
    }
    if (!opts?.ignoreShield && (P.equipWardLeft ?? 0) > 0) {
      const absorbed = Math.min(amount, P.equipWardLeft!);
      P.equipWardLeft! -= absorbed;
      amount -= absorbed;
      if (amount <= 0) {
        pushEv(ev, { kind: 'shieldBlock', side, slot });
        return { dealt: 0, over: 0 };
      }
    }
    // Hold on: once a battle the player's hero survives a blow that would fell them from above 10 health
    if (side === 0 && !P.heldOn && P.hp > 10 && P.hp - amount <= 0) {
      P.heldOn = true;
      amount = P.hp - 1;
      pushEv(ev, { kind: 'buff', side, slot, text: '버텨냈어요! 체력 1' });
    }
    P.hp -= amount;
    P.ultCharge = (P.ultCharge ?? 0) + amount;
    // The player's hero also charges by landing hits on the rival hero
    if (side === 1) st.p[0].ultCharge = (st.p[0].ultCharge ?? 0) + amount / 2;
    pushEv(ev, { kind: 'dmg', side, slot, amount, superEff: opts?.superEff, targetName: P.name });
    if (side === 1 && st.isBossStage && !st.bossPhase2Triggered && P.hp > 0 && P.hp * 2 <= P.maxHp) {
      triggerBossPhase2(st, ev);
    }
    return { dealt: amount, over: 0 };
  }

  const c = P.board[slot];
  if (!c) return { dealt: 0, over: 0 };

  if (c.shield && !opts?.ignoreShield) {
    c.shield = false;
    pushEv(ev, { kind: 'shieldBlock', side, slot });
    // Sera's light (the player's Sera only): every shield that breaks on her side gathers a light
    if (side === 0 && P.masterId === 'sera') gainMark(st, side, ev);
    return { dealt: 0, over: 0 };
  }

  if (opts?.isCombat && slot < 3 && hasSkill(c, 'chivalry')) {
    amount = Math.max(0, amount - 1);
    if (amount === 0) return { dealt: 0, over: 0 };
  }
  // Knight Tribe Synergy: front-row Knights take -1 combat damage!
  if (opts?.isCombat && slot < 3 && c.tribe === 'knight' && hasTribeSynergy(st, side, 'knight')) {
    amount = Math.max(0, amount - 1);
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'knight', text: '기사단 결속: 앞줄이 피해를 1 덜 받아요' });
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
  // Angry bosses warn every turn now; the anger itself stays small (the first boss only rallies its men)
  if ((st.terrain ?? 'border') !== 'border') B.masterAtk += 1;

  const guardsByTerrain: Record<TerrainId, [string, string]> = {
    border: ['n_merc', 'n_merc'],
    forest: ['g_shroom', 'g_archer'],
    fire: ['f_wolf', 'f_knight'],
    water: ['w_crab', 'w_siren'],
    light: ['l_cleric', 'l_griffin'],
    dark: ['d_skeleton', 'd_assassin'],
    constellation: ['l_valkyrie', 'd_reaper'],
  };
  const guardIds = guardsByTerrain[st.terrain ?? 'border'];

  // Each land's guardian gets angry in its own way
  const terrain = st.terrain ?? 'border';
  const Pl = st.p[0];
  const anger: Record<TerrainId, string> = {
    border: '부하 모두 공격력 +1',
    forest: '부하 모두 보호막',
    fire: '내 생물 모두 화상',
    water: '내 앞줄 생물이 얼어붙어요',
    light: '보스가 빛의 결계 6을 둘러요',
    dark: '내 주인공의 생명 2를 빨아들여요',
    constellation: '별빛 결계 4, 부하 모두 공격력·체력 +1',
  };
  for (let s = 0; s < 6; s++) {
    const c = B.board[s];
    if (c && (terrain === 'border' || terrain === 'constellation')) c.atk += 1;
    if (c && terrain === 'constellation') { c.hp += 1; c.maxHp += 1; }
    if (c && terrain === 'forest') c.shield = true;
    const m = Pl.board[s];
    if (m && terrain === 'fire') m.burn = Math.max(m.burn ?? 0, 2);
    if (m && terrain === 'water' && s < 3) { m.frozen = true; pushEv(ev, { kind: 'freeze', side: 0, slot: s }); }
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

  let spawned = 0;
  // Guards stand beside the boss, not in front of it, so the boss stays in sight
  for (const s of [3, 5, 0, 2, 1]) {
    if (spawned >= 1) break;
    if (s === B.masterSlot || B.board[s] !== null) continue;
    const gid = guardIds[spawned];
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
    // A boss can only drink so much back in one turn, so a lead is never washed away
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

function resolveDeaths(st: GameState, ev: GameEvent[] | null) {
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 8) {
    changed = false;
    for (let s = 0; s < 2; s++) {
      const side = s as 0 | 1;
      const P = st.p[side];
      const opp: 0 | 1 = side === 0 ? 1 : 0;
      for (let slot = 0; slot < 6; slot++) {
        const c = P.board[slot];
        if (!c || c.hp > 0) continue;

        // 1. Check innate Revive skill
        if (hasSkill(c, 'revive') && !c.revivedUsed) {
          c.revivedUsed = true;
          c.hp = Math.min(c.maxHp, 2);
          c.poison = 0;
          c.burn = 0;
          pushEv(ev, { kind: 'revive', side, slot, cardId: c.cardId });
          if (side === 0 && P.masterId === 'nox') gainMark(st, side, ev);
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
            continue;
          }
          // Otherwise creature dies, then vengeance nova triggers
          P.board[slot] = null;
          if (!getCard(c.cardId).tokenOnly && !c.ephemeral) P.grave.push(c.cardId);
          pushEv(ev, { kind: 'death', side, slot, cardId: c.cardId, ephemeral: Boolean(c.ephemeral) });
          changed = true;

          if (fx.kind === 'vengeanceNova') {
            const val = fx.value ?? 2;
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 모든 적에게 ${val} 피해` });
            const OP = st.p[opp];
            for (let os = 0; os < 6; os++) {
              if (isOccupied(OP, os)) {
                dealDamage(st, opp, os, val, ev, { isSpellOrPierce: true });
              }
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
          dealDamage(st, side, P.masterSlot, 1, ev, { isSpellOrPierce: true });
        }

        // 2.55 Kain's embers (the player's Kain only): a rival creature falling on his turn feeds the flame
        const K = st.p[opp];
        if (opp === 0 && st.cur === opp && K.masterId === 'kain') {
          K.emberKill = true;
          gainMark(st, opp, ev);
        }
        // Nox's soul flames (the player's Nox only): each of his own creatures that falls leaves one behind
        if (side === 0 && P.masterId === 'nox') gainMark(st, side, ev);

        // 2.6 Master Equipment: First Ally Death Soul Heal
        if ((P.equip?.firstAllyDeathHeal ?? 0) > 0 && !P.equipDeathHealUsed) {
          P.equipDeathHealUsed = true;
          healSlot(st, side, P.masterSlot, P.equip!.firstAllyDeathHeal, ev);
        }

        // 2.7 Dark Terrain (영혼 공명): active Master heals +1 HP on creature death (up to 2/turn)
        if (st.terrain === 'dark' && (st.terrainDarkTicks ?? 0) < 2) {
          st.terrainDarkTicks = (st.terrainDarkTicks ?? 0) + 1;
          const curM = st.p[st.cur];
          healSlot(st, st.cur, curM.masterSlot, 1, ev);
        }

        // 3. Undead Tribe Synergy: on ally death while 2+ undead existed/remain
        if (c.tribe === 'undead' && st.p[side].board.some(u => u?.tribe === 'undead')) {
          healSlot(st, side, P.masterSlot, 1, ev);
          dealDamage(st, opp, st.p[opp].masterSlot, 1, ev, { isSpellOrPierce: true });
          pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'undead', text: '언데드 결속: 영혼 흡수' });
        }

        // 4. Dark Land: Graveyard mana & burn trigger when owner's ally dies (capped at 2/turn)
        if (st.land) {
          const lfx = getCard(st.land.cardId).landFx;
          const owner = st.land.owner;
          if (lfx?.onDeathManaAndBurn && side === owner && (st.landDeathTicks ?? 0) < 2) {
            st.landDeathTicks = (st.landDeathTicks ?? 0) + 1;
            const ownerOpp: 0 | 1 = owner === 0 ? 1 : 0;
            st.p[owner].mana = Math.min(RULES.maxMana, st.p[owner].mana + 1);
            dealDamage(st, ownerOpp, st.p[ownerOpp].masterSlot, 1, ev, { isSpellOrPierce: true });
          }
        }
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
    // An empty deck simply stops drawing; the burning candle is the one clock that ends long fights
    if (P.deck.length === 0) break;
    P.hand.push(P.deck.shift()!);
    drawn++;
  }
  if (drawn > 0) pushEv(ev, { kind: 'draw', side, count: drawn });
}

function startTurn(st: GameState, ev: GameEvent[] | null) {
  const side = st.cur;
  const P = st.p[side];
  st.turnNo++;
  P.turns++;
  P.maxMana = Math.min(RULES.maxMana, P.turns + P.manaBonus);
  P.mana = P.maxMana;
  if (side !== st.first && P.turns === 1) {
    P.mana = Math.min(RULES.maxMana, P.mana + st.secondFirstMana);
  }
  if (P.turns === 1 && (P.equip?.firstTurnMana ?? 0) > 0) {
    P.mana = Math.min(RULES.maxMana, P.mana + P.equip!.firstTurnMana);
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
  st.terrainDarkTicks = 0;
  st.landDeathTicks = 0;
  st.bossHealLeft = BOSS_HEAL_CAP;
  P.moveUsed = false;
  P.skillUsed = false;
  P.redrawUsed = false;
  P.landShieldUsed = false;
  P.masterAtkLeft = 1;

  pushEv(ev, { kind: 'turnStart', side, turnNo: st.turnNo });

  // The candle burns low: from the overheat round each hero loses 1, 1, 2, 2, 3... so a stalled board always ends
  if (getRoundNo(st.turnNo) >= RULES.overheatTurn) {
    const burn = overheatDamage(getRoundNo(st.turnNo));
    dealDamage(st, side, P.masterSlot, burn, ev, { ignoreShield: true });
    pushEv(ev, { kind: 'collapse', side, amount: burn });
    resolveDeaths(st, ev);
    if (st.winner !== null) return;
  }

  // Master Equipment Start-of-Turn Regen (up to 4 ticks)
  if ((P.equip?.turnRegen ?? 0) > 0 && (P.equipRegenTicks ?? 0) < 4 && P.hp > 0) {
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
  }

  // Forest Terrain (신록의 숨결): heal front-row allies +1 HP at start of turn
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

  // Spirit Tribe Synergy: heal all Spirits & own Master +1 HP at start of turn
  if (hasTribeSynergy(st, side, 'spirit')) {
    for (let s = 0; s < 6; s++) {
      const c = P.board[s];
      if (c && c.tribe === 'spirit') healSlot(st, side, s, 1, ev);
    }
    healSlot(st, side, P.masterSlot, 1, ev);
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'spirit', text: '정령 결속: 체력 +1' });
  }

  // Creature upkeep
  for (let s = 0; s < 6; s++) {
    const c = P.board[s];
    if (!c) continue;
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
    c.sick = false;
    c.atkLeft = hasSkill(c, 'double') ? 2 : 1;
    c.stunned = c.frozen;
    c.frozen = false;
  }

  resolveDeaths(st, ev);
  if (st.winner !== null) return;
  // The opening hand covers the first turn; after that two cards a turn, so keeping cards is a real choice
  if (P.turns > 1) drawCards(st, side, ev, RULES.drawPerTurn);

  if (side === 1 && (st.isBossStage || st.rivalBlow)) bossTurnStart(st, ev);
}

function endTurn(st: GameState, ev: GameEvent[] | null) {
  const side = st.cur;
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const P = st.p[side];

  // Embers only last while the felling goes on: a turn without one lets one die out
  if (P.masterId === 'kain') {
    if (!P.emberKill && (P.embers ?? 0) > 0) P.embers! -= 1;
    P.emberKill = false;
  }

  // Fire Terrain (용암 열기): at end of turn, non-fire front-row creatures take 1 volcanic heat damage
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

  // Land end-of-turn effect (Volcano)
  if (st.land && st.land.owner === side) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.endTurnEnemyFrontDmg) {
      const OP = st.p[opp];
      for (const s of [0, 1, 2]) {
        if (OP.board[s] && OP.board[s]!.el !== 'fire') {
          dealDamage(st, opp, s, lfx.endTurnEnemyFrontDmg, ev, { isSpellOrPierce: true });
        }
      }
      resolveDeaths(st, ev);
    }
  }

  if (st.winner !== null) return;

  for (let s = 0; s < 6; s++) {
    if (P.board[s]) P.board[s]!.stunned = false;
  }

  if (side === 1 && (st.isBossStage || st.rivalBlow)) bossTurnEnd(st, ev);

  st.cur = opp;
  startTurn(st, ev);
}

function applyLandChange(st: GameState, side: 0 | 1, cardId: string, ev: GameEvent[] | null) {
  // Remove old land HP bonuses strictly from old owner's board
  if (st.land) {
    const oldFx = getCard(st.land.cardId).landFx;
    const oldOwner = st.land.owner;
    if (oldFx?.allyHpBonus) {
      for (let s = 0; s < 6; s++) {
        const c = st.p[oldOwner].board[s];
        if (c && c.el === oldFx.element) {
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
      if (c && c.el === newFx.element) {
        c.maxHp += newFx.allyHpBonus;
        c.hp += newFx.allyHpBonus;
      }
    }
  }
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
  const cardId = P.hand[handIdx];
  const def = getCard(cardId);
  P.mana -= def.cost;
  if ((def.tier ?? 1) >= 2 && sacrifices.length === 0) P.mana = Math.max(0, P.mana - soulSummonExtra(def.tier ?? 1));
  P.hand.splice(handIdx, 1);

  // Process sacrifices
  let souls = 0;
  for (const sacSlot of sacrifices) {
    const sac = P.board[sacSlot];
    if (sac?.cardId === 'tok_soul') souls++;
    if (sac) {
      P.board[sacSlot] = null;
      if (!getCard(sac.cardId).tokenOnly && !sac.ephemeral) P.grave.push(sac.cardId);
    }
  }

  const cr = createCreature(st, cardId, side);
  if (hasSkill(cr, 'swift')) cr.sick = false;
  cr.atkLeft = hasSkill(cr, 'double') ? 2 : 1;
  // Nox's souls live on inside what they were given for
  if (souls > 0) {
    cr.atk += souls;
    cr.hp += souls;
    cr.maxHp += souls;
  }

  // Forest land on-summon shield (skip if creature already has shield)
  if (!cr.shield && st.land && st.land.owner === side && !P.landShieldUsed) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.onSummonShield) {
      cr.shield = true;
      P.landShieldUsed = true;
    }
  }

  // Master Equipment: First summoned ally receives Holy Shield
  if (!cr.shield && P.equip?.firstSummonShield && !P.equipFirstSummonShieldUsed) {
    cr.shield = true;
    P.equipFirstSummonShieldUsed = true;
  }

  // Water Terrain (혹한의 빙원): first summoned creature without shield gains Ice Shield
  if (!cr.shield && st.terrain === 'water') {
    if (!st.terrainWaterUsed) st.terrainWaterUsed = [false, false];
    if (!st.terrainWaterUsed[side]) {
      st.terrainWaterUsed[side] = true;
      cr.shield = true;
      pushEv(ev, { kind: 'terrainFx', terrain: 'water', text: '얼음 땅: 처음 부른 생물에게 보호막' });
    }
  }

  P.board[slot] = cr;
  pushEv(ev, { kind: 'summon', side, slot, cardId, sacrificed: sacrifices.slice() });
  if (souls > 0) pushEv(ev, { kind: 'buff', side, slot, text: `영혼 +${souls}` });

  // Tribe on-summon synergies!
  if (cr.tribe === 'beast' && hasTribeSynergy(st, side, 'beast')) {
    cr.sick = false;
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'beast', text: '야수 결속: 바로 공격' });
  }
  if (cr.tribe === 'dragon' && hasTribeSynergy(st, side, 'dragon')) {
    dealDamage(st, opp, st.p[opp].masterSlot, 2, ev, { isSpellOrPierce: true });
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'dragon', text: '용족 결속: 2 피해' });
    resolveDeaths(st, ev);
    if (st.winner !== null) return;
  }

  // Enemy onEnemySummon traps
  const trap = popMatchingTrap(st, opp, 'onEnemySummon');
  if (trap) {
    const tDef = getCard(trap.cardId);
    const tfx = tDef.trapFx!;
    if (tfx.kind === 'damageSummoned') {
      const val = tfx.value ?? 3;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해` });
      dealDamage(st, side, slot, val, ev, { isSpellOrPierce: true });
    } else if (tfx.kind === 'weakenSummoned') {
      const val = tfx.value ?? 2;
      cr.atk = Math.max(1, cr.atk - val);
      cr.frozen = true;
      cr.stunned = true;
      cr.sick = true;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 공격력 -${val}, 얼었어요` });
      pushEv(ev, { kind: 'freeze', side, slot });
    }
    resolveDeaths(st, ev);
    if (st.winner !== null) return;
  }

  // On-Summon effect (if creature survived traps)
  if (P.board[slot] === cr && cr.hp > 0 && def.onSummon) {
    const fx = def.onSummon;
    const OP = st.p[opp];

    const grantShieldToAllies = (count: number) => {
      const unshielded = [0, 1, 2, 3, 4, 5].filter(s => s !== slot && P.board[s] !== null && !P.board[s]!.shield);
      for (const s of unshielded.slice(0, count)) {
        P.board[s]!.shield = true;
        pushEv(ev, { kind: 'buff', side, slot: s, text: '보호막' });
      }
    };

    const summonSkeletons = (count: number, preferGrave = false) => {
      for (let i = 0; i < count; i++) {
        const empty = [0, 1, 2, 3, 4, 5].find(s => !isOccupied(P, s));
        if (empty === undefined) break;
        const graveIdx = preferGrave
          ? P.grave.findIndex(gid => gid === 'd_skeleton' || gid.startsWith('d_skeleton~'))
          : -1;
        if (graveIdx >= 0) {
          const skId = P.grave.splice(graveIdx, 1)[0];
          const sk = createCreature(st, skId, side);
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
          if (ally && s !== slot) {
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
        const col = slot % 3;
        if (isOccupied(OP, col) || isOccupied(OP, col + 3)) {
          swapBoardPair(OP, col, col + 3);
          pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
        }
        if (fx.value > 0) drawCards(st, side, ev, fx.value);
        break;
      }
      case 'swapEnemyRows': {
        for (const col of [0, 1, 2]) {
          if (isOccupied(OP, col) || isOccupied(OP, col + 3)) {
            swapBoardPair(OP, col, col + 3);
            pushEv(ev, { kind: 'move', side: opp, from: col, to: col + 3 });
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
        healSlot(st, side, P.masterSlot, fx.value, ev);
        pushEv(ev, { kind: 'buff', side, slot, text: '한 번 더 옮기기' });
        break;
    }

    // Secondary signature arrival rider effects
    if (fx.burnEnemyFront) {
      for (const s of [0, 1, 2]) {
        if (OP.board[s]) {
          OP.board[s]!.burn = Math.max(OP.board[s]!.burn, 2);
          pushEv(ev, { kind: 'buff', side: opp, slot: s, text: '불탔어요' });
        }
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
  P.mana -= def.cost;
  P.hand.splice(handIdx, 1);
  P.grave.push(cardId);

  // Check enemy counterSpell trap!
  const counterTrap = popMatchingTrap(st, opp, 'onEnemySpell');
  if (counterTrap) {
    const tDef = getCard(counterTrap.cardId);
    const val = tDef.trapFx?.value ?? 2;
    pushEv(ev, { kind: 'castSpell', side, cardId, target, countered: true });
    pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: counterTrap.cardId, text: `${tDef.name} 발동! 마법을 막았어요` });
    dealDamage(st, side, P.masterSlot, val, ev, { isSpellOrPierce: true });
    resolveDeaths(st, ev);
    return;
  }

  pushEv(ev, { kind: 'castSpell', side, cardId, target });
  const fx = def.spellFx!;

  switch (fx.kind) {
    case 'dmg': {
      const slot = target!.slot;
      const dstEl = slot === OP.masterSlot ? 'neutral' : (OP.board[slot]?.el ?? 'neutral');
      const d = elemDmg(fx.value ?? 2, def.el, dstEl);
      dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      break;
    }
    case 'stealLife': {
      const slot = target!.slot;
      const dstEl = slot === OP.masterSlot ? 'neutral' : (OP.board[slot]?.el ?? 'neutral');
      const d = elemDmg(fx.value ?? 3, def.el, dstEl);
      dealDamage(st, opp, slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
      healSlot(st, side, P.masterSlot, 2, ev);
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
        }
      }
      break;
    case 'destroy': {
      const slot = target!.slot;
      const D = OP.board[slot];
      if (D) {
        D.hp = 0;
        pushEv(ev, { kind: 'dmg', side: opp, slot, amount: 99 });
      }
      break;
    }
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
          if (fx.skill === 'shield') T.shield = true;
        }
        pushEv(ev, { kind: 'buff', side, slot: target!.slot, text: `+${fx.atk ?? 0}/+${fx.hp ?? 0}` });
      }
      break;
    }
    case 'draw':
      drawCards(st, side, ev, fx.value ?? 2);
      if (st.winner !== null) return;
      break;
    case 'reviveFromGrave': {
      const empty = [0, 1, 2, 3, 4, 5].find(s => !isOccupied(P, s));
      if (empty !== undefined) {
        let bestIdx = -1;
        let bestScore = -1;
        P.grave.forEach((gid, idx) => {
          const gc = getCard(gid);
          if (gc.type === 'creature') {
            const sc = (gc.tier ?? 1) * 10 + (gc.atk ?? 0) + (gc.hp ?? 0);
            if (sc > bestScore) {
              bestScore = sc;
              bestIdx = idx;
            }
          }
        });
        if (bestIdx >= 0) {
          const revId = P.grave.splice(bestIdx, 1)[0];
          const cr = createCreature(st, revId, side);
          if (hasSkill(cr, 'swift')) cr.sick = false;
          cr.atkLeft = hasSkill(cr, 'double') ? 2 : 1;
          P.board[empty] = cr;
          pushEv(ev, { kind: 'revive', side, slot: empty, cardId: revId });
        }
      }
      break;
    }
  }

  // Arcane Tribe Synergy: when casting a spell with 2+ Arcane allies, zap random enemy for 2!
  if (hasTribeSynergy(st, side, 'arcane')) {
    const enemyUnits = [0, 1, 2, 3, 4, 5].filter(s => OP.board[s] !== null);
    const zapSlot = enemyUnits.length > 0 ? enemyUnits[Math.floor(nextRand(st) * enemyUnits.length)] : OP.masterSlot;
    dealDamage(st, opp, zapSlot, 2, ev, { isSpellOrPierce: true });
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'arcane', text: '마도 결속: 2 피해' });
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

  const ranged = A !== null && hasSkill(A, 'ranged');
  pushEv(ev, { kind: 'attack', side, from, to, isMaster, ranged });
  if (isMaster) P.masterAtkLeft--;
  else A!.atkLeft--;

  // Check enemy onEnemyAttack traps BEFORE combat!
  const trap = popMatchingTrap(st, opp, 'onEnemyAttack');
  if (trap) {
    const tDef = getCard(trap.cardId);
    const tfx = tDef.trapFx!;
    if (tfx.kind === 'reflectAttack') {
      const atkVal = getEffectiveAtk(st, side, from);
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${atkVal} 피해를 되돌려줬어요` });
      dealDamage(st, side, from, atkVal, ev, { isSpellOrPierce: true });
      resolveDeaths(st, ev);
      return;
    }
    if (tfx.kind === 'freezeNegate') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 막고 얼렸어요` });
      if (A) {
        A.frozen = true;
        A.stunned = true;
        pushEv(ev, { kind: 'freeze', side, slot: from });
      }
      return;
    }
    if (tfx.kind === 'damageAttacker') {
      const val = tfx.value ?? 4;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${val} 피해` });
      dealDamage(st, side, from, val, ev, { isSpellOrPierce: true });
      resolveDeaths(st, ev);
      if (st.winner !== null || (!isMaster && P.board[from] !== A)) return;
    }
    if (tfx.kind === 'grantShield') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${to === OP.masterSlot ? '체력 3 회복' : '보호막'}` });
      if (to === OP.masterSlot) {
        healSlot(st, opp, to, 3, ev);
      } else if (OP.board[to]) {
        OP.board[to]!.shield = true;
        OP.board[to]!.hp += tfx.value ?? 2;
        OP.board[to]!.maxHp += tfx.value ?? 2;
        pushEv(ev, { kind: 'buff', side: opp, slot: to, text: '보호막, 체력 +2' });
      }
    }
    if (tfx.kind === 'curseAttacker') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 공격력 -2, 중독` });
      if (A) {
        A.atk = Math.max(1, A.atk - (tfx.value ?? 2));
        A.poison = Math.max(A.poison, 3);
      }
    }
  }

  const atk = getEffectiveAtk(st, side, from);
  const aEl = isMaster ? P.el : A!.el;

  // Target is Enemy Master
  if (to === OP.masterSlot) {
    const res = dealDamage(st, opp, to, atk, ev, { isCombat: true });
    if (A && hasSkill(A, 'lifesteal') && res.dealt > 0) {
      healSlot(st, side, P.masterSlot, res.dealt, ev);
    }
    if (isMaster && res.dealt > 0 && (P.equip?.onMasterHitLifesteal ?? 0) > 0) {
      healSlot(st, side, P.masterSlot, P.equip!.onMasterHitLifesteal, ev);
    }
    if (!ranged && (OP.equip?.thornsReflect ?? 0) > 0) {
      dealDamage(st, side, from, OP.equip!.thornsReflect, ev, { isSpellOrPierce: true });
    }
    // Heroes who cross blades both bleed: the rival hero answers a hero's blow in kind
    if (isMaster && OP.hp > 0 && OP.masterAtk > 0) {
      dealDamage(st, side, from, OP.masterAtk, ev, { isCombat: true });
    }
    resolveDeaths(st, ev);
    return;
  }

  // Target is Enemy Creature
  const D = OP.board[to];
  if (!D) return;

  const strike = elemDmg(atk, aEl, D.el);
  const res = dealDamage(st, opp, to, strike.dmg, ev, { superEff: strike.superEff, isCombat: true });
  if (isMaster && res.dealt > 0) {
    if ((P.equip?.onMasterHitLifesteal ?? 0) > 0) {
      healSlot(st, side, P.masterSlot, P.equip!.onMasterHitLifesteal, ev);
    }
    if (D.hp > 0 && (P.equip?.onMasterHitBurn ?? 0) > 0) {
      D.burn = Math.max(D.burn, P.equip!.onMasterHitBurn);
    }
    if (D.hp > 0 && P.equip?.onMasterHitFreeze) {
      D.frozen = true;
      pushEv(ev, { kind: 'freeze', side: opp, slot: to });
    }
    if (D.hp > 0 && (P.equip?.onMasterHitPoison ?? 0) > 0) {
      D.poison = Math.max(D.poison, P.equip!.onMasterHitPoison);
    }
  }
  if (A && res.dealt > 0 && hasSkill(A, 'poison')) {
    D.poison = Math.max(D.poison, 3);
  }
  if (A && res.dealt > 0 && hasSkill(A, 'burn')) {
    D.burn = Math.max(D.burn, 2);
  }
  if (A && hasSkill(D, 'frostbite')) {
    A.frozen = true;
    pushEv(ev, { kind: 'freeze', side, slot: from });
  }
  if (A && res.dealt > 0 && hasSkill(A, 'frostbite')) {
    D.frozen = true;
    pushEv(ev, { kind: 'freeze', side: opp, slot: to });
  }
  if (A && hasSkill(A, 'lifesteal') && res.dealt > 0) {
    healSlot(st, side, P.masterSlot, res.dealt, ev);
  }
  if (A && hasSkill(A, 'pierce') && to < 3 && res.over > 0) {
    const behind = to + 3;
    if (isOccupied(OP, behind)) {
      dealDamage(st, opp, behind, res.over, ev, { isSpellOrPierce: true });
    }
  }

  // Simultaneous counterattack
  const counterAtk = ranged ? 0 : getEffectiveAtk(st, opp, to);
  if (counterAtk > 0) {
    const cStrike = elemDmg(counterAtk, D.el, aEl);
    const cRes = dealDamage(st, side, from, cStrike.dmg, ev, { superEff: cStrike.superEff, isCombat: true });
    if (A && cRes.dealt > 0 && hasSkill(D, 'poison')) {
      A.poison = Math.max(A.poison, 3);
    }
    if (A && cRes.dealt > 0 && hasSkill(D, 'burn')) {
      A.burn = Math.max(A.burn, 2);
    }
  }

  if (hasSkill(D, 'thorns')) {
    dealDamage(st, side, from, 2, ev, { isSpellOrPierce: true });
  }

  resolveDeaths(st, ev);
}

function doMove(st: GameState, side: 0 | 1, from: number, to: number, ev: GameEvent[] | null) {
  const P = st.p[side];
  if (P.moveUsed || from === to) return;
  P.moveUsed = true;
  swapBoardPair(P, from, to);
  pushEv(ev, { kind: 'move', side, from, to });
}

function doMasterSkill(
  st: GameState,
  side: 0 | 1,
  target: { side: 0 | 1; slot: number } | null | undefined,
  ev: GameEvent[] | null
) {
  const P = st.p[side];
  const cost = getEffectiveMasterSkillCost(P);
  if (P.skillUsed || P.mana < cost) return;
  P.skillUsed = true;
  P.mana -= cost;
  const pwrBonus = P.equip?.skillPowerBonus ?? 0;
  pushEv(ev, { kind: 'masterSkill', side, masterId: P.masterId, target });

  if (P.masterId === 'kain' && target) {
    const opp: 0 | 1 = side === 0 ? 1 : 0;
    const OP = st.p[opp];
    const isHero = target.slot === OP.masterSlot;
    const victim = isHero ? null : OP.board[target.slot];
    const dstEl = isHero ? 'neutral' : (victim?.el ?? 'neutral');
    // Standing in the front row is a risk, and the blade pays it back; every ember adds one more
    const embers = P.embers ?? 0;
    P.embers = 0;
    const base = (P.masterSlot < 3 ? 3 : 2) + pwrBonus + embers;
    const d = elemDmg(base, 'fire', dstEl);
    dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
    resolveDeaths(st, ev);
    if (victim && OP.board[target.slot] !== victim && st.winner === null) {
      P.masterAtkLeft += 1;
      pushEv(ev, { kind: 'buff', side, slot: P.masterSlot, text: '한 번 더 공격' });
    }
  } else if (P.masterId === 'sera' && target) {
    // Gathered light bursts: one more healing or health for each, and one damage to the rival hero for each
    const light = P.embers ?? 0;
    P.embers = 0;
    if (light > 0) {
      const opp: 0 | 1 = side === 0 ? 1 : 0;
      dealDamage(st, opp, st.p[opp].masterSlot, light, ev, { isSpellOrPierce: true });
      resolveDeaths(st, ev);
      if (st.winner !== null) return;
    }
    if (target.slot === P.masterSlot) {
      healSlot(st, side, P.masterSlot, 3 + pwrBonus + light, ev);
      for (const n of neighbors(P.masterSlot)) {
        const c = P.board[n];
        if (c && !c.shield) {
          c.shield = true;
          pushEv(ev, { kind: 'buff', side, slot: n, text: '보호막' });
        }
      }
    } else if (P.board[target.slot]) {
      const c = P.board[target.slot]!;
      const boost = 2 + pwrBonus + light;
      c.hp += boost;
      c.maxHp += boost;
      c.atk += 1;
      c.shield = true;
      pushEv(ev, { kind: 'buff', side, slot: target.slot, text: `공격 +1, 체력 +${boost}, 보호막` });
      if (neighbors(P.masterSlot).includes(target.slot)) healSlot(st, side, P.masterSlot, 2, ev);
    }
  } else if (P.masterId === 'nox' && target) {
    if (!isOccupied(P, target.slot)) {
      const tok = createCreature(st, 'tok_soul', side);
      // Each soul flame makes the called soul one stronger
      const grow = pwrBonus + (P.embers ?? 0);
      P.embers = 0;
      if (grow > 0) {
        tok.atk += grow;
        tok.hp += grow;
        tok.maxHp += grow;
      }
      P.board[target.slot] = tok;
      pushEv(ev, { kind: 'summon', side, slot: target.slot, cardId: 'tok_soul', sacrificed: [] });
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
      c.shield = true;
      c.hp += 1;
      c.maxHp += 1;
      pushEv(ev, { kind: 'buff', side, slot: s, text: '성역의 빛' });
    }
  } else {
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
  // The Stag King borrows each guardian's strength in turn
  constellation: ['breath', 'roots', 'judgement', 'tide', 'harvest'],
};

export const BOSS_MOVE_TEXT: Record<BossMove, { name: string; warn: string; hit: string }> = {
  charge: { name: '돌격', warn: '다음 차례에 빨간 칸으로 돌진해요 ({d} 피해). 비켜 서세요', hit: '돌격!' },
  roots: { name: '휘감는 뿌리', warn: '다음 차례에 빨간 칸을 뿌리로 묶어요 ({d} 피해, 한 차례 쉬기)', hit: '뿌리가 휘감았어요' },
  breath: { name: '용의 숨결', warn: '다음 차례에 빨간 세로줄에 불을 뿜어요 (앞뒤 모두 {d} 피해, 약점이면 더 아파요)', hit: '용의 숨결!' },
  tide: { name: '해일', warn: '다음 차례에 해일이 앞줄을 덮쳐요 (앞줄 모두 {d} 피해). 뒷줄로 물러나세요', hit: '해일!' },
  judgement: { name: '심판의 빛', warn: '다음 차례에 빨간 칸에 빛이 떨어져요 ({d} 피해). 비켜 서세요', hit: '심판의 빛!' },
  volley: { name: '화살비', warn: '다음 차례에 빨간 칸에 화살이 쏟아져요 ({d} 피해). 비켜 서세요', hit: '화살비!' },
  harvest: { name: '영혼 수확', warn: '다음 차례에 빨간 세로줄의 생명을 빨아들여요 ({d} 피해, 그만큼 회복)', hit: '영혼 수확!' },
};

/** How hard each warned blow lands; an angry boss hits one harder */
const BOSS_MOVE_DMG: Record<BossMove, number> = { charge: 3, roots: 2, breath: 3, tide: 3, judgement: 5, harvest: 3, volley: 2 };
function bossBlow(st: GameState, kind: BossMove): number {
  return BOSS_MOVE_DMG[kind] + (st.bossPhase2Triggered ? 1 : 0);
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
      return best(columns);
    case 'tide':
      return [0, 1, 2];
    case 'judgement':
    case 'volley':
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
  // The blow lands exactly as warned
  const blow = (kind: BossMove) => intent.dmg ?? bossBlow(st, kind);
  pushEv(ev, { kind: 'bossStrike', name: B.name, text: t.hit, slots: intent.slots.slice() });
  let drained = 0;
  for (const s of intent.slots) {
    if (!isOccupied(P, s)) continue;
    const dstEl = s === P.masterSlot ? P.el : (P.board[s]?.el ?? 'neutral');
    switch (intent.kind) {
      case 'charge':
      case 'tide':
        dealDamage(st, 0, s, blow(intent.kind), ev, { isSpellOrPierce: true });
        break;
      case 'breath': {
        const d = elemDmg(blow('breath'), B.el, dstEl);
        dealDamage(st, 0, s, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
        break;
      }
      case 'judgement':
      case 'volley':
        dealDamage(st, 0, s, blow(intent.kind), ev, { isSpellOrPierce: true });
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
      case 'harvest':
        drained += dealDamage(st, 0, s, blow('harvest'), ev, { isSpellOrPierce: true }).dealt;
        break;
    }
  }
  if (drained > 0) healSlot(st, 1, B.masterSlot, drained, ev);
  resolveDeaths(st, ev);
}

function bossTurnEnd(st: GameState, ev: GameEvent[] | null) {
  if (st.winner !== null) return;
  const rival = !st.isBossStage ? st.rivalBlow : null;
  const moves = rival ? [rival.kind] : BOSS_MOVES[st.terrain ?? 'border'];
  if (!moves) return;
  const turns = st.bossTurns ?? 0;
  // A rival warns on its 2nd, 5th, 8th... turn, so the blow lands every third turn
  if (rival && turns % 3 !== 2) return;
  // Every other turn at first; every turn once the boss is angry
  if (!rival && !st.bossPhase2Triggered && turns % 2 === 1) return;
  const kind = moves[Math.floor(turns / (st.bossPhase2Triggered ? 1 : 2)) % moves.length];
  const slots = pickBossSlots(st, kind);
  if (!slots.length) return;
  const dmg = rival ? rival.dmg : bossBlow(st, kind);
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
