import { describe, expect, it } from 'vitest';
import { HARD_LAND_STAR_REQ, hardLandOrder, isRegionUnlocked, WORLD_REGIONS } from '../src/data/worldMap';
import type { SaveData } from '../src/types';

// Balance stage 5 user decision: the black candle opens its lands one at a time (in the order the guardians fell
// the first time), each also asking for that land's first-run stars
const lands = ['reg_forest', 'reg_fire', 'reg_water', 'reg_light', 'reg_dark'];
const all = (pre: string) => Array.from({ length: 15 }, (_, i) => `${pre}_${i + 1}`);
const border = Array.from({ length: 5 }, (_, i) => `border_${i + 1}`);
/** A save that beat the first run in the order water, forest, fire, light, dark, with `stars` stars in every land */
function save(stars: number, hardCleared: string[]): SaveData {
  const firstRun = [...border, ...all('water'), ...all('forest'), ...all('fire'), ...all('light'), ...all('dark'), 'star_1', 'star_2', 'star_3', 'star_4', 'star_5'];
  const stageStars: Record<string, [boolean, boolean, boolean]> = {};
  for (const r of WORLD_REGIONS.filter(x => lands.includes(x.id))) {
    let left = stars;
    for (const st of r.stages) {
      const n = Math.min(3, left);
      left -= n;
      stageStars[st.id] = [n > 0, n > 1, n > 2];
    }
  }
  return { clearedStages: firstRun, hardClearedStages: [...border, ...hardCleared], stageStars, hardStageStars: {} } as unknown as SaveData;
}

describe('black candle opens one land at a time', () => {
  it('follows the order the guardians fell in the first run', () => {
    expect(hardLandOrder(save(45, []))).toEqual(['reg_water', 'reg_forest', 'reg_fire', 'reg_light', 'reg_dark']);
  });

  it('opens the first land with its stars, the next only after the guardian before', () => {
    const s = save(45, []);
    expect(isRegionUnlocked(s, 'reg_water', true).unlocked).toBe(true);
    const forest = isRegionUnlocked(s, 'reg_forest', true);
    expect(forest.unlocked).toBe(false);
    expect(forest.reason).toContain('만년설 요새 수호자');
    expect(isRegionUnlocked(save(45, ['water_15']), 'reg_forest', true).unlocked).toBe(true);
  });

  it('asks for more first-run stars the later the land comes, and says how many', () => {
    const few = save(HARD_LAND_STAR_REQ[0] - 1, []);
    const r = isRegionUnlocked(few, 'reg_water', true);
    expect(r.unlocked).toBe(false);
    expect(r.reason).toContain(`별 ${HARD_LAND_STAR_REQ[0]}개`);
    expect(HARD_LAND_STAR_REQ.every((n, i) => i === 0 || n > HARD_LAND_STAR_REQ[i - 1])).toBe(true);
    expect(isRegionUnlocked(save(HARD_LAND_STAR_REQ[1], ['water_15']), 'reg_forest', true).unlocked).toBe(true);
  });

  it('leaves the first run as it was: every land opens after the border', () => {
    const s = { clearedStages: border, hardClearedStages: [] } as unknown as SaveData;
    for (const id of lands) expect(isRegionUnlocked(s, id, false).unlocked).toBe(true);
  });
});
