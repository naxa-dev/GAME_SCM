import type { ElementType, StageDef } from '../types';

export const MIN_DECK_SIZE = 20;
export const MAX_DECK_SIZE = 30;
export const DECK_SIZE = 24;
export const MAX_COPIES = 3;
export const MAX_MYTHIC_PER_CARD = 1;
export const MAX_UR_PER_CARD = 1;

export const STARTER_DECK: string[] = [
  // 화염 + 성광 용기사단 밸런스 입문 덱 (24장)
  'f_imp', 'f_imp', 'f_wolf', 'f_wolf', 'f_mage', 'f_mage',
  'l_wisp', 'l_wisp', 'l_cleric', 'l_griffin',
  'n_merc', 'n_merc',
  // Lv.2 제물 생물 (5장: SR 불사조 포함)
  'f_knight', 'f_knight', 'l_paladin', 'l_paladin', 'f_phoenix',
  // Lv.3 에이스 (1장: UR 염제 바하무트)
  'f_dragon',
  // 마법 / 함정 / 랜드 (6장)
  'f_fireball', 'f_fireball', 'f_phoenix',
  'f_trap_mine', 'l_trap_mirror',
  'f_land',
];

export const STARTER_DECK_SPIRIT: string[] = [
  // 세라 · 성광/냉기 정령·기사 수호 덱 (24장)
  'l_wisp', 'l_wisp', 'l_wisp', 'l_cleric', 'l_cleric', 'l_griffin',
  'w_slime', 'w_slime', 'w_crab', 'l_seraph', 'g_sprout', 'g_sprout',
  // Lv.2 제물 생물 (4장)
  'l_paladin', 'l_paladin', 'l_valkyrie', 'n_captain',
  // 마법 / 함정 / 랜드 (8장)
  'l_ray', 'l_ray', 'w_icebolt', 'w_icebolt', 'g_bloom',
  'l_trap_mirror', 'w_trap_ice', 'l_land',
];

export const STARTER_DECK_UNDEAD: string[] = [
  // 녹스 · 심연 언데드·야수 제물 덱 (24장)
  'd_bat', 'd_bat', 'd_skeleton', 'd_skeleton', 'f_imp', 'f_imp',
  'f_wolf', 'f_wolf', 'f_mage', 'n_merc', 'n_merc', 'g_shroom',
  // Lv.2 제물 생물 (5장)
  'd_vampire', 'd_vampire', 'd_reaper', 'f_knight', 'n_captain',
  // Lv.3 에이스 (1장)
  'f_dragon',
  // 마법 / 함정 / 랜드 (6장)
  'd_drain', 'd_drain', 'f_fireball', 'd_trap_curse', 'f_trap_mine', 'd_land',
];

export const STARTER_COLLECTION: Record<string, number> = {
  // 시작 시 3가지 종족 테마 덱 및 커스터마이징 여유분 제공
  f_imp: 3, f_wolf: 3, f_mage: 2, f_knight: 2, f_phoenix: 2, f_dragon: 1, f_fireball: 3, f_trap_mine: 2, f_land: 2,
  w_slime: 2, w_crab: 2, w_icebolt: 2, w_trap_ice: 1, w_land: 1,
  g_sprout: 2, g_shroom: 2, g_bloom: 2, g_trap_thorn: 1, g_land: 1,
  l_wisp: 3, l_cleric: 2, l_griffin: 2, l_paladin: 2, l_valkyrie: 1, l_seraph: 1, l_ray: 2, l_trap_mirror: 1, l_land: 1,
  d_bat: 2, d_skeleton: 2, d_vampire: 2, d_reaper: 1, d_drain: 2, d_trap_curse: 1, d_land: 1,
  n_merc: 3, n_captain: 2, n_scroll: 2,
};

