import { COLLECTIBLE_CARDS, ELEMENTS, getCard, TRIBES } from './cards';
import { baseId, Grade, gradeOf, GRADES, withGrade } from './grades';
import { MAX_COPIES } from './stages';
import { josa } from '../ui/josa';
import { FACTIONS, factionOf } from '../art/factions';
import {
  canCollectionFormValidDeck,
  grantCardsToSave,
  isCardLocked,
  persistSave,
  recordMissionStat,
  withDeferredSave,
} from '../state/storage';
import type { ElementType, Rarity, SaveData, Tribe } from '../types';
import { getRemainingDailyAdCount } from '../state/platformServices';

export function getDeckLockedCount(save: SaveData, exactCardId: string): number {
  let maxUsed = 0;
  for (const d of save.decks) {
    let n = 0;
    for (const id of d.cards) if (id === exactCardId) n++;
    if (n > maxUsed) maxUsed = n;
  }
  return maxUsed;
}

/** Copies of exactCardId not locked in any saved deck (100% safe to consume without altering decks). */
export function getSpareCount(save: SaveData, exactCardId: string): number {
  const owned = save.collection[exactCardId] ?? 0;
  return Math.max(0, owned - getDeckLockedCount(save, exactCardId));
}

const MIN_DECK_SOFTLOCK_MSG = '이 카드를 쓰면 덱을 만들 수 없어요';

function cloneCollectionWithDelta(
  collection: Record<string, number>,
  delta: Record<string, number>
): Record<string, number> {
  const next: Record<string, number> = { ...collection };
  for (const [id, d] of Object.entries(delta)) {
    const val = (next[id] ?? 0) + d;
    if (val <= 0) delete next[id];
    else next[id] = val;
  }
  return next;
}

function preservesPlayableDeck(save: SaveData, delta: Record<string, number>): boolean {
  if (!canCollectionFormValidDeck(save.collection)) return true;
  const simCollection = cloneCollectionWithDelta(save.collection, delta);
  return canCollectionFormValidDeck(simCollection);
}

export interface CollectionMilestone {
  /** Saved in claimedMilestones: never renamed, even where the number no longer matches the goal */
  id: string;
  kind: 'species' | 'rarePlus' | 'heroicPlus';
  target: number;
  rewardGold: number;
  bonusCardId?: string;
}

/** Codex milestones (balance stage 5: each card one grade lower) */
export const COLLECTION_MILESTONES: CollectionMilestone[] = [
  { id: 'ms_15', kind: 'species', target: 15, rewardGold: 150, bonusCardId: 'f_mage' },
  { id: 'ms_30', kind: 'species', target: 42, rewardGold: 300, bonusCardId: 'n_captain~2' },
  { id: 'ms_45', kind: 'species', target: 70, rewardGold: 450, bonusCardId: 'l_valkyrie~2' },
  { id: 'ms_60', kind: 'species', target: 95, rewardGold: 650, bonusCardId: 'f_dragon~3' },
  { id: 'ms_120', kind: 'species', target: 120, rewardGold: 1200, bonusCardId: 'l_sol~4' },
  { id: 'ms_rare8', kind: 'rarePlus', target: 12, rewardGold: 200, bonusCardId: 'l_valkyrie~3' },
  { id: 'ms_heroic3', kind: 'heroicPlus', target: 5, rewardGold: 320, bonusCardId: 'd_reaper~3' },
];

/** Computes Codex discovery & grade milestones, preserving 0-copy discovered species. */
export function getCollectionProgress(
  saveOrCollection: SaveData | Record<string, number>,
  discoveredCards?: string[]
): {
  uniqueSpecies: number;
  totalSpecies: number;
  rarePlusCount: number;
  heroicPlusCount: number;
} {
  const hasSaveShape =
    'collection' in saveOrCollection &&
    typeof (saveOrCollection as SaveData).collection === 'object' &&
    (saveOrCollection as SaveData).collection !== null;
  const collection = hasSaveShape
    ? (saveOrCollection as SaveData).collection
    : (saveOrCollection as Record<string, number>);
  const discList = discoveredCards ?? (hasSaveShape ? (saveOrCollection as SaveData).discoveredCards : undefined);

  const collectibleSet = new Set(COLLECTIBLE_CARDS.map(c => c.id));
  const species = new Set<string>();
  let rarePlusCount = 0;
  let heroicPlusCount = 0;

  if (Array.isArray(discList)) {
    for (const id of discList) {
      const b = baseId(id);
      if (collectibleSet.has(b)) species.add(b);
    }
  }

  for (const [id, count] of Object.entries(collection)) {
    if (count <= 0) continue;
    const b = baseId(id);
    if (collectibleSet.has(b)) species.add(b);
    const g = gradeOf(id);
    if (g >= 3) rarePlusCount += count;
    if (g >= 4) heroicPlusCount += count;
  }

  return {
    uniqueSpecies: species.size,
    totalSpecies: COLLECTIBLE_CARDS.length,
    rarePlusCount,
    heroicPlusCount,
  };
}

/** The goal as the codex shows it, in the reward list and in an unfound card's clue alike */
export function milestoneGoalLabel(ms: CollectionMilestone): string {
  // Species count kinds; the grade goals count copies, so selling one can take the bar back down
  return ms.kind === 'species' ? `카드 ${ms.target}종` : `${ms.kind === 'rarePlus' ? '희귀' : '영웅'} 이상 카드 ${ms.target}장`;
}

