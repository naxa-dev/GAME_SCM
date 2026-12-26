import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { STARTER_DECK } from '../src/data/stages';
import { buildAutoDeck, validateDeck } from '../src/state/storage';

describe('recommended deck against a known rival', () => {
  it('takes up to four owned Lv.1 creatures of the strong element and stays legal', () => {
    const col: Record<string, number> = {};
    for (const id of STARTER_DECK) col[id] = 3;
    col.w_crab = 3;
    col.w_slime = 3;
    const count = (d: string[]) => d.filter(id => getCard(id).el === 'water' && getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1).length;
    const deck = buildAutoDeck(col, 'neutral', undefined, 'water');
    expect(count(deck)).toBeGreaterThanOrEqual(4);
    expect(validateDeck(deck, col).ok).toBe(true);
  });
});
