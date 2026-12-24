import { addHeroLevelBonus, heroLevel } from './heroLevel';
import type { ElementType, EquipSlot, MasterDef, MasterEquipBonus, Rarity, SaveData } from '../types';

export interface EquipItemDef {
  id: string;
  slot: EquipSlot;
  name: string;
  el: ElementType;
  rarity: Rarity;
  unlockGold: number;
  desc: string;
  auraColor: string;
  // Base stats per piece (balance stage 4: strong effects come with less health; was a flat +2 / +3 / +1 for every piece)
  bonusHp?: number;
  bonusAtk?: number;
  // Horizontal tactical archetype modifiers
  masterWard?: number;
  armorDamageReduct?: number;
  thornsReflect?: number;
  turnRegen?: number;
  firstSummonShield?: boolean;
  onMasterHitPoison?: number;
  onMasterHitLifesteal?: number;
  skillHitBurn?: number;
  moveMasterAtkBonus?: number;
  allFirstHitReduct?: boolean;
  meleeFreezeEvery2Turns?: boolean;
  firstBeastSpiritHp?: number;
  firstShieldBonusHp?: number;
  masterAttackHealNeighbor?: number;
  firstDeathGainMana?: boolean;
  firstPactMitigate?: number;
  rainbowExtraRedraw?: boolean;
  rainbowExtraMove?: boolean;
}

export interface EquipSetResonanceDef {
  el: ElementType | 'rainbow';
  name: string;
  twoSetDesc?: string;
  threeSetDesc: string;
}

export const EQUIP_SLOT_LABELS: Record<EquipSlot, { name: string; sub: string }> = {
  head: { name: '모자', sub: '왕관 · 뿔 · 화관' },
  armor: { name: '등 장식', sub: '날개 · 망토' },
  weapon: { name: '발밑 문양', sub: '소환진' },
};

export const EQUIP_SET_RESONANCES: Record<ElementType | 'rainbow', EquipSetResonanceDef> = {
  neutral: {
    el: 'neutral',
    name: '수련 결투자 세트',
    twoSetDesc: '전투 시작 시 결계 +2를 얻어요',
    threeSetDesc: '결계 +1을 더 얻고, 전투 중 무료 자리 이동을 한 번 더 써요',
  },
  fire: {
    el: 'fire',
    name: '염라 업화 공명',
    twoSetDesc: '전투 첫 염폭 폭발 피해가 1 늘어나요',
    threeSetDesc: '첫 염폭이 터지면 주인공 기술을 무료로 재충전해요 (판당 1회)',
  },
  water: {
    el: 'water',
    name: '심해 빙해 공명',
    twoSetDesc: '내 차례 첫 적 강제 이동 시 1 피해를 줘요',
    threeSetDesc: '첫 쇄빙 적중 시 인접한 적 생물 하나를 얼려요 (판당 1회)',
  },
  forest: {
    el: 'forest',
    name: '고대숲 생태 공명',
    twoSetDesc: '첫 제물 소환 생물의 체력이 1 올라요',
    threeSetDesc: '내 야수·정령이 속박된 적을 공격할 때 관통을 얻어요',
  },
  light: {
    el: 'light',
    name: '백은 천상 공명',
    twoSetDesc: '아군 보호막 파쇄 천벌 피해가 1 늘어나요',
    threeSetDesc: '보호막 파쇄 천벌 피해가 1 더 늘어나요',
  },
  dark: {
    el: 'dark',
    name: '심연 계약 공명',
    twoSetDesc: '내 소멸 소환수의 공격력이 1 올라요',
    threeSetDesc: '첫 무덤 소생이나 혈계약 발동 시 카드를 한 장 뽑아요 (판당 1회)',
  },
  rainbow: {
    el: 'rainbow',
    name: '떠돌이 전략가 공명 (3속성 혼합)',
    threeSetDesc: '전투 시작 결계 +2, 첫 차례 무료 카드 바꾸기 1회 추가, 전투 중 무료 자리 이동 1회 추가를 얻어요',
  },
};

