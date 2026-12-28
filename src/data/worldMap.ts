import { COLLECTIBLE_CARDS, getCard } from './cards';

const cardCost = (id: string) => getCard(id).cost;
import { AGAIN } from './midScenes';
import { DeckKind, RIVAL_AT, gateDeck, GateTwist, gateTwist, KIND_TEXT, bandDeck, hardLifts, raiseDeck, tuneGate } from './gates';
import { Grade, gradeOf, GRADES, withGrade } from './grades';
import { borderStarCap, capStars, landStarCap } from './starCurve';
import type {
  BattleTelemetry,
  BossMove,
  ElementType,
  MasterDef,
  SaveData,
  StageDef,
  Star3Rule,
  TerrainId,
} from '../types';

export interface TerrainDef {
  id: TerrainId;
  name: string;
  el: ElementType;
  shortDesc: string;
  fullDesc: string;
}

export const TERRAIN_DEFS: Record<TerrainId, TerrainDef> = {
  border: {
    id: 'border',
    name: '국경 가도',
    el: 'neutral',
    shortDesc: '첫 차례에 둘 다 소울 +1',
    fullDesc: '첫 차례에 둘 다 소울을 하나 더 받아요',
  },
  forest: {
    id: 'forest',
    name: '신록의 숨결',
    el: 'forest',
    shortDesc: '차례마다 앞줄 체력 +1',
    fullDesc: '차례가 시작될 때 앞줄의 내 생물이 체력 1을 회복해요',
  },
  fire: {
    id: 'fire',
    name: '용암 열기',
    el: 'fire',
    shortDesc: '화염이 아닌 앞줄은 1 피해',
    fullDesc: '차례가 끝날 때 앞줄에서 화염이 아닌 생물은 1 피해를 받아요',
  },
  water: {
    id: 'water',
    name: '혹한의 빙원',
    el: 'water',
    shortDesc: '처음 부른 생물에게 보호막',
    fullDesc: '둘 다 처음 부르는 생물이 보호막을 받아요',
  },
  light: {
    id: 'light',
    name: '성광의 축복',
    el: 'light',
    shortDesc: '주인공 회복 +1',
    fullDesc: '주인공이 회복할 때마다 1씩 더 회복해요',
  },
  dark: {
    id: 'dark',
    name: '영혼 공명',
    el: 'dark',
    shortDesc: '생물이 쓰러지면 체력 +1',
    fullDesc: '생물이 쓰러질 때마다 지금 차례인 주인공이 체력 1을 회복해요 (한 차례에 두 번까지)',
  },
  constellation: {
    id: 'constellation',
    name: '성좌의 심판',
    el: 'light',
    shortDesc: '차례마다 소울 +1, 모든 생물 공격력 +1',
    fullDesc: '차례마다 소울을 하나 더 받고, 모든 생물의 공격력이 1 올라요',
  },
};

export interface WorldStageDef extends StageDef {
  regionId: string;
  stageNo: number;
  nodeKind: 'normal' | 'elite' | 'boss';
  terrain: TerrainId;
  star3Rule: Star3Rule;
  twist?: GateTwist;
  preVnId?: string;
  postVnId?: string;
  bossRewardCardId?: string;
  bossRewardEquipId?: string;
  bossRewardGems?: number;
  /** The deck before the star curve trimmed it (black candle and the tower start from this one) */
  fullDeck?: string[];
  /** The hero skill the black candle's rival uses, where the normal gate's is gentler */
  fullMasterId?: MasterDef['id'];
}

/** Each land guardian's own boss card: the first ★★★★ the player meets, kept whatever the star cap */
export const GUARDIAN_CARD: Record<Exclude<ElementType, 'neutral'>, string> = {
  forest: 'g_treant',
  fire: 'f_dragon',
  water: 'w_leviathan',
  light: 'l_seraph',
  dark: 'd_demon',
};

/**
 * The card a star chest gives in a mode. Normal mode uses the chest's own card (balance stage 5 lowered them:
 * border 일반/일반/고급, a land 일반/고급/희귀, the constellation 희귀/희귀/영웅); 검은 촛불 gives its own higher grades
 * instead of repeating the first run's card (a land 희귀/희귀/영웅, the border 희귀, the constellation 영웅/영웅/전설).
 */
export function chestRewardCard(chest: { id: string; rewardCardId: string }, hardMode: boolean): string {
  if (!hardMode) return chest.rewardCardId;
  const g: Grade = chest.id.startsWith('rc_star') ? (chest.id.endsWith('_15') ? 5 : 4) : chest.id.endsWith('_45') ? 4 : 3;
  return withGrade(chest.rewardCardId, g);
}

/** A guardian's card on its first defeat: 일반 in the first run (the ★★★★ card itself is the prize), 희귀 in 검은 촛불 */
export function bossRewardCard(stage: { bossRewardCardId?: string }, hardMode: boolean): string | undefined {
  return stage.bossRewardCardId ? withGrade(stage.bossRewardCardId, hardMode ? 3 : 1) : undefined;
}

export interface RegionStarRewardDef {
  id: string;
  reqStars: number;
  rewardGems: number;
  rewardGold: number;
  rewardCardId: string;
  titleBadge?: string;
}

export interface WorldRegionDef {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  el: ElementType;
  terrain: TerrainId;
  sceneKey: string;
  bossSprite: string;
  guardianName: string;
  mapX: number;
  mapY: number;
  connections: string[];
  starChests: RegionStarRewardDef[];
  stages: WorldStageDef[];
}

// =========================================================================
// THEMED DECK TEMPLATES FOR 7 REGIONS (Scaled by Stage Band & Grade!)
// =========================================================================

const BASE_ELEMENT_DECKS: Record<ElementType, string[]> = {
  neutral: [
    'n_merc', 'n_scout', 'n_scout', 'n_shifter', 'n_shifter', 'f_imp', 'f_vanguard', 'l_wisp', 'l_squire', 'g_sprout', 'w_slime', 'd_bat',
    'n_captain', 'n_captain', 'f_knight', 'l_paladin', 'g_golem',
    'f_fireball', 'l_bless', 'w_icebolt', 'n_scroll', 'n_trap_ambush', 'n_elixir', 'f_land',
  ],
  forest: [
    'g_sprout', 'g_sprout', 'g_shroom', 'g_shroom', 'g_wolf', 'g_wolf', 'g_drake', 'g_archer', 'g_mantis', 'g_warden',
    'g_golem', 'g_panther', 'g_beast', 'g_lindwurm', 'g_treant',
    'g_bloom', 'g_briar_seed', 'g_quake', 'g_nature_wrath',
    'g_trap_thorn', 'g_trap_bark', 'g_trap_spore', 'g_land', 'g_land_mire',
  ],
  fire: [
    'f_imp', 'f_imp', 'f_whelp', 'f_whelp', 'f_wolf', 'f_wolf', 'f_vanguard', 'f_cinder', 'f_cannoneer', 'f_mage',
    'f_knight', 'f_wyvern', 'f_phoenix', 'f_cerberus', 'f_dragon',
    'f_fireball', 'f_charge_cmd', 'f_meteor', 'f_detonate',
    'f_trap_mine', 'f_trap_caltrop', 'f_trap_ember', 'f_land', 'f_land_arena',
  ],
  water: [
    'w_slime', 'w_slime', 'w_crab', 'w_pikeman', 'w_acolyte', 'w_acolyte', 'w_siren', 'w_undine', 'w_wyrm',
    'w_glacier', 'w_cannon', 'w_knight', 'w_kraken', 'w_leviathan',
    'w_icebolt', 'w_riptide', 'w_blizzard', 'w_shatter',
    'w_trap_ice', 'w_trap_undertow', 'w_trap_counter', 'w_land', 'w_land_trench', 'n_scroll',
  ],
  light: [
    'l_wisp', 'l_wisp', 'l_squire', 'l_cleric', 'l_cherub', 'l_guard', 'l_griffin', 'l_cannon',
    'l_paladin', 'l_paladin', 'l_pegasus', 'l_valkyrie', 'l_archon', 'l_seraph',
    'l_formation', 'l_ray', 'l_bless', 'l_judgement',
    'l_trap_sanctuary', 'l_trap_revive', 'l_trap_mirror', 'l_land', 'l_land_citadel', 'n_scroll',
  ],
  dark: [
    'd_bat', 'd_bat', 'd_pact_imp', 'd_pact_imp', 'd_pact_imp', 'd_assassin', 'd_assassin', 'n_scout', 'n_shifter', 'n_shifter',
    'd_vampire', 'd_vampire', 'd_vampire', 'd_soul_usurer', 'd_soul_usurer', 'd_demon',
    'd_drain', 'd_drain', 'd_abyss_contract',
    'd_trap_curse', 'd_trap_abyss', 'd_trap_abyss', 'd_land_pact', 'd_land_pact',
  ],
};

