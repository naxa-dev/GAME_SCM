import { COLLECTIBLE_CARDS, ELEMENTS, getCard, TRIBES } from './cards';
import { baseId, Grade, GRADE_NAMES, gradeOf, GRADES, withGrade } from './grades';
import { MAX_COPIES } from './stages';
import { FACTIONS, factionOf } from '../art/factions';
import {
  canCollectionFormValidDeck,
  grantCardsToSave,
  isCardLocked,
  persistSave,
  recordMissionStat,
  validateDeck,
} from '../state/storage';
import type { ElementType, Rarity, SaveData, Tribe } from '../types';

export interface RecipeIngredient {
  baseCardId: string;
  count: number;
}

export interface ArcaneRecipe {
  id: string;
  name: string;
  el: ElementType;
  ingredients: RecipeIngredient[];
  goldCost: number;
  outputBaseId: string;
  outputGrade: Grade;
  tagline: string;
}

/** Special recipes abolished: unified into 3-card synthesis (same-card upgrade, same-element/faction/tribe lock). */
export const ARCANE_RECIPES: ArcaneRecipe[] = [];

/** Gold cost when ascending 2 copies of grade G -> 1 copy of grade G+1 (3 spare copies is 0 G free!). */
export const ASCENSION_GOLD_COST: Record<1 | 2 | 3 | 4, number> = {
  1: 35,
  2: 70,
  3: 120,
  4: 190,
};

/** Maximum copies of an exact cardId currently used in any of the player's saved decks. */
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

export interface IngredientCheck {
  baseCardId: string;
  needed: number;
  totalOwned: number;
  totalSpare: number;
  deckLocked: number;
  userLocked: number;
  picks: { cardId: string; count: number }[];
  ok: boolean;
}

/** Picks lowest-grade unlocked spare copies first so players never break decks or consume ★locked cards. */
export function inspectRecipeIngredient(save: SaveData, baseCardId: string, needed: number): IngredientCheck {
  let totalOwned = 0;
  let totalSpare = 0;
  let deckLocked = 0;
  let userLocked = 0;
  let rem = needed;
  const picks: { cardId: string; count: number }[] = [];

  for (const g of GRADES) {
    const id = withGrade(baseCardId, g);
    const owned = save.collection[id] ?? 0;
    const locked = getDeckLockedCount(save, id);
    const unlockedCap = Math.max(0, owned - locked);
    const isLocked = isCardLocked(save, id);
    const spare = isLocked ? 0 : unlockedCap;
    totalOwned += owned;
    totalSpare += spare;
    deckLocked += Math.min(owned, locked);
    if (isLocked) userLocked += unlockedCap;
    if (spare > 0 && rem > 0) {
      const take = Math.min(spare, rem);
      picks.push({ cardId: id, count: take });
      rem -= take;
    }
  }

  return {
    baseCardId,
    needed,
    totalOwned,
    totalSpare,
    deckLocked,
    userLocked,
    picks,
    ok: rem === 0,
  };
}

export interface RecipeStatus {
  recipe: ArcaneRecipe;
  outputCardId: string;
  outputOwned: number;
  ingredients: IngredientCheck[];
  canCraft: boolean;
  reason?: string;
}

export function getRecipeStatus(save: SaveData, recipe: ArcaneRecipe): RecipeStatus {
  const outputCardId = withGrade(recipe.outputBaseId, recipe.outputGrade);
  const outputOwned = save.collection[outputCardId] ?? 0;
  const ingredients = recipe.ingredients.map(ing => inspectRecipeIngredient(save, ing.baseCardId, ing.count));
  return {
    recipe,
    outputCardId,
    outputOwned,
    ingredients,
    canCraft: false,
    reason: '특별 조합이 3장 조합으로 통합되었어요.',
  };
}

export function executeArcaneRecipe(
  _save: SaveData,
  _recipeId: string
): { ok: boolean; outputCardId?: string; reason?: string } {
  return { ok: false, reason: '특별 조합이 3장 조합으로 통합되었어요.' };
}

export interface AscensionStatus {
  sourceCardId: string;
  targetCardId: string;
  fromGrade: 1 | 2 | 3 | 4;
  toGrade: Grade;
  owned: number;
  spare: number;
  locked: number;
  targetOwned: number;
  goldCost2: number;
  canGold2: boolean;
  canFree3: boolean;
  autoUpgradesDeck: boolean;
  reason?: string;
}