/**
 * 18 Horizontal Tactical Gear Pieces:
 * Base stats differ by piece since balance stage 4: a piece with a strong effect gives less health (the back pieces
 * of fire, light, frost and forest and the light hat), so each set fits the equipment cap (docs/BALANCE.md stage 4).
 * keeping full 2/3-Set Elemental & Rainbow Resonances. Each hero buys a piece on their own at 기본, then tries for 고급 and 전설 at the shown odds (EQUIP_TIER_PRICE, EQUIP_UP_PCT): the tier only changes how it looks.
 */
export const EQUIP_ITEMS: EquipItemDef[] = [
  // ===================== HEAD (모자 6종 · 속성마다 다른 기본 능력 · 해금 1000G) =====================
  {
    id: 'eq_head_iron',
    slot: 'head',
    name: '수련생의 철제 서클릿',
    el: 'neutral',
    rarity: 'N',
    unlockGold: 0,
    desc: '체력 +3 · 첫 차례에 카드를 한 번 더 바꿀 수 있어요',
    auraColor: '#c2bcd6',
    bonusHp: 3,
    rainbowExtraRedraw: true,
  },
  {
    id: 'eq_head_fire',
    slot: 'head',
    name: '적염 용각 투구',
    el: 'fire',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '주인공 기술에 맞은 생물에게 화상 1을 줘요',
    auraColor: '#ff7042',
    skillHitBurn: 1,
  },
  {
    id: 'eq_head_water',
    slot: 'head',
    name: '빙결 성좌의 티아라',
    el: 'water',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '체력 +2 · 전투 시작 시 결계 +1을 얻어요',
    auraColor: '#58c4ff',
    bonusHp: 2,
    masterWard: 1,
  },
  {
    id: 'eq_head_forest',
    slot: 'head',
    name: '세계수의 가시 화관',
    el: 'forest',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '체력 +2 · 처음 부르는 내 야수·정령의 체력이 2 올라요',
    auraColor: '#76db58',
    bonusHp: 2,
    firstBeastSpiritHp: 2,
  },
  {
    id: 'eq_head_light',
    slot: 'head',
    name: '백은 성광의 후광관',
    el: 'light',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '체력 +1 · 처음 보호막을 받는 내 생물의 체력이 1 올라요',
    auraColor: '#ffe074',
    bonusHp: 1,
    firstShieldBonusHp: 1,
  },
  {
    id: 'eq_head_dark',
    slot: 'head',
    name: '심연 사령의 해골관',
    el: 'dark',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '체력 +3 · 내 생물이 처음 쓰러지거나 제물이 될 때 소울 +1을 얻어요',
    auraColor: '#c474ff',
    bonusHp: 3,
    firstDeathGainMana: true,
  },

  // ===================== ARMOR (등 장식 6종 · 속성마다 다른 기본 능력 · 해금 1000G) =====================
  {
    id: 'eq_armor_leather',
    slot: 'armor',
    name: '여행자의 낡은 망토',
    el: 'neutral',
    rarity: 'N',
    unlockGold: 0,
    desc: '체력 +4 · 전투 시작 시 결계 +1을 얻어요',
    auraColor: '#b5ad9e',
    bonusHp: 4,
    masterWard: 1,
  },
  {
    id: 'eq_armor_fire',
    slot: 'armor',
    name: '홍련의 용 날개',
    el: 'fire',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '체력 +1 · 주인공을 근접 공격한 적에게 화염 1 피해를 되돌려줘요',
    auraColor: '#ff6638',
    bonusHp: 1,
    thornsReflect: 1,
  },
  {
    id: 'eq_armor_water',
    slot: 'armor',
    name: '만년설 얼음 날개',
    el: 'water',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '매 차례 주인공이 처음 받는 피해가 1 줄어요 (마법 포함, 1 피해는 그대로)',
    auraColor: '#4eb8ff',
    armorDamageReduct: 1,
    allFirstHitReduct: true,
  },
  {
    id: 'eq_armor_forest',
    slot: 'armor',
    name: '고대수 잎사귀 날개',
    el: 'forest',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '체력 +3 · 체력이 깎인 내 차례 시작 시 체력 1을 회복해요 (네 번까지)',
    auraColor: '#6ad452',
    bonusHp: 3,
    turnRegen: 1,
  },
  {
    id: 'eq_armor_light',
    slot: 'armor',
    name: '천상의 빛 날개',
    el: 'light',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '처음 부르는 내 생물이 보호막을 받아요',
    auraColor: '#ffd968',
    firstSummonShield: true,
  },
  {
    id: 'eq_armor_dark',
    slot: 'armor',
    name: '칠흑 군주의 박쥐 날개',
    el: 'dark',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '체력 +3 · 결계 +3을 얻고, 첫 혈계약 체력 지불이 2 줄어요',
    auraColor: '#b366ff',
    bonusHp: 3,
    masterWard: 3,
    firstPactMitigate: 2,
  },

  // ===================== WEAPON (발밑 소환진 6종 · 전부 공격력 +1 · 해금 1000G) =====================
  {
    id: 'eq_weapon_steel',
    slot: 'weapon',
    name: '수련생의 소환진',
    el: 'neutral',
    rarity: 'N',
    unlockGold: 0,
    desc: '공격력 +1 · 주인공이 자리를 옮긴 차례에 공격력이 1 올라요',
    auraColor: '#d4dce8',
    bonusAtk: 1,
    moveMasterAtkBonus: 1,
  },
  {
    id: 'eq_weapon_fire',
    slot: 'weapon',
    name: '홍련의 불꽃 문양',
    el: 'fire',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '공격력 +1 · 주인공이 때리거나 기술을 쓰면 화상 1을 더 줘요',
    auraColor: '#ff6433',
    bonusAtk: 1,
    skillHitBurn: 1,
  },
  {
    id: 'eq_weapon_water',
    slot: 'weapon',
    name: '해일의 서리 문양',
    el: 'water',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '공격력 +1 · 앞줄 주인공이 공격한 적 생물을 얼려요 (2차례마다 한 번)',
    auraColor: '#54c8ff',
    bonusAtk: 1,
    meleeFreezeEvery2Turns: true,
  },
  {
    id: 'eq_weapon_forest',
    slot: 'weapon',
    name: '세계수의 독초 문양',
    el: 'forest',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '공격력 +1 · 주인공이 때린 적 생물을 중독시켜요 (3차례 동안 차례마다 피해 1)',
    auraColor: '#72e056',
    bonusAtk: 1,
    onMasterHitPoison: 3,
  },
  {
    id: 'eq_weapon_light',
    slot: 'weapon',
    name: '성광의 별 문양',
    el: 'light',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '공격력 +1 · 주인공이 공격하면 인접한 내 생물 하나의 체력을 1 회복해요',
    auraColor: '#ffe27a',
    bonusAtk: 1,
    masterAttackHealNeighbor: 1,
  },
  {
    id: 'eq_weapon_dark',
    slot: 'weapon',
    name: '영혼 수확의 문양',
    el: 'dark',
    rarity: 'SR',
    unlockGold: 1000,
    desc: '공격력 +1 · 주인공이 공격하면 내 체력을 1 흡혈 회복해요',
    auraColor: '#ca78ff',
    bonusAtk: 1,
    onMasterHitLifesteal: 1,
  },
];