export function getMilestoneProgressValue(
  ms: CollectionMilestone,
  prog: ReturnType<typeof getCollectionProgress>
): number {
  if (ms.kind === 'species') return prog.uniqueSpecies;
  if (ms.kind === 'rarePlus') return prog.rarePlusCount;
  return prog.heroicPlusCount;
}

export function hasClaimableMilestone(save: SaveData): boolean {
  const claimed = new Set(save.claimedMilestones ?? []);
  const prog = getCollectionProgress(save);
  return COLLECTION_MILESTONES.some(ms => !claimed.has(ms.id) && getMilestoneProgressValue(ms, prog) >= ms.target);
}

export function claimCollectionMilestone(
  save: SaveData,
  milestoneId: string
): { ok: boolean; rewardGold: number; bonusCardId?: string; reason?: string } {
  const ms = COLLECTION_MILESTONES.find(m => m.id === milestoneId);
  if (!ms) return { ok: false, rewardGold: 0, reason: '존재하지 않는 보상이에요' };
  const claimed = save.claimedMilestones ?? [];
  if (claimed.includes(ms.id)) return { ok: false, rewardGold: 0, reason: '이미 수령한 보상이에요' };

  const prog = getCollectionProgress(save);
  if (getMilestoneProgressValue(ms, prog) < ms.target) {
    return { ok: false, rewardGold: 0, reason: '아직 달성 조건에 도달하지 못했어요' };
  }

  save.claimedMilestones = [...claimed, ms.id];
  save.gold += ms.rewardGold;
  // Mark, gold and card are written in one save
  if (ms.bonusCardId) grantCardsToSave(save, [ms.bonusCardId]);
  else persistSave(save);
  return { ok: true, rewardGold: ms.rewardGold, bonusCardId: ms.bonusCardId };
}

export interface CardSourceGuide {
  packNames: string[];
  endingExclusive?: boolean;
  guideText: string;
}

export function getCardSourceGuide(cardId: string): CardSourceGuide {
  const bId = baseId(cardId);
  if (bId === 'd_stag') {
    const stagGuide =
      '보통 모드 최종관문(영혼의 성좌) 완주 시 획득, 검은 촛불(어려움) 진 엔딩 완주 시 전설 등급 획득 — 소환·조합에서는 나오지 않아요';
    return {
      packNames: [stagGuide],
      endingExclusive: true,
      guideText: stagGuide,
    };
  }
  const c = getCard(bId);
  const elName = ELEMENTS[c.el].name;
  const guideText =
    c.rarity === 'UR'
      ? `보석 소환(상시·${elName})이나 5장 조합에서 얻을 수 있어요`
      : c.el === 'neutral'
        ? '보석 소환, 5장 조합, 모든 지역 전투 전리품에서 얻을 수 있어요'
        : `보석 소환, 5장 조합, ${elName} 지역 전투 전리품에서 얻을 수 있어요`;
  return {
    packNames: ['보석 소환', '5장 조합'],
    endingExclusive: false,
    guideText,
  };
}

// =========================================================================
// UNIFIED 5-CARD SYNTHESIS (same card 97/3% · one grade 70/28/2% · mixed 80/20% · each craft can fail)
// Balance stage 5 (user decision): five cards instead of three, so the third copies the 3-per-deck rule brings get used
// and high grades come slower; a failure gives three of the five back instead of one.
// =========================================================================

/** Cards one craft takes */
export const CRAFT_SIZE = 5;
/** Cards a failed craft gives back */
export const CRAFT_FAIL_RETURN = 3;

export const CRAFT_RARITY_BASE_COST: Record<Rarity, number> = {
  N: 100,
  R: 150,
  SR: 300,
  UR: 600,
};

export const RANDOM_CRAFT_GOLD_COST: Record<Grade, number> = {
  1: 150,
  2: 400,
  3: 1200,
  4: 2400,
  5: 3000,
};

/** A craft can fail: the higher the lowest grade put in, the likelier (일반 3% … 전설 15%).
 *  On a failure no card comes out and three of the five inputs come back; the gold is spent. */
export function craftFailPct(minGrade: Grade): number {
  return minGrade * 3;
}

export function getUnlockedSpareCount(save: SaveData, exactCardId: string): number {
  if (isCardLocked(save, exactCardId)) return 0;
  return getSpareCount(save, exactCardId);
}

export interface RandomCraftPreview {
  validCount: boolean;
  canExecute: boolean;
  reason?: string;
  minGrade: Grade;
  allSameGrade: boolean;
  allLegend: boolean;
  allSameBase: boolean;
  fixedBaseId?: string;
  allSameElement: boolean;
  fixedElement?: ElementType;
  allSameFaction?: boolean;
  fixedFaction?: 'undead' | 'fallen';
  allSameTribe?: boolean;
  fixedTribe?: Tribe;
  goldCost: number;
  odds: { grade: Grade; pct: number }[];
  /** What this set of five fixes about the outcome (one element, faction or tribe), in a line each */
  bonuses: string[];
  /** The first-craft gift's sure craft: five gift cards, no fail, one grade up, no gold (user decision 16) */
  giftSure?: boolean;
}

// =========================================================================
// FIRST-CRAFT GIFT (user decision 16, 2026-12-24)
// When crafting first opens, the record gets five 떠돌이 용병 (일반, ★) once. Crafting those five is a sure
// one-grade-up with no gold, shown as 100% and rolled as 100%. Every other craft keeps its odds and price.
// =========================================================================
export const CRAFT_GIFT_CARD = 'n_merc';

