import { COLLECTIBLE_CARDS } from './cards';
import { Grade, GRADES, withGrade } from './grades';
import type {
  BattleTelemetry,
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
    shortDesc: '첫 턴 양측 소울 +1',
    fullDesc: '전투 첫 턴 양측 마스터가 보너스 소울(마나) +1을 획득합니다.',
  },
  forest: {
    id: 'forest',
    name: '신록의 숨결',
    el: 'forest',
    shortDesc: '턴 시작 전열 아군 HP+1',
    fullDesc: '매 턴 시작 시 전열(앞줄 0~2번 칸)에 서 있는 아군 생물이 체력을 +1 회복합니다.',
  },
  fire: {
    id: 'fire',
    name: '용암 열기',
    el: 'fire',
    shortDesc: '턴 종료 비화염 전열 1 피해',
    fullDesc: '매 턴 종료 시 전열(앞줄)의 비(非)화염 생물이 화산 열기로 1 피해를 입습니다.',
  },
  water: {
    id: 'water',
    name: '혹한의 빙원',
    el: 'water',
    shortDesc: '첫 소환 생물 보호막 부여',
    fullDesc: '전투 중 각 소환사가 처음으로 소환하는 생물에게 빙결 보호막(Shield)이 부여됩니다.',
  },
  light: {
    id: 'light',
    name: '성광의 축복',
    el: 'light',
    shortDesc: '마스터 회복량 +1 증폭',
    fullDesc: '마스터의 체력을 회복하는 모든 효과 발동 시 회복량이 +1 추가 증폭됩니다.',
  },
  dark: {
    id: 'dark',
    name: '영혼 공명',
    el: 'dark',
    shortDesc: '생물 파괴 시 마스터 HP+1',
    fullDesc: '생물이 파괴될 때마다 현재 턴 마스터가 영혼 공명으로 체력을 +1 회복합니다 (턴당 최대 2회).',
  },
  constellation: {
    id: 'constellation',
    name: '성좌의 심판',
    el: 'light',
    shortDesc: '매 턴 소울+1 · 전 생물 ATK+1',
    fullDesc: '매 턴 시작 시 추가 소울 +1을 얻으며, 전장의 모든 생물 공격력이 +1 증폭됩니다.',
  },
};

export interface WorldStageDef extends StageDef {
  regionId: string;
  stageNo: number;
  nodeKind: 'normal' | 'elite' | 'boss';
  terrain: TerrainId;
  star3Rule: Star3Rule;
  preVnId?: string;
  postVnId?: string;
  bossRewardCardId?: string;
  bossRewardEquipId?: string;
  bossRewardGems?: number;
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
    'n_merc', 'n_merc', 'n_merc', 'f_imp', 'f_wolf', 'l_wisp', 'g_sprout', 'w_slime',
    'n_captain', 'n_captain', 'f_knight', 'l_paladin', 'g_golem',
    'f_fireball', 'l_bless', 'w_icebolt', 'n_scroll', 'n_scroll', 'n_elixir',
    'f_trap_mine', 'l_trap_mirror', 'g_trap_thorn', 'f_land', 'l_land',
  ],
  forest: [
    'g_sprout', 'g_sprout', 'g_sprout', 'g_shroom', 'g_shroom', 'g_shroom', 'g_archer', 'g_archer', 'n_merc',
    'g_golem', 'g_golem', 'g_beast', 'g_beast', 'g_treant',
    'g_bloom', 'g_bloom', 'g_quake', 'g_quake',
    'g_trap_thorn', 'g_trap_thorn', 'g_trap_bark', 'g_land', 'g_land', 'n_scroll',
  ],
  fire: [
    'f_imp', 'f_imp', 'f_imp', 'f_wolf', 'f_wolf', 'f_wolf', 'f_mage', 'f_mage', 'n_merc',
    'f_knight', 'f_knight', 'f_phoenix', 'f_phoenix', 'f_dragon',
    'f_fireball', 'f_fireball', 'f_meteor', 'n_nova',
    'f_trap_mine', 'f_trap_mine', 'f_trap_ember', 'f_land', 'f_land', 'n_scroll',
  ],
  water: [
    'w_slime', 'w_slime', 'w_slime', 'w_crab', 'w_crab', 'w_siren', 'w_siren', 'w_siren', 'n_merc',
    'w_glacier', 'w_glacier', 'w_knight', 'w_knight', 'w_leviathan',
    'w_icebolt', 'w_icebolt', 'w_blizzard', 'w_blizzard',
    'w_trap_counter', 'w_trap_counter', 'w_trap_ice', 'w_land', 'w_land', 'n_scroll',
  ],
  light: [
    'l_wisp', 'l_wisp', 'l_wisp', 'l_cleric', 'l_cleric', 'l_griffin', 'l_griffin', 'n_merc', 'n_merc',
    'l_paladin', 'l_paladin', 'l_valkyrie', 'l_valkyrie', 'l_seraph',
    'l_ray', 'l_ray', 'l_bless', 'l_bless',
    'l_trap_mirror', 'l_trap_mirror', 'l_trap_revive', 'l_land', 'n_scroll', 'n_elixir',
  ],
  dark: [
    'd_bat', 'd_bat', 'd_skeleton', 'd_skeleton', 'd_skeleton', 'd_assassin', 'd_assassin', 'n_merc',
    'd_vampire', 'd_vampire', 'd_reaper', 'd_reaper', 'd_demon',
    'd_drain', 'd_drain', 'd_destroy', 'n_elixir',
    'd_trap_curse', 'd_trap_curse', 'd_trap_abyss', 'd_trap_abyss', 'd_land', 'd_land', 'n_scroll',
  ],
};

