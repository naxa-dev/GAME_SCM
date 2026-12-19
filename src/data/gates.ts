/** What makes one gate feel different from the next: the rival's deck, a small twist, and how far along the player is. */
import { Grade, gradeOf, withGrade } from './grades';
import type { ElementType } from '../types';

export type DeckKind = 'rush' | 'wall' | 'trick';
type El = Exclude<ElementType, 'neutral'>;

/** Something already true when the fight begins, told to the player before it starts. */
export type GateTwist =
  | { kind: 'guard'; cardId: string; text: string } // the rival starts with a creature in front
  | { kind: 'ally'; cardId: string; text: string } // a creature joins the player
  | { kind: 'trap'; cardId: string; text: string } // the rival starts with a hidden trap
  | { kind: 'rich'; text: string } // both sides get one more soul every turn
  | { kind: 'quick'; text: string } // both start with less health
  | { kind: 'hand'; text: string } // both hold one more card
  | { kind: 'giant'; cardId: string; text: string }; // a big rival creature stands ready, but the rival is weaker

const PARTS: Record<El, { c: [string, string, string]; lv2: [string, string]; boss: string; spell: [string, string]; trap: [string, string]; land: string }> = {
  forest: { c: ['g_sprout', 'g_shroom', 'g_archer'], lv2: ['g_golem', 'g_beast'], boss: 'g_treant', spell: ['g_bloom', 'g_quake'], trap: ['g_trap_thorn', 'g_trap_bark'], land: 'g_land' },
  fire: { c: ['f_imp', 'f_wolf', 'f_mage'], lv2: ['f_knight', 'f_phoenix'], boss: 'f_dragon', spell: ['f_fireball', 'f_meteor'], trap: ['f_trap_mine', 'f_trap_ember'], land: 'f_land' },
  water: { c: ['w_slime', 'w_crab', 'w_siren'], lv2: ['w_glacier', 'w_knight'], boss: 'w_leviathan', spell: ['w_icebolt', 'w_blizzard'], trap: ['w_trap_ice', 'w_trap_counter'], land: 'w_land' },
  light: { c: ['l_wisp', 'l_cleric', 'l_griffin'], lv2: ['l_paladin', 'l_valkyrie'], boss: 'l_seraph', spell: ['l_ray', 'l_bless'], trap: ['l_trap_mirror', 'l_trap_revive'], land: 'l_land' },
  dark: { c: ['d_bat', 'd_skeleton', 'd_assassin'], lv2: ['d_vampire', 'd_reaper'], boss: 'd_demon', spell: ['d_drain', 'd_destroy'], trap: ['d_trap_curse', 'd_trap_abyss'], land: 'd_land' },
};

const times = (id: string, n: number) => Array.from({ length: n }, () => id);

/** 24 cards. Rush floods the board, wall stands behind big bodies, trick lays traps and shoots from the back. */
export function gateDeck(el: El, kind: DeckKind): string[] {
  const p = PARTS[el];
  const [a, b, c] = p.c;
  if (kind === 'rush')
    return [...times(a, 3), ...times(b, 3), ...times(c, 2), ...times('n_merc', 3), ...times(p.lv2[0], 2), ...times(p.lv2[1], 2), 'n_captain', ...times(p.spell[0], 3), p.spell[1], ...times('n_scroll', 2), p.trap[0], p.land];
  if (kind === 'wall')
    return [...times(a, 3), ...times(b, 3), ...times(c, 3), ...times('n_merc', 2), ...times(p.lv2[0], 3), p.lv2[1], p.boss, p.spell[0], ...times(p.spell[1], 2), ...times(p.trap[1], 2), 'n_elixir', ...times(p.land, 2)];
  return [...times(a, 3), ...times(b, 2), ...times(c, 3), 'n_merc', ...times(p.lv2[0], 2), p.lv2[1], ...times(p.spell[0], 2), p.spell[1], ...times(p.trap[0], 3), ...times(p.trap[1], 3), p.land, ...times('n_scroll', 2)];
}

/** Which of a land's three rivals waits at each gate; 5, 10 and 15 have their own */
export const RIVAL_AT = [0, 1, 2, 0, -1, 2, 0, 1, 2, -1, 1, 0, 2, 1, -1];

/** Raises cards evenly through the deck: 0 = all common, 1 = all one grade up, 0.5 = every other card. */
export function raiseDeck(deck: string[], power: number): string[] {
  return deck.map((id, i) => withGrade(id, Math.max(1, Math.min(5, 1 + Math.floor(power + ((i * 0.618034) % 1)))) as Grade));
}

