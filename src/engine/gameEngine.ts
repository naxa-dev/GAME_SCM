import { elementMultiplier, getCard, MASTERS } from '../data/cards';
import type {
  Action,
  CreatureInstance,
  ElementType,
  GameEvent,
  GameState,
  MasterDef,
  PlayerState,
  SkillId,
  Tribe,
} from '../types';

export const RULES = {
  handSize: 5,
  maxMana: 10,
  maxTraps: 2,
  maxTurns: 80,
  collapseTurn: 12,
  secondFirstMana: 3,
};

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
}

function createPlayer(init: PlayerInit): PlayerState {
  const m = MASTERS[init.masterId];
  const hp = init.hp ?? m.hp;
  return {
    name: init.name,
    masterId: init.masterId,
    el: m.el,
    hp,
    maxHp: hp,
    masterAtk: m.atk,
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
  };
}

export function createCreature(st: GameState, cardId: string): CreatureInstance {
  const def = getCard(cardId);
  const skills = (def.skills ?? []).slice();
  let maxHp = def.hp ?? 1;
  // Apply active land HP bonus if matching element
  if (st.land) {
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
  };
}

export function cloneState(st: GameState): GameState {
  return {
    ...st,
    p: [clonePlayer(st.p[0]), clonePlayer(st.p[1])],
    land: st.land ? { ...st.land } : null,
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
      if (fx.element === c.el && fx.allyAtkBonus) atk += fx.allyAtkBonus;
      if (fx.enemyAtkPenalty && st.land.owner !== side) {
        atk = Math.max(1, atk - fx.enemyAtkPenalty);
      }
    }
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
): { dmg: number; counter: number; superEff: boolean; shield: boolean } {
  const P = st.p[side];
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const OP = st.p[opp];
  const isMasterAtk = from === P.masterSlot;
  const A = isMasterAtk ? null : P.board[from];
  const aEl = isMasterAtk ? P.el : (A?.el ?? 'neutral');
  const atk = getEffectiveAtk(st, side, from);

  if (to === OP.masterSlot) {
    return { dmg: atk, counter: 0, superEff: false, shield: false };
  }
  const D = OP.board[to];
  if (!D) return { dmg: 0, counter: 0, superEff: false, shield: false };

  const res = elemDmg(atk, aEl, D.el);
  let dmg = res.dmg;
  if (to < 3 && hasSkill(D, 'chivalry')) dmg = Math.max(0, dmg - 1);

  const ranged = A !== null && hasSkill(A, 'ranged');
  let counter = 0;
  if (!ranged) {
    const dAtk = getEffectiveAtk(st, opp, to);
    const cRes = elemDmg(dAtk, D.el, aEl);
    counter = cRes.dmg;
    if (A && from < 3 && hasSkill(A, 'chivalry')) counter = Math.max(0, counter - 1);
  }
  if (hasSkill(D, 'thorns')) counter += 2;

  return { dmg: D.shield ? 0 : dmg, counter, superEff: res.superEff, shield: D.shield };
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

  if (tier === 2) {
    return allySlots.map(s => ({ slot: s, sacrifices: [s] }));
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
  return out;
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

export function getMasterSkillTargets(st: GameState, side: 0 | 1): ({ side: 0 | 1; slot: number } | null)[] {
  const P = st.p[side];
  const m = MASTERS[P.masterId];
  if (P.skillUsed || P.mana < m.skillCost || st.winner !== null) return [];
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
    P.hp -= amount;
    pushEv(ev, { kind: 'dmg', side, slot, amount, superEff: opts?.superEff, targetName: P.name });
    return { dealt: amount, over: 0 };
  }

  const c = P.board[slot];
  if (!c) return { dealt: 0, over: 0 };

  if (c.shield && !opts?.ignoreShield) {
    c.shield = false;
    pushEv(ev, { kind: 'shieldBlock', side, slot });
    return { dealt: 0, over: 0 };
  }

  if (opts?.isCombat && slot < 3 && hasSkill(c, 'chivalry')) {
    amount = Math.max(0, amount - 1);
    if (amount === 0) return { dealt: 0, over: 0 };
  }
  // Knight Tribe Synergy: front-row Knights take -1 combat damage!
  if (opts?.isCombat && slot < 3 && c.tribe === 'knight' && hasTribeSynergy(st, side, 'knight')) {
    amount = Math.max(0, amount - 1);
    if (amount === 0) return { dealt: 0, over: 0 };
  }

  const before = Math.max(0, c.hp);
  c.hp -= amount;
  pushEv(ev, { kind: 'dmg', side, slot, amount, superEff: opts?.superEff, targetName: getCard(c.cardId).name });
  return { dealt: Math.min(amount, before), over: Math.max(0, amount - before) };
}

function healSlot(st: GameState, side: 0 | 1, slot: number, amount: number, ev: GameEvent[] | null) {
  if (amount <= 0) return;
  const P = st.p[side];
  if (slot === P.masterSlot) {
    const gain = Math.min(amount, P.maxHp - P.hp);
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
          pushEv(ev, { kind: 'revive', side, slot, cardId: c.cardId });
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
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 아군 부활!` });
            pushEv(ev, { kind: 'revive', side, slot, cardId: c.cardId });
            continue;
          }
          // Otherwise creature dies, then vengeance nova triggers
          P.board[slot] = null;
          if (!getCard(c.cardId).tokenOnly) P.grave.push(c.cardId);
          pushEv(ev, { kind: 'death', side, slot, cardId: c.cardId });
          changed = true;

          if (fx.kind === 'vengeanceNova') {
            const val = fx.value ?? 2;
            pushEv(ev, { kind: 'triggerTrap', side, cardId: deathTrap.cardId, text: `${def.name} 발동! 적 전체 ${val} 피해!` });
            const OP = st.p[opp];
            for (let os = 0; os < 6; os++) {
              if (isOccupied(OP, os)) {
                dealDamage(st, opp, os, val, ev, { isSpellOrPierce: true });
              }
            }
          }
        } else {
          P.board[slot] = null;
          if (!getCard(c.cardId).tokenOnly) P.grave.push(c.cardId);
          pushEv(ev, { kind: 'death', side, slot, cardId: c.cardId });
          changed = true;
        }

        // 3. Undead Tribe Synergy: on ally death while 2+ undead existed/remain
        if (c.tribe === 'undead' && st.p[side].board.some(u => u?.tribe === 'undead')) {
          healSlot(st, side, P.masterSlot, 1, ev);
          dealDamage(st, opp, st.p[opp].masterSlot, 1, ev, { isSpellOrPierce: true });
          pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'undead', text: '언데드 군단: 영혼 흡수!' });
        }

        // 4. Dark Land: Graveyard mana & burn trigger on any creature death
        if (st.land) {
          const lfx = getCard(st.land.cardId).landFx;
          if (lfx?.onDeathManaAndBurn) {
            const owner = st.land.owner;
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
  while (drawn < targetCount && P.hand.length < 7) {
    if (P.deck.length === 0) {
      if (P.grave.length === 0) break;
      P.deck = P.grave;
      P.grave = [];
      shuffle(st, P.deck);
      pushEv(ev, { kind: 'reshuffle', side });
    }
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
  P.moveUsed = false;
  P.skillUsed = false;
  P.redrawUsed = false;
  P.landShieldUsed = false;
  P.masterAtkLeft = 1;

  pushEv(ev, { kind: 'turnStart', side, turnNo: st.turnNo });

  // Fatigue collapse on very long games
  if (P.turns > RULES.collapseTurn) {
    const dmg = P.turns - RULES.collapseTurn;
    dealDamage(st, side, P.masterSlot, dmg, ev);
    pushEv(ev, { kind: 'collapse', side, amount: dmg });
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

  // Spirit Tribe Synergy: heal all Spirits +1 HP at start of turn
  if (hasTribeSynergy(st, side, 'spirit')) {
    for (let s = 0; s < 6; s++) {
      const c = P.board[s];
      if (c && c.tribe === 'spirit') healSlot(st, side, s, 1, ev);
    }
  }

  // Creature upkeep
  for (let s = 0; s < 6; s++) {
    const c = P.board[s];
    if (!c) continue;
    if (c.poison > 0) {
      c.poison--;
      dealDamage(st, side, s, 1, ev, { ignoreShield: true });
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
  if (st.winner === null) {
    drawCards(st, side, ev);
  }
}

function endTurn(st: GameState, ev: GameEvent[] | null) {
  const side = st.cur;
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const P = st.p[side];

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

  if (st.turnNo >= RULES.maxTurns) {
    st.winner = -1;
    pushEv(ev, { kind: 'win', winner: -1 });
    return;
  }

  st.cur = opp;
  startTurn(st, ev);
}

function applyLandChange(st: GameState, side: 0 | 1, cardId: string, ev: GameEvent[] | null) {
  // Remove old land HP bonuses
  if (st.land) {
    const oldFx = getCard(st.land.cardId).landFx;
    if (oldFx?.allyHpBonus) {
      for (let ps = 0; ps < 2; ps++) {
        for (let s = 0; s < 6; s++) {
          const c = st.p[ps].board[s];
          if (c && c.el === oldFx.element) {
            c.maxHp = Math.max(1, c.maxHp - oldFx.allyHpBonus);
            c.hp = Math.min(c.hp, c.maxHp);
          }
        }
      }
    }
  }

  st.land = { cardId, owner: side };
  pushEv(ev, { kind: 'landChange', side, cardId });

  const newFx = getCard(cardId).landFx;
  if (newFx?.allyHpBonus) {
    for (let ps = 0; ps < 2; ps++) {
      for (let s = 0; s < 6; s++) {
        const c = st.p[ps].board[s];
        if (c && c.el === newFx.element) {
          c.maxHp += newFx.allyHpBonus;
          c.hp += newFx.allyHpBonus;
        }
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
  P.hand.splice(handIdx, 1);

  // Process sacrifices
  for (const sacSlot of sacrifices) {
    const sac = P.board[sacSlot];
    if (sac) {
      P.board[sacSlot] = null;
      if (!getCard(sac.cardId).tokenOnly) P.grave.push(sac.cardId);
    }
  }

  const cr = createCreature(st, cardId);
  if (hasSkill(cr, 'swift')) cr.sick = false;
  cr.atkLeft = hasSkill(cr, 'double') ? 2 : 1;

  // Forest land on-summon shield
  if (st.land && st.land.owner === side && !P.landShieldUsed) {
    const lfx = getCard(st.land.cardId).landFx;
    if (lfx?.onSummonShield) {
      cr.shield = true;
      P.landShieldUsed = true;
    }
  }

  P.board[slot] = cr;
  pushEv(ev, { kind: 'summon', side, slot, cardId, sacrificed: sacrifices.slice() });

  // Tribe on-summon synergies!
  if (cr.tribe === 'beast' && hasTribeSynergy(st, side, 'beast')) {
    cr.sick = false;
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'beast', text: '야수 무리: 야성 속공!' });
  }
  if (cr.tribe === 'dragon' && hasTribeSynergy(st, side, 'dragon')) {
    dealDamage(st, opp, st.p[opp].masterSlot, 2, ev, { isSpellOrPierce: true });
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'dragon', text: '용족 공명: 용의 브레스 2 피해!' });
  }

  // Enemy onEnemySummon traps
  const trap = popMatchingTrap(st, opp, 'onEnemySummon');
  if (trap) {
    const tDef = getCard(trap.cardId);
    const tfx = tDef.trapFx!;
    if (tfx.kind === 'damageSummoned') {
      const val = tfx.value ?? 3;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 소환 생물 ${val} 피해!` });
      dealDamage(st, side, slot, val, ev, { isSpellOrPierce: true });
    } else if (tfx.kind === 'weakenSummoned') {
      const val = tfx.value ?? 2;
      cr.atk = Math.max(1, cr.atk - val);
      cr.stunned = true;
      cr.sick = true;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ATK -${val} & 빙결!` });
      pushEv(ev, { kind: 'freeze', side, slot });
    }
    resolveDeaths(st, ev);
  }

  // On-Summon effect (if creature survived traps)
  if (P.board[slot] === cr && cr.hp > 0 && def.onSummon) {
    const fx = def.onSummon;
    const OP = st.p[opp];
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
          P.board[empty] = createCreature(st, 'tok_soul');
          pushEv(ev, { kind: 'summon', side, slot: empty, cardId: 'tok_soul', sacrificed: [] });
        }
        break;
      }
    }
    resolveDeaths(st, ev);
  }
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
    pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: counterTrap.cardId, text: `${tDef.name} 발동! 마법 무효화!` });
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
          const cr = createCreature(st, revId);
          cr.sick = false;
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
    pushEv(ev, { kind: 'tribeSynergy', side, tribe: 'arcane', text: '마도 공명: 비전 화살 2 피해!' });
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
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ${atkVal} 피해 반사!` });
      dealDamage(st, side, from, atkVal, ev, { isSpellOrPierce: true });
      resolveDeaths(st, ev);
      return;
    }
    if (tfx.kind === 'freezeNegate') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 공격 무효 & 빙결!` });
      if (A) {
        A.frozen = true;
        A.stunned = true;
        pushEv(ev, { kind: 'freeze', side, slot: from });
      }
      return;
    }
    if (tfx.kind === 'damageAttacker') {
      const val = tfx.value ?? 4;
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 공격자 ${val} 피해!` });
      dealDamage(st, side, from, val, ev, { isSpellOrPierce: true });
      resolveDeaths(st, ev);
      if (st.winner !== null || (!isMaster && P.board[from] !== A)) return;
    }
    if (tfx.kind === 'grantShield') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! 수호 보호막!` });
      if (to === OP.masterSlot) {
        healSlot(st, opp, to, 3, ev);
      } else if (OP.board[to]) {
        OP.board[to]!.shield = true;
        OP.board[to]!.hp += tfx.value ?? 2;
        OP.board[to]!.maxHp += tfx.value ?? 2;
        pushEv(ev, { kind: 'buff', side: opp, slot: to, text: '보호막/+2HP' });
      }
    }
    if (tfx.kind === 'curseAttacker') {
      pushEv(ev, { kind: 'triggerTrap', side: opp, cardId: trap.cardId, text: `${tDef.name} 발동! ATK -2 & 맹독!` });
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
    resolveDeaths(st, ev);
    return;
  }

  // Target is Enemy Creature
  const D = OP.board[to];
  if (!D) return;

  const strike = elemDmg(atk, aEl, D.el);
  const res = dealDamage(st, opp, to, strike.dmg, ev, { superEff: strike.superEff, isCombat: true });
  if (A && res.dealt > 0 && hasSkill(A, 'poison')) {
    D.poison = Math.max(D.poison, 3);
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

  const tmp = P.board[from];
  P.board[from] = P.board[to];
  P.board[to] = tmp;

  if (P.masterSlot === from) P.masterSlot = to;
  else if (P.masterSlot === to) P.masterSlot = from;

  pushEv(ev, { kind: 'move', side, from, to });
}

function doMasterSkill(
  st: GameState,
  side: 0 | 1,
  target: { side: 0 | 1; slot: number } | null | undefined,
  ev: GameEvent[] | null
) {
  const P = st.p[side];
  const m = MASTERS[P.masterId];
  if (P.skillUsed || P.mana < m.skillCost) return;
  P.skillUsed = true;
  P.mana -= m.skillCost;
  pushEv(ev, { kind: 'masterSkill', side, masterId: P.masterId, target });

  if (P.masterId === 'kain' && target) {
    const opp: 0 | 1 = side === 0 ? 1 : 0;
    const dstEl = target.slot === st.p[opp].masterSlot ? 'neutral' : (st.p[opp].board[target.slot]?.el ?? 'neutral');
    const d = elemDmg(2, 'fire', dstEl);
    dealDamage(st, opp, target.slot, d.dmg, ev, { superEff: d.superEff, isSpellOrPierce: true });
    resolveDeaths(st, ev);
  } else if (P.masterId === 'sera' && target) {
    if (target.slot === P.masterSlot) {
      healSlot(st, side, P.masterSlot, 3, ev);
    } else if (P.board[target.slot]) {
      const c = P.board[target.slot]!;
      c.hp += 2;
      c.maxHp += 2;
      c.shield = true;
      pushEv(ev, { kind: 'buff', side, slot: target.slot, text: '+2HP/보호막' });
    }
  } else if (P.masterId === 'nox' && target) {
    if (!isOccupied(P, target.slot)) {
      const tok = createCreature(st, 'tok_soul');
      P.board[target.slot] = tok;
      pushEv(ev, { kind: 'summon', side, slot: target.slot, cardId: 'tok_soul', sacrificed: [] });
    }
  }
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
      if (!P.redrawUsed && action.handIdx >= 0 && action.handIdx < P.hand.length) {
        P.redrawUsed = true;
        const [oldId] = P.hand.splice(action.handIdx, 1);
        P.deck.push(oldId);
        if (P.deck.length === 1 && P.grave.length > 0) {
          P.deck = P.deck.concat(P.grave);
          P.grave = [];
          shuffle(st, P.deck);
        }
        const drawn = P.deck.shift();
        if (drawn) P.hand.splice(action.handIdx, 0, drawn);
        pushEv(ev, { kind: 'redraw', side, oldCardId: oldId });
      }
      break;
    }
    case 'masterSkill':
      doMasterSkill(st, side, action.target, ev);
      break;
    case 'endTurn':
      endTurn(st, ev);
      break;
  }

  return ev ?? [];
}