const TWINS_HYBRID_DECK: string[] = [
  'l_wisp', 'l_cherub', 'l_cleric', 'l_guard', 'l_griffin', 'd_bat', 'd_pact_imp', 'd_pact_imp',
  'd_assassin', 'd_assassin', 'l_paladin', 'l_archon', 'd_vampire', 'd_soul_usurer', 'l_seraph', 'd_demon',
  'd_drain', 'd_abyss_contract', 'l_ray', 'l_judgement', 'l_trap_sanctuary', 'l_trap_mirror', 'd_trap_curse', 'd_land_pact',
];

/** star_4 "성좌신왕의 홍련 환영": the heroes of the old war of the elements, all five lands together */
const ALL_STAR_ECHO_DECK: string[] = [
  'f_imp', 'g_sprout', 'w_slime', 'l_wisp', 'd_skeleton', 'n_merc', 'n_merc', 'f_wolf', 'g_wolf',
  'f_knight', 'f_phoenix', 'g_golem', 'g_beast', 'w_glacier', 'w_knight', 'l_paladin', 'l_valkyrie', 'd_vampire', 'd_reaper',
  'f_surt', 'g_fenrir',
  'n_nova', 'n_scroll', 'n_elixir',
];

const STAG_CONSTELLATION_DECK: string[] = [
  'd_bone_pawn', 'd_bone_pawn', 'd_skeleton', 'd_skeleton', 'd_skeleton', 'd_grave_hound', 'd_grave_hound', 'd_lantern_wraith',
  'n_shifter', 'd_bone_knight', 'd_bone_knight', 'd_reaper', 'd_reaper', 'n_cannon',
  'd_stag',
  'd_soul_offering', 'd_soul_offering', 'd_destroy', 'n_elixir', 'n_nova',
  'd_trap_grave', 'd_trap_grave', 'd_land', 'd_land',
];

function scaleEnemyDeck(template: string[], band: 1 | 2 | 3 | 4): string[] {
  return template.map((id, idx) => {
    if (band === 1) return id;
    if (band === 2) return idx % 5 === 0 ? withGrade(id, 2) : id;
    if (band === 3) return idx % 4 === 0 ? withGrade(id, 3) : idx % 2 === 0 ? withGrade(id, 2) : id;
    return idx % 5 === 0 ? withGrade(id, 4) : idx % 2 === 0 ? withGrade(id, 3) : withGrade(id, 2);
  });
}

const STAR3_ROTATION: Star3Rule[] = [
  { kind: 'maxRounds', turns: 7, label: '7턴 안에 이기기' },
  { kind: 'maxAllyDeaths', count: 3, label: '내 생물을 3마리까지만 잃기' },
  { kind: 'useMasterSkill', label: '주인공 기술 쓰고 이기기' },
  { kind: 'noSpells', label: '마법은 한 번만 쓰기' },
  { kind: 'summonHighTier', label: '제물 소환하고 이기기' },
];

const ELEMENTAL_REWARD_GOLD = [35, 39, 43, 47, 55, 55, 59, 63, 67, 76, 76, 81, 86, 92, 130] as const;
const ELEMENTAL_FIRST_GOLD = [60, 68, 76, 84, 110, 110, 118, 126, 134, 160, 160, 170, 180, 190, 260] as const;

function build15StagesForElementRegion(cfg: {
  regionId: string;
  prefix: string;
  regionName: string;
  el: Exclude<ElementType, 'neutral'>;
  terrain: TerrainId;
  masterId: MasterDef['id'];
  vanguardNames: { name: string; sprite: string; kind: DeckKind; quote: string }[];
  elite5: { name: string; sprite: string; archetype: string; quote: string };
  elite10: { name: string; sprite: string; archetype: string; quote: string; useTwinsDeck?: boolean };
  boss15: {
    name: string;
    sprite: string;
    hp: number;
    archetype: string;
    quote: string;
    rewardCardId: string;
    rewardEquipId: string;
  };
}, tier = 0): WorldStageDef[] {
  const out: WorldStageDef[] = [];
  const baseDeck = BASE_ELEMENT_DECKS[cfg.el];

  for (let no = 1; no <= 15; no++) {
    const isBoss = no === 15;
    const isElite = no === 5 || no === 10;
    const nodeKind: WorldStageDef['nodeKind'] = isBoss ? 'boss' : isElite ? 'elite' : 'normal';
    const tune = tuneGate(no, tier, cfg.el, !isBoss && !isElite ? cfg.vanguardNames[RIVAL_AT[no - 1]]?.kind : undefined, no === 10 && Boolean(cfg.elite10.useTwinsDeck));
    const id = `${cfg.prefix}_${no}`;

    let name = '';
    let sprite = '';
    let archetype = '';
    let quote = '';
    let deck = baseDeck;

    if (isBoss) {
      name = cfg.boss15.name;
      sprite = cfg.boss15.sprite;
      archetype = cfg.boss15.archetype;
      quote = cfg.boss15.quote;
    } else if (no === 5) {
      name = cfg.elite5.name;
      sprite = cfg.elite5.sprite;
      archetype = cfg.elite5.archetype;
      quote = cfg.elite5.quote;
      if (cfg.el === 'dark') deck = gateDeck('dark', 'trick');
    } else if (no === 10) {
      name = cfg.elite10.name;
      sprite = cfg.elite10.sprite;
      archetype = cfg.elite10.archetype;
      quote = cfg.elite10.quote;
      // The twins bring a little of the land they were sent to
      // (the angel and demon boss cards stay with the twins' own constellation fight; the judges bring their spells)
      if (cfg.elite10.useTwinsDeck) deck = [...TWINS_HYBRID_DECK.slice(0, 12), ...TWINS_HYBRID_DECK.slice(16, 20), ...gateDeck(cfg.el, 'trick').slice(4, 12)];
    } else {
      const who = RIVAL_AT[no - 1];
      const vg = cfg.vanguardNames[who];
      const met = RIVAL_AT.slice(0, no - 1).filter(x => x === who).length;
      name = met >= 2 ? `노련한 ${vg.name}` : vg.name;
      sprite = vg.sprite;
      archetype = KIND_TEXT[vg.kind];
      quote = met ? AGAIN[vg.sprite][met - 1] : vg.quote;
      deck = gateDeck(cfg.el, vg.kind);
    }

    const { hp, difficulty, manaBonus } = tune;
    // A hard rival's few hero-grade cards are paid for by the rest of its deck sitting a little lower
    const lifts = difficulty === 'hard' ? hardLifts(no + tier * 3) : 0;
    const grow = (d: string[]) => bandDeck(raiseDeck(d, Math.max(0, tune.power - lifts * 0.1)), difficulty, no + tier * 3, isBoss, cardCost);
    const fullDeck = grow(deck);
    deck = grow(capStars(deck, landStarCap(tier, no), isBoss ? [GUARDIAN_CARD[cfg.el]] : []));
    const rewardGold = ELEMENTAL_REWARD_GOLD[no - 1];
    const firstClearGold = ELEMENTAL_FIRST_GOLD[no - 1];
    const star3Rule = isBoss
      ? { kind: 'maxRounds', turns: 9, label: '9턴 안에 이기기' } as const
      : STAR3_ROTATION[(no - 1) % STAR3_ROTATION.length];

    const preVnId = [1, 3, 5, 8, 10, 12, 15].includes(no) ? `${id}_pre` : undefined;
    const postVnId = no === 15 ? `${id}_post` : undefined;

    out.push({
      id,
      regionId: cfg.regionId,
      stageNo: no,
      chapter: no,
      nodeKind,
      terrain: cfg.terrain,
      name,
      sprite,
      title: `${cfg.regionName} · 제${no}관문`,
      masterId: no === 10 && cfg.elite10.useTwinsDeck ? 'nox' : cfg.masterId,
      el: cfg.el,
      hp,
      difficulty,
      manaBonus,
      quote,
      archetype,
      rewardGold,
      firstClearGold,
      deck,
      fullDeck,
      star3Rule,
      twist: gateTwist(cfg.el, no),
      preVnId,
      postVnId,
      bossRewardCardId: isBoss ? cfg.boss15.rewardCardId : undefined,
      bossRewardEquipId: isBoss ? cfg.boss15.rewardEquipId : undefined,
      bossRewardGems: isBoss ? 200 : undefined,
    });
  }
  return out;
}

const LAND_TIERS = new Map<string, WorldStageDef[][]>();

/** Builds a land at all five strengths and keeps them; the map itself lists the first. */
function landStages(cfg: Parameters<typeof build15StagesForElementRegion>[0]): { stages: WorldStageDef[] } {
  const tiers = [0, 1, 2, 3, 4].map(t => build15StagesForElementRegion(cfg, t));
  LAND_TIERS.set(cfg.regionId, tiers);
  return { stages: tiers[0] };
}

// =========================================================================
// 7 WORLD REGIONS (85 COMPLETE PLAYABLE STAGES!)
// =========================================================================

/** The border is the tutorial: gate 1's gentle deck, with a few cards that show what each later gate is about. */
const BORDER_DECK = BASE_ELEMENT_DECKS.neutral.map(id => (id === 'n_captain' ? 'n_merc' : id));
function borderDeck(swaps: Record<number, string>): string[] {
  return BORDER_DECK.map((id, i) => swaps[i] ?? id);
}

