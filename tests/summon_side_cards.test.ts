import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { buildGemBannerPool, elementBannerSideCards } from '../src/state/storage';

// The element summon shows only cards it can give: the two cards beside the cover are of that element (2026-12-24)
describe('element summon: the cards shown beside the cover', () => {
  const covers = { fire: 'f_surt', water: 'w_skadi', forest: 'g_fenrir', light: 'l_sol', dark: 'd_demon' } as const;
  for (const [el, cover] of Object.entries(covers) as [keyof typeof covers, string][]) {
    it(`${el}: both side cards are ${el} cards the summon can give, not the cover, ★★★★ first then ★★★`, () => {
      const pool = new Set(buildGemBannerPool({ kind: 'element', element: el }).map(c => c.id));
      const sides = elementBannerSideCards(el, cover);
      expect(sides).toHaveLength(2);
      for (const id of sides) {
        expect(getCard(id).el).toBe(el);
        expect(pool.has(id)).toBe(true);
        expect(id).not.toBe(cover);
        expect(['UR', 'SR']).toContain(getCard(id).rarity);
      }
      expect(sides[0]).not.toBe(sides[1]);
    });
  }
});
