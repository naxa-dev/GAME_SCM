/**
 * The stage-2 baseline player (docs/BALANCE.md "확정 기준선"): what an average player has at each point of the game.
 * Stage 3 measures every battle against this player; stage 5 makes the reward flow reach it on time.
 */
import { raiseDeck } from '../../src/data/gates';
import type { Battle, Player } from './gateHarness';
import { HERO_STARTERS, type HeroId } from './simCore';

/** Checkpoints: border clear, guardians 1-5, constellation clear (normal mode). */
export const BASE_GRADE = [1.15, 1.45, 1.75, 2.05, 2.35, 2.65, 2.9];
export const BASE_LEVEL = [3, 6, 8, 10, 10, 10, 10];
/** 검은 촛불: border clear, guardians 1-5, constellation clear */
export const HARD_GRADE = [3.0, 3.15, 3.3, 3.45, 3.6, 3.75, 4.0];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Gear = { head: string; armor: string; weapon: string };
const EL_OF: Record<HeroId, string> = { kain: 'fire', erin: 'forest', chloe: 'water', sera: 'light', nox: 'dark', roan: '' };
const NEUTRAL: Gear = { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' };

const NONE: Gear = { head: '', armor: '', weapon: '' };

/**
 * Gear is bought since 12/24: nothing on in the border (guardians -1), two plain pieces in the first land, the plain set after
 * guardian 1; own-element 2 pieces from guardian 2; full own set from guardian 4. Roan keeps neutral.
 */
export function baseGear(hero: HeroId, guardians: number): Gear {
  if (guardians < 0) return NONE;
  if (guardians === 0) return { ...NEUTRAL, head: '' };
  const el = EL_OF[hero];
  if (!el || guardians < 2) return NEUTRAL;
  if (guardians < 4) return { head: `eq_head_${el}`, armor: `eq_armor_${el}`, weapon: NEUTRAL.weapon };
  return { head: `eq_head_${el}`, armor: `eq_armor_${el}`, weapon: `eq_weapon_${el}` };
}

export interface Progress {
  /** average deck grade (1..5) */
  grade: number;
  level: number;
  guardians: number;
}

/** Where a battle sits on the baseline curve (the player as they first reach it). */
export function progressFor(b: Battle): Progress {
  if (b.kind === 'world') {
    const [pre, noStr] = b.stageId.split('_');
    const no = Number(noStr);
    const curve = b.hard ? HARD_GRADE : BASE_GRADE;
    const lvl = (i: number) => (b.hard ? 10 : BASE_LEVEL[i]);
    if (pre === 'border') {
      const t = (no - 1) / 5;
      return { grade: lerp(b.hard ? 2.9 : 1.0, curve[0], t), level: b.hard ? 10 : Math.round(lerp(1, 3, t)), guardians: b.hard ? 5 : -1 };
    }
    if (pre === 'star') {
      const t = (no - 1) / 5;
      return { grade: lerp(curve[5], curve[6], t), level: 10, guardians: 5 };
    }
    // elemental land: tier guardians already beaten, gate no 1..15 moves towards the next checkpoint
    const t = (no - 1) / 15;
    return { grade: lerp(curve[b.tier], curve[b.tier + 1], t), level: Math.round(lerp(lvl(b.tier), lvl(b.tier + 1), t)), guardians: b.hard ? 5 : b.tier };
  }
  if (b.kind === 'tower') {
    // stage 2: a tower floor f is met with GE ≈ 0.3 + 0.075f → mapped onto the deck grade of the same checkpoint
    const ge = 0.3 + 0.075 * b.floor;
    const GE = [0.45, 0.95, 1.35, 1.85, 2.2, 2.5, 2.75, 3.3, 3.85, 4.05];
    const GR = [1.15, 1.45, 1.75, 2.05, 2.35, 2.65, 2.9, 3.45, 4.0, 4.1];
    let i = 0;
    while (i < GE.length - 2 && ge > GE[i + 1]) i++;
    const grade = Math.min(4.3, lerp(GR[i], GR[i + 1], (ge - GE[i]) / (GE[i + 1] - GE[i])));
    const guardians = Math.min(5, i);
    return { grade, level: BASE_LEVEL[Math.min(6, i)], guardians };
  }
  if (b.kind === 'daily') {
    return { grade: lerp(BASE_GRADE[b.tier], BASE_GRADE[b.tier + 1], 0.5), level: BASE_LEVEL[b.tier], guardians: b.tier };
  }
  return { grade: BASE_GRADE[3], level: 10, guardians: 3 };
}

/** The baseline player for a battle: the hero's own starter deck raised to the curve's grade. */
export function baselinePlayer(b: Battle, hero: HeroId = 'roan'): Player {
  const p = progressFor(b);
  return {
    masterId: hero,
    // DECKOF=<hero> (sim experiments): play another hero's starter deck with this hero
    deck: raiseDeck(HERO_STARTERS[(process.env.DECKOF as HeroId) || hero], Math.max(0, p.grade - 1)),
    heroLevel: p.level,
    gear: baseGear(hero, p.guardians),
  };
}
