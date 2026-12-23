/** Stage 1 experiments: VARIANT env picks a set of in-memory card/deck patches; prints per-hero win rates. */
import { it } from 'vitest';
import { getCard, MASTERS } from '../../src/data/cards';
import { ci95, HERO_IDS, HERO_STARTERS, pct, runMatch, type HeroId } from './simCore';

type Patch = () => () => void;
const stat = (id: string, f: Record<string, unknown>): Patch => () => {
  const c = getCard(id) as any; const old: Record<string, unknown> = {};
  for (const k of Object.keys(f)) { old[k] = c[k]; c[k] = f[k]; }
  return () => { for (const k of Object.keys(old)) c[k] = old[k]; };
};
const deck = (h: HeroId, from: string[], to: string[]): Patch => () => {
  const d = HERO_STARTERS[h]; const old = d.slice();
  for (let i = 0; i < from.length; i++) { const j = d.indexOf(from[i]); if (j >= 0) d[j] = to[i]; }
  return () => { d.splice(0, d.length, ...old); };
};
const master = (h: HeroId, f: Record<string, unknown>): Patch => () => {
  const m = MASTERS[h] as any; const old: any = {};
  for (const k of Object.keys(f)) { old[k] = m[k]; m[k] = f[k]; }
  return () => Object.assign(m, old);
};

const V: Record<string, Patch[]> = {
  base: [],
  noxA: [stat('d_lantern_wraith', { cost: 2 }), stat('d_skeleton', { hp: 3 }), stat('d_bone_pawn', { atk: 2 })],
  noxB: [stat('d_lantern_wraith', { cost: 2 }), stat('d_bone_pawn', { atk: 2 }), stat('d_skeleton', { atk: 3 })],
  knightHp4: [stat('f_knight', { hp: 4 })],
  roanSwap: [deck('roan', ['f_knight', 'f_knight'], ['n_scout', 'g_archer'])],
  mirror3: [stat('l_trap_mirror', { cost: 3 })],
  lland1: [() => stat('l_land', { landFx: { ...(getCard('l_land') as any).landFx, allyHpBonus: 1 } })()],
  gland1: [() => stat('g_land', { landFx: { ...(getCard('g_land') as any).landFx, allyHpBonus: 1 } })()],
  form2: [stat('l_formation', { cost: 2 })],
  kainFix: [stat('f_cerberus', { hp: 6 }), stat('f_vanguard', { hp: 4 })],
  seraHp31: [master('sera', { hp: 31 })],
  seraHp30: [master('sera', { hp: 30 })],
  chloeHp33: [master('chloe', { hp: 33 })],
};

it('variants', () => {
  const names = (process.env.VARIANT ?? 'base').split(',');
  const PER = Number(process.env.SIM_PER ?? 10);
  const undo = names.flatMap(n => (V[n] ?? (() => { throw new Error('no variant ' + n); })()).map(p => p()));
  let seed = Number(process.env.SEED ?? 4040), firstW = 0, dec = 0, rounds = 0, n = 0;
  const w: Record<string, number> = {}, t: Record<string, number> = {};
  for (const a of HERO_IDS) for (const b of HERO_IDS) for (const first of [0, 1] as const) for (let k = 0; k < PER; k++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const r = runMatch({ p0: { name: 'A', masterId: a, deck: HERO_STARTERS[a] }, p1: { name: 'B', masterId: b, deck: HERO_STARTERS[b] }, seed, first, diff0: (process.env.DIFF as any) ?? 'normal', diff1: (process.env.DIFF as any) ?? 'normal' });
    n++; rounds += r.rounds;
    if (r.winner === null) continue;
    dec++; if (r.winner === first) firstW++;
    if (a !== b) for (const s of [0, 1] as const) { const h = s ? b : a; t[h] = (t[h] ?? 0) + 1; if (r.winner === s) w[h] = (w[h] ?? 0) + 1; }
  }
  undo.reverse().forEach(u => u());
  console.log(`[VAR ${names.join('+')}] n=${n} first ${pct(firstW, dec)}±${ci95(firstW, dec)} rounds ${(rounds / n).toFixed(2)} | ` + HERO_IDS.map(h => `${h} ${pct(w[h] ?? 0, t[h])}`).join(' '));
});
