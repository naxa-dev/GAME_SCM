import type { ElementType, StageDef } from '../types';

export const MIN_DECK_SIZE = 20;
export const MAX_DECK_SIZE = 30;
export const DECK_SIZE = 24;
export const MAX_COPIES = 3;
export const MAX_MYTHIC_PER_CARD = 1;
export const MAX_UR_PER_CARD = 1;

export const STARTER_DECK: string[] = [
  // 카인 · 적염 용기사단 돌격·화상 밸런스 덱 (24장)
  'f_imp', 'f_imp', 'f_whelp', 'f_wolf', 'f_wolf', 'f_vanguard', 'f_vanguard', 'f_mage',
  'l_wisp', 'l_squire', 'n_merc', 'n_merc',
  // Lv.2 제물 생물 (5장)
  'f_knight', 'f_knight', 'f_wyvern', 'l_paladin', 'f_phoenix',
  // Lv.3 에이스 (1장: UR 염제 바하무트)
  'f_dragon',
  // 마법 / 함정 / 랜드 (6장)
  'f_fireball', 'f_fireball', 'f_charge_cmd',
  'f_trap_mine', 'l_trap_mirror',
  'f_land',
];

export const STARTER_DECK_SPIRIT: string[] = [
  // 세라 · 성광/냉기 천벌·방진 수호 덱 (24장)
  'l_wisp', 'l_wisp', 'l_squire', 'l_cleric', 'l_cleric', 'l_cherub', 'l_griffin',
  'w_slime', 'w_slime', 'w_crab', 'w_acolyte', 'n_merc',
  // Lv.2~3 생물 (5장)
  'l_paladin', 'l_paladin', 'l_valkyrie', 'n_captain', 'l_seraph',
  // 마법 / 함정 / 랜드 (7장)
  'l_formation', 'l_ray', 'l_ray', 'w_icebolt',
  'l_trap_mirror', 'w_trap_ice', 'l_land',
];

export const STARTER_DECK_UNDEAD: string[] = [
  // 녹스 · 순혈 언데드 백골 묘지 & 유언 제물 덱 (24장 · 화염 카드 0장!)
  'd_bone_pawn', 'd_bone_pawn', 'd_bone_pawn',
  'd_skeleton', 'd_skeleton', 'd_skeleton',
  'd_grave_hound', 'd_grave_hound',
  'd_lantern_wraith', 'd_lantern_wraith',
  'n_merc', 'n_merc',
  // Lv.2 제물 생물 (5장)
  'd_bone_knight', 'd_bone_knight', 'd_reaper', 'd_reaper', 'n_captain',
  // Lv.3 에이스 (1장: UR 촛불 사슴왕)
  'd_stag',
  // 마법 / 함정 / 랜드 (6장)
  'd_soul_offering', 'd_soul_offering', 'n_scroll',
  'd_trap_grave', 'd_trap_grave',
  'd_land',
];

export const STARTER_COLLECTION: Record<string, number> = {
  // 시작 시 3가지 마스터 아키타입 덱 및 커스터마이징 여유분 제공
  f_imp: 3, f_whelp: 2, f_wolf: 3, f_vanguard: 2, f_mage: 2, f_knight: 2, f_wyvern: 1, f_phoenix: 1, f_dragon: 1,
  f_fireball: 3, f_charge_cmd: 2, f_trap_mine: 2, f_land: 2,
  w_slime: 2, w_crab: 2, w_acolyte: 2, w_icebolt: 2, w_riptide: 1, w_trap_ice: 1, w_land: 1,
  g_sprout: 2, g_shroom: 2, g_wolf: 2, g_bloom: 2, g_trap_thorn: 1, g_land: 1,
  l_wisp: 3, l_squire: 2, l_cleric: 2, l_cherub: 2, l_griffin: 2, l_paladin: 2, l_valkyrie: 1, l_seraph: 1,
  l_formation: 2, l_ray: 2, l_trap_mirror: 1, l_land: 1,
  d_bone_pawn: 3, d_skeleton: 3, d_grave_hound: 2, d_lantern_wraith: 2, d_bone_knight: 2, d_reaper: 2, d_stag: 1,
  d_soul_offering: 2, d_trap_grave: 2, d_land: 2,
  d_bat: 2, d_pact_imp: 2, d_assassin: 1, d_vampire: 1, d_drain: 2, d_trap_curse: 1,
  n_merc: 3, n_scout: 1, n_shifter: 1, n_captain: 2, n_scroll: 3,
};

