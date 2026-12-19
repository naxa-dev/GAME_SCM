import { describe, expect, it } from 'vitest';
import { STARTER_DECK } from '../src/data/stages';
import { applyAction, newGame, predictAttack } from '../src/engine/gameEngine';
import { towerFloor } from '../src/data/tower';
import { HERO_MAX_LEVEL, addHeroLevelBonus } from '../src/data/heroLevel';

describe('round 3', () => {
  it('a hero striking the rival hero takes the rival hero blow back', () => {
    const { state } = newGame({
      players: [
        { name: 'P1', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
        { name: 'P2', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 3,
      first: 0,
    });
    applyAction(state, { type: 'move', from: 4, to: 1 });
    const me = state.p[0].hp;
    const foe = state.p[1].hp;
    const foeAtk = state.p[1].masterAtk;
    const pred = predictAttack(state, 0, 1, 4);
    expect(pred?.counter).toBe(foeAtk);
    applyAction(state, { type: 'attack', from: 1, to: 4 });
    expect(state.p[1].hp).toBeLessThan(foe);
    expect(state.p[0].hp).toBe(me - foeAtk);
  });

  it('first tower floors are gentle, then the climb hardens', () => {
    expect(towerFloor(1).stage.difficulty).toBe('normal');
    expect(towerFloor(1).stage.hp).toBeLessThanOrEqual(22);
    expect(towerFloor(5).stage.hp).toBeLessThan(towerFloor(6).stage.hp + 5);
    expect(towerFloor(6).stage.difficulty).toBe('hard');
  });

  it('hero levels reach 15 with two late perks', () => {
    expect(HERO_MAX_LEVEL).toBe(15);
    const out = { bonusHp: 0, skillPowerBonus: 0, firstTurnMana: 0, masterWard: 0, bonusAtk: 0, turnRegen: 0 } as any;
    addHeroLevelBonus(out, 15);
    expect(out.bonusAtk).toBe(1);
    expect(out.turnRegen).toBe(1);
    expect(out.bonusHp).toBe(14);
  });
});
