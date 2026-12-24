import type { RewardedAdPlacement, SaveData } from '../types';

export type { RewardedAdPlacement };

const CHECKSUM_SALT = 'CARD_ROAD_V3_OBSIDIAN_SEAL_2026';

/** Dual 32-bit FNV-1a + DJB2 deterministic hex checksum for local save integrity & backup codes. */
export function computeSaveChecksum(canonicalJson: string): string {
  const input = `${CHECKSUM_SALT}::${canonicalJson}`;
  let fnv = 0x811c9dc5;
  let djb = 5381;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    fnv ^= code;
    fnv = Math.imul(fnv, 0x01000193) >>> 0;
    djb = ((djb << 5) + djb + code) >>> 0;
  }
  return `v3-${fnv.toString(16).padStart(8, '0')}-${djb.toString(16).padStart(8, '0')}`;
}

export function stripChecksumAndStringify(save: SaveData): string {
  const copy: Partial<SaveData> = { ...save };
  delete copy.saveChecksum;
  return JSON.stringify(copy);
}

export function stampSaveChecksum(save: SaveData): string {
  const sig = computeSaveChecksum(stripChecksumAndStringify(save));
  save.saveChecksum = sig;
  return sig;
}

export function verifySaveChecksum(save: Partial<SaveData>): { valid: boolean; legacy: boolean } {
  if (!save || typeof save !== 'object') return { valid: false, legacy: false };
  if (typeof save.saveChecksum !== 'string' || !save.saveChecksum.trim()) {
    return { valid: true, legacy: true };
  }
  const copy: Partial<SaveData> = { ...save };
  const expected = copy.saveChecksum!.trim();
  delete copy.saveChecksum;
  const actual = computeSaveChecksum(JSON.stringify(copy));
  return { valid: actual === expected, legacy: false };
}

/** Encodes a checksum-verified local backup string for manual backup before Google Play Games binding. */
export function exportVerifiedBackupCode(save: SaveData): string {
  const cleanJson = stripChecksumAndStringify(save);
  const sig = computeSaveChecksum(cleanJson);
  const envelope = JSON.stringify({ v: 3, sig, data: JSON.parse(cleanJson) });
  const bytes = new TextEncoder().encode(envelope);
  let bin = '';
  bytes.forEach(b => {
    bin += String.fromCharCode(b);
  });
  return `CR3_${btoa(bin)}`;
}

/** A real code is a few KB; anything past this is not a record of this game and would not fit the device's storage */
export const MAX_BACKUP_CODE_LENGTH = 200_000;

/**
 * Normalizes a pasted CR3_ code (line breaks, spaces, URL-safe letters, a lower-case prefix) and verifies its checksum.
 * The reason is said in the player's words: what went wrong and what to do about it.
 */
export function importVerifiedBackupCode(code: string): { ok: boolean; data?: Partial<SaveData>; reason?: string } {
  try {
    if (typeof code !== 'string') return { ok: false, reason: '옮기기 코드를 붙여 넣어 주세요' };
    const compact = code.trim().replace(/\s+/g, '');
    if (!compact) return { ok: false, reason: '옮기기 코드를 붙여 넣어 주세요' };
    if (compact.length > MAX_BACKUP_CODE_LENGTH) return { ok: false, reason: '이 게임의 옮기기 코드가 아니에요. 다시 복사해 주세요' };
    if (!/^cr3_/i.test(compact)) return { ok: false, reason: '옮기기 코드가 아니에요. CR3_로 시작하는 코드를 처음부터 끝까지 복사해 주세요' };
    let payload = compact.slice(4);
    if (!payload || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(payload)) {
      return { ok: false, reason: '코드에 다른 글자가 섞였어요. 다시 복사해 주세요' };
    }
    payload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const mod = payload.length % 4;
    if (mod === 1) return { ok: false, reason: '코드가 중간에 잘린 것 같아요. 전체를 다시 복사해 주세요' };
    if (mod > 0) payload = payload.padEnd(payload.length + (4 - mod), '=');

    const bin = atob(payload);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    let parsed: { v?: unknown; sig?: unknown; data?: unknown };
    try {
      parsed = JSON.parse(new TextDecoder().decode(bytes)) as typeof parsed;
    } catch {
      return { ok: false, reason: '코드 일부가 바뀌었거나 잘렸어요. 전체를 다시 복사해 주세요' };
    }
    if (!parsed || parsed.v !== 3 || typeof parsed.sig !== 'string' || !parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
      return { ok: false, reason: '다른 버전이거나 망가진 코드예요' };
    }
    // A checksum, not a lock: it finds a code changed by accident (a slip of the finger, a cut), not a forged one
    if (computeSaveChecksum(JSON.stringify(parsed.data)) !== parsed.sig) {
      return { ok: false, reason: '코드 일부가 바뀌었거나 망가졌어요. 원래 기기에서 다시 만들어 주세요' };
    }
    return { ok: true, data: parsed.data as Partial<SaveData> };
  } catch {
    return { ok: false, reason: '코드를 읽을 수 없어요. 다시 복사해 주세요' };
  }
}

/** Copies a code without throwing where the clipboard is not allowed */
export async function copyBackupCodeToClipboard(code: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code);
      return true;
    }
  } catch {
    // Fall through to false when clipboard permission is unavailable
  }
  return false;
}