export const STAGES: StageDef[] = [
  {
    id: 'st1', chapter: 1, name: '견습 기사 레온', sprite: 'leon', title: '제1관문 · 왕국 훈련장',
    masterId: 'kain', el: 'fire', hp: 22, difficulty: 'easy', manaBonus: 0,
    quote: '앞줄부터 단단히 세워 봐! 내 불길을 뚫을 수 있을까?',
    archetype: '빠르게 공격하는 화염 덱', rewardGold: 80, firstClearGold: 150,
    deck: [
      'f_imp','f_imp','f_imp','f_wolf','f_wolf','f_wolf','f_mage','f_mage',
      'n_merc','n_merc','n_merc','f_knight','f_knight','n_captain',
      'f_fireball','f_fireball','f_fireball','f_meteor',
      'f_trap_mine','f_trap_mine','f_land','f_land','n_scroll','n_scroll',
    ],
  },
  {
    id: 'st2', chapter: 2, name: '숲의 파수꾼 에린', sprite: 'erin', title: '제2관문 · 고대 수림',
    masterId: 'sera', el: 'forest', hp: 25, difficulty: 'easy', manaBonus: 0,
    quote: '숲의 가시와 맹독, 그리고 세계수의 축복을 견딜 수 있을까?',
    archetype: '독과 가시로 버티는 대지 덱', rewardGold: 100, firstClearGold: 180,
    deck: [
      'g_sprout','g_sprout','g_sprout','g_shroom','g_shroom','g_shroom','g_archer','g_archer',
      'n_merc','n_merc','g_golem','g_golem','g_beast','g_beast','g_treant',
      'g_bloom','g_bloom','g_quake','g_trap_thorn','g_trap_thorn','g_trap_bark',
      'g_land','g_land','n_scroll',
    ],
  },
  {
    id: 'st3', chapter: 3, name: '빙결술사 클로에', sprite: 'chloe', title: '제3관문 · 만년설 요새',
    masterId: 'sera', el: 'water', hp: 28, difficulty: 'normal', manaBonus: 0,
    quote: '섣불리 공격하면 얼어붙을 뿐. 마법도 함정으로 되받아쳐 주지.',
    archetype: '얼리고 되받아치는 냉기 덱', rewardGold: 130, firstClearGold: 220,
    deck: [
      'w_slime','w_slime','w_crab','w_crab','w_crab','w_siren','w_siren','w_siren',
      'w_glacier','w_glacier','w_knight','w_knight','w_leviathan',
      'w_icebolt','w_icebolt','w_blizzard','w_blizzard',
      'w_trap_ice','w_trap_ice','w_trap_counter','w_trap_counter',
      'w_land','w_land','n_scroll',
    ],
  },
  {
    id: 'st4', chapter: 4, name: '성기사단장 가웨인', sprite: 'gawain', title: '제4관문 · 백은의 대성당',
    masterId: 'sera', el: 'light', hp: 30, difficulty: 'normal', manaBonus: 0,
    quote: '기사도와 성광의 거울 앞에 네 검을 시험해 보아라!',
    archetype: '보호하고 되살리는 성광 덱', rewardGold: 160, firstClearGold: 260,
    deck: [
      'l_wisp','l_wisp','l_wisp','l_cleric','l_cleric','l_griffin','l_griffin',
      'l_paladin','l_paladin','l_paladin','l_valkyrie','l_valkyrie','l_seraph',
      'l_ray','l_ray','l_bless','l_bless',
      'l_trap_mirror','l_trap_mirror','l_trap_revive','l_trap_revive',
      'l_land','l_land','n_elixir',
    ],
  },
  {
    id: 'st5', chapter: 5, name: '사령술사 모건', sprite: 'morgan', title: '제5관문 · 망자의 계곡',
    masterId: 'nox', el: 'dark', hp: 30, difficulty: 'normal', manaBonus: 0,
    quote: '영혼을 제물로 바쳐라! 묘지가 깔린 순간 죽음은 나의 힘이다.',
    archetype: '쓰러질수록 강해지는 어둠 덱', rewardGold: 190, firstClearGold: 300,
    deck: [
      'd_bat','d_bat','d_skeleton','d_skeleton','d_skeleton','d_assassin','d_assassin',
      'd_vampire','d_vampire','d_reaper','d_reaper','d_demon',
      'd_drain','d_drain','d_destroy','d_destroy',
      'd_trap_curse','d_trap_curse','d_trap_abyss','d_trap_abyss',
      'd_land','d_land','n_elixir','n_scroll',
    ],
  },
  {
    id: 'st6', chapter: 6, name: '적염의 패왕 드라코', sprite: 'draco', title: '제6관문 · 용암 화구',
    masterId: 'kain', el: 'fire', hp: 32, difficulty: 'hard', manaBonus: 1,
    quote: '불사조와 바하무트의 불길 앞에 방어선은 의미가 없다!',
    archetype: '제물로 큰 용을 부르는 화염 덱', rewardGold: 230, firstClearGold: 360,
    deck: [
      'f_imp','f_imp','f_wolf','f_wolf','f_wolf','f_mage','f_mage',
      'f_knight','f_knight','f_phoenix','f_phoenix','f_dragon','f_dragon',
      'f_fireball','f_fireball','f_meteor','f_meteor',
      'f_trap_mine','f_trap_mine','f_trap_ember','f_trap_ember',
      'f_land','f_land','n_nova',
    ],
  },
  {
    id: 'st7', chapter: 7, name: '성광과 심연의 쌍둥이', sprite: 'twins', title: '제7관문 · 황혼의 회랑',
    masterId: 'nox', el: 'dark', hp: 34, difficulty: 'hard', manaBonus: 1,
    quote: '빛으로 막고 어둠으로 삼킨다. 두 속성의 조화를 견뎌내라.',
    archetype: '함정을 깔아 두는 성광과 어둠 덱', rewardGold: 270, firstClearGold: 420,
    deck: [
      'l_wisp','l_wisp','d_skeleton','d_skeleton','d_skeleton','l_griffin','d_assassin',
      'l_paladin','l_paladin','d_reaper','d_reaper','l_seraph','d_demon',
      'd_drain','d_destroy','l_trap_mirror','l_trap_mirror','l_trap_revive',
      'd_trap_curse','w_trap_counter','d_land','l_land','n_elixir','n_nova',
    ],
  },
  {
    id: 'st8', chapter: 8, name: '촛불 사슴왕', title: '최종관문 · 영혼의 성좌',
    masterId: 'kain', el: 'light', hp: 38, difficulty: 'hard', manaBonus: 1,
    quote: '내 뿔의 촛불은 패배한 소환사들의 영혼이다. 네 불도 여기 꽂아 주마.',
    guardian: 'stag', archetype: '전설 카드가 모인 덱', rewardGold: 350, firstClearGold: 600,
    deck: [
      'f_wolf','f_wolf','l_wisp','l_wisp','d_skeleton','d_skeleton','w_siren','w_siren',
      'f_knight','f_phoenix','l_paladin','w_knight','d_reaper',
      'f_dragon','l_seraph','d_demon',
      'w_trap_counter','l_trap_mirror','l_trap_revive','f_trap_ember',
      'f_land','l_land','n_elixir','n_nova',
    ],
  },
];

