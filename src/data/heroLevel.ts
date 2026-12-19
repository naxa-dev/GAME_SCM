/**
 * Hero levels: each hero grows on their own from the fights they win, so playing all three has a reason.
 * Small, steady steps: one more health a level, and three marked levels that change how the hero plays.
 */
import type { MasterDef, MasterEquipBonus, SaveData } from '../types';

/** Total experience needed to reach each level (index 0 is level 1) */
export const HERO_LEVEL_XP = [0, 20, 50, 90, 140, 200, 270, 350, 440, 540, 650, 770, 900, 1040, 1190] as const;
export const HERO_MAX_LEVEL = HERO_LEVEL_XP.length;

export const HERO_PERKS: { level: number; text: string }[] = [
  { level: 4, text: '주인공 기술이 1 더 세져요' },
  { level: 7, text: '첫 차례에 소울 +1' },
  { level: 10, text: '전투마다 처음 받는 피해 3을 막아요' },
  { level: 13, text: '주인공 공격력 +1' },
  { level: 15, text: '차례가 시작될 때 체력 1 회복 (네 번까지)' },
];

export function heroXp(save: SaveData, hero: MasterDef['id']): number {
  return Math.max(0, Math.floor(save.heroXp?.[hero] ?? 0));
}

export function heroLevel(save: SaveData, hero: MasterDef['id']): number {
  const xp = heroXp(save, hero);
  let lv = 1;
  for (let i = 0; i < HERO_LEVEL_XP.length; i++) if (xp >= HERO_LEVEL_XP[i]) lv = i + 1;
  return lv;
}

/** How far into the current level, 0..1 (1 at the top level) */
export function heroLevelProgress(save: SaveData, hero: MasterDef['id']): number {
  const lv = heroLevel(save, hero);
  if (lv >= HERO_MAX_LEVEL) return 1;
  const from = HERO_LEVEL_XP[lv - 1];
  const to = HERO_LEVEL_XP[lv];
  return (heroXp(save, hero) - from) / (to - from);
}

/** Adds the level's gifts to the hero's battle bonuses */
export function addHeroLevelBonus(out: MasterEquipBonus, level: number) {
  out.bonusHp += Math.max(0, level - 1);
  if (level >= 4) out.skillPowerBonus += 1;
  if (level >= 7) out.firstTurnMana += 1;
  if (level >= 10) out.masterWard += 3;
  if (level >= 13) out.bonusAtk += 1;
  if (level >= 15) out.turnRegen += 1;
}

/** Wins teach more than losses; harder fights teach more. Returns a line for the result screen. */
export function grantHeroXp(save: SaveData, hero: MasterDef['id'], won: boolean, big: boolean): string {
  const before = heroLevel(save, hero);
  if (before >= HERO_MAX_LEVEL) return '';
  const gain = won ? (big ? 20 : 10) : 3;
  save.heroXp = { ...(save.heroXp ?? {}), [hero]: heroXp(save, hero) + gain };
  const after = heroLevel(save, hero);
  const perk = HERO_PERKS.find(p => p.level > before && p.level <= after);
  if (after > before) return `주인공 레벨 ${after}! 체력 +1${perk ? `, ${perk.text}` : ''}`;
  return `주인공 경험치 +${gain}`;
}
