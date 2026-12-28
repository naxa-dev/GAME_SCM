import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { STARTER_DECK } from '../src/data/stages';
import { FIRST_LAND_GOLD, FIRST_LAND_HP, firstLandEase, firstLandWarn, getStageFor, getWorldStage, tutorialHealth } from '../src/data/worldMap';
import { applyAction, newGame } from '../src/engine/gameEngine';
import { lightFirstHand } from '../src/ui/battleView';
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

  it('the first land opens against a gentle rival, its guardian and later lands do not', () => {
    for (const l of lands) {
      const at = (n: number, done: string[]) => getStageFor(save(done), `${l}_${n}`, false)!.difficulty;
      expect([1, 2, 3, 4, 5].map(n => at(n, ['border_5']))).toEqual(['easy', 'easy', 'easy', 'easy', 'easy']);
      // Up to the guardian the rival stays gentle and fields more creatures instead (docs/BALANCE.md, round 9)
      expect(at(14, ['border_5'])).toBe('easy');
      expect(at(15, ['border_5'])).not.toBe('easy');
      const other = l === 'fire' ? 'water_15' : 'fire_15';
      expect(at(1, ['border_5', other])).not.toBe('easy');
    }
  });

  it('the first land opens against rivals on less health, the rest and the black candle do not', () => {
    for (const l of lands) {
      const full = (n: number) => getStageFor(save(['border_5']), `${l}_${n}`, false)!.hp!;
      const base = (n: number) => getWorldStage(`${l}_${n}`)!.hp!;
      for (const n of [1, 2, 3, 4, 5]) expect(full(n)).toBe(Math.round(base(n) * FIRST_LAND_HP));
      // Then in steps, not all at once at gate 6; the guardian stands at full health
      for (const n of [6, 7, 8, 9, 10]) expect(full(n)).toBe(Math.round(base(n) * 0.85));
      for (const n of [11, 12, 13, 14, 15]) expect(full(n)).toBe(base(n));
      expect([5, 6, 10, 11, 14, 15].map(n => firstLandEase(n)?.cap)).toEqual([2, 3, 3, 4, 4, undefined]);
    }
  });

  it('the very first hand asks for a tribute at most once and loses no card', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { state } = newGame({
        players: [
          { name: 'a', masterId: 'roan', deck: STARTER_DECK },
          { name: 'b', masterId: 'kain', deck: STARTER_DECK },
        ],
        seed,
        first: 0,
      });
      const me = state.p[0];
      const all = () => [...me.hand, ...me.deck].sort().join();
      const [before, size] = [all(), me.hand.length];
      lightFirstHand(state);
      expect(all()).toBe(before);
      expect(me.hand.length).toBe(size);
      expect(me.hand.filter(id => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) >= 2).length).toBeLessThanOrEqual(1);
      // [12/27] Turn 1 has one soul: something to play, then two small creatures to draw
      expect(me.hand.some(id => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1 && getCard(id).cost <= 1)).toBe(true);
      for (const id of me.deck.slice(0, 2)) expect(getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1).toBe(true);
    }
  });

  it('gates 2-5 of the first land warn of one light blow every other turn, and only there', () => {
    expect([1, 2, 3, 4, 5, 6].map(n => firstLandWarn('forest', n))).toEqual([undefined, 'charge', 'charge', 'roots', 'roots', undefined]);
    const run = (warnMove?: 'charge' | 'judgement') => {
      const { state } = newGame({
        players: [
          { name: 'a', masterId: 'roan', deck: STARTER_DECK, hp: 90 },
          { name: 'b', masterId: 'kain', deck: STARTER_DECK, hp: 90 },
        ],
        seed: 5,
        first: 0,
        warnMove,
      });
      const kinds: string[] = [];
      for (let t = 0; t < 12; t++) {
        for (const e of applyAction(state, { type: 'endTurn' })) if (e.kind === 'bossIntent' || e.kind === 'bossStrike') kinds.push(e.kind);
        if (state.bossIntent) expect(state.bossIntent.dmg).toBeLessThanOrEqual(3);
      }
      return kinds;
    };
    expect(run()).toEqual([]);
    expect(run('judgement').slice(0, 4)).toEqual(['bossIntent', 'bossStrike', 'bossIntent', 'bossStrike']);
  });

  it('only the land begun first pays at least 250 gold at every gate, once', () => {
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
      // [12/27] Owner's decision: gate 6 paid 165 right after five gates of 250, just as the fights got harder
      for (let n = 6; n <= 15; n++) {
        const was = pay(`${l}_${n}`, ['border_5', `${other}_1`]);
        expect(pay(`${l}_${n}`, ['border_5'])).toBe(Math.max(was, FIRST_LAND_GOLD));
      }
      // Fighting a gate again pays what it always did
      expect(getStageFor(save(['border_5']), `${l}_1`, false)!.rewardGold).toBe(getStageFor(save(['border_5', `${other}_1`]), `${l}_1`, false)!.rewardGold);
      expect(pay(`${l}_1`, ['border_5'], true)).toBe(pay(`${l}_1`, ['border_5', `${other}_1`], true));
    }
  });
});