/** Hands over the five gift cards once per record. A record that has already crafted gets no gift. */
export function grantFirstCraftGift(save: SaveData): boolean {
  if (save.firstCraftGift) return false;
  if ((save.missions?.stats.crafts ?? 0) > 0) {
    save.firstCraftGift = 'used';
    persistSave(save);
    return false;
  }
  save.firstCraftGift = 'given';
  grantCardsToSave(save, Array.from({ length: CRAFT_SIZE }, () => CRAFT_GIFT_CARD));
  persistSave(save);
  return true;
}

/** The five on the altar are the gift's five and the sure craft is still to come */
export function isFirstCraftGiftSet(save: SaveData, slotCardIds: string[]): boolean {
  return save.firstCraftGift === 'given' && slotCardIds.length === CRAFT_SIZE && slotCardIds.every(id => id === CRAFT_GIFT_CARD);
}

function buildCraftGradeOdds(params: {
  minGrade: Grade;
  allSameGrade: boolean;
  allLegend: boolean;
  allSameBase: boolean;
}): { grade: Grade; pct: number }[] {
  const { minGrade, allSameGrade, allLegend, allSameBase } = params;
  const odds: { grade: Grade; pct: number }[] = [];
  if (allLegend) {
    odds.push({ grade: 5, pct: 100 });
  } else if (allSameBase) {
    const up = Math.min(5, minGrade + 1) as Grade;
    const up2 = Math.min(5, minGrade + 2) as Grade;
    if (up2 > up) odds.push({ grade: up, pct: 97 }, { grade: up2, pct: 3 });
    else odds.push({ grade: up, pct: 100 });
  } else if (allSameGrade) {
    if (minGrade <= 3) {
      odds.push(
        { grade: minGrade, pct: 70 },
        { grade: (minGrade + 1) as Grade, pct: 28 },
        { grade: (minGrade + 2) as Grade, pct: 2 }
      );
    } else {
      odds.push({ grade: 4, pct: 70 }, { grade: 5, pct: 30 });
    }
  } else {
    const up = Math.min(5, minGrade + 1) as Grade;
    if (up === minGrade) odds.push({ grade: minGrade, pct: 100 });
    else odds.push({ grade: minGrade, pct: 80 }, { grade: up, pct: 20 });
  }
  return odds;
}


/** The cards a mixed craft may turn into, the same for the preview and the craft itself.
 *  `tribeHeld` says whether a shared tribe really narrows the pool, so the screen only promises what happens. */
export function craftOutcomePool(
  prev: { fixedFaction?: string; fixedElement?: ElementType; fixedTribe?: Tribe },
  slotCardIds: string[]
): { pool: typeof COLLECTIBLE_CARDS; tribeHeld: boolean } {
  let tribeHeld = false;
  const craftableCards = COLLECTIBLE_CARDS.filter(c => c.id !== 'd_stag');
  const inputBases = new Set(slotCardIds.map(baseId));
  const hasLowRarity = (arr: typeof craftableCards) => arr.some(c => c.rarity === 'N' || c.rarity === 'R');
  const excludeInputs = (arr: typeof craftableCards) => {
    const d = arr.filter(c => !inputBases.has(c.id));
    return d.length > 0 ? d : arr;
  };

  let pool = craftableCards.slice();
  if (prev.fixedFaction) {
    const facMatches = pool.filter(c => factionOf(c) === prev.fixedFaction);
    if (facMatches.length > 0) pool = facMatches;
  } else if (prev.fixedElement) {
    const elMatches = pool.filter(c => c.el === prev.fixedElement);
    if (elMatches.length > 0) pool = elMatches;
  }

  if (prev.fixedTribe) {
    const scopedTribeDiff = pool.filter(
      c => c.type === 'creature' && c.tribe === prev.fixedTribe && !inputBases.has(c.id)
    );
    // A promised element or faction always holds: the tribe only narrows inside it,
    // and reaches across the whole box only when nothing else was promised
    const locked = Boolean(prev.fixedFaction || prev.fixedElement);
    if (scopedTribeDiff.length >= 3 && hasLowRarity(scopedTribeDiff)) {
      pool = scopedTribeDiff;
      tribeHeld = true;
    } else if (locked) {
      pool = excludeInputs(pool);
    } else {
      const globalTribeDiff = craftableCards.filter(
        c => c.type === 'creature' && c.tribe === prev.fixedTribe && !inputBases.has(c.id)
      );
      if (globalTribeDiff.length >= 3 && hasLowRarity(globalTribeDiff)) {
        pool = globalTribeDiff;
        tribeHeld = true;
      } else {
        pool = excludeInputs(pool);
      }
    }
  } else {
    pool = excludeInputs(pool);
  }
  return { pool, tribeHeld };
}

