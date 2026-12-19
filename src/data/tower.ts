/**
 * Trial Tower: a climb with no top. Each floor is a rival from one of the five lands, a little stronger
 * than the floor below; every fifth floor is that land's guardian. The best floor reached is kept for good,
 * so there is always one more floor to aim for after the story ends.
 */
import { COLLECTIBLE_CARDS } from './cards';
import { raiseDeck, type GateTwist } from './gates';
import { withGrade } from './grades';
import { getWorldStage, isOnboardingFullyUnlocked, type WorldStageDef } from './worldMap';
import type { SaveData } from '../types';

const LANDS = ['forest', 'fire', 'water', 'light', 'dark'] as const;
/** Rivals met on ordinary floors, by gate number in their land */
const RIVAL_GATES = [6, 8, 10, 12];

const FLOOR_RULES: { name: string; twist?: GateTwist }[] = [
  { name: '보통 층' },
  { name: '넘치는 소울 층', twist: { kind: 'rich', text: '둘 다 차례마다 소울을 하나 더 받아요' } },
  { name: '파수꾼 층', twist: { kind: 'guard', cardId: 'n_captain', text: '상대의 생물 하나가 먼저 나와 있어요' } },
  { name: '두둑한 손 층', twist: { kind: 'hand', text: '둘 다 카드를 한 장 더 들고 싸워요' } },
  { name: '번개 승부 층', twist: { kind: 'quick', text: '짧은 승부! 둘 다 체력이 낮아요' } },
];

export interface TowerFloor {
  floor: number;
  stage: WorldStageDef;
  isGuardian: boolean;
  ruleName: string;
  twist?: GateTwist;
}

export function isTowerOpen(save: SaveData): boolean {
  return isOnboardingFullyUnlocked(save);
}

export function towerBest(save: SaveData): number {
  return save.tower?.best ?? 0;
}

/** The floor waiting to be climbed */
export function nextTowerFloor(save: SaveData): number {
  return towerBest(save) + 1;
}

export function towerFloor(floor: number): TowerFloor {
  const f = Math.max(1, Math.floor(floor));
  const land = LANDS[(f - 1) % LANDS.length];
  const isGuardian = f % 5 === 0;
  const gate = isGuardian ? 15 : RIVAL_GATES[Math.floor((f - 1) / LANDS.length) % RIVAL_GATES.length];
  const base = getWorldStage(`${land}_${gate}`)!;
  const rule = isGuardian ? FLOOR_RULES[0] : FLOOR_RULES[(f * 3) % FLOOR_RULES.length];
  // Starts near the middle of a land and keeps climbing: health, card grades, then a sharper rival
  const stage: WorldStageDef = {
    ...base,
    id: `tower_${f}`,
    title: `시련의 탑 · ${f}층`,
    hp: f <= 4 ? 18 + 2 * f + (isGuardian ? 4 : 0) : Math.min(64, 26 + f + (isGuardian ? 4 : 0)),
    deck: raiseDeck(base.deck, f <= 4 ? 0.1 * (f - 1) : Math.min(3.4, 0.45 + f * 0.075)),
    difficulty: f <= 4 ? 'normal' : 'hard',
    manaBonus: f >= 25 ? 1 : 0,
    twist: rule.twist,
    nodeKind: isGuardian ? 'boss' : 'elite',
  };
  return { floor: f, stage, isGuardian, ruleName: rule.name, twist: rule.twist };
}

export function towerReward(floor: number): { gems: number; gold: number; cardId?: string; title?: string } {
  const tf = towerFloor(floor);
  const pool = COLLECTIBLE_CARDS.filter(c => c.el === tf.stage.el && c.type === 'creature' && c.rarity !== 'UR');
  return {
    gems: 20 + 2 * floor,
    gold: 100 + 5 * floor,
    cardId: tf.isGuardian && pool.length ? withGrade(pool[floor % pool.length].id, floor >= 20 ? 4 : 3) : undefined,
    title: floor === 10 ? '탑을 오르는 자' : floor === 25 ? '구름 위의 결투가' : floor === 50 ? '하늘 끝 정복자' : undefined,
  };
}

/** Records a cleared floor. Rewards come only the first time a floor is passed. */
export function clearTowerFloor(save: SaveData, floor: number): ReturnType<typeof towerReward> | null {
  if (floor <= towerBest(save)) return null;
  save.tower = { best: floor };
  const r = towerReward(floor);
  save.gems = (save.gems ?? 0) + r.gems;
  save.gold += r.gold;
  if (r.title) {
    save.titles = Array.from(new Set([...(save.titles ?? []), r.title]));
    if (!save.title) save.title = r.title;
  }
  return r;
}
