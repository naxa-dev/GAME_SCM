import { COLLECTIBLE_CARDS, ELEMENTS, getCard } from './cards';
import { baseId, Grade, GRADE_NAMES, gradeOf, GRADES, withGrade } from './grades';
import { MAX_COPIES, SHOP_PACKS } from './stages';
import {
  canCollectionFormValidDeck,
  grantCardsToSave,
  isCardLocked,
  persistSave,
  recordMissionStat,
  validateDeck,
} from '../state/storage';
import type { ElementType, Rarity, SaveData } from '../types';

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

/** 14 Soul Card Master inspired Arcane Synthesis Recipes across all 6 elements. */
export const ARCANE_RECIPES: ArcaneRecipe[] = [
  // 🔥 Fire
  {
    id: 'rec_phoenix',
    name: '불사조 만들기',
    el: 'fire',
    ingredients: [
      { baseCardId: 'f_imp', count: 1 },
      { baseCardId: 'f_mage', count: 1 },
    ],
    goldCost: 60,
    outputBaseId: 'f_phoenix',
    outputGrade: 3,
    tagline: '불씨와 비전 화염을 모아 희귀 불사조를 깨워요',
  },
  {
    id: 'rec_bahamut',
    name: '바하무트 만들기',
    el: 'fire',
    ingredients: [
      { baseCardId: 'f_knight', count: 1 },
      { baseCardId: 'f_phoenix', count: 1 },
    ],
    goldCost: 120,
    outputBaseId: 'f_dragon',
    outputGrade: 3,
    tagline: '홍련의 창과 불사조의 날개로 고대 용왕을 만들어요',
  },

  // ☾ Dark / Undead
  {
    id: 'rec_reaper',
    name: '영혼 수확자 만들기',
    el: 'dark',
    ingredients: [
      { baseCardId: 'd_skeleton', count: 1 },
      { baseCardId: 'd_vampire', count: 1 },
    ],
    goldCost: 60,
    outputBaseId: 'd_reaper',
    outputGrade: 3,
    tagline: '불사의 백골과 진홍의 피로 영혼 수확자를 불러요',
  },
  {
    id: 'rec_lucifer',
    name: '루시퍼 만들기',
    el: 'dark',
    ingredients: [
      { baseCardId: 'd_reaper', count: 1 },
      { baseCardId: 'd_skeleton', count: 1 },
    ],
    goldCost: 120,
    outputBaseId: 'd_demon',
    outputGrade: 3,
    tagline: '사신과 백골 군단의 서약으로 타락 군주를 만들어요',
  },

  // ❄️ Water / Deep Sea
  {
    id: 'rec_lancer',
    name: '해일 창기사 서약식',
    el: 'water',
    ingredients: [
      { baseCardId: 'w_crab', count: 1 },
      { baseCardId: 'w_siren', count: 1 },
    ],
    goldCost: 60,
    outputBaseId: 'w_knight',
    outputGrade: 3,
    tagline: '빙갑 등딱지와 세이렌의 조류로 해일 창기사를 만들어요',
  },
  {
    id: 'rec_leviathan',
    name: '심연룡 레비아탄 해일식',
    el: 'water',
    ingredients: [
      { baseCardId: 'w_knight', count: 1 },
      { baseCardId: 'w_glacier', count: 1 },
    ],
    goldCost: 120,
    outputBaseId: 'w_leviathan',
    outputGrade: 3,
    tagline: '해일 창과 만년설 거석을 바쳐 심해의 주인을 깨워요',
  },

  // ✦ Light / Heaven
  {
    id: 'rec_valkyrie',
    name: '천상 발키리 임명식',
    el: 'light',
    ingredients: [
      { baseCardId: 'l_cleric', count: 1 },
      { baseCardId: 'l_griffin', count: 1 },
    ],
    goldCost: 60,
    outputBaseId: 'l_valkyrie',
    outputGrade: 3,
    tagline: '신전의 기도와 황금 날개로 전장의 발키리를 만들어요',
  },
  {
    id: 'rec_michael',
    name: '대천사 미카엘 성역식',
    el: 'light',
    ingredients: [
      { baseCardId: 'l_paladin', count: 1 },
      { baseCardId: 'l_valkyrie', count: 1 },
    ],
    goldCost: 120,
    outputBaseId: 'l_seraph',
    outputGrade: 3,
    tagline: '성기사와 발키리의 성광을 모아 대천사를 불러요',
  },

  // 🌿 Forest / Grove
  {
    id: 'rec_beast',
    name: '야수 군주의 포효식',
    el: 'forest',
    ingredients: [
      { baseCardId: 'g_sprout', count: 1 },
      { baseCardId: 'g_shroom', count: 1 },
    ],
    goldCost: 60,
    outputBaseId: 'g_beast',
    outputGrade: 3,
    tagline: '숲의 새싹과 포자의 야성을 모아 야수 군주를 부릅니다',
  },
  {
    id: 'rec_treant',
    name: '고대 세계수 각성식',
    el: 'forest',
    ingredients: [
      { baseCardId: 'g_golem', count: 1 },
      { baseCardId: 'g_beast', count: 1 },
    ],
    goldCost: 120,
    outputBaseId: 'g_treant',
    outputGrade: 3,
    tagline: '수호 거석과 숲의 왕기가 하나로 뭉쳐 세계수가 깨어납니다',
  },

  // ◈ Tactical Spell & Trap Masterworks
  {
    id: 'rec_counter',
    name: '절대 마법 무효화 비전',
    el: 'water',
    ingredients: [
      { baseCardId: 'w_icebolt', count: 1 },
      { baseCardId: 'w_trap_ice', count: 1 },
    ],
    goldCost: 50,
    outputBaseId: 'w_trap_counter',
    outputGrade: 3,
    tagline: '냉기 창과 빙결 덫을 엮어 주문을 되받아치는 비전을 짭니다',
  },
  {
    id: 'rec_mirror',
    name: '성광의 거울 만들기',
    el: 'light',
    ingredients: [
      { baseCardId: 'l_ray', count: 1 },
      { baseCardId: 'l_wisp', count: 1 },
    ],
    goldCost: 50,
    outputBaseId: 'l_trap_mirror',
    outputGrade: 3,
    tagline: '심판의 빛과 위습을 응축해 공격을 반사하는 거울을 빚습니다',
  },
  {
    id: 'rec_destroy',
    name: '사신의 선고 만들기',
    el: 'dark',
    ingredients: [
      { baseCardId: 'd_drain', count: 1 },
      { baseCardId: 'd_trap_curse', count: 1 },
    ],
    goldCost: 60,
    outputBaseId: 'd_destroy',
    outputGrade: 3,
    tagline: '영혼 흡수와 저주로 강한 마법을 만들어요',
  },
  {
    id: 'rec_nova',
    name: '종말의 파동 만들기',
    el: 'neutral',
    ingredients: [
      { baseCardId: 'n_merc', count: 1 },
      { baseCardId: 'n_scroll', count: 1 },
    ],
    goldCost: 70,
    outputBaseId: 'n_nova',
    outputGrade: 3,
    tagline: '고대의 두루마리에 전장의 마력을 불어넣어 광역 파동을 만들어요',
  },
];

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

  if (outputOwned >= MAX_COPIES) {
    return { recipe, outputCardId, outputOwned, ingredients, canCraft: false, reason: '해당 등급 최대 보유(3/3)' };
  }
  const missingIng = ingredients.find(i => !i.ok);
  if (missingIng) {
    const cName = getCard(missingIng.baseCardId).name;
    let reason = `${cName} 재료 부족`;
    if (missingIng.totalOwned >= missingIng.needed) {
      const unblockedByDeck = missingIng.totalOwned - missingIng.deckLocked;
      reason =
        missingIng.userLocked > 0 && unblockedByDeck >= missingIng.needed
          ? '쓸 수 있는 재료 카드가 모자라요'
          : `${cName}: 덱 편성 보호 중 (여분 필요)`;
    }
    return { recipe, outputCardId, outputOwned, ingredients, canCraft: false, reason };
  }
  const delta: Record<string, number> = { [outputCardId]: 1 };
  for (const ing of ingredients) {
    for (const pick of ing.picks) {
      delta[pick.cardId] = (delta[pick.cardId] ?? 0) - pick.count;
    }
  }
  if (!preservesPlayableDeck(save, delta)) {
    return { recipe, outputCardId, outputOwned, ingredients, canCraft: false, reason: MIN_DECK_SOFTLOCK_MSG };
  }
  if (save.gold < recipe.goldCost) {
    return { recipe, outputCardId, outputOwned, ingredients, canCraft: false, reason: `골드 부족 (${recipe.goldCost} G)` };
  }
  return { recipe, outputCardId, outputOwned, ingredients, canCraft: true };
}

