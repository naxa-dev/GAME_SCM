import { COLLECTIBLE_CARDS, getCard } from '../data/cards';
import { baseId, gradeOf, GRADES, PACK_ODDS, rollGrade, withGrade } from '../data/grades';
import { DECK_SIZE, MAX_COPIES, PackDef, STARTER_COLLECTION, STARTER_DECK, STARTER_DECK_SPIRIT, STARTER_DECK_UNDEAD } from '../data/stages';
import type { ElementType, MasterDef, Rarity, SaveData, Tribe } from '../types';

const STORAGE_KEY = 'soul_card_chronicle_save_v1';

export function createDefaultSave(): SaveData {
  return {
    gold: 250,
    collection: { ...STARTER_COLLECTION },
    decks: [
      { name: '적염 용기사단', masterId: 'kain', cards: STARTER_DECK.slice() },
      { name: '성광 정령수호', masterId: 'sera', cards: STARTER_DECK_SPIRIT.slice() },
      { name: '심연 언데드', masterId: 'nox', cards: STARTER_DECK_UNDEAD.slice() },
    ],
    activeDeckIdx: 0,
    clearedStages: [],
    wins: 0,
    losses: 0,
    soundOn: true,
    tutorialSeen: false,
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const def = createDefaultSave();
    return {
      ...def,
      ...parsed,
      collection: { ...def.collection, ...(parsed.collection ?? {}) },
      decks: Array.isArray(parsed.decks) && parsed.decks.length > 0 ? parsed.decks : def.decks,
      clearedStages: Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [],
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: SaveData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetSave(): SaveData {
  const fresh = createDefaultSave();
  persistSave(fresh);
  return fresh;
}

export function validateDeck(cards: string[], collection: Record<string, number>): { ok: boolean; reason?: string } {
  if (cards.length !== DECK_SIZE) {
    return { ok: false, reason: `덱은 정확히 ${DECK_SIZE}장이어야 합니다. (현재 ${cards.length}장)` };
  }
  const counts: Record<string, number> = {};
  const perCard: Record<string, number> = {};
  let lv1Count = 0;
  for (const id of cards) {
    counts[id] = (counts[id] ?? 0) + 1;
    const owned = collection[id] ?? 0;
    const base = baseId(id);
    perCard[base] = (perCard[base] ?? 0) + 1;
    if (perCard[base] > MAX_COPIES) return { ok: false, reason: `같은 카드는 등급을 합쳐 최대 ${MAX_COPIES}장까지 넣을 수 있습니다.` };
    if (counts[id] > owned) return { ok: false, reason: `보유 수량을 초과한 카드가 있습니다.` };
    const def = getCard(id);
    if (def.type === 'creature' && (def.tier ?? 1) === 1) lv1Count++;
  }
  if (lv1Count < 4) {
    return { ok: false, reason: '초반 전개와 제물을 위해 Lv.1 생물을 최소 4장 이상 넣어주세요.' };
  }
  return { ok: true };
}

export function buildAutoDeck(collection: Record<string, number>, preferEl?: ElementType, preferTribe?: Tribe): string[] {
  const pool: string[] = [];
  for (const c of COLLECTIBLE_CARDS) {
    // Best grades first, three copies of a card in total
    let room = MAX_COPIES;
    for (const g of [...GRADES].reverse()) {
      const id = withGrade(c.id, g);
      for (let i = Math.min(room, collection[id] ?? 0); i > 0; i--, room--) pool.push(id);
    }
  }

  const scoreCard = (id: string) => {
    const c = getCard(id);
    let s = 0;
    if (preferEl && c.el === preferEl) s += 10;
    if (preferTribe && c.tribe === preferTribe) s += 12;
    if (c.el === 'neutral') s += 4;
    if (c.rarity === 'UR') s += 4;
    if (c.rarity === 'SR') s += 3;
    if (c.rarity === 'R') s += 2;
    return s + (gradeOf(id) - 1) * 3;
  };

  pool.sort((a, b) => scoreCard(b) - scoreCard(a));

  const pickBy = (pred: (id: string) => boolean, limit: number, out: string[]) => {
    for (let i = 0; i < pool.length && limit > 0; i++) {
      const id = pool[i];
      if (!pred(id)) continue;
      out.push(id);
      pool.splice(i, 1);
      i--;
      limit--;
    }
  };

  const deck: string[] = [];
  // Target balanced Soul Card Master curve: 10 Lv.1, 5 Lv.2, 2 Lv.3, 3 Spells, 2 Traps, 2 Lands
  pickBy(id => getCard(id).type === 'creature' && getCard(id).tier === 1, 10, deck);
  pickBy(id => getCard(id).type === 'creature' && getCard(id).tier === 2, 5, deck);
  pickBy(id => getCard(id).type === 'creature' && getCard(id).tier === 3, 2, deck);
  pickBy(id => getCard(id).type === 'trap', 3, deck);
  pickBy(id => getCard(id).type === 'land', 2, deck);
  pickBy(id => getCard(id).type === 'spell', 2, deck);
  // Fill remaining
  pickBy(() => true, DECK_SIZE - deck.length, deck);

  return deck.slice(0, DECK_SIZE);
}

export function openCardPack(pack: PackDef, rng: () => number = Math.random): string[] {
  const candidates = COLLECTIBLE_CARDS.filter(c => {
    if (!pack.element) return true;
    return c.el === pack.element || c.el === 'neutral';
  });

  const byRarity = (r: Rarity) => candidates.filter(c => c.rarity === r);
  const pickOne = (arr: typeof candidates) => {
    const src = arr.length > 0 ? arr : candidates;
    return src[Math.floor(rng() * src.length)].id;
  };

  const results: string[] = [];
  const isRoyal = pack.guaranteedRarity === 'SR';

  for (let i = 0; i < pack.count; i++) {
    const isLast = i === pack.count - 1;
    const roll = rng();
    if (isLast && pack.guaranteedRarity === 'SR') {
      results.push(roll < 0.35 ? pickOne(byRarity('UR')) : pickOne(byRarity('SR')));
    } else if (isLast && pack.guaranteedRarity === 'R') {
      if (roll < 0.12) results.push(pickOne(byRarity('UR')));
      else if (roll < 0.42) results.push(pickOne(byRarity('SR')));
      else results.push(pickOne(byRarity('R')));
    } else if (isRoyal) {
      if (roll < 0.14) results.push(pickOne(byRarity('UR')));
      else if (roll < 0.42) results.push(pickOne(byRarity('SR')));
      else if (roll < 0.80) results.push(pickOne(byRarity('R')));
      else results.push(pickOne(byRarity('N')));
    } else {
      if (roll < 0.05) results.push(pickOne(byRarity('UR')));
      else if (roll < 0.22) results.push(pickOne(byRarity('SR')));
      else if (roll < 0.58) results.push(pickOne(byRarity('R')));
      else results.push(pickOne(byRarity('N')));
    }
  }
  const odds = isRoyal ? PACK_ODDS.royal : PACK_ODDS.basic;
  return results.map((id, i) => withGrade(id, rollGrade(odds, rng, i === results.length - 1 ? (isRoyal ? 3 : 2) : 1)));
}

export function grantCardsToSave(save: SaveData, cardIds: string[]): { newCards: string[]; refundGold: number } {
  const newCards: string[] = [];
  let refundGold = 0;
  for (const id of cardIds) {
    const cur = save.collection[id] ?? 0;
    if (cur === 0) newCards.push(id);
    if (cur < MAX_COPIES) {
      save.collection[id] = cur + 1;
    } else {
      const r = getCard(id).rarity;
      refundGold += (r === 'UR' ? 80 : r === 'SR' ? 40 : r === 'R' ? 20 : 10) + (gradeOf(id) - 1) * 20;
    }
  }
  save.gold += refundGold;
  persistSave(save);
  return { newCards, refundGold };
}

export function getActiveDeck(save: SaveData): { name: string; masterId: MasterDef['id']; cards: string[] } {
  return save.decks[save.activeDeckIdx] ?? save.decks[0];
}
