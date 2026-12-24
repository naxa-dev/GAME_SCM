import { describe, expect, it } from 'vitest';
import { candleWinDay, canRelightDailyCandle, nextStreakGift, winDailyCandle } from '../src/data/daily';
import { SKIRMISH_LEVELS } from '../src/data/skirmish';
import { ALL_WORLD_STAGES as WORLD_STAGES } from '../src/data/worldMap';
import { createDefaultSave } from '../src/state/storage';

describe('daily candle: midnight, clock and streak words', () => {
  it('a fight begun before midnight and won after it lights its own day and keeps the streak', () => {
    const save = createDefaultSave();
    save.dailyCandle = { lastWonDay: '2026-12-22', streak: 2, best: 2, total: 2 };
    const day = candleWinDay('2026-12-23', '2026-12-24');
    expect(day).toBe('2026-12-23');
    expect(winDailyCandle(save, day, 'roan')?.streak).toBe(3);
    // The next day is still open to win
    expect(winDailyCandle(save, '2026-12-24', 'roan')?.streak).toBe(4);
  });

  it('a clock turned back past the last win gives nothing again', () => {
    const save = createDefaultSave();
    save.dailyCandle = { lastWonDay: '2027-01-01', streak: 1, best: 1, total: 1 };
    expect(winDailyCandle(save, '2026-12-30', 'roan')).toBeNull();
    expect(save.dailyCandle.total).toBe(1);
  });

  it('a relight only covers a streak broken within the week', () => {
    const save = createDefaultSave();
    save.dailyCandle = { lastWonDay: '2026-12-20', streak: 5, best: 5, total: 5 };
    expect(canRelightDailyCandle(save, '2026-12-23')).toBe(true);
    expect(canRelightDailyCandle(save, '2027-03-01')).toBe(false);
  });

  it('the gift line reads as plain words', () => {
    // Balance stage 5: streak cards one grade lower (고급 every third day, 희귀 every seventh)
    expect(nextStreakGift(3)).toBe('고급 카드');
    expect(nextStreakGift(7)).toBe('희귀 카드');
    expect(nextStreakGift(2)).toBe('3일째에 고급 카드');
  });
});

describe('free duel pays like a replayed gate, never more than the best one', () => {
  it('hard pays no more than the richest replay', async () => {
    const { replayGold } = await import('../src/data/worldMap');
    const bestReplay = Math.max(...WORLD_STAGES.map(st => replayGold(st)));
    expect(SKIRMISH_LEVELS.hard.gold).toBeLessThanOrEqual(bestReplay);
    expect(SKIRMISH_LEVELS.easy.gold).toBeLessThan(SKIRMISH_LEVELS.normal.gold);
  });
});

describe('tower goals name only real titles', () => {
  it('every title floor gives that title', async () => {
    const { TOWER_TITLES, towerReward } = await import('../src/data/tower');
    for (const [f, t] of Object.entries(TOWER_TITLES)) expect(towerReward(Number(f)).title).toBe(t);
    expect(towerReward(100).title).toBeUndefined();
  });
});
