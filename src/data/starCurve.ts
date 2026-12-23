/**
 * The star curve (balance stage 3, user decision): rivals show low-star cards first, and ★★★ and boss-class ★★★★ cards
 * appear for the first time at planned points, so the player keeps meeting cards they had not seen ("이런 카드도 있었네").
 * Card grades (일반~전설) grow separately (the stage-2 "half speed" curve).
 */
import { COLLECTIBLE_CARDS, getCard } from './cards';
import { baseId, gradeOf, withGrade } from './grades';
import type { CardDef, Rarity } from '../types';

/** Most cards of each star a rival deck may hold. Stars not listed are unlimited (★ always is). */
export interface StarCap {
  R: number;
  SR: number;
  UR: number;
}

export const OPEN_CAP: StarCap = { R: 24, SR: 24, UR: 24 };

const RANK: Record<Rarity, number> = { N: 1, R: 2, SR: 3, UR: 4 };

/**
 * Where each star first shows up in normal mode (see docs/BALANCE.md "별 등장 곡선").
 * tier = guardians already beaten; gate 1..15 (5 and 10 elite, 15 boss).
 */
export function landStarCap(tier: number, gate: number): StarCap {
  const boss = gate === 15;
  const elite = gate === 5 || gate === 10;
  if (tier === 0) {
    // First land: ★★ basics (Lv.2, lands) from the start, the first ★★★ at the gate-5 elite,
    // the first ★★★★ is the guardian's own card
    if (boss) return { R: 10, SR: 3, UR: 1 };
    if (gate < 5) return { R: 8, SR: 0, UR: 0 };
    if (gate === 5) return { R: 8, SR: 1, UR: 0 };
    if (gate < 10) return { R: 9, SR: 1, UR: 0 };
    return { R: 9, SR: 2, UR: 0 };
  }
  if (tier === 1) return boss ? { R: 12, SR: 4, UR: 1 } : elite ? { R: 11, SR: 3, UR: 0 } : { R: 10, SR: 2, UR: 0 };
  // From the third land the elites may bring a boss-class card too
  if (tier === 2) return boss ? { R: 12, SR: 5, UR: 1 } : elite ? { R: 12, SR: 4, UR: gate === 10 ? 1 : 0 } : { R: 12, SR: 3, UR: 0 };
  if (tier === 3) return boss ? { R: 14, SR: 6, UR: 2 } : elite ? { R: 13, SR: 5, UR: 1 } : { R: 12, SR: 4, UR: 0 };
  return boss ? { R: 24, SR: 8, UR: 2 } : elite ? { R: 14, SR: 6, UR: 1 } : { R: 13, SR: 5, UR: 0 };
}

/**
 * The border village: ★ cards and the ★★ basics every deck needs (Lv.2 creatures, lands) — every Lv.2 creature and
 * nearly every land is ★★ or more, so ★★ cannot wait. ★★★ waits for the first land.
 */
export function borderStarCap(gate: number): StarCap {
  if (gate <= 2) return { R: 6, SR: 0, UR: 0 };
  return { R: 8, SR: 0, UR: 0 };
}

/** The trial tower climbs the same curve: floor f is met around the matching point of the story. */
export function towerStarCap(floor: number, guardian: boolean): StarCap {
  if (floor <= 4) return { R: 8, SR: 0, UR: 0 };
  if (floor < 15) return guardian ? { R: 10, SR: 3, UR: 1 } : { R: 8, SR: 1, UR: 0 };
  if (floor < 30) return guardian ? { R: 12, SR: 5, UR: 1 } : { R: 12, SR: 3, UR: 0 };
  if (floor < 40) return guardian ? { R: 14, SR: 6, UR: 2 } : { R: 13, SR: 5, UR: 1 };
  return OPEN_CAP;
}

function capOf(cap: StarCap, r: Rarity): number {
  return r === 'N' ? 24 : cap[r];
}

/** A lower-star stand-in: same element (or neutral), same kind, nearest level and cost. Keeps the grade. */
function standIn(def: CardDef, maxRank: number, salt: number): CardDef | undefined {
  const tier = Math.min(def.tier ?? 1, 2);
  const fits = (c: CardDef) => RANK[c.rarity] <= maxRank && c.type === def.type && (c.type !== 'creature' || (c.tier ?? 1) === tier);
  const pools = [
    COLLECTIBLE_CARDS.filter(c => fits(c) && c.el === def.el),
    COLLECTIBLE_CARDS.filter(c => fits(c) && c.el === 'neutral'),
  ];
  for (const pool of pools) {
    if (!pool.length) continue;
    const best = Math.min(...pool.map(c => Math.abs(c.cost - def.cost)));
    const near = pool.filter(c => Math.abs(c.cost - def.cost) === best);
    return near[salt % near.length];
  }
  return undefined;
}

/**
 * Keeps a rival deck within the star cap: the highest-star cards beyond the cap are swapped for lower-star cards.
 * `keep` names cards that stay whatever the cap (a guardian's own signature card).
 */
export function capStars(deck: string[], cap: StarCap, keep: string[] = []): string[] {
  const out = deck.slice();
  const count: Record<Rarity, number> = { N: 0, R: 0, SR: 0, UR: 0 };
  // Kept cards and lower stars are counted first, so the cut falls on the extra high-star copies
  const order = out
    .map((id, i) => ({ id, i, r: getCard(id).rarity, k: keep.includes(baseId(id)) }))
    .sort((a, b) => Number(b.k) - Number(a.k) || RANK[a.r] - RANK[b.r] || a.i - b.i);
  for (const { id, i, r, k } of order) {
    if (k || count[r] < capOf(cap, r)) {
      count[r]++;
      continue;
    }
    // The highest lower star with room and a stand-in; failing that, the lowest star that has a stand-in
    // (a ★★ over its limit is better than a ★★★ too early: every Lv.2 creature is ★★ or more)
    const STARS: Rarity[] = ['N', 'R', 'SR', 'UR'];
    let alt: CardDef | undefined;
    for (let rank = RANK[r] - 1; rank >= 1 && !alt; rank--) {
      if (count[STARS[rank - 1]] < capOf(cap, STARS[rank - 1])) alt = standIn(getCard(id), rank, i + id.length);
    }
    for (let rank = 1; rank < RANK[r] && !alt; rank++) alt = standIn(getCard(id), rank, i + id.length);
    if (!alt) continue;
    out[i] = withGrade(alt.id, gradeOf(id));
    count[alt.rarity]++;
  }
  return out;
}

/** Star mix of a deck, for checks and the docs: [★, ★★, ★★★, ★★★★] */
export function starMix(deck: string[]): [number, number, number, number] {
  const m: [number, number, number, number] = [0, 0, 0, 0];
  for (const id of deck) m[RANK[getCard(id).rarity] - 1]++;
  return m;
}
