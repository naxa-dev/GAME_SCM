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

/** What a locked hero will play like, shown when the player taps the face */
export const HERO_PREVIEW: Record<HeroId, string> = {
  kain: '앞에 서서 직접 베는 주인공',
  sera: '생물을 지키고 회복하며 오래 버티는 주인공',
  nox: '영혼을 불러 바치고 큰 생물을 빨리 꺼내는 주인공',
};

/** Which update a locked hero arrives in, counted from the heroes still locked */
export function heroArrival(id: HeroId): string {
  const waiting = ALL_HEROES.filter(h => !RELEASED_HEROES.includes(h));
  const n = waiting.indexOf(id);
  return n <= 0 ? '다음 업데이트' : '그다음 업데이트';
}
