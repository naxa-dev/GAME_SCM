import { describe, expect, it } from 'vitest';
import { baseId } from '../src/data/grades';
import { executeBulkSameCraft, getUnlockedSpareCount, planBulkSameCraft } from '../src/data/crafting';
import { createDefaultSave } from '../src/state/storage';

describe('bulk same-card craft', () => {
  it('crafts every spare set of five identical cards, and only those', () => {
    const save = createDefaultSave();
    save.gold = 5000;
    // balance stage 5: crafting takes five cards
    save.collection['f_wolf'] = (save.collection['f_wolf'] ?? 0) + 12;
    const spare = getUnlockedSpareCount(save, 'f_wolf');
    expect(spare).toBeGreaterThanOrEqual(10);
    const plan = planBulkSameCraft(save);
    const wolf = plan.groups.find(g => g.id === 'f_wolf');
    expect(wolf?.times).toBe(Math.floor(spare / 5)); // balance stage 5: crafting takes five cards
    // every planned card really has five spare copies per craft
    for (const g of plan.groups) expect(getUnlockedSpareCount(save, g.id)).toBeGreaterThanOrEqual(g.times * 5);

    const res = executeBulkSameCraft(save, () => 0.99);
    expect(res.ok).toBe(true);
    expect(res.results.length).toBe(plan.total);
    expect(res.goldSpent).toBe(plan.gold);
    // same card in, the same card one grade (or two) up out
    for (const r of res.results) expect(baseId(r.outputCardId!)).toBe(baseId(r.inputId));
    expect(planBulkSameCraft(save).groups.find(g => g.id === 'f_wolf')).toBeUndefined();
  });

  it('stops when the gold runs out', () => {
    const save = createDefaultSave();
    save.collection['f_wolf'] = (save.collection['f_wolf'] ?? 0) + 12; // balance stage 5: crafting takes five cards
    const plan = planBulkSameCraft(save);
    save.gold = plan.groups[0].goldEach; // enough for exactly one
    const res = executeBulkSameCraft(save, () => 0.99);
    expect(res.results.length).toBe(1);
    expect(res.outOfGold).toBe(plan.total > 1);
  });
});
