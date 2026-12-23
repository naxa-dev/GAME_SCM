import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { baseId } from '../src/data/grades';
import { capStars, landStarCap, starMix } from '../src/data/starCurve';
import { towerFloor } from '../src/data/tower';
import { getStageFor, getWorldStage, GUARDIAN_CARD } from '../src/data/worldMap';
import type { SaveData } from '../src/types';

// Balance stage 3 user decision: rivals show low-star cards first; ★★★ and ★★★★ appear for the first time at planned points
const firstLand = { clearedStages: ['border_5'], hardClearedStages: [] } as unknown as SaveData;

describe('star curve: rivals reveal higher-star cards step by step', () => {
  it('the border village fields no ★★★ or ★★★★ card', () => {
    for (let n = 1; n <= 5; n++) {
      const [, , sr, ur] = starMix(getWorldStage(`border_${n}`)!.deck);
      expect(sr + ur).toBe(0);
    }
  });

  it('in the first land the first ★★★ waits for the gate-5 elite and the first ★★★★ is the guardian’s own card', () => {
    for (const land of ['forest', 'fire', 'water', 'light', 'dark'] as const) {
      for (let n = 1; n <= 4; n++) {
        const [, , sr, ur] = starMix(getStageFor(firstLand, `${land}_${n}`, false)!.deck);
        expect(sr + ur).toBe(0);
      }
      const boss = getStageFor(firstLand, `${land}_15`, false)!.deck;
      const urs = boss.filter(id => getCard(id).rarity === 'UR').map(id => baseId(id));
      expect(urs).toEqual([GUARDIAN_CARD[land]]);
    }
  });

  it('capStars keeps a deck within the cap and keeps its grades', () => {
    const deck = ['f_dragon~3', 'f_phoenix~2', 'f_cerberus', 'f_imp', 'f_knight'];
    const out = capStars(deck, { R: 24, SR: 0, UR: 0 });
    expect(starMix(out)[2] + starMix(out)[3]).toBe(0);
    expect(out[0].endsWith('~3')).toBe(true);
    expect(out[3]).toBe('f_imp');
    expect(landStarCap(0, 1).SR).toBe(0);
  });

  it('the black candle and the late tower still meet the full decks', () => {
    const hard = getStageFor(firstLand, 'fire_3', true)!.deck;
    const normal = getStageFor(firstLand, 'fire_3', false)!.deck;
    expect(starMix(hard)[2] + starMix(hard)[3]).toBeGreaterThanOrEqual(starMix(normal)[2] + starMix(normal)[3]);
    const [, , sr45] = starMix(towerFloor(45).stage.deck);
    expect(sr45).toBeGreaterThan(0);
  });
});