export function executeArcaneRecipe(
  save: SaveData,
  recipeId: string
): { ok: boolean; outputCardId?: string; reason?: string } {
  const recipe = ARCANE_RECIPES.find(r => r.id === recipeId);
  if (!recipe) return { ok: false, reason: '존재하지 않는 연성식입니다.' };
  const status = getRecipeStatus(save, recipe);
  if (!status.canCraft) return { ok: false, reason: status.reason };

  for (const ing of status.ingredients) {
    for (const pick of ing.picks) {
      save.collection[pick.cardId] = Math.max(0, (save.collection[pick.cardId] ?? 0) - pick.count);
      if (save.collection[pick.cardId] === 0) delete save.collection[pick.cardId];
    }
  }
  save.gold -= recipe.goldCost;
  recordMissionStat(save, 'crafts', 1);
  grantCardsToSave(save, [status.outputCardId]);
  return { ok: true, outputCardId: status.outputCardId };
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
    autoUpgradesDeck: (canFree3 ? check3.upgradesDeck : check2.upgradesDeck),
    reason,
  };
}

export function executeGradeAscension(
  save: SaveData,
  sourceCardId: string,
  mode: 'gold2' | 'free3' = 'gold2'
): { ok: boolean; targetCardId?: string; upgradedDecks?: number; reason?: string } {
  const st = getAscensionStatus(save, sourceCardId);
  if (!st) return { ok: false, reason: '전설 등급은 더 이상 승급할 수 없습니다.' };

  const useFree3 = mode === 'free3';
  if (useFree3 && !st.canFree3) return { ok: false, reason: '무료 승급에는 여분 포함 3장이 필요합니다.' };
  if (!useFree3 && !st.canGold2) return { ok: false, reason: st.reason ?? '승급 조건을 만족하지 않습니다.' };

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
  { id: 'ms_45', title: '카드 박사', reqLabel: '도감 52종', desc: '카드 52종 모으기', kind: 'species', target: 52, rewardGold: 500, bonusCardId: 'l_valkyrie~3' },
  { id: 'ms_60', title: '도감 완성', reqLabel: '도감 60종', desc: '카드 60종 모두 모으기', kind: 'species', target: 60, rewardGold: 1000, bonusCardId: 'f_dragon~4' },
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
  if (!ms) return { ok: false, rewardGold: 0, reason: '존재하지 않는 보상입니다.' };
  const claimed = save.claimedMilestones ?? [];
  if (claimed.includes(ms.id)) return { ok: false, rewardGold: 0, reason: '이미 수령한 보상입니다.' };

  const prog = getCollectionProgress(save);
  if (getMilestoneProgressValue(ms, prog) < ms.target) {
    return { ok: false, rewardGold: 0, reason: '아직 달성 조건에 도달하지 못했습니다.' };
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
}

export function getCardSourceGuide(cardId: string): CardSourceGuide {
  const bId = baseId(cardId);
  const c = getCard(bId);
  const matchingPacks = SHOP_PACKS.filter(pk => !pk.element || pk.element === c.el || c.el === 'neutral').map(pk => pk.name);
  const craftRecipe = ARCANE_RECIPES.find(r => r.outputBaseId === bId);
  const usedInRecipes = ARCANE_RECIPES.filter(r => r.ingredients.some(i => i.baseCardId === bId));
  return {
    packNames: matchingPacks.slice(0, 3),
    craftRecipe,
    usedInRecipes,
  };
}

export function elementLabelOf(el: ElementType): string {
  return ELEMENTS[el].name;
}

// =========================================================================
// v3.0 3-CARD RANDOM SYNTHESIS (55/40/5% · Mixed 80/20% · 10-Try Pity · Same-Card & Same-Element Lock!)
// =========================================================================

export const RANDOM_CRAFT_GOLD_COST: Record<Grade, number> = {
  1: 30,
  2: 65,
  3: 120,
  4: 220,
  5: 300,
};

export const CRAFT_PITY_LIMIT = 10;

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
  pityCount: number;
  pityGuaranteed: boolean;
  goldCost: number;
  odds: { grade: Grade; pct: number }[];
  bonuses: string[];
}