export function previewRandomCraft3(save: SaveData, selectedCardIds: string[]): RandomCraftPreview {
  const slotCardIds = Array.isArray(selectedCardIds) ? selectedCardIds.slice(0, CRAFT_SIZE) : [];

  // Pad missing slots with grade-1 so odds & baseline cost are ALWAYS visible
  const selectedCards = slotCardIds.map(id => getCard(id));
  const paddedGrades: Grade[] = slotCardIds.map(gradeOf);
  while (paddedGrades.length < CRAFT_SIZE) paddedGrades.push(1);
  const same = <T,>(xs: T[]) => xs.every(x => x === xs[0]);

  const minGrade = Math.min(...paddedGrades) as Grade;
  const allSameGrade = same(paddedGrades);
  const fullCount = slotCardIds.length === CRAFT_SIZE;
  const allLegend = fullCount && allSameGrade && minGrade === 5;
  const bases = slotCardIds.map(baseId);
  const allSameBase = fullCount && !allLegend && same(bases);
  const els = selectedCards.map(c => c.el);
  const allSameElement = fullCount && same(els);
  const facs = selectedCards.map(c => factionOf(c));
  const firstFac = facs[0];
  const allSameFaction = fullCount && !allSameBase && !allLegend && (firstFac === 'undead' || firstFac === 'fallen') && same(facs);
  const fixedFaction = allSameFaction ? (firstFac as 'undead' | 'fallen') : undefined;
  const tribes = selectedCards.map(c => (c.type === 'creature' ? c.tribe : undefined));
  const firstTribe = tribes[0];
  const allSameTribe = fullCount && !allSameBase && !allLegend && Boolean(firstTribe) && same(tribes);
  const fixedTribe = allSameTribe ? firstTribe : undefined;

  const maxRarityCost =
    selectedCards.length > 0
      ? Math.max(...selectedCards.map(c => CRAFT_RARITY_BASE_COST[c.rarity]))
      : CRAFT_RARITY_BASE_COST.N;
  const goldCost = Math.max(maxRarityCost, RANDOM_CRAFT_GOLD_COST[minGrade]);

  const odds = buildCraftGradeOdds({
    minGrade,
    allSameGrade,
    allLegend,
    allSameBase,
  });

  const bonuses: string[] = [];
  if (allLegend) bonuses.push(`전설 ${CRAFT_SIZE}장이라 성공하면 다른 전설 카드로 바뀌어요`);
  if (allSameBase) bonuses.push(`같은 카드 ${CRAFT_SIZE}장이라 성공하면 ${getCard(bases[0]).name} 등급이 올라요`);
  else if (fixedFaction) bonuses.push(`모두 ${FACTIONS[fixedFaction].name} 진영이라 ${FACTIONS[fixedFaction].name} 진영 카드만 나와요`);
  else if (allSameElement) bonuses.push(`모두 ${els[0] === 'neutral' ? '무속성이라' : `${ELEMENTS[els[0]].name} 속성이라`} ${ELEMENTS[els[0]].name} 카드만 나와요`);
  if (fixedTribe && craftOutcomePool({ fixedFaction, fixedElement: allSameElement ? els[0] : undefined, fixedTribe }, slotCardIds).tribeHeld) {
    bonuses.push(`모두 ${josa(TRIBES[fixedTribe].name, '이라', '라')} ${TRIBES[fixedTribe].name} 생물만 나와요`);
  }

  if (!fullCount) {
    return {
      validCount: false,
      canExecute: false,
      reason: '재료 카드 다섯 장을 골라 주세요',
      minGrade,
      allSameGrade,
      allLegend: false,
      allSameBase: false,
      allSameElement: false,
      allSameFaction: false,
      allSameTribe: false,
      goldCost,
      odds,
      bonuses,
    };
  }

  // Verify spare availability for the selected cards
  const neededByExact: Record<string, number> = {};
  for (const id of slotCardIds) neededByExact[id] = (neededByExact[id] ?? 0) + 1;
  for (const [id, need] of Object.entries(neededByExact)) {
    const spare = getUnlockedSpareCount(save, id);
    if (spare < need) {
      return {
        validCount: true,
        canExecute: false,
        reason: `${getCard(id).name}: 쓸 수 있는 카드가 모자라요 (${spare}/${need})`,
        minGrade,
        allSameGrade,
        allLegend,
        allSameBase,
        fixedBaseId: allSameBase ? bases[0] : undefined,
        allSameElement,
        fixedElement: allSameElement ? els[0] : undefined,
        allSameFaction,
        fixedFaction,
        allSameTribe,
        fixedTribe,
        goldCost,
        odds,
        bonuses,
      };
    }
  }

  const consumeDelta: Record<string, number> = {};
  for (const id of slotCardIds) consumeDelta[id] = (consumeDelta[id] ?? 0) - 1;
  const safeDeck = allSameBase
    ? odds.every(o => {
        const outId = withGrade(bases[0], o.grade);
        return preservesPlayableDeck(save, { ...consumeDelta, [outId]: (consumeDelta[outId] ?? 0) + 1 });
      })
    : preservesPlayableDeck(save, consumeDelta);
  if (!safeDeck) {
    return {
      validCount: true,
      canExecute: false,
      reason: MIN_DECK_SOFTLOCK_MSG,
      minGrade,
      allSameGrade,
      allLegend,
      allSameBase,
      fixedBaseId: allSameBase ? bases[0] : undefined,
      allSameElement,
      fixedElement: allSameElement ? els[0] : undefined,
      allSameFaction,
      fixedFaction,
      allSameTribe,
      fixedTribe,
      goldCost,
      odds,
      bonuses,
    };
  }

  // The gift's sure craft: one grade up at 100%, no gold
  if (isFirstCraftGiftSet(save, slotCardIds)) {
    return {
      validCount: true,
      canExecute: true,
      minGrade,
      allSameGrade,
      allLegend,
      allSameBase,
      fixedBaseId: bases[0],
      allSameElement,
      fixedElement: allSameElement ? els[0] : undefined,
      allSameFaction,
      fixedFaction,
      allSameTribe,
      fixedTribe,
      goldCost: 0,
      odds: [{ grade: (minGrade + 1) as Grade, pct: 100 }],
      bonuses: ['첫 조합은 꼭 성공해요 (100%)'],
      giftSure: true,
    };
  }

  const canExecute = save.gold >= goldCost;
  return {
    validCount: true,
    canExecute,
    reason: canExecute ? undefined : `골드가 모자라요 (필요 ${goldCost}골드)`,
    minGrade,
    allSameGrade,
    allLegend,
    allSameBase,
    fixedBaseId: allSameBase ? bases[0] : undefined,
    allSameElement,
    fixedElement: allSameElement ? els[0] : undefined,
    allSameFaction,
    fixedFaction,
    allSameTribe,
    fixedTribe,
    goldCost,
    odds,
    bonuses,
  };
}

