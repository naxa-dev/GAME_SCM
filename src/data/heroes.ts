import type { MasterDef, SaveData } from '../types';

type HeroId = MasterDef['id'];

/**
 * Only neutral protagonist Roan is unlocked from launch; the 5 elemental masters join
 * one by one upon purifying their respective regional guardian bosses (*_15).
 */
export const RELEASED_HEROES: HeroId[] = ['roan'];
export const ALL_HEROES: HeroId[] = ['roan', 'kain', 'erin', 'chloe', 'sera', 'nox'];

export const HERO_UNLOCK_STAGE: Partial<Record<HeroId, string>> = {
  erin: 'forest_15', // 대지: 고대 수림 보스
  chloe: 'water_15', // 냉기: 만년설 요새 보스
  kain: 'fire_15',   // 화염: 용암 화구 보스
  sera: 'light_15',  // 성광: 백은 대성당 보스
  nox: 'dark_15',    // 어둠: 망자의 계곡 보스
};

export const HERO_UNLOCK_SHORT: Partial<Record<HeroId, string>> = {
  kain: '용암 화구 보스',
  erin: '고대 수림 보스',
  chloe: '만년설 요새 보스',
  sera: '백은 대성당 보스',
  nox: '망자의 계곡 보스',
};

export const HERO_UNLOCK_NOTE: Partial<Record<HeroId, string>> = {
  kain: '용암 화구 보스(염제 바하무트)를 이기면 카인이 합류해요',
  erin: '고대 수림 보스(오염된 고대 세계수)를 이기면 에린이 합류해요',
  chloe: '만년설 요새 보스(격류의 심연룡 레비아탄)를 이기면 클로에가 합류해요',
  sera: '백은 대성당 보스(대천사 미카엘)를 이기면 세라가 합류해요',
  nox: '망자의 계곡 보스(마왕 루시퍼)를 이기면 녹스가 합류해요',
};

export function isHeroOpen(
  save: { heroesUnlocked?: SaveData['heroesUnlocked']; clearedStages?: SaveData['clearedStages'] },
  id: HeroId
): boolean {
  if (RELEASED_HEROES.includes(id)) return true;
  if (save.heroesUnlocked?.includes(id)) return true;
  const reqStage = HERO_UNLOCK_STAGE[id];
  if (reqStage && save.clearedStages?.includes(reqStage)) return true;
  return false;
}

export function openHeroes(
  save: { heroesUnlocked?: SaveData['heroesUnlocked']; clearedStages?: SaveData['clearedStages'] }
): HeroId[] {
  return ALL_HEROES.filter(id => isHeroOpen(save, id));
}

/** Fallback text for a locked hero's face */
export const HERO_SOON = '곧 만나요';
