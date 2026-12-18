import type { ElementType, EquipCustomRuneId, EquipSlot, MasterDef, MasterEquipBonus, Rarity, SaveData } from '../types';

export interface EquipItemDef {
  id: string;
  slot: EquipSlot;
  name: string;
  el: ElementType;
  rarity: Rarity;
  unlockGold: number;
  desc: string;
  auraColor: string;
  // Base stats & passive modifiers
  bonusHp?: number;
  bonusAtk?: number;
  skillCostDiscount?: number;
  skillPowerBonus?: number;
  masterWard?: number;
  armorDamageReduct?: number;
  thornsReflect?: number;
  turnRegen?: number;
  firstAllyDeathHeal?: number;
  firstSummonShield?: boolean;
  onMasterHitBurn?: number;
  onMasterHitFreeze?: boolean;
  onMasterHitPoison?: number;
  onMasterHitLifesteal?: number;
}

export interface EquipCustomRuneDef {
  id: EquipCustomRuneId;
  name: string;
  shortLabel: string;
  desc: string;
  color: string;
}

export const ENGRAVE_GOLD_COST = 40;

export const EQUIP_SLOT_LABELS: Record<EquipSlot, { name: string; sub: string }> = {
  head: { name: '머리', sub: '왕관 · 투구' },
  armor: { name: '갑옷', sub: '흉갑 · 망토' },
  weapon: { name: '무기', sub: '검 · 창 · 낫' },
};

export const EQUIP_CUSTOM_RUNES: Record<EquipCustomRuneId, EquipCustomRuneDef> = {
  rune_hp: {
    id: 'rune_hp',
    name: '수호 각인',
    shortLabel: 'HP +3',
    desc: '마스터 최대 HP +3 증가',
    color: '#62cf88',
  },
  rune_atk: {
    id: 'rune_atk',
    name: '맹공 각인',
    shortLabel: 'ATK +1',
    desc: '마스터 직접 공격력 +1 증가',
    color: '#f0824a',
  },
  rune_mana: {
    id: 'rune_mana',
    name: '마도 각인',
    shortLabel: '첫턴 소울+1',
    desc: '전투 첫 턴 보너스 마나 +1 획득 (첫 턴 추가 소울 최대 +2)',
    color: '#55aef8',
  },
  rune_regen: {
    id: 'rune_regen',
    name: '재생 각인',
    shortLabel: '턴당 재생+1',
    desc: '내 턴 시작마다 마스터 HP +1 회복 (최대 4회)',
    color: '#86e26b',
  },
  rune_vamp: {
    id: 'rune_vamp',
    name: '흡혈 각인',
    shortLabel: '공격 흡혈+1',
    desc: '마스터 직접 공격 적중 시 HP +1 흡혈',
    color: '#d484ff',
  },
};