const EQUIP_MAP = new Map<string, EquipItemDef>(EQUIP_ITEMS.map(it => [it.id, it]));

export function getEquipDef(id: string): EquipItemDef {
  return EQUIP_MAP.get(id) ?? EQUIP_ITEMS[0];
}

/** The piece with this id, or undefined for an empty slot ('') or an id that no longer exists */
export function findEquipDef(id: string | undefined): EquipItemDef | undefined {
  return id ? EQUIP_MAP.get(id) : undefined;
}

/** An empty slot: nothing worn there */
export const NO_GEAR = '';

/** Owned by this hero: a free starter piece, or one this hero bought or won (gear is not shared between heroes) */
export function isEquipOwned(save: Pick<SaveData, 'heroEquip'>, hero: MasterDef['id'], id: string): boolean {
  const def = findEquipDef(id);
  return Boolean(def && (def.unlockGold === 0 || save.heroEquip?.[hero]?.includes(id)));
}

/** Gives a piece to one hero */
export function grantEquip(save: SaveData, hero: MasterDef['id'], id: string): void {
  if (!findEquipDef(id) || isEquipOwned(save, hero, id)) return;
  save.heroEquip = { ...save.heroEquip, [hero]: [...(save.heroEquip?.[hero] ?? []), id] };
}

