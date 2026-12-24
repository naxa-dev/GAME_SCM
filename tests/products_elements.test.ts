import { describe, expect, it } from 'vitest';
import { deckMainElement, ELEMENT_ORDER, elementMultiplier, strongAgainst } from '../src/data/cards';
import { BILLING_READY, PACK_HEROES, PRODUCTS } from '../src/data/products';
import { getWorldStage } from '../src/data/worldMap';

describe('element line in the gate briefing (12/24)', () => {
  it('names an element that really hits for 1.5x', () => {
    for (const el of ELEMENT_ORDER) {
      const s = strongAgainst(el);
      if (el === 'neutral') expect(s).toBeNull();
      else expect(elementMultiplier(s!, el)).toBe(1.5);
    }
  });

  it('reads the land from its gates, and says nothing for a mixed deck', () => {
    expect(deckMainElement(getWorldStage('forest_1')!.deck)).toBe('forest');
    expect(deckMainElement(getWorldStage('fire_1')!.deck)).toBe('fire');
    expect(deckMainElement(['f_imp', 'g_wolf', 'l_wisp', 'n_scout'])).toBeNull();
    expect(deckMainElement([])).toBeNull();
  });
});

describe('store products (12/24)', () => {
  it('are the three the user decided on, and nothing is for sale before billing', () => {
    expect(PRODUCTS.map(p => p.id)).toEqual(['speed2x', 'noAds', 'heroPack']);
    expect(PACK_HEROES).toEqual(['kain', 'erin', 'chloe', 'sera', 'nox']);
    expect(BILLING_READY).toBe(false);
  });
});