/** Which grades each difficulty may field. Easy stays common/uncommon, normal tops out at rare. */
export const GRADE_BAND: Record<'easy' | 'normal' | 'hard', [Grade, Grade]> = { easy: [1, 2], normal: [1, 3], hard: [1, 5] };

/** How many of a hard rival's cards are lifted to hero grade: 1 at the first hard gate, up to 4. */
export function hardLifts(step: number): number {
  return step < 14 ? 0 : Math.min(4, 1 + Math.floor((step - 14) / 4));
}

/**
 * Hard gates keep the deck's usual grades but lift its biggest cards (the ones the rival is built around)
 * to hero grade, so the player meets 영웅 and, at the last guardians, 전설 cards. `cost` gives each card's price.
 */
export function bandDeck(deck: string[], difficulty: 'easy' | 'normal' | 'hard', step: number, boss: boolean, cost: (id: string) => number): string[] {
  const [lo, hi] = GRADE_BAND[difficulty];
  const out = deck.map(id => withGrade(id, Math.max(lo, Math.min(hi, gradeOf(id))) as Grade));
  if (difficulty !== 'hard') return out;
  const lifts = hardLifts(step);
  const order = out.map((_id, i) => i).sort((a, b) => cost(out[b]) - cost(out[a]) || a - b);
  order.slice(0, lifts).forEach((i, k) => {
    const top = boss && step >= 24 && k === 0 ? 5 : 4;
    out[i] = withGrade(out[i], Math.max(gradeOf(out[i]), top) as Grade);
  });
  return out;
}

/** Gates 1, 2, 5, 10 and 15 are plain fights; the others each bring one twist. */
export function gateTwist(el: El, no: number): GateTwist | undefined {
  const p = PARTS[el];
  const order: GateTwist[] = [
    { kind: 'ally', cardId: 'n_merc', text: '떠돌이 용병이 함께 싸워 줘요' },
    { kind: 'trap', cardId: p.trap[0], text: '상대가 함정 하나를 미리 놓았어요' },
    { kind: 'guard', cardId: p.c[0], text: '상대의 생물 하나가 먼저 나와 있어요' },
    { kind: 'rich', text: '둘 다 차례마다 소울을 하나 더 받아요' },
    { kind: 'hand', text: '둘 다 카드를 한 장 더 들고 싸워요' },
    { kind: 'giant', cardId: el === 'light' ? 'n_captain' : p.lv2[0], text: '큰 생물이 먼저 나와 있어요. 대신 상대 체력이 낮아요' },
    { kind: 'quick', text: '짧은 승부! 둘 다 체력이 낮아요' },
  ];
  const slot = [3, 4, 6, 7, 8, 9, 11, 12, 13, 14].indexOf(no);
  if (slot < 0) return undefined;
  const turn = (['forest', 'fire', 'water', 'light', 'dark'] as El[]).indexOf(el);
  return order[(slot + turn) % order.length];
}

export const KIND_TEXT: Record<DeckKind, string> = {
  rush: '작은 생물로 빠르게 몰아쳐요',
  wall: '큰 생물을 세우고 버텨요',
  trick: '함정과 마법을 많이 써요',
};

/**
 * The five lands can be visited in any order, so strength follows how many guardians already fell (tier 0-4),
 * not which land it is.
 */
export interface GateTuning {
  hp: number;
  power: number;
  difficulty: 'easy' | 'normal' | 'hard';
  manaBonus: number;
}

export const GATE_CURVE = {
  hp: [22, 24, 25, 26, 28, 28, 29, 30, 30, 31, 31, 32, 32, 33, 34],
  /** Extra health and card grades for each guardian already beaten */
  tierHp: 0.5,
  powerPerGate: 0.035,
  powerPerTier: 0.08,
  bossPower: 0,
  bossHp: 0,
  bossManaFromTier: 9,
};

export function tuneGate(no: number, tier: number): GateTuning {
  const c = GATE_CURVE;
  const boss = no === 15;
  const step = no + tier * 3;
  return {
    hp: c.hp[no - 1] + Math.round(tier * c.tierHp) + (boss ? c.bossHp : 0),
    power: (no - 1) * c.powerPerGate + tier * c.powerPerTier + (boss ? c.bossPower : 0),
    difficulty: step >= 14 ? 'hard' : step >= 3 ? 'normal' : 'easy',
    manaBonus: boss && tier >= c.bossManaFromTier ? 1 : 0,
  };
}