export function autoPickRandomCraft3(save: SaveData, elFilter: ElementType | 'all' = 'all'): string[] {
  const sparePool: { id: string; base: string; grade: Grade; el: ElementType; spare: number }[] = [];
  for (const c of COLLECTIBLE_CARDS) {
    if (elFilter !== 'all' && c.el !== elFilter) continue;
    if (c.rarity === 'SR' || c.rarity === 'UR') continue; // rare kinds are the player's call
    for (const g of GRADES) {
      if (g === 5) continue; // Never auto-pick Mythic g5 unless user selects manually
      const id = withGrade(c.id, g);
      const sp = getUnlockedSpareCount(save, id);
      if (sp > 0) sparePool.push({ id, base: c.id, grade: g, el: c.el, spare: sp });
    }
  }
  sparePool.sort((a, b) => a.grade - b.grade || b.spare - a.spare);

  const N = CRAFT_SIZE;
  const allSame = (bases: string[]) => bases.every(b => b === bases[0]);
  const isPickSafe = (picks: string[]) => {
    if (picks.length !== N) return false;
    const delta: Record<string, number> = {};
    for (const id of picks) delta[id] = (delta[id] ?? 0) - 1;
    const bases = picks.map(baseId);
    // Never spend the last copy of a kind unasked: a same-card set keeps the kind, a mix must leave one behind
    if (!allSame(bases)) {
      for (const b of new Set(bases)) {
        const owned = GRADES.reduce((n, g) => n + (save.collection[withGrade(b, g)] ?? 0), 0);
        if (owned - bases.filter(x => x === b).length < 1) return false;
      }
    }
    if (allSame(bases)) {
      const minG = Math.min(...picks.map(gradeOf)) as Grade;
      const outId = withGrade(bases[0], Math.min(5, minG + 1) as Grade);
      delta[outId] = (delta[outId] ?? 0) + 1;
    }
    return preservesPlayableDeck(save, delta);
  };

  // 1. Prefer copies of the exact same card & grade (activates BOTH Same-Card & Same-Grade bonus!)
  for (const x of sparePool) {
    if (x.spare >= N) {
      const cand = Array(N).fill(x.id) as string[];
      if (isPickSafe(cand)) return cand;
    }
  }

  // 2. Prefer spare cards of the same grade & same element
  for (const g of [1, 2, 3, 4] as const) {
    const byEl = new Map<ElementType, string[]>();
    for (const item of sparePool.filter(x => x.grade === g)) {
      const arr = byEl.get(item.el) ?? [];
      for (let i = 0; i < item.spare && arr.length < N; i++) arr.push(item.id);
      byEl.set(item.el, arr);
      if (arr.length === N && isPickSafe(arr)) return arr;
    }
  }

  // 3. Prefer any spare cards of the same grade
  for (const g of [1, 2, 3, 4] as const) {
    const picks: string[] = [];
    for (const item of sparePool.filter(x => x.grade === g)) {
      for (let i = 0; i < item.spare && picks.length < N; i++) picks.push(item.id);
      if (picks.length === N) {
        if (isPickSafe(picks)) return picks;
        break;
      }
    }
  }

  // 4. Same card in mixed grades comes after every same-grade set: the result follows the lowest grade
  const byBase = new Map<string, string[]>();
  for (const item of sparePool) {
    const arr = byBase.get(item.base) ?? [];
    for (let i = 0; i < item.spare && arr.length < N; i++) arr.push(item.id);
    byBase.set(item.base, arr);
    if (arr.length === N && isPickSafe(arr)) return arr;
  }

  // 5. Fallback: the lowest-grade spare cards that keep a playable deck intact
  const flatSpares: string[] = [];
  for (const item of sparePool) {
    for (let i = 0; i < item.spare; i++) flatSpares.push(item.id);
  }
  for (let i = 0; i + N <= flatSpares.length; i++) {
    const cand = flatSpares.slice(i, i + N);
    if (isPickSafe(cand)) return cand;
  }
  return [];
}

