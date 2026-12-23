import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { craftOutcomePool, executeRandomCraft3, previewRandomCraft3 } from '../src/data/crafting';
import { COLLECTIBLE_CARDS } from '../src/data/cards';
import { createDefaultSave } from '../src/state/storage';

// The craft screen promises "화염 속성 카드 중에서 나와요" when all five cards share an element.
// Fire arcane cards once fell back to arcane cards of any element (a water one came out).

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

describe('5-card craft keeps the element it promises', () => {
  it('five fire arcane cards always give a fire card', () => {
    // balance stage 5: crafting takes five cards
    const ids = ['f_cannoneer', 'f_cannoneer', 'f_mage', 'f_mage', 'f_mage'];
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

describe('5-card craft says a tribe only when the tribe is what comes out', () => {
  it('for every element and tribe set of five, a promised tribe holds and an unheld one is not promised', () => {
    const creatures = COLLECTIBLE_CARDS.filter(c => c.type === 'creature' && c.tribe && c.id !== 'd_stag' && c.rarity !== 'UR');
    const groups = new Map<string, string[]>();
    for (const c of creatures) groups.set(`${c.el}|${c.tribe}`, [...(groups.get(`${c.el}|${c.tribe}`) ?? []), c.id]);
    let promised = 0;
    for (const ids of groups.values()) {
      // balance stage 5: crafting takes five cards
      // the same three kinds as before, the first two doubled to fill five slots
      const trio = [0, 1, 2, 0, 1].map(k => ids[k % ids.length]);
      const save = createDefaultSave();
      save.gold = 9999;
      save.decks = save.decks.map(d => ({ ...d, cards: [] }));
      for (const id of trio) save.collection[id] = 9;
      const pv = previewRandomCraft3(save, trio);
      if (pv.allSameBase) continue;
      const says = pv.bonuses.some(b => b.includes('생물만 나와요'));
      const { pool, tribeHeld } = craftOutcomePool(pv, trio);
      expect(says).toBe(tribeHeld);
      if (says) {
        promised++;
        const tribe = getCard(trio[0]).tribe;
        expect(pool.every(c => c.tribe === tribe)).toBe(true);
      }
    }
    expect(promised).toBeGreaterThan(0);
  });
});