/** Different pieces won or bought so far, whoever owns them (the free starters do not count) */
export function ownedGearKinds(save: Pick<SaveData, 'heroEquip'>): number {
  return new Set(Object.values(save.heroEquip ?? {}).flat()).size;
}

/** A worn set with every slot either empty or a piece that exists, fits that slot and is owned */
export function sanitizeWornGear(
  raw: unknown,
  save: Pick<SaveData, 'heroEquip'>,
  hero: MasterDef['id']
): { head: string; armor: string; weapon: string } {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pick = (slot: EquipSlot) => {
    const id = typeof r[slot] === 'string' ? (r[slot] as string) : NO_GEAR;
    const def = findEquipDef(id);
    return def && def.slot === slot && isEquipOwned(save, hero, id) ? id : NO_GEAR;
  };
  return { head: pick('head'), armor: pick('armor'), weapon: pick('weapon') };
}

export const STARTER_UNLOCKED_EQUIP: string[] = [
  'eq_head_iron',
  'eq_armor_leather',
  'eq_weapon_steel',
];

/** Every hero starts with nothing on: the three free starter pieces are owned but not worn */
const EMPTY_GEAR = { head: NO_GEAR, armor: NO_GEAR, weapon: NO_GEAR };
export const DEFAULT_MASTER_EQUIP: Record<MasterDef['id'], { head: string; armor: string; weapon: string }> = {
  kain: { ...EMPTY_GEAR },
  sera: { ...EMPTY_GEAR },
  nox: { ...EMPTY_GEAR },
  roan: { ...EMPTY_GEAR },
  erin: { ...EMPTY_GEAR },
  chloe: { ...EMPTY_GEAR },
};

export function getMasterEquippedIds(
  save: SaveData,
  masterId: MasterDef['id']
): { head: string; armor: string; weapon: string } {
  const map = save.masterEquip ?? DEFAULT_MASTER_EQUIP;
  return map[masterId] ?? DEFAULT_MASTER_EQUIP[masterId];
}

/** Look tiers of a cosmetic piece: 기본 / 고급 / 전설 (iron, silver, gold trim). Pure looks, no stats. */
export type EquipTier = 1 | 2 | 3;
export const EQUIP_TIER_NAMES: Record<EquipTier, string> = { 1: '기본', 2: '고급', 3: '전설' };
/** Gold to buy a piece at 기본, then for each try at 고급 and at 전설. Free starter pieces skip the first step. */
export const EQUIP_TIER_PRICE: Record<EquipTier, number> = { 1: 1000, 2: 1500, 3: 3000 };
/** Chance (%) that a try reaches 고급 / 전설. A failed try uses the gold; the piece keeps its tier. Shown on the button. */
export const EQUIP_UP_PCT: Record<2 | 3, number> = { 2: 50, 3: 25 };

export function equipTierOf(save: Pick<SaveData, 'heroEquipTiers'>, hero: MasterDef['id'], itemId: string): EquipTier {
  const t = save.heroEquipTiers?.[hero]?.[itemId];
  return t === 2 || t === 3 ? t : 1;
}

