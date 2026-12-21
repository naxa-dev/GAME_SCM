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
  light: { c: ['l_wisp', 'l_cleric', 'l_griffin'], lv2: ['l_paladin', 'l_valkyrie'], boss: 'l_seraph', spell: ['l_ray', 'l_bless'], trap: ['l_trap_sanctuary', 'l_trap_mirror'], land: 'l_land' },
  dark: { c: ['d_bat', 'd_skeleton', 'd_assassin'], lv2: ['d_vampire', 'd_reaper'], boss: 'd_demon', spell: ['d_drain', 'd_destroy'], trap: ['d_trap_curse', 'd_trap_abyss'], land: 'd_land' },
};

/** 120종 카드풀 기반 속성×전략별 24장 시그니처 덱 (전부 24장, UR 종별 최대 1장, 포격/기습/돌격/속박/유언 반영) */
const ELEMENT_KIND_DECKS: Record<El, Record<DeckKind, string[]>> = {
  forest: {
    rush: [
      'g_sprout', 'g_sprout', 'g_shroom', 'g_shroom', 'g_wolf', 'g_wolf', 'g_wolf',
      'g_drake', 'g_drake', 'g_mantis', 'g_mantis', 'n_scout',
      'g_panther', 'g_panther', 'g_beast', 'n_raider',
      'g_bloom', 'g_bloom', 'g_briar_seed', 'g_briar_seed',
      'g_trap_thorn', 'g_land_mire', 'n_scroll', 'n_scroll',
    ],
    wall: [
      'g_sprout', 'g_sprout', 'g_sprout', 'g_shroom', 'g_shroom',
      'g_warden', 'g_warden', 'g_warden', 'g_archer', 'n_shifter', 'n_shifter',
      'g_golem', 'g_golem', 'g_lindwurm', 'g_lindwurm', 'g_treant',
      'g_bloom', 'g_quake', 'g_quake', 'g_trap_bark', 'g_trap_bark', 'n_elixir', 'g_land', 'g_land',
    ],
    trick: [
      'g_sprout', 'g_sprout', 'g_shroom', 'g_shroom', 'g_shroom',
      'g_wolf', 'g_archer', 'g_archer', 'g_mantis', 'g_mantis',
      'g_golem', 'g_golem', 'g_panther', 'g_beast',
      'g_briar_seed', 'g_briar_seed', 'g_quake', 'g_nature_wrath',
      'g_trap_thorn', 'g_trap_thorn', 'g_trap_bark', 'g_trap_spore', 'g_land_mire', 'n_scroll',
    ],
  },
  fire: {
    rush: [
      'f_imp', 'f_imp', 'f_whelp', 'f_whelp', 'f_wolf', 'f_wolf', 'f_wolf',
      'f_vanguard', 'f_vanguard', 'f_vanguard', 'n_merc', 'n_merc',
      'f_knight', 'f_knight', 'f_wyvern', 'f_cerberus', 'n_raider',
      'f_fireball', 'f_fireball', 'f_charge_cmd', 'f_charge_cmd',
      'f_trap_caltrop', 'f_land_arena', 'n_scroll',
    ],
    wall: [
      'f_imp', 'f_imp', 'f_whelp', 'f_whelp', 'f_vanguard', 'f_vanguard',
      'f_cinder', 'f_cinder', 'f_mage', 'n_shifter', 'n_shifter',
      'f_knight', 'f_knight', 'f_phoenix', 'f_cerberus', 'f_surt',
      'f_fireball', 'f_meteor', 'f_meteor', 'f_trap_ember', 'f_trap_ember', 'n_elixir', 'f_land', 'f_land',
    ],
    trick: [
      'f_imp', 'f_imp', 'f_whelp', 'f_cinder', 'f_cinder', 'f_cinder',
      'f_cannoneer', 'f_cannoneer', 'f_mage', 'f_mage',
      'f_wyvern', 'f_wyvern', 'f_phoenix', 'n_cannon',
      'f_fireball', 'f_fireball', 'f_detonate', 'f_detonate',
      'f_trap_mine', 'f_trap_mine', 'f_trap_caltrop', 'f_trap_ember', 'f_land', 'n_scroll',
    ],
  },
  water: {
    rush: [
      'w_slime', 'w_slime', 'w_pikeman', 'w_pikeman', 'w_pikeman',
      'w_acolyte', 'w_acolyte', 'w_undine', 'w_undine', 'w_wyrm', 'w_wyrm', 'n_merc',
      'w_knight', 'w_knight', 'w_kraken', 'n_captain',
      'w_icebolt', 'w_icebolt', 'w_riptide', 'w_riptide',
      'w_trap_undertow', 'w_land_trench', 'n_scroll', 'n_scroll',
    ],
    wall: [
      'w_slime', 'w_slime', 'w_crab', 'w_crab', 'w_crab',
      'w_pikeman', 'w_acolyte', 'w_siren', 'w_siren', 'n_shifter', 'n_shifter',
      'w_glacier', 'w_glacier', 'w_cannon', 'w_kraken', 'w_skadi',
      'w_icebolt', 'w_blizzard', 'w_shatter', 'w_trap_ice', 'w_trap_ice', 'n_elixir', 'w_land', 'w_land',
    ],
    trick: [
      'w_slime', 'w_slime', 'w_acolyte', 'w_acolyte', 'w_acolyte',
      'w_siren', 'w_siren', 'w_undine', 'w_undine', 'w_wyrm',
      'w_glacier', 'w_cannon', 'w_cannon', 'w_knight',
      'w_icebolt', 'w_riptide', 'w_blizzard', 'w_shatter',
      'w_trap_ice', 'w_trap_ice', 'w_trap_undertow', 'w_trap_counter', 'w_land_trench', 'n_scroll',
    ],
  },
  light: {
    rush: [
      'l_wisp', 'l_wisp', 'l_squire', 'l_squire', 'l_squire',
      'l_cherub', 'l_cherub', 'l_griffin', 'l_griffin', 'n_merc', 'n_merc',
      'l_paladin', 'l_pegasus', 'l_pegasus', 'l_valkyrie', 'n_captain',
      'l_formation', 'l_formation', 'l_ray', 'l_ray', 'l_bless',
      'l_trap_sanctuary', 'l_land_citadel', 'n_scroll',
    ],
    wall: [
      'l_wisp', 'l_wisp', 'l_squire', 'l_squire', 'l_cleric', 'l_cleric',
      'l_guard', 'l_guard', 'l_cannon', 'n_shifter', 'n_shifter',
      'l_paladin', 'l_paladin', 'l_valkyrie', 'l_archon', 'l_sol',
      'l_ray', 'l_bless', 'l_bless', 'l_trap_revive', 'l_trap_mirror', 'n_elixir', 'l_land', 'l_land',
    ],
    trick: [
      'l_wisp', 'l_wisp', 'l_cleric', 'l_cleric', 'l_cherub', 'l_cherub',
      'l_guard', 'l_cannon', 'l_cannon', 'l_griffin',
      'l_paladin', 'l_archon', 'l_archon', 'l_valkyrie',
      'l_formation', 'l_ray', 'l_judgement', 'l_judgement',
      'l_trap_sanctuary', 'l_trap_sanctuary', 'l_trap_mirror', 'l_trap_revive', 'l_land', 'n_scroll',
    ],
  },
  dark: {
    rush: [
      'd_bat', 'd_bat', 'd_bat', 'd_pact_imp', 'd_pact_imp', 'd_pact_imp',
      'd_assassin', 'd_assassin', 'd_assassin', 'n_scout', 'n_merc',
      'd_vampire', 'd_vampire', 'd_soul_usurer', 'n_raider',
      'd_drain', 'd_drain', 'd_abyss_contract',
      'd_trap_curse', 'd_trap_curse', 'd_trap_abyss', 'd_land_pact', 'n_scroll', 'n_scroll',
    ],
    wall: [
      'd_bat', 'd_bat', 'd_pact_imp', 'd_pact_imp', 'd_pact_imp',
      'd_assassin', 'd_assassin', 'n_scout', 'n_shifter', 'n_shifter',
      'd_vampire', 'd_vampire', 'd_vampire', 'd_soul_usurer', 'd_soul_usurer', 'd_demon',
      'd_drain', 'd_drain', 'd_abyss_contract',
      'd_trap_curse', 'd_trap_abyss', 'd_trap_abyss', 'd_land_pact', 'd_land_pact',
    ],
    trick: [
      'd_bone_pawn', 'd_bone_pawn', 'd_bone_pawn', 'd_skeleton', 'd_skeleton', 'd_skeleton',
      'd_grave_hound', 'd_grave_hound', 'd_lantern_wraith', 'd_lantern_wraith',
      'd_bone_knight', 'd_bone_knight', 'd_reaper', 'd_reaper',
      'd_soul_offering', 'd_soul_offering', 'd_destroy', 'd_destroy',
      'd_trap_grave', 'd_trap_grave', 'd_land', 'd_land', 'n_elixir', 'n_scroll',
    ],
  },
};

/** 24 cards. Rush floods the board, wall stands behind big bodies, trick lays traps and shoots from the back. */
export function gateDeck(el: El, kind: DeckKind): string[] {
  return ELEMENT_KIND_DECKS[el][kind].slice();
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