/**
 * Evaluates Grade Ascension (2 copies + gold OR 3 copies free -> 1 copy of next grade).
 * Safe Deck Auto-Upgrade: if consuming copies leaves a saved deck short by at most 1 copy,
 * that single slot in the deck can seamlessly upgrade in-place to the new higher-grade card while keeping 24/24 validity!
 */
export function getAscensionStatus(save: SaveData, sourceCardId: string): AscensionStatus | null {
  const g = gradeOf(sourceCardId);
  if (g >= 5) return null;
  const fromGrade = g as 1 | 2 | 3 | 4;
  const toGrade = (g + 1) as Grade;
  const targetCardId = withGrade(sourceCardId, toGrade);
  const owned = save.collection[sourceCardId] ?? 0;
  const locked = getDeckLockedCount(save, sourceCardId);
  const spare = Math.max(0, owned - locked);
  const targetOwned = save.collection[targetCardId] ?? 0;
  const goldCost2 = ASCENSION_GOLD_COST[fromGrade];

  const canSafelyConsume = (consumeCount: number): { ok: boolean; upgradesDeck: boolean; softlock?: boolean } => {
    if (owned < consumeCount || targetOwned >= MAX_COPIES) return { ok: false, upgradesDeck: false };
    const remSource = owned - consumeCount;
    const nextTargetOwned = targetOwned + 1;
    let upgradesDeck = false;
    for (const d of save.decks) {
      const usedSource = d.cards.filter(x => x === sourceCardId).length;
      const deficit = Math.max(0, usedSource - remSource);
      if (deficit > 1) return { ok: false, upgradesDeck: false };
      if (deficit === 1) {
        const usedTarget = d.cards.filter(x => x === targetCardId).length;
        if (usedTarget + 1 > nextTargetOwned) return { ok: false, upgradesDeck: false };
        upgradesDeck = true;
      }
    }
    if (!preservesPlayableDeck(save, { [sourceCardId]: -consumeCount, [targetCardId]: 1 })) {
      return { ok: false, upgradesDeck: false, softlock: true };
    }
    return { ok: true, upgradesDeck };
  };

  const check2 = canSafelyConsume(2);
  const check3 = canSafelyConsume(3);
  const canGold2 = check2.ok && save.gold >= goldCost2;
  const canFree3 = check3.ok;

  let reason: string | undefined;
  if (targetOwned >= MAX_COPIES) reason = `${GRADE_NAMES[toGrade]} 등급 최대 보유(3/3)`;
  else if (owned < 2) reason = '동일 등급 2장 이상 필요';
  else if (check2.softlock || check3.softlock) reason = MIN_DECK_SOFTLOCK_MSG;
  else if (!check2.ok) reason = '덱에 2장 이상 편성 중 (여분 1장 더 필요)';
  else if (!canGold2 && !canFree3) reason = `골드 부족 (${goldCost2} G)`;

  return {
    sourceCardId,
    targetCardId,
    fromGrade,
    toGrade,
    owned,
    spare,
    locked,
    targetOwned,
    goldCost2,
    canGold2,
    canFree3,
    autoUpgradesDeck: canFree3 ? check3.upgradesDeck : check2.upgradesDeck,
    reason,
  };
}

