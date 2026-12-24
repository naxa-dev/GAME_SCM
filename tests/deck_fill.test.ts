import { describe, expect, it } from 'vitest';
import { COLLECTIBLE_CARDS, getCard } from '../src/data/cards';
import { GRADES, withGrade } from '../src/data/grades';
import {
  addDeckSlot,
  buildAutoDeck,
  countLv1Creatures,
  createDefaultSave,
  fillDeck,
  MIN_LV1_CREATURES,
  validateDeck,
} from '../src/state/storage';
import type { ElementType } from '../src/types';

/** A small seeded random, so a failure can be replayed */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function randomCollection(r: () => number): Record<string, number> {
  const col: Record<string, number> = {};
  for (const c of COLLECTIBLE_CARDS) {
    if (r() < 0.55) continue;
    const g = GRADES[Math.floor(r() * GRADES.length)];
    col[withGrade(c.id, g)] = 1 + Math.floor(r() * 3);
  }
  return col;
}

const isLv1 = (id: string) => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1;
const ELS: ElementType[] = ['fire', 'water', 'earth', 'wind'] as ElementType[];

describe('deck fill and recommended deck', () => {
  it('the recommended deck is valid whenever the collection can make one, and holds no land of another element', () => {
    const r = rng(7);
    for (let n = 0; n < 300; n++) {
      const col = randomCollection(r);
      const el = ELS[n % ELS.length];
      const deck = buildAutoDeck(col, el);
      const lv1Owned = Object.entries(col).filter(([id]) => isLv1(id)).reduce((a, [, k]) => a + k, 0);
      const total = Object.values(col).reduce((a, k) => a + k, 0);
      if (lv1Owned >= 8 && total >= 60) expect(validateDeck(deck, col).ok).toBe(true);
      const offLand = deck.filter(id => getCard(id).type === 'land' && getCard(id).el !== el && getCard(id).el !== 'neutral');
      const spare = Object.keys(col).some(id => !deck.includes(id) && getCard(id).type !== 'land');
      if (spare) expect(offLand).toEqual([]);
    }
  });

  it('filling a short deck that lacks Lv.1 creatures makes it playable, keeping the cards put in', () => {
    const r = rng(11);
    let checked = 0;
    for (let n = 0; n < 300; n++) {
      const col = randomCollection(r);
      if (Object.entries(col).filter(([id]) => isLv1(id)).reduce((a, [, k]) => a + k, 0) < MIN_LV1_CREATURES) continue;
      if (!validateDeck(buildAutoDeck(col), col).ok) continue;
      const big = buildAutoDeck(col).filter(id => !isLv1(id)).slice(0, 21);
      const filled = fillDeck(big, col, ELS[n % ELS.length]);
      expect(countLv1Creatures(filled)).toBeGreaterThanOrEqual(MIN_LV1_CREATURES);
      expect(validateDeck(filled, col).ok).toBe(true);
      for (const id of new Set(big)) {
        expect(filled.filter(x => x === id).length).toBe(big.filter(x => x === id).length);
      }
      checked++;
    }
    expect(checked).toBeGreaterThan(50);
  });

  it('a full deck with no Lv.1 creature gives up its costliest cards for them', () => {
    const r = rng(23);
    let checked = 0;
    for (let n = 0; n < 300; n++) {
      const col = randomCollection(r);
      if (!validateDeck(buildAutoDeck(col), col).ok) continue;
      const pool: string[] = [];
      for (const [id, k] of Object.entries(col)) if (!isLv1(id)) for (let i = 0; i < k; i++) pool.push(id);
      const full: string[] = [];
      for (const id of pool) if (full.length < 24 && full.filter(x => x === id).length < 1) full.push(id);
      if (full.length < 24) continue;
      const fixed = fillDeck(full, col);
      expect(fixed.length).toBe(24);
      expect(validateDeck(fixed, col).ok).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(10);
  });

  it('a new deck takes the first free number', () => {
    const save = createDefaultSave();
    save.decks[0].name = '덱 1';
    addDeckSlot(save, { cards: [] });
    addDeckSlot(save, { cards: [] });
    expect(save.decks.map(d => d.name)).toEqual(['덱 1', '덱 2', '덱 3']);
    save.decks.splice(1, 1);
    addDeckSlot(save, { cards: [] });
    expect(save.decks.map(d => d.name)).toEqual(['덱 1', '덱 3', '덱 2']);
  });

  it('a new deck is named by its place when the others carry names of their own', () => {
    const save = createDefaultSave();
    save.decks[0].name = '불꽃 덱';
    addDeckSlot(save, { cards: [], name: '숲' });
    addDeckSlot(save, { cards: [], name: '얼음' });
    addDeckSlot(save, { cards: [] });
    // Beside the "덱 4/4" button the fourth deck reads 덱 4, not 덱 2
    expect(save.decks[3].name).toBe('덱 4');
  });
});
