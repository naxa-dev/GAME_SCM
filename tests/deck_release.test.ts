import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DECK_SIZE } from '../src/data/stages';
import {
  addDeckSlot,
  canReplaceDeckCardWith,
  createDefaultSave,
  deckRoomFor,
  deleteDeckSlot,
  loadSave,
  MAX_DECK_SLOTS,
  normalizeLoadedSave,
  persistSave,
  renameDeck,
} from '../src/state/storage';

/** A tiny in-memory localStorage, so persistSave writes somewhere a test can read back */
function stubStorage() {
  const data = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

describe('deck: release safeguards', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('a short deck comes back as the player left it, not filled up on load', () => {
    const save = createDefaultSave();
    const ten = save.decks[0].cards.slice(0, 10);
    save.decks.push({ ...save.decks[0], name: '짧은 덱', cards: ten });
    save.decks.push({ ...save.decks[0], name: '빈 덱', cards: [] });
    persistSave(save);
    const back = loadSave();
    expect(back.decks[1].cards).toEqual(ten);
    expect(back.decks[2].cards).toEqual([]);
  });

  it('an over-size deck from the older rule is cut to the deck size', () => {
    const save = createDefaultSave();
    const big = [...save.decks[0].cards, ...save.decks[0].cards.slice(0, 4)];
    const back = normalizeLoadedSave({ ...save, decks: [{ ...save.decks[0], cards: big }] });
    expect(back.decks[0].cards.length).toBe(DECK_SIZE);
  });

  it('the active deck stays on the same deck when an earlier one is deleted', () => {
    const save = createDefaultSave();
    addDeckSlot(save, { name: '둘', cards: [] });
    addDeckSlot(save, { name: '셋', cards: [] });
    save.activeDeckIdx = 2;
    expect(deleteDeckSlot(save, 0).ok).toBe(true);
    expect(save.decks[save.activeDeckIdx].name).toBe('셋');
  });

  it('deleting the last deck in the list moves the active deck inside the list', () => {
    const save = createDefaultSave();
    addDeckSlot(save, { name: '둘', cards: [] });
    save.activeDeckIdx = 1;
    deleteDeckSlot(save, 1);
    expect(save.activeDeckIdx).toBe(0);
  });

  it('the one remaining deck cannot be deleted, and a slot out of range is refused', () => {
    const save = createDefaultSave();
    expect(deleteDeckSlot(save, 0).ok).toBe(false);
    addDeckSlot(save, { cards: [] });
    expect(deleteDeckSlot(save, 5).ok).toBe(false);
    expect(save.decks.length).toBe(2);
  });

  it('no more decks than the slot limit', () => {
    const save = createDefaultSave();
    while (save.decks.length < MAX_DECK_SLOTS) expect(addDeckSlot(save, { cards: [] }).ok).toBe(true);
    expect(addDeckSlot(save, { cards: [] }).ok).toBe(false);
    expect(save.decks.length).toBe(MAX_DECK_SLOTS);
  });

  it('a rename is cleaned, kept short, saved, and an empty name refused', () => {
    const save = createDefaultSave();
    expect(renameDeck(save, 0, '  <b>불꽃</b> 덱 이름이 아주아주 길어요 정말로  ').ok).toBe(true);
    expect(save.decks[0].name).not.toMatch(/[<>]/);
    expect(save.decks[0].name.length).toBeLessThanOrEqual(18);
    expect(loadSave().decks[0].name).toBe(save.decks[0].name);
    expect(renameDeck(save, 0, '   ').ok).toBe(false);
  });
});

describe('deck: swapping a card in', () => {
  it('a card cannot swap for itself', () => {
    expect(canReplaceDeckCardWith(['f_imp'], 'f_imp', 'f_imp')).toBe(false);
  });

  it('a fourth copy goes in only in place of a copy of the same card', () => {
    const deck = ['f_imp', 'f_imp', 'f_imp~2', 'w_slime'];
    expect(canReplaceDeckCardWith(deck, 'w_slime', 'f_imp~3')).toBe(false);
    expect(canReplaceDeckCardWith(deck, 'f_imp', 'f_imp~3')).toBe(true);
  });

  // Balance stage 2 user decision: legends and boss cards go in up to 3 like any card (was 1 each)
  it('a second legend of the same card goes in; a fourth copy does not', () => {
    expect(canReplaceDeckCardWith(['f_imp~5', 'w_slime'], 'w_slime', 'f_imp~5')).toBe(true);
    expect(canReplaceDeckCardWith(['f_imp~5', 'f_imp~5', 'f_imp', 'w_slime'], 'w_slime', 'f_imp~5')).toBe(false);
  });

  it('a boss card: up to three in the deck', () => {
    expect(canReplaceDeckCardWith(['f_dragon', 'w_slime'], 'w_slime', 'f_dragon')).toBe(true);
    expect(canReplaceDeckCardWith(['f_dragon', 'f_dragon', 'f_dragon', 'w_slime'], 'w_slime', 'f_dragon')).toBe(false);
  });

  it('a legend owned twice goes in twice (what the box cell shows)', () => {
    const col = { 'f_imp~5': 2 };
    const sim: string[] = [];
    let room = 0;
    while (room < 3 && deckRoomFor(sim, col, 'f_imp~5') > 0) {
      sim.push('f_imp~5');
      room++;
    }
    expect(room).toBe(2);
  });
});
