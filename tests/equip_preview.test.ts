import { describe, expect, it } from 'vitest';
import { applyAction, newGame, predictAttack } from '../src/engine/gameEngine';
import { STARTER_DECK } from '../src/data/stages';

// The attack preview drawn over enemy creatures must only read the battle: it once marked
// the ice wings' first-hit softening as used, so the real counter hit came in unsoftened.
describe('the attack preview leaves the battle as it was', () => {
  it('with ice wings on, the preview changes nothing and the real counter matches it', () => {
    const { state } = newGame({
      players: [
        {
          name: 'P0',
          masterId: 'kain',
          deck: STARTER_DECK,
          noShuffle: true,
          equip: {
            bonusHp: 0, bonusAtk: 0, firstTurnMana: 0, skillCostDiscount: 0, skillPowerBonus: 0, masterWard: 0,
            armorDamageReduct: 1, allFirstHitReduct: true, thornsReflect: 0, turnRegen: 0, firstAllyDeathHeal: 0,
            firstSummonShield: false, onMasterHitBurn: 0, onMasterHitFreeze: false, onMasterHitPoison: 0, onMasterHitLifesteal: 0,
          },
        },
        { name: 'P1', masterId: 'sera', deck: ['f_wolf', ...STARTER_DECK.slice(0, 21)], noShuffle: true },
      ],
      seed: 77,
      first: 1,
    });
    state.p[1].mana = 5;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    applyAction(state, { type: 'endTurn' });
    const P = state.p[0];
    const foeSlot = state.p[1].board.findIndex(Boolean);
    expect(foeSlot).toBeGreaterThanOrEqual(0);
    const before = JSON.stringify(state);
    const pred = predictAttack(state, 0, P.masterSlot, foeSlot);
    predictAttack(state, 0, P.masterSlot, foeSlot);
    expect(JSON.stringify(state)).toBe(before);
    const hp = P.hp;
    applyAction(state, { type: 'attack', from: P.masterSlot, to: foeSlot });
    expect(hp - state.p[0].hp).toBe(pred.counter);
  });
});
