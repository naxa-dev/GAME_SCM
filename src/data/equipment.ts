import type { Grade } from './grades';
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
  head: { name: '모자', sub: '왕관 · 뿔 · 화관' },
  armor: { name: '등 장식', sub: '날개 · 망토' },
  weapon: { name: '발밑 문양', sub: '소환진' },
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
    name: '여행자의 낡은 망토',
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
    name: '홍련의 용 날개',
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
    name: '만년설 얼음 날개',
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
    name: '고대수 잎사귀 날개',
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
    name: '천상의 빛 날개',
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
    name: '칠흑 군주의 박쥐 날개',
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
    name: '수련생의 소환진',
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
    name: '홍련의 불꽃 문양',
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
    name: '해일의 서리 문양',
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
    name: '세계수의 독초 문양',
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
    name: '성광의 별 문양',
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
    name: '영혼 수확의 문양',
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

// =========================================================================
// EMBLEM GRADES: the same five steps as the cards. The emblem is the 'weapon' slot in save data.
// =========================================================================

/** Gold to reach each grade. index = grade - 1 */
export const WEAPON_GRADE_COST = [0, 80, 160, 300, 500];

export function weaponGradeOf(save: SaveData, equipId: string): Grade {
  return save.weaponGrades?.[equipId] ?? 1;
}

/** What one grade adds on top of the grade below it. */
export function weaponGradeStep(def: EquipItemDef, grade: Grade): { add: Partial<EquipItemDef>; text: string } {
  if (grade === 2) return { add: { bonusHp: 2 }, text: '체력 +2' };
  if (grade === 3) return { add: { bonusAtk: 1 }, text: '공격력 +1' };
  if (grade === 5) return { add: { bonusAtk: 1, bonusHp: 3 }, text: '공격력 +1, 체력 +3' };
  if (grade === 4) {
    if (def.onMasterHitBurn) return { add: { onMasterHitBurn: 1 }, text: '화상 1턴 더' };
    if (def.onMasterHitPoison) return { add: { onMasterHitPoison: 1 }, text: '맹독 1턴 더' };
    if (def.onMasterHitLifesteal) return { add: { onMasterHitLifesteal: 1 }, text: '공격 적중 시 회복 +1' };
    if (def.onMasterHitFreeze) return { add: { masterWard: 2 }, text: '전투 시작 시 피해 2 흡수' };
    return { add: { bonusHp: 3 }, text: '체력 +3' };
  }
  return { add: {}, text: '' };
}

/** A weapon with every grade bonus up to `grade` added in. */
export function gradeWeapon(def: EquipItemDef, grade: Grade): EquipItemDef {
  const out = { ...def };
  for (let g = 2; g <= grade; g++) {
    const { add } = weaponGradeStep(def, g as Grade);
    for (const key of Object.keys(add) as (keyof EquipItemDef)[]) {
      (out as unknown as Record<string, number>)[key] = ((out[key] as number | undefined) ?? 0) + (add[key] as number);
    }
  }
  return out;
}

export function upgradeWeapon(save: SaveData, equipId: string): { ok: boolean; grade: Grade; cost: number } {
  const def = getEquipDef(equipId);
  const grade = weaponGradeOf(save, equipId);
  const cost = WEAPON_GRADE_COST[grade] ?? 0;
  const owned = def.unlockGold === 0 || Boolean(save.unlockedEquip?.includes(equipId));
  if (def.slot !== 'weapon' || !owned || grade >= 5 || save.gold < cost) return { ok: false, grade, cost };
  save.gold -= cost;
  const next = (grade + 1) as Grade;
  save.weaponGrades = { ...(save.weaponGrades ?? {}), [equipId]: next };
  return { ok: true, grade: next, cost };
}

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
  const weaponGrade = weaponGradeOf(save, eq.weapon);
  const items = [getEquipDef(eq.head), getEquipDef(eq.armor), gradeWeapon(getEquipDef(eq.weapon), weaponGrade)];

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
    weaponGrade,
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
