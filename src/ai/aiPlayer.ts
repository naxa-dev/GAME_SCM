import { getCard } from '../data/cards';
import {
  applyAction,
  canSlotAttack,
  cloneState,
  getActiveTribes,
  getAttackTargets,
  getEffectiveAtk,
  hasSkill,
  isProtected,
  legalActions,
  predictAttack,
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
  if (hasSkill(c, 'burn')) v += 1.6;
  if (hasSkill(c, 'frostbite')) v += 1.7;
  if (hasSkill(c, 'growth')) v += (3 - c.growthStacks) * 1.1;
  if (hasSkill(c, 'thorns')) v += 1.5;
  if (hasSkill(c, 'rally')) v += 1.3;
  if (c.poison > 0) v -= c.poison * 0.9;
  if (c.burn > 0) v -= c.burn * 1.25;
  if (c.frozen || c.stunned) v -= 2.2;
  if (c.atkLeft > 0 && !c.sick && !c.frozen && !c.stunned && (slot < 3 || hasSkill(c, 'ranged') || hasSkill(c, 'flying'))) {
    v += 1.8;
  }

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
  const isAwakenedBoss = side === 1 && Boolean(st.isBossStage && st.bossPhase2Triggered);

  let score = (P.hp - OP.hp * (isAwakenedBoss ? 1.4 : 1)) * 2.5;
  if (P.hp <= 8) score -= (9 - P.hp) * 2.0;
  if (OP.hp <= 8) score += (9 - OP.hp) * 2.2;
  else if (isAwakenedBoss && OP.hp <= 15) score += (16 - OP.hp) * 1.4;

  // Board value
  for (let s = 0; s < 6; s++) {
    score += creatureScore(st, side, s);
    if (isAwakenedBoss && P.board[s] && P.board[s]!.tier >= 2) {
      score += (P.board[s]!.tier - 1) * 1.4;
    }
    score -= creatureScore(st, opp, s) * (isAwakenedBoss ? 0.9 : 1.05);
  }

  // Master safety: master in back row protected is safer when low HP
  if (P.masterSlot >= 3 && isProtected(st, side, P.masterSlot)) score += 2.2;
  if (P.masterSlot < 3 && P.hp < 15) score -= 3.5;

  // Active Tribe Synergies (Dragon / Knight / Undead / Beast / Spirit / Arcane)
  score += getActiveTribes(st, side).length * 2.4;
  score -= getActiveTribes(st, opp).length * 2.1;

  // Traps & Master Ward & Hand & Land value
  score += (P.equipWardLeft ?? 0) * 0.85 - (OP.equipWardLeft ?? 0) * 0.85;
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

function maskHiddenForAi(st: GameState, side: 0 | 1, rng: () => number): GameState {
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const masked = cloneState(st);
  // Fair play: hide opponent face-down trap cardIds and shuffle unseen deck order
  for (const t of masked.p[opp].traps) {
    t.cardId = 'tok_soul';
  }
  for (const s of [0, 1] as const) {
    const deck = masked.p[s].deck;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  masked.rng = ((Math.floor(rng() * 0x7fffffff) + 1) >>> 0) || 1;
  return masked;
}

export function chooseAiAction(
  st: GameState,
  difficulty: 'easy' | 'normal' | 'hard',
  rng: () => number = Math.random
): Action {
  const side = st.cur;
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const aiView = maskHiddenForAi(st, side, rng);
  const isAwakenedBoss = side === 1 && Boolean(aiView.isBossStage && aiView.bossPhase2Triggered);
  const actions = legalActions(aiView, difficulty !== 'easy');
  if (actions.length <= 1) return { type: 'endTurn' };

  // Easy: mostly plays creatures/attacks/traps with light randomness, avoiding instant suicide losses
  if (difficulty === 'easy' && !isAwakenedBoss) {
    const nonEnd = actions.filter(a => a.type !== 'endTurn');
    if (nonEnd.length === 0) return { type: 'endTurn' };
    for (const a of nonEnd) {
      const sim = cloneState(aiView);
      applyAction(sim, a, false);
      if (sim.winner === side) return a;
    }
    if (rng() < 0.32) {
      const safe = nonEnd.filter(a => {
        const sim = cloneState(aiView);
        applyAction(sim, a, false);
        return sim.winner !== opp;
      });
      const pool = safe.length > 0 ? safe : nonEnd;
      return pool[Math.floor(rng() * pool.length)];
    }
  }

  // Score every legal action on hidden-masked AI view
  const scored: { action: Action; score: number }[] = [];
  const baseEndSim = cloneState(aiView);
  applyAction(baseEndSim, { type: 'endTurn' }, false);
  const endScore = evaluateState(baseEndSim, side);

  for (const action of actions) {
    if (action.type === 'endTurn') {
      scored.push({ action, score: endScore });
      continue;
    }
    const sim = cloneState(aiView);
    applyAction(sim, action, false);
    if (sim.winner === side) return action; // Immediate lethal!

    let sc = evaluateState(sim, side);

    // Slight encouragement to use mana / advance board rather than stalling
    if (action.type === 'playCreature') {
      sc += 0.4;
      // Avoid sacrificing an ally that can favorably attack first this turn
      if (action.sacrifices?.length) {
        for (const sacSlot of action.sacrifices) {
          const sac = aiView.p[side].board[sacSlot];
          if (sac && canSlotAttack(aiView, side, sacSlot)) {
            const hasSafeStrike = getAttackTargets(aiView, side, sacSlot).some(t => {
              const p = predictAttack(aiView, side, sacSlot, t);
              return t === aiView.p[opp].masterSlot ? p.counter < sac.hp : p.dmg > 0 && p.counter < sac.hp;
            });
            if (hasSafeStrike) sc -= getEffectiveAtk(aiView, side, sacSlot) * 4.0 + 4.0;
          }
        }
      }
      if (isAwakenedBoss) {
        const card = getCard(aiView.p[side].hand[action.handIdx]);
        if ((card.tier ?? 1) >= 2) sc += card.tier === 3 ? 3.4 : 1.8;
      }
    }
    if (action.type === 'setTrap') sc += 0.3;
    if (action.type === 'move') sc -= 0.15; // Only swap if it genuinely improves position!

    // Boss Phase 2 Awakened Aggression: prioritize Master Skill (when impactful), direct Enemy Master strikes & aces
    if (isAwakenedBoss) {
      if (action.type === 'masterSkill') {
        if (aiView.p[side].masterId === 'sera') {
          const tgt = action.target;
          const healsMaster = Boolean(tgt && tgt.slot === aiView.p[side].masterSlot && aiView.p[side].hp < aiView.p[side].maxHp);
          const targetUnit = tgt && tgt.slot !== aiView.p[side].masterSlot ? aiView.p[side].board[tgt.slot] : null;
          const buffsUnit = Boolean(targetUnit && (!targetUnit.shield || targetUnit.hp < targetUnit.maxHp));
          sc += healsMaster || buffsUnit ? 3.2 : -0.6;
        } else {
          sc += 3.2;
        }
      }
      if (action.type === 'attack' && action.to === aiView.p[opp].masterSlot) sc += 2.8;
      if (
        action.type === 'playSpell' &&
        action.target &&
        action.target.side === opp &&
        action.target.slot === aiView.p[opp].masterSlot
      ) {
        sc += 2.2;
      }
    }

    // For Hard AI: prioritize combat/spell/skill follow-ups + top summons so lethal combos never get truncated
    if (difficulty === 'hard' && sim.cur === side && sim.winner === null) {
      const allFollow = legalActions(sim, false);
      const combatAndSpells = allFollow.filter(
        fa => fa.type === 'attack' || fa.type === 'masterSkill' || fa.type === 'playSpell'
      );
      const otherFollow = allFollow.filter(
        fa => fa.type !== 'endTurn' && fa.type !== 'attack' && fa.type !== 'masterSkill' && fa.type !== 'playSpell'
      );
      const follow = [...combatAndSpells, ...otherFollow.slice(0, 12)].slice(0, 26);
      let bestFollow = sc;
      for (const fa of follow) {
        const sim2 = cloneState(sim);
        applyAction(sim2, fa, false);
        const sc2 = evaluateState(sim2, side);
        if (sc2 > bestFollow) bestFollow = sc2;
      }
      sc = sc * 0.20 + bestFollow * 0.80;
    }

    scored.push({ action, score: sc + (difficulty === 'normal' ? (rng() - 0.5) * 0.8 : 0) });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored[0].action;
}
