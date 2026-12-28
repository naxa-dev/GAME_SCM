import { describe, expect, it } from 'vitest';
import { STARTER_DECK } from '../src/data/stages';
import { applyAction, newGame, previewAttack } from '../src/engine/gameEngine';

// [12/26] The number shown before a blow must be the number that lands (round 10 review: the wisp's answer was missing,
// and a hero's ward was taken off twice on screen)
function board() {
  const { state } = newGame({
    players: [
      { name: 'P0', masterId: 'roan', deck: ['n_merc', ...STARTER_DECK.slice(0, 21)], noShuffle: true },
      { name: 'P1', masterId: 'sera', deck: ['l_wisp', ...STARTER_DECK.slice(0, 21)], noShuffle: true },
    ],
    seed: 7,
    first: 0,
  });
  state.cur = 0;
  state.p[0].masterSlot = 4;
  state.p[1].masterSlot = 4;
  state.p[0].hand = ['n_merc'];
  state.p[0].mana = 5;
  applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1, sacrifices: [] });
  const me = state.p[0].board[1]!;
  me.sick = false;
  me.atkLeft = 1;
  return state;
}

describe('attack preview', () => {
  it('counts what a light wisp strikes back with when its shield breaks', () => {
    const st = board();
    const wisp = structuredClone(st.p[0].board[1]!);
    Object.assign(wisp, { cardId: 'l_wisp', uid: 9001, el: 'light', skills: [], shield: true, atk: 1, hp: 2, maxHp: 2 });
    st.p[1].board[1] = wisp;
    st.p[0].board[1]!.hp = st.p[0].board[1]!.maxHp = 9;
    const pred = previewAttack(st, 0, 1, 1);
    expect(st.p[0].board[1]!.hp).toBe(9);
    applyAction(st, { type: 'attack', from: 1, to: 1 });
    expect(pred.counter).toBeGreaterThanOrEqual(2);
    expect(9 - (st.p[0].board[1]?.hp ?? 0)).toBe(pred.counter);
  });

  it('shows the health a warded hero really loses', () => {
    const st = board();
    st.p[1].board.fill(null);
    st.p[1].equipWardLeft = 2;
    st.p[0].board[1]!.atk = 5;
    const was = st.p[1].hp;
    const pred = previewAttack(st, 0, 1, 4);
    applyAction(st, { type: 'attack', from: 1, to: 4 });
    expect(pred.dmg).toBe(3);
    expect(was - st.p[1].hp).toBe(pred.dmg);
  });
});