export const STAGES: StageDef[] = [
  {
    id: 'st1', chapter: 1, name: '견습 기사 레온', sprite: 'leon', title: '제1관문 · 왕국 훈련장',
    masterId: 'kain', el: 'fire', hp: 22, difficulty: 'easy', manaBonus: 0,
    quote: '앞줄부터 단단히 세워 봐! 내 돌격과 불길을 뚫을 수 있을까?',
    archetype: '전열 돌격과 화상으로 몰아치는 화염 덱', rewardGold: 80, firstClearGold: 150,
    deck: [
      'f_imp','f_imp','f_wolf','f_wolf','f_vanguard','f_vanguard','f_cinder','f_mage',
      'n_merc','n_merc','f_knight','f_knight','f_wyvern','n_captain',
      'f_fireball','f_fireball','f_charge_cmd','f_meteor',
      'f_trap_mine','f_trap_caltrop','f_land','f_land_arena','n_scroll','n_scroll',
    ],
  },
  {
    id: 'st2', chapter: 2, name: '숲의 파수꾼 에린', sprite: 'erin', title: '제2관문 · 고대 수림',
    masterId: 'sera', el: 'forest', hp: 25, difficulty: 'easy', manaBonus: 0,
    quote: '숲의 덩굴 속박과 맹독, 그리고 세계수의 축복을 견딜 수 있을까?',
    archetype: '속박과 맹독으로 묶고 자라나는 대지 덱', rewardGold: 100, firstClearGold: 180,
    deck: [
      'g_sprout','g_sprout','g_shroom','g_shroom','g_wolf','g_wolf','g_archer','g_mantis','g_warden',
      'g_golem','g_golem','g_panther','g_beast','g_lindwurm','g_treant',
      'g_bloom','g_briar_seed','g_quake',
      'g_trap_thorn','g_trap_bark','g_trap_spore',
      'g_land','g_land_mire','n_scroll',
    ],
  },
  {
    id: 'st3', chapter: 3, name: '빙결술사 클로에', sprite: 'chloe', title: '제3관문 · 만년설 요새',
    masterId: 'sera', el: 'water', hp: 28, difficulty: 'normal', manaBonus: 0,
    quote: '섣불리 공격하면 얼어붙고 부서질 뿐. 마법도 함정으로 되받아쳐 주지.',
    archetype: '해류로 밀어내고 쇄빙으로 깨뜨리는 냉기 덱', rewardGold: 130, firstClearGold: 220,
    deck: [
      'w_slime','w_slime','w_crab','w_pikeman','w_acolyte','w_acolyte','w_siren','w_undine','w_wyrm',
      'w_glacier','w_cannon','w_knight','w_kraken','w_leviathan',
      'w_icebolt','w_riptide','w_blizzard','w_shatter',
      'w_trap_ice','w_trap_undertow','w_trap_counter',
      'w_land','w_land_trench','n_scroll',
    ],
  },
  {
    id: 'st4', chapter: 4, name: '성기사단장 가웨인', sprite: 'gawain', title: '제4관문 · 백은의 대성당',
    masterId: 'sera', el: 'light', hp: 30, difficulty: 'normal', manaBonus: 0,
    quote: '십자 방진과 성광의 거울 앞에 네 검을 시험해 보아라!',
    archetype: '보호막 천벌과 성좌 포격이 맞물린 성광 덱', rewardGold: 160, firstClearGold: 260,
    deck: [
      'l_wisp','l_wisp','l_squire','l_cleric','l_cherub','l_guard','l_griffin','l_cannon',
      'l_paladin','l_paladin','l_pegasus','l_valkyrie','l_archon','l_seraph',
      'l_formation','l_ray','l_bless','l_judgement',
      'l_trap_sanctuary','l_trap_revive','l_trap_mirror',
      'l_land','l_land_citadel','n_elixir',
    ],
  },
  {
    id: 'st5', chapter: 5, name: '사령술사 모건', sprite: 'morgan', title: '제5관문 · 망자의 계곡',
    masterId: 'nox', el: 'dark', hp: 30, difficulty: 'normal', manaBonus: 0,
    quote: '영혼을 제물로 바쳐라! 묘지가 깔린 순간 죽음은 곧 군단이 된다.',
    archetype: '유언과 무덤 소생이 끝없이 순환하는 언데드 덱', rewardGold: 190, firstClearGold: 300,
    deck: [
      'd_bone_pawn','d_bone_pawn','d_bone_pawn','d_skeleton','d_skeleton','d_skeleton',
      'd_grave_hound','d_grave_hound','d_lantern_wraith','d_lantern_wraith',
      'd_bone_knight','d_bone_knight','d_reaper','d_reaper','d_stag',
      'd_soul_offering','d_soul_offering','d_destroy','n_elixir',
      'd_trap_grave','d_trap_grave','d_land','d_land','n_scroll',
    ],
  },
  {
    id: 'st6', chapter: 6, name: '적염의 패왕 드라코', sprite: 'draco', title: '제6관문 · 용암 화구',
    masterId: 'kain', el: 'fire', hp: 32, difficulty: 'hard', manaBonus: 1,
    quote: '수르트의 진군과 바하무트의 염폭 앞에 방어선은 의미가 없다!',
    archetype: '바하무트 염폭과 수르트 전열 돌파가 결합된 화염 덱', rewardGold: 230, firstClearGold: 360,
    deck: [
      'f_imp','f_whelp','f_whelp','f_wolf','f_vanguard','f_cinder','f_cannoneer','f_mage',
      'f_knight','f_wyvern','f_phoenix','f_cerberus',
      'f_dragon','f_surt',
      'f_fireball','f_charge_cmd','f_meteor','f_detonate',
      'f_trap_mine','f_trap_caltrop','f_trap_ember',
      'f_land','f_land_arena','n_nova',
    ],
  },
  {
    id: 'st7', chapter: 7, name: '성광과 심연의 쌍둥이', sprite: 'twins', title: '제7관문 · 황혼의 회랑',
    masterId: 'nox', el: 'dark', hp: 34, difficulty: 'hard', manaBonus: 1,
    quote: '빛으로 막고 피의 계약으로 빼앗는다. 황혼의 조화를 견뎌내라.',
    archetype: '성광 천벌과 타락 혈계약이 결합된 황혼 덱', rewardGold: 270, firstClearGold: 420,
    deck: [
      'l_wisp','l_cherub','l_guard','d_bat','d_pact_imp','d_pact_imp','d_assassin','d_assassin',
      'l_paladin','l_archon','d_vampire','d_soul_usurer',
      'l_seraph','d_demon',
      'l_ray','d_drain','d_abyss_contract',
      'l_trap_mirror','l_trap_sanctuary','d_trap_curse','d_trap_abyss',
      'l_land','d_land_pact','n_nova',
    ],
  },
  {
    id: 'st8', chapter: 8, name: '촛불 사슴왕', title: '최종관문 · 영혼의 성좌',
    masterId: 'nox', el: 'dark', hp: 38, difficulty: 'hard', manaBonus: 1,
    quote: '내 뿔의 촛불은 패배한 소환사들의 영혼이다. 네 불도 여기 꽂아 주마.',
    guardian: 'stag', archetype: '망자의 성좌를 다스리는 사슴왕 언데드·전설 덱', rewardGold: 350, firstClearGold: 600,
    deck: [
      'd_bone_pawn','d_bone_pawn','d_skeleton','d_skeleton','d_grave_hound','d_lantern_wraith','l_wisp','n_shifter',
      'd_bone_knight','d_reaper','d_reaper','l_archon','n_cannon',
      'd_stag','l_sol','f_surt',
      'd_soul_offering','d_destroy','n_elixir','n_nova',
      'd_trap_grave','l_trap_mirror','d_land','d_land',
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
  faction?: 'undead' | 'fallen';
  pureElement?: boolean;
  guaranteedRarity?: 'R' | 'SR';
}

export const SHOP_PACKS: PackDef[] = [
  { id: 'pack_basic', name: '모험가의 카드팩', desc: '전체 120종 공용 5장 · 고급 등급 이상 1장 확정', price: 220, count: 5, guaranteedRarity: 'R' },
  { id: 'pack_royal', name: '왕실 소울 팩', desc: '전체 120종 5장 · 마지막 슬롯 SR+ 및 희귀 등급 확정', price: 650, count: 5, guaranteedRarity: 'SR' },
  { id: 'pack_fire', name: '순수 화염 봉인 팩', desc: '화염 22종 전용 5장 (무속성 제외 · 5팩 SR+ 천장)', price: 280, count: 5, element: 'fire', pureElement: true, guaranteedRarity: 'R' },
  { id: 'pack_water', name: '순수 냉기 봉인 팩', desc: '냉기 22종 전용 5장 (무속성 제외 · 5팩 SR+ 천장)', price: 280, count: 5, element: 'water', pureElement: true, guaranteedRarity: 'R' },
  { id: 'pack_forest', name: '순수 대지 봉인 팩', desc: '대지 22종 전용 5장 (무속성 제외 · 5팩 SR+ 천장)', price: 280, count: 5, element: 'forest', pureElement: true, guaranteedRarity: 'R' },
  { id: 'pack_light', name: '순수 성광 봉인 팩', desc: '성광 22종 전용 5장 (무속성 제외 · 5팩 SR+ 천장)', price: 280, count: 5, element: 'light', pureElement: true, guaranteedRarity: 'R' },
  { id: 'pack_undead', name: '망자의 언데드 팩', desc: '어둠 언데드 진영 11종 전용 5장 (5팩 SR+ 천장)', price: 280, count: 5, element: 'dark', faction: 'undead', pureElement: true, guaranteedRarity: 'R' },
  { id: 'pack_fallen', name: '심연 혈계약 타락 팩', desc: '어둠 타락 진영 11종 전용 5장 (5팩 SR+ 천장)', price: 280, count: 5, element: 'dark', faction: 'fallen', pureElement: true, guaranteedRarity: 'R' },
  { id: 'pack_neutral', name: '떠돌이 전술 조커 팩', desc: '무속성 기물·전술 카드 10종 전용 5장 (5팩 SR+ 천장)', price: 250, count: 5, element: 'neutral', pureElement: true, guaranteedRarity: 'R' },
];
