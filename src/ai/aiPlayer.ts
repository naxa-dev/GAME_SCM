import { getCard } from '../data/cards';
import {
  applyAction,
  cloneState,
  getActiveTribes,
  getEffectiveAtk,
  hasSkill,
  isProtected,
  legalActions,
} from '../engine/gameEngine';
import type { Action, GameState } from '../types';

function creatureScore(st: GameState, side: 0 | 1, slot: number): number {
  const c = st.p[side].board[slot];
  if (!c) return 0;
  const atk = getEffectiveAtk(st, side, slot);
  let v = atk * 2.2 + c.hp * 1.6 + c.tier * 1.4;
  if (c.shield) v += 2.6;
  if (hasSkill(c, 'chivalry')) v += slot < 3 ? 2.8 : 0.8;
  if (hasSkill(c, 'taunt')) v += 2.0;
  if (hasSkill(c, 'revive') && !c.revivedUsed) v += 2.8;
  if (hasSkill(c, 'ranged')) v += 2.6 + (slot >= 3 ? 1.2 : -0.6);
  if (hasSkill(c, 'flying')) v += 2.2;
  if (hasSkill(c, 'double')) v += atk * 1.4;
  if (hasSkill(c, 'lifesteal')) v += 1.6;
  if (hasSkill(c, 'regen')) v += 1.5;
  if (hasSkill(c, 'pierce')) v += 1.2;
  if (hasSkill(c, 'poison')) v += 1.4;
  if (hasSkill(c, 'thorns')) v += 1.5;
  if (hasSkill(c, 'rally')) v += 1.3;
  if (c.poison > 0) v -= c.poison * 0.9;
  if (c.frozen || c.stunned) v -= 2.2;

  // Positional value: front-row melee good, wounded unit in front risky, protecting master great
  const P = st.p[side];
  if (slot < 3) {
    if (P.masterSlot === slot + 3) v += 2.4; // guarding master!
    if (c.hp <= 2 && !c.shield && !hasSkill(c, 'revive')) v -= 1.2;
  } else {
    if (!hasSkill(c, 'ranged') && !hasSkill(c, 'flying')) {
      v -= 0.7; // melee stuck in back row
    } else if (isProtected(st, side, slot)) {
      v += 1.5; // protected ranged/flying
    }
  }
  return v;
}

export function evaluateState(st: GameState, side: 0 | 1): number {
  if (st.winner === side) return 10000;
  if (st.winner === (1 - side)) return -10000;
  if (st.winner === -1) return 0;

  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const P = st.p[side];
  const OP = st.p[opp];

  let score = (P.hp - OP.hp) * 2.5;
  if (P.hp <= 8) score -= (9 - P.hp) * 2.0;
  if (OP.hp <= 8) score += (9 - OP.hp) * 2.2;

  // Board value
  for (let s = 0; s < 6; s++) {
    score += creatureScore(st, side, s);
    score -= creatureScore(st, opp, s) * 1.05;
  }

  // Master safety: master in back row protected is safer when low HP
  if (P.masterSlot >= 3 && isProtected(st, side, P.masterSlot)) score += 2.2;
  if (P.masterSlot < 3 && P.hp < 15) score -= 3.5;

  // Active Tribe Synergies (Dragon / Knight / Undead / Beast / Spirit / Arcane)
  score += getActiveTribes(st, side).length * 2.4;
  score -= getActiveTribes(st, opp).length * 2.1;

  // Traps & Hand & Land value
  score += P.traps.length * 3.6 - OP.traps.length * 2.2;
  score += (P.hand.length - OP.hand.length) * 1.1;

  if (st.land) {
    const lfx = getCard(st.land.cardId).landFx;
    let myMatch = 0;
    let oppMatch = 0;
    for (let s = 0; s < 6; s++) {
      if (P.board[s]?.el === lfx?.element) myMatch++;
      if (OP.board[s]?.el === lfx?.element) oppMatch++;
    }
    const landVal = 2.6 + (myMatch - oppMatch) * 1.1;
    score += st.land.owner === side ? landVal : -landVal;
  }

  return score;
}

export function chooseAiAction(
  st: GameState,
  difficulty: 'easy' | 'normal' | 'hard',
  rng: () => number = Math.random
): Action {
  const side = st.cur;
  const actions = legalActions(st, difficulty !== 'easy');
  if (actions.length <= 1) return { type: 'endTurn' };

  // Easy: mostly plays creatures/attacks/traps with light randomness
  if (difficulty === 'easy') {
    const nonEnd = actions.filter(a => a.type !== 'endTurn');
    if (nonEnd.length === 0) return { type: 'endTurn' };
    // Still prefer immediate lethal
    for (const a of nonEnd) {
      const sim = cloneState(st);
      applyAction(sim, a, false);
      if (sim.winner === side) return a;
    }
    if (rng() < 0.32) {
      return nonEnd[Math.floor(rng() * nonEnd.length)];
    }
  }

  // Score every legal action
  const scored: { action: Action; score: number }[] = [];
  const baseEndSim = cloneState(st);
  applyAction(baseEndSim, { type: 'endTurn' }, false);
  const endScore = evaluateState(baseEndSim, side);

  for (const action of actions) {
    if (action.type === 'endTurn') {
      scored.push({ action, score: endScore });
      continue;
    }
    const sim = cloneState(st);
    applyAction(sim, action, false);
    if (sim.winner === side) return action; // Immediate lethal!

    let sc = evaluateState(sim, side);

    // Slight encouragement to use mana / advance board rather than stalling
    if (action.type === 'playCreature') sc += 0.4;
    if (action.type === 'setTrap') sc += 0.3;
    if (action.type === 'move') sc -= 0.15; // Only swap if it genuinely improves position!

    // For Hard AI: 1-step follow-up lookahead on promising actions
    if (difficulty === 'hard' && sim.cur === side && sim.winner === null) {
      const follow = legalActions(sim, false);
      let bestFollow = sc;
      // Check up to 14 follow-up actions for speed
      for (let i = 0; i < follow.length && i < 14; i++) {
        const fa = follow[i];
        if (fa.type === 'endTurn') continue;
        const sim2 = cloneState(sim);
        applyAction(sim2, fa, false);
        const sc2 = evaluateState(sim2, side);
        if (sc2 > bestFollow) bestFollow = sc2;
      }
      sc = sc * 0.45 + bestFollow * 0.55;
    }

    scored.push({ action, score: sc + (difficulty === 'normal' ? (rng() - 0.5) * 0.8 : 0) });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored[0].action;
}
