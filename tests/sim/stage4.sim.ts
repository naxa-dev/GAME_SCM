/**
 * Balance stage 4: equipment and hero levels.
 *  S4MODE=fair  — hero starter decks, both sides wearing their own best set (roan: neutral) at Lv.10: first player and hero win rates.
 *  S4MODE=sets  — each element's 3-set worn by every hero vs the same hero with no gear (Lv.1, grade 1): points per set.
 *  S4MODE=levels — Lv.4/6/8/10 vs Lv.1, no gear.
 * Points = 100·log10(w/(1−w)) (stage-2 power scale). Env SIM_PER, SEED.
 */
import { it } from 'vitest';
import { playerEquip } from './gateHarness';
import { baseGear } from './baseline';
import { ci95, HERO_IDS, HERO_STARTERS, pct, runMatch, type HeroId } from './simCore';

const PER = Number(process.env.SIM_PER ?? 20);
const pts = (w: number, n: number) => Math.round(100 * Math.log10(Math.max(1e-3, w / n) / Math.max(1e-3, 1 - w / n)) * 10) / 10;
const gearOf = (el: string) =>
  el === 'neutral' ? { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' } : { head: `eq_head_${el}`, armor: `eq_armor_${el}`, weapon: `eq_weapon_${el}` };

function duel(eqA: (h: HeroId) => any, eqB: (h: HeroId) => any, seed0: number) {
  let seed = seed0, aw = 0, n = 0, fw = 0;
  const hw: Record<string, [number, number]> = {};
  for (const a of HERO_IDS) for (const b of HERO_IDS) for (const first of [0, 1] as const) for (let k = 0; k < PER; k++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const r = runMatch({ p0: { name: 'A', masterId: a, deck: HERO_STARTERS[a], equip: eqA(a) }, p1: { name: 'B', masterId: b, deck: HERO_STARTERS[b], equip: eqB(b) }, seed, first });
    if (r.winner === null) continue;
    n++; if (r.winner === 0) aw++; if (r.winner === first) fw++;
    if (a !== b) for (const s of [0, 1] as const) { const h = s ? b : a; hw[h] = hw[h] ?? [0, 0]; hw[h][1]++; if (r.winner === s) hw[h][0]++; }
  }
  return { aw, n, fw, hw };
}

it('stage4', () => {
  const mode = process.env.S4MODE ?? 'fair';
  const seed = Number(process.env.SEED ?? 20261226);
  if (mode === 'fair') {
    // S4GEAR=0 drops the gear, S4LV sets the hero level (default: own set at Lv.10)
    const lv = Number(process.env.S4LV ?? 10);
    const noGear = process.env.S4GEAR === '0';
    // S4ROAN=<element> dresses Roan (no element of his own) in that set instead of the neutral one
    const roanSet = process.env.S4ROAN;
    const gearFor = (h: HeroId) => (h === 'roan' && roanSet ? gearOf(roanSet) : baseGear(h, 5));
    const own = (h: HeroId) => playerEquip({ masterId: h, deck: [], gear: noGear ? undefined : gearFor(h), heroLevel: lv }, h);
    const r = duel(own, own, seed);
    console.log(`[S4 fair gear=${noGear ? 0 : 1} lv=${lv}] n=${r.n} first ${pct(r.fw, r.n)}±${ci95(r.fw, r.n)} | ` + HERO_IDS.map(h => `${h} ${pct(r.hw[h][0], r.hw[h][1])}`).join(' '));
  } else if (mode === 'sets') {
    for (const el of ['neutral', 'fire', 'water', 'forest', 'light', 'dark']) {
      const r = duel(h => playerEquip({ masterId: h, deck: [], gear: gearOf(el), heroLevel: 1 }, h), h => playerEquip({ masterId: h, deck: [], heroLevel: 1 }, h), seed);
      console.log(`[S4 set ${el}] ${pct(r.aw, r.n)}% → ${pts(r.aw, r.n)} pts (n=${r.n})`);
    }
  } else {
    for (const lv of [4, 6, 8, 10]) {
      const r = duel(h => playerEquip({ masterId: h, deck: [], heroLevel: lv }, h), h => playerEquip({ masterId: h, deck: [], heroLevel: 1 }, h), seed);
      console.log(`[S4 lv${lv}] ${pct(r.aw, r.n)}% → ${pts(r.aw, r.n)} pts (n=${r.n})`);
    }
  }
});