export function executeRandomCraft3(
  save: SaveData,
  slotCardIds: string[],
  rng: () => number = Math.random
): {
  ok: boolean;
  outputCardId?: string;
  outGrade?: Grade;
  upgradedGrade?: boolean;
  newlyDiscovered?: string[];
  /** The craft failed: no card came out, these inputs came back (CRAFT_FAIL_RETURN of them) */
  failed?: boolean;
  returnedCardId?: string;
  returnedCardIds?: string[];
  reason?: string;
} {
  const prev = previewRandomCraft3(save, slotCardIds);
  if (!prev.canExecute) {
    return { ok: false, reason: prev.reason ?? '조합 조건을 만족하지 않아요' };
  }

  // Consume the input cards
  for (const id of slotCardIds) {
    const cur = save.collection[id] ?? 0;
    if (cur <= 1) delete save.collection[id];
    else save.collection[id] = cur - 1;
  }
  save.gold -= prev.goldCost;
  // The gift's sure craft happens once: from here on every craft keeps its odds
  if (prev.giftSure) save.firstCraftGift = 'used';

  // Failure first: three of the five inputs come back, nothing else (never on the gift's sure craft)
  if (!prev.giftSure && rng() * 100 < craftFailPct(prev.minGrade)) {
    const left = slotCardIds.slice();
    const back: string[] = [];
    for (let k = 0; k < CRAFT_FAIL_RETURN && left.length; k++) {
      back.push(left.splice(Math.min(left.length - 1, Math.floor(rng() * left.length)), 1)[0]);
    }
    for (const id of back) save.collection[id] = (save.collection[id] ?? 0) + 1;
    recordMissionStat(save, 'crafts', 1);
    // Saved now, like a success: closing the app must never undo a failed craft
    persistSave(save);
    return { ok: true, failed: true, returnedCardId: back[0], returnedCardIds: back };
  }

  // Roll output grade according to preview odds
  let roll = rng() * 100;
  let outGrade: Grade = prev.odds[prev.odds.length - 1]?.grade ?? prev.minGrade;
  for (const o of prev.odds) {
    roll -= o.pct;
    if (roll < 0) {
      outGrade = o.grade;
      break;
    }
  }


  // Choose output base card species ('d_stag' is 100% excluded as an ending-exclusive reward!)
  let outBaseId: string;
  if (prev.fixedBaseId && prev.fixedBaseId !== 'd_stag') {
    outBaseId = prev.fixedBaseId;
  } else {
    const { pool } = craftOutcomePool(prev, slotCardIds);
    // Weight slightly by rarity so UR stays exciting while all summonable cards can emerge
    const weights = CRAFT_STAR_WEIGHTS;
    const totalW = pool.reduce((acc, c) => acc + weights[c.rarity], 0);
    let pickRoll = rng() * totalW;
    outBaseId = pool[0].id;
    for (const c of pool) {
      pickRoll -= weights[c.rarity];
      if (pickRoll <= 0) {
        outBaseId = c.id;
        break;
      }
    }
  }

  const outputCardId = withGrade(outBaseId, outGrade);
  recordMissionStat(save, 'crafts', 1);
  const granted = grantCardsToSave(save, [outputCardId]);

  return {
    ok: true,
    outputCardId,
    outGrade,
    upgradedGrade: outGrade > prev.minGrade,
    newlyDiscovered: granted.newlyDiscovered,
  };
}

// =========================================================================
// DUPLICATE CARD SELL SHOP (10G~ Minimum · Anti-Arbitrage Verified · Auto-Protects Decks, g5 & Locked Cards)
// =========================================================================

const BASE_SELL_GOLD: Record<Rarity, number> = {
  N: 10,
  R: 20,
  SR: 45,
  UR: 110,
};

const GRADE_SELL_MULT: Record<Grade, number> = {
  1: 1,
  2: 1.5,
  3: 2.5,
  4: 4.5,
  5: 8,
};

export function getCardSellPrice(cardId: string): number {
  const c = getCard(cardId);
  const g = gradeOf(cardId);
  return Math.max(10, Math.round(BASE_SELL_GOLD[c.rarity] * GRADE_SELL_MULT[g]));
}

export function sellSingleCardCopy(
  save: SaveData,
  exactCardId: string
): { ok: boolean; gainedGold?: number; reason?: string } {
  if (isCardLocked(save, exactCardId)) {
    return { ok: false, reason: '잠근 카드는 팔 수 없어요' };
  }
  const spare = getSpareCount(save, exactCardId);
  if (spare <= 0) {
    return { ok: false, reason: (save.collection[exactCardId] ?? 0) > 0 ? '덱에 넣은 카드는 팔 수 없어요' : '가진 카드가 없어요' };
  }
  if (!preservesPlayableDeck(save, { [exactCardId]: -1 })) {
    return { ok: false, reason: '이 카드를 팔면 출전할 덱을 만들 수 없어요' };
  }
  const gainedGold = getCardSellPrice(exactCardId);
  const cur = save.collection[exactCardId] ?? 0;
  if (cur <= 1) delete save.collection[exactCardId];
  else save.collection[exactCardId] = cur - 1;
  save.gold += gainedGold;
  persistSave(save);
  return { ok: true, gainedGold };
}

export interface BulkSellPlanItem {
  cardId: string;
  sellCount: number;
  unitGold: number;
  totalGold: number;
}

/**
 * Computes all copies exceeding 3 per species (keeping highest grades first!),
 * while 100% excluding deck-locked copies, g5 Mythic cards (saved for Mythic 5-card reroll!), ★Locked cards,
 * and guaranteeing at least one valid 20+ card playable deck remains!
 */
