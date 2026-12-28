import { describe, expect, it } from 'vitest';
import { createDefaultSave } from '../src/state/storage';
import { redeemCoupon } from '../src/state/testCoupon';

describe('testers coupon', () => {
  it('gives 10,000 gems and gold each time, however it is typed', () => {
    const save = createDefaultSave();
    const [gems, gold] = [save.gems ?? 0, save.gold];
    expect(redeemCoupon(save, 'naxa1234')).toEqual({ ok: true, gems: 10000, gold: 10000 });
    expect(redeemCoupon(save, ' NAXA1234 ').ok).toBe(true);
    expect([save.gems, save.gold]).toEqual([gems + 20000, gold + 20000]);
  });
  it('gives nothing for any other code', () => {
    const save = createDefaultSave();
    const [gems, gold] = [save.gems, save.gold];
    for (const c of ['', 'naxa', 'constructor']) expect(redeemCoupon(save, c).ok).toBe(false);
    expect([save.gems, save.gold]).toEqual([gems, gold]);
  });
});
