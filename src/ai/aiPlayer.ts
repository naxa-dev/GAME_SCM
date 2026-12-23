import { getCard } from '../data/cards';
import {
  applyAction,
  getEffectiveCardCost,
  soulSummonExtra,
  canSlotAttack,
  cloneState,
  getActiveTribes,
  getAttackTargets,
  getEffectiveAtk,
  hasSkill,
  isArtilleryShot,
  isProtected,
  legalActions,
  predictAttack,
} from '../engine/gameEngine';
import type { Action, GameState } from '../types';

function creatureScore(st: GameState, side: 0 | 1, slot: number): number {
  const P = st.p[side];
  const c = P.board[slot];
  if (!c) return 0;
  const atk = getEffectiveAtk(st, side, slot);
  let v = atk * 2.2 + c.hp * 1.6 + c.tier * 1.4;
  if (c.shield) v += 2.6;
  if (hasSkill(c, 'chivalry')) v += slot < 3 ? 2.8 : 0.8;
  if (hasSkill(c, 'taunt')) v += 2.0;
  if (hasSkill(c, 'revive') && !c.revivedUsed) v += 2.8;
  if (hasSkill(c, 'ranged')) v += 2.6 + (slot >= 3 ? 1.2 : -0.6);
  if (hasSkill(c, 'artillery')) {
    v += isArtilleryShot(P, slot, c) ? 4.5 : slot >= 3 ? -1.4 : -2.2;
  }
  if (hasSkill(c, 'flank')) v += slot < 3 ? 2.1 : 0.4;
  if (hasSkill(c, 'charge')) v += c.movedThisTurn ? 2.4 : 1.1;
  if (hasSkill(c, 'root')) v += 1.6;
  if (hasSkill(c, 'deathrattle')) v += 1.8;
  if (hasSkill(c, 'flying')) v += 2.2;
  if (hasSkill(c, 'double') || c.tempDouble) v += atk * 1.4;
  if (hasSkill(c, 'lifesteal')) v += 1.6;
  if (hasSkill(c, 'regen')) v += 1.5;
  if (hasSkill(c, 'pierce') || c.tempPierce) v += 1.2;
  if (hasSkill(c, 'poison')) v += 1.4;
  if (hasSkill(c, 'burn')) v += 1.6;
  if (hasSkill(c, 'frostbite')) v += 1.7;
  if (hasSkill(c, 'growth')) v += (3 - c.growthStacks) * 1.1;
  if (hasSkill(c, 'thorns')) v += 1.5;
  if (hasSkill(c, 'rally')) v += 1.3;
  if (c.poison > 0) v -= c.poison * 0.9;
  if (c.burn > 0) v -= c.burn >= 2 ? 3.1 : c.burn * 1.25;
  if (c.frozen || c.stunned) v -= 2.2;
  if (c.rooted) v -= 1.2;
  if (c.atkLeft > 0 && !c.sick && !c.frozen && !c.stunned && canSlotAttack(st, side, slot)) {
    v += 1.8;
  }

  if (slot < 3) {
    if (P.masterSlot === slot + 3) v += 2.4;
    if (P.board[slot + 3] && hasSkill(P.board[slot + 3]!, 'artillery')) v += 3.2; // bridge for artillery!
    if (c.hp <= 2 && !c.shield && !hasSkill(c, 'revive') && !hasSkill(c, 'deathrattle')) v -= 1.2;
  } else {
    if (!hasSkill(c, 'ranged') && !hasSkill(c, 'flying') && !hasSkill(c, 'artillery')) {
      v -= 0.7;
    } else if (isProtected(st, side, slot)) {
      v += 1.5;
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
  if (P.hp <= 8) score -= (9 - P.hp) * 2.2;
  if (OP.hp <= 8) score += (9 - OP.hp) * 2.2;
  else if (isAwakenedBoss && OP.hp <= 15) score += (16 - OP.hp) * 1.4;

  for (let s = 0; s < 6; s++) {
    score += creatureScore(st, side, s);
    if (isAwakenedBoss && P.board[s] && P.board[s]!.tier >= 2) {
      score += (P.board[s]!.tier - 1) * 1.4;
    }
    score -= creatureScore(st, opp, s) * (isAwakenedBoss ? 0.9 : 1.05);
    if ((OP.briarMines?.[s] ?? 0) > 0) score += 0.9;
    if ((P.briarMines?.[s] ?? 0) > 0) score -= 0.9;
  }

  if (P.masterSlot >= 3 && isProtected(st, side, P.masterSlot)) score += 2.2;
  if (P.masterSlot < 3 && P.hp < 15) score -= 3.5;

  score += getActiveTribes(st, side).length * 2.4;
  score -= getActiveTribes(st, opp).length * 2.1;

  score += (P.equipWardLeft ?? 0) * 0.85 - (OP.equipWardLeft ?? 0) * 0.85;
  score += (P.nextSpellDiscount ?? 0) * 1.8 + (P.tempMasterAtk ?? 0) * 1.4;
  score += (OP.nextTurnManaPenalty ?? 0) * 2.0 - (P.nextTurnManaPenalty ?? 0) * 2.0;
  // A set trap fires about 9 times in 10 (balance stage 1); valued so the AI sets traps instead of always spending the soul elsewhere
  score += P.traps.length * 9.6 - OP.traps.length * 2.2;
  score += (P.hand.length - OP.hand.length) * 1.1;

  if (st.land) {
    const lfx = getCard(st.land.cardId).landFx;
    let myMatch = 0;
    let oppMatch = 0;
    for (let s = 0; s < 6; s++) {
      if (P.board[s]?.el === lfx?.element || (lfx?.alsoTribe && P.board[s]?.tribe === lfx.alsoTribe)) myMatch++;
      if (OP.board[s]?.el === lfx?.element || (lfx?.alsoTribe && OP.board[s]?.tribe === lfx.alsoTribe)) oppMatch++;
    }
    const landVal = 2.6 + (myMatch - oppMatch) * 1.1;
    score += st.land.owner === side ? landVal : -landVal;
  }

  return score;
}

function maskHiddenForAi(st: GameState, side: 0 | 1, rng: () => number): GameState {
  const opp: 0 | 1 = side === 0 ? 1 : 0;
  const masked = cloneState(st);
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

/**
 * Swaps one dead card per turn, like a player would: one that costs 2+ more souls than next turn brings,
 * or a trap while both trap slots are full. Returns the hand index or -1.
 */
function redrawPick(st: GameState, side: 0 | 1): number {
  const P = st.p[side];
  if (P.redrawUsed || P.deck.length === 0) return -1;
  let best = -1;
  let worst = 0;
  P.hand.forEach((id, i) => {
    const d = getCard(id);
    const cost = getEffectiveCardCost(st, side, id);
    let dead = cost > Math.min(10, P.maxMana + 1) ? cost - P.maxMana : 0;
    if (d.type === 'trap' && P.traps.length >= 2) dead = Math.max(dead, 2);
    if (dead > worst) {
      worst = dead;
      best = i;
    }
  });
  return worst >= 2 ? best : -1;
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

  if (difficulty !== 'easy') {
    const swap = redrawPick(st, side);
    if (swap >= 0) return { type: 'redraw', handIdx: swap };
  }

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

  const scored: { action: Action; score: number }[] = [];
  const baseEndSim = cloneState(aiView);
  applyAction(baseEndSim, { type: 'endTurn' }, false);
  const endScore = evaluateState(baseEndSim, side);

  for (const action of actions) {
    if (action.type === 'endTurn') {
      scored.push({ action, score: endScore });
      continue;
    }

    // Self-mill protection: avoid drawing cards when deck is critically low (< 3 cards)
    if (action.type === 'playSpell' && aiView.p[side].deck.length < 3) {
      const cDef = getCard(aiView.p[side].hand[action.handIdx]);
      if (cDef.spellFx?.kind === 'draw' || cDef.spellFx?.kind === 'sacDrawRequiem') {
        scored.push({ action, score: endScore - 25 });
        continue;
      }
    }

    const sim = cloneState(aiView);
    applyAction(sim, action, false);
    if (sim.winner === side) return action;
    if (sim.winner === opp) {
      scored.push({ action, score: -9999 });
      continue;
    }

    let sc = evaluateState(sim, side);

    if (action.type === 'playCreature') {
      sc += 0.4;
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
      // Calling a Lv.2+ creature without sacrifices costs extra souls, which the board score cannot see
      if (!action.sacrifices?.length) {
        sc -= soulSummonExtra(getCard(aiView.p[side].hand[action.handIdx]).tier ?? 1) * 5;
      }
      if (isAwakenedBoss) {
        const card = getCard(aiView.p[side].hand[action.handIdx]);
        if ((card.tier ?? 1) >= 2) sc += card.tier === 3 ? 3.4 : 1.8;
      }
    }
    if (action.type === 'setTrap') sc += 0.3;
    // Drawing is worth more than the 1.1 per card in hand the board score gives it
    if (action.type === 'playSpell') {
      const kind = getCard(aiView.p[side].hand[action.handIdx]).spellFx?.kind;
      if (kind === 'draw' || kind === 'sacDrawRequiem') sc += 9;
    }
    if (action.type === 'move') {
      const movedUnit = sim.p[side].board[action.to];
      const wasMasterMove = action.from === aiView.p[side].masterSlot || action.to === aiView.p[side].masterSlot;
      const activatesCharge = Boolean(movedUnit && hasSkill(movedUnit, 'charge'));
      // A Royal Swap only counts when the hero ends in the back row (balance stage 4: Nox swapped ~7 times a game and
      // lost ~10 %p by stepping forward); Nox's swap also needs a rival creature in that column to weaken
      const newMasterSlot = sim.p[side].masterSlot;
      const col = newMasterSlot % 3;
      const noxHasTarget = aiView.p[side].masterId !== 'nox' || Boolean(sim.p[opp].board[col] || sim.p[opp].board[col + 3]);
      const activatesRoyalSwap = Boolean(
        wasMasterMove &&
          aiView.p[side].equip?.royalSwapUnlocked &&
          aiView.p[side].board[action.to === aiView.p[side].masterSlot ? action.from : action.to] &&
          newMasterSlot >= 3 &&
          noxHasTarget
      );
      const formsArtilleryBridge =
        Boolean(action.to < 3 && sim.p[side].board[action.to + 3] && hasSkill(sim.p[side].board[action.to + 3]!, 'artillery')) ||
        Boolean(action.to >= 3 && movedUnit && hasSkill(movedUnit, 'artillery') && isArtilleryShot(sim.p[side], action.to, movedUnit));
      // A Royal Swap is scored on the board it leaves (its effect is in `sim`), like any other move: the pass it used
      // to get made the AI swap whenever it was not clearly bad (balance stage 4: Kain and Nox lost ~10 %p, Chloe gained 14)
      void activatesRoyalSwap;
      if (activatesCharge || formsArtilleryBridge) {
        sc += 0.35;
      } else {
        // End of turn is scored after the rival's turn starts (about 6 lower), so an aimless move must cost more than that
        sc -= 6;
      }
    }

    if (isAwakenedBoss) {
      if (action.type === 'masterSkill') {
        const mId = aiView.p[side].masterId;
        const stMode = aiView.p[side].masterStyle ?? 'A';
        if ((mId === 'sera' || mId === 'erin' || mId === 'roan') && stMode === 'A') {
          const tgt = action.target;
          const healsMaster = Boolean(tgt && tgt.slot === aiView.p[side].masterSlot && aiView.p[side].hp < aiView.p[side].maxHp);
          const targetUnit = tgt && tgt.slot !== aiView.p[side].masterSlot ? aiView.p[side].board[tgt.slot] : null;
          const buffsUnit = Boolean(targetUnit);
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

    // Chloe's once-a-battle tide: hold it for 3+ rival creatures unless she is near half health
    // (balance: the greedy AI spent it on 0-1 targets 41% of the time; hero PvE spread)
    if (action.type === 'masterUltimate' && aiView.p[side].masterId === 'chloe') {
      const me = aiView.p[side];
      const foes = aiView.p[opp].board.filter(Boolean).length;
      if (foes < 3 && me.hp * 2 > me.maxHp + 2) sc -= 40;
    }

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
