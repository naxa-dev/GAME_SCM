import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { baseId } from '../src/data/grades';
import {
  claimRewardedAd,
  createDefaultSave,
  executeGemSummon,
  GEM_COST_TEN,
  getGemSummonOddsDisclosure,
  normalizeLoadedSave,
  UR_PITY_LIMIT,
} from '../src/state/storage';

/** A seeded random source (mulberry32), so runs are the same every time */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

const units = (s: string) => (s === '—' ? 0 : Math.round(parseFloat(s) * 10000));

describe('summon: what the screen shows is what happens', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('the per-card odds the table shows add up to exactly 100% on every banner', () => {
    const banners = [
      { kind: 'standard' as const },
      ...(['fire', 'water', 'forest', 'light', 'dark'] as const).map(element => ({ kind: 'element' as const, element })),
    ];
    for (const spec of banners) {
      const { rows } = getGemSummonOddsDisclosure(spec);
      expect(rows.reduce((n, r) => n + units(r.normalPct), 0)).toBe(1_000_000);
      expect(rows.reduce((n, r) => n + units(r.tenSlotPct), 0)).toBe(1_000_000);
    }
  });

  // User decision 17: the boss pickup summon is gone; a record that last used it opens on 상시 and still loads
  it('an old record whose last summon was the boss pickup loads and opens on 상시, pity kept', () => {
    const old = JSON.parse(JSON.stringify(createDefaultSave()));
    old.lastGemBanner = { kind: 'pickup', el: 'fire', pickup: 'f_dragon' };
    old.pityUrCount = 37;
    const save = normalizeLoadedSave(old);
    expect(save.lastGemBanner).toEqual({ kind: 'standard', el: 'fire' });
    expect(save.pityUrCount).toBe(37);
    const kept = normalizeLoadedSave({ ...old, lastGemBanner: { kind: 'element', el: 'water' } });
    expect(kept.lastGemBanner).toEqual({ kind: 'element', el: 'water' });
  });

  it('an element summon gives only cards of that element (no neutral ones)', () => {
    const { rows } = getGemSummonOddsDisclosure({ kind: 'element', element: 'fire' });
    expect(new Set(rows.map(r => r.elName)).size).toBe(1);
  });

  it('the first free ten gives, outside ★★★★, only cards not owned yet (as the odds table now says)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const save = createDefaultSave();
      save.freeTenPullAvailable = true;
      const owned = new Set(Object.keys(save.collection).map(baseId));
      const res = executeGemSummon(save, { kind: 'standard' }, 10, { rng: seeded(seed) });
      expect(res.ok).toBe(true);
      for (const id of res.cards!) if (getCard(id).rarity !== 'UR') expect(owned.has(baseId(id))).toBe(false);
      expect(save.freeTenPullAvailable).toBe(false);
    }
  });

  it('the free ten is used once; the next ten asks for gems', () => {
    const save = createDefaultSave();
    save.freeTenPullAvailable = true;
    save.gems = 0;
    expect(executeGemSummon(save, { kind: 'standard' }, 10, { rng: seeded(7) }).ok).toBe(true);
    const again = executeGemSummon(save, { kind: 'standard' }, 10, { rng: seeded(8) });
    expect(again.ok).toBe(false);
    expect(save.gems).toBe(0);
    save.gems = GEM_COST_TEN;
    expect(executeGemSummon(save, { kind: 'standard' }, 10, { rng: seeded(9) }).ok).toBe(true);
    expect(save.gems).toBe(0);
  });

  it('an ad pull counts toward the ★★★★ pity like any summon', () => {
    const save = createDefaultSave();
    save.pityUrCount = 0;
    const before = save.pityUrCount ?? 0;
    const res = claimRewardedAd(save, 'freePull', () => 0.99);
    expect(res.ok).toBe(true);
    expect(save.pityUrCount).toBe(before + 1);
  });

  // Balance stage 5: the pity count is UR_PITY_LIMIT (80, was 60)
  it('the ★★★★ pity holds across banners: never more than UR_PITY_LIMIT pulls between two', () => {
    const save = createDefaultSave();
    save.freeTenPullAvailable = false;
    const rng = seeded(42);
    const specs = [{ kind: 'standard' as const }, { kind: 'element' as const, element: 'fire' as const }, { kind: 'element' as const, element: 'dark' as const }];
    let gap = 0;
    let worst = 0;
    for (let n = 0; n < 3000; n++) {
      save.gems = 10_000;
      const res = executeGemSummon(save, specs[n % 3], 1, { rng });
      expect(res.ok).toBe(true);
      gap = getCard(baseId(res.cards![0])).rarity === 'UR' ? 0 : gap + 1;
      worst = Math.max(worst, gap);
    }
    expect(worst).toBeLessThan(UR_PITY_LIMIT);
  });

  it('a summon that fails half way leaves the gems where they were', () => {
    const save = createDefaultSave();
    save.gems = 5000;
    save.freeTenPullAvailable = false;
    const gemsBefore = save.gems;
    const pityBefore = save.pityUrCount ?? 0;
    // The card grant breaks once the gems are already taken
    const col = save.collection;
    Object.defineProperty(save, 'collection', {
      get() {
        if ((save.gems ?? 0) < gemsBefore) throw new Error('boom');
        return col;
      },
      set() {},
      configurable: true,
      enumerable: true,
    });
    const res = executeGemSummon(save, { kind: 'standard' }, 10, { rng: seeded(1) });
    expect(res.ok).toBe(false);
    expect(save.gems).toBe(gemsBefore);
    expect(save.pityUrCount ?? 0).toBe(pityBefore);
  });

  it('a failed ad summon also takes back the day record it created', () => {
    const save = createDefaultSave();
    save.freeTenPullAvailable = false;
    delete (save as { dailyAds?: unknown }).dailyAds;
    const col = save.collection;
    Object.defineProperty(save, 'collection', {
      get() {
        if ((save as { dailyAds?: unknown }).dailyAds) throw new Error('boom');
        return col;
      },
      set() {},
      configurable: true,
      enumerable: true,
    });
    const res = executeGemSummon(save, { kind: 'standard' }, 1, { useFreeAdPull: true, rng: seeded(3) });
    expect(res.ok).toBe(false);
    expect((save as { dailyAds?: unknown }).dailyAds).toBeUndefined();
  });
});
