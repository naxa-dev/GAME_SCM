/**
 * One gear piece (or a mix) against no gear, every hero, both sides on hero starter decks at Lv.1.
 * WEAR = names joined by ',' ; a name is slot letters + element, e.g. "h:fire", "w:dark", "h:fire+a:dark+w:water".
 * "none" is the control. Prints points (100·log10 odds) overall and win % per hero. Env SIM_PER (matches per pair and side), SEED.
 */
import { it } from 'vitest';
import { playerEquip } from './gateHarness';
import { HERO_IDS, HERO_STARTERS, pct, runMatch } from './simCore';

const PER = Number(process.env.SIM_PER ?? 20);
const BASE: Record<string, [string, string]> = { h: ['head', 'iron'], a: ['armor', 'leather'], w: ['weapon', 'steel'] };
const parse = (s: string) => {
  const g: Record<string, string> = { head: '', armor: '', weapon: '' };
  if (s !== 'none') for (const p of s.split('+')) {
    const [k, el] = p.split(':');
    const [slot, plain] = BASE[k];
    g[slot] = `eq_${slot}_${el === 'neutral' ? plain : el}`;
  }
  return g as { head: string; armor: string; weapon: string };
};

it('gear', () => {
  for (const name of (process.env.WEAR ?? 'h:neutral').split(',')) {
    const gear = parse(name);
    let seed = Number(process.env.SEED ?? 20261227), w = 0, n = 0;
    const hw: Record<string, [number, number]> = {};
    for (const a of HERO_IDS) for (const b of HERO_IDS) for (const first of [0, 1] as const) for (let k = 0; k < PER; k++) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      const r = runMatch({
        p0: { name: 'A', masterId: a, deck: HERO_STARTERS[a], equip: playerEquip({ masterId: a, deck: [], gear, heroLevel: 1 }, a) },
        p1: { name: 'B', masterId: b, deck: HERO_STARTERS[b], equip: playerEquip({ masterId: b, deck: [], heroLevel: 1 }, b) }, seed, first });
      if (r.winner === null) continue;
      n++; hw[a] = hw[a] ?? [0, 0]; hw[a][1]++;
      if (r.winner === 0) { w++; hw[a][0]++; }
    }
    const pts = 100 * Math.log10(w / n / (1 - w / n));
    console.log(`[gear] ${name.padEnd(34)} ${pts.toFixed(1).padStart(6)} pts  n=${n}  ` + HERO_IDS.map(h => `${h} ${pct(hw[h][0], hw[h][1])}`).join(' '));
  }
});
