/**
 * Trial Tower: a climb with no top. Each floor is a rival from one of the five lands, a little stronger
 * than the floor below; every fifth floor is that land's guardian. The best floor reached is kept for good,
 * so there is always one more floor to aim for after the story ends.
 */
import { COLLECTIBLE_CARDS } from './cards';
import { raiseDeck, type GateTwist } from './gates';
import { withGrade } from './grades';
import { capStars, towerStarCap } from './starCurve';
import { getWorldStage, GUARDIAN_CARD, isOnboardingFullyUnlocked, type WorldStageDef } from './worldMap';
import type { SaveData } from '../types';

const LANDS = ['forest', 'fire', 'water', 'light', 'dark'] as const;
/** Rivals met on ordinary floors, by gate number in their land */
const RIVAL_GATES = [6, 8, 10, 12];

const FLOOR_RULES: { name: string; twist?: GateTwist }[] = [
  { name: '보통 층' },
  { name: '넘치는 소울 층', twist: { kind: 'rich', text: '둘 다 차례마다 소울을 하나 더 받아요' } },
  { name: '파수꾼 층', twist: { kind: 'guard', cardId: 'n_shifter', text: '상대의 성벽 가고일룡이 먼저 나와 있어요' } },
  { name: '두둑한 손 층', twist: { kind: 'hand', text: '둘 다 카드를 한 장 더 들고 싸워요' } },
  { name: '포격 진지 층', twist: { kind: 'giant', cardId: 'n_cannon', text: '상대의 마공학 공성포병이 먼저 나와 있어요. 대신 상대 체력이 낮아요' } },
  { name: '번개 승부 층', twist: { kind: 'quick', text: '짧은 승부! 둘 다 체력이 낮아요' } },
  { name: '기습 유격 층', twist: { kind: 'guard', cardId: 'n_raider', text: '상대의 흑랑 유격기병이 앞줄에 먼저 나와 있어요' } },
  { name: '사냥매 조력 층', twist: { kind: 'ally', cardId: 'n_scout', text: '잿빛 사냥매가 함께 정찰하며 싸워 줘요' } },
  { name: '매복 덫 층', twist: { kind: 'trap', cardId: 'n_trap_ambush', text: '상대가 강철 마름쇠 진 함정을 미리 놓았어요' } },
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

/**
 * Balance stage 3: the old tower turned hard at floor 5 and added souls at 25 and 50 with health up to 90, so no
 * player could pass floor 25. Now it follows the stage-2 baseline: a floor f is met with about the power of the
 * matching story point; the hard AI from floor 25; floor 50 is hard but possible for a well-grown player.
 */
function towerHp(f: number): number {
  return Math.round(22 + 0.5 * f);
}

function towerPower(f: number, guardian: boolean): number {
  const p = f < 25 ? 0.06 * f - 0.1 : 0.03 * f + 0.5;
  return Math.max(0, p + (guardian ? (f < 25 ? -0.2 : f >= 50 ? 0.4 : 0) : 0.2));
}

export function towerFloor(floor: number): TowerFloor {
  const f = Math.max(1, Math.floor(floor));
  const isGuardian = f % 5 === 0;
  // Guardian floors take each land's guardian in turn; other floors walk through the lands
  const land = isGuardian ? LANDS[(f / 5 - 1) % LANDS.length] : LANDS[(f - 1) % LANDS.length];
  const gate = isGuardian ? 15 : RIVAL_GATES[Math.floor((f - 1) / LANDS.length) % RIVAL_GATES.length];
  const base = getWorldStage(`${land}_${gate}`)!;
  // The first floors have no twist; after that the rule shifts with each round of five lands, so a land and its rule only meet again 25 floors later
  const rule = isGuardian || f <= 4 ? FLOOR_RULES[0] : FLOOR_RULES[(f * 2 + Math.floor((f - 1) / LANDS.length)) % FLOOR_RULES.length];
  // Starts near the middle of a land and keeps climbing: health, card grades, then a sharper rival
  const stage: WorldStageDef = {
    ...base,
    id: `tower_${f}`,
    title: `시련의 탑 · ${f}층`,
    hp: towerHp(f) + (isGuardian ? 2 : 0),
    deck: raiseDeck(capStars(base.fullDeck ?? base.deck, towerStarCap(f, isGuardian), isGuardian ? [GUARDIAN_CARD[land as keyof typeof GUARDIAN_CARD]] : []), towerPower(f, isGuardian)),
    difficulty: f < 25 ? 'normal' : 'hard',
    manaBonus: 0,
    twist: rule.twist,
    nodeKind: isGuardian ? 'boss' : 'elite',
  };
  return { floor: f, stage, isGuardian, ruleName: rule.name, twist: rule.twist };
}

export function towerReward(floor: number): { gems: number; gold: number; cardId?: string; title?: string } {
  const tf = towerFloor(floor);
  const pool = COLLECTIBLE_CARDS.filter(c => c.el === tf.stage.el && c.type === 'creature' && c.rarity !== 'UR');
  return {
    gems: Math.min(80, 20 + 2 * floor),
    gold: 100 + 5 * floor,
    // Balance stage 5: guardian floors give 고급 below floor 20, 희귀 to 39, 영웅 from 40 (was 희귀, then 영웅 from 20)
    cardId: tf.isGuardian && pool.length ? withGrade(pool[floor % pool.length].id, floor >= 40 ? 4 : floor >= 20 ? 3 : 2) : undefined,
    title: TOWER_TITLES[floor],
  };
}

/** Floors that give a title, and the title */
export const TOWER_TITLES: Record<number, string> = { 10: '탑을 오르는 자', 25: '구름 위의 결투가', 50: '하늘 끝 정복자' };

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
