import type { MasterDef, SaveData } from '../types';

type HeroId = MasterDef['id'];

/**
 * All three heroes are open from launch: the game ships whole and is not run with later updates.
 * The lock below stays in place so a hero could still be held back by taking it out of this list.
 */
export const RELEASED_HEROES: HeroId[] = ['kain', 'sera', 'nox'];
export const ALL_HEROES: HeroId[] = ['kain', 'sera', 'nox'];

export function isHeroOpen(save: Pick<SaveData, 'heroesUnlocked'>, id: HeroId): boolean {
  if (!save.heroesUnlocked) return true;
  return RELEASED_HEROES.includes(id) || save.heroesUnlocked.includes(id);
}

export function openHeroes(save: Pick<SaveData, 'heroesUnlocked'>): HeroId[] {
  return ALL_HEROES.filter(id => isHeroOpen(save, id));
}

/** What a locked hero's face says */
export const HERO_SOON = '곧 만나요';
