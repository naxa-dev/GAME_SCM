import { describe, expect, it } from 'vitest';
import { createDefaultSave } from '../src/state/storage';
import { GOLD_TRADES, grantProduct, hasPremium, productsOnSale, tradeGemsForGold } from '../src/state/shop';
import { gradeOf } from '../src/data/grades';

describe('shop', () => {
  it('gives the starter pack once', () => {
    const s = createDefaultSave();
    const gems = s.gems ?? 0, gold = s.gold;
    const r = grantProduct(s, 'cr_starter', () => 0.5);
    expect(r.ok).toBe(true);
    expect(s.gems).toBe(gems + 300);
    expect(s.gold).toBe(gold + 1000);
    expect(r.cardId).toBeTruthy();
    expect(grantProduct(s, 'cr_starter').ok).toBe(false);
    expect(s.gems).toBe(gems + 300);
    expect(productsOnSale(s).some(p => p.sku === 'cr_starter')).toBe(false);
  });

  it('starter card is 희귀 or better', () => {
    for (const roll of [0, 0.1, 0.5, 0.99]) {
      const r = grantProduct(createDefaultSave(), 'cr_starter', () => roll);
      expect(gradeOf(r.cardId!)).toBeGreaterThanOrEqual(3);
    }
  });

  it('gem packs can be bought again', () => {
    const s = createDefaultSave();
    const g = s.gems ?? 0;
    grantProduct(s, 'cr_gems_300');
    grantProduct(s, 'cr_gems_300');
    expect(s.gems).toBe(g + 600);
  });

  it('premium pass is permanent and once', () => {
    const s = createDefaultSave();
    expect(hasPremium(s)).toBe(false);
    expect(grantProduct(s, 'cr_premium').ok).toBe(true);
    expect(hasPremium(s)).toBe(true);
    expect(grantProduct(s, 'cr_premium').ok).toBe(false);
  });

  it('trades gems for gold only when there are enough gems', () => {
    const s = createDefaultSave();
    s.gems = GOLD_TRADES[0].gems - 1;
    expect(tradeGemsForGold(s, 0).ok).toBe(false);
    s.gems = GOLD_TRADES[0].gems;
    const gold = s.gold;
    expect(tradeGemsForGold(s, 0).ok).toBe(true);
    expect(s.gems).toBe(0);
    expect(s.gold).toBe(gold + GOLD_TRADES[0].gold);
  });
});
