import { describe, expect, it } from 'vitest';
import {
  CRAFT_GIFT_CARD,
  craftFailPct,
  CRAFT_SIZE,
  executeBulkSameCraft,
  executeRandomCraft3,
  getUnlockedSpareCount,
  grantFirstCraftGift,
  planBulkSameCraft,
  previewRandomCraft3,
} from '../src/data/crafting';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';

// User decision 16 (2026-12-24): five 떠돌이 용병 once per record; crafting those five is a sure grade-up with no gold
const five = () => Array.from({ length: CRAFT_SIZE }, () => CRAFT_GIFT_CARD);

describe('first-craft gift', () => {
  it('is handed over once per record, and survives a reload without coming twice', () => {
    const save = createDefaultSave();
    const before = save.collection[CRAFT_GIFT_CARD] ?? 0;
    expect(grantFirstCraftGift(save)).toBe(true);
    expect(save.collection[CRAFT_GIFT_CARD]).toBe(before + CRAFT_SIZE);
    expect(grantFirstCraftGift(save)).toBe(false);
    // Saved and loaded again (or moved to another phone): still once
    const again = normalizeLoadedSave(JSON.parse(JSON.stringify(save)));
    expect(again.firstCraftGift).toBe('given');
    expect(grantFirstCraftGift(again)).toBe(false);
    expect(again.collection[CRAFT_GIFT_CARD]).toBe(before + CRAFT_SIZE);
  });

  it('is not given to a record that has already crafted', () => {
    const save = createDefaultSave();
    save.missions!.stats.crafts = 2;
    expect(grantFirstCraftGift(save)).toBe(false);
    expect(save.firstCraftGift).toBe('used');
  });

  it('shows 100% with no gold for the gift five, and the roll matches (never fails, one grade up)', () => {
    const save = createDefaultSave();
    grantFirstCraftGift(save);
    const gold = save.gold;
    const pv = previewRandomCraft3(save, five());
    expect(pv.giftSure).toBe(true);
    expect(pv.goldCost).toBe(0);
    expect(pv.odds).toEqual([{ grade: 2, pct: 100 }]);
    // rng 0 would fail any ordinary craft (fail check is rng*100 < fail%): the gift craft still succeeds
    const res = executeRandomCraft3(save, five(), () => 0);
    expect(res.ok).toBe(true);
    expect(res.failed).toBeFalsy();
    expect(res.outputCardId).toBe(`${CRAFT_GIFT_CARD}~2`);
    expect(save.gold).toBe(gold);
    expect(save.firstCraftGift).toBe('used');
  });

  it('goes back to the usual odds and price after the sure craft', () => {
    const save = createDefaultSave();
    grantFirstCraftGift(save);
    executeRandomCraft3(save, five(), () => 0.5);
    save.collection[CRAFT_GIFT_CARD] = (save.collection[CRAFT_GIFT_CARD] ?? 0) + CRAFT_SIZE;
    save.gold = 99999;
    const pv = previewRandomCraft3(save, five());
    expect(pv.giftSure).toBeFalsy();
    expect(pv.goldCost).toBeGreaterThan(0);
    expect(pv.odds.reduce((n, o) => n + o.pct, 0)).toBe(100);
    expect(craftFailPct(pv.minGrade)).toBeGreaterThan(0);
    const res = executeRandomCraft3(save, five(), () => 0);
    expect(res.failed).toBe(true);
  });

  it('bulk craft: with two gift sets only the first is free and sure; the plan gold is what the run spends', () => {
    const save = createDefaultSave();
    grantFirstCraftGift(save);
    const spare = getUnlockedSpareCount(save, CRAFT_GIFT_CARD);
    save.collection[CRAFT_GIFT_CARD] = (save.collection[CRAFT_GIFT_CARD] ?? 0) + (CRAFT_SIZE * 2 - spare);
    save.gold = 99999;
    const plan = planBulkSameCraft(save);
    const g = plan.groups.find(x => x.id === CRAFT_GIFT_CARD)!;
    expect(g.times).toBe(2);
    expect(g.gift).toBe(true);
    expect(g.goldEach).toBeGreaterThan(0);
    expect(g.failPct).toBe(craftFailPct(1));
    expect(g.gold).toBe(g.goldEach);
    const goldBefore = save.gold;
    const res = executeBulkSameCraft(save, () => 0.5);
    expect(res.results.filter(r => r.inputId === CRAFT_GIFT_CARD)).toHaveLength(2);
    expect(res.goldSpent).toBe(plan.gold);
    expect(goldBefore - save.gold).toBe(plan.gold);
    expect(save.firstCraftGift).toBe('used');
  });

  it('old records load without the field, and junk values are dropped', () => {
    const old = JSON.parse(JSON.stringify(createDefaultSave()));
    delete old.firstCraftGift;
    expect(normalizeLoadedSave(old).firstCraftGift).toBeUndefined();
    expect(normalizeLoadedSave({ ...old, firstCraftGift: 'twice' }).firstCraftGift).toBeUndefined();
  });
});
