/**
 * Hero Mastery (Lv.1 ~ Lv.10):
 * Compact, non-inflationary mastery progression (+4 max HP across all 10 levels, one visible reward per level;
 * balance stage 4 spread the old big steps — skill power at Lv.4, Royal Swap with ward — and filled the empty Lv.7)
 * that unlocks horizontal tactical playstyles (Style B at Lv.3, Royal Swap at Lv.6, Awakening at Lv.10)
 * instead of snowballing raw HP/Mana stats over card strategy.
 */
import { ALL_HEROES } from './heroes';
import type { MasterDef, MasterEquipBonus, SaveData } from '../types';

/** Total experience needed to reach each level (index 0 is level 1, max level 10) */
export const HERO_LEVEL_XP = [0, 20, 50, 90, 140, 200, 275, 360, 460, 580] as const;
export const HERO_MAX_LEVEL = HERO_LEVEL_XP.length;
export const CATCH_UP_XP_MULTIPLIER = 2.5;

export const HERO_PERKS: { level: number; text: string }[] = [
  { level: 2, text: '주인공 체력 +1' },
  { level: 3, text: '전술 유파 B 기술 해금!' },
  { level: 4, text: '주인공 체력 +1' },
  { level: 5, text: '전투 시작 결계 +2' },
  { level: 6, text: '왕의 교대 패시브 해금!' },
  { level: 7, text: '주인공 체력 +1' },
  { level: 8, text: '주인공 공격력 +1' },
  { level: 9, text: '주인공 체력 +1' },
  { level: 10, text: '마스터 각성: 전투 시작 결계 +2 & 오라 각성' },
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

export function maxHeroLevel(save: SaveData): number {
  let highest = 1;
  for (const h of ALL_HEROES) {
    const lv = heroLevel(save, h);
    if (lv > highest) highest = lv;
  }
  return highest;
}

export function isCatchUpHero(save: SaveData, hero: MasterDef['id']): boolean {
  return heroLevel(save, hero) < maxHeroLevel(save);
}

export function isStyleBUnlocked(save: SaveData, hero: MasterDef['id']): boolean {
  return heroLevel(save, hero) >= 3;
}

export function isRoyalSwapUnlocked(save: SaveData, hero: MasterDef['id']): boolean {
  return heroLevel(save, hero) >= 6;
}

/** How far into the current level, 0..1 (1 at the top level) */
export function heroLevelProgress(save: SaveData, hero: MasterDef['id']): number {
  const lv = heroLevel(save, hero);
  if (lv >= HERO_MAX_LEVEL) return 1;
  const from = HERO_LEVEL_XP[lv - 1];
  const to = HERO_LEVEL_XP[lv];
  return (heroXp(save, hero) - from) / (to - from);
}

/** Adds compact mastery bonuses without stat inflation (max +4 HP, +1 ATK, +4 Ward, Royal Swap). */
export function addHeroLevelBonus(out: MasterEquipBonus, level: number) {
  if (level >= 2) out.bonusHp += 1;
  if (level >= 4) out.bonusHp += 1;
  if (level >= 5) out.masterWard += 2;
  if (level >= 6) out.royalSwapUnlocked = true;
  if (level >= 7) out.bonusHp += 1;
  if (level >= 8) out.bonusAtk += 1;
  if (level >= 9) out.bonusHp += 1;
  // Lv.10: ward, not skill power — +1 skill power was worth 5 points to Nox and 32 to Chloe (balance stage 4)
  if (level >= 10) out.masterWard += 2;
}

/** Wins teach more than losses; harder fights teach more. Newly joined heroes below maxHeroLevel get 2.5x catch-up XP. */
export function grantHeroXp(save: SaveData, hero: MasterDef['id'], won: boolean, big: boolean): string {
  const before = heroLevel(save, hero);
  if (before >= HERO_MAX_LEVEL) return '';
  const catchUp = before < maxHeroLevel(save);
  const baseGain = won ? (big ? 20 : 10) : 3;
  const gain = catchUp ? Math.round(baseGain * CATCH_UP_XP_MULTIPLIER) : baseGain;
  const catchUpTag = catchUp ? ' (따라잡기 2.5배)' : '';
  save.heroXp = { ...(save.heroXp ?? {}), [hero]: heroXp(save, hero) + gain };
  const after = heroLevel(save, hero);
  const perks = HERO_PERKS.filter(p => p.level > before && p.level <= after).map(p => p.text);
  if (after > before) return `주인공 레벨 ${after}!${perks.length ? ` ${perks.join(', ')}` : ''}${catchUpTag}`;
  return `주인공 경험치 +${gain}${catchUpTag}`;
}
