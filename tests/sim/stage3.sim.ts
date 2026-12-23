/**
 * Balance stage 3: every PvE battle against the stage-2 baseline player (first try, no courage).
 * Env: SET=world|hard|tower|daily|skirmish (comma list), N=matches per battle, FILTER=regex on label,
 *      HERO=roan (baseline hero; a comma list averages heroes, N matches each), OUT=path for JSON lines.
 * Run: npx vitest run -c vitest.sim.config.ts tests/sim/stage3.sim.ts --reporter=verbose --silent=false
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { baselinePlayer, progressFor } from './baseline';
import { battleLabel, listBattles, runBattle, setupBattle, type Battle } from './gateHarness';
import { ci95, pct, type HeroId } from './simCore';

const kindOf = (b: Battle) => (b.kind === 'world' ? (b.hard ? 'hard' : 'world') : b.kind);

it('stage3 battles', () => {
  const sets = (process.env.SET ?? 'world').split(',');
  const N = Number(process.env.N ?? 40);
  const re = process.env.FILTER ? new RegExp(process.env.FILTER) : null;
  const heroes = (process.env.HERO ?? 'roan').split(',') as HeroId[];
  const out = process.env.OUT;
  if (out) writeFileSync(out, '');
  const battles = listBattles().filter(b => sets.includes(kindOf(b)) && (!re || re.test(battleLabel(b))));
  for (const b of battles) {
    let w = 0, turns = 0;
    let setup = setupBattle(b, baselinePlayer(b, heroes[0]));
    for (const hero of heroes) {
      const player = baselinePlayer(b, hero);
      setup = setupBattle(b, player);
      for (let k = 0; k < N; k++) {
        const r = runBattle(setup, player, 900001 + k * 7919);
        if (r.winner === 0) w++;
        turns += r.turnNo;
      }
    }
    const p = progressFor(b);
    const row = {
      label: battleLabel(b), win: pct(w, N * heroes.length), ci: ci95(w, N * heroes.length), n: N * heroes.length, rounds: +(turns / N / heroes.length / 2).toFixed(1),
      boss: setup.isBossStage, ai: setup.difficulty, hp: setup.players[1].hp, mana: setup.players[1].manaBonus,
      pGrade: +p.grade.toFixed(2), pLv: p.level, twist: setup.twist?.kind ?? '', enemy: setup.enemyName,
    };
    console.log('[S3]', JSON.stringify(row));
    if (out) appendFileSync(out, JSON.stringify(row) + '\n');
  }
});