export function previewBulkSellDuplicates(save: SaveData): {
  items: BulkSellPlanItem[];
  totalCards: number;
  totalGold: number;
} {
  const items: BulkSellPlanItem[] = [];
  for (const base of COLLECTIBLE_CARDS) {
    if (base.rarity === 'UR') continue; // bosses are only ever sold one by one
    const maxKeep = MAX_COPIES;
    let kept = 0;

    // Walk from highest grade (g5) down to g1 so we ALWAYS keep the player's highest-grade copies!
    for (const g of [...GRADES].reverse()) {
      const id = withGrade(base.id, g);
      const owned = save.collection[id] ?? 0;
      if (owned <= 0) continue;

      const deckLocked = getDeckLockedCount(save, id);
      const userLocked = isCardLocked(save, id);

      if (g === 5 || userLocked) {
        // Never bulk-sell Mythic (g5) or user-locked cards; they also count toward kept copies
        kept += owned;
        continue;
      }

      const mustKeepHere = Math.max(deckLocked, Math.min(owned, Math.max(0, maxKeep - kept)));
      const sellCount = Math.max(0, owned - mustKeepHere);
      kept += mustKeepHere;

      if (sellCount > 0) {
        const unitGold = getCardSellPrice(id);
        items.push({
          cardId: id,
          sellCount,
          unitGold,
          totalGold: sellCount * unitGold,
        });
      }
    }
  }

  // Enforce minimum playable deck guard in case of any unusual partial collection
  if (canCollectionFormValidDeck(save.collection) && items.length > 0) {
    const delta: Record<string, number> = {};
    for (const it of items) delta[it.cardId] = (delta[it.cardId] ?? 0) - it.sellCount;
    while (items.length > 0 && !preservesPlayableDeck(save, delta)) {
      const last = items[items.length - 1];
      last.sellCount -= 1;
      last.totalGold = last.sellCount * last.unitGold;
      delta[last.cardId] = (delta[last.cardId] ?? 0) + 1;
      if (last.sellCount <= 0) items.pop();
    }
  }

  const totalCards = items.reduce((s, x) => s + x.sellCount, 0);
  const totalGold = items.reduce((s, x) => s + x.totalGold, 0);
  return { items, totalCards, totalGold };
}

export function executeBulkSellDuplicates(save: SaveData): {
  ok: boolean;
  soldCards: number;
  gainedGold: number;
  reason?: string;
  /** What was sold, for 되돌리기 */
  items?: { id: string; n: number }[];
} {
  const plan = previewBulkSellDuplicates(save);
  if (plan.totalCards <= 0) {
    return { ok: false, soldCards: 0, gainedGold: 0, reason: '팔 수 있는 겹친 카드가 없어요' };
  }
  for (const it of plan.items) {
    const rem = (save.collection[it.cardId] ?? 0) - it.sellCount;
    if (rem <= 0) delete save.collection[it.cardId];
    else save.collection[it.cardId] = rem;
  }
  save.gold += plan.totalGold;
  persistSave(save);
  return { ok: true, soldCards: plan.totalCards, gainedGold: plan.totalGold, items: plan.items.map(it => ({ id: it.cardId, n: it.sellCount })) };
}

/** Puts back a sale (one card or a bulk sale): the cards return and the gold they brought is taken back.
 *  Refused when the gold has already been spent. */
export function undoCardSale(save: SaveData, sale: { items: { id: string; n: number }[]; gold: number }): boolean {
  if (save.gold < sale.gold || !sale.items.length) return false;
  for (const it of sale.items) save.collection[it.id] = (save.collection[it.id] ?? 0) + it.n;
  save.gold -= sale.gold;
  persistSave(save);
  return true;
}

/** The store tab a visit opens on when the door used does not say: gifts while any are left today,
 *  else selling when there are doubles to sell, else gifts */
export function defaultStoreTab(save: SaveData): 'buy' | 'sell' {
  if (getRemainingDailyAdCount(save, 'gems') + getRemainingDailyAdCount(save, 'freePull') > 0) return 'buy';
  return previewBulkSellDuplicates(save).totalCards > 0 ? 'sell' : 'buy';
}

// =========================================================================
// BULK SAME-CARD CRAFT: every spare set of five identical cards, in one go
// =========================================================================
export interface BulkSameCraftPlan {
  /** `gift`: the first-craft gift's set: its first craft is free and sure, the rest pay `goldEach` and keep `failPct`.
   *  `gold` is what the group costs in all */
  groups: { id: string; times: number; goldEach: number; failPct: number; gold: number; gift?: boolean }[];
  total: number;
  gold: number;
  /** Sets left out by the default range (영웅 grade, ★★★/★★★★ cards), countable when `wide` is off */
  heldBack: number;
}

/** Cards a bulk craft takes only when asked: 희귀 grade and up (15%+ to fail, the same line where a single craft asks twice)
 *  and the rarest cards */
function bulkNeedsAsk(id: string): boolean {
  const r = getCard(id).rarity;
  return gradeOf(id) >= 3 || r === 'SR' || r === 'UR';
}

/** Each exact card with CRAFT_SIZE or more spare, unlocked copies (legends left out) makes floor(spare / CRAFT_SIZE) crafts.
 *  By default only 일반·고급 grades of ★/★★ cards; `wide` adds 희귀·영웅 and ★★★/★★★★ too; `skip` leaves cards out.
 *  Gold is not checked here: the plan lists every set, the sheet says how much gold is short, and the run stops when it runs out. */
