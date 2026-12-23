import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CARD_MAP } from '../src/data/cards';
import { getRegionEarnedStars, hasClaimableRegionStarChest, isRegionUnlocked, isWorldStageUnlocked, pickRoadRegion, WORLD_REGIONS } from '../src/data/worldMap';
import { claimRegionStarChest, createDefaultSave, normalizeLoadedSave } from '../src/state/storage';
import { baseId } from '../src/data/grades';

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

const ids = (regionId: string, n: number) => WORLD_REGIONS.find(r => r.id === regionId)!.stages.slice(0, n).map(s => s.id);

describe('map: the data holds together', () => {
  it('gate and chest ids are unique, chests are reachable, reward cards exist, every land ends on its guardian', () => {
    const gates = WORLD_REGIONS.flatMap(r => r.stages.map(s => s.id));
    expect(new Set(gates).size).toBe(gates.length);
    const chests = WORLD_REGIONS.flatMap(r => r.starChests.map(c => c.id));
    expect(new Set(chests).size).toBe(chests.length);
    for (const r of WORLD_REGIONS) {
      expect(r.stages[r.stages.length - 1].nodeKind).toBe('boss');
      r.stages.forEach((s, i) => expect(s.stageNo).toBe(i + 1));
      for (const c of r.starChests) {
        expect(c.reqStars).toBeLessThanOrEqual(r.stages.length * 3);
        expect(CARD_MAP[baseId(c.rewardCardId)]).toBeTruthy();
      }
    }
  });

  it('clearing open gates one by one walks every gate in both modes: no dead end', () => {
    for (const hard of [false, true]) {
      const save = createDefaultSave();
      if (hard) {
        save.clearedStages = WORLD_REGIONS.flatMap(r => r.stages.map(s => s.id));
        save.hardClearedStages = [];
        // Balance stage 5: black-candle lands also ask for first-run stars; this walk has them all
        save.stageStars = Object.fromEntries(WORLD_REGIONS.flatMap(r => r.stages.map(s => [s.id, [true, true, true]]))) as typeof save.stageStars;
      }
      const list = () => (hard ? save.hardClearedStages! : save.clearedStages);
      const all = WORLD_REGIONS.flatMap(r => r.stages);
      for (let guard = 0; guard < all.length + 5; guard++) {
        const open = all.find(s => !list().includes(s.id) && isWorldStageUnlocked(save, s.id, hard));
        if (!open) break;
        list().push(open.id);
      }
      expect(list().length, hard ? '검은 촛불' : '보통').toBe(all.length);
    }
  });

  it('the black candle without first-run stars stops after the border, and says why', () => {
    const save = createDefaultSave();
    save.clearedStages = WORLD_REGIONS.flatMap(r => r.stages.map(s => s.id));
    save.hardClearedStages = WORLD_REGIONS[0].stages.map(s => s.id);
    const land = WORLD_REGIONS.find(r => r.id === 'reg_forest')!;
    expect(isWorldStageUnlocked(save, land.stages[0].id, true)).toBe(false);
  });
});

describe('map: chests and stars', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('each mode takes its own chest once, and never without the stars', () => {
    const save = createDefaultSave();
    const border = WORLD_REGIONS[0];
    const chest = border.starChests[0];
    expect(claimRegionStarChest(save, chest, chest.reqStars - 1, false).ok).toBe(false);
    expect(claimRegionStarChest(save, chest, chest.reqStars, false).ok).toBe(true);
    expect(claimRegionStarChest(save, chest, chest.reqStars, false).ok).toBe(false);
    // The black candle's chest of the same land is its own
    expect(claimRegionStarChest(save, chest, chest.reqStars, true).ok).toBe(true);
    expect(claimRegionStarChest(save, chest, chest.reqStars, true).ok).toBe(false);
    expect(save.regionStarClaims).toEqual([chest.id]);
    expect(save.hardRegionStarClaims).toEqual([chest.id]);
  });

  it('a chest dot shows only while stars reach a chest not yet taken', () => {
    const save = createDefaultSave();
    const border = WORLD_REGIONS[0];
    expect(hasClaimableRegionStarChest(save, border.id, false)).toBe(false);
    save.stageStars = Object.fromEntries(border.stages.map(s => [s.id, [true, true, true] as [boolean, boolean, boolean]]));
    expect(getRegionEarnedStars(save, border.id, false).earned).toBe(border.stages.length * 3);
    expect(hasClaimableRegionStarChest(save, border.id, false)).toBe(true);
    expect(hasClaimableRegionStarChest(save, border.id, true)).toBe(false);
  });

  it('stars from an edited backup are dropped unless they are three true/false values for a real gate', () => {
    const save = createDefaultSave();
    const raw = { ...JSON.parse(JSON.stringify(save)), stageStars: { border_1: 'xyz', border_2: [true, true, true], nope: [true, true, true], border_3: [1, 1, 1] } };
    expect(normalizeLoadedSave(raw).stageStars).toEqual({ border_2: [true, true, true] });
  });
});

describe('map: where 이어하기 goes', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('the land of the last gate started, while it is open and unfinished; else the first open unfinished land', () => {
    const save = createDefaultSave();
    save.clearedStages = ids('reg_border', 5);
    const fire = WORLD_REGIONS.find(r => r.el === 'fire')!;
    expect(isRegionUnlocked(save, fire.id, false).unlocked).toBe(true);
    const firstOpen = WORLD_REGIONS.find(r => isRegionUnlocked(save, r.id, false).unlocked && r.stages.some(s => !save.clearedStages.includes(s.id)))!;
    expect(pickRoadRegion(save, false).id).toBe(firstOpen.id);
    save.lastRegion = { normal: fire.id };
    expect(pickRoadRegion(save, false).id).toBe(fire.id);
    // A land finished is passed over
    save.clearedStages.push(...fire.stages.map(s => s.id));
    expect(pickRoadRegion(save, false).id).not.toBe(fire.id);
    // The black candle keeps its own memory: the plain road's choice does not move it
    save.clearedStages = WORLD_REGIONS.flatMap(r => r.stages.map(s => s.id));
    save.hardClearedStages = [];
    expect(pickRoadRegion(save, true).id).toBe('reg_border');
  });

  it('lastRegion keeps only real land ids on load', () => {
    const save = createDefaultSave();
    const loaded = normalizeLoadedSave({ ...JSON.parse(JSON.stringify(save)), lastRegion: { normal: 'reg_forest', hard: 'nowhere' } });
    expect(loaded.lastRegion).toEqual({ normal: 'reg_forest', hard: undefined });
  });
});
