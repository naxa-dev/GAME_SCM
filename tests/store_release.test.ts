import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  defaultStoreTab,
  executeBulkSellDuplicates,
  getCardSellPrice,
  previewBulkSellDuplicates,
  sellSingleCardCopy,
  undoCardSale,
} from '../src/data/crafting';
import { createDefaultSave } from '../src/state/storage';
import { todayDateKey } from '../src/state/platformServices';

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

describe('store: selling and the tab a visit opens on', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('the sell price table is the one the design doc gives', () => {
    // one card of each rarity, at each grade
    const table: Record<string, number[]> = { N: [10, 15, 25, 45, 80], R: [20, 30, 50, 90, 160], SR: [45, 68, 113, 203, 360], UR: [110, 165, 275, 495, 880] };
    const ids: Record<string, string> = { N: 'f_imp', R: 'f_cinder', SR: 'f_phoenix', UR: 'f_dragon' };
    for (const [r, prices] of Object.entries(table)) {
      prices.forEach((p, k) => expect(getCardSellPrice(k ? `${ids[r]}~${k + 1}` : ids[r])).toBe(p));
    }
  });

  it('bulk selling leaves ★★★★ cards, legends and locked cards alone', () => {
    const save = createDefaultSave();
    save.collection = { ...save.collection, f_dragon: 6, 'f_imp~5': 5, w_slime: 9 };
    save.lockedCards = ['w_slime'];
    const plan = previewBulkSellDuplicates(save);
    expect(plan.items.some(it => it.cardId === 'f_dragon' || it.cardId === 'f_imp~5' || it.cardId === 'w_slime')).toBe(false);
  });

  it('a bulk sale can be put back exactly, but not once its gold is spent', () => {
    const save = createDefaultSave();
    save.collection = { ...save.collection, n_merc: 9 };
    const before = { ...save.collection };
    const gold = save.gold;
    const res = executeBulkSellDuplicates(save);
    expect(res.ok).toBe(true);
    expect(undoCardSale(save, { items: res.items!, gold: res.gainedGold })).toBe(true);
    expect(save.collection).toEqual(before);
    expect(save.gold).toBe(gold);

    const again = executeBulkSellDuplicates(save);
    // The gold was spent, all but one coin: the undo is refused and nothing moves
    save.gold = again.gainedGold - 1;
    const sold = { ...save.collection };
    expect(undoCardSale(save, { items: again.items!, gold: again.gainedGold })).toBe(false);
    expect(save.collection).toEqual(sold);
    expect(save.gold).toBe(again.gainedGold - 1);
  });

  it('the last copy outside the deck can be sold (the store asks twice first) and comes back with undo', () => {
    const save = createDefaultSave();
    save.collection = { ...save.collection, f_phoenix: 1 };
    const res = sellSingleCardCopy(save, 'f_phoenix');
    expect(res.ok).toBe(true);
    expect(save.collection.f_phoenix).toBeUndefined();
    expect(undoCardSale(save, { items: [{ id: 'f_phoenix', n: 1 }], gold: res.gainedGold! })).toBe(true);
    expect(save.collection.f_phoenix).toBe(1);
  });

  it('a card not owned says so', () => {
    const save = createDefaultSave();
    delete save.collection.f_phoenix;
    expect(sellSingleCardCopy(save, 'f_phoenix').reason).toBe('가진 카드가 없어요');
  });

  it('the store opens on the gifts while any are left, then on selling when there are doubles', () => {
    const save = createDefaultSave();
    expect(defaultStoreTab(save)).toBe('buy');
    save.dailyAds = { ...(save.dailyAds ?? {}), date: todayDateKey(), gems: 1, freePull: 3 } as typeof save.dailyAds;
    save.collection = { ...save.collection, n_merc: 9 };
    expect(defaultStoreTab(save)).toBe('sell');
    save.collection = { ...save.collection, n_merc: 1 };
    expect(defaultStoreTab(save)).toBe('buy');
  });

  it('a gift day set far ahead by a wrong clock counts as today with its uses kept; a day or two ahead still waits', async () => {
    const { getRemainingDailyAdCount, dailyAdsClockBack, ensureFreshDailyAds, todayDateKey } = await import('../src/state/platformServices');
    const save = createDefaultSave();
    const now = new Date(2026, 11, 23, 12);
    // Far ahead: no year-long lock, and no fresh day either (what was used stays used)
    save.dailyAds = { date: '2027-12-24', gems: 1, freePull: 1, doubleReward: 0, revive: 0, speedBoost: 0, candleRelight: 0 };
    expect(dailyAdsClockBack(save, now)).toBe(false);
    expect(getRemainingDailyAdCount(save, 'gems', now)).toBe(0);
    expect(getRemainingDailyAdCount(save, 'freePull', now)).toBe(2);
    expect(ensureFreshDailyAds(save, now).date).toBe(todayDateKey(now));
    // Swinging the clock three days ahead and back again never opens today's gem gift twice
    const swing = createDefaultSave();
    // A fresh save stamps the real date: pin it to the day before `now`, so the test does not depend on when it runs
    swing.dailyAds!.date = todayDateKey(new Date(2026, 11, 22, 12));
    let got = 0;
    for (let i = 0; i < 10; i++) {
      for (const at of [now, new Date(2026, 11, 26 + 3 * i, 12)]) {
        if (getRemainingDailyAdCount(swing, 'gems', at) > 0) {
          const ads = ensureFreshDailyAds(swing, at);
          ads.gems = (ads.gems ?? 0) + 1;
          if (at === now) got++;
        }
      }
    }
    expect(got).toBe(1);
    const tomorrow = new Date(2026, 11, 24, 12);
    save.dailyAds = { date: todayDateKey(tomorrow), gems: 1, freePull: 3, doubleReward: 0, revive: 0, speedBoost: 0, candleRelight: 0 };
    expect(dailyAdsClockBack(save, now)).toBe(true);
    expect(getRemainingDailyAdCount(save, 'gems', now)).toBe(0);
  });
});