export function previewRandomCraft3(save: SaveData, slotCardIds: string[]): RandomCraftPreview {
  const pityCount = save.craftPityCount ?? 0;
  if (slotCardIds.length !== 3) {
    return {
      validCount: false,
      canExecute: false,
      reason: `카드 3장을 올려 주세요 (${slotCardIds.length}/3)`,
      minGrade: 1,
      allSameGrade: false,
      allLegend: false,
      allSameBase: false,
      allSameElement: false,
      pityCount,
      pityGuaranteed: false,
      goldCost: 0,
      odds: [],
      bonuses: [],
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
        minGrade: 1,
        allSameGrade: false,
        allLegend: false,
        allSameBase: false,
        allSameElement: false,
        pityCount,
        pityGuaranteed: false,
        goldCost: 0,
        odds: [],
        bonuses: [],
      };
    }
  }

  const grades = slotCardIds.map(gradeOf);
  const minGrade = Math.min(...grades) as Grade;
  const allSameGrade = grades[0] === grades[1] && grades[1] === grades[2];
  const allLegend = allSameGrade && minGrade === 5;
  const bases = slotCardIds.map(baseId);
  const allSameBase = !allLegend && bases[0] === bases[1] && bases[1] === bases[2];
  const els = slotCardIds.map(id => getCard(id).el);
  const allSameElement = els[0] === els[1] && els[1] === els[2];
  const pityGuaranteed = allSameGrade && minGrade < 5 && pityCount >= CRAFT_PITY_LIMIT - 1;
  const goldCost = RANDOM_CRAFT_GOLD_COST[minGrade];

  const odds: { grade: Grade; pct: number }[] = [];
  if (allLegend) {
    odds.push({ grade: 5, pct: 100 });
  } else if (pityGuaranteed) {
    odds.push({ grade: Math.min(5, minGrade + 1) as Grade, pct: 100 });
  } else if (allSameBase) {
    // Three copies of one card always climb: spending three to get the same card back felt like a loss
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
      // Grade 4 x 3 -> 55% Heroic (g4), 45% Mythic (g5)
      odds.push({ grade: 4, pct: 55 }, { grade: 5, pct: 45 });
    }
  } else {
    // Mixed grades -> 80% minGrade, 20% minGrade + 1
    const up = Math.min(5, minGrade + 1) as Grade;
    if (up === minGrade) odds.push({ grade: minGrade, pct: 100 });
    else odds.push({ grade: minGrade, pct: 80 }, { grade: up, pct: 20 });
  }

  const bonuses: string[] = [];
  if (pityGuaranteed) bonuses.push(`10회 천장 발동 · ${GRADE_NAMES[Math.min(5, minGrade + 1) as Grade]} 확정!`);
  if (allLegend) bonuses.push('전설 3장 재조합 · 새로운 전설 카드 확정!');
  if (allSameBase) bonuses.push(`같은 카드 세 장: ${getCard(bases[0]).name} 등급이 꼭 올라요`);
  else if (allSameElement) bonuses.push(`${ELEMENTS[els[0]].name} 속성 출현 고정 보너스!`);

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
      pityCount,
      pityGuaranteed,
      goldCost,
      odds,
      bonuses,
    };
  }

  const canExecute = save.gold >= goldCost;
  return {
    validCount: true,
    canExecute,
    reason: canExecute ? undefined : `골드가 부족합니다 (필요 ${goldCost} G)`,
    minGrade,
    allSameGrade,
    allLegend,
    allSameBase,
    fixedBaseId: allSameBase ? bases[0] : undefined,
    allSameElement,
    fixedElement: allSameElement ? els[0] : undefined,
    pityCount,
    pityGuaranteed,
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
  reason?: string;
} {
  const prev = previewRandomCraft3(save, slotCardIds);
  if (!prev.canExecute) {
    return { ok: false, reason: prev.reason ?? '조합 조건을 만족하지 않습니다.' };
  }

  // Consume the 3 cards
  for (const id of slotCardIds) {
    const cur = save.collection[id] ?? 0;
    if (cur <= 1) delete save.collection[id];
    else save.collection[id] = cur - 1;
  }
  save.gold -= prev.goldCost;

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

  // Update 10-try same-grade upgrade pity counter
  if (prev.allSameGrade && prev.minGrade < 5) {
    if (outGrade > prev.minGrade) {
      save.craftPityCount = 0;
    } else {
      save.craftPityCount = (save.craftPityCount ?? 0) + 1;
    }
  }

  // Choose output base card species
  let outBaseId: string;
  if (prev.fixedBaseId) {
    outBaseId = prev.fixedBaseId;
  } else {
    let pool = COLLECTIBLE_CARDS.slice();
    if (prev.fixedElement) {
      const elMatches = pool.filter(c => c.el === prev.fixedElement);
      if (elMatches.length > 0) pool = elMatches;
    }
    // Never hand back one of the cards that went in
    const inputBases = new Set(slotCardIds.map(baseId));
    const diff = pool.filter(c => !inputBases.has(c.id));
    if (diff.length > 0) pool = diff;
    // Weight slightly by rarity so UR stays exciting while all cards can emerge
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
// v3.0 DUPLICATE CARD SELL SHOP (Gold Only · Auto-Protects Decks, g5 Mythics & Locked Cards)
// =========================================================================

const BASE_SELL_GOLD: Record<Rarity, number> = {
  N: 4,
  R: 12,
  SR: 30,
  UR: 90,
};

const GRADE_SELL_MULT: Record<Grade, number> = {
  1: 1,
  2: 1.6,
  3: 2.5,
  4: 4,
  5: 6.5,
};

export function getCardSellPrice(cardId: string): number {
  const c = getCard(cardId);
  const g = gradeOf(cardId);
  return Math.max(1, Math.round(BASE_SELL_GOLD[c.rarity] * GRADE_SELL_MULT[g]));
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