export function planBulkSameCraft(save: SaveData, opts: { wide?: boolean; skip?: Iterable<string> } = {}): BulkSameCraftPlan {
  const skip = new Set(opts.skip ?? []);
  const rich = { ...save, gold: Number.MAX_SAFE_INTEGER };
  const groups: BulkSameCraftPlan['groups'] = [];
  let heldBack = 0;
  for (const id of Object.keys(save.collection)) {
    if (gradeOf(id) === 5) continue;
    const spare = getUnlockedSpareCount(save, id);
    if (spare < CRAFT_SIZE) continue;
    const pv = previewRandomCraft3(rich, Array(CRAFT_SIZE).fill(id));
    if (!pv.canExecute) continue;
    if (skip.has(id)) continue;
    if (!opts.wide && bulkNeedsAsk(id)) {
      heldBack += Math.floor(spare / CRAFT_SIZE);
      continue;
    }
    const times = Math.floor(spare / CRAFT_SIZE);
    // The gift's sure craft is only the first set: every later set of the same card pays and may fail
    const gift = !!pv.giftSure;
    const goldEach = gift ? previewRandomCraft3({ ...rich, firstCraftGift: 'used' }, Array(CRAFT_SIZE).fill(id)).goldCost : pv.goldCost;
    groups.push({ id, times, goldEach, failPct: craftFailPct(gradeOf(id)), gold: (times - (gift ? 1 : 0)) * goldEach, ...(gift ? { gift } : {}) });
  }
  groups.sort((a, b) => gradeOf(a.id) - gradeOf(b.id) || a.id.localeCompare(b.id));
  return {
    groups,
    total: groups.reduce((n, g) => n + g.times, 0),
    gold: groups.reduce((n, g) => n + g.gold, 0),
    heldBack,
  };
}

export interface BulkSameCraftResult {
  ok: boolean;
  results: { inputId: string; outputCardId?: string; failed?: boolean; returnedCardId?: string; returnedCardIds?: string[]; newlyDiscovered?: string[] }[];
  goldSpent: number;
  /** Stopped early because the gold ran out */
  outOfGold: boolean;
  reason?: string;
}

/** Runs the plan one craft at a time (each can fail like any craft); stops when the gold runs out */
export function executeBulkSameCraft(save: SaveData, rng: () => number = Math.random, opts: { wide?: boolean; skip?: Iterable<string> } = {}): BulkSameCraftResult {
  const plan = planBulkSameCraft(save, opts);
  if (!plan.total) return { ok: false, results: [], goldSpent: 0, outOfGold: false, reason: `같은 카드 ${CRAFT_SIZE}장 묶음이 없어요` };
  const results: BulkSameCraftResult['results'] = [];
  const goldBefore = save.gold;
  let outOfGold = false;
  // One save at the end instead of one per craft (each craft would write the whole save)
  withDeferredSave(() => {
    for (const g of plan.groups) {
      for (let t = 0; t < g.times; t++) {
        if (save.gold < (g.gift && t === 0 ? 0 : g.goldEach)) {
          outOfGold = true;
          break;
        }
        const res = executeRandomCraft3(save, Array(CRAFT_SIZE).fill(g.id), rng);
        if (!res.ok) break;
        results.push({ inputId: g.id, outputCardId: res.outputCardId, failed: res.failed, returnedCardId: res.returnedCardId, returnedCardIds: res.returnedCardIds, newlyDiscovered: res.newlyDiscovered });
      }
      if (outOfGold) break;
    }
  });
  persistSave(save);
  return { ok: results.length > 0, results, goldSpent: goldBefore - save.gold, outOfGold, reason: results.length ? undefined : '골드가 모자라요' };
}

/** Odds as shown: whole percents for each outcome and the failure that always add up to 100
 *  (largest remainder, so no row is off by more than the rounding) */
export function displayCraftOdds(odds: { grade: Grade; pct: number }[], failPct: number): { grades: { grade: Grade; pct: number }[]; fail: number } {
  const raw = [...odds.map(o => (o.pct * (100 - failPct)) / 100), failPct];
  const floors = raw.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left <= 0) break;
    floors[i]++;
    left--;
  }
  return { grades: odds.map((o, i) => ({ grade: o.grade, pct: floors[i] })), fail: floors[floors.length - 1] };
}

/** Every craft's odds by its lowest grade, for the odds table: five of the same card, five of one grade, mixed */
export function craftOddsTable(): { minGrade: Grade; gold: number; fail: number; same: { grade: Grade; pct: number }[]; oneGrade: { grade: Grade; pct: number }[]; mixed: { grade: Grade; pct: number }[] }[] {
  return GRADES.map(minGrade => {
    const fail = craftFailPct(minGrade);
    // Five legends (the only way the lowest grade is 전설) always roll another legend
    const allLegend = minGrade === 5;
    const shown = (allSameGrade: boolean, allSameBase: boolean) =>
      displayCraftOdds(buildCraftGradeOdds({ minGrade, allSameGrade, allLegend, allSameBase: allSameBase && !allLegend }), fail).grades;
    return { minGrade, gold: RANDOM_CRAFT_GOLD_COST[minGrade], fail, same: shown(true, true), oneGrade: shown(true, false), mixed: allLegend ? [] : shown(false, false) };
  });
}

/** How the kind of card that comes out is drawn: each card in the pool weighs by its ★ */
export const CRAFT_STAR_WEIGHTS: Record<Rarity, number> = { N: 48, R: 32, SR: 15, UR: 5 };