const TWINS_HYBRID_DECK: string[] = [
  'l_wisp', 'l_wisp', 'd_skeleton', 'd_skeleton', 'd_skeleton', 'l_griffin', 'd_assassin', 'd_bat',
  'l_paladin', 'l_valkyrie', 'd_vampire', 'd_reaper', 'l_seraph', 'd_demon',
  'd_drain', 'd_destroy', 'l_ray', 'l_trap_mirror', 'l_trap_revive',
  'd_trap_curse', 'w_trap_counter', 'd_land', 'l_land', 'n_elixir',
];

const STAG_CONSTELLATION_DECK: string[] = [
  'f_wolf', 'f_wolf', 'l_wisp', 'l_wisp', 'd_skeleton', 'd_skeleton', 'w_siren', 'g_archer',
  'f_knight', 'f_phoenix', 'l_valkyrie', 'w_knight', 'd_reaper', 'g_beast',
  'f_dragon', 'l_seraph', 'd_demon',
  'w_trap_counter', 'l_trap_mirror', 'l_trap_revive', 'f_trap_ember',
  'f_land', 'l_land', 'n_nova',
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
  { kind: 'maxRounds', turns: 12, label: '12라운드 이내 승리' },
  { kind: 'maxAllyDeaths', count: 3, label: '아군 생물 파괴 3체 이하 승리' },
  { kind: 'useMasterSkill', label: '마스터 권능 스킬 1회 이상 사용 승리' },
  { kind: 'noSpells', label: '마법 주문 1회 이하 사용 승리' },
  { kind: 'summonHighTier', label: '제물 강림(Lv.2 이상) 소환 승리' },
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
  vanguardNames: { name: string; sprite: string; archetype: string; quote: string }[];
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
}): WorldStageDef[] {
  const out: WorldStageDef[] = [];
  const baseDeck = BASE_ELEMENT_DECKS[cfg.el];

  for (let no = 1; no <= 15; no++) {
    const isBoss = no === 15;
    const isElite = no === 5 || no === 10;
    const nodeKind: WorldStageDef['nodeKind'] = isBoss ? 'boss' : isElite ? 'elite' : 'normal';
    const band: 1 | 2 | 3 | 4 = no >= 11 ? 3 : no >= 6 ? 2 : 1;
    const id = `${cfg.prefix}_${no}`;

    let name = '';
    let sprite = '';
    let archetype = '';
    let quote = '';
    let deck = scaleEnemyDeck(baseDeck, band);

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
    } else if (no === 10) {
      name = cfg.elite10.name;
      sprite = cfg.elite10.sprite;
      archetype = cfg.elite10.archetype;
      quote = cfg.elite10.quote;
      if (cfg.elite10.useTwinsDeck) deck = scaleEnemyDeck(TWINS_HYBRID_DECK, band);
    } else {
      const vg = cfg.vanguardNames[(no - 1) % cfg.vanguardNames.length];
      name = vg.name;
      sprite = vg.sprite;
      archetype = vg.archetype;
      quote = vg.quote;
    }

    const hp = isBoss
      ? cfg.boss15.hp
      : no === 10
        ? 30
        : no === 5
          ? 26
          : no >= 11
            ? 25 + Math.floor(no / 2)
            : no >= 6
              ? 20 + no
              : 21 + no;
    const difficulty: StageDef['difficulty'] = isBoss || no >= 11 ? 'hard' : no >= 5 ? 'normal' : 'easy';
    const manaBonus = isBoss ? 1 : 0;
    const rewardGold = ELEMENTAL_REWARD_GOLD[no - 1];
    const firstClearGold = ELEMENTAL_FIRST_GOLD[no - 1];
    const star3Rule = isBoss
      ? { kind: 'maxRounds', turns: 15, label: '15라운드 이내 보스 정화 승리' } as const
      : STAR3_ROTATION[(no - 1) % STAR3_ROTATION.length];

    const preVnId = no === 1 || no === 5 || no === 10 || no === 15 ? `${id}_pre` : undefined;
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
      star3Rule,
      preVnId,
      postVnId,
      bossRewardCardId: isBoss ? cfg.boss15.rewardCardId : undefined,
      bossRewardEquipId: isBoss ? cfg.boss15.rewardEquipId : undefined,
      bossRewardGems: isBoss ? 200 : undefined,
    });
  }
  return out;
}

