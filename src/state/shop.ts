import { COLLECTIBLE_CARDS } from '../data/cards';
import { withGrade } from '../data/grades';
import type { SaveData } from '../types';
import { grantCardsToSave, persistSave } from './storage';

/** What the player can buy with money. Prices are what Google Play shows; ids must match the Play Console. */
export type ProductKind = 'starter' | 'gems' | 'pass';

export interface ShopProduct {
  sku: string;
  kind: ProductKind;
  name: string;
  /** Won, as shown before the store gives its own localised price */
  price: number;
  gems?: number;
  gold?: number;
  /** One card of 희귀 grade or better */
  card?: boolean;
  /** Can be bought once per account */
  once?: boolean;
}

export const SHOP_PRODUCTS: ShopProduct[] = [
  { sku: 'cr_starter', kind: 'starter', name: '첫 구매 꾸러미', price: 1200, gems: 300, gold: 1000, card: true, once: true },
  { sku: 'cr_gems_300', kind: 'gems', name: '보석 300개', price: 3300, gems: 300 },
  { sku: 'cr_gems_1000', kind: 'gems', name: '보석 1,000개', price: 11000, gems: 1000 },
  { sku: 'cr_gems_3200', kind: 'gems', name: '보석 3,200개', price: 33000, gems: 3200 },
  { sku: 'cr_premium', kind: 'pass', name: '프리미엄 패스', price: 9900, once: true },
];

/** Gold for gems: the bigger trades give a little more gold per gem */
export const GOLD_TRADES: { gems: number; gold: number }[] = [
  { gems: 50, gold: 400 },
  { gems: 150, gold: 1300 },
  { gems: 400, gold: 3600 },
];

export const won = (n: number) => `₩${n.toLocaleString('ko-KR')}`;

export function getProduct(sku: string): ShopProduct | undefined {
  return SHOP_PRODUCTS.find(p => p.sku === sku);
}

export function hasPremium(save: SaveData): boolean {
  return Boolean(save.purchases?.includes('cr_premium'));
}

/** Products still on sale for this save: one-time ones disappear once bought */
export function productsOnSale(save: SaveData): ShopProduct[] {
  return SHOP_PRODUCTS.filter(p => !(p.once && save.purchases?.includes(p.sku)));
}

/** A random non-boss card at 희귀 (85%) or 영웅 (15%) */
function rollStarterCard(rng: () => number): string {
  const pool = COLLECTIBLE_CARDS.filter(c => c.rarity !== 'UR');
  const base = pool[Math.floor(rng() * pool.length)].id;
  return withGrade(base, rng() < 0.15 ? 4 : 3);
}

/**
 * Hands over what a paid product holds. Call only after the store confirms the payment.
 * A one-time product already owned grants nothing, so a repeated store callback cannot pay twice.
 */
export function grantProduct(
  save: SaveData,
  sku: string,
  rng: () => number = Math.random
): { ok: boolean; reason?: string; gems?: number; gold?: number; cardId?: string } {
  const p = getProduct(sku);
  if (!p) return { ok: false, reason: '없는 상품이에요' };
  if (p.once && save.purchases?.includes(p.sku)) return { ok: false, reason: '이미 산 상품이에요' };
  let cardId: string | undefined;
  if (p.gems) save.gems = (save.gems ?? 0) + p.gems;
  if (p.gold) save.gold += p.gold;
  if (p.card) {
    cardId = rollStarterCard(rng);
    grantCardsToSave(save, [cardId]);
  }
  save.purchases = [...(save.purchases ?? []), p.sku];
  persistSave(save);
  return { ok: true, gems: p.gems, gold: p.gold, cardId };
}

export function tradeGemsForGold(save: SaveData, idx: number): { ok: boolean; reason?: string; gold?: number } {
  const t = GOLD_TRADES[idx];
  if (!t) return { ok: false, reason: '없는 교환이에요' };
  if ((save.gems ?? 0) < t.gems) return { ok: false, reason: `보석이 모자라요 (${t.gems}개 필요)` };
  save.gems = (save.gems ?? 0) - t.gems;
  save.gold += t.gold;
  persistSave(save);
  return { ok: true, gold: t.gold };
}

/**
 * Asks the store to take the payment. Returns true once it is paid.
 * shortcut: Google Play Billing is not connected yet; the dev server pays at once so the flow can be tried,
 * a release build refuses until the billing plugin is added.
 */
export async function requestPayment(sku: string): Promise<{ paid: boolean; reason?: string }> {
  if (!getProduct(sku)) return { paid: false, reason: '없는 상품이에요' };
  if (import.meta.env.DEV) return { paid: true };
  return { paid: false, reason: '결제는 곧 열려요' };
}
