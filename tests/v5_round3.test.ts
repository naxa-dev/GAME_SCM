import { describe, expect, it } from 'vitest';
import { STARTER_DECK } from '../src/data/stages';
import { applyAction, getCreaturePlayOptions, isUltimateReady, newGame, predictAttack } from '../src/engine/gameEngine';
import { getCard } from '../src/data/cards';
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

  // Balance stage 3: the tower follows the stage-2 baseline — normal AI up to floor 24, the hard AI from 25 (was 6)
  it('first tower floors are gentle, then the climb hardens', () => {
    expect(towerFloor(1).stage.difficulty).toBe('normal');
    expect(towerFloor(1).stage.hp).toBeLessThanOrEqual(24);
    expect(towerFloor(5).stage.hp).toBeLessThan(towerFloor(6).stage.hp + 5);
    expect(towerFloor(24).stage.difficulty).toBe('normal');
    expect(towerFloor(25).stage.difficulty).toBe('hard');
    expect(towerFloor(50).stage.hp).toBeGreaterThan(towerFloor(10).stage.hp);
  });

  it('hero levels reach compact Lv.10 mastery without stat inflation', () => {
    expect(HERO_MAX_LEVEL).toBe(10);
    const out = { bonusHp: 0, skillPowerBonus: 0, firstTurnMana: 0, masterWard: 0, bonusAtk: 0, turnRegen: 0 } as any;
    addHeroLevelBonus(out, 10);
    expect(out.bonusAtk).toBe(1);
    expect(out.royalSwapUnlocked).toBe(true);
    expect(out.masterWard).toBe(4); // balance stage 4: ward +2 at Lv.5 and Lv.10 (skill power left the table)
    expect(out.bonusHp).toBe(4); // balance stage 4: Lv.7 filled with +1 HP (was empty)
    expect(out.firstTurnMana).toBe(0);
  });

  it('a big creature can be called onto an empty tile for extra souls', () => {
    const deck = ['f_knight', ...STARTER_DECK.slice(1)];
    const { state } = newGame({
      players: [
        { name: 'P1', masterId: 'kain', deck, noShuffle: true },
        { name: 'P2', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 5,
      first: 0,
    });
    const cost = getCard('f_knight').cost;
    state.p[0].mana = cost + 2;
    const opts = getCreaturePlayOptions(state, 0, 'f_knight');
    expect(opts.some(o => o.sacrifices.length === 0)).toBe(true);
    const idx = state.p[0].hand.indexOf('f_knight');
    applyAction(state, { type: 'playCreature', handIdx: idx, slot: 0, sacrifices: [] });
    expect(state.p[0].board[0]?.cardId).toBe('f_knight');
    expect(state.p[0].mana).toBe(0);
  });

  it('the once-a-battle move charges from hits and stays after healing', () => {
    const { state } = newGame({
      players: [
        { name: 'P1', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
        { name: 'P2', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 6,
      first: 0,
    });
    const P = state.p[0];
    expect(isUltimateReady(P)).toBe(false);
    P.ultCharge = 100;
    expect(isUltimateReady(P)).toBe(true);
    P.hp = P.maxHp;
    expect(isUltimateReady(P)).toBe(true);
  });
});
