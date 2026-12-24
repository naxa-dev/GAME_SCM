import { COLLECTIBLE_CARDS, getCard } from './cards';
import { raiseDeck } from './gates';
import { gradeOf, withGrade, type Grade } from './grades';
import { STAGES } from './stages';
import { getWorldStage, WORLD_REGIONS } from './worldMap';
import type { ElementType, SaveData, StageDef } from '../types';

/**
 * Free duel: how each level plays and pays. One table the screen, the battle and the payout all read.
 * Balance stage 3: the rival's cards follow the player's own deck (`gradeShift` from its average grade), so a level
 * feels the same early and late (they were fixed at 일반 and turned trivial). Hard no longer adds a soul.
 */
export const SKIRMISH_LEVELS = {
  easy: { name: '쉬움', hp: 24, manaBonus: 0, gold: 35, gradeShift: -1.2 },
  normal: { name: '보통', hp: 28, manaBonus: 0, gold: 55, gradeShift: -0.6 },
  hard: { name: '어려움', hp: 30, manaBonus: 0, gold: 80, gradeShift: -0.1 },
} as const;

/** The rival's deck for a level, raised to the player's deck average grade plus the level's shift */
export function skirmishDeck(rivalDeck: string[], playerDeck: string[], level: keyof typeof SKIRMISH_LEVELS): string[] {
  const avg = playerDeck.length ? playerDeck.reduce((s, id) => s + gradeOf(id), 0) / playerDeck.length : 1;
  return raiseDeck(rivalDeck, Math.max(0, avg - 1 + SKIRMISH_LEVELS[level].gradeShift));
}

export type SkirmishLevel = keyof typeof SKIRMISH_LEVELS;

/** The final boss joins the free duel only once the story has beaten it */
export const SKIRMISH_FINALE_STAGE = 'star_5';

// ------------------------------------------------------------------------------------------------
// Balance stage 5 (user decisions): rivals open with their land's seal, a random-deck mode, a daily reward cap
// ------------------------------------------------------------------------------------------------

const LAND_BOSS: Partial<Record<ElementType, string>> = {
  forest: 'forest_15',
  fire: 'fire_15',
  water: 'water_15',
  light: 'light_15',
  dark: 'dark_15',
};
const LAND_NAME: Partial<Record<ElementType, string>> = {
  forest: '고대 수림',
  fire: '용암 화구',
  water: '만년설 요새',
  light: '백은 대성당',
  dark: '망자의 계곡',
};

/** A free-duel rival opens when its land's guardian has fallen (neutral rivals from the start; the stag after the story) */
export function skirmishRivalLock(save: Pick<SaveData, 'clearedStages'>, st: StageDef): string | null {
  if (st.guardian) return save.clearedStages.includes(SKIRMISH_FINALE_STAGE) ? null : '이야기의 마지막 관문을 깨면 열려요';
  const boss = LAND_BOSS[st.el];
  if (!boss || save.clearedStages.includes(boss)) return null;
  return `${LAND_NAME[st.el]} 수호자를 이기면 열려요`;
}

/** The same lock in two or three words, for the label under a locked face ("용암 화구 보스", "엔딩 후") */
export function skirmishRivalLockShort(save: Pick<SaveData, 'clearedStages'>, st: StageDef): string | null {
  if (!skirmishRivalLock(save, st)) return null;
  if (st.guardian) return '엔딩 후';
  return `${LAND_NAME[st.el]} 보스`;
}

/** Free-duel wins that still pay each day; after that the duel goes on without gold */
export const SKIRMISH_DAILY_REWARDS = 10;

export function skirmishRewardsLeft(save: Pick<SaveData, 'skirmishRewards'>, today: string): number {
  const r = save.skirmishRewards;
  return r && r.day === today ? Math.max(0, SKIRMISH_DAILY_REWARDS - r.count) : SKIRMISH_DAILY_REWARDS;
}

export function countSkirmishReward(save: SaveData, today: string) {
  const r = save.skirmishRewards;
  save.skirmishRewards = { day: today, count: (r && r.day === today ? r.count : 0) + 1 };
}

