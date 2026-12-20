import { addHeroLevelBonus, heroLevel } from './heroLevel';
import type { Grade } from './grades';
import type { ElementType, EquipCustomRuneId, EquipSlot, MasterDef, MasterEquipBonus, Rarity, SaveData } from '../types';

export interface EquipItemDef {
  id: string;
  slot: EquipSlot;
  name: string;
  el: ElementType;
  rarity: Rarity;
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
    desc: '체력 +3',
    color: '#62cf88',
  },
  rune_atk: {
    id: 'rune_atk',
    name: '맹공 각인',
    shortLabel: 'ATK +1',
    desc: '공격력 +1',
    color: '#f0824a',
  },
  rune_mana: {
    id: 'rune_mana',
    name: '마도 각인',
    shortLabel: '첫턴 소울+1',
    desc: '첫 차례에 소울 +1 (모두 더해 2까지)',
    color: '#55aef8',
  },
  rune_regen: {
    id: 'rune_regen',
    name: '재생 각인',
    shortLabel: '턴당 재생+1',
    desc: '내 차례마다 체력 1 회복 (네 번까지)',
    color: '#86e26b',
  },
  rune_vamp: {
    id: 'rune_vamp',
    name: '흡혈 각인',
    shortLabel: '공격 흡혈+1',
    desc: '주인공이 공격하면 체력 1 회복',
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
    desc: '체력 +2',
    auraColor: '#c2bcd6',
    bonusHp: 2,
  },
  {
    id: 'eq_head_fire',
    slot: 'head',
    name: '적염 용각 투구',
    el: 'fire',
    rarity: 'SR',
    desc: '체력 +3, 주인공 기술의 효과 +1',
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
    desc: '체력 +3, 처음 받는 피해 2를 막아요',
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
    desc: '체력 +4, 내 차례마다 체력 1 회복 (네 번까지)',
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
    desc: '체력 +3, 주인공 기술에 드는 소울 -1',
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
    desc: '체력 +6, 내 생물이 처음 쓰러질 때 체력 4 회복',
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
    desc: '체력 +3',
    auraColor: '#b5ad9e',
    bonusHp: 3,
  },
  {
    id: 'eq_armor_fire',
    slot: 'armor',
    name: '홍련의 용 날개',
    el: 'fire',
    rarity: 'SR',
    desc: '체력 +5, 주인공을 때린 적에게 2 피해',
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
    desc: '체력 +5, 주인공이 받는 피해 -1',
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
    desc: '체력 +6, 내 차례마다 체력 1 회복 (네 번까지)',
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
    desc: '체력 +6, 처음 부르는 내 생물이 보호막을 받아요',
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
    desc: '체력 +9, 처음 받는 피해 3을 막아요',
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
    desc: '공격력 +1',
    auraColor: '#d4dce8',
    bonusAtk: 1,
  },
  {
    id: 'eq_weapon_fire',
    slot: 'weapon',
    name: '홍련의 불꽃 문양',
    el: 'fire',
    rarity: 'SR',
    desc: '공격력 +2, 주인공이 때린 적을 불태워요',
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
    desc: '공격력 +1, 주인공이 때린 적을 얼려요',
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
    desc: '체력 +1, 공격력 +1, 주인공이 때린 적을 중독시켜요',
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
    desc: '체력 +2, 공격력 +2, 주인공이 공격하면 체력 1 회복',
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
    desc: '공격력 +2, 주인공이 공격하면 체력 2 회복',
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
// GEAR GROWTH: every piece climbs the same five grades as the cards.
// Wins with the piece worn fill its growth; gold can pay for the wins still missing.
// Grades 4 and 5 each offer two gains and the player keeps one.
// Grades are saved in `weaponGrades` for every slot: the name is older than head and armor grades.
// =========================================================================

/** Where the pieces that are not given at the start are won, besides the guardians' first-clear rewards */
export const STAR_GEAR: Record<string, string> = {
  border_5: 'eq_armor_fire',
  forest_15: 'eq_weapon_forest',
  fire_15: 'eq_head_fire',
  water_15: 'eq_weapon_water',
  light_15: 'eq_armor_light',
  dark_15: 'eq_weapon_dark',
  star_5: 'eq_weapon_light',
};
export const TOWER_GEAR: Record<number, string> = { 10: 'eq_head_forest' };

/** Wins worn, counted from the start, needed to reach each grade. index = grade - 1 */
export const WINS_TO_GRADE = [0, 3, 9, 19, 34];
/** Gold for each win still missing when the player pays instead of waiting */
export const GOLD_PER_MISSING_WIN = 25;

type BonusNum = 'bonusHp' | 'bonusAtk' | 'firstTurnMana' | 'masterWard' | 'thornsReflect' | 'firstAllyDeathHeal' | 'onMasterHitBurn' | 'onMasterHitPoison' | 'onMasterHitLifesteal' | 'turnRegen' | 'skillPowerBonus';
export type GradeGain = { add: Partial<Record<BonusNum, number>>; text: string };

export function ownsEquip(save: SaveData, id: string): boolean {
  return STARTER_UNLOCKED_EQUIP.includes(id) || Boolean(save.unlockedEquip?.includes(id));
}

export function equipGradeOf(save: SaveData, equipId: string): Grade {
  return save.weaponGrades?.[equipId] ?? 1;
}

export function equipWinsOf(save: SaveData, equipId: string): number {
  return save.equipWins?.[equipId] ?? 0;
}

/** The gain picked at grade 4 (index 0) and grade 5 (index 1); the first offer when none was picked */
export function equipPickOf(save: SaveData, equipId: string, grade: 4 | 5): 0 | 1 {
  return save.equipPicks?.[equipId]?.[grade - 4] === 1 ? 1 : 0;
}

/** What reaching `grade` offers. One gain for grades 2 and 3, two to choose from for 4 and 5. */
export function gradeOffers(def: EquipItemDef, grade: Grade): GradeGain[] {
  const w = def.slot === 'weapon';
  if (grade === 2) return [w ? { add: { bonusHp: 2 }, text: '체력 +2' } : { add: { bonusHp: 1 }, text: '체력 +1' }];
  if (grade === 3) return [w ? { add: { bonusAtk: 1 }, text: '공격력 +1' } : { add: { bonusHp: 2 }, text: '체력 +2' }];
  if (grade === 4) return [traitGain(def), { add: { firstTurnMana: 1 }, text: '첫 차례 소울 +1' }];
  if (grade === 5)
    return [
      w ? { add: { bonusAtk: 1, bonusHp: 3 }, text: '공격력 +1, 체력 +3' } : { add: { bonusHp: 4 }, text: '체력 +4' },
      { add: { masterWard: 3 }, text: '처음 받는 피해 3 막기' },
    ];
  return [];
}

/** Grade 4's first offer makes the piece's own trait stronger, or adds health when its trait cannot grow safely */
function traitGain(def: EquipItemDef): GradeGain {
  if (def.onMasterHitBurn) return { add: { onMasterHitBurn: 1 }, text: '화상이 한 차례 더' };
  if (def.onMasterHitPoison) return { add: { onMasterHitPoison: 1 }, text: '중독이 한 차례 더' };
  if (def.onMasterHitLifesteal) return { add: { onMasterHitLifesteal: 1 }, text: '공격할 때 회복 +1' };
  if (def.onMasterHitFreeze) return { add: { masterWard: 2 }, text: '처음 받는 피해 2 막기' };
  if (def.thornsReflect) return { add: { thornsReflect: 1 }, text: '때린 적에게 주는 피해 +1' };
  if (def.masterWard) return { add: { masterWard: 2 }, text: '막는 피해 +2' };
  if (def.firstAllyDeathHeal) return { add: { firstAllyDeathHeal: 2 }, text: '생물이 쓰러질 때 회복 +2' };
  return { add: { bonusHp: 3 }, text: '체력 +3' };
}

/** Every gain the piece holds at its current grade, with the player's picks */
export function equipGains(save: SaveData, def: EquipItemDef): GradeGain[] {
  const grade = equipGradeOf(save, def.id);
  const out: GradeGain[] = [];
  for (let g = 2; g <= grade; g++) {
    const offers = gradeOffers(def, g as Grade);
    out.push(offers[g >= 4 ? equipPickOf(save, def.id, g as 4 | 5) : 0]);
  }
  return out;
}

const GAIN_WORDS: Record<BonusNum, string> = {
  bonusHp: '체력',
  bonusAtk: '공격력',
  firstTurnMana: '첫 차례 소울',
  masterWard: '처음 막는 피해',
  thornsReflect: '때린 적에게 피해',
  firstAllyDeathHeal: '생물이 쓰러질 때 회복',
  onMasterHitBurn: '화상 차례',
  onMasterHitPoison: '중독 차례',
  onMasterHitLifesteal: '공격할 때 회복',
  turnRegen: '차례마다 회복',
  skillPowerBonus: '기술 효과',
};

/** All of a piece's grade gains added up, in words: '체력 +3, 첫 차례 소울 +1' */
export function equipGainsText(save: SaveData, def: EquipItemDef): string {
  const sum: Partial<Record<BonusNum, number>> = {};
  for (const g of equipGains(save, def)) for (const [k, v] of Object.entries(g.add)) sum[k as BonusNum] = (sum[k as BonusNum] ?? 0) + v;
  return (Object.entries(sum) as [BonusNum, number][]).map(([k, v]) => `${GAIN_WORDS[k]} +${v}`).join(', ');
}

/** What the next grade needs: wins still missing and the gold that would pay for them */
export function upgradeNeed(save: SaveData, equipId: string): { next: Grade; wins: number; need: number; gold: number } | null {
  const grade = equipGradeOf(save, equipId);
  if (grade >= 5) return null;
  const need = WINS_TO_GRADE[grade];
  const wins = Math.min(need, equipWinsOf(save, equipId));
  return { next: (grade + 1) as Grade, wins, need, gold: (need - wins) * GOLD_PER_MISSING_WIN };
}

export function upgradeEquip(save: SaveData, equipId: string, pick: 0 | 1 = 0): { ok: boolean; grade: Grade; gold: number } {
  const grade = equipGradeOf(save, equipId);
  const n = upgradeNeed(save, equipId);
  if (!n || !ownsEquip(save, equipId) || save.gold < n.gold) return { ok: false, grade, gold: n?.gold ?? 0 };
  save.gold -= n.gold;
  save.weaponGrades = { ...(save.weaponGrades ?? {}), [equipId]: n.next };
  save.equipWins = { ...(save.equipWins ?? {}), [equipId]: Math.max(equipWinsOf(save, equipId), n.need) };
  if (n.next >= 4) {
    const picks = [...(save.equipPicks?.[equipId] ?? [0, 0])];
    picks[n.next - 4] = pick;
    save.equipPicks = { ...(save.equipPicks ?? {}), [equipId]: picks };
  }
  return { ok: true, grade: n.next, gold: n.gold };
}

/** A won battle grows each piece the hero wore */
export function recordEquipWin(save: SaveData, masterId: MasterDef['id']) {
  const eq = getMasterEquippedIds(save, masterId);
  const wins = { ...(save.equipWins ?? {}) };
  for (const id of [eq.head, eq.armor, eq.weapon]) wins[id] = Math.min(WINS_TO_GRADE[4], (wins[id] ?? 0) + 1);
  save.equipWins = wins;
}

/** Wearing all three pieces of one land adds that land's gift */
export const SET_BONUS: Partial<Record<ElementType, GradeGain>> = {
  fire: { add: { bonusAtk: 1 }, text: '주인공 공격력 +1' },
  water: { add: { masterWard: 3 }, text: '처음 받는 피해 3 막기' },
  forest: { add: { turnRegen: 1 }, text: '내 차례마다 체력 1 회복 (네 번까지)' },
  light: { add: { skillPowerBonus: 1 }, text: '주인공 기술의 효과 +1' },
  dark: { add: { onMasterHitLifesteal: 1 }, text: '주인공이 공격하면 체력 1 회복' },
};

export function setBonusOf(save: SaveData, masterId: MasterDef['id']): { el: ElementType; gain: GradeGain } | null {
  const eq = getMasterEquippedIds(save, masterId);
  const els = [eq.head, eq.armor, eq.weapon].map(id => getEquipDef(id).el);
  const gain = els.every(e => e === els[0]) ? SET_BONUS[els[0]] : undefined;
  return gain ? { el: els[0], gain } : null;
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
  const weaponGrade = equipGradeOf(save, eq.weapon);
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
    weaponGrade,
  };
  addHeroLevelBonus(out, heroLevel(save, masterId));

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

  const gains = items.flatMap(it => equipGains(save, it));
  const set = setBonusOf(save, masterId);
  if (set) gains.push(set.gain);
  for (const g of gains) for (const [k, v] of Object.entries(g.add)) out[k as BonusNum] += v;

  out.firstTurnMana = Math.min(2, out.firstTurnMana);
  return out;
}