export const EQUIP_ITEMS: EquipItemDef[] = [
  // ===================== HEAD (머리 6종) =====================
  {
    id: 'eq_head_iron',
    slot: 'head',
    name: '수련생의 철제 서클릿',
    el: 'neutral',
    rarity: 'N',
    unlockGold: 0,
    desc: '마스터 최대 HP +2',
    auraColor: '#c2bcd6',
    bonusHp: 2,
  },
  {
    id: 'eq_head_fire',
    slot: 'head',
    name: '적염 용각 투구',
    el: 'fire',
    rarity: 'SR',
    unlockGold: 160,
    desc: '최대 HP +3 · 마스터 스킬 위력/회복 +1',
    auraColor: '#ff7042',
    bonusHp: 3,
    skillPowerBonus: 1,
  },
  {
    id: 'eq_head_water',
    slot: 'head',
    name: '빙결 성좌의 티아라',
    el: 'water',
    rarity: 'R',
    unlockGold: 120,
    desc: '최대 HP +3 · 전투 시작 시 마스터 빙벽(피해 2 흡수)',
    auraColor: '#58c4ff',
    bonusHp: 3,
    masterWard: 2,
  },
  {
    id: 'eq_head_forest',
    slot: 'head',
    name: '세계수의 가시 화관',
    el: 'forest',
    rarity: 'R',
    unlockGold: 120,
    desc: '최대 HP +4 · 내 턴 시작 재생 +1(최대 4회)',
    auraColor: '#76db58',
    bonusHp: 4,
    turnRegen: 1,
  },
  {
    id: 'eq_head_light',
    slot: 'head',
    name: '백은 성광의 후광관',
    el: 'light',
    rarity: 'SR',
    unlockGold: 180,
    desc: '최대 HP +3 · 마스터 스킬 마나 비용 -1 (최소 1)',
    auraColor: '#ffe074',
    bonusHp: 3,
    skillCostDiscount: 1,
  },
  {
    id: 'eq_head_dark',
    slot: 'head',
    name: '심연 사령의 해골관',
    el: 'dark',
    rarity: 'UR',
    unlockGold: 240,
    desc: '최대 HP +6 · 아군 첫 사망 시 마스터 HP +4 회복',
    auraColor: '#c474ff',
    bonusHp: 6,
    firstAllyDeathHeal: 4,
  },

  // ===================== ARMOR (갑옷 6종) =====================
  {
    id: 'eq_armor_leather',
    slot: 'armor',
    name: '여행자의 흑가죽 망토',
    el: 'neutral',
    rarity: 'N',
    unlockGold: 0,
    desc: '마스터 최대 HP +3',
    auraColor: '#b5ad9e',
    bonusHp: 3,
  },
  {
    id: 'eq_armor_fire',
    slot: 'armor',
    name: '홍련의 용린 갑주',
    el: 'fire',
    rarity: 'SR',
    unlockGold: 160,
    desc: '최대 HP +5 · 마스터 근접 피격 시 공격자에게 화염 반사 2 피해',
    auraColor: '#ff6638',
    bonusHp: 5,
    thornsReflect: 2,
  },
  {
    id: 'eq_armor_water',
    slot: 'armor',
    name: '만년설 빙갑 성의',
    el: 'water',
    rarity: 'R',
    unlockGold: 130,
    desc: '최대 HP +5 · 마스터가 받는 전투 피해 -1 감소(최소 1)',
    auraColor: '#4eb8ff',
    bonusHp: 5,
    armorDamageReduct: 1,
  },
  {
    id: 'eq_armor_forest',
    slot: 'armor',
    name: '고대수 수호 흉갑',
    el: 'forest',
    rarity: 'R',
    unlockGold: 130,
    desc: '최대 HP +6 · 내 턴 시작 마스터 HP +1 재생(최대 4회)',
    auraColor: '#6ad452',
    bonusHp: 6,
    turnRegen: 1,
  },
  {
    id: 'eq_armor_light',
    slot: 'armor',
    name: '천상 발키리의 성갑',
    el: 'light',
    rarity: 'SR',
    unlockGold: 180,
    desc: '최대 HP +6 · 첫 아군 생물 소환 시 성광 보호막 부여',
    auraColor: '#ffd968',
    bonusHp: 6,
    firstSummonShield: true,
  },
  {
    id: 'eq_armor_dark',
    slot: 'armor',
    name: '칠흑 군주의 외투',
    el: 'dark',
    rarity: 'UR',
    unlockGold: 240,
    desc: '최대 HP +9 · 마스터 빙벽(첫 피해 3 흡수)',
    auraColor: '#b366ff',
    bonusHp: 9,
    masterWard: 3,
  },

  // ===================== WEAPON (무기 6종) =====================
  {
    id: 'eq_weapon_steel',
    slot: 'weapon',
    name: '왕국군 강철 장검',
    el: 'neutral',
    rarity: 'N',
    unlockGold: 0,
    desc: '마스터 직접 공격력 +1',
    auraColor: '#d4dce8',
    bonusAtk: 1,
  },
  {
    id: 'eq_weapon_fire',
    slot: 'weapon',
    name: '홍련의 대검 이그니스',
    el: 'fire',
    rarity: 'SR',
    unlockGold: 170,
    desc: '마스터 공격력 +2 · 마스터 공격 적중 시 적 생물 화상 부여',
    auraColor: '#ff6433',
    bonusAtk: 2,
    onMasterHitBurn: 2,
  },
  {
    id: 'eq_weapon_water',
    slot: 'weapon',
    name: '해일 빙결창 포세이돈',
    el: 'water',
    rarity: 'R',
    unlockGold: 130,
    desc: '마스터 공격력 +1 · 마스터 공격 적중 시 적 생물 빙결',
    auraColor: '#54c8ff',
    bonusAtk: 1,
    onMasterHitFreeze: true,
  },
  {
    id: 'eq_weapon_forest',
    slot: 'weapon',
    name: '세계수의 맹독 단궁',
    el: 'forest',
    rarity: 'R',
    unlockGold: 130,
    desc: '최대 HP +1 · 마스터 공격력 +1 · 마스터 공격 적중 시 적 생물 맹독(3턴)',
    auraColor: '#72e056',
    bonusHp: 1,
    bonusAtk: 1,
    onMasterHitPoison: 3,
  },
  {
    id: 'eq_weapon_light',
    slot: 'weapon',
    name: '성검 아스트라이아',
    el: 'light',
    rarity: 'SR',
    unlockGold: 180,
    desc: '최대 HP +2 · 마스터 공격력 +2 · 마스터 공격 적중 시 마스터 HP +1 회복',
    auraColor: '#ffe27a',
    bonusHp: 2,
    bonusAtk: 2,
    onMasterHitLifesteal: 1,
  },
  {
    id: 'eq_weapon_dark',
    slot: 'weapon',
    name: '영혼 수확의 사령낫',
    el: 'dark',
    rarity: 'UR',
    unlockGold: 250,
    desc: '마스터 공격력 +2 · 마스터 공격 적중 시 HP +2 흡혈',
    auraColor: '#ca78ff',
    bonusAtk: 2,
    onMasterHitLifesteal: 2,
  },
];