/** Gold for one try at the next tier of a piece the hero owns, or null at 전설. */
export function nextEquipTierPrice(save: SaveData, hero: MasterDef['id'], itemId: string): number | null {
  const t = equipTierOf(save, hero, itemId);
  return t >= 3 ? null : EQUIP_TIER_PRICE[(t + 1) as EquipTier];
}

/** One try at the next tier: pays, then rolls. Null when it cannot be tried (not owned, already 전설, too little gold). */
export function tryUpgradeEquip(save: SaveData, hero: MasterDef['id'], itemId: string, rng: () => number = Math.random): { up: boolean; tier: EquipTier } | null {
  const cost = nextEquipTierPrice(save, hero, itemId);
  if (cost === null || save.gold < cost || !isEquipOwned(save, hero, itemId)) return null;
  const next = (equipTierOf(save, hero, itemId) + 1) as 2 | 3;
  save.gold -= cost;
  if (rng() * 100 >= EQUIP_UP_PCT[next]) return { up: false, tier: (next - 1) as EquipTier };
  save.heroEquipTiers = { ...save.heroEquipTiers, [hero]: { ...save.heroEquipTiers?.[hero], [itemId]: next } };
  return { up: true, tier: next };
}

export interface EquipLookTiers {
  headTier: EquipTier;
  armorTier: EquipTier;
  weaponTier: EquipTier;
}

export function equipLookTiers(save: SaveData, hero: MasterDef['id'], eq: { head: string; armor: string; weapon: string }): EquipLookTiers {
  return { headTier: equipTierOf(save, hero, eq.head), armorTier: equipTierOf(save, hero, eq.armor), weaponTier: equipTierOf(save, hero, eq.weapon) };
}