export interface PackDef {
  id: string;
  name: string;
  desc: string;
  price: number;
  count: number;
  element?: ElementType;
  guaranteedRarity?: 'R' | 'SR';
}

export const SHOP_PACKS: PackDef[] = [
  { id: 'pack_basic', name: '모험가의 카드팩', desc: '모든 속성 카드 5장 (고급 등급 이상 1장 확정 · 일반~초희귀 수급)', price: 220, count: 5, guaranteedRarity: 'R' },
  { id: 'pack_royal', name: '왕실 소울 팩', desc: '희귀 등급 이상 1장 확정! 고급·초희귀 획득에 유리한 왕실 팩', price: 650, count: 5, guaranteedRarity: 'SR' },
  { id: 'pack_fire', name: '화염의 봉인 팩', desc: '화염·중립 카드 5장 (고급 이상 1장 확정 · 화염 덱 강화)', price: 300, count: 5, element: 'fire', guaranteedRarity: 'R' },
  { id: 'pack_water', name: '빙결의 봉인 팩', desc: '냉기·중립 카드 5장 (고급 이상 1장 확정 · 냉기 덱 강화)', price: 300, count: 5, element: 'water', guaranteedRarity: 'R' },
  { id: 'pack_forest', name: '세계수의 봉인 팩', desc: '대지·중립 카드 5장 (고급 이상 1장 확정 · 대지 덱 강화)', price: 300, count: 5, element: 'forest', guaranteedRarity: 'R' },
  { id: 'pack_light', name: '성광의 봉인 팩', desc: '성광·중립 카드 5장 (고급 이상 1장 확정 · 성광 덱 강화)', price: 300, count: 5, element: 'light', guaranteedRarity: 'R' },
  { id: 'pack_dark', name: '심연의 봉인 팩', desc: '어둠·중립 카드 5장 (고급 이상 1장 확정 · 어둠 덱 강화)', price: 300, count: 5, element: 'dark', guaranteedRarity: 'R' },
];