export function executeGradeAscension(
  save: SaveData,
  sourceCardId: string,
  mode: 'gold2' | 'free3' = 'gold2'
): { ok: boolean; targetCardId?: string; upgradedDecks?: number; reason?: string } {
  const st = getAscensionStatus(save, sourceCardId);
  if (!st) return { ok: false, reason: '전설 등급은 더 이상 승급할 수 없어요.' };

  const useFree3 = mode === 'free3';
  if (useFree3 && !st.canFree3) return { ok: false, reason: '무료 승급에는 여분 포함 3장이 필요해요.' };
  if (!useFree3 && !st.canGold2) return { ok: false, reason: st.reason ?? '승급 조건을 만족하지 않아요.' };

  const consumeCount = useFree3 ? 3 : 2;
  const goldCost = useFree3 ? 0 : st.goldCost2;
  const nextSourceOwned = st.owned - consumeCount;

  // Clone decks to verify 100% deck validity before mutating
  const nextCollection = { ...save.collection };
  if (nextSourceOwned <= 0) delete nextCollection[sourceCardId];
  else nextCollection[sourceCardId] = nextSourceOwned;
  nextCollection[st.targetCardId] = st.targetOwned + 1;

  let upgradedDecks = 0;
  const nextDecks = save.decks.map(d => {
    const cards = d.cards.slice();
    const usedSource = cards.filter(x => x === sourceCardId).length;
    const deficit = Math.max(0, usedSource - nextSourceOwned);
    if (deficit === 1) {
      const idx = cards.lastIndexOf(sourceCardId);
      if (idx >= 0) {
        cards[idx] = st.targetCardId;
        upgradedDecks++;
      }
    }
    return { ...d, cards };
  });

  // Verify no currently valid deck becomes invalid
  for (let i = 0; i < save.decks.length; i++) {
    const wasValid = validateDeck(save.decks[i].cards, save.collection).ok;
    if (wasValid && !validateDeck(nextDecks[i].cards, nextCollection).ok) {
      return { ok: false, reason: '덱에 쓸 카드가 모자라져서 만들 수 없어요' };
    }
  }

  save.gold -= goldCost;
  save.collection = nextCollection;
  save.decks = nextDecks;
  persistSave(save);
  return { ok: true, targetCardId: st.targetCardId, upgradedDecks };
}

// =========================================================================
// COLLECTION MILESTONE REWARDS & ACQUISITION SOURCE GUIDE
// =========================================================================

export interface CollectionMilestone {
  id: string;
  title: string;
  reqLabel: string;
  desc?: string;
  kind: 'species' | 'rarePlus' | 'heroicPlus';
  target: number;
  rewardGold: number;
  bonusCardId?: string;
}

export const COLLECTION_MILESTONES: CollectionMilestone[] = [
  { id: 'ms_15', title: '입문 수집가', reqLabel: '도감 15종', desc: '카드 15종 모으기', kind: 'species', target: 15, rewardGold: 150, bonusCardId: 'f_mage~2' },
  { id: 'ms_30', title: '열정의 수집가', reqLabel: '도감 42종', desc: '카드 42종 모으기', kind: 'species', target: 42, rewardGold: 300, bonusCardId: 'n_captain~3' },
  { id: 'ms_45', title: '카드 박사', reqLabel: '도감 70종', desc: '카드 70종 모으기', kind: 'species', target: 70, rewardGold: 450, bonusCardId: 'l_valkyrie~3' },
  { id: 'ms_60', title: '성좌 수집가', reqLabel: '도감 95종', desc: '카드 95종 모으기', kind: 'species', target: 95, rewardGold: 650, bonusCardId: 'f_dragon~4' },
  { id: 'ms_120', title: '대도감의 지배자', reqLabel: '도감 120종', desc: '120종 모든 카드 도감 완성', kind: 'species', target: 120, rewardGold: 1200, bonusCardId: 'l_sol~5' },
  { id: 'ms_rare8', title: '희귀 보석 수집', reqLabel: '희귀+ 12장', desc: '희귀 등급 이상 카드 12종', kind: 'rarePlus', target: 12, rewardGold: 200, bonusCardId: 'l_valkyrie~4' },
  { id: 'ms_heroic3', title: '영웅을 모은 사람', reqLabel: '영웅+ 5장', desc: '영웅 등급 이상 카드 5종', kind: 'heroicPlus', target: 5, rewardGold: 320, bonusCardId: 'd_reaper~4' },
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
): { ok: boolean; rewardGold: number; bonusCardId?: string; refundGold?: number; reason?: string } {
  const ms = COLLECTION_MILESTONES.find(m => m.id === milestoneId);
  if (!ms) return { ok: false, rewardGold: 0, reason: '존재하지 않는 보상이에요.' };
  const claimed = save.claimedMilestones ?? [];
  if (claimed.includes(ms.id)) return { ok: false, rewardGold: 0, reason: '이미 수령한 보상이에요.' };

  const prog = getCollectionProgress(save);
  if (getMilestoneProgressValue(ms, prog) < ms.target) {
    return { ok: false, rewardGold: 0, reason: '아직 달성 조건에 도달하지 못했어요.' };
  }

  save.claimedMilestones = [...claimed, ms.id];
  save.gold += ms.rewardGold;
  let refundGold = 0;
  if (ms.bonusCardId) {
    const res = grantCardsToSave(save, [ms.bonusCardId]);
    refundGold = res.refundGold;
  } else {
    persistSave(save);
  }
  return { ok: true, rewardGold: ms.rewardGold, bonusCardId: ms.bonusCardId, refundGold };
}

