import { describe, expect, it } from 'vitest';
import { duelCardGate, SKIRMISH_LEVELS, SKIRMISH_RIVALS } from '../src/data/skirmish';
import { getStageBandOdds, rollStageRewardChoices } from '../src/data/worldMap';
import { createDefaultSave } from '../src/state/storage';

// Free duel daily card (2026-12-24): every rival at every level has a gate table, so a win really gives a card and
// the odds line is never empty (the neutral 백전노장 대장 발렌 had none: the five-gate border was skipped)
describe('free duel daily card: the gate each rival and level uses', () => {
  const levels = Object.keys(SKIRMISH_LEVELS) as (keyof typeof SKIRMISH_LEVELS)[];
  it('covers all nine rivals', () => expect(SKIRMISH_RIVALS.length).toBe(9));
  for (const st of SKIRMISH_RIVALS) {
    for (const level of levels) {
      it(`${st.name} (${level}): three card choices and non-empty odds`, () => {
        const gate = duelCardGate(st.el, level);
        expect(gate).toBeDefined();
        const odds = getStageBandOdds(gate!, false, 0);
        expect(odds.some(p => p > 0)).toBe(true);
        const loot = rollStageRewardChoices(createDefaultSave(), gate!, false, () => 0.37);
        expect(loot.choices).toHaveLength(3);
      });
    }
  }
  it('a neutral rival uses 국경 마을 gates 1, 3 and 5', () => {
    expect(duelCardGate('neutral', 'easy')?.id).toBe('border_1');
    expect(duelCardGate('neutral', 'normal')?.id).toBe('border_3');
    expect(duelCardGate('neutral', 'hard')?.id).toBe('border_5');
  });
  it('other lands keep gates 1, 6 and 11', () => {
    expect(duelCardGate('fire', 'easy')?.stageNo).toBe(1);
    expect(duelCardGate('fire', 'normal')?.stageNo).toBe(6);
    expect(duelCardGate('fire', 'hard')?.stageNo).toBe(11);
  });
});
