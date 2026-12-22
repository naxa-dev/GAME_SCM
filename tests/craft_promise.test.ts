import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { executeRandomCraft3, previewRandomCraft3 } from '../src/data/crafting';
import { createDefaultSave } from '../src/state/storage';

// The craft screen promises "화염 속성 카드 중에서 나와요" when all three cards share an element.
// Three fire arcane cards once fell back to arcane cards of any element (a water one came out).

/** The first roll of a craft is the failure check: 0.99 passes it, then the given rolls follow */
function passFail(rng: () => number): () => number {
  let first = true;
  return () => {
    if (first) {
      first = false;
      return 0.99;
    }
    return rng();
  };
}

describe('3-card craft keeps the element it promises', () => {
  it('three fire arcane cards always give a fire card', () => {
    const ids = ['f_cannoneer', 'f_mage', 'f_mage'];
    for (let i = 0; i < 40; i++) {
      const save = createDefaultSave();
      save.gold = 5000;
      save.decks = save.decks.map(d => ({ ...d, cards: d.cards.filter(id => !['f_cannoneer', 'f_mage'].includes(id)) }));
      save.collection['f_cannoneer'] = 5;
      save.collection['f_mage'] = 5;
      const pv = previewRandomCraft3(save, ids);
      expect(pv.allSameElement).toBe(true);
      const res = executeRandomCraft3(save, ids, passFail(() => (i + 0.5) / 40));
      expect(res.ok, res.reason).toBe(true);
      expect(getCard(res.outputCardId!).el).toBe('fire');
    }
  });
});
