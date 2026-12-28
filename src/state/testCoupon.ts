import type { SaveData } from '../types';
import { TEST_ADS } from './platformServices';
import { persistSave } from './storage';

/** Testers' coupon (12/28): only in development and test builds. The release build has neither the box nor the code. */
export const COUPONS_OPEN: boolean = TEST_ADS;
const COUPONS: Record<string, { gems: number; gold: number }> = TEST_ADS ? { naxa1234: { gems: 10000, gold: 10000 } } : {};

/** Takes a code as typed (spaces and capitals do not matter). For testing it may be used again and again. */
export function redeemCoupon(save: SaveData, typed: string): { ok: true; gems: number; gold: number } | { ok: false; reason: string } {
  const code = typed.replace(/\s/g, '').toLowerCase();
  if (!code) return { ok: false, reason: '쿠폰 번호를 넣어 주세요' };
  const got = Object.prototype.hasOwnProperty.call(COUPONS, code) ? COUPONS[code] : undefined;
  if (!got) return { ok: false, reason: '없는 쿠폰이에요. 번호를 다시 확인해 주세요' };
  save.gems = (save.gems ?? 0) + got.gems;
  save.gold += got.gold;
  persistSave(save);
  return { ok: true, ...got };
}
