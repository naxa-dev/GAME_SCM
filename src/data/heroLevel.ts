/**
 * Hero levels: each hero grows on their own from the fights they win, so playing all three has a reason.
 * Small, steady steps: one more health a level, and five marked levels where the player picks how the hero grows.
 */
import type { MasterDef, MasterEquipBonus, SaveData } from '../types';

/** Total experience needed to reach each level (index 0 is level 1) */
export const HERO_LEVEL_XP = [0, 20, 50, 90, 140, 200, 270, 350, 440, 540, 650, 770, 900, 1040, 1190] as const;
export const HERO_MAX_LEVEL = HERO_LEVEL_XP.length;

type PerkStat = 'bonusHp' | 'bonusAtk' | 'firstTurnMana' | 'skillPowerBonus' | 'masterWard' | 'thornsReflect' | 'firstAllyDeathHeal' | 'turnRegen';
export interface HeroPerkOption { text: string; add: Partial<Record<PerkStat, number>> }

/**
 * At five levels the player picks one of two gifts: the first leans on attack, the second on staying alive.
 * Only gifts that add up with gear are used, so a pick is never wasted by what the hero wears.
 * A level not yet picked counts as the first gift.
 */
export const HERO_PERKS: { level: number; options: [HeroPerkOption, HeroPerkOption] }[] = [
  { level: 4, options: [{ text: '주인공 기술이 1 더 세져요', add: { skillPowerBonus: 1 } }, { text: '체력 +4', add: { bonusHp: 4 } }] },
  { level: 7, options: [{ text: '첫 차례에 소울 +1', add: { firstTurnMana: 1 } }, { text: '전투마다 처음 받는 피해 3을 막아요', add: { masterWard: 3 } }] },
  { level: 10, options: [{ text: '주인공 공격력 +1', add: { bonusAtk: 1 } }, { text: '내 생물이 처음 쓰러지면 주인공 체력 3 회복', add: { firstAllyDeathHeal: 3 } }] },
  { level: 13, options: [{ text: '주인공을 때린 생물에게 피해 1', add: { thornsReflect: 1 } }, { text: '차례가 시작될 때 체력 1 회복 (네 번까지)', add: { turnRegen: 1 } }] },
  { level: 15, options: [{ text: '주인공 기술이 1 더 세져요', add: { skillPowerBonus: 1 } }, { text: '체력 +5', add: { bonusHp: 5 } }] },
];

export type PerkPicks = (0 | 1 | null)[];

export function heroPerkPicks(save: SaveData, hero: MasterDef['id']): PerkPicks {
  const raw = save.heroPerks?.[hero] ?? [];
  return HERO_PERKS.map((_, i) => (raw[i] === 0 || raw[i] === 1 ? raw[i] : null));
}

/** The first reached level whose gift has not been picked, or -1 */
export function perkToPick(save: SaveData, hero: MasterDef['id']): number {
  const lv = heroLevel(save, hero);
  const picks = heroPerkPicks(save, hero);
  return HERO_PERKS.findIndex((p, i) => p.level <= lv && picks[i] === null);
}

export function setHeroPerk(save: SaveData, hero: MasterDef['id'], slot: number, pick: 0 | 1) {
  if (!HERO_PERKS[slot] || HERO_PERKS[slot].level > heroLevel(save, hero)) return;
  const picks = heroPerkPicks(save, hero);
  picks[slot] = pick;
  save.heroPerks = { ...(save.heroPerks ?? {}), [hero]: picks };
}

export function heroXp(save: SaveData, hero: MasterDef['id']): number {
  return Math.max(0, Math.floor(save.heroXp?.[hero] ?? 0));
}

export function heroLevel(save: SaveData, hero: MasterDef['id']): number {
  const xp = heroXp(save, hero);
  let lv = 1;
  for (let i = 0; i < HERO_LEVEL_XP.length; i++) if (xp >= HERO_LEVEL_XP[i]) lv = i + 1;
  return lv;
}

/** Adds the level's gifts to the hero's battle bonuses */
export function addHeroLevelBonus(out: MasterEquipBonus, level: number, picks: PerkPicks = []) {
  out.bonusHp += Math.max(0, level - 1);
  HERO_PERKS.forEach((p, i) => {
    if (level < p.level) return;
    const add = p.options[picks[i] ?? 0].add;
    for (const k of Object.keys(add) as PerkStat[]) out[k] += add[k] ?? 0;
  });
}

/** Wins teach more than losses; harder fights teach more. Returns a line for the result screen. */
export function grantHeroXp(save: SaveData, hero: MasterDef['id'], won: boolean, big: boolean): string {
  const before = heroLevel(save, hero);
  if (before >= HERO_MAX_LEVEL) return '';
  const gain = won ? (big ? 20 : 10) : 3;
  save.heroXp = { ...(save.heroXp ?? {}), [hero]: heroXp(save, hero) + gain };
  const after = heroLevel(save, hero);
  const perk = HERO_PERKS.some(p => p.level > before && p.level <= after);
  if (after > before) return `주인공 레벨 ${after}! 체력 +1${perk ? ', 특전을 하나 골라요' : ''}`;
  return `주인공 경험치 +${gain}`;
}
