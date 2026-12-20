import { describe, it, expect } from 'vitest';
import { newGame, applyAction, createCreature } from '../src/engine/gameEngine';
import { STARTER_DECK, STARTER_DECK_SPIRIT, STARTER_DECK_UNDEAD, DECK_SIZE } from '../src/data/stages';
import { validateDeck } from '../src/state/storage';

function setup(hero: 'sera' | 'nox') {
  const { state } = newGame({
    players: [
      { name: 'Me', masterId: hero, deck: [...STARTER_DECK], noShuffle: true },
      { name: 'Rival', masterId: 'kain', deck: [...STARTER_DECK], noShuffle: true },
    ],
    seed: 7,
    first: 0,
  });
  for (const p of state.p) p.board = p.board.map((c, i) => (i === p.masterSlot ? c : null));
  return state;
}

describe("Sera's light and Nox's soul flames", () => {
  it('a shield broken on Sera\'s side gathers light, and her blessing bursts it', () => {
    const st = setup('sera');
    const ally = createCreature(st, 'l_wisp', 0);
    ally.shield = true;
    st.p[0].board[0] = ally;
    st.cur = 1;
    st.p[1].mana = 10;
    applyAction(st, { type: 'masterSkill', target: { side: 0, slot: 0 } });
    expect(ally.shield).toBe(false);
    expect(st.p[0].embers).toBe(1);
    st.p[0].embers = 3;
    st.cur = 0;
    st.p[0].mana = 10;
    st.p[0].skillUsed = false;
    const rivalHp = st.p[1].hp;
    const before = ally.maxHp;
    applyAction(st, { type: 'masterSkill', target: { side: 0, slot: 0 } });
    expect(ally.maxHp - before).toBe(2 + 3);
    expect(rivalHp - st.p[1].hp).toBe(3);
    expect(st.p[0].embers).toBe(0);
  });

  it('a rival hero never gathers light', () => {
    const { state: st } = newGame({
      players: [
        { name: 'Me', masterId: 'kain', deck: [...STARTER_DECK], noShuffle: true },
        { name: 'Rival', masterId: 'sera', deck: [...STARTER_DECK], noShuffle: true },
      ],
      seed: 7,
      first: 0,
    });
    const c = createCreature(st, 'l_wisp', 1);
    c.shield = true;
    st.p[1].board[0] = c;
    st.p[0].mana = 10;
    applyAction(st, { type: 'masterSkill', target: { side: 1, slot: 0 } });
    expect(st.p[1].embers ?? 0).toBe(0);
  });

  it("Nox's falling creatures leave soul flames that make the next soul stronger", () => {
    const st = setup('nox');
    const mine = createCreature(st, 'd_bat', 0);
    mine.hp = 1;
    st.p[0].board[0] = mine;
    st.p[1].mana = 10;
    st.cur = 1;
    applyAction(st, { type: 'masterSkill', target: { side: 0, slot: 0 } });
    expect(st.p[0].board[0]).toBeNull();
    expect(st.p[0].embers).toBe(1);
    st.cur = 0;
    st.p[0].embers = 2;
    st.p[0].mana = 10;
    applyAction(st, { type: 'masterSkill', target: { side: 0, slot: 1 } });
    const soul = st.p[0].board[1]!;
    expect(soul.cardId).toBe('tok_soul');
    expect(st.p[0].embers).toBe(0);
    const plain = createCreature(st, 'tok_soul', 0);
    expect(soul.atk - plain.atk).toBe(2);
  });

  it('both new starting decks are full and legal', () => {
    for (const d of [STARTER_DECK_SPIRIT, STARTER_DECK_UNDEAD]) {
      expect(d.length).toBe(DECK_SIZE);
      const own: Record<string, number> = {};
      for (const id of d) own[id] = (own[id] ?? 0) + 1;
      expect(validateDeck(d, own).ok).toBe(true);
    }
  });
});
