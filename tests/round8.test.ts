import { describe, expect, it } from 'vitest';
import { applyAction, newGame } from '../src/engine/gameEngine';
import { STARTER_DECK } from '../src/data/stages';
import { createDefaultSave } from '../src/state/storage';
import { getStageFor } from '../src/data/worldMap';
import type { GameState } from '../src/types';

function duel(boss = false): GameState {
  const { state } = newGame({
    players: [
      { name: 'me', masterId: 'kain', deck: STARTER_DECK.slice() },
      { name: 'rin', masterId: 'sera', deck: STARTER_DECK.slice() },
    ],
    seed: 7,
    first: 0,
    terrain: 'border',
    isBossStage: boss,
  });
  state.rivalBlow = { kind: 'volley', dmg: 3 };
  return state;
}

/** Ends turns until the rival has finished `n` turns of its own */
function passRivalTurns(st: GameState, n: number) {
  let done = 0;
  while (done < n && st.winner === null) {
    const side = st.cur;
    applyAction(st, { type: 'endTurn' }, false);
    if (side === 1) done++;
  }
}

describe('round 8: an early rival warns before it shoots', () => {
  it('gate 2 carries the volley', () => {
    const st = getStageFor(createDefaultSave(), 'border_2');
    expect(st && 'rivalBlow' in st ? st.rivalBlow : null).toEqual({ kind: 'volley', dmg: 3 });
  });

  it('warns after its second turn and hits the red tile for 3 on its third', () => {
    const st = duel();
    passRivalTurns(st, 1);
    expect(st.bossIntent ?? null).toBeNull();
    passRivalTurns(st, 1);
    expect(st.bossIntent?.kind).toBe('volley');
    expect(st.bossIntent?.dmg).toBe(3);
    // Nothing else on the board, so the hero is the only target
    expect(st.bossIntent?.slots).toEqual([st.p[0].masterSlot]);
    const before = st.p[0].hp;
    applyAction(st, { type: 'endTurn' }, false); // my turn passes without stepping aside
    expect(st.p[0].hp).toBe(before - 3);
  });

  it('stepping out of the red tile costs nothing', () => {
    const st = duel();
    passRivalTurns(st, 2);
    const red = st.bossIntent!.slots[0];
    const to = [0, 1, 2, 3, 4, 5].find(s => s !== red && s !== st.p[0].masterSlot && !st.p[0].board[s])!;
    applyAction(st, { type: 'move', from: red, to }, false);
    const before = st.p[0].hp;
    applyAction(st, { type: 'endTurn' }, false);
    expect(st.p[0].hp).toBe(before);
  });
});