export function resolveMasterEquipBonus(save: SaveData, masterId: MasterDef['id']): MasterEquipBonus {
  const eq = getMasterEquippedIds(save, masterId);
  // Empty slots add nothing
  const items = [eq.head, eq.armor, eq.weapon].map(findEquipDef).filter((it): it is EquipItemDef => Boolean(it));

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

  addHeroLevelBonus(out, heroLevel(save, masterId));

  const elCounts = new Map<ElementType, number>();
  for (const it of items) {
    elCounts.set(it.el, (elCounts.get(it.el) ?? 0) + 1);
    out.bonusHp += it.bonusHp ?? 0;
    out.bonusAtk += it.bonusAtk ?? 0;
    out.masterWard += it.masterWard ?? 0;
    out.armorDamageReduct += it.armorDamageReduct ?? 0;
    out.thornsReflect += it.thornsReflect ?? 0;
    out.turnRegen += it.turnRegen ?? 0;
    if (it.firstSummonShield) out.firstSummonShield = true;
    out.onMasterHitPoison = Math.max(out.onMasterHitPoison, it.onMasterHitPoison ?? 0);
    out.onMasterHitLifesteal += it.onMasterHitLifesteal ?? 0;
    if (it.skillHitBurn) {
      out.skillHitBurn = (out.skillHitBurn ?? 0) + it.skillHitBurn;
      if (it.slot === 'weapon') out.onMasterHitBurn = Math.max(out.onMasterHitBurn, it.skillHitBurn);
    }
    if (it.moveMasterAtkBonus) out.moveMasterAtkBonus = (out.moveMasterAtkBonus ?? 0) + it.moveMasterAtkBonus;
    if (it.allFirstHitReduct) out.allFirstHitReduct = true;
    if (it.meleeFreezeEvery2Turns) out.meleeFreezeEvery2Turns = true;
    if (it.firstBeastSpiritHp) out.firstBeastSpiritHp = (out.firstBeastSpiritHp ?? 0) + it.firstBeastSpiritHp;
    if (it.firstShieldBonusHp) out.firstShieldBonusHp = (out.firstShieldBonusHp ?? 0) + it.firstShieldBonusHp;
    if (it.masterAttackHealNeighbor) out.masterAttackHealNeighbor = (out.masterAttackHealNeighbor ?? 0) + it.masterAttackHealNeighbor;
    if (it.firstDeathGainMana) out.firstDeathGainMana = true;
    if (it.firstPactMitigate) out.firstPactMitigate = (out.firstPactMitigate ?? 0) + it.firstPactMitigate;
    if (it.rainbowExtraRedraw) out.rainbowExtraRedraw = true;
    if (it.rainbowExtraMove) out.rainbowExtraMove = true;
  }

  // Evaluate 2-Set / 3-Set Elemental Resonance or 3-Element Rainbow Set
  let matchedEl: ElementType | null = null;
  let matchedCount = 0;
  for (const [el, cnt] of elCounts.entries()) {
    if (cnt >= 2) {
      matchedEl = el;
      matchedCount = cnt;
      break;
    }
  }

  if (matchedEl && matchedCount >= 2) {
    const res = EQUIP_SET_RESONANCES[matchedEl];
    out.setElement = matchedEl;
    out.setCount = matchedCount;
    out.setBonusTitle = `${res.name} (${matchedCount}세트)`;
    out.setBonusDesc = matchedCount >= 3 ? `${res.twoSetDesc} · ${res.threeSetDesc}` : res.twoSetDesc;

    if (matchedEl === 'neutral') {
      // Balance stage 4: +2 (the plain set was the weakest by far for Roan)
      out.masterWard += 2;
      if (matchedCount >= 3) {
        out.masterWard += 1;
        out.rainbowExtraMove = true;
      }
    } else if (matchedEl === 'fire') {
      out.firstIgniteBonusDmg = 1;
      if (matchedCount >= 3) out.firstIgniteRefreshSkill = true;
    } else if (matchedEl === 'water') {
      out.firstDisplaceBonusDmg = 1;
      if (matchedCount >= 3) out.firstShatterAdjFreeze = true;
    } else if (matchedEl === 'forest') {
      out.firstSacBonusGrow = true;
      if (matchedCount >= 3) out.rootedPreyPierce = true;
    } else if (matchedEl === 'light') {
      // Balance stage 4: the 3-set ward-break shield pushed the light set over the equipment cap; it deepens the shield burst instead
      out.aegisBonusDmg = matchedCount >= 3 ? 2 : 1;
    } else if (matchedEl === 'dark') {
      out.ephemeralAtkBonus = 1;
      if (matchedCount >= 3) out.firstReviveOrPactDraw = true;
    }
  } else if (elCounts.size === 3) {
    const res = EQUIP_SET_RESONANCES.rainbow;
    out.setElement = 'rainbow';
    out.setCount = 3;
    out.setBonusTitle = res.name;
    out.setBonusDesc = res.threeSetDesc;
    out.masterWard += 2;
    // A piece already gives the extra redraw (it counts once): the set gives one more ward instead, and says so
    if (out.rainbowExtraRedraw) {
      out.masterWard += 1;
      out.setBonusDesc = '전투 시작 결계 +3, 전투 중 무료 자리 이동 1회 추가를 얻어요 (무료 카드 바꾸기는 장비 효과와 겹쳐 결계 +1로 바뀌어요)';
    }
    out.rainbowExtraRedraw = true;
    out.rainbowExtraMove = true;
  }

  return out;
}

/**
 * The set lines that really go away when the worn set changes from `now` to `next`: a 3-set dropping to the
 * same element's 2-set keeps the 2-set line, so only the 3-set line is lost.
 */
export function lostSetLines(now: Pick<MasterEquipBonus, 'setBonusDesc'>, next: Pick<MasterEquipBonus, 'setBonusDesc'>): string[] {
  const lines = (d?: string) => (d ? d.split(' · ').map(s => s.trim()).filter(Boolean) : []);
  const kept = new Set(lines(next.setBonusDesc));
  return lines(now.setBonusDesc).filter(l => !kept.has(l));
}
