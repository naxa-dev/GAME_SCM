/**
 * Balance stage 1: hero starter decks against each other, no equipment, no hero levels.
 * Run: npx vitest run -c vitest.sim.config.ts tests/sim/stage1.sim.ts --reporter=verbose --silent=false
 */
import { it } from 'vitest';
import { MASTERS } from '../../src/data/cards';
import { ci95, HERO_IDS, HERO_STARTERS, pct, runMatch } from './simCore';

const PER = Number(process.env.SIM_PER ?? 30); // matches per ordered pair per first-player value

it('stage1 round robin', () => {
  let n = 0, firstW = 0, draws = 0, rounds: number[] = [], maxT = 0, comeback = 0, decided = 0;
  const heroW: Record<string, number> = {}, heroN: Record<string, number> = {}, heroFirstW: Record<string, number> = {}, heroFirstN: Record<string, number> = {};
  const use = { sac: 0, trapSet: 0, trapTrig: 0, land: 0, move: 0, masterAtk: 0, spell: 0, skill: 0, ult: 0, redraw: 0 };
  let seed = 20261223;
  for (const a of HERO_IDS) for (const b of HERO_IDS) for (const first of [0, 1] as const) for (let k = 0; k < PER; k++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const r = runMatch({ p0: { name: 'A', masterId: a, deck: HERO_STARTERS[a] }, p1: { name: 'B', masterId: b, deck: HERO_STARTERS[b] }, seed, first, diff0: (process.env.DIFF as any) ?? 'normal', diff1: (process.env.DIFF as any) ?? 'normal' });
    n++; rounds.push(r.rounds);
    if (r.state.turnNo >= 70) maxT++;
    for (const s of [0, 1] as const) for (const key of Object.keys(use) as (keyof typeof use)[]) use[key] += r.use[s][key];
    if (r.winner === null) { draws++; continue; }
    decided++;
    if (r.winner === first) firstW++;
    if (r.loserMaxLead >= 5) comeback++;
    const ids = [a, b];
    for (const s of [0, 1] as const) {
      if (a === b) continue;
      const h = ids[s]; heroN[h] = (heroN[h] ?? 0) + 1; if (r.winner === s) heroW[h] = (heroW[h] ?? 0) + 1;
    }
    const fh = ids[first]; heroFirstN[fh] = (heroFirstN[fh] ?? 0) + 1; if (r.winner === first) heroFirstW[fh] = (heroFirstW[fh] ?? 0) + 1;
  }
  rounds.sort((x, y) => x - y);
  const q = (p: number) => rounds[Math.floor(p * (rounds.length - 1))];
  const out: any = {
    matches: n, draws, maxTurnGames: maxT,
    firstWin: `${pct(firstW, decided)}% ±${ci95(firstW, decided)}`,
    rounds: { avg: +(rounds.reduce((s, x) => s + x, 0) / n).toFixed(2), p10: q(0.1), p50: q(0.5), p90: q(0.9) },
    comebackFrom5HpBehind: `${pct(comeback, decided)}%`,
    perMatchUse: Object.fromEntries(Object.entries(use).map(([k, v]) => [k, +(v / n).toFixed(2)])),
    hero: Object.fromEntries(HERO_IDS.map(h => [`${h}(${MASTERS[h].el})`, `${pct(heroW[h] ?? 0, heroN[h])}% ±${ci95(heroW[h] ?? 0, heroN[h])} | first ${pct(heroFirstW[h] ?? 0, heroFirstN[h])}%`])),
  };
  console.log('[STAGE1]', JSON.stringify(out, null, 1));
});
