import type { MasterDef, SaveData } from '../types';

type HeroId = MasterDef['id'];

/**
 * Heroes come out one at a time (see docs/HERO_ROLLOUT.md). Kain is out at launch; add 'sera', then 'nox'
 * here as each update ships. A save made before heroes were locked has no list and keeps all three.
 */
export const RELEASED_HEROES: HeroId[] = ['kain'];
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
