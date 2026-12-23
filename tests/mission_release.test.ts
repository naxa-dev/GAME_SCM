import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { activeMissionDefs, claimAllReadyMissions, claimMissionReward, createDefaultSave, executeGemSummon, missionLockedReason, syncMissionPeriods, todaysDailyIds } from '../src/state/storage';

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

  it('a locked weekly mission pays nothing even when its count is full', () => {
    const save = createDefaultSave();
    save.clearedStages = ['border_1', 'border_2'];
    syncMissionPeriods(save);
    save.missions!.stats.crafts = (save.missions!.stats.weeklyBaseCrafts ?? 0) + 5;
    expect(claimMissionReward(save, 'm_weekly_craft3').ok).toBe(false);
    claimAllReadyMissions(save);
    expect(save.missions!.claimed).not.toContain('m_weekly_craft3');
  });

  it('weekly claims last until Monday 0:00, across the new year', () => {
    const save = createDefaultSave();
    syncMissionPeriods(save, new Date(2026, 11, 31, 12));
    save.missions!.claimed.push('m_weekly_win5');
    syncMissionPeriods(save, new Date(2027, 0, 3, 23));
    expect(save.missions!.claimed).toContain('m_weekly_win5');
    syncMissionPeriods(save, new Date(2027, 0, 4, 0, 30));
    expect(save.missions!.claimed).not.toContain('m_weekly_win5');
  });

  it('a ten-card summon counts as one summon', () => {
    const save = createDefaultSave();
    save.gems = 5000;
    save.freeTenPullAvailable = false;
    syncMissionPeriods(save);
    const before = save.missions!.stats.summons ?? 0;
    expect(executeGemSummon(save, { kind: 'standard' }, 10).ok).toBe(true);
    expect((save.missions!.stats.summons ?? 0) - before).toBe(1);
  });
});