export interface CardSourceGuide {
  packNames: string[];
  craftRecipe?: ArcaneRecipe;
  usedInRecipes: ArcaneRecipe[];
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
      craftRecipe: undefined,
      usedInRecipes: [],
      endingExclusive: true,
      guideText: stagGuide,
    };
  }
  const c = getCard(bId);
  const elName = ELEMENTS[c.el].name;
  const guideText =
    c.rarity === 'UR'
      ? `보석 소환(일반·${elName}·픽업)이나 3장 조합에서 얻을 수 있어요`
      : c.el === 'neutral'
        ? '보석 소환, 3장 조합, 모든 지역 전투 전리품에서 얻을 수 있어요'
        : `보석 소환, 3장 조합, ${elName} 지역 전투 전리품에서 얻을 수 있어요`;
  return {
    packNames: ['보석 소환', '3장 조합'],
    craftRecipe: undefined,
    usedInRecipes: [],
    endingExclusive: false,
    guideText,
  };
}

export function elementLabelOf(el: ElementType): string {
  return ELEMENTS[el].name;
}

// =========================================================================
// UNIFIED 3-CARD SYNTHESIS (55/40/5% · Mixed 80/20% · 10-Try Pity · Always-Visible Odds & Cost!)
// =========================================================================

export const CRAFT_RARITY_BASE_COST: Record<Rarity, number> = {
  N: 40,
  R: 80,
  SR: 160,
  UR: 320,
};

export const CRAFT_TIER_COST_GUIDE = {
  star1: 40,
  star2: 80,
  star3: 160,
  star4: 320,
} as const;

export const RANDOM_CRAFT_GOLD_COST: Record<Grade, number> = {
  1: 40,
  2: 80,
  3: 140,
  4: 220,
  5: 320,
};

export const CRAFT_PITY_LIMIT = 10;

/** A craft can fail: the higher the lowest grade put in, the likelier (일반 5% … 전설 25%).
 *  On a failure no card comes out and one of the three inputs comes back; the gold is spent. */
export function craftFailPct(minGrade: Grade): number {
  return minGrade * 5;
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
  pityCount: number;
  pityGuaranteed: boolean;
  goldCost: number;
  tierCostGuide: { star1: number; star2: number; star3: number; star4: number };
  odds: { grade: Grade; pct: number }[];
  gradeOdds: { grade: Grade; pct: number }[];
  bonuses: string[];
}

function buildCraftGradeOdds(params: {
  minGrade: Grade;
  allSameGrade: boolean;
  allLegend: boolean;
  allSameBase: boolean;
  pityGuaranteed: boolean;
}): { grade: Grade; pct: number }[] {
  const { minGrade, allSameGrade, allLegend, allSameBase, pityGuaranteed } = params;
  const odds: { grade: Grade; pct: number }[] = [];
  if (allLegend) {
    odds.push({ grade: 5, pct: 100 });
  } else if (pityGuaranteed) {
    odds.push({ grade: Math.min(5, minGrade + 1) as Grade, pct: 100 });
  } else if (allSameBase) {
    const up = Math.min(5, minGrade + 1) as Grade;
    const up2 = Math.min(5, minGrade + 2) as Grade;
    if (up2 > up) odds.push({ grade: up, pct: 95 }, { grade: up2, pct: 5 });
    else odds.push({ grade: up, pct: 100 });
  } else if (allSameGrade) {
    if (minGrade <= 3) {
      odds.push(
        { grade: minGrade, pct: 55 },
        { grade: (minGrade + 1) as Grade, pct: 40 },
        { grade: (minGrade + 2) as Grade, pct: 5 }
      );
    } else {
      odds.push({ grade: 4, pct: 55 }, { grade: 5, pct: 45 });
    }
  } else {
    const up = Math.min(5, minGrade + 1) as Grade;
    if (up === minGrade) odds.push({ grade: minGrade, pct: 100 });
    else odds.push({ grade: minGrade, pct: 80 }, { grade: up, pct: 20 });
  }
  return odds;
}

