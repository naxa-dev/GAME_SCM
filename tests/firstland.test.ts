import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { FIRST_LAND_GOLD, getStageFor, tutorialHealth } from '../src/data/worldMap';
import type { SaveData } from '../src/types';

const save = (clearedStages: string[]) => ({ clearedStages, hardClearedStages: clearedStages }) as unknown as SaveData;
const lands = ['forest', 'fire', 'water', 'light', 'dark'];

describe('border and first land (12/24)', () => {
  it('gates 2 and 3 of the border bring nothing that grows each turn and no healing hero', () => {
    for (const id of ['border_2', 'border_3']) {
      const st = getStageFor(save([]), id, false)!;
      expect(st.deck.length).toBe(24);
      expect(st.deck.filter(c => getCard(c).skills?.includes('growth'))).toEqual([]);
      expect(st.masterId).not.toBe('sera');
      // The black candle keeps the rival it always had
      expect(getStageFor(save(['border_5', 'star_5']), id, true)!.masterId).toBe('sera');
    }
  });

  it('the cheer fades over the first land and stops with the first guardian', () => {
    expect([1, 5].map(n => tutorialHealth(`border_${n}`, false, 0))).toEqual([8, 8]);
    for (const l of lands) {
      expect([1, 2, 3, 4, 13].map(n => tutorialHealth(`${l}_${n}`, false, 0))).toEqual([6, 4, 2, 0, 0]);
      expect(tutorialHealth(`${l}_1`, false, 1)).toBe(0);
      expect(tutorialHealth(`${l}_1`, true, 0)).toBe(0);
    }
    expect(tutorialHealth('star_1', false, 0)).toBe(0);
    expect(tutorialHealth('border_1', true, 0)).toBe(0);
  });

  it('the first land opens against a gentle rival, later lands and gates do not', () => {
    for (const l of lands) {
      const at = (n: number, done: string[]) => getStageFor(save(done), `${l}_${n}`, false)!.difficulty;
      expect([1, 2, 3, 4, 5].map(n => at(n, ['border_5']))).toEqual(['easy', 'easy', 'easy', 'easy', 'easy']);
      expect(at(6, ['border_5'])).not.toBe('easy');
      const other = l === 'fire' ? 'water_15' : 'fire_15';
      expect(at(1, ['border_5', other])).not.toBe('easy');
    }
  });

  it('only the land begun first pays 250 gold at gates 1-5, once', () => {
    const pay = (id: string, done: string[], hard = false) => {
      const st = getStageFor(save(done), id, hard)!;
      return st.rewardGold + st.firstClearGold;
    };
    for (const l of lands) {
      const other = l === 'fire' ? 'water' : 'fire';
      const plain = pay(`${l}_1`, ['border_5', `${other}_1`]);
      expect(plain).toBeLessThan(FIRST_LAND_GOLD);
      for (const n of [1, 2, 3, 4, 5]) {
        expect(pay(`${l}_${n}`, ['border_5'])).toBeGreaterThanOrEqual(FIRST_LAND_GOLD);
        expect(pay(`${l}_${n}`, ['border_5', `${l}_1`])).toBeGreaterThanOrEqual(FIRST_LAND_GOLD);
      }
      expect(pay(`${l}_6`, ['border_5'])).toBe(pay(`${l}_6`, ['border_5', `${other}_1`]));
      // Fighting a gate again pays what it always did
      expect(getStageFor(save(['border_5']), `${l}_1`, false)!.rewardGold).toBe(getStageFor(save(['border_5', `${other}_1`]), `${l}_1`, false)!.rewardGold);
      expect(pay(`${l}_1`, ['border_5'], true)).toBe(pay(`${l}_1`, ['border_5', `${other}_1`], true));
    }
  });
});
