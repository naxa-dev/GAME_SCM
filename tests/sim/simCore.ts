/**
 * Shared balance-simulation core. Uses the real engine (newGame/applyAction) and the real AI (chooseAiAction).
 * Every match is deterministic for a given seed. Used by tests/sim/*.sim.ts and the balance stages in docs/BALANCE.md.
 */
import { chooseAiAction } from '../../src/ai/aiPlayer';
import { applyAction, newGame, type PlayerInit } from '../../src/engine/gameEngine';
import {
  STARTER_DECK,
  STARTER_DECK_FOREST,
  STARTER_DECK_FROST,
  STARTER_DECK_SPIRIT,
  STARTER_DECK_TACTICAL,
  STARTER_DECK_UNDEAD,
} from '../../src/data/stages';
import type { GameState, MasterDef } from '../../src/types';

export type HeroId = MasterDef['id'];
export type Difficulty = 'easy' | 'normal' | 'hard';

/** Each hero's own starter deck (same mapping as src/ui/screens.ts). */
export const HERO_STARTERS: Record<HeroId, string[]> = {
  kain: STARTER_DECK,
  sera: STARTER_DECK_SPIRIT,
  nox: STARTER_DECK_UNDEAD,
  roan: STARTER_DECK_TACTICAL,
  erin: STARTER_DECK_FOREST,
  chloe: STARTER_DECK_FROST,
};
export const HERO_IDS = Object.keys(HERO_STARTERS) as HeroId[];

/** Small seeded RNG for the AI's own noise, independent of the game RNG. */
export function mulberry(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface MatchStats {
  winner: 0 | 1 | null;
  first: 0 | 1;
  turnNo: number;
  rounds: number;
  hpLeft: [number, number];
  /** Per side: counts of feature use */
  use: { sac: number; trapSet: number; trapTrig: number; land: number; move: number; masterAtk: number; spell: number; skill: number; ult: number; redraw: number }[];
  /** Card ids played per side (creatures summoned + spells cast) */
  played: [string[], string[]];
  /** Largest HP lead the eventual loser had at any turn start (comeback measure) */
  loserMaxLead: number;
  state: GameState;
}

export interface MatchOpts {
  p0: PlayerInit;
  p1: PlayerInit;
  seed: number;
  first: 0 | 1;
  diff0?: Difficulty;
  diff1?: Difficulty;
  isBossStage?: boolean;
  guard?: number;
}

const blankUse = () => ({ sac: 0, trapSet: 0, trapTrig: 0, land: 0, move: 0, masterAtk: 0, spell: 0, skill: 0, ult: 0, redraw: 0 });

export function runMatch(o: MatchOpts): MatchStats {
  const { state } = newGame({ players: [o.p0, o.p1], seed: o.seed, first: o.first, isBossStage: o.isBossStage });
  const rng = mulberry(o.seed ^ 0x9e3779b9);
  const use = [blankUse(), blankUse()];
  const played: [string[], string[]] = [[], []];
  const lead = [0, 0];
  let guard = 0;
  let lastTurn = -1;
  const limit = o.guard ?? 600;
  while (state.winner === null && guard++ < limit) {
    if (state.turnNo !== lastTurn) {
      lastTurn = state.turnNo;
      const d = state.p[0].hp - state.p[1].hp;
      lead[0] = Math.max(lead[0], d);
      lead[1] = Math.max(lead[1], -d);
    }
    const side = state.cur;
    const a = chooseAiAction(state, side === 0 ? o.diff0 ?? 'normal' : o.diff1 ?? 'normal', rng);
    const evs = applyAction(state, a, true);
    for (const e of evs as any[]) {
      const s = (e.side ?? side) as 0 | 1;
      if (e.kind === 'summon') {
        if (e.sacrificed?.length > 0) use[s].sac++;
        if (e.cardId) played[s].push(e.cardId);
      }
      if (e.kind === 'setTrap') use[s].trapSet++;
      if (e.kind === 'triggerTrap') use[s].trapTrig++; // side = trap owner
      if (e.kind === 'landChange') use[s].land++;
      if (e.kind === 'move') use[s].move++;
      if (e.kind === 'attack' && e.isMaster) use[s].masterAtk++;
      if (e.kind === 'castSpell') {
        use[s].spell++;
        if (e.cardId) played[s].push(e.cardId);
      }
      if (e.kind === 'masterSkill') use[s].skill++;
      if (e.kind === 'masterUltimate') use[s].ult++;
      if (e.kind === 'redraw') use[s].redraw++;
    }
  }
  const w = state.winner as 0 | 1 | null;
  return {
    winner: w === 0 || w === 1 ? w : null,
    first: o.first,
    turnNo: state.turnNo,
    rounds: Math.ceil(state.turnNo / 2),
    hpLeft: [state.p[0].hp, state.p[1].hp],
    use,
    played,
    loserMaxLead: w === 0 ? lead[1] : w === 1 ? lead[0] : 0,
    state,
  };
}

export function pct(n: number, d: number): number {
  return d ? Math.round((n / d) * 1000) / 10 : 0;
}

/** Wilson 95% half-width in percentage points, to know whether a gap is noise. */
export function ci95(wins: number, n: number): number {
  if (!n) return 0;
  const p = wins / n;
  return Math.round(1.96 * Math.sqrt((p * (1 - p)) / n) * 1000) / 10;
}