// =========================================================================
// 7 WORLD REGIONS (85 COMPLETE PLAYABLE STAGES!)
// =========================================================================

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
    hp: 20,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '전열에 아군을 세워 마스터를 호위해 보십시오! 기본기가 곧 생명입니다.',
    archetype: '기초 전열 호위 · Lv.1 전개',
    rewardGold: 80,
    firstClearGold: 120,
    deck: BASE_ELEMENT_DECKS.neutral.map(id => (id === 'n_captain' ? 'n_merc' : id)),
    star3Rule: { kind: 'maxRounds', turns: 10, label: '10라운드 이내 승리' },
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
    sprite: 'archer',
    title: '국경 마을 · 제2관문',
    masterId: 'sera',
    el: 'forest',
    hp: 22,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '원거리 사수는 전열 너머를 노립니다. 무료 위치 교체로 진형을 바꿔 보세요!',
    archetype: '원거리 견제 · 위치 기동',
    rewardGold: 90,
    firstClearGold: 140,
    deck: BASE_ELEMENT_DECKS.forest.map(id => (id === 'g_treant' ? 'g_archer' : id)),
    star3Rule: { kind: 'maxAllyDeaths', count: 2, label: '아군 파괴 2체 이하 승리' },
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
    masterId: 'sera',
    el: 'light',
    hp: 24,
    difficulty: 'easy',
    manaBonus: 0,
    quote: '마스터 권능 스킬과 주문 한 방이 승패를 가릅니다!',
    archetype: '성광 치유 · 보호막 기초',
    rewardGold: 100,
    firstClearGold: 160,
    deck: BASE_ELEMENT_DECKS.light.map(id => (id === 'l_seraph' ? 'l_paladin' : id)),
    star3Rule: { kind: 'useMasterSkill', label: '마스터 권능 스킬 1회 이상 사용 승리' },
  },
  {
    id: 'border_4',
    regionId: 'reg_border',
    stageNo: 4,
    chapter: 4,
    nodeKind: 'elite',
    terrain: 'border',
    name: '변경 수비 조장',
    sprite: 'knight',
    title: '국경 마을 · 제4관문',
    masterId: 'kain',
    el: 'fire',
    hp: 26,
    difficulty: 'normal',
    manaBonus: 0,
    quote: '약한 생물을 제물로 바쳐 Lv.2 정예 기사를 강림시켜 보아라!',
    archetype: '제물 강림 · 기사단 시너지',
    rewardGold: 130,
    firstClearGold: 190,
    deck: BASE_ELEMENT_DECKS.fire.map(id => (id === 'f_dragon' ? 'f_knight' : id)),
    star3Rule: { kind: 'summonHighTier', label: '제물 강림(Lv.2 이상) 소환 승리' },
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
    hp: 30,
    difficulty: 'normal',
    manaBonus: 0,
    quote: '사슴왕의 촛불 안개를 헤치고 나아갈 자격이 있는지, 내 검으로 시험하겠다!',
    archetype: '중립 지휘관 · 전열 진형 돌파',
    rewardGold: 180,
    firstClearGold: 300,
    deck: scaleEnemyDeck(BASE_ELEMENT_DECKS.neutral, 2),
    star3Rule: { kind: 'maxRounds', turns: 16, label: '16라운드 이내 최종 시험 돌파' },
    preVnId: 'border_5_pre',
    postVnId: 'border_5_post',
    bossRewardCardId: 'n_captain~3',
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
    hp: 34,
    difficulty: 'hard',
    manaBonus: 0,
    quote: '다섯 수호자의 인장을 지닌 자여, 성좌의 심판을 견뎌 보아라.',
    archetype: '성광 비행 · 천상 강림',
    rewardGold: 220,
    firstClearGold: 320,
    deck: scaleEnemyDeck(BASE_ELEMENT_DECKS.light, 2),
    star3Rule: { kind: 'maxRounds', turns: 13, label: '13라운드 이내 승리' },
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
    hp: 35,
    difficulty: 'hard',
    manaBonus: 0,
    quote: '꺼지지 않는 밀랍 불꽃이 너희의 기억마저 태울 것이다.',
    archetype: '심연 즉사 · 영혼 수확',
    rewardGold: 230,
    firstClearGold: 340,
    deck: scaleEnemyDeck(BASE_ELEMENT_DECKS.dark, 3),
    star3Rule: { kind: 'maxAllyDeaths', count: 3, label: '아군 파괴 3체 이하 승리' },
  },
  {
    id: 'star_3',
    regionId: 'reg_constellation',
    stageNo: 3,
    chapter: 3,
    nodeKind: 'elite',
    terrain: 'constellation',
    name: '각성한 황혼의 쌍둥이',
    sprite: 'twins',
    title: '영혼의 성좌 · 황혼의 문',
    masterId: 'nox',
    el: 'dark',
    hp: 35,
    difficulty: 'hard',
    manaBonus: 1,
    quote: '이제 진실을 알았으니, 우리 남매의 마지막 전력으로 너희의 각오를 확인하겠다!',
    archetype: '성광·심연 완전 조화 덱',
    rewardGold: 260,
    firstClearGold: 380,
    deck: scaleEnemyDeck(TWINS_HYBRID_DECK, 3),
    star3Rule: { kind: 'useMasterSkill', label: '마스터 권능 스킬 사용 승리' },
  },
  {
    id: 'star_4',
    regionId: 'reg_constellation',
    stageNo: 4,
    chapter: 4,
    nodeKind: 'elite',
    terrain: 'constellation',
    name: '사슴왕의 홍련 환영',
    sprite: 'draco',
    title: '영혼의 성좌 · 왕좌 앞뜰',
    masterId: 'kain',
    el: 'fire',
    hp: 38,
    difficulty: 'hard',
    manaBonus: 1,
    quote: '천 년 전 패배한 영웅들의 잔향이 왕좌를 지키고 있다!',
    archetype: '고등급 제물 올스타',
    rewardGold: 280,
    firstClearGold: 420,
    deck: scaleEnemyDeck(BASE_ELEMENT_DECKS.fire, 3),
    star3Rule: { kind: 'summonHighTier', label: '제물 강림(Lv.2 이상) 소환 승리' },
  },
  {
    id: 'star_5',
    regionId: 'reg_constellation',
    stageNo: 5,
    chapter: 5,
    nodeKind: 'boss',
    terrain: 'constellation',
    name: '촛불 사슴왕',
    guardian: 'stag',
    title: '영혼의 성좌 · 최종 결전',
    masterId: 'kain',
    el: 'light',
    hp: 45,
    difficulty: 'hard',
    manaBonus: 1,
    quote: '내 뿔의 촛불은 천 년간 거둬들인 소환사들의 영혼이다. 영원한 안식에 불을 보태어라!',
    archetype: '천년의 봉인 군주 · 전설 올스타',
    rewardGold: 400,
    firstClearGold: 700,
    deck: scaleEnemyDeck(STAG_CONSTELLATION_DECK, 4),
    star3Rule: { kind: 'maxRounds', turns: 16, label: '16라운드 이내 사슴왕 완전 봉인' },
    preVnId: 'star_5_pre',
    postVnId: 'star_5_post',
    bossRewardCardId: 'l_valkyrie~5',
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
      { id: 'rc_border_5', reqStars: 5, rewardGems: 100, rewardGold: 120, rewardCardId: 'n_merc~3' },
      { id: 'rc_border_10', reqStars: 10, rewardGems: 160, rewardGold: 200, rewardCardId: 'n_captain~4' },
      { id: 'rc_border_15', reqStars: 15, rewardGems: 260, rewardGold: 320, rewardCardId: 'n_nova~5', titleBadge: '국경의 개척자' },
    ],
    stages: BORDER_STAGES,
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
      { id: 'rc_forest_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'g_golem~3' },
      { id: 'rc_forest_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'g_beast~4' },
      { id: 'rc_forest_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'g_treant~4', titleBadge: '신록의 정화자' },
    ],
    stages: build15StagesForElementRegion({
      regionId: 'reg_forest',
      prefix: 'forest',
      regionName: '고대 수림',
      el: 'forest',
      terrain: 'forest',
      masterId: 'sera',
      vanguardNames: [
        { name: '포자 숲 파수꾼', sprite: 'archer', archetype: '대지 맹독 · 원거리', quote: '검은 안개에 물든 숲에 발을 들이지 마라!' },
        { name: '바위 이끼 수호병', sprite: 'golem', archetype: '대지 가시 · 수비벽', quote: '뿌리가 명하는 대로 침입자를 막아선다.' },
        { name: '신록의 야수 조련사', sprite: 'beast', archetype: '야수 성장 · 돌파', quote: '성난 숲의 송곳니가 네 방패를 찢을 것이다!' },
      ],
      elite5: {
        name: '숲지기 에린',
        sprite: 'erin',
        archetype: '대지 맹독·가시 반사 엘리트',
        quote: '세계수님이 고통에 울부짖고 계셔… 너희도 사슴왕의 앞잡이냐!',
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
        rewardCardId: 'g_treant~3',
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
      { id: 'rc_fire_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'f_knight~3' },
      { id: 'rc_fire_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'f_phoenix~4' },
      { id: 'rc_fire_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'f_dragon~4', titleBadge: '홍련의 용제' },
    ],
    stages: build15StagesForElementRegion({
      regionId: 'reg_fire',
      prefix: 'fire',
      regionName: '용암 화구',
      el: 'fire',
      terrain: 'fire',
      masterId: 'kain',
      vanguardNames: [
        { name: '화구 열풍 술사', sprite: 'mage', archetype: '화염 화상 · 주문 포격', quote: '화산의 열기 속에서 비화염 전열은 버티지 못한다!' },
        { name: '적염 선봉 기사', sprite: 'knight', archetype: '화염 속공 · 전열 돌파', quote: '불꽃보다 빠르게 적진을 유린하라!' },
        { name: '불꽃 송곳니 기수', sprite: 'wolf', archetype: '야수 속공 어그로', quote: '재가 되기 전에 항복해라!' },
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
        rewardCardId: 'f_dragon~3',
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
      { id: 'rc_water_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'w_glacier~3' },
      { id: 'rc_water_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'w_knight~4' },
      { id: 'rc_water_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'w_leviathan~4', titleBadge: '빙해의 지배자' },
    ],
    stages: build15StagesForElementRegion({
      regionId: 'reg_water',
      prefix: 'water',
      regionName: '만년설 요새',
      el: 'water',
      terrain: 'water',
      masterId: 'sera',
      vanguardNames: [
        { name: '설원 창기병', sprite: 'lancer', archetype: '냉기 진형 교란 · 빙결', quote: '얼음 성벽 앞에서 너희의 전열은 무용지물이다.' },
        { name: '빙하 선율 세이렌', sprite: 'siren', archetype: '냉기 빙결 · 카운터 마법', quote: '차가운 파도 속에서 영원히 잠드세요.' },
        { name: '만년빙 수호 거병', sprite: 'glacier', archetype: '냉기 빙벽 수비', quote: '서리 방패는 결코 부서지지 않는다!' },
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
        quote: '벌써 세 번째 성역인가… 하지만 대성당이 감춘 진실엔 닿지 못할 거다.',
        useTwinsDeck: true,
      },
      boss15: {
        name: '격류의 심연룡 레비아탄',
        sprite: 'leviathan',
        hp: 34,
        archetype: '냉기 태고 수호자 · 전열 붕괴 & 빙결 보스',
        quote: '심해의 정적을 깨운 대가로, 만년설의 해일이 모든 진형을 뒤집으리라!',
        rewardCardId: 'w_leviathan~3',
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
      { id: 'rc_light_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'l_paladin~3' },
      { id: 'rc_light_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'l_valkyrie~4' },
      { id: 'rc_light_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'l_seraph~4', titleBadge: '성광의 심판자' },
    ],
    stages: build15StagesForElementRegion({
      regionId: 'reg_light',
      prefix: 'light',
      regionName: '백은 대성당',
      el: 'light',
      terrain: 'light',
      masterId: 'sera',
      vanguardNames: [
        { name: '백은 심문관', sprite: 'cleric', archetype: '성광 치유 · 보호막', quote: '대성당의 교리에 의문을 품는 것 자체가 죄악입니다.' },
        { name: '성당 천마 기사', sprite: 'griffin', archetype: '성광 비행 · 보호막 연쇄', quote: '빛의 날개 아래 불순한 자들을 정화한다!' },
        { name: '천상 발키리 근위병', sprite: 'valkyrie', archetype: '성광 비행 · 기사도', quote: '미카엘님의 성역에서 물러나라!' },
      ],
      elite5: {
        name: '백은 성기사 가웨인',
        sprite: 'gawain',
        archetype: '성광 기사도·거울 반사 엘리트',
        quote: '사슴왕을 완전히 없애는 건 불가능하다… 약간의 영혼 공물만이 세계를 유지하는 길이다!',
      },
      elite10: {
        name: '성광과 심연의 쌍둥이',
        sprite: 'twins',
        archetype: '성광·어둠 하이브리드 심판자',
        quote: '그래, 대성당이 천 년간 사슴왕에게 소환사들의 영혼을 바쳐 봉인을 연명해 왔다! 그래도 나아갈 텐가?',
        useTwinsDeck: true,
      },
      boss15: {
        name: '심판자 대천사 미카엘',
        sprite: 'seraph',
        hp: 32,
        archetype: '성광 태고 수호자 · 성역 보호막 & 부활 보스',
        quote: '희생 없는 평화는 없다! 거짓된 안식을 깨뜨리려 한다면, 천상의 검으로 너희의 의지를 증명하라!',
        rewardCardId: 'l_seraph~3',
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
      { id: 'rc_dark_15', reqStars: 15, rewardGems: 150, rewardGold: 180, rewardCardId: 'd_vampire~3' },
      { id: 'rc_dark_30', reqStars: 30, rewardGems: 250, rewardGold: 300, rewardCardId: 'd_reaper~4' },
      { id: 'rc_dark_45', reqStars: 45, rewardGems: 450, rewardGold: 500, rewardCardId: 'd_demon~4', titleBadge: '심연의 계승자' },
    ],
    stages: build15StagesForElementRegion({
      regionId: 'reg_dark',
      prefix: 'dark',
      regionName: '망자의 계곡',
      el: 'dark',
      terrain: 'dark',
      masterId: 'nox',
      vanguardNames: [
        { name: '그림자 암살단', sprite: 'assassin', archetype: '어둠 속공 · 급습', quote: '루시퍼님의 침묵을 방해하는 자는 그림자 속에 묻힌다.' },
        { name: '혈월의 귀족 뱀파이어', sprite: 'vampire', archetype: '어둠 흡혈 · 해골 군단', quote: '이 계곡의 어둠은 사악함이 아니라 슬픔으로 빚어졌지.' },
        { name: '안개 협곡 사신', sprite: 'reaper', archetype: '어둠 즉사 · 묘지 공명', quote: '죽음을 두려워한다면 발길을 돌려라.' },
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
        quote: '루시퍼는 홀로 사슴왕의 저주를 자기 몸에 가두고 있었다. 그를 해방시킬 수 있는 건 너희뿐이야!',
        useTwinsDeck: true,
      },
      boss15: {
        name: '저주를 짊어진 마왕 루시퍼',
        sprite: 'demon',
        hp: 33,
        archetype: '어둠 태고 수호자 · 불사 군단 & 영혼 흡수 보스',
        quote: '더 가까이 오지 마라… 내 안의 촛불 저주가 폭주하기 전에, 전력으로 나를 쓰러뜨려 정화해 다오!',
        rewardCardId: 'd_demon~3',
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
    guardianName: '촛불 사슴왕',
    mapX: 50,
    mapY: 14,
    connections: [],
    starChests: [
      { id: 'rc_star_5', reqStars: 5, rewardGems: 200, rewardGold: 250, rewardCardId: 'w_leviathan~5' },
      { id: 'rc_star_10', reqStars: 10, rewardGems: 350, rewardGold: 400, rewardCardId: 'd_demon~5' },
      { id: 'rc_star_15', reqStars: 15, rewardGems: 600, rewardGold: 800, rewardCardId: 'l_seraph~5', titleBadge: '성좌의 구원자' },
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
      : { unlocked: false, reqText: '국경 마을 제2관문 클리어 시 해금 (또는 ⚡ 튜토리얼 건너뛰기)' };
  }
  if (feature === 'shop') {
    return c.has('border_3')
      ? { unlocked: true }
      : { unlocked: false, reqText: '국경 마을 제3관문 클리어 시 해금 (또는 ⚡ 튜토리얼 건너뛰기)' };
  }
  if (feature === 'craft') {
    return c.has('border_4')
      ? { unlocked: true }
      : { unlocked: false, reqText: '국경 마을 제4관문 클리어 시 해금 (또는 ⚡ 튜토리얼 건너뛰기)' };
  }
  return {
    unlocked: false,
    reqText: '국경 마을 제5관문(최종 시험) 클리어 시 완전 해금 (또는 ⚡ 튜토리얼 건너뛰기)',
  };
}

export function isRegionUnlocked(save: SaveData, regionId: string): { unlocked: boolean; reason?: string } {
  if (regionId === 'reg_border') return { unlocked: true };
  const borderDone = isOnboardingFullyUnlocked(save);
  if (regionId !== 'reg_constellation') {
    return borderDone
      ? { unlocked: true }
      : { unlocked: false, reason: '국경 마을 최종 시험(제5관문) 통과 후 5대 속성 지역이 자유 순서로 해금됩니다.' };
  }
  const purifiedCount = ELEMENTAL_BOSS_STAGE_IDS.filter(id => save.clearedStages.includes(id)).length;
  return purifiedCount >= 5
    ? { unlocked: true }
    : { unlocked: false, reason: `5대 속성 지역의 수호자 보스를 모두 정화하면 해금됩니다 (${purifiedCount}/5 정화 완료)` };
}

export function isWorldStageUnlocked(save: SaveData, stageId: string): boolean {
  const st = getWorldStage(stageId);
  if (!st) return false;
  if (!isRegionUnlocked(save, st.regionId).unlocked) return false;
  if (st.stageNo === 1) return true;
  const reg = getWorldRegion(st.regionId);
  const prev = reg.stages.find(s => s.stageNo === st.stageNo - 1);
  return prev ? save.clearedStages.includes(prev.id) : true;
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

export function getStageStarArray(save: SaveData, stageId: string): [boolean, boolean, boolean] {
  const rec = save.stageStars?.[stageId];
  if (rec) return [Boolean(rec[0]), Boolean(rec[1]), Boolean(rec[2])];
  if (save.clearedStages.includes(stageId)) return [true, false, false];
  return [false, false, false];
}

export function getRegionEarnedStars(save: SaveData, regionId: string): { earned: number; max: number } {
  const reg = getWorldRegion(regionId);
  let earned = 0;
  for (const st of reg.stages) {
    const arr = getStageStarArray(save, st.id);
    earned += Number(arr[0]) + Number(arr[1]) + Number(arr[2]);
  }
  return { earned, max: reg.stages.length * 3 };
}

export function getTotalWorldStars(save: SaveData): { earned: number; max: number } {
  let earned = 0;
  let max = 0;
  for (const reg of WORLD_REGIONS) {
    const r = getRegionEarnedStars(save, reg.id);
    earned += r.earned;
    max += r.max;
  }
  return { earned, max };
}

export function hasClaimableRegionStarChest(save: SaveData, regionId?: string): boolean {
  const claimed = new Set(save.regionStarClaims ?? []);
  const regions = regionId ? [getWorldRegion(regionId)] : WORLD_REGIONS;
  for (const reg of regions) {
    const { earned } = getRegionEarnedStars(save, reg.id);
    if (reg.starChests.some(ch => !claimed.has(ch.id) && earned >= ch.reqStars)) return true;
  }
  return false;
}

// =========================================================================
// STAGE REWARD BAND ODDS & 3-PICK-1 LOOT GENERATOR (With 10-Try Rare+ Pity!)
// =========================================================================

export const STAGE_REWARD_PITY_LIMIT = 10;

/** Returns [g1%, g2%, g3%, g4%, g5%] according to GAME_DESIGN.md 4-3 stage band table. */
export function getStageBandOdds(stage: WorldStageDef): readonly [number, number, number, number, number] {
  if (stage.nodeKind === 'boss') return [0, 40, 35, 20, 5];
  if (stage.stageNo >= 11 || stage.regionId === 'reg_constellation') return [45, 32, 17, 6, 0];
  if (stage.stageNo >= 6) return [55, 33, 12, 0, 0];
  return [70, 30, 0, 0, 0];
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
 * - 80% region element / 20% other elements & neutral
 * - First clear bumps each rolled grade by +1 (up to g5)
 * - 10-consecutive clears without Rare+ (g3+) triggers 100% Rare+ pity on slot 0!
 */
export function rollStageRewardChoices(
  save: SaveData,
  stage: WorldStageDef,
  firstClear: boolean,
  rng: () => number = Math.random
): { choices: string[]; pityTriggered: boolean } {
  const reg = getWorldRegion(stage.regionId);
  const odds = getStageBandOdds(stage);
  const regionalPool = COLLECTIBLE_CARDS.filter(c =>
    reg.el === 'neutral' || reg.id === 'reg_constellation' ? c.rarity !== 'UR' : c.el === reg.el && c.rarity !== 'UR'
  );
  const offPool = COLLECTIBLE_CARDS.filter(c => c.el !== reg.el && c.rarity !== 'UR');

  const usedBases = new Set<string>();
  const grades: Grade[] = [];
  const baseIds: string[] = [];

  for (let i = 0; i < 3; i++) {
    const useRegional = regionalPool.length > 0 && (offPool.length === 0 || rng() < 0.8);
    const pool = (useRegional ? regionalPool : offPool).filter(c => !usedBases.has(c.id));
    const fallbackPool = COLLECTIBLE_CARDS.filter(c => !usedBases.has(c.id) && c.rarity !== 'UR');
    const src = pool.length > 0 ? pool : fallbackPool;
    const picked = src[Math.floor(rng() * src.length)] ?? COLLECTIBLE_CARDS[i];
    usedBases.add(picked.id);
    baseIds.push(picked.id);

    let g = rollBandGrade(odds, rng);
    if (firstClear) {
      g = Math.min(5, g + 1) as Grade;
    }
    grades.push(g);
  }

  let pity = save.stageRewardPity ?? 0;
  let pityTriggered = false;
  if (!grades.some(g => g >= 3)) {
    if (pity >= STAGE_REWARD_PITY_LIMIT - 1) {
      grades[0] = 3;
      pity = 0;
      pityTriggered = true;
    } else {
      pity += 1;
    }
  } else {
    pity = 0;
  }
  save.stageRewardPity = pity;

  const choices = baseIds.map((b, idx) => withGrade(b, grades[idx]));
  return { choices, pityTriggered };
}