const EQUIP_MAP = new Map<string, EquipItemDef>(EQUIP_ITEMS.map(it => [it.id, it]));

export function getEquipDef(id: string): EquipItemDef {
  return EQUIP_MAP.get(id) ?? EQUIP_ITEMS[0];
}

export const STARTER_UNLOCKED_EQUIP: string[] = [
  'eq_head_iron',
  'eq_armor_leather',
  'eq_weapon_steel',
];

export const DEFAULT_MASTER_EQUIP: Record<MasterDef['id'], { head: string; armor: string; weapon: string }> = {
  kain: { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' },
  sera: { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' },
  nox: { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' },
};

export const DEFAULT_EQUIP_RUNES: Record<string, EquipCustomRuneId> = {
  eq_head_iron: 'rune_hp',
  eq_armor_leather: 'rune_hp',
  eq_weapon_steel: 'rune_atk',
};

export function getMasterEquippedIds(
  save: SaveData,
  masterId: MasterDef['id']
): { head: string; armor: string; weapon: string } {
  const map = save.masterEquip ?? DEFAULT_MASTER_EQUIP;
  return map[masterId] ?? DEFAULT_MASTER_EQUIP[masterId];
}

export function getEquipRuneId(save: SaveData, equipId: string): EquipCustomRuneId {
  return save.equipRunes?.[equipId] ?? DEFAULT_EQUIP_RUNES[equipId] ?? 'rune_hp';
}

export function resolveMasterEquipBonus(save: SaveData, masterId: MasterDef['id']): MasterEquipBonus {
  const eq = getMasterEquippedIds(save, masterId);
  const items = [getEquipDef(eq.head), getEquipDef(eq.armor), getEquipDef(eq.weapon)];

  const out: MasterEquipBonus = {
    bonusHp: 0,
    bonusAtk: 0,
    firstTurnMana: 0,
    skillCostDiscount: 0,
    skillPowerBonus: 0,
    masterWard: 0,
    armorDamageReduct: 0,
    thornsReflect: 0,
    turnRegen: 0,
    firstAllyDeathHeal: 0,
    firstSummonShield: false,
    onMasterHitBurn: 0,
    onMasterHitFreeze: false,
    onMasterHitPoison: 0,
    onMasterHitLifesteal: 0,
    headId: eq.head,
    armorId: eq.armor,
    weaponId: eq.weapon,
  };

  for (const it of items) {
    out.bonusHp += it.bonusHp ?? 0;
    out.bonusAtk += it.bonusAtk ?? 0;
    out.skillCostDiscount += it.skillCostDiscount ?? 0;
    out.skillPowerBonus += it.skillPowerBonus ?? 0;
    out.masterWard += it.masterWard ?? 0;
    out.armorDamageReduct += it.armorDamageReduct ?? 0;
    out.thornsReflect += it.thornsReflect ?? 0;
    out.turnRegen += it.turnRegen ?? 0;
    out.firstAllyDeathHeal += it.firstAllyDeathHeal ?? 0;
    if (it.firstSummonShield) out.firstSummonShield = true;
    out.onMasterHitBurn = Math.max(out.onMasterHitBurn, it.onMasterHitBurn ?? 0);
    if (it.onMasterHitFreeze) out.onMasterHitFreeze = true;
    out.onMasterHitPoison = Math.max(out.onMasterHitPoison, it.onMasterHitPoison ?? 0);
    out.onMasterHitLifesteal += it.onMasterHitLifesteal ?? 0;

    // Apply player's custom engraved rune on this piece!
    const rune = getEquipRuneId(save, it.id);
    if (rune === 'rune_hp') out.bonusHp += 3;
    else if (rune === 'rune_atk') out.bonusAtk += 1;
    else if (rune === 'rune_mana') out.firstTurnMana += 1;
    else if (rune === 'rune_regen') out.turnRegen += 1;
    else if (rune === 'rune_vamp') out.onMasterHitLifesteal += 1;
  }

  out.firstTurnMana = Math.min(2, out.firstTurnMana);
  return out;
}

// =========================================================================
// CRISP 12x12 PIXEL-ART EQUIPMENT SPRITES (SVG crispEdges + 1px Obsidian Outline)
// =========================================================================

const EL_PALETTES: Record<ElementType, { hi: string; mid: string; lo: string; gem: string }> = {
  neutral: { hi: '#f2f5ff', mid: '#b8c4dc', lo: '#64708c', gem: '#ffd257' },
  fire:    { hi: '#fff2a6', mid: '#ff6e38', lo: '#9e2314', gem: '#ffe36e' },
  water:   { hi: '#e8fcff', mid: '#4ec4ff', lo: '#1b5fa8', gem: '#9ef6ff' },
  forest:  { hi: '#e6ffb3', mid: '#5ed454', lo: '#1f6e2c', gem: '#ffd45e' },
  light:   { hi: '#ffffff', mid: '#ffd862', lo: '#b57e18', gem: '#7ee6ff' },
  dark:    { hi: '#f5d4ff', mid: '#ad58ff', lo: '#481880', gem: '#ff4f7a' },
};

const SLOT_GRIDS: Record<EquipSlot, Record<ElementType, string[]>> = {
  head: {
    neutral: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '............',
      '....OOOO....',
      '..OOHGGHOO..',
      '.OHMMGGMMHO.',
      '.OMLLLLLLMO.',
      '.OOMMMMMMOO.',
      '...OOOOOO...',
    ],
    fire: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '.OO......OO.',
      'OHMO.OO.OMHO',
      '.OMMOHHOMMO.',
      '.OHMMGGMMHO.',
      '.OMLLGGLLMO.',
      '..OMMMMMMO..',
      '..OOOOOOOO..',
    ],
    water: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '.....OO.....',
      '..O.OHHO.O..',
      '.OHMOHHOMHO.',
      '.OMMHGGHMMO.',
      '.OMLLGGLLMO.',
      '..OMMMMMMO..',
      '..OOOOOOOO..',
    ],
    forest: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '..OO....OO..',
      '.OHMO..OMHO.',
      'OHMMOOOOOMHO',
      '.OMMGGGGMMO.',
      '.OMLLLLLLMO.',
      '..OMMMMMMO..',
      '..OOOOOOOO..',
    ],
    light: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '...OOOOOO...',
      '.OOHH..HHOO.',
      '.OH.OOOO.HO.',
      '..OHHGGHHO..',
      '.OHMMMMMMHO.',
      '.OMLLLLLLMO.',
      '..OOOOOOOO..',
    ],
    dark: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '.OO..OO..OO.',
      'OHMOOHHOOMHO',
      '.OMMHHHHMMO.',
      '.OMHGMMGHMO.',
      '.OMLLGGLLMO.',
      '..OMMMMMMO..',
      '..OOOOOOOO..',
    ],
  },
  armor: {
    neutral: [
      '............',
      '..OOO..OOO..',
      '.OHMMOOMMHO.',
      'OHMMMGGMMMHO',
      '.OOMMMMMMOO.',
      '..OMMLLMMO..',
      '..OMLLLLMO..',
      '..OLLLLLLO..',
      '...OOOOOO...',
      '............',
      '............',
      '............',
    ],
    fire: [
      '............',
      '.OOOO..OOOO.',
      'OHMMMOOMMMHO',
      'OMMMMGGMMMMO',
      '.OOMMHHMMOO.',
      '..OMMMMMMO..',
      '..OMMLLMMO..',
      '..OLO..OLO..',
      '..OO....OO..',
      '............',
      '............',
      '............',
    ],
    water: [
      '............',
      '..OOO..OOO..',
      '.OHHMOOMHHO.',
      'OHHMMGGMMHHO',
      '.OOMMHHMMOO.',
      '..OMMMMMMO..',
      '..OMLLLLMO..',
      '...OLLLLOO..',
      '....OOOO....',
      '............',
      '............',
      '............',
    ],
    forest: [
      '............',
      '.OOO....OOO.',
      'OHMMOOOOMMHO',
      '.OMMMGGMMMO.',
      '..OMMMMMMO..',
      '..OMMGGMMO..',
      '..OMLLLLMO..',
      '...OOOOOO...',
      '............',
      '............',
      '............',
      '............',
    ],
    light: [
      '............',
      'OO.OO..OO.OO',
      'OHHOMOOMOHHO',
      '.OHMMGGMMHO.',
      '..OMMHHMMO..',
      '..OMMMMMMO..',
      '..OMLLLLMO..',
      '...OOOOOO...',
      '............',
      '............',
      '............',
      '............',
    ],
    dark: [
      '............',
      '.OOO....OOO.',
      'OHMMOOOOMMHO',
      'OMMMMGGMMMMO',
      '.OMMMLLMMMO.',
      '.OMLLLLLLMO.',
      'OMLLOOOOLLMO',
      '.OO......OO.',
      '............',
      '............',
      '............',
      '............',
    ],
  },
  weapon: {
    neutral: [
      '............',
      '........OOO.',
      '.......OHMO.',
      '......OHMLO.',
      '.....OHMLO..',
      '....OHMLO...',
      '..OOOMLO....',
      '..OGGGGO....',
      '...OOMO.....',
      '..OOLO......',
      '..OOOO......',
      '............',
    ],
    fire: [
      '............',
      '.......OOOO.',
      '......OHHMO.',
      '.....OHMMLO.',
      '....OHMMLO..',
      '...OHMMLO...',
      '.OOOMMMLO...',
      '.OGGGGGGO...',
      '..OOOMO.....',
      '..OOLO......',
      '..OOOO......',
      '............',
    ],
    water: [
      '............',
      '.....OO.OO..',
      '....OHMOHMO.',
      '....OHHHMO..',
      '...OOHMMOO..',
      '....OMLO....',
      '...OMLO.....',
      '..OMLO......',
      '.OMLO.......',
      '.OGGO.......',
      '.OOOO.......',
      '............',
    ],
    forest: [
      '............',
      '....OOOOO...',
      '..OOHMMMHO..',
      '..OHMO.OMHO.',
      '..OMO..OGMO.',
      '..OMO.OGOO..',
      '..OMOOGOO...',
      '...OOGOO....',
      '....OMO.....',
      '.....OO.....',
      '............',
      '............',
    ],
    light: [
      '............',
      '........OOO.',
      '.......OHHO.',
      '......OHHMO.',
      '.....OHHMO..',
      '....OHHMO...',
      '..OOOOMMO...',
      '.OHGGGGGGHO.',
      '...OOGGO....',
      '..OOMO......',
      '..OOOO......',
      '............',
    ],
    dark: [
      '............',
      '...OOOOOOO..',
      '..OHHHHHMMO.',
      '..OHMOOOOMO.',
      '...OHO.OMLO.',
      '......OMLO..',
      '.....OMLO...',
      '....OMLO....',
      '...OGGO.....',
      '..OMLO......',
      '..OOOO......',
      '............',
    ],
  },
};

