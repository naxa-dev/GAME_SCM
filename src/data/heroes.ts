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
export const HERO_SOON = '봉인됨';

/**
 * Sera and Nox are sealed inside a land's guardian. Purifying that guardian (its first clear) frees them.
 * The seal shows how far the player has walked through that land.
 */
export const HERO_SEALS: Partial<Record<HeroId, { region: string; stageId: string; land: string }>> = {
  sera: { region: 'reg_light', stageId: 'light_15', land: '백은 대성당' },
  nox: { region: 'reg_dark', stageId: 'dark_15', land: '망자의 계곡' },
};

/** Gates cleared in the sealing land, out of 15 */
export function sealProgress(save: Pick<SaveData, 'clearedStages'>, id: HeroId): number {
  const seal = HERO_SEALS[id];
  if (!seal) return 0;
  const prefix = seal.stageId.split('_')[0] + '_';
  return save.clearedStages.filter(st => st.startsWith(prefix)).length;
}

/** What a locked hero will play like, shown when the player taps the face */
export const HERO_PREVIEW: Record<HeroId, string> = {
  kain: '앞에 서서 직접 베는 주인공',
  sera: '생물을 지키고 회복하며 오래 버티는 주인공',
  nox: '영혼을 불러 바치고 큰 생물을 빨리 꺼내는 주인공',
};
