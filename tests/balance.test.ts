import { describe, expect, it } from 'vitest';
import { chooseAiAction } from '../src/ai/aiPlayer';
import { STAGES, STARTER_DECK } from '../src/data/stages';
import { applyAction, newGame } from '../src/engine/gameEngine';

describe('Balance & Mechanics Telemetry', () => {
  it('simulates 32 matches across all stages and checks feature utilization', () => {
    let p0Wins = 0, p1Wins = 0, draws = 0;
    let firstWins = 0, secondWins = 0;
    let totalTurns = 0, totalSac = 0, totalTrapsSet = 0, totalTrapsTrig = 0, totalLands = 0, totalMoves = 0, totalMasterAtks = 0;

    const matches = 32;
    for (let i = 0; i < matches; i++) {
      const stage = STAGES[i % STAGES.length];
      const first = (i % 2) as 0 | 1;
      const { state } = newGame({
        players: [
          { name: 'Player', masterId: 'kain', deck: STARTER_DECK },
          { name: stage.name, masterId: stage.masterId, deck: stage.deck, hp: stage.hp, manaBonus: stage.manaBonus },
        ],
        seed: 1000 + i * 37,
        first,
      });

      let guard = 0;
      while (state.winner === null && guard++ < 400) {
        const a = chooseAiAction(state, state.cur === 0 ? 'normal' : stage.difficulty, () => 0.42);
        const evs = applyAction(state, a, true);
        for (const e of evs) {
          if (e.kind === 'summon' && e.sacrificed.length > 0) totalSac++;
          if (e.kind === 'setTrap') totalTrapsSet++;
          if (e.kind === 'triggerTrap') totalTrapsTrig++;
          if (e.kind === 'landChange') totalLands++;
          if (e.kind === 'move') totalMoves++;
          if (e.kind === 'attack' && e.isMaster) totalMasterAtks++;
        }
      }
      if (state.winner === 0) p0Wins++;
      else if (state.winner === 1) p1Wins++;
      else draws++;
      if (state.winner === first) firstWins++;
      else if (state.winner === (1 - first)) secondWins++;
      totalTurns += state.turnNo;
    }

    const report = {
      matches,
      starterWinRate: `${Math.round((p0Wins / matches) * 100)}% (${p0Wins}W-${p1Wins}L-${draws}D)`,
      firstPlayerWinRate: `${Math.round((firstWins / Math.max(1, firstWins + secondWins)) * 100)}%`,
      avgTurns: +(totalTurns / matches).toFixed(1),
      avgSacrificesPerMatch: +(totalSac / matches).toFixed(2),
      avgTrapsSetPerMatch: +(totalTrapsSet / matches).toFixed(2),
      avgTrapsTriggeredPerMatch: +(totalTrapsTrig / matches).toFixed(2),
      avgLandsPerMatch: +(totalLands / matches).toFixed(2),
      avgMovesPerMatch: +(totalMoves / matches).toFixed(2),
      avgMasterAtksPerMatch: +(totalMasterAtks / matches).toFixed(2),
    };
    console.log('\n[TELEMETRY]', JSON.stringify(report, null, 2));
    expect(draws).toBeLessThan(matches / 4);
    expect(totalSac).toBeGreaterThan(0);
    expect(totalTrapsTrig).toBeGreaterThan(0);
  });
});
