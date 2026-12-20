import { describe, it, expect } from 'vitest';
import { newGame, applyAction, createCreature, elemDmg, EMBER_MAX } from '../src/engine/gameEngine';
import { STARTER_DECK } from '../src/data/stages';
import { getCard } from '../src/data/cards';

function setup() {
  const { state } = newGame({
    players: [
      { name: 'Kain', masterId: 'kain', deck: [...STARTER_DECK], noShuffle: true },
      { name: 'Rival', masterId: 'sera', deck: [...STARTER_DECK], noShuffle: true },
    ],
    seed: 7,
    first: 0,
  });
  state.p[0].board = state.p[0].board.map((c, i) => (i === state.p[0].masterSlot ? c : null));
  state.p[1].board = state.p[1].board.map((c, i) => (i === state.p[1].masterSlot ? c : null));
  return state;
}

describe("Kain's embers", () => {
  it('a felled rival creature adds an ember, and the next flame slash spends them', () => {
    const st = setup();
    const cardId = STARTER_DECK.find(id => getCard(id).type === 'creature')!;
    const weak = createCreature(st, cardId, 1);
    weak.hp = 1;
    st.p[1].board[0] = weak;
    st.p[0].mana = 10;
    applyAction(st, { type: 'masterSkill', target: { side: 1, slot: 0 } });
    expect(st.p[1].board[0]).toBeNull();
    expect(st.p[0].embers).toBe(1);

    // Two embers make the next slash two stronger, then they are gone
    st.p[0].embers = 2;
    st.p[0].skillUsed = false;
    const tough = createCreature(st, cardId, 1);
    tough.hp = 30;
    tough.maxHp = 30;
    st.p[1].board[1] = tough;
    const base = st.p[0].masterSlot < 3 ? 3 : 2;
    const expected = elemDmg(base + 2, 'fire', getCard(cardId).el).dmg;
    applyAction(st, { type: 'masterSkill', target: { side: 1, slot: 1 } });
    expect(30 - st.p[1].board[1]!.hp).toBe(expected);
    expect(st.p[0].embers).toBe(0);
  });

  it('embers cap at three and fade by one on a turn with no fall', () => {
    const st = setup();
    st.p[0].embers = EMBER_MAX;
    st.p[0].emberKill = false;
    applyAction(st, { type: 'endTurn' });
    expect(st.p[0].embers).toBe(EMBER_MAX - 1);

    // A turn that felled something keeps them glowing
    const kept = setup();
    kept.p[0].embers = 2;
    kept.p[0].emberKill = true;
    applyAction(kept, { type: 'endTurn' });
    expect(kept.p[0].embers).toBe(2);
    expect(kept.p[0].emberKill).toBe(false);
  });
});