// =========================================================================
// CAPACITOR NATIVE PLUGIN INTERFACES (AdMob · Google Play Billing · Play Games Cloud)
// =========================================================================

/**
 * AdMob ids for the Android app. Every rewarded placement shares one rewarded unit.
 * Development and test builds (`npm run android`) use Google's sample unit, so no real ad is
 * ever clicked while testing; only the release build (`npm run android:release`) shows real ads.
 */
export const TEST_ADS = import.meta.env.DEV || import.meta.env.MODE === 'testads';

export const ADMOB_IDS = {
  /** From AdMob, App settings: the id with "~". Android also reads it from AndroidManifest.xml. */
  appId: 'ca-app-pub-7090845684640158~9267429899',
  rewarded: TEST_ADS ? 'ca-app-pub-3940256099942544/5224354917' : 'ca-app-pub-7090845684640158/8361542338',
} as const;

/** Gems one store gift ad gives: the screen's words are made from this */
export const AD_REWARD_GEMS = 100;

/** One ad opens battle double speed for this long. */
export const SPEED_BOOST_MS = 30 * 60 * 1000;

export const DAILY_AD_LIMITS: Record<RewardedAdPlacement, { maxPerDay: number; label: string; rewardDesc: string }> = {
  gems: { maxPerDay: 1, label: '오늘의 무료 보석', rewardDesc: `하루 한 번 보석 ${AD_REWARD_GEMS}개` },
  freePull: { maxPerDay: 3, label: '오늘의 무료 카드', rewardDesc: '상시 소환 1회' },
  doubleReward: { maxPerDay: 5, label: '전투 승리 보상 2배', rewardDesc: '스테이지 클리어 골드 2배' },
  revive: { maxPerDay: 2, label: '패배 시 영혼 부활', rewardDesc: '해당 전투 마스터 체력 회복 후 속행' },
  speedBoost: { maxPerDay: 3, label: '전투 2배속', rewardDesc: '30분 동안 전투 2배속' },
  candleRelight: { maxPerDay: 1, label: '광고 보고 촛불 되살리기', rewardDesc: '끊어진 오늘의 촛불 연속 기록 복구 (하루 한 번)' },
};

export function todayDateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** ISO-8601 week key (`YYYY-Www`) computed from local calendar date for weekly mission resets. */
export function weekDateKey(d: Date = new Date()): string {
  const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/** Days from one YYYY-MM-DD key to another (b - a) */
function dayGap(a: string, b: string): number {
  const t = (k: string) => Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)));
  return Math.round((t(b) - t(a)) / 86400000);
}

/**
 * The saved gift day is a little ahead of the device's (the clock was set back): the gifts wait for it.
 * A day more than two ahead came from a clock that was set far forward and then corrected,
 * so it no longer counts: waiting a year for the next gift would punish the fix.
 */
export function dailyAdsClockBack(save: SaveData, now: Date = new Date()): boolean {
  const date = save.dailyAds?.date;
  if (!date) return false;
  const gap = dayGap(todayDateKey(now), date);
  return gap > 0 && gap <= 2;
}

/** Resets daily ad counters only when the calendar date advances forward (clock-rollback safe). */
export function ensureFreshDailyAds(
  save: SaveData,
  now: Date = new Date()
): NonNullable<SaveData['dailyAds']> {
  const today = todayDateKey(now);
  const cur = save.dailyAds;
  // A day far ahead (a clock set forward, then fixed) moves to today but keeps what was used,
  // so swinging the clock back and forth never opens the day's limits again
  if (cur && cur.date && dayGap(today, cur.date) > 2) {
    cur.date = today;
    if (cur.candleRelight === undefined) cur.candleRelight = 0;
    return cur;
  }
  if (!cur || !cur.date || today > cur.date) {
    const fresh = {
      date: today,
      gems: 0,
      freePull: 0,
      doubleReward: 0,
      revive: 0,
      speedBoost: 0,
      candleRelight: 0,
    };
    save.dailyAds = fresh;
    return fresh;
  }
  if (cur.candleRelight === undefined) cur.candleRelight = 0;
  return cur;
}

/** Returns remaining daily rewarded-ad uses for a given AdMob placement (0 on clock rollback). */
export function getRemainingDailyAdCount(
  save: SaveData,
  placement: RewardedAdPlacement,
  now: Date = new Date()
): number {
  const max = DAILY_AD_LIMITS[placement].maxPerDay;
  const today = todayDateKey(now);
  const ads = save.dailyAds;
  if (!ads || !ads.date || today > ads.date) return max;
  // Far ahead counts as today, with what was used kept (see ensureFreshDailyAds)
  if (today < ads.date && dayGap(today, ads.date) <= 2) return 0;
  const used = ads[placement] ?? 0;
  return Math.max(0, max - used);
}

/**
 * Milliseconds of ad-earned double speed left. A deadline further away than one boost
 * means the clock was turned back, so it counts as spent.
 */
export function speedBoostLeftMs(save: SaveData, now: number = Date.now()): number {
  const until = save.speedBoostUntil ?? 0;
  const left = until - now;
  if (left <= 0 || left > SPEED_BOOST_MS) return 0;
  return left;
}