/** `fullDeck` is what the black candle raises, so that stays as strong as before. */
const BORDER_STAGES: WorldStageDef[] = [
  {
    id: 'border_1',
    regionId: 'reg_border',
    stageNo: 1,
    chapter: 1,
    nodeKind: 'normal',
    terrain: 'border',
    name: '수련 검객 루크',
    sprite: 'mercenary',
    title: '국경 마을 · 제1관문',
    masterId: 'kain',
    el: 'neutral',
    hp: 17,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '앞줄에 생물을 세워 주인공을 지켜 보세요!',
    archetype: '기초 앞줄 호위 · Lv.1 전개',
    rewardGold: 80,
    firstClearGold: 120,
    deck: BORDER_DECK,
    star3Rule: { kind: 'maxRounds', turns: 10, label: '10턴 안에 이기기' },
    preVnId: 'border_1_pre',
  },
  {
    id: 'border_2',
    regionId: 'reg_border',
    stageNo: 2,
    chapter: 2,
    nodeKind: 'normal',
    terrain: 'border',
    name: '순찰 사수 린',
    sprite: 'archer_neutral',
    title: '국경 마을 · 제2관문',
    masterId: 'kain',
    fullMasterId: 'sera',
    el: 'forest',
    hp: 15,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '제 포탄은 앞줄을 넘어와요. 차례마다 한 번, 자리를 공짜로 옮겨 보세요!',
    archetype: '원거리 견제 · 위치 기동',
    rewardGold: 90,
    firstClearGold: 140,
    // Nothing that grows every turn and no healing skill: with them this gate stalled for ten turns and more (12/24)
    deck: borderDeck({ 1: 'g_archer', 2: 'g_archer', 5: 'g_wolf', 7: 'g_wolf', 9: 'n_scroll', 14: 'n_merc', 16: 'n_elixir', 17: 'g_bloom', 18: 'g_trap_thorn', 23: 'n_trap_ambush' }),
    fullDeck: BASE_ELEMENT_DECKS.forest.map(id => (id === 'g_treant' ? 'g_archer' : id)),
    star3Rule: { kind: 'maxAllyDeaths', count: 2, label: '내 생물을 2마리까지만 잃기' },
  },
  {
    id: 'border_3',
    regionId: 'reg_border',
    stageNo: 3,
    chapter: 3,
    nodeKind: 'normal',
    terrain: 'border',
    name: '성소 수습생 이안',
    sprite: 'cleric',
    title: '국경 마을 · 제3관문',
    masterId: 'roan',
    fullMasterId: 'sera',
    el: 'light',
    hp: 17,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '주인공 기술과 마법을 써 보세요!',
    archetype: '성광 치유 · 보호막 기초',
    rewardGold: 100,
    firstClearGold: 160,
    deck: borderDeck({ 1: 'l_cleric', 2: 'n_scout', 5: 'l_wisp', 9: 'n_scroll', 14: 'n_merc', 16: 'l_ray', 17: 'l_ray', 18: 'n_elixir', 23: 'n_trap_ambush' }),
    fullDeck: BASE_ELEMENT_DECKS.light.map(id => (id === 'l_seraph' ? 'l_paladin' : id)),
    star3Rule: { kind: 'useMasterSkill', label: '주인공 기술 쓰고 이기기' },
  },
  {
    id: 'border_4',
    regionId: 'reg_border',
    stageNo: 4,
    chapter: 4,
    nodeKind: 'elite',
    terrain: 'border',
    name: '변경 수비 조장',
    sprite: 'warden',
    title: '국경 마을 · 제4관문',
    masterId: 'kain',
    el: 'fire',
    hp: 19,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '약한 생물을 바치고 Lv.2 기사를 불러 보세요!',
    archetype: '제물 강림 · 기사단 시너지',
    rewardGold: 130,
    firstClearGold: 190,
    deck: borderDeck({ 1: 'f_wolf', 2: 'f_whelp', 7: 'f_imp', 9: 'f_vanguard', 15: 'f_knight', 16: 'f_knight', 18: 'f_charge_cmd', 19: 'f_trap_mine' }),
    fullDeck: BASE_ELEMENT_DECKS.fire.map(id => (id === 'f_dragon' ? 'f_knight' : id)),
    star3Rule: { kind: 'summonHighTier', label: '제물 소환하고 이기기' },
  },
  {
    id: 'border_5',
    regionId: 'reg_border',
    stageNo: 5,
    chapter: 5,
    nodeKind: 'boss',
    terrain: 'border',
    name: '백전노장 대장 발렌',
    sprite: 'captain',
    title: '국경 마을 · 최종 시험',
    masterId: 'kain',
    el: 'neutral',
    hp: 15,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '성좌신왕의 촛불 안개를 헤치고 나아갈 자격이 있는지, 내 도끼로 시험하겠다!',
    archetype: '중립 지휘관 · 앞줄 진형 돌파',
    rewardGold: 180,
    firstClearGold: 300,
    deck: scaleEnemyDeck(BASE_ELEMENT_DECKS.neutral, 1),
    star3Rule: { kind: 'maxRounds', turns: 16, label: '16턴 안에 이기기' },
    preVnId: 'border_5_pre',
    postVnId: 'border_5_post',
    bossRewardCardId: 'n_captain',
    bossRewardEquipId: 'eq_armor_water',
    bossRewardGems: 150,
  },
];

const CONSTELLATION_STAGES: WorldStageDef[] = [
  {
    id: 'star_1',
    regionId: 'reg_constellation',
    stageNo: 1,
    chapter: 1,
    nodeKind: 'normal',
    terrain: 'constellation',
    name: '성좌의 파수병 아스트라',
    sprite: 'valkyrie',
    title: '영혼의 성좌 · 제1계단',
    masterId: 'sera',
    el: 'light',
    hp: 44,
    difficulty: 'hard',
    manaBonus: 0,
    quote: '다섯 수호자의 인장을 지닌 자여, 성좌의 심판을 견뎌 보아라.',
    archetype: '성광 비행 · 천상 강림',
    rewardGold: 220,
    firstClearGold: 320,
    deck: scaleEnemyDeck(BASE_ELEMENT_DECKS.light, 3),
    star3Rule: { kind: 'maxRounds', turns: 13, label: '13턴 안에 이기기' },
    preVnId: 'star_1_pre',
  },
  {
    id: 'star_2',
    regionId: 'reg_constellation',
    stageNo: 2,
    chapter: 2,
    nodeKind: 'normal',
    terrain: 'constellation',
    name: '촛불의 그림자 사신',
    sprite: 'reaper',
    title: '영혼의 성좌 · 제2계단',
    masterId: 'nox',
    el: 'dark',
    hp: 32,
    difficulty: 'hard',
    manaBonus: 0,
    quote: '꺼지지 않는 밀랍 불꽃이 너희의 기억마저 태울 것이다.',
    archetype: '심연 즉사 · 영혼 수확',
    rewardGold: 230,
    firstClearGold: 340,
    deck: gateDeck('dark', 'trick').map((id, i) => (i % 4 === 0 ? withGrade(id, 2) : id)),
    star3Rule: { kind: 'maxAllyDeaths', count: 3, label: '내 생물을 3마리까지만 잃기' },
  },
  {
    id: 'star_3',
    regionId: 'reg_constellation',
    stageNo: 3,
    chapter: 3,
    nodeKind: 'elite',
    terrain: 'constellation',
    name: '성광과 심연의 쌍둥이',
    sprite: 'twins',
    title: '영혼의 성좌 · 황혼의 문',
    masterId: 'nox',
    el: 'dark',
    hp: 35,
    difficulty: 'hard',
    manaBonus: 0,
    quote: '어머니 몫까지, 마지막으로 너희와 맞붙어 보고 싶다. 전력으로 와라!',
    archetype: '성광·심연 완전 조화 덱',
    rewardGold: 260,
    firstClearGold: 380,
    deck: scaleEnemyDeck(TWINS_HYBRID_DECK, 3),
    star3Rule: { kind: 'useMasterSkill', label: '주인공 기술 쓰고 이기기' },
  },
  {
    id: 'star_4',
    regionId: 'reg_constellation',
    stageNo: 4,
    chapter: 4,
    nodeKind: 'elite',
    terrain: 'constellation',
    name: '성좌신왕의 홍련 환영',
    sprite: 'draco',
    title: '영혼의 성좌 · 왕좌 앞뜰',
    masterId: 'kain',
    el: 'fire',
    hp: 46,
    difficulty: 'hard',
    manaBonus: 0,
    quote: '천 년 전 패배한 영웅들의 잔향이 왕좌를 지키고 있다!',
    archetype: '고등급 제물 올스타',
    rewardGold: 280,
    firstClearGold: 420,
    // The echo of the old war of the elements: big creatures of all five lands (it was the fire land's deck)
    deck: raiseDeck(ALL_STAR_ECHO_DECK, 1.0),
    star3Rule: { kind: 'summonHighTier', label: '제물 소환하고 이기기' },
  },
  {
    id: 'star_5',
    regionId: 'reg_constellation',
    stageNo: 5,
    chapter: 5,
    nodeKind: 'boss',
    terrain: 'constellation',
    name: '칠흑성좌의 신왕',
    guardian: 'stag',
    title: '영혼의 성좌 · 최종 결전',
    masterId: 'nox',
    el: 'dark',
    hp: 40,
    difficulty: 'normal',
    manaBonus: 0,
    quote: '여섯 날개의 성좌와 일식 왕관의 촛불은 천 년간 거둬들인 소환사들의 영혼이다. 칠흑의 왕좌 앞에 무릎 꿇어라!',
    archetype: '천년의 봉인 군주 · 칠흑성좌의 신왕',
    rewardGold: 400,
    firstClearGold: 700,
    deck: scaleEnemyDeck(STAG_CONSTELLATION_DECK, 2),
    star3Rule: { kind: 'maxRounds', turns: 16, label: '16턴 안에 이기기' },
    preVnId: 'star_5_pre',
    postVnId: 'star_5_post',
    bossRewardEquipId: 'eq_head_dark',
    bossRewardGems: 500,
  },
];

