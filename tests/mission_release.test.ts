import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { activeMissionDefs, claimAllReadyMissions, createDefaultSave, missionLockedReason, syncMissionPeriods, todaysDailyIds } from '../src/state/storage';

function stubStorage() {
  const data = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

describe('missions: what the board asks is what can be done, once a day', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('a new player is never drawn the candle or a summon as a daily, any day of the year', () => {
    const save = createDefaultSave();
    save.clearedStages = [];
    for (let d = 0; d < 365; d++) {
      const ids = todaysDailyIds(new Date(2027, 0, 1 + d), save);
      expect(ids).not.toContain('m_daily_candle');
      expect(ids).not.toContain('m_daily_summon1');
    }
    expect(missionLockedReason(save, 'm_weekly_candle3')).toBeTruthy();
    save.clearedStages = ['border_1', 'border_2', 'border_3', 'border_4', 'border_5'];
    expect(missionLockedReason(save, 'm_weekly_candle3')).toBeNull();
  });

  it("the day's three are kept: a clock set back does not draw three more to claim", () => {
    const save = createDefaultSave();
    save.clearedStages = ['border_1', 'border_2', 'border_3', 'border_4', 'border_5'];
    syncMissionPeriods(save);
    const ids = activeMissionDefs(new Date(), save).filter(m => m.category === 'daily').map(m => m.id);
    // Lots of progress, so anything shown would be ready
    save.missions!.stats = { ...save.missions!.stats, battles: 99, wins: 99, summons: 99, crafts: 99, candles: 99 };
    save.wins = 99;
    claimAllReadyMissions(save);
    const before = save.gems;
    for (let back = 1; back <= 10; back++) {
      const past = new Date(Date.now() - back * 86400000);
      syncMissionPeriods(save, past);
      expect(activeMissionDefs(past, save).filter(m => m.category === 'daily').map(m => m.id)).toEqual(ids);
      expect(claimAllReadyMissions(save, past).count).toBe(0);
    }
    expect(save.gems).toBe(before);
  });
});
