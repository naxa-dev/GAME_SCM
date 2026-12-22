import { describe, expect, it } from 'vitest';
import { chooseAiAction } from '../src/ai/aiPlayer';
import { applyAction, newGame, RULES } from '../src/engine/gameEngine';
import { applyTwist, changeOpeningHand } from '../src/engine/setup';
import { WORLD_REGIONS } from '../src/data/worldMap';
import { towerFloor } from '../src/data/tower';
import { STARTER_DECK, STARTER_DECK_FOREST, STARTER_DECK_FROST, STARTER_DECK_SPIRIT, STARTER_DECK_TACTICAL, STARTER_DECK_UNDEAD } from '../src/data/stages';
import { fastSpeedOpen } from '../src/ui/battleView';
import type { Action, MasterDef } from '../src/types';

describe('battle: 2배속 is opened by the right to it, never by a setting', () => {
  it('only the speed right decides', () => {
    expect(fastSpeedOpen(() => false)).toBe(false);
    expect(fastSpeedOpen(() => true)).toBe(true);
    // A battle with no speed rule at all (tests, tools) runs as it likes
    expect(fastSpeedOpen(undefined)).toBe(true);
  });
});

describe('battle: every gate and tower floor plays to an end', () => {
  it('AI against AI on each world gate and the first 30 floors: no error, no stalled turn, always a winner', () => {
    const heroes: [MasterDef['id'], string[]][] = [
      ['kain', STARTER_DECK],
      ['sera', STARTER_DECK_SPIRIT],
      ['nox', STARTER_DECK_UNDEAD],
      ['roan', STARTER_DECK_TACTICAL],
      ['erin', STARTER_DECK_FOREST],
      ['chloe', STARTER_DECK_FROST],
    ];
    type Foe = { name: string; masterId: MasterDef['id']; deck: string[]; hp?: number; manaBonus?: number; difficulty: Parameters<typeof chooseAiAction>[1]; terrain?: never; twist?: never; boss: boolean };
    const foes: Foe[] = [];
    for (const r of WORLD_REGIONS) for (const s of r.stages) foes.push({ ...(s as unknown as Foe), boss: s.nodeKind === 'boss' });
    for (let f = 1; f <= 30; f++) {
      const t = towerFloor(f);
      foes.push({ ...(t.stage as unknown as Foe), twist: t.twist as never, boss: t.isGuardian });
    }
    let n = 0;
    for (const st of foes) {
      const [hero, deck] = heroes[n % heroes.length];
      n++;
      const { state } = newGame({
        players: [
          { name: 'P', masterId: hero, deck: [...deck] },
          { name: st.name, masterId: st.masterId, deck: [...st.deck], hp: st.hp, manaBonus: st.manaBonus ?? 0 },
        ],
        seed: n * 7919,
        first: (n % 2) as 0 | 1,
        terrain: st.terrain,
        isBossStage: st.boss,
      });
      applyTwist(state, st.twist);
      if (n % 3 === 0) changeOpeningHand(state, 0, [0, 1]);
      let rng = n;
      const rand = () => {
        rng = (rng * 16807) % 2147483647;
        return rng / 2147483647;
      };
      let turn = state.turnNo;
      let inTurn = 0;
      let steps = 0;
      while (state.winner === null && steps < 3000) {
        // The battle screen's own guard: 25 moves a turn, then the turn ends
        const action: Action = inTurn >= 25 ? { type: 'endTurn' } : chooseAiAction(state, state.cur === 0 ? 'normal' : st.difficulty, rand);
        applyAction(state, action, true);
        steps++;
        if (state.turnNo !== turn) {
          turn = state.turnNo;
          inTurn = 0;
        } else inTurn++;
      }
      expect(state.winner, `${st.name} with ${hero}`).not.toBeNull();
      expect(state.turnNo).toBeLessThanOrEqual(RULES.maxTurns * 2 + 2);
    }
  }, 60_000);
});
