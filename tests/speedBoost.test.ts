import { describe, expect, it } from 'vitest';
import { getRemainingDailyAdCount, SPEED_BOOST_MS, speedBoostLeftMs } from '../src/state/platformServices';
import { claimRewardedAd, resetSaveData } from '../src/state/storage';

describe('double speed earned by an ad', () => {
  it('opens for thirty minutes, three times a day', () => {
    const save = resetSaveData();
    expect(speedBoostLeftMs(save)).toBe(0);

    const before = Date.now();
    expect(claimRewardedAd(save, 'speedBoost').ok).toBe(true);
    const left = speedBoostLeftMs(save);
    expect(left).toBeGreaterThan(SPEED_BOOST_MS - 5_000);
    expect(left).toBeLessThanOrEqual(SPEED_BOOST_MS);
    expect(speedBoostLeftMs(save, before + SPEED_BOOST_MS + 5_000)).toBe(0);

    expect(claimRewardedAd(save, 'speedBoost').ok).toBe(true);
    expect(claimRewardedAd(save, 'speedBoost').ok).toBe(true);
    expect(getRemainingDailyAdCount(save, 'speedBoost')).toBe(0);
    expect(claimRewardedAd(save, 'speedBoost').ok).toBe(false);
  });

  it('counts as spent when the clock is turned back', () => {
    const save = resetSaveData();
    save.speedBoostUntil = Date.now() + SPEED_BOOST_MS * 4;
    expect(speedBoostLeftMs(save)).toBe(0);
  });
});
