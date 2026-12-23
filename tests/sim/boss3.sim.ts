/**
 * User decision (stage 3): boss (UR, Lv.3) cards up to 3 per deck, each needing sacrifices worth 3.
 * Checks a starter deck carrying 3 copies of its element's boss card against plain starters, and first-player fairness.
 * Env: URN = boss copies (default 3), SIM_PER.
 */
import { it } from 'vitest';
import { getCard } from '../../src/data/cards';
import { ci95, HERO_IDS, HERO_STARTERS, pct, runMatch, type HeroId } from './simCore';

const UR: Record<HeroId, string> = { kain: 'f_dragon', sera: 'l_seraph', nox: 'd_demon', roan: 'f_surt', erin: 'g_treant', chloe: 'w_leviathan' };

function withBoss(h: HeroId, n: number): string[] {
  const d = HERO_STARTERS[h].slice();
  // replace the n cheapest non-creature-or-Lv.1 slots from the end (keep at least 4 Lv.1 creatures)
  let put = 0;
  for (let i = d.length - 1; i >= 0 && put < n; i--) {
    const c = getCard(d[i]);
    if (c.type === 'creature' && (c.tier ?? 1) === 2) { d[i] = UR[h]; put++; }
  }
  return d;
}

it('boss x3 decks', () => {
  const n = Number(process.env.URN ?? 3);
  const PER = Number(process.env.SIM_PER ?? 10);
  let seed = 31337, bw = 0, bt = 0, fw = 0, ft = 0, summoned = 0, games = 0;
  const per: Record<string, [number, number]> = {};
  for (const a of HERO_IDS) for (const b of HERO_IDS) for (const first of [0, 1] as const) for (let k = 0; k < PER; k++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    // boss deck (side 0) vs plain starter (side 1)
    const r = runMatch({ p0: { name: 'A', masterId: a, deck: withBoss(a, n) }, p1: { name: 'B', masterId: b, deck: HERO_STARTERS[b] }, seed, first });
    games++; summoned += r.played[0].filter(id => id === UR[a]).length;
    if (r.winner !== null) { bt++; if (r.winner === 0) bw++; per[a] = per[a] ?? [0, 0]; per[a][1]++; if (r.winner === 0) per[a][0]++; }
    // boss deck mirror for first-player fairness
    const m = runMatch({ p0: { name: 'A', masterId: a, deck: withBoss(a, n) }, p1: { name: 'B', masterId: b, deck: withBoss(b, n) }, seed: seed ^ 77, first });
    if (m.winner !== null) { ft++; if (m.winner === first) fw++; }
  }
  console.log(`[BOSS${n}] vs starter ${pct(bw, bt)}±${ci95(bw, bt)} | boss summons/game ${(summoned / games).toFixed(2)} | mirror first ${pct(fw, ft)}±${ci95(fw, ft)} | ` +
    HERO_IDS.map(h => `${h} ${pct(per[h][0], per[h][1])}`).join(' '));
});
