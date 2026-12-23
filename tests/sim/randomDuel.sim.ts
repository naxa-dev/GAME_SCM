/** Balance stage 5: the free duel's random-deck mode — both sides get buildRandomDuelDeck decks; the AI must play them sensibly. */
import { it } from 'vitest';
import { COLLECTIBLE_CARDS } from '../../src/data/cards';
import { buildRandomDuelDeck } from '../../src/data/skirmish';
import { HERO_IDS, mulberry, pct, runMatch } from './simCore';

it('random duel decks', () => {
  const pool = COLLECTIBLE_CARDS.filter(c => c.rarity !== 'UR' && c.id !== 'd_stag').map(c => c.id);
  let n = 0, fw = 0, rounds = 0, draws = 0, sac = 0;
  for (let k = 0; k < Number(process.env.SIM_N ?? 360); k++) {
    const rng = mulberry(5000 + k);
    const a = HERO_IDS[k % 6], b = HERO_IDS[(k * 5 + 1) % 6];
    const first = (k % 2) as 0 | 1;
    const r = runMatch({
      p0: { name: 'A', masterId: a, deck: buildRandomDuelDeck(pool, 1, rng) },
      p1: { name: 'B', masterId: b, deck: buildRandomDuelDeck(pool, 1, rng) },
      seed: 7000 + k, first,
    });
    n++; rounds += r.rounds; sac += r.use[0].sac + r.use[1].sac;
    if (r.winner === null) draws++; else if (r.winner === first) fw++;
  }
  console.log(`[RANDOM DUEL] n=${n} first ${pct(fw, n - draws)}% draws ${draws} rounds ${(rounds / n).toFixed(1)} sac/game ${(sac / n).toFixed(2)}`);
});
