import { describe, expect, it } from 'vitest';
import { STARTER_DECK } from '../src/data/stages';
import { applyAction, legalActions, newGame } from '../src/engine/gameEngine';
import type { Action, GameState } from '../src/types';
import { lightFirstHand } from '../src/ui/battleView';
import { coachBlocks, coachStep, type CoachView } from '../src/ui/coach';

const view = (over: Partial<CoachView> = {}): CoachView => ({ done: {}, passed: new Set(), gate: 1, idle: false, hand: null, unit: null, ultPicked: false, skillPicked: false, ...over });
const first = (seed: number): GameState => {
  const { state } = newGame({ players: [{ name: 'a', masterId: 'roan', deck: STARTER_DECK, hp: 42 }, { name: 'b', masterId: 'kain', deck: STARTER_DECK, hp: 17 }], seed, first: 0 });
  lightFirstHand(state);
  return state;
};

describe('the pointing hand', () => {
  it('starts with a card to drag, and holds the end of turn back until it is out', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const st = first(seed);
      const step = coachStep(st, view())!;
      expect(step.key).toBe('summon');
      expect(step.path).toHaveLength(2);
      expect(coachBlocks(step, { type: 'endTurn' })).toBe(true);
      const { hand } = step.path[0] as { hand: number };
      const { slot } = step.path[1] as { slot: number };
      const play: Action = { type: 'playCreature', handIdx: hand, slot, sacrifices: [] };
      expect(legalActions(st)).toContainEqual(play);
      expect(coachBlocks(step, play)).toBe(false);
      // The card picked by a tap: the same hand now points at one tile
      expect(coachStep(st, view({ hand }))!.path).toEqual([{ side: 0, slot }]);
    }
  });

  it('following it always moves on: a must-do step is a legal move, so the fight can never lock', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const st = first(seed);
      const done: Record<string, boolean> = {};
      for (let n = 0; n < 60 && st.winner === null; n++) {
        const step = st.cur === 0 ? coachStep(st, view({ done, gate: seed % 2 ? 1 : 3 })) : null;
        if (!step || step.key === 'end' || !['summon', 'attack'].includes(step.key)) {
          expect(coachBlocks(step, { type: 'endTurn' })).toBe(false);
          applyAction(st, { type: 'endTurn' });
          continue;
        }
        const [a, b] = step.path as { hand?: number; slot: number }[];
        const act: Action = step.key === 'summon' ? { type: 'playCreature', handIdx: a.hand!, slot: b.slot, sacrifices: [] } : { type: 'attack', from: a.slot, to: b.slot };
        expect(legalActions(st)).toContainEqual(act);
        applyAction(st, act);
        done[step.key] = true;
      }
      expect(done.summon && done.attack).toBe(true);
    }
  });

  it('stays quiet on the rival turn and once everything is learned, and comes back after a pause', () => {
    const st = first(3);
    const all = { summon: true, attack: true, end: true, sac: true, move: true, ult: true, skill: true };
    expect(coachStep(st, view({ done: all }))).toBeNull();
    expect(coachStep(st, view({ done: all, idle: true }))!.forced).toBe(false);
    st.cur = 1;
    expect(coachStep(st, view())).toBeNull();
  });
});