/** Cards a random duel deck may use: found cards of the unsealed lands' elements and neutral cards; no ★★★★ */
export function randomDuelPool(save: Pick<SaveData, 'clearedStages' | 'discoveredCards'>, el?: ElementType): string[] {
  const found = new Set(save.discoveredCards ?? []);
  const open = new Set<ElementType>(['neutral']);
  for (const [e, boss] of Object.entries(LAND_BOSS)) if (save.clearedStages.includes(boss!)) open.add(e as ElementType);
  if (el) open.add(el);
  return COLLECTIBLE_CARDS.filter(c => open.has(c.el) && c.rarity !== 'UR' && c.id !== 'd_stag' && (found.has(c.id) || c.rarity === 'N')).map(c => c.id);
}

/**
 * A 24-card random deck by the deck rules (Lv.1 creatures 10, Lv.2 creatures 5, the rest spells, traps and at most one
 * land; up to 3 of a card), all at one grade. The same builder makes both sides, so a random duel is even.
 */
export function buildRandomDuelDeck(pool: string[], grade: Grade, rng: () => number = Math.random, lead?: ElementType): string[] {
  const pick = (ids: string[], n: number, out: string[]) => {
    const bag = ids.slice();
    let guard = 0;
    while (n > 0 && bag.length && guard++ < 500) {
      // Lean to the lead element when there is one, so the deck has a face
      const leadIds = lead ? bag.filter(id => getCard(id).el === lead) : [];
      const from = leadIds.length && rng() < 0.6 ? leadIds : bag;
      const id = from[Math.floor(rng() * from.length)];
      if (out.filter(x => x === id).length >= 3) {
        bag.splice(bag.indexOf(id), 1);
        continue;
      }
      out.push(id);
      n--;
    }
  };
  const out: string[] = [];
  const lv1 = pool.filter(id => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1);
  const lv2 = pool.filter(id => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 2);
  const lands = pool.filter(id => getCard(id).type === 'land');
  const other = pool.filter(id => getCard(id).type === 'spell' || getCard(id).type === 'trap');
  pick(lv1, 10, out);
  pick(lv2, 5, out);
  if (lands.length && rng() < 0.7) pick(lands, 1, out);
  pick(other, 24 - out.length, out);
  pick(lv1, 24 - out.length, out);
  return out.slice(0, 24).map(id => withGrade(id, grade));
}

/**
 * The free duel's rivals: the border village's captain first (neutral, open from the start), then the story rivals,
 * each opening with its land's seal (balance stage 5 user decision; the list had no rival open before the first guardian)
 */
export const SKIRMISH_RIVALS: StageDef[] = (() => {
  const b = getWorldStage('border_5')!;
  const border: StageDef = {
    id: 'skirmish_border',
    chapter: 0,
    name: b.name,
    sprite: b.sprite,
    title: '자유 대전 · 국경 마을',
    masterId: b.masterId,
    el: 'neutral',
    hp: 18, // its own number: the border gate was lowered for players without gear (12/24)
    difficulty: 'normal',
    manaBonus: 0,
    quote: b.quote,
    archetype: b.archetype,
    rewardGold: 0,
    firstClearGold: 0,
    deck: (b.fullDeck ?? b.deck).map(id => id.split('~')[0]),
  };
  return [border, ...STAGES];
})();

/**
 * The gate whose reward table a free-duel win's daily card uses: the rival's land (a neutral rival: 국경 마을), at
 * its 1st / middle / later gate by level (gates 1, 6, 11 of a fifteen-gate land; 1, 3, 5 of the five-gate border).
 * The payout and the odds line both read this, so the odds shown are the odds rolled.
 */
export function duelCardGate(el: ElementType, level: keyof typeof SKIRMISH_LEVELS) {
  const land = el === 'neutral' ? WORLD_REGIONS.find(x => x.id === 'reg_border') : WORLD_REGIONS.find(x => x.el === el && x.stages.length > 5);
  if (!land || !land.stages.length) return undefined;
  const last = land.stages.length - 1;
  const at = level === 'hard' ? Math.min(10, last) : level === 'normal' ? Math.min(5, Math.floor(last / 2)) : 0;
  return land.stages[at];
}
