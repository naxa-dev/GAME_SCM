import { describe, expect, it } from 'vitest';
import { josaRo } from '../src/ui/josa';
import { newGame } from '../src/engine/gameEngine';
import { getCard } from '../src/data/cards';
import { STARTER_DECK } from '../src/data/stages';
import { createDefaultSave } from '../src/state/storage';
import { getStageFor, rollStageRewardChoices } from '../src/data/worldMap';
import { baseId } from '../src/data/grades';

describe('round 6', () => {
  it('picks 로 or 으로 by the last sound, quotes and levels included', () => {
    expect(josaRo("'홍염 일섬'")).toBe("'홍염 일섬'으로");
    expect(josaRo('불길')).toBe('불길로');
    expect(josaRo('바다')).toBe('바다로');
    expect(josaRo('Lv.3')).toBe('Lv.3으로');
    expect(josaRo('Lv.2')).toBe('Lv.2로');
    expect(josaRo('Lv.7')).toBe('Lv.7로');
  });

  it('every opening hand holds two small creatures when the deck has them', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const { state } = newGame({
        players: [
          { name: 'a', masterId: 'kain', deck: STARTER_DECK.slice() },
          { name: 'b', masterId: 'sera', deck: STARTER_DECK.slice() },
        ],
        seed,
        first: (seed % 2) as 0 | 1,
      });
      for (const P of state.p) {
        const small = P.hand.filter(id => {
          const c = getCard(id);
          return c.type === 'creature' && (c.tier ?? 1) === 1 && c.cost <= 3;
        });
        expect(small.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("the first land's rewards lean to the hero's element", () => {
    const save = createDefaultSave();
    const stage = getStageFor(save, 'border_1')!;
    let fit = 0;
    let all = 0;
    let s = 5;
    const rng = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    for (let i = 0; i < 100; i++) {
      for (const id of rollStageRewardChoices(save, stage, false, rng).choices) {
        all++;
        const el = getCard(baseId(id)).el;
        if (el === 'fire' || el === 'neutral') fit++;
      }
    }
    expect(fit / all).toBeGreaterThan(0.7);
  });

  it('gate 3 opens with a flyer already up for the rival', () => {
    const st = getStageFor(createDefaultSave(), 'border_3')!;
    expect(st.twist?.kind).toBe('guard');
  });
});

import { heroOfDay } from '../src/state/storage';
describe('round 7', () => {
  it("today's hero mission only names a hero who is out", () => {
    for (let d = 1; d <= 31; d++) expect(heroOfDay(new Date(2026, 11, d))[0]).toBe('kain');
  });
});