export const WORLD_REGIONS: WorldRegionDef[] = [
  {
    id: 'reg_border',
    order: 1,
    name: '국경 마을',
    subtitle: '제1지역 · 세 소환사의 결의 (5관문)',
    el: 'neutral',
    terrain: 'border',
    sceneKey: 'neutral',
    bossSprite: 'captain',
    guardianName: '백전노장 대장 발렌',
    mapX: 50,
    mapY: 84,
    connections: ['reg_forest', 'reg_dark', 'reg_fire'],
    starChests: [
      { id: 'rc_border_5', reqStars: 5, rewardGems: 100, rewardGold: 120, rewardCardId: 'n_merc' },
      { id: 'rc_border_10', reqStars: 10, rewardGems: 160, rewardGold: 200, rewardCardId: 'n_captain' },
      { id: 'rc_border_15', reqStars: 15, rewardGems: 260, rewardGold: 320, rewardCardId: 'n_nova~2', titleBadge: '국경의 개척자' },
    ],
    stages: BORDER_STAGES.map(s => ({ ...s, fullDeck: s.fullDeck ?? s.deck, deck: capStars(s.deck, borderStarCap(s.stageNo)) })),
  },
  {
    id: 'reg_forest',
    order: 2,
    name: '고대 수림',
    subtitle: '대지 성역 · 오염된 세계수의 뿌리 (15관문)',
    el: 'forest',
    terrain: 'forest',
    sceneKey: 'forest',
    bossSprite: 'treant',
    guardianName: '고대 세계수',
    mapX: 19,
    mapY: 61,
    connections: ['reg_water', 'reg_constellation'],
    starChests: [
      { id: 'rc_forest_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'g_golem' },
      { id: 'rc_forest_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'g_beast~2' },
      { id: 'rc_forest_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'g_treant~3', titleBadge: '신록의 정화자' },
    ],
    ...landStages({
      regionId: 'reg_forest',
      prefix: 'forest',
      regionName: '고대 수림',
      el: 'forest',
      terrain: 'forest',
      masterId: 'erin',
      vanguardNames: [
        { name: '포자 숲 파수꾼', sprite: 'archer', kind: 'trick', quote: '검은 안개에 물든 숲에 발을 들이지 마라!' },
        { name: '바위 이끼 수호병', sprite: 'golem', kind: 'wall', quote: '뿌리가 명하는 대로 침입자를 막아선다.' },
        { name: '신록의 야수 조련사', sprite: 'beast', kind: 'rush', quote: '성난 숲의 송곳니가 네 방패를 찢을 것이다!' },
      ],
      elite5: {
        name: '숲지기 에린',
        sprite: 'erin',
        archetype: '대지 맹독·가시 반사 엘리트',
        quote: '세계수님이 고통에 울부짖고 계셔… 너희도 성좌신왕의 앞잡이냐!',
      },
      elite10: {
        name: '성광과 심연의 쌍둥이',
        sprite: 'twins',
        archetype: '성광·어둠 하이브리드 추격자',
        quote: '대성당의 명이다. 수호자의 봉인석을 건드리는 자는 누구든 배제한다.',
        useTwinsDeck: true,
      },
      boss15: {
        name: '오염된 고대 세계수',
        sprite: 'treant',
        hp: 35,
        archetype: '대지 태고 수호자 · 재생 & 반사 보스',
        quote: '천 년의 뿌리에 스며든 촛불의 독기가… 모든 생명을 삼킨다…!',
        rewardCardId: 'g_treant',
        rewardEquipId: 'eq_armor_forest',
      },
    }),
  },
  {
    id: 'reg_fire',
    order: 3,
    name: '용암 화구',
    subtitle: '화염 성역 · 끓어오르는 용왕의 둥지 (15관문)',
    el: 'fire',
    terrain: 'fire',
    sceneKey: 'fire',
    bossSprite: 'dragon',
    guardianName: '염제 바하무트',
    mapX: 81,
    mapY: 61,
    connections: ['reg_light', 'reg_constellation'],
    starChests: [
      { id: 'rc_fire_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'f_knight' },
      { id: 'rc_fire_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'f_phoenix~2' },
      { id: 'rc_fire_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'f_dragon~3', titleBadge: '홍련의 용제' },
    ],
    ...landStages({
      regionId: 'reg_fire',
      prefix: 'fire',
      regionName: '용암 화구',
      el: 'fire',
      terrain: 'fire',
      masterId: 'kain',
      vanguardNames: [
        { name: '화구 열풍 술사', sprite: 'mage', kind: 'trick', quote: '이 뜨거운 화산에서 얼마나 버틸까!' },
        { name: '적염 선봉 기사', sprite: 'knight', kind: 'wall', quote: '용암 방벽 너머로는 한 발짝도 못 간다!' },
        { name: '불꽃 송곳니 기수', sprite: 'wolf', kind: 'rush', quote: '재가 되기 전에 항복해라!' },
      ],
      elite5: {
        name: '화염 수련사 레온',
        sprite: 'leon',
        archetype: '화염 속공·화상 어그로 엘리트',
        quote: '바하무트님의 분노가 화산을 집어삼키기 전에 내 검을 넘어 증명해 봐!',
      },
      elite10: {
        name: '적염의 패왕 드라코',
        sprite: 'draco',
        archetype: '화염 제물 강림·관통 폭딜',
        quote: '폭주한 용왕의 힘이야말로 진정한 패도! 봉인 따위 다시 묶게 두지 않는다!',
      },
      boss15: {
        name: '폭주한 염제 바하무트',
        sprite: 'dragon',
        hp: 33,
        archetype: '화염 태고 수호자 · 광역 화염 숨결 보스',
        quote: '크아아아! 내 심장에 박힌 검은 촛불이 대지를 불태우라 외친다!',
        rewardCardId: 'f_dragon',
        rewardEquipId: 'eq_weapon_fire',
      },
    }),
  },
  {
    id: 'reg_water',
    order: 4,
    name: '만년설 요새',
    subtitle: '냉기 성역 · 얼어붙은 심연 해구 (15관문)',
    el: 'water',
    terrain: 'water',
    sceneKey: 'water',
    bossSprite: 'leviathan',
    guardianName: '심연룡 레비아탄',
    mapX: 18,
    mapY: 36,
    connections: ['reg_constellation'],
    starChests: [
      { id: 'rc_water_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'w_glacier' },
      { id: 'rc_water_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'w_knight~2' },
      { id: 'rc_water_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'w_leviathan~3', titleBadge: '빙해의 지배자' },
    ],
    ...landStages({
      regionId: 'reg_water',
      prefix: 'water',
      regionName: '만년설 요새',
      el: 'water',
      terrain: 'water',
      masterId: 'chloe',
      vanguardNames: [
        { name: '설원 창기병', sprite: 'lancer', kind: 'rush', quote: '얼음 성벽 앞에서 너희 앞줄은 소용없다.' },
        { name: '빙하 선율 세이렌', sprite: 'siren', kind: 'trick', quote: '차가운 파도 속에서 영원히 잠드세요.' },
        { name: '만년빙 수호 거병', sprite: 'glacier', kind: 'wall', quote: '서리 방패는 결코 부서지지 않는다!' },
      ],
      elite5: {
        name: '빙결술사 클로에',
        sprite: 'chloe',
        archetype: '냉기 빙결·주문 카운터 컨트롤',
        quote: '레비아탄을 깨우려는 자는 모두 얼음 조각상으로 만들어 드리죠.',
      },
      elite10: {
        name: '성광과 심연의 쌍둥이',
        sprite: 'twins',
        archetype: '성광·어둠 하이브리드 추격자',
        quote: '끈질기군… 하지만 대성당이 감춘 진실엔 닿지 못할 거다.',
        useTwinsDeck: true,
      },
      boss15: {
        name: '격류의 심연룡 레비아탄',
        sprite: 'leviathan',
        hp: 34,
        archetype: '냉기 태고 수호자 · 앞줄 붕괴 & 빙결 보스',
        quote: '심해의 정적을 깨운 대가로, 만년설의 해일이 모든 진형을 뒤집으리라!',
        rewardCardId: 'w_leviathan',
        rewardEquipId: 'eq_head_water',
      },
    }),
  },
  {
    id: 'reg_light',
    order: 5,
    name: '백은 대성당',
    subtitle: '성광 성역 · 거짓된 안식의 종탑 (15관문)',
    el: 'light',
    terrain: 'light',
    sceneKey: 'light',
    bossSprite: 'seraph',
    guardianName: '대천사 미카엘',
    mapX: 82,
    mapY: 36,
    connections: ['reg_constellation'],
    starChests: [
      { id: 'rc_light_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'l_paladin' },
      { id: 'rc_light_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'l_valkyrie~2' },
      { id: 'rc_light_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'l_seraph~3', titleBadge: '성광의 심판자' },
    ],
    ...landStages({
      regionId: 'reg_light',
      prefix: 'light',
      regionName: '백은 대성당',
      el: 'light',
      terrain: 'light',
      masterId: 'sera',
      vanguardNames: [
        { name: '백은 심문관', sprite: 'cleric', kind: 'trick', quote: '대성당의 교리에 의문을 품는 것 자체가 죄악입니다.' },
        { name: '성당 천마 기사', sprite: 'griffin', kind: 'rush', quote: '빛의 날개 아래 불순한 자들을 정화한다!' },
        { name: '천상 발키리 근위병', sprite: 'valkyrie', kind: 'wall', quote: '미카엘님의 성역에서 물러나라!' },
      ],
      elite5: {
        name: '백은 성기사 가웨인',
        sprite: 'gawain',
        archetype: '성광 기사도·거울 반사 엘리트',
        quote: '종탑 아래는 묻지 마라, 세라. 모르는 편이 나은 평화도 있다!',
      },
      elite10: {
        name: '성광과 심연의 쌍둥이',
        sprite: 'twins',
        archetype: '성광·어둠 하이브리드 심판자',
        quote: '알고도 나아갈 거라면, 그 각오부터 보여 줘!',
        useTwinsDeck: true,
      },
      boss15: {
        name: '심판자 대천사 미카엘',
        sprite: 'seraph',
        hp: 32,
        archetype: '성광 태고 수호자 · 성역 보호막 & 부활 보스',
        quote: '희생 없는 평화는 없다! 거짓된 안식을 깨뜨리려 한다면, 천상의 검으로 너희의 의지를 증명하라!',
        rewardCardId: 'l_seraph',
        rewardEquipId: 'eq_head_light',
      },
    }),
  },
  {
    id: 'reg_dark',
    order: 6,
    name: '망자의 계곡',
    subtitle: '어둠 성역 · 침묵하는 속죄의 심연 (15관문)',
    el: 'dark',
    terrain: 'dark',
    sceneKey: 'dark',
    bossSprite: 'demon',
    guardianName: '마왕 루시퍼',
    mapX: 50,
    mapY: 44,
    connections: ['reg_constellation'],
    starChests: [
      { id: 'rc_dark_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'd_vampire' },
      { id: 'rc_dark_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'd_reaper~2' },
      { id: 'rc_dark_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'd_demon~3', titleBadge: '심연의 계승자' },
    ],
    ...landStages({
      regionId: 'reg_dark',
      prefix: 'dark',
      regionName: '망자의 계곡',
      el: 'dark',
      terrain: 'dark',
      masterId: 'nox',
      vanguardNames: [
        { name: '그림자 암살자', sprite: 'assassin', kind: 'rush', quote: '루시퍼님의 침묵을 방해하는 자는 그림자 속에 묻힌다.' },
        { name: '혈월의 귀족 뱀파이어', sprite: 'vampire', kind: 'wall', quote: '이 계곡의 어둠은 사악함이 아니라 슬픔으로 빚어졌지.' },
        { name: '안개 협곡 사신', sprite: 'reaper', kind: 'trick', quote: '죽음을 두려워한다면 발길을 돌려라.' },
      ],
      elite5: {
        name: '사령술사 모건',
        sprite: 'morgan',
        archetype: '어둠 제물·흡혈·묘지 엘리트',
        quote: '세상은 루시퍼님을 배신자라 부르지만… 그분이 무엇을 삼키고 계신지 너희가 알 리 없지!',
      },
      elite10: {
        name: '성광과 심연의 쌍둥이',
        sprite: 'twins',
        archetype: '성광·어둠 하이브리드 조력자',
        quote: '루시퍼는 홀로 성좌신왕의 저주를 자기 몸에 가두고 있었다. 그를 해방시킬 수 있는 건 너희뿐이야!',
        useTwinsDeck: true,
      },
      boss15: {
        name: '저주를 짊어진 마왕 루시퍼',
        sprite: 'demon',
        hp: 33,
        archetype: '어둠 타락 군주 · 혈계약 소울 강탈 보스',
        quote: '더 가까이 오지 마라… 내 안의 촛불 저주가 폭주하기 전에, 전력으로 나를 쓰러뜨려 정화해 다오!',
        rewardCardId: 'd_demon',
        rewardEquipId: 'eq_armor_dark',
      },
    }),
  },
  {
    id: 'reg_constellation',
    order: 7,
    name: '영혼의 성좌',
    subtitle: '최종장 · 천년의 촛불 왕좌 (5관문)',
    el: 'light',
    terrain: 'constellation',
    sceneKey: 'b_stag',
    bossSprite: 'stag',
    guardianName: '칠흑성좌의 신왕',
    mapX: 50,
    mapY: 14,
    connections: [],
    starChests: [
      { id: 'rc_star_5', reqStars: 5, rewardGems: 200, rewardGold: 250, rewardCardId: 'w_leviathan~3' },
      { id: 'rc_star_10', reqStars: 10, rewardGems: 350, rewardGold: 400, rewardCardId: 'd_demon~3' },
      { id: 'rc_star_15', reqStars: 15, rewardGems: 600, rewardGold: 800, rewardCardId: 'l_seraph~4', titleBadge: '성좌의 구원자' },
    ],
    stages: CONSTELLATION_STAGES,
  },
];

export const ALL_WORLD_STAGES: WorldStageDef[] = WORLD_REGIONS.flatMap(r => r.stages);
const WORLD_STAGE_MAP = new Map<string, WorldStageDef>(ALL_WORLD_STAGES.map(s => [s.id, s]));
const WORLD_REGION_MAP = new Map<string, WorldRegionDef>(WORLD_REGIONS.map(r => [r.id, r]));

export function getWorldRegion(regionId: string): WorldRegionDef {
  return WORLD_REGION_MAP.get(regionId) ?? WORLD_REGIONS[0];
}

export function getWorldStage(stageId: string): WorldStageDef | undefined {
  return WORLD_STAGE_MAP.get(stageId);
}

export function isHardModeUnlocked(save: SaveData): boolean {
  return save.clearedStages.includes('star_5');
}

export function isHardModeActive(save: SaveData): boolean {
  return save.worldMode === 'hard' && isHardModeUnlocked(save);
}

/**
 * Guardians beaten when the player meets this gate. A gate already passed keeps the strength it had then,
 * so replays stay the same; the rest of the land grows with the player.
 */
export function getGateTier(save: SaveData, stageId: string, hardMode = false): number {
  const cleared = hardMode ? (save.hardClearedStages ?? []) : save.clearedStages;
  const at = cleared.indexOf(stageId);
  const before = at < 0 ? cleared : cleared.slice(0, at);
  return Math.min(4, before.filter(id => (ELEMENTAL_BOSS_STAGE_IDS as readonly string[]).includes(id)).length);
}

/**
 * 검은 촛불 lifts every rival's cards. Balance stage 3: the first gates of a land climb two grades (they were too easy),
 * the gate-5 elite and the land bosses one (they were walls), the border boss and the gate-10 twins two.
 * Only the border boss still raises its ace to 전설.
 */
const HARD_TIER_STEP = [0, 0, 1, 1, 2];

function upgradeHardModeDeck(deck: string[], base: WorldStageDef): string[] {
  const { nodeKind, stageNo, regionId } = base;
  const border = regionId === 'reg_border';
  const bump = HARD_GRADE_UP[base.id] ?? (nodeKind === 'normal' ? (!border && stageNo <= 4 ? 2 : 1) : nodeKind === 'boss' ? (border ? 2 : 1) : stageNo === 5 ? 1 : 2);
  const rarityRank: Record<string, number> = { UR: 4, SR: 3, R: 2, N: 1 };
  let aceIdx = 0;
  let bestScore = -1;
  deck.forEach((cid, idx) => {
    const c = getCard(cid);
    const g = gradeOf(cid);
    const score = (g === 5 ? 1000 : 0) + (rarityRank[c.rarity] ?? 1) * 100 + c.cost * 10 + g;
    if (score > bestScore) {
      bestScore = score;
      aceIdx = idx;
    }
  });
  return deck.map((cid, idx) => {
    const cur = gradeOf(cid);
    if (nodeKind === 'boss' && border && idx === aceIdx) return withGrade(cid, 5);
    const cap: Grade = idx === aceIdx && (nodeKind !== 'boss' || border) ? 5 : 4;
    const next = Math.max(cur, Math.min(cap, cur + bump)) as Grade;
    return withGrade(cid, next);
  });
}

/**
 * Extra player health from the first try. The normal border is the tutorial, and since 12/24 nobody starts with gear: +8.
 * It then fades over gates 1 to 3 of a land (+6, +4, +2) until the first guardian falls, so leaving the border is no cliff.
 * `guardians` is the gate's tier (getGateTier). Numbers in docs/BALANCE.md.
 */
export function tutorialHealth(stageId: string, hard: boolean, guardians: number): number {
  if (hard) return 0;
  const [land, no] = stageId.split('_');
  if (land === 'border') return 8;
  if (guardians > 0 || !(ELEMENTAL_BOSS_STAGE_IDS as readonly string[]).includes(`${land}_15`)) return 0;
  return [6, 4, 2][Number(no) - 1] ?? 0;
}

/** Black-candle health by gate, on top of the usual raise (2026-12-24 balance pass, docs/BALANCE.md). */
const HARD_HP_ADJ: Record<string, number> = { border_1: 1.17, border_2: 2.14, border_3: 1.57, border_4: 2.15, border_5: 1.64, star_1: 0.95, star_2: 0.64, star_3: 0.8, star_4: 0.68, star_5: 0.7 };
/** Gates whose usual grade raise made a wall for some heroes (forest_15: 클로에 10 %) */
const HARD_GRADE_UP: Record<string, number> = { border_2: 0, border_4: 1, forest_15: 0, star_1: 1 };

/**
 * The black candle plays the normal AI with 25 % more health: the hard AI punished 클로에, 녹스 and 세라 far more than the
 * other heroes. No extra soul either (one was worth about 30 %p).
 */
function hardGateHp(base: WorldStageDef): number {
  const boss = base.nodeKind === 'boss';
  return Math.round((base.hp * (boss ? 1.15 : 1.28) + (boss ? 4 : 2)) * 1.25 * (HARD_HP_ADJ[base.id] ?? 1));
}

/** The least a first win pays at any gate of the land a player begins with: the border pays 200-480, so the road never drops (12/26 gates 1-5, 12/27 all gates, owner's decisions) */
export const FIRST_LAND_GOLD = 250;

/** ...and those gates' rivals stand on less health: at full health a fight took 10-12 turns after a border of 7-8 (12/26, docs/BALANCE.md) */
export const FIRST_LAND_HP = 0.7;

/**
 * How gently a land's gate is played before any guardian has fallen: the rival's health, and how many creatures it keeps out.
 * It rises in steps to the guardian; with help at gates 1-5 only, gate 6 fell from about 95 % to 5 % (12/26, docs/BALANCE.md).
 */
export function firstLandEase(stageNo: number): { hp: number; cap: number } | undefined {
  if (stageNo <= 5) return { hp: FIRST_LAND_HP, cap: 2 };
  if (stageNo <= 10) return { hp: 0.85, cap: 3 };
  return stageNo <= 14 ? { hp: 1, cap: 4 } : undefined;
}

/**
 * Gates 2-5 of the first land each warn of one blow every other turn, so a won fight still asks for a step aside (12/27, round 10):
 * first the border guardian's 돌격, then the move this land's own guardian will use.
 */
export function firstLandWarn(el: ElementType, stageNo: number): BossMove | undefined {
  if (stageNo < 2 || stageNo > 5) return undefined;
  const own: Partial<Record<ElementType, BossMove>> = { forest: 'roots', fire: 'breath', water: 'tide', light: 'judgement', dark: 'harvest' };
  return stageNo <= 3 ? 'charge' : own[el];
}

/** Whether this is the one land the player set out for first; the other lands keep their own pay */
function beganFirst(save: SaveData, regionId: string): boolean {
  const first = save.clearedStages.map(getWorldStage).find(x => x && LAND_TIERS.has(x.regionId));
  return !first || first.regionId === regionId;
}

/** The gate as this player meets it (supports Normal Mode and Hard Mode '검은 촛불'). */
export function getStageFor(
  save: SaveData,
  stageId: string,
  hardMode = isHardModeActive(save)
): WorldStageDef | undefined {
  const st = getWorldStage(stageId);
  if (!st) return undefined;
  const tiers = LAND_TIERS.get(st.regionId);
  let base: WorldStageDef = st;
  if (tiers) {
    // 검은 촛불 starts every land strong; its baseline grows less per guardian (3.0 → 3.75) than the first run does,
    // so it climbs the land strengths at half speed (balance stage 3)
    const t = getGateTier(save, stageId, hardMode);
    const gate = tiers[hardMode ? HARD_TIER_STEP[t] : t][st.stageNo - 1];
    const cleared = hardMode ? (save.hardClearedStages ?? []) : save.clearedStages;
    // The twins change sides in the light and dark lands; met afterwards, they come as friends
    const turned =
      save.clearedStages.includes('light_10') ||
      save.clearedStages.includes('dark_10') ||
      cleared.includes('light_10') ||
      cleared.includes('dark_10');
    base =
      turned && (stageId === 'forest_10' || stageId === 'water_10')
        ? { ...gate, preVnId: 'twins_friend_pre', quote: '성좌신왕 앞에 서려면 더 강해져야 해. 봐주지 않을 거야!' }
        : gate;
  }
  if (!hardMode) {
    // The first land's opening gates are still played gently, like the border: the jump in the rival's play was
    // the cliff (12/24, docs/BALANCE.md). An easy rival fields 고급 cards at most, as everywhere (GRADE_BAND)
    if (tiers && beganFirst(save, base.regionId))
      base = { ...base, firstClearGold: Math.max(base.firstClearGold, FIRST_LAND_GOLD - base.rewardGold) };
    const ease = tiers && getGateTier(save, stageId) === 0 ? firstLandEase(base.stageNo) : undefined;
    return ease
      ? { ...base, hp: Math.round(base.hp * ease.hp), difficulty: 'easy', deck: bandDeck(base.deck, 'easy', base.stageNo, false, cardCost) }
      : base;
  }

  const hardStage: WorldStageDef = {
    ...base,
    hp: hardGateHp(base),
    difficulty: 'normal',
    manaBonus: base.manaBonus,
    rewardGold: Math.round(base.rewardGold * 1.5),
    firstClearGold: Math.round(base.firstClearGold * 1.5),
    deck: upgradeHardModeDeck(base.fullDeck ?? base.deck, base),
    masterId: base.fullMasterId ?? base.masterId,
  };
  // The second run tells its own story: the first run's scenes (and their first-meeting lines) stay behind
  const prefix = stageId.split('_')[0];
  const isBoss = base.nodeKind === 'boss';
  hardStage.preVnId = base.stageNo === 1 ? `hard_${prefix}_1_pre` : undefined;
  hardStage.postVnId = isBoss && prefix !== 'star' ? `hard_${prefix}_${base.stageNo}_post` : undefined;
  // No teaching lines the second time round: every foe now speaks for the black candles
  if (!isBoss) hardStage.quote = '검은 밀랍이 몸을 감쌌다… 이번엔 봐주지 않는다!';
  if (stageId === 'star_5') {
    hardStage.name = '칠흑성좌의 일식신황';
    hardStage.title = '검은 촛불 · 진 최종 결전';
    hardStage.quote = '여섯 날개에 깃든 개기일식이여, 모든 별빛과 영혼을 칠흑의 대검 앞에 굴복시켜라!';
    hardStage.preVnId = 'hard_stag_pre';
    hardStage.postVnId = 'hard_ending_true';
  }
  return hardStage;
}

/** Gold for winning a gate that was already cleared */
export function replayGold(stage: { rewardGold: number }): number {
  return Math.max(40, Math.round(stage.rewardGold * 0.6));
}

export function getNextWorldStageInRegion(stageId: string): WorldStageDef | undefined {
  const st = getWorldStage(stageId);
  if (!st) return undefined;
  const reg = getWorldRegion(st.regionId);
  return reg.stages.find(s => s.stageNo === st.stageNo + 1);
}

// =========================================================================
// UNLOCK PROGRESSION & STAR EVALUATION
// =========================================================================

export const ELEMENTAL_BOSS_STAGE_IDS = ['forest_15', 'fire_15', 'water_15', 'light_15', 'dark_15'] as const;

export function isOnboardingFullyUnlocked(save: SaveData): boolean {
  if (save.onboardingSkipped) return true;
  if (save.clearedStages.includes('border_5')) return true;
  // Backward compatibility: legacy saves with arena progress or multiple wins are automatically unlocked
  if (save.clearedStages.some(id => id.startsWith('st')) || save.wins >= 5) return true;
  return false;
}

export function getFeatureUnlockStatus(
  save: SaveData,
  feature: 'deck' | 'equip' | 'shop' | 'craft' | 'skirmish' | 'missions'
): { unlocked: boolean; reqText?: string } {
  if (feature === 'missions') return { unlocked: true };
  if (isOnboardingFullyUnlocked(save)) return { unlocked: true };
  const c = new Set(save.clearedStages);
  if (feature === 'deck' || feature === 'equip') {
    return c.has('border_2')
      ? { unlocked: true }
      : { unlocked: false, reqText: '국경 마을 2관문을 깨면 열려요' };
  }
  if (feature === 'shop') {
    return c.has('border_3')
      ? { unlocked: true }
      : { unlocked: false, reqText: '국경 마을 3관문을 깨면 열려요' };
  }
  if (feature === 'craft') {
    return c.has('border_4')
      ? { unlocked: true }
      : { unlocked: false, reqText: '국경 마을 4관문을 깨면 열려요' };
  }
  return {
    unlocked: false,
    reqText: '국경 마을 5관문을 깨면 열려요',
  };
}

/** Home's line about what the next gate opens, while the tutorial still runs; same gates as getFeatureUnlockStatus */
export function nextUnlockHint(save: SaveData): string {
  if (isOnboardingFullyUnlocked(save)) return '';
  const c = new Set(save.clearedStages);
  if (!c.has('border_2')) return '2관문을 깨면 덱과 장비가 열려요';
  if (!c.has('border_3')) return '3관문을 깨면 소환과 상점, 첫 10회 무료 소환이 열려요';
  if (!c.has('border_4')) return '4관문을 깨면 5장 카드 조합이 열려요';
  return '5관문을 깨면 다섯 지역, 자유 대전, 오늘의 촛불, 시련의 탑이 열려요';
}

/** First-run stars a black-candle land needs, by its place in the black-candle order (of 45) */
// (balance stage 5 economy check: 30/34/38/41/44 needed no replays; these ask ~48 replays for a 1 h/day player)
export const HARD_LAND_STAR_REQ = [36, 39, 42, 44, 45] as const;

/** The black candle's land order: the order the guardians fell the first time, then any left in map order */
export function hardLandOrder(save: SaveData): string[] {
  const lands = WORLD_REGIONS.filter(r => r.id !== 'reg_border' && r.id !== 'reg_constellation').map(r => r.id);
  const byBoss = (save.clearedStages ?? [])
    .filter(id => (ELEMENTAL_BOSS_STAGE_IDS as readonly string[]).includes(id))
    .map(id => lands.find(r => getWorldRegion(r).stages[0].id.startsWith(id.split('_')[0] + '_'))!)
    .filter(Boolean);
  return [...new Set([...byBoss, ...lands])];
}

export function isRegionUnlocked(
  save: SaveData,
  regionId: string,
  hardMode = isHardModeActive(save)
): { unlocked: boolean; reason?: string } {
  if (hardMode) {
    if (!isHardModeUnlocked(save)) {
      return { unlocked: false, reason: '보통 모드 마지막 관문을 깨면 검은 촛불이 열려요' };
    }
    if (regionId === 'reg_border') return { unlocked: true };
    const hardCleared = save.hardClearedStages ?? [];
    if (regionId !== 'reg_constellation') {
      if (!hardCleared.includes('border_5')) return { unlocked: false, reason: '검은 촛불 국경 마을 5관문을 깨면 열려요' };
      // Balance stage 5 (user decision): the black candle opens one land at a time, in the order the player beat the
      // guardians the first time; each also asks for that land's first-run stars (a light growth step, no date gate)
      const order = hardLandOrder(save);
      const idx = order.indexOf(regionId);
      const prev = order[idx - 1];
      if (prev) {
        const prevBoss = `${getWorldRegion(prev).stages[0].id.split('_')[0]}_15`;
        if (!hardCleared.includes(prevBoss)) return { unlocked: false, reason: `검은 촛불 ${getWorldRegion(prev).name} 수호자를 이기면 열려요` };
      }
      const need = HARD_LAND_STAR_REQ[Math.max(0, idx)];
      const have = getRegionEarnedStars(save, regionId, false).earned;
      return have >= need
        ? { unlocked: true }
        : { unlocked: false, reason: `보통 모드 ${getWorldRegion(regionId).name}에서 별 ${need}개를 모으면 열려요 (지금 ${have}개)` };
    }
    const hardPurifiedCount = ELEMENTAL_BOSS_STAGE_IDS.filter(id => hardCleared.includes(id)).length;
    return hardPurifiedCount >= 5
      ? { unlocked: true }
      : { unlocked: false, reason: `검은 촛불 다섯 지역의 보스를 모두 이기면 열려요 (지금 ${hardPurifiedCount}/5)` };
  }

  if (regionId === 'reg_border') return { unlocked: true };
  const borderDone = isOnboardingFullyUnlocked(save);
  if (regionId !== 'reg_constellation') {
    return borderDone
      ? { unlocked: true }
      : { unlocked: false, reason: '국경 마을 5관문을 깨면 열려요' };
  }
  const purifiedCount = ELEMENTAL_BOSS_STAGE_IDS.filter(id => save.clearedStages.includes(id)).length;
  return purifiedCount >= 5
    ? { unlocked: true }
    : { unlocked: false, reason: `다섯 지역의 보스를 모두 이기면 열려요 (지금 ${purifiedCount}/5)` };
}

export function isWorldStageUnlocked(
  save: SaveData,
  stageId: string,
  hardMode = isHardModeActive(save)
): boolean {
  const st = getWorldStage(stageId);
  if (!st) return false;
  if (!isRegionUnlocked(save, st.regionId, hardMode).unlocked) return false;
  if (st.stageNo === 1) return true;
  const reg = getWorldRegion(st.regionId);
  const prev = reg.stages.find(s => s.stageNo === st.stageNo - 1);
  const cleared = hardMode ? (save.hardClearedStages ?? []) : save.clearedStages;
  return prev ? cleared.includes(prev.id) : true;
}

export function evaluateStageStars(
  stage: WorldStageDef,
  won: boolean,
  tel: BattleTelemetry
): [boolean, boolean, boolean] {
  if (!won) return [false, false, false];
  const star1 = true;
  const star2 = tel.playerHp * 2 >= tel.playerMaxHp;
  let star3 = false;
  const r = stage.star3Rule;
  if (r.kind === 'maxRounds') star3 = tel.roundsElapsed <= r.turns;
  else if (r.kind === 'maxAllyDeaths') star3 = tel.playerAllyDeaths <= r.count;
  else if (r.kind === 'noSpells') star3 = tel.playerSpellsCast <= 1;
  else if (r.kind === 'useMasterSkill') star3 = tel.playerMasterSkillUsed;
  else if (r.kind === 'summonHighTier') star3 = tel.playerHighTierSummoned;
  return [star1, star2, star3];
}

export function getStageStarArray(
  save: SaveData,
  stageId: string,
  hardMode = false
): [boolean, boolean, boolean] {
  const starsMap = hardMode ? save.hardStageStars : save.stageStars;
  const cleared = hardMode ? (save.hardClearedStages ?? []) : save.clearedStages;
  const rec = starsMap?.[stageId];
  if (rec) return [Boolean(rec[0]), Boolean(rec[1]), Boolean(rec[2])];
  if (cleared.includes(stageId)) return [true, false, false];
  return [false, false, false];
}

export function getRegionEarnedStars(
  save: SaveData,
  regionId: string,
  hardMode = false
): { earned: number; max: number } {
  const reg = getWorldRegion(regionId);
  let earned = 0;
  for (const st of reg.stages) {
    const arr = getStageStarArray(save, st.id, hardMode);
    earned += Number(arr[0]) + Number(arr[1]) + Number(arr[2]);
  }
  return { earned, max: reg.stages.length * 3 };
}

export function getTotalWorldStars(
  save: SaveData,
  hardMode = false
): { earned: number; max: number } {
  let earned = 0;
  let max = 0;
  for (const reg of WORLD_REGIONS) {
    const r = getRegionEarnedStars(save, reg.id, hardMode);
    earned += r.earned;
    max += r.max;
  }
  return { earned, max };
}

export function getCombinedWorldStars(save: SaveData): {
  normal: number;
  hard: number;
  total: number;
  maxNormal: 255;
  maxHard: 255;
  maxTotal: 510;
} {
  const normal = getTotalWorldStars(save, false).earned;
  const hard = getTotalWorldStars(save, true).earned;
  return {
    normal,
    hard,
    total: normal + hard,
    maxNormal: 255,
    maxHard: 255,
    maxTotal: 510,
  };
}

export function hasClaimableRegionStarChest(
  save: SaveData,
  regionId?: string,
  hardMode = isHardModeActive(save)
): boolean {
  if (hardMode && !isHardModeUnlocked(save)) return false;
  const claimed = new Set(hardMode ? (save.hardRegionStarClaims ?? []) : (save.regionStarClaims ?? []));
  const regions = regionId ? [getWorldRegion(regionId)] : WORLD_REGIONS;
  for (const reg of regions) {
    const { earned } = getRegionEarnedStars(save, reg.id, hardMode);
    if (
      reg.starChests.some(
        ch => !claimed.has(ch.id) && earned >= ch.reqStars
      )
    ) {
      return true;
    }
  }
  return false;
}

// =========================================================================
// STAGE REWARD BAND ODDS & 3-PICK-1 LOOT GENERATOR (With 10-Try Rare+ Pity!)
// =========================================================================

/** Normal mode: a 고급+ card within this many wins without one; 검은 촛불: a 희귀+ card within STAGE_REWARD_PITY_LIMIT */
export const STAGE_REWARD_PITY_LIMIT = 10;
export const STAGE_REWARD_PITY_LIMIT_NORMAL = 15;

/** The reward floor promise for a mode: within `limit` wins, a card of `grade` or better */
export function stageRewardPity(hardMode: boolean): { limit: number; grade: Grade } {
  return hardMode ? { limit: STAGE_REWARD_PITY_LIMIT, grade: 3 } : { limit: STAGE_REWARD_PITY_LIMIT_NORMAL, grade: 2 };
}

type BandOdds = readonly [number, number, number, number, number];
/**
 * Reward-card grade odds by land strength (guardians beaten, 0-4) and gate stretch [1-4, 5-10, 11-14, boss].
 * Balance stage 5 (user decisions: half-speed growth; high grades rare): odds rise with the lands beaten, not only
 * with the gate number, so early lands give 일반 cards and 영웅/전설 stay rare.
 */
const LAND_ODDS: BandOdds[][] = [
  [[97, 3, 0, 0, 0], [95, 5, 0, 0, 0], [92, 8, 0, 0, 0], [72, 25, 3, 0, 0]],
  [[94, 6, 0, 0, 0], [91, 9, 0, 0, 0], [88, 11, 1, 0, 0], [60, 34, 6, 0, 0]],
  [[89, 10, 1, 0, 0], [85, 14, 1, 0, 0], [81, 17, 2, 0, 0], [45, 45, 10, 0, 0]],
  [[84, 14, 2, 0, 0], [79, 18, 3, 0, 0], [74, 22, 4, 0, 0], [35, 50, 14, 1, 0]],
  [[78, 19, 3, 0, 0], [73, 23, 4, 0, 0], [68, 27, 5, 0, 0], [25, 53, 20, 2, 0]],
];
const HARD_LAND_ODDS: BandOdds[][] = [
  [[50, 40, 9, 1, 0], [45, 43, 11, 1, 0], [40, 45, 13, 2, 0], [10, 45, 38, 7, 0]],
  [[45, 43, 11, 1, 0], [40, 45, 13, 2, 0], [35, 46, 16, 3, 0], [5, 42, 43, 10, 0]],
  [[40, 45, 13, 2, 0], [35, 46, 16, 3, 0], [30, 47, 19, 4, 0], [0, 40, 46, 13, 1]],
  [[35, 46, 16, 3, 0], [30, 47, 19, 4, 0], [25, 48, 22, 5, 0], [0, 35, 48, 15, 2]],
  [[30, 47, 19, 4, 0], [25, 48, 22, 5, 0], [20, 48, 26, 6, 0], [0, 30, 50, 18, 2]],
];

/**
 * Returns [g1%, g2%, g3%, g4%, g5%] for a gate, its mode, and how many land guardians the player has beaten.
 * `repeat`: a guardian beaten again rolls like gates 11-14 (balance stage 5: farming the last bosses gave 영웅+ cards
 * 20-66% of the time).
 */
export function getStageBandOdds(stage: WorldStageDef, hardMode = false, tier = 0, repeat = false): BandOdds {
  const t = Math.max(0, Math.min(4, tier));
  const seg = stage.nodeKind === 'boss' && !repeat ? 3 : stage.stageNo >= 11 || stage.nodeKind === 'boss' ? 2 : stage.stageNo >= 5 ? 1 : 0;
  if (stage.regionId === 'reg_border') return hardMode ? [60, 35, 5, 0, 0] : [100, 0, 0, 0, 0];
  if (stage.regionId === 'reg_constellation') {
    const boss = stage.nodeKind === 'boss' && !repeat;
    if (hardMode) return boss ? [0, 20, 50, 26, 4] : [15, 45, 32, 7, 1];
    return boss ? [10, 50, 33, 6, 1] : [55, 35, 9, 1, 0];
  }
  return (hardMode ? HARD_LAND_ODDS : LAND_ODDS)[t][seg];
}

function rollBandGrade(
  odds: readonly [number, number, number, number, number],
  rng: () => number
): Grade {
  let r = rng() * 100;
  for (let i = 0; i < GRADES.length; i++) {
    r -= odds[i];
    if (r < 0) return GRADES[i];
  }
  return 1;
}

/**
 * Generates 3 distinct reward card candidates for the player's 3-Pick-1 Victory Loot choice:
 * - 80% region element / 20% other elements & neutral (NEVER includes ending-exclusive 'd_stag')
 * - First clear of an elite or boss gate lifts one candidate by +1 grade (balance stage 5; it was all three, every gate)
 * - Pity: normal mode 15 wins without 고급+, black candle 10 wins without 희귀+, then slot 0 meets the floor
 */
export function rollStageRewardChoices(
  save: SaveData,
  stage: WorldStageDef,
  firstClear: boolean,
  rng: () => number = Math.random,
  hardMode = false
): { choices: string[]; pityTriggered: boolean } {
  const reg = getWorldRegion(stage.regionId);
  const odds = getStageBandOdds(stage, hardMode, getGateTier(save, stage.id, hardMode), !firstClear);
  const eligible = COLLECTIBLE_CARDS.filter(c => c.id !== 'd_stag' && c.rarity !== 'UR');
  const regionalPool = eligible.filter(c =>
    reg.el === 'neutral' || reg.id === 'reg_constellation' ? true : c.el === reg.el
  );
  const offPool = eligible.filter(c => c.el !== reg.el);

  const usedBases = new Set<string>();
  const grades: Grade[] = [];
  const baseIds: string[] = [];

  for (let i = 0; i < 3; i++) {
    const useRegional = regionalPool.length > 0 && (offPool.length === 0 || rng() < 0.8);
    const pool = (useRegional ? regionalPool : offPool).filter(c => !usedBases.has(c.id));
    const fallbackPool = eligible.filter(c => !usedBases.has(c.id));
    const src = pool.length > 0 ? pool : fallbackPool;
    const picked = src[Math.floor(rng() * src.length)] ?? eligible[i % eligible.length];
    usedBases.add(picked.id);
    baseIds.push(picked.id);

    let g = rollBandGrade(odds, rng);
    if (firstClear && i === 0 && stage.nodeKind !== 'normal') {
      g = Math.min(5, g + 1) as Grade;
    }
    grades.push(g);
  }

  const rule = stageRewardPity(hardMode);
  // Each mode counts its own wins without the floor grade (balance stage 5: one shared count misled the screen)
  let pity = (hardMode ? save.stageRewardPityHard : save.stageRewardPity) ?? 0;
  let pityTriggered = false;
  if (!grades.some(g => g >= rule.grade)) {
    if (pity >= rule.limit - 1) {
      grades[0] = rule.grade;
      pity = 0;
      pityTriggered = true;
    } else {
      pity += 1;
    }
  } else {
    pity = 0;
  }
  if (hardMode) save.stageRewardPityHard = pity;
  else save.stageRewardPity = pity;

  const choices = baseIds.map((b, idx) => withGrade(b, grades[idx]));
  return { choices, pityTriggered };
}

/**
 * The land the road continues in, for 이어하기 and the map's first pick: the land of the last gate started (while
 * it is open and unfinished), else the first open land with a gate to clear. Once every gate is walked: a land with
 * a star chest waiting, else the one missing the most stars.
 */
export function pickRoadRegion(save: SaveData, hard: boolean): WorldRegionDef {
  const cleared = new Set(hard ? (save.hardClearedStages ?? []) : save.clearedStages);
  const open = (r: WorldRegionDef) => isRegionUnlocked(save, r.id, hard).unlocked;
  const unfinished = (r: WorldRegionDef) => r.stages.some(st => !cleared.has(st.id));
  const last = WORLD_REGIONS.find(r => r.id === save.lastRegion?.[hard ? 'hard' : 'normal']);
  if (last && open(last) && unfinished(last)) return last;
  const next = WORLD_REGIONS.find(r => open(r) && unfinished(r));
  if (next) return next;
  const chest = WORLD_REGIONS.find(r => open(r) && hasClaimableRegionStarChest(save, r.id, hard));
  if (chest) return chest;
  const gap = (r: WorldRegionDef) => {
    const s = getRegionEarnedStars(save, r.id, hard);
    return s.max - s.earned;
  };
  return WORLD_REGIONS.filter(open).sort((a, b) => gap(b) - gap(a))[0] ?? WORLD_REGIONS[WORLD_REGIONS.length - 1];
}