export function previewRandomCraft3(save: SaveData, selectedCardIds: string[]): RandomCraftPreview {
  const slotCardIds = Array.isArray(selectedCardIds) ? selectedCardIds.slice(0, 3) : [];
  const pityCount = save.craftPityCount ?? 0;
  const tierCostGuide = { ...CRAFT_TIER_COST_GUIDE };

  // Pad missing slots (< 3) with default N grade-1 baseline so odds & baseline cost are ALWAYS visible!
  const selectedCards = slotCardIds.map(id => getCard(id));
  const paddedGrades: Grade[] = slotCardIds.map(gradeOf);
  while (paddedGrades.length < 3) paddedGrades.push(1);

  const minGrade = Math.min(...paddedGrades) as Grade;
  const allSameGrade = paddedGrades[0] === paddedGrades[1] && paddedGrades[1] === paddedGrades[2];
  const fullCount = slotCardIds.length === 3;
  const allLegend = fullCount && allSameGrade && minGrade === 5;
  const bases = slotCardIds.map(baseId);
  const allSameBase = fullCount && !allLegend && bases[0] === bases[1] && bases[1] === bases[2];
  const els = selectedCards.map(c => c.el);
  const allSameElement = fullCount && els[0] === els[1] && els[1] === els[2];
  const facs = selectedCards.map(c => factionOf(c));
  const firstFac = facs[0];
  const allSameFaction =
    fullCount &&
    !allSameBase &&
    !allLegend &&
    (firstFac === 'undead' || firstFac === 'fallen') &&
    facs[1] === firstFac &&
    facs[2] === firstFac;
  const fixedFaction = allSameFaction ? (firstFac as 'undead' | 'fallen') : undefined;
  const tribes = selectedCards.map(c => (c.type === 'creature' ? c.tribe : undefined));
  const firstTribe = tribes[0];
  const allSameTribe =
    fullCount && !allSameBase && !allLegend && Boolean(firstTribe) && tribes[1] === firstTribe && tribes[2] === firstTribe;
  const fixedTribe = allSameTribe ? firstTribe : undefined;
  // The 10-try guarantee is retired: every craft rolls its odds
  const pityGuaranteed = false;
  void pityCount;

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
    pityGuaranteed,
  });

  const bonuses: string[] = [];
  if (pityGuaranteed) bonuses.push(`10회 천장 발동 · ${GRADE_NAMES[Math.min(5, minGrade + 1) as Grade]} 확정!`);
  if (allLegend) bonuses.push('전설 3장 재조합 · 새로운 전설 카드 확정!');
  if (allSameBase) bonuses.push(`같은 카드 세 장: 성공하면 ${getCard(bases[0]).name} 등급이 올라요`);
  else if (fixedFaction) bonuses.push(`${FACTIONS[fixedFaction].name} 진영(어둠) 출현 고정 보너스!`);
  else if (allSameElement) bonuses.push(`${ELEMENTS[els[0]].name} 속성 출현 고정 보너스!`);
  if (fixedTribe) bonuses.push(`${TRIBES[fixedTribe].name} 종족 생물 우선 필터 보너스!`);

  if (!fullCount) {
    return {
      validCount: false,
      canExecute: false,
      reason: '재료 카드 세 장을 골라 주세요',
      minGrade,
      allSameGrade,
      allLegend: false,
      allSameBase: false,
      allSameElement: false,
      allSameFaction: false,
      allSameTribe: false,
      pityCount,
      pityGuaranteed,
      goldCost,
      tierCostGuide,
      odds,
      gradeOdds: odds,
      bonuses,
    };
  }

  // Verify spare availability for the selected 3 cards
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
        pityCount,
        pityGuaranteed,
        goldCost,
        tierCostGuide,
        odds,
        gradeOdds: odds,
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
      pityCount,
      pityGuaranteed,
      goldCost,
      tierCostGuide,
      odds,
      gradeOdds: odds,
      bonuses,
    };
  }

  const canExecute = save.gold >= goldCost;
  return {
    validCount: true,
    canExecute,
    reason: canExecute ? undefined : `골드가 모자라요 (필요 ${goldCost} G)`,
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
    pityCount,
    pityGuaranteed,
    goldCost,
    tierCostGuide,
    odds,
    gradeOdds: odds,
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

  const isPickSafe = (picks: string[]) => {
    if (picks.length !== 3) return false;
    const delta: Record<string, number> = {};
    for (const id of picks) delta[id] = (delta[id] ?? 0) - 1;
    const bases = picks.map(baseId);
    if (bases[0] === bases[1] && bases[1] === bases[2]) {
      const minG = Math.min(...picks.map(gradeOf)) as Grade;
      const outId = withGrade(bases[0], minG);
      delta[outId] = (delta[outId] ?? 0) + 1;
    }
    return preservesPlayableDeck(save, delta);
  };

  // 1. Prefer 3 copies of the exact same card & grade (activates BOTH Same-Card & Same-Grade bonus!)
  for (const x of sparePool) {
    if (x.spare >= 3) {
      const cand = [x.id, x.id, x.id];
      if (isPickSafe(cand)) return cand;
    }
  }

  // 2. Prefer 3 spare cards of the same grade & same element
  for (const g of [1, 2, 3, 4] as const) {
    const byEl = new Map<ElementType, string[]>();
    for (const item of sparePool.filter(x => x.grade === g)) {
      const arr = byEl.get(item.el) ?? [];
      for (let i = 0; i < item.spare && arr.length < 3; i++) arr.push(item.id);
      byEl.set(item.el, arr);
      if (arr.length === 3 && isPickSafe(arr)) return arr;
    }
  }

  // 3. Prefer any 3 spare cards of the same grade
  for (const g of [1, 2, 3, 4] as const) {
    const picks: string[] = [];
    for (const item of sparePool.filter(x => x.grade === g)) {
      for (let i = 0; i < item.spare && picks.length < 3; i++) picks.push(item.id);
      if (picks.length === 3) {
        if (isPickSafe(picks)) return picks;
        break;
      }
    }
  }

  // 4. Same card in mixed grades comes after every same-grade trio: the result follows the lowest grade
  const byBase = new Map<string, string[]>();
  for (const item of sparePool) {
    const arr = byBase.get(item.base) ?? [];
    for (let i = 0; i < item.spare && arr.length < 3; i++) arr.push(item.id);
    byBase.set(item.base, arr);
    if (arr.length === 3 && isPickSafe(arr)) return arr;
  }

  // 5. Fallback: any 3 lowest-grade spare cards that keep playable deck intact
  const flatSpares: string[] = [];
  for (const item of sparePool) {
    for (let i = 0; i < item.spare; i++) flatSpares.push(item.id);
  }
  if (flatSpares.length >= 3) {
    for (let i = 0; i <= flatSpares.length - 3; i++) {
      const cand = [flatSpares[i], flatSpares[i + 1], flatSpares[i + 2]];
      if (isPickSafe(cand)) return cand;
    }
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
  /** The craft failed: no card came out, this input came back */
  failed?: boolean;
  returnedCardId?: string;
  reason?: string;
} {
  const prev = previewRandomCraft3(save, slotCardIds);
  if (!prev.canExecute) {
    return { ok: false, reason: prev.reason ?? '조합 조건을 만족하지 않아요.' };
  }

  // Consume the 3 cards
  for (const id of slotCardIds) {
    const cur = save.collection[id] ?? 0;
    if (cur <= 1) delete save.collection[id];
    else save.collection[id] = cur - 1;
  }
  save.gold -= prev.goldCost;

  // Failure first: one of the inputs comes back, nothing else
  if (rng() * 100 < craftFailPct(prev.minGrade)) {
    const back = slotCardIds[Math.min(slotCardIds.length - 1, Math.floor(rng() * slotCardIds.length))];
    save.collection[back] = (save.collection[back] ?? 0) + 1;
    recordMissionStat(save, 'crafts', 1);
    return { ok: true, failed: true, returnedCardId: back };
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
      } else if (locked) {
        pool = excludeInputs(pool);
      } else {
        const globalTribeDiff = craftableCards.filter(
          c => c.type === 'creature' && c.tribe === prev.fixedTribe && !inputBases.has(c.id)
        );
        if (globalTribeDiff.length >= 3 && hasLowRarity(globalTribeDiff)) {
          pool = globalTribeDiff;
        } else {
          pool = excludeInputs(pool);
        }
      }
    } else {
      pool = excludeInputs(pool);
    }
    // Weight slightly by rarity so UR stays exciting while all summonable cards can emerge
    const weights: Record<Rarity, number> = { N: 48, R: 32, SR: 15, UR: 5 };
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
    return { ok: false, reason: '덱에 넣은 카드는 팔 수 없어요' };
  }
  if (!preservesPlayableDeck(save, { [exactCardId]: -1 })) {
    return { ok: false, reason: MIN_DECK_SOFTLOCK_MSG };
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
 * while 100% excluding deck-locked copies, g5 Mythic cards (saved for Mythic 3-card reroll!), ★Locked cards,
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
} {
  const plan = previewBulkSellDuplicates(save);
  if (plan.totalCards <= 0) {
    return { ok: false, soldCards: 0, gainedGold: 0, reason: '세 장을 넘는 카드가 없어요' };
  }
  for (const it of plan.items) {
    const rem = (save.collection[it.cardId] ?? 0) - it.sellCount;
    if (rem <= 0) delete save.collection[it.cardId];
    else save.collection[it.cardId] = rem;
  }
  save.gold += plan.totalGold;
  persistSave(save);
  return { ok: true, soldCards: plan.totalCards, gainedGold: plan.totalGold };
}

