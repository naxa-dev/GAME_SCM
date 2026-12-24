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

  // Balance stage 3: every story gate plays the normal AI and grows its cards with the baseline (normal may field 영웅);
  // 전설 cards are left to the black candle, where the border boss still raises its ace to 전설
  it('gives the last guardian higher grades than the first, and the black-candle border boss a legend card', () => {
    const cleared = [...border, ...lands.slice(0, 4).flatMap(all)];
    const boss = getStageFor({ clearedStages: cleared } as any, 'dark_15', false)!;
    expect(boss.difficulty).toBe('normal');
    // (balance stage 4 lowered late-land card power by 0.4, so the last guardian fields 희귀 cards, still well above the first)
    const first = getStageFor({ clearedStages: border } as any, 'dark_15', false)!;
    const top = (d: string[]) => Math.max(...d.map(id => gradeOf(id)));
    expect(top(boss.deck)).toBeGreaterThanOrEqual(3);
    expect(top(boss.deck)).toBeGreaterThan(top(first.deck));
    expect(boss.deck.some(id => gradeOf(id) === 5)).toBe(false);
    const hardBorder = getStageFor({ clearedStages: [...border, 'star_5'] } as any, 'border_5', true)!;
    // 2026-12-24 balance pass: the black candle plays the normal AI with more health (docs/BALANCE.md)
    expect(hardBorder.difficulty).toBe('normal');
    expect(hardBorder.hp).toBeGreaterThan(getStageFor({ clearedStages: border } as any, 'border_5', false)!.hp);
    expect(hardBorder.deck.some(id => gradeOf(id) === 5)).toBe(true);
    expect(hardLifts(27)).toBeGreaterThan(0);
  });

  it('never lifts cards on easy or normal', () => {
    const deck = ['f_imp', 'f_dragon~2'];
    expect(bandDeck(deck, 'normal', 10, false, () => 1)).toEqual(deck);
    expect(bandDeck(['f_dragon~3'], 'easy', 1, false, () => 1)).toEqual(['f_dragon~2']);
  });
});
