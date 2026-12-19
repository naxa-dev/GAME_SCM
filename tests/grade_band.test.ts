import { describe, expect, it } from 'vitest';
import { bandDeck, GRADE_BAND, hardLifts } from '../src/data/gates';
import { getStageFor } from '../src/data/worldMap';
import { gradeOf } from '../src/data/grades';

const lands = ['forest', 'fire', 'water', 'light', 'dark'];
const all = (r: string) => Array.from({ length: 15 }, (_, i) => `${r}_${i + 1}`);
const border = Array.from({ length: 5 }, (_, i) => `border_${i + 1}`);

describe('card grade bands by difficulty', () => {
  it('keeps easy and normal rivals inside their grades', () => {
    for (let n = 1; n <= 15; n++) {
      const st = getStageFor({ clearedStages: border } as any, `forest_${n}`)!;
      const [lo, hi] = GRADE_BAND[st.difficulty];
      for (const id of st.deck) expect(gradeOf(id)).toBeGreaterThanOrEqual(lo), expect(gradeOf(id)).toBeLessThanOrEqual(hi);
    }
  });

  it('gives hard rivals hero cards, and the last guardian a legend card', () => {
    const cleared = [...border, ...lands.slice(0, 4).flatMap(all)];
    const boss = getStageFor({ clearedStages: cleared } as any, 'dark_15')!;
    expect(boss.difficulty).toBe('hard');
    expect(boss.deck.filter(id => gradeOf(id) >= 4).length).toBe(hardLifts(15 + 12));
    expect(boss.deck.some(id => gradeOf(id) === 5)).toBe(true);
  });

  it('never lifts cards on easy or normal', () => {
    const deck = ['f_imp', 'f_dragon~2'];
    expect(bandDeck(deck, 'normal', 10, false, () => 1)).toEqual(deck);
    expect(bandDeck(['f_dragon~3'], 'easy', 1, false, () => 1)).toEqual(['f_dragon~2']);
  });
});