// =========================================================================
// BULK SAME-CARD CRAFT: every spare set of three identical cards, in one go
// =========================================================================
export interface BulkSameCraftPlan {
  groups: { id: string; times: number; goldEach: number }[];
  total: number;
  gold: number;
}

/** Each exact card with three or more spare, unlocked copies (legends left out) makes floor(spare / 3) crafts */
export function planBulkSameCraft(save: SaveData): BulkSameCraftPlan {
  const groups: BulkSameCraftPlan['groups'] = [];
  for (const id of Object.keys(save.collection)) {
    if (gradeOf(id) === 5) continue;
    const spare = getUnlockedSpareCount(save, id);
    if (spare < 3) continue;
    const pv = previewRandomCraft3(save, [id, id, id]);
    if (!pv.canExecute) continue;
    groups.push({ id, times: Math.floor(spare / 3), goldEach: pv.goldCost });
  }
  groups.sort((a, b) => gradeOf(a.id) - gradeOf(b.id) || a.id.localeCompare(b.id));
  return {
    groups,
    total: groups.reduce((n, g) => n + g.times, 0),
    gold: groups.reduce((n, g) => n + g.times * g.goldEach, 0),
  };
}

export interface BulkSameCraftResult {
  ok: boolean;
  results: { inputId: string; outputCardId?: string; failed?: boolean; returnedCardId?: string; newlyDiscovered?: string[] }[];
  goldSpent: number;
  /** Stopped early because the gold ran out */
  outOfGold: boolean;
  reason?: string;
}

/** Runs the plan one craft at a time (each can fail like any craft); stops when the gold runs out */
export function executeBulkSameCraft(save: SaveData, rng: () => number = Math.random): BulkSameCraftResult {
  const plan = planBulkSameCraft(save);
  if (!plan.total) return { ok: false, results: [], goldSpent: 0, outOfGold: false, reason: '같은 카드 3장 묶음이 없어요' };
  const results: BulkSameCraftResult['results'] = [];
  const goldBefore = save.gold;
  let outOfGold = false;
  for (const g of plan.groups) {
    for (let t = 0; t < g.times; t++) {
      if (save.gold < g.goldEach) {
        outOfGold = true;
        break;
      }
      const res = executeRandomCraft3(save, [g.id, g.id, g.id], rng);
      if (!res.ok) break;
      results.push({ inputId: g.id, outputCardId: res.outputCardId, failed: res.failed, returnedCardId: res.returnedCardId, newlyDiscovered: res.newlyDiscovered });
    }
    if (outOfGold) break;
  }
  return { ok: results.length > 0, results, goldSpent: goldBefore - save.gold, outOfGold, reason: results.length ? undefined : '골드가 모자라요' };
}