const SVG_CACHE = new Map<string, string>();

export function renderEquipPixelSvg(equipId: string, size = 22, extraCls = '', extraStyle = ''): string {
  const key = `${equipId}:${size}:${extraCls}:${extraStyle}`;
  const hit = SVG_CACHE.get(key);
  if (hit) return hit;

  const def = getEquipDef(equipId);
  const pal = EL_PALETTES[def.el];
  const grid = SLOT_GRIDS[def.slot][def.el];
  const colorOf: Record<string, string> = {
    O: '#100c18',
    H: pal.hi,
    M: pal.mid,
    L: pal.lo,
    G: pal.gem,
  };

  let rects = '';
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || !colorOf[ch]) continue;
      rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${colorOf[ch]}"/>`;
    }
  }
  const styleAttr = extraStyle ? ` style="${extraStyle}"` : '';
  const svg = `<svg class="px-ic eq-px-svg ${extraCls}" width="${size}" height="${size}" viewBox="0 0 12 12" shape-rendering="crispEdges"${styleAttr} aria-hidden="true">${rects}</svg>`;
  SVG_CACHE.set(key, svg);
  return svg;
}

/**
 * Renders the visual 3-piece pixel-art equipment overlay (Head crown/helm + Armor mantle aura & crest + Weapon blade)
 * directly on the Master character across Lobby Diorama, Master Equipment Studio, and Live Isometric Battle!
 */
export function renderMasterEquipVisualHtml(
  equipped: { headId?: string; armorId?: string; weaponId?: string } | undefined,
  mode: 'diorama' | 'studio' | 'field'
): string {
  if (!equipped) return '';
  const head = equipped.headId ? getEquipDef(equipped.headId) : null;
  const armor = equipped.armorId ? getEquipDef(equipped.armorId) : null;
  const weapon = equipped.weaponId ? getEquipDef(equipped.weaponId) : null;

  const headSize = mode === 'studio' ? 32 : mode === 'diorama' ? 23 : 20;
  const weapSize = mode === 'studio' ? 32 : mode === 'diorama' ? 21 : 20;
  const crestSize = mode === 'studio' ? 20 : mode === 'diorama' ? 15 : 14;

  // Inline alignment offsets so Head fits flush onto hair/crown, Armor crest rests on chest/pauldrons,
  // and Weapon stays cleanly beside the Master without invading neighbor sprites in Lobby Diorama.
  const headStyle =
    mode === 'studio'
      ? 'top:-15px;margin-left:-16px;'
      : mode === 'diorama'
        ? 'top:-9px;margin-left:-11.5px;'
        : '';
  const weapStyle =
    mode === 'studio'
      ? 'right:-10px;bottom:23%;'
      : mode === 'diorama'
        ? 'right:-3px;bottom:25%;'
        : '';
  const crestStyle =
    mode === 'field'
      ? 'top:auto;left:calc(50% - 5 * var(--u));bottom:calc(18 * var(--u));transform:translateX(-50%);width:calc(9 * var(--u));height:calc(9 * var(--u));z-index:5;animation:none;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.92));'
      : 'left:34%;bottom:18%;transform:translateX(-50%);z-index:4;pointer-events:none;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.92));';
  const crestSvgStyle = mode === 'field' ? 'width:100%;height:100%;display:block;' : '';

  const armorAuraHtml = armor
    ? `<div class="meq-armor-aura el-${armor.el} ${armor.el !== 'neutral' ? 'is-elem' : ''}" style="--eq-aura:${armor.auraColor}" aria-hidden="true"></div>`
    : '';
  const armorCrestHtml = armor
    ? `<div class="meq-part meq-armor-crest el-${armor.el} ${armor.el !== 'neutral' ? 'is-elem' : ''}" title="${armor.name}" style="${crestStyle}" aria-hidden="true">${renderEquipPixelSvg(armor.id, crestSize, '', crestSvgStyle)}</div>`
    : '';
  const headHtml = head
    ? `<div class="meq-part meq-head el-${head.el} ${head.el !== 'neutral' ? 'is-elem' : ''}" title="${head.name}"${headStyle ? ` style="${headStyle}"` : ''} aria-hidden="true">${renderEquipPixelSvg(head.id, headSize)}</div>`
    : '';
  const weaponHtml = weapon
    ? `<div class="meq-part meq-weapon el-${weapon.el} ${weapon.el !== 'neutral' ? 'is-elem' : ''}" title="${weapon.name}"${weapStyle ? ` style="${weapStyle}"` : ''} aria-hidden="true">${renderEquipPixelSvg(weapon.id, weapSize)}</div>`
    : '';

  return `<div class="master-equip-overlay mode-${mode}" aria-hidden="true">${armorAuraHtml}${armorCrestHtml}${headHtml}${weaponHtml}</div>`;
}
