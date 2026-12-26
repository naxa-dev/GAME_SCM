import { factionOf } from '../art/factions';
import { ALL_HEROES, HERO_UNLOCK_STAGE, isHeroOpen } from '../data/heroes';
import { CARD_MAP, COLLECTIBLE_CARDS, ELEMENTS, getCard, MASTERS } from '../data/cards';
import { canRelightDailyCandle, relightDailyCandle } from '../data/daily';
import {
  DEFAULT_MASTER_EQUIP,
  EQUIP_ITEMS,
  PLAIN_EQUIP,
  resolveMasterEquipBonus,
  sanitizeWornGear,
  ownedGearKinds,
} from '../data/equipment';
import { maxHeroLevel } from '../data/heroLevel';
import { baseId, Grade, gradeOf, GRADES, PACK_ODDS, rollGrade, withGrade } from '../data/grades';
import {
  DECK_SIZE,
  MAX_COPIES,
  PackDef,
  STARTER_COLLECTION,
  STARTER_DECK_TACTICAL,
} from '../data/stages';
import {
  getCombinedWorldStars,
  getFeatureUnlockStatus,
  isHardModeActive,
  type RegionStarRewardDef,
  WORLD_REGIONS,
  chestRewardCard,
} from '../data/worldMap';
import {
  AD_REWARD_GEMS,
  dailyAdsClockBack,
  DAILY_AD_LIMITS,
  ensureFreshDailyAds,
  getRemainingDailyAdCount,
  RewardedAdPlacement,
  SPEED_BOOST_MS,
  stampSaveChecksum,
  todayDateKey,
  verifySaveChecksum,
  weekDateKey,
} from './platformServices';
import type { ElementType, MasterDef, MasterStyle, Rarity, SaveData, Tribe } from '../types';

const STORAGE_KEY = 'soul_card_chronicle_save_v1';
const GOOD_KEY = `${STORAGE_KEY}_good`;
const BROKEN_KEY = `${STORAGE_KEY}_broken`;

export const MAX_DECK_SLOTS = 10;

/** Told to the player once when the last save could not be read */
export const loadReport: { note: string } = { note: '' };

/** Surfaces localStorage write failures (quota exceeded / restricted storage) so UI can prompt backup copy */
export const saveErrorState: { failed: boolean; message: string } = { failed: false, message: '' };

function nearDate(d: string, now = new Date()): string {
  const limit = new Date(now);
  limit.setDate(limit.getDate() + 2);
  return d > todayDateKey(limit) ? todayDateKey(now) : d;
}

const texts = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

const count = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : fallback);

function extractOwnedBaseIds(collection: Record<string, number>): string[] {
  const set = new Set<string>();
  for (const [id, cnt] of Object.entries(collection)) {
    if (cnt > 0) set.add(baseId(id));
  }
  return Array.from(set);
}

export function createDefaultSave(): SaveData {
  const collection = { ...STARTER_COLLECTION };
  const save: SaveData = {
    gold: 250,
    gems: 300,
    freeTenPullAvailable: true,
    pityUrCount: 0,
    packPitySr: {},
    collection,
    discoveredCards: extractOwnedBaseIds(collection),
    lockedCards: [],
    decks: [
      { name: '잿빛 다속성 유격대', masterId: 'roan', style: 'A', cards: STARTER_DECK_TACTICAL.slice() },
    ],
    masterStyles: { kain: 'A', sera: 'A', nox: 'A', roan: 'A', erin: 'A', chloe: 'A' },
    chosenStarterMaster: 'roan',
    heroesUnlocked: [],
    activeDeckIdx: 0,
    clearedStages: [],
    claimedMilestones: [],
    masterEquip: {
      kain: { ...DEFAULT_MASTER_EQUIP.kain },
      sera: { ...DEFAULT_MASTER_EQUIP.sera },
      nox: { ...DEFAULT_MASTER_EQUIP.nox },
      roan: { ...DEFAULT_MASTER_EQUIP.roan },
      erin: { ...DEFAULT_MASTER_EQUIP.erin },
      chloe: { ...DEFAULT_MASTER_EQUIP.chloe },
    },
    heroEquip: {},
    missions: {
      stats: { battles: 0, wins: 0, summons: 0, crafts: 0, candles: 0 },
      claimed: [],
      dailyDate: todayDateKey(),
      weekKey: weekDateKey(),
    } as MissionsRuntimeState,
    attendance: {
      daysClaimed: 0,
      lastClaimDate: '',
    },
    dailyAds: {
      date: todayDateKey(),
      gems: 0,
      freePull: 0,
      doubleReward: 0,
      revive: 0,
      speedBoost: 0,
      candleRelight: 0,
    },
    wins: 0,
    losses: 0,
    soundOn: true,
    tutorialSeen: false,
    onboardingSkipped: false,
    stageStars: {},
    regionStarClaims: [],
    worldMode: 'normal',
    hardClearedStages: [],
    hardStageStars: {},
    hardRegionStarClaims: [],
    stageRewardPity: 0,
    seenVnScripts: [],
    vnSpeed: 'normal',
    defaultBattleSpeed: 1,
    ratingPromptHandled: false,
  };
  stampSaveChecksum(save);
  return save;
}

function sanitizeCollection(rawCollection: unknown, fallback: Record<string, number>): Record<string, number> {
  if (!rawCollection || typeof rawCollection !== 'object' || Array.isArray(rawCollection)) {
    return { ...fallback };
  }
  const clean: Record<string, number> = {};
  for (const [rawId, rawCnt] of Object.entries(rawCollection as Record<string, unknown>)) {
    const b = baseId(rawId);
    const g = gradeOf(rawId);
    const cardDef = CARD_MAP[b];
    if (!cardDef || cardDef.tokenOnly || !GRADES.includes(g)) continue;
    const qty = typeof rawCnt === 'number' && Number.isFinite(rawCnt) ? Math.floor(rawCnt) : 0;
    if (qty > 0) {
      const canonId = withGrade(b, g);
      clean[canonId] = (clean[canonId] ?? 0) + qty;
    }
  }
  return clean;
}

function sanitizeDeckCards(rawCards: unknown): string[] {
  if (!Array.isArray(rawCards)) return [];
  const clean: string[] = [];
  for (const id of rawCards) {
    if (typeof id !== 'string') continue;
    const b = baseId(id);
    const g = gradeOf(id);
    const cardDef = CARD_MAP[b];
    if (!cardDef || cardDef.tokenOnly || !GRADES.includes(g)) continue;
    clean.push(withGrade(b, g));
  }
  return clean;
}

function sanitizeStyle(raw: unknown): MasterStyle {
  return raw === 'B' ? 'B' : 'A';
}

// Built on first use: worldMap and this module import each other
/** Stars only for real gates, three true/false each: an edited backup code cannot mint stars or chests */
function cleanStars(raw: unknown): Record<string, [boolean, boolean, boolean]> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, [boolean, boolean, boolean]> = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (WORLD_REGIONS.some(r => r.stages.some(st => st.id === id)) && Array.isArray(v) && v.length === 3 && v.every(x => typeof x === 'boolean')) out[id] = [v[0], v[1], v[2]];
  }
  return out;
}
function cleanLastRegion(raw: unknown): SaveData['lastRegion'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const ok = (x: unknown) => (typeof x === 'string' && WORLD_REGIONS.some(reg => reg.id === x) ? x : undefined);
  return { normal: ok(r.normal), hard: ok(r.hard) };
}

export function normalizeLoadedSave(parsed: Partial<SaveData>): SaveData {
  const def = createDefaultSave();
  const collection = sanitizeCollection(parsed.collection, def.collection);
  const discSet = new Set<string>([
    ...extractOwnedBaseIds(collection),
    ...(Array.isArray(parsed.discoveredCards)
      ? parsed.discoveredCards.filter(x => typeof x === 'string').map(baseId).filter(id => Boolean(CARD_MAP[id] && !CARD_MAP[id].tokenOnly))
      : []),
  ]);
  const today = todayDateKey();
  const rawAds = parsed.dailyAds?.date ? { ...parsed.dailyAds, date: nearDate(String(parsed.dailyAds.date)) } : undefined;
  const dailyAds =
    rawAds && rawAds.date && (rawAds.date === today || today < rawAds.date)
      ? {
          ...def.dailyAds!,
          ...rawAds,
          candleRelight: count(rawAds.candleRelight, 0),
        }
      : { date: today, gems: 0, freePull: 0, doubleReward: 0, revive: 0, speedBoost: 0, candleRelight: 0 };

  const wins = typeof parsed.wins === 'number' && Number.isFinite(parsed.wins) ? Math.max(0, Math.floor(parsed.wins)) : 0;
  const losses = typeof parsed.losses === 'number' && Number.isFinite(parsed.losses) ? Math.max(0, Math.floor(parsed.losses)) : 0;
  const cleared = texts(parsed.clearedStages);

  const legacyExperienced =
    cleared.length > 0 ||
    wins > 0 ||
    Boolean(parsed.tutorialSeen && parsed.onboardingSkipped === undefined && parsed.chosenStarterMaster === undefined);

  const rawMissions = parsed.missions as MissionsRuntimeState | undefined;
  const missionStats = { ...def.missions!.stats, ...(rawMissions?.stats ?? {}) };
  missionStats.battles = Math.max(missionStats.battles ?? 0, wins + losses);
  const missions: MissionsRuntimeState = {
    stats: missionStats,
    claimed: Array.isArray(rawMissions?.claimed) ? rawMissions.claimed.slice() : [],
    ...(typeof rawMissions?.dailyDate === 'string' ? { dailyDate: nearDate(rawMissions.dailyDate) } : {}),
    ...(typeof rawMissions?.weekKey === 'string' ? { weekKey: rawMissions.weekKey > weekDateKey() ? weekDateKey() : rawMissions.weekKey } : {}),
    ...(Array.isArray((rawMissions as { dailyIds?: unknown } | undefined)?.dailyIds)
      ? { dailyIds: ((rawMissions as { dailyIds: unknown[] }).dailyIds).filter((x): x is string => typeof x === 'string').slice(0, 3) }
      : {}),
  };

  const sanitizedDecks =
    Array.isArray(parsed.decks) && parsed.decks.length > 0
      ? parsed.decks.slice(0, MAX_DECK_SLOTS).map((d, idx) => ({
          name:
            typeof d?.name === 'string' && d.name.replace(/[<>&"'`]/g, '').trim()
              ? d.name.replace(/[<>&"'`]/g, '').trim().slice(0, 18)
              : idx === 0
                ? def.decks[0].name
                : `덱 ${idx + 1}`,
          masterId: d?.masterId && ALL_HEROES.includes(d.masterId) ? d.masterId : 'roan',
          style: sanitizeStyle(d?.style),
          // Only a deck over the size (the older 20 to 30 rule) is cut; a short deck stays as the player left it
          cards: sanitizeDeckCards(d?.cards).slice(0, DECK_SIZE),
        }))
      : def.decks;

  const activeDeckIdx = Math.min(count(parsed.activeDeckIdx, 0), sanitizedDecks.length - 1);
  // Gear belongs to one hero. Records from when it was shared keep everything: each hero gets what was owned, tiers included
  const oldGear = parsed as { unlockedEquip?: unknown; equipTiers?: Record<string, unknown> };
  const bought = (raw: unknown) =>
    [...new Set(Array.isArray(raw) ? raw : [])].filter((id): id is string => EQUIP_ITEMS.some(it => it.id === id && it.unlockGold > 0));
  const tiersOf = (raw: unknown) =>
    Object.fromEntries(Object.entries(raw && typeof raw === 'object' ? raw : {}).filter(([id, t]) => EQUIP_ITEMS.some(it => it.id === id) && (t === 2 || t === 3))) as Record<string, 2 | 3>;
  const HEROES = Object.keys(DEFAULT_MASTER_EQUIP) as MasterDef['id'][];
  const heroEquip = Object.fromEntries(HEROES.map(h => [h, bought(parsed.heroEquip ? parsed.heroEquip[h] : oldGear.unlockedEquip)])) as SaveData['heroEquip'];
  const heroEquipTiers = Object.fromEntries(HEROES.map(h => [h, tiersOf(parsed.heroEquip ? parsed.heroEquipTiers?.[h] : oldGear.equipTiers)])) as SaveData['heroEquipTiers'];
  // The plain set was free until 12/24 and every old list named it: only a hero who wears a piece, or raised it, keeps it
  for (const h of HEROES) {
    if (!parsed.heroEquip) heroEquip![h] = heroEquip![h]!.filter(id => !PLAIN_EQUIP.includes(id));
    const kept = PLAIN_EQUIP.filter(id => Object.values(parsed.masterEquip?.[h] ?? {}).includes(id) || heroEquipTiers![h]?.[id]);
    heroEquip![h] = [...new Set([...heroEquip![h]!, ...kept])];
  }
  delete oldGear.unlockedEquip;
  delete oldGear.equipTiers;

  const cleanPackPity: Record<string, number> = {};
  if (parsed.packPitySr && typeof parsed.packPitySr === 'object') {
    for (const [k, v] of Object.entries(parsed.packPitySr)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) cleanPackPity[k] = Math.floor(v);
    }
  }

  const heroesUnlocked = (() => {
    const set = new Set<MasterDef['id']>(
      Array.isArray(parsed.heroesUnlocked) ? parsed.heroesUnlocked.filter(id => ALL_HEROES.includes(id)) : []
    );
    for (const [hid, reqStage] of Object.entries(HERO_UNLOCK_STAGE) as [MasterDef['id'], string][]) {
      if (reqStage && cleared.includes(reqStage)) set.add(hid);
    }
    // Legacy save protection: preserve active deck's Kain/Sera/Nox when player already has progress
    const activeMasterId = sanitizedDecks[activeDeckIdx]?.masterId;
    if (
      (wins > 0 || cleared.length > 0) &&
      (activeMasterId === 'kain' || activeMasterId === 'sera' || activeMasterId === 'nox')
    ) {
      set.add(activeMasterId);
    }
    return Array.isArray(parsed.heroesUnlocked) || set.size > 0 ? Array.from(set) : [];
  })();

  // The craft pity counter is retired; old saves drop it here
  delete (parsed as Record<string, unknown>).craftPityCount;
  // The old weapon grades went away with the look tiers
  delete (parsed as Record<string, unknown>).weaponGrades;
  const merged: SaveData = {
    ...def,
    ...parsed,
    wins,
    losses,
    gold: count(parsed.gold, def.gold),
    gems: count(parsed.gems, def.gems ?? 0),
    activeDeckIdx,
    chosenStarterMaster:
      parsed.chosenStarterMaster && ALL_HEROES.includes(parsed.chosenStarterMaster)
        ? parsed.chosenStarterMaster
        : def.chosenStarterMaster,
    soundOn: parsed.soundOn !== false,
    musicVol: typeof parsed.musicVol === 'number' && Number.isFinite(parsed.musicVol) ? Math.max(0, Math.min(1, parsed.musicVol)) : undefined,
    sfxVol: typeof parsed.sfxVol === 'number' && Number.isFinite(parsed.sfxVol) ? Math.max(0, Math.min(1, parsed.sfxVol)) : undefined,
    pendingLoot: Array.isArray(parsed.pendingLoot) ? sanitizeDeckCards(parsed.pendingLoot) : undefined,
    freeTenPullAvailable:
      typeof parsed.freeTenPullAvailable === 'boolean' ? parsed.freeTenPullAvailable : def.freeTenPullAvailable,
    pityUrCount: count(parsed.pityUrCount, 0),
    packPitySr: cleanPackPity,
    collection,
    discoveredCards: Array.from(discSet),
    codexSeen: Array.isArray(parsed.codexSeen) ? [...new Set(texts(parsed.codexSeen).map(baseId).filter(id => Boolean(CARD_MAP[id] && !CARD_MAP[id].tokenOnly)))] : undefined,
    lockedCards: texts(parsed.lockedCards),
    decks: sanitizedDecks,
    masterStyles: {
      kain: sanitizeStyle(parsed.masterStyles?.kain),
      sera: sanitizeStyle(parsed.masterStyles?.sera),
      nox: sanitizeStyle(parsed.masterStyles?.nox),
      roan: sanitizeStyle(parsed.masterStyles?.roan),
      erin: sanitizeStyle(parsed.masterStyles?.erin),
      chloe: sanitizeStyle(parsed.masterStyles?.chloe),
    },
    clearedStages: cleared,
    duelCardDay: typeof parsed.duelCardDay === 'string' ? nearDate(parsed.duelCardDay) : undefined,
    skirmishRewards:
      parsed.skirmishRewards && typeof parsed.skirmishRewards.day === 'string'
        ? { day: nearDate(parsed.skirmishRewards.day), count: count(parsed.skirmishRewards.count, 0) }
        : undefined,
    goldSummon:
      parsed.goldSummon && typeof parsed.goldSummon.day === 'string'
        ? { day: nearDate(parsed.goldSummon.day), count: count(parsed.goldSummon.count, 0) }
        : undefined,
    storeSeenDay: typeof parsed.storeSeenDay === 'string' ? nearDate(parsed.storeSeenDay) : undefined,
    pendingVn: typeof parsed.pendingVn === 'string' ? parsed.pendingVn : undefined,
    claimedMilestones: [...new Set(texts(parsed.claimedMilestones))],
    // Every worn piece must exist, fit its slot and be owned; anything else becomes an empty slot
    masterEquip: Object.fromEntries(
      HEROES.map(h => [h, sanitizeWornGear(parsed.masterEquip?.[h] ?? DEFAULT_MASTER_EQUIP[h], { heroEquip }, h)])
    ) as SaveData['masterEquip'],
    heroEquip,
    heroEquipTiers,
    missions,
    attendance: parsed.attendance
      ? { daysClaimed: count(parsed.attendance.daysClaimed, 0), lastClaimDate: nearDate(String(parsed.attendance.lastClaimDate ?? '')) }
      : { daysClaimed: 0, lastClaimDate: '' },
    dailyAds,
    speedBoostUntil:
      typeof parsed.speedBoostUntil === 'number' && Number.isFinite(parsed.speedBoostUntil) ? parsed.speedBoostUntil : undefined,
    onboardingSkipped:
      typeof parsed.onboardingSkipped === 'boolean' ? parsed.onboardingSkipped : legacyExperienced,
    tutorialSeen: Boolean(parsed.tutorialSeen || legacyExperienced),
    stageStars: cleanStars(parsed.stageStars),
    lastRegion: cleanLastRegion(parsed.lastRegion),
    regionStarClaims: texts(parsed.regionStarClaims),
    worldMode: parsed.worldMode === 'hard' && cleared.includes('star_5') ? 'hard' : 'normal',
    hardClearedStages: texts(parsed.hardClearedStages),
    hardStageStars: cleanStars(parsed.hardStageStars),
    hardRegionStarClaims: texts(parsed.hardRegionStarClaims),
    stageRewardPity: Math.min(count(parsed.stageRewardPity, 0), 100),
    stageRewardPityHard: Math.min(count(parsed.stageRewardPityHard, 0), 100),
    seenVnScripts: texts(parsed.seenVnScripts),
    heroesUnlocked,
    titles: texts(parsed.titles),
    title: typeof parsed.title === 'string' ? parsed.title.replace(/[<>&"'`]/g, '').slice(0, 20) : undefined,
    dailyCandle:
      parsed.dailyCandle && typeof parsed.dailyCandle === 'object'
        ? {
            lastWonDay: nearDate(String(parsed.dailyCandle.lastWonDay ?? '')),
            streak: count(parsed.dailyCandle.streak, 0),
            best: count(parsed.dailyCandle.best, 0),
            total: count(parsed.dailyCandle.total, 0),
          }
        : undefined,
    heroXp:
      parsed.heroXp && typeof parsed.heroXp === 'object'
        ? {
            kain: count(parsed.heroXp.kain, 0),
            sera: count(parsed.heroXp.sera, 0),
            nox: count(parsed.heroXp.nox, 0),
            roan: count(parsed.heroXp.roan, 0),
            erin: count(parsed.heroXp.erin, 0),
            chloe: count(parsed.heroXp.chloe, 0),
          }
        : undefined,
    tower: parsed.tower && typeof parsed.tower === 'object' ? { best: Math.min(999, count(parsed.tower.best, 0)) } : undefined,
    vnSpeed:
      parsed.vnSpeed === 'fast' || parsed.vnSpeed === 'instant' || parsed.vnSpeed === 'normal'
        ? parsed.vnSpeed
        : 'normal',
    defaultBattleSpeed: parsed.defaultBattleSpeed === 2 ? 2 : 1,
    tapToPlace: parsed.tapToPlace === true,
    ratingPromptHandled: Boolean(parsed.ratingPromptHandled),
    firstCraftGift: parsed.firstCraftGift === 'given' || parsed.firstCraftGift === 'used' ? parsed.firstCraftGift : undefined,
    // The boss pickup summon is gone (user decision 17): an old 'pickup' choice opens on 상시
    lastGemBanner: (() => {
      const b = parsed.lastGemBanner as { kind?: unknown; el?: unknown } | undefined;
      if (!b || typeof b !== 'object') return undefined;
      const el = typeof b.el === 'string' && b.el in ELEMENTS && b.el !== 'neutral' ? (b.el as ElementType) : undefined;
      return { kind: b.kind === 'element' ? 'element' : 'standard', el };
    })(),
  };
  syncMissionPeriods(merged);
  stampSaveChecksum(merged);
  return merged;
}

export function loadSave(): SaveData {
  const read = (key: string): SaveData | null => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (!parsed || typeof parsed !== 'object' || !parsed.collection) return null;
      if (!verifySaveChecksum(parsed).valid) console.warn('[CARD ROAD] Save checksum mismatch detected; re-normalizing state.');
      const save = normalizeLoadedSave(parsed);
      if (key === STORAGE_KEY) localStorage.setItem(GOOD_KEY, raw);
      return save;
    } catch {
      return null;
    }
  };
  const save = read(STORAGE_KEY);
  if (save) return save;
  try {
    const broken = localStorage.getItem(STORAGE_KEY);
    if (!broken) return createDefaultSave();
    localStorage.setItem(BROKEN_KEY, broken);
  } catch {
    return createDefaultSave();
  }
  const back = read(GOOD_KEY);
  loadReport.note = back ? '저장이 망가져서 지난번 기록으로 되돌렸어요' : '저장을 읽지 못해 처음부터 시작해요';
  return back ?? createDefaultSave();
}

/** While a batch runs (한 번에 조합), saves wait and the batch writes once at its end */
let saveDeferred = 0;
export function withDeferredSave<T>(fn: () => T): T {
  saveDeferred++;
  try {
    return fn();
  } finally {
    saveDeferred--;
  }
}

export function persistSave(save: SaveData) {
  if (saveDeferred > 0) return;
  try {
    stampSaveChecksum(save);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    saveErrorState.failed = false;
    saveErrorState.message = '';
  } catch {
    saveErrorState.failed = true;
    saveErrorState.message =
      '저장 공간이 부족해 자동 저장에 실패했어요. 옮기기 코드를 만들어 두세요.';
  }
}

/** Where the record stood before the last import, kept once so the import can be taken back */
export const BEFORE_IMPORT_KEY = `${STORAGE_KEY}_before_import`;

/**
 * "처음부터 다시 하기": every game key on this device goes, the last good copy and any broken copy too,
 * so an old record can never come back after the player chose to wipe it
 */
export function wipeAllLocalData(): void {
  try {
    const doomed: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(STORAGE_KEY) || k.startsWith('card_road_'))) doomed.push(k);
    }
    doomed.forEach(k => localStorage.removeItem(k));
  } catch {
    /* storage blocked: nothing kept to wipe */
  }
}

export function resetSave(): SaveData {
  wipeAllLocalData();
  const fresh = createDefaultSave();
  persistSave(fresh);
  return fresh;
}

/** Keeps the record being replaced by an import, so 되돌리기 can bring it back once */
export function keepBeforeImport(save: SaveData): void {
  try {
    localStorage.setItem(BEFORE_IMPORT_KEY, JSON.stringify(save));
  } catch {
    /* no room: the import still goes on, without the way back */
  }
}

/** The record kept before the last import, or null */
export function recordBeforeImport(): SaveData | null {
  try {
    const raw = localStorage.getItem(BEFORE_IMPORT_KEY);
    return raw ? normalizeLoadedSave(JSON.parse(raw) as Partial<SaveData>) : null;
  } catch {
    return null;
  }
}

export function dropBeforeImport(): void {
  try {
    localStorage.removeItem(BEFORE_IMPORT_KEY);
  } catch {
    /* storage blocked */
  }
}

export function resetSaveData(): SaveData {
  return resetSave();
}

// =========================================================================
// DECK SLOTS (UP TO 10), DECK RENAMING & BOSS HERO UNLOCK HELPERS
// =========================================================================

export function renameDeck(
  save: SaveData,
  deckIdx: number,
  rawName: string
): { ok: boolean; name?: string; reason?: string } {
  if (deckIdx < 0 || deckIdx >= save.decks.length) {
    return { ok: false, reason: '존재하지 않는 덱 슬롯이에요' };
  }
  const cleaned = (typeof rawName === 'string' ? rawName : '')
    .replace(/[<>&"'`]/g, '')
    .trim()
    .slice(0, 18);
  if (cleaned.length < 1) {
    return { ok: false, reason: '덱 이름을 한 글자 이상 입력해 주세요' };
  }
  save.decks[deckIdx].name = cleaned;
  persistSave(save);
  return { ok: true, name: cleaned };
}

export function addDeckSlot(
  save: SaveData,
  opts?: { name?: string; masterId?: MasterDef['id']; cards?: string[] }
): { ok: boolean; deckIdx?: number; reason?: string } {
  if (save.decks.length >= MAX_DECK_SLOTS) {
    return { ok: false, reason: `덱은 최대 ${MAX_DECK_SLOTS}개까지 만들 수 있어요` };
  }
  const currentMaster = getActiveDeck(save)?.masterId ?? 'roan';
  const masterId =
    opts?.masterId && isHeroOpen(save, opts.masterId)
      ? opts.masterId
      : isHeroOpen(save, currentMaster)
        ? currentMaster
        : 'roan';
  const cleanedName = opts?.name ? opts.name.replace(/[<>&"'`]/g, '').trim().slice(0, 18) : '';
  // The first free number: deleting deck 2 of 3 and adding one gives 덱 2, not a second 덱 3
  // Its own place comes first (the 4th deck reads 덱 4 beside "덱 4/4", even when the others carry names of their own)
  let n = save.decks.length + 1;
  // Counting starts at 2: a new deck is never the player's first, so it never reads 덱 1 beside their starter deck
  if (save.decks.some(d => d.name === `덱 ${n}`)) for (let k = 2; k <= MAX_DECK_SLOTS + 1; k++) {
    if (!save.decks.some(d => d.name === `덱 ${k}`)) {
      n = k;
      break;
    }
  }
  const name = cleanedName || `덱 ${n}`;
  const cards = opts?.cards ? opts.cards.slice() : buildAutoDeck(save.collection, MASTERS[masterId]?.el);
  save.decks.push({
    name,
    masterId,
    style: getMasterStyle(save, masterId),
    cards,
  });
  save.activeDeckIdx = save.decks.length - 1;
  persistSave(save);
  return { ok: true, deckIdx: save.activeDeckIdx };
}

export function deleteDeckSlot(
  save: SaveData,
  deckIdx: number
): { ok: boolean; reason?: string } {
  if (save.decks.length <= 1) {
    return { ok: false, reason: '최소 한 개의 덱은 남겨 두어야 해요' };
  }
  if (deckIdx < 0 || deckIdx >= save.decks.length) {
    return { ok: false, reason: '존재하지 않는 덱 슬롯이에요' };
  }
  save.decks.splice(deckIdx, 1);
  if (save.activeDeckIdx >= save.decks.length) {
    save.activeDeckIdx = save.decks.length - 1;
  } else if (deckIdx < save.activeDeckIdx) {
    save.activeDeckIdx -= 1;
  }
  persistSave(save);
  return { ok: true };
}

/** Unlocks the corresponding hero when a regional guardian boss stage (*_15) is cleared. */
export function unlockHeroForClearedStage(save: SaveData, stageId: string): MasterDef['id'] | null {
  for (const [hid, reqStage] of Object.entries(HERO_UNLOCK_STAGE) as [MasterDef['id'], string][]) {
    if (reqStage === stageId) {
      if (save.heroesUnlocked?.includes(hid)) return null;
      const set = new Set<MasterDef['id']>(save.heroesUnlocked ?? []);
      set.add(hid);
      save.heroesUnlocked = Array.from(set);
      persistSave(save);
      return hid;
    }
  }
  return null;
}

/** Grants the ending-exclusive Stag King ('d_stag' on Normal star_5, 'd_stag~5' on Hard star_5) at most once each. */
export function grantEndingStagReward(
  save: SaveData,
  hardMode: boolean
): { granted: boolean; cardId: string } {
  const milestoneKey = hardMode ? 'ending_hard_stag' : 'ending_normal_stag';
  const cardId = hardMode ? 'd_stag~5' : 'd_stag';
  const claimed = save.claimedMilestones ?? [];
  if (claimed.includes(milestoneKey)) {
    return { granted: false, cardId };
  }
  save.claimedMilestones = [...claimed, milestoneKey];
  grantCardsToSave(save, [cardId]);
  return { granted: true, cardId };
}

// =========================================================================
// DISCOVERY & LOCK PROTECTION HELPERS
// =========================================================================

export function isCardDiscovered(save: SaveData, cardId: string): boolean {
  const bId = baseId(cardId);
  if (save.discoveredCards?.includes(bId)) return true;
  for (const g of GRADES) {
    if ((save.collection[withGrade(bId, g)] ?? 0) > 0) return true;
  }
  return false;
}

export function isCardLocked(save: SaveData, exactCardId: string): boolean {
  return Boolean(save.lockedCards?.includes(exactCardId));
}

export function toggleCardLock(save: SaveData, exactCardId: string): boolean {
  const list = new Set(save.lockedCards ?? []);
  let nowLocked = false;
  if (list.has(exactCardId)) {
    list.delete(exactCardId);
  } else {
    list.add(exactCardId);
    nowLocked = true;
  }
  save.lockedCards = Array.from(list);
  persistSave(save);
  return nowLocked;
}

export function recordDiscoveredCards(save: SaveData, cardIds: string[]): string[] {
  const disc = new Set<string>(save.discoveredCards ?? extractOwnedBaseIds(save.collection));
  const newlyDiscovered: string[] = [];
  for (const id of cardIds) {
    const b = baseId(id);
    if (!disc.has(b)) {
      disc.add(b);
      newlyDiscovered.push(b);
    }
  }
  save.discoveredCards = Array.from(disc);
  return newlyDiscovered;
}

// =========================================================================
// DECK VALIDATION (24 Cards, Same<=3, Same-Card g5<=1, UR<=1)
// =========================================================================

/** Can `inId` take the place of one `outId` in the deck without breaking a copy limit? (Ownership is checked by the caller.) */
export function canReplaceDeckCardWith(deckCards: string[], outId: string, inId: string): boolean {
  if (outId === inId) return false;
  const inBase = baseId(inId);
  const outBase = baseId(outId);

  const curSpecies = deckCards.filter(c => baseId(c) === inBase).length - (outBase === inBase ? 1 : 0);
  return curSpecies < MAX_COPIES;
}

/** Cuts a deck to DECK_SIZE, or fills it with owned cards, small creatures first (decks from the older 20 to 30 rule) */
export function fitDeckSize(cards: string[], collection: Record<string, number>): string[] {
  if (cards.length === DECK_SIZE) return cards;
  const out = cards.slice(0, DECK_SIZE);
  const rank = (id: string) => (getCard(id).type === 'creature' ? getCard(id).cost : 99);
  const owned = Object.keys(collection).filter(id => CARD_MAP[baseId(id)]).sort((a, b) => rank(a) - rank(b));
  for (const id of owned) while (out.length < DECK_SIZE && deckRoomFor(out, collection, id) > 0) out.push(id);
  return out;
}

export function deckRoomFor(cards: string[], collection: Record<string, number>, id: string): number {
  const b = baseId(id);
  const same = cards.filter(x => baseId(x) === b);
  const unused = (collection[id] ?? 0) - cards.filter(x => x === id).length;
  return Math.max(0, Math.min(unused, MAX_COPIES - same.length));
}

export function validateDeck(cards: string[], collection: Record<string, number>): { ok: boolean; reason?: string } {
  if (cards.length !== DECK_SIZE) {
    return { ok: false, reason: `덱은 ${DECK_SIZE}장이에요 (지금 ${cards.length}장)` };
  }
  const counts: Record<string, number> = {};
  const perCard: Record<string, number> = {};
  let lv1Count = 0;

  for (const id of cards) {
    counts[id] = (counts[id] ?? 0) + 1;
    const owned = collection[id] ?? 0;
    const base = baseId(id);
    const def = getCard(id);

    perCard[base] = (perCard[base] ?? 0) + 1;
    if (perCard[base] > MAX_COPIES) {
      return { ok: false, reason: `같은 카드는 ${MAX_COPIES}장까지 넣을 수 있어요` };
    }
    if (counts[id] > owned) {
      return { ok: false, reason: `가진 것보다 많이 넣은 카드가 있어요` };
    }
    if (def.type === 'creature' && (def.tier ?? 1) === 1) lv1Count++;
  }
  if (lv1Count < 4) {
    return { ok: false, reason: 'Lv.1 생물을 4장 이상 넣어 주세요' };
  }
  return { ok: true };
}

export function buildAutoDeck(collection: Record<string, number>, preferEl?: ElementType, preferTribe?: Tribe, counterEl?: ElementType | null): string[] {
  const pool: string[] = [];
  for (const c of COLLECTIBLE_CARDS) {
    let room = MAX_COPIES;
    for (const g of [...GRADES].reverse()) {
      const id = withGrade(c.id, g);
      const take = Math.min(room, collection[id] ?? 0);
      for (let i = 0; i < take; i++, room--) pool.push(id);
    }
  }

  const scoreCard = (id: string) => {
    const c = getCard(id);
    let s = 0;
    if (preferEl && c.el === preferEl) s += 8;
    if (preferEl && c.type === 'land' && c.el !== preferEl) s -= 40;
    if (c.type === 'creature') s += (c.atk ?? 0) * 0.9 + (c.hp ?? 0) * 0.6 - c.cost * 1.1 + (c.skills?.length ?? 0) * 0.8;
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

  const tierOf = (id: string) => getCard(id).tier ?? 1;
  // A land of another element does nothing for this hero: it goes in only when nothing else is left
  const fitsLand = (id: string) => getCard(id).type !== 'land' || !preferEl || getCard(id).el === preferEl || getCard(id).el === 'neutral';
  const deck: string[] = [];
  // Against a known rival: up to four creatures that hit its element for 1.5x go in first
  if (counterEl && counterEl !== preferEl) pickBy(id => getCard(id).type === 'creature' && tierOf(id) === 1 && getCard(id).el === counterEl, 4, deck);
  pickBy(id => getCard(id).type === 'creature' && tierOf(id) === 1, 12 - deck.length, deck);
  pickBy(id => getCard(id).type === 'creature' && tierOf(id) === 2, 5, deck);
  pickBy(id => getCard(id).type === 'creature' && tierOf(id) === 3, 1, deck);
  pickBy(id => getCard(id).type === 'trap', 2, deck);
  pickBy(id => getCard(id).type === 'land' && fitsLand(id), 1, deck);
  pickBy(id => getCard(id).type === 'spell', 3, deck);
  pickBy(fitsLand, DECK_SIZE - deck.length, deck);
  pickBy(() => true, DECK_SIZE - deck.length, deck);

  return deck.slice(0, DECK_SIZE);
}

export const MIN_LV1_CREATURES = 4;
const isLv1Creature = (id: string) => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1;
export function countLv1Creatures(cards: string[]): number {
  return cards.filter(isLv1Creature).length;
}

/**
 * Fills a deck's gaps with the recommended picks, keeping every card the player put in.
 * Lv.1 creatures come first while the deck has fewer than 4; when the gaps run out first,
 * the costliest cards that are not Lv.1 creatures make room for them.
 */
export function fillDeck(cards: string[], collection: Record<string, number>, preferEl?: ElementType): string[] {
  const out = cards.slice(0, DECK_SIZE);
  const built = buildAutoDeck(collection, preferEl);
  const owned = Object.keys(collection)
    .filter(id => CARD_MAP[baseId(id)] && (collection[id] ?? 0) > 0)
    .sort((a, b) => getCard(a).cost - getCard(b).cost || gradeOf(b) - gradeOf(a));
  const lv1Picks = [...built.filter(isLv1Creature), ...owned.filter(isLv1Creature)];
  for (const id of lv1Picks) {
    if (countLv1Creatures(out) >= MIN_LV1_CREATURES) break;
    if (deckRoomFor(out, collection, id) <= 0) continue;
    if (out.length < DECK_SIZE) {
      out.push(id);
      continue;
    }
    // Full: the costliest card that is not a Lv.1 creature gives way
    let at = -1;
    for (let i = 0; i < out.length; i++) {
      if (isLv1Creature(out[i])) continue;
      if (at < 0 || getCard(out[i]).cost > getCard(out[at]).cost) at = i;
    }
    if (at < 0) break;
    const next = out.slice();
    next.splice(at, 1);
    if (deckRoomFor(next, collection, id) <= 0) continue;
    next.push(id);
    out.splice(0, out.length, ...next);
  }
  const want: Record<string, number> = {};
  for (const id of built) want[id] = (want[id] ?? 0) + 1;
  for (const id of built) {
    if (out.length >= DECK_SIZE) break;
    if (out.filter(x => x === id).length < want[id] && deckRoomFor(out, collection, id) > 0) out.push(id);
  }
  return fitDeckSize(out, collection);
}

/** Same answer as validating buildAutoDeck(collection), by counting alone: the craft screen asks this dozens of times */
export function canCollectionFormValidDeck(collection: Record<string, number>): boolean {
  let usable = 0;
  let lv1 = 0;
  for (const c of COLLECTIBLE_CARDS) {
    let owned = 0;
    for (const g of GRADES) owned += Math.max(0, collection[withGrade(c.id, g)] ?? 0);
    const copies = Math.min(MAX_COPIES, owned);
    usable += copies;
    if (c.type === 'creature' && (c.tier ?? 1) === 1) lv1 += copies;
  }
  return usable >= DECK_SIZE && lv1 >= MIN_LV1_CREATURES;
}


export function getPackCandidatePool(pack: PackDef) {
  return COLLECTIBLE_CARDS.filter(c => {
    if (c.id === 'd_stag') return false;
    if (pack.faction) return factionOf(c) === pack.faction;
    if (!pack.element) return true;
    if (pack.pureElement) return c.el === pack.element;
    return c.el === pack.element || c.el === 'neutral';
  });
}

/** Legacy booster pack opener helper kept exported for type/test compatibility (NEVER yields 'd_stag'). */
export function openCardPack(
  pack: PackDef,
  rng: () => number = Math.random,
  opts?: { forceSrPlusFinal?: boolean }
): string[] {
  const candidates = getPackCandidatePool(pack);

  const byRarity = (r: Rarity) => candidates.filter(c => c.rarity === r);
  const pickOne = (arr: typeof candidates, fallback?: typeof candidates) => {
    const src = arr.length > 0 ? arr : fallback && fallback.length > 0 ? fallback : candidates;
    return src[Math.floor(rng() * src.length)].id;
  };

  const results: string[] = [];
  const isRoyal = pack.guaranteedRarity === 'SR';
  const forceSrPlus = Boolean(opts?.forceSrPlusFinal);

  for (let i = 0; i < pack.count; i++) {
    const isLast = i === pack.count - 1;
    const roll = rng();
    if (isLast && (isRoyal || forceSrPlus)) {
      results.push(roll < 0.06 ? pickOne(byRarity('UR'), byRarity('SR')) : pickOne(byRarity('SR'), byRarity('R')));
    } else if (isLast && pack.guaranteedRarity === 'R') {
      if (roll < 0.005) results.push(pickOne(byRarity('UR'), byRarity('SR')));
      else if (roll < 0.14) results.push(pickOne(byRarity('SR'), byRarity('R')));
      else results.push(pickOne(byRarity('R')));
    } else if (isRoyal) {
      if (roll < 0.008) results.push(pickOne(byRarity('UR'), byRarity('SR')));
      else if (roll < 0.12) results.push(pickOne(byRarity('SR'), byRarity('R')));
      else if (roll < 0.48) results.push(pickOne(byRarity('R')));
      else results.push(pickOne(byRarity('N')));
    } else {
      if (roll < 0.04) results.push(pickOne(byRarity('SR'), byRarity('R')));
      else if (roll < 0.30) results.push(pickOne(byRarity('R')));
      else results.push(pickOne(byRarity('N')));
    }
  }
  const odds = isRoyal ? PACK_ODDS.royal : PACK_ODDS.basic;
  const finalFloor: Grade = isRoyal || forceSrPlus ? 3 : 2;
  return results.map((id, i) => withGrade(id, rollGrade(odds, rng, i === results.length - 1 ? finalFloor : 1)));
}

export function grantCardsToSave(
  save: SaveData,
  cardIds: string[]
): { newCards: string[]; refundGold: number; newlyDiscovered: string[] } {
  const newCards: string[] = [];
  const newlyDiscovered = recordDiscoveredCards(save, cardIds);
  for (const id of cardIds) {
    const cur = save.collection[id] ?? 0;
    if (cur === 0) newCards.push(id);
    save.collection[id] = cur + 1;
  }
  persistSave(save);
  return { newCards, refundGold: 0, newlyDiscovered };
}

export function getActiveDeck(save: SaveData): { name: string; masterId: MasterDef['id']; style?: MasterStyle; cards: string[] } {
  return save.decks[save.activeDeckIdx] ?? save.decks[0];
}

export function getMasterStyle(save: SaveData, masterId: MasterDef['id'], deckIdx?: number): MasterStyle {
  const d = deckIdx !== undefined ? save.decks[deckIdx] : getActiveDeck(save);
  if (d && d.masterId === masterId && d.style) return d.style;
  return save.masterStyles?.[masterId] ?? 'A';
}

export function setMasterStyle(save: SaveData, masterId: MasterDef['id'], style: MasterStyle, deckIdx?: number) {
  save.masterStyles = { ...(save.masterStyles ?? {}), [masterId]: style };
  const targetDeck = deckIdx !== undefined ? save.decks[deckIdx] : getActiveDeck(save);
  if (targetDeck && targetDeck.masterId === masterId) {
    targetDeck.style = style;
  }
  persistSave(save);
}

export function upgradeDeckToBestGrades(
  deckCards: string[],
  collection: Record<string, number>
): { cards: string[]; upgradedCount: number } {
  const next = deckCards.slice();
  const byBase = new Map<string, number[]>();
  next.forEach((id, idx) => {
    const b = baseId(id);
    const arr = byBase.get(b) ?? [];
    arr.push(idx);
    byBase.set(b, arr);
  });

  let upgradedCount = 0;
  for (const [bId, indices] of byBase.entries()) {
    indices.sort((i, j) => gradeOf(next[j]) - gradeOf(next[i]));
    const bestPool: string[] = [];
    for (const g of [...GRADES].reverse()) {
      const gid = withGrade(bId, g);
      const avail = collection[gid] ?? 0;
      for (let k = 0; k < avail && bestPool.length < indices.length; k++) {
        bestPool.push(gid);
      }
    }
    for (let k = 0; k < indices.length && k < bestPool.length; k++) {
      const idx = indices[k];
      if (gradeOf(bestPool[k]) > gradeOf(next[idx])) {
        next[idx] = bestPool[k];
        upgradedCount++;
      }
    }
  }
  return { cards: next, upgradedCount };
}

// =========================================================================
// GEM SUMMON SANCTUM (N 62% / R 30% / SR 7% / UR 1% + 80 UR Pity · 'd_stag' Excluded!)
// Balance stage 5 (user decision: high stars and high grades rare): ★★★★ 1.5 → 1%, 영웅/전설 holo 3 → 0.3%
// =========================================================================

// The boss pickup summon was removed (user decision 17): boss cards come from 상시·속성 summons, crafting and boss rewards
export type GemBannerKind = 'standard' | 'element';

export interface GemBannerSpec {
  kind: GemBannerKind;
  element?: Exclude<ElementType, 'neutral'>;
}

export const GEM_RARITY_ODDS: Record<Rarity, number> = {
  N: 0.62,
  R: 0.30,
  SR: 0.07,
  UR: 0.01,
};

export const GEM_TEN_GUARANTEE_ODDS: Record<'SR' | 'UR', number> = {
  SR: 0.9,
  UR: 0.1,
};

export const GEM_FOIL_ODDS_NORMAL: readonly [number, number, number, number, number] = [0.92, 0.06, 0.018, 0.0015, 0.0005];
export const GEM_FOIL_ODDS_TEN_SLOT: readonly [number, number, number, number, number] = [0.5, 0.42, 0.07, 0.01, 0];

export const UR_PITY_LIMIT = 80;
export const GEM_COST_SINGLE = 100;
export const GEM_COST_TEN = 900;

/** The ★★★★ boss cards (the 7th attendance day lets the player pick one) */
export const BOSS_UR_CARDS: { cardId: string }[] = [
  { cardId: 'f_dragon' },
  { cardId: 'f_surt' },
  { cardId: 'w_leviathan' },
  { cardId: 'w_skadi' },
  { cardId: 'g_treant' },
  { cardId: 'g_fenrir' },
  { cardId: 'l_seraph' },
  { cardId: 'l_sol' },
  { cardId: 'd_demon' },
];

export function buildGemBannerPool(spec: GemBannerSpec) {
  return COLLECTIBLE_CARDS.filter(c => {
    if (c.id === 'd_stag') return false;
    if (spec.kind === 'element' && spec.element) {
      return c.el === spec.element;
    }
    return true;
  });
}

/**
 * The two cards beside an element summon's cover: only cards that summon can give (same element, never the cover),
 * ★★★★ first, topped up with ★★★ when the element has fewer than three ★★★★
 */
export function elementBannerSideCards(element: Exclude<ElementType, 'neutral'>, coverId: string): [string, string] {
  const pool = buildGemBannerPool({ kind: 'element', element }).filter(c => c.id !== coverId);
  const pick = [...pool.filter(c => c.rarity === 'UR'), ...pool.filter(c => c.rarity === 'SR')].map(c => c.id);
  return [pick[0], pick[1] ?? pick[0]];
}

function rollFoilGrade(odds: readonly [number, number, number, number, number], rng: () => number): Grade {
  let r = rng();
  let highestNonZero: Grade = 1;
  for (let i = 0; i < GRADES.length; i++) {
    if (odds[i] > 0) highestNonZero = GRADES[i];
    r -= odds[i];
    if (r < 0) return GRADES[i];
  }
  return highestNonZero;
}

// =========================================================================
// GOLD SUMMON (balance stage 5, user decision): gold only, no gems or payment. Low stars and low grades, so the
// high-star cards stay a discovery of the story; the odds table on screen reads these same numbers.
// =========================================================================

export const GOLD_SUMMON_PRICE = 300;
export const GOLD_SUMMON_DAILY_MAX = 20;
/** Star odds: only ★ and ★★ cards come out */
export const GOLD_STAR_ODDS: Record<'N' | 'R', number> = { N: 0.7, R: 0.3 };
/** Grade odds [일반, 고급, 희귀, 영웅, 전설] */
export const GOLD_GRADE_ODDS: readonly [number, number, number, number, number] = [0.93, 0.065, 0.005, 0, 0];

/** Opens after the first land guardian falls */
export function isGoldSummonOpen(save: SaveData): boolean {
  return ['forest_15', 'fire_15', 'water_15', 'light_15', 'dark_15'].some(id => save.clearedStages.includes(id));
}

export function goldSummonsLeft(save: SaveData): number {
  const g = save.goldSummon;
  return g && g.day === todayDateKey() ? Math.max(0, GOLD_SUMMON_DAILY_MAX - g.count) : GOLD_SUMMON_DAILY_MAX;
}

function goldSummonPool(r: 'N' | 'R') {
  return COLLECTIBLE_CARDS.filter(c => c.rarity === r && c.id !== 'd_stag');
}

export function executeGoldSummon(
  save: SaveData,
  count: number,
  rng: () => number = Math.random
): { ok: boolean; cards?: string[]; newCards?: string[]; newlyDiscovered?: string[]; reason?: string } {
  if (!isGoldSummonOpen(save)) return { ok: false, reason: '첫 지역 수호자를 이기면 열려요' };
  const left = goldSummonsLeft(save);
  if (left < count) return { ok: false, reason: left ? `오늘은 ${left}번만 더 할 수 있어요` : '오늘 골드 소환은 다 했어요. 내일 다시 열려요' };
  const cost = GOLD_SUMMON_PRICE * count;
  if (save.gold < cost) return { ok: false, reason: `골드가 모자라요 (필요 ${cost}골드)` };
  save.gold -= cost;
  const today = todayDateKey();
  save.goldSummon = { day: today, count: (save.goldSummon?.day === today ? save.goldSummon.count : 0) + count };
  const cards: string[] = [];
  for (let i = 0; i < count; i++) {
    const star: 'N' | 'R' = rng() < GOLD_STAR_ODDS.N ? 'N' : 'R';
    const pool = goldSummonPool(star);
    const base = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
    let roll = rng();
    let grade: Grade = 1;
    for (let g = 0; g < GOLD_GRADE_ODDS.length; g++) {
      roll -= GOLD_GRADE_ODDS[g];
      if (roll < 0) {
        grade = (g + 1) as Grade;
        break;
      }
    }
    cards.push(withGrade(base.id, grade));
  }
  // One pull counts once for missions, like a gem summon (balance stage 5: per card made gold → gems)
  recordMissionStat(save, 'summons', 1);
  const granted = grantCardsToSave(save, cards);
  return { ok: true, cards, newCards: granted.newCards, newlyDiscovered: granted.newlyDiscovered };
}

/** The gold summon's odds as shown: each star's share and each card's own chance, and the grade odds */
export function getGoldSummonOddsDisclosure(): { stars: { rarity: 'N' | 'R'; pct: number; kinds: number; each: number }[]; grades: number[] } {
  return {
    stars: (['N', 'R'] as const).map(r => {
      const kinds = goldSummonPool(r).length;
      return { rarity: r, pct: GOLD_STAR_ODDS[r] * 100, kinds, each: (GOLD_STAR_ODDS[r] * 100) / kinds };
    }),
    grades: GOLD_GRADE_ODDS.map(x => x * 100),
  };
}

export function executeGemSummon(
  save: SaveData,
  spec: GemBannerSpec,
  count: 1 | 10,
  opts?: { useFreeAdPull?: boolean; rng?: () => number }
): {
  ok: boolean;
  cards?: string[];
  newCards?: string[];
  newlyDiscovered?: string[];
  pityTriggered?: boolean;
  usedFreeTen?: boolean;
  reason?: string;
} {
  const rng = opts?.rng ?? Math.random;
  if (opts?.useFreeAdPull) {
    if (count !== 1) {
      return { ok: false, reason: '광고 무료 소환은 1회씩만 받을 수 있어요' };
    }
    if (dailyAdsClockBack(save)) {
      return { ok: false, reason: '기기 날짜가 마지막 기록보다 이전이에요. 날짜와 시간을 맞춰 주세요' };
    }
    if (getRemainingDailyAdCount(save, 'freePull') <= 0) {
      return {
        ok: false,
        reason: `오늘 ${DAILY_AD_LIMITS.freePull.label} 한도(${DAILY_AD_LIMITS.freePull.maxPerDay}회)를 모두 사용했어요.`,
      };
    }
  }

  const gems = save.gems ?? 0;
  const useFreeTen = count === 10 && Boolean(save.freeTenPullAvailable) && !opts?.useFreeAdPull;
  const cost = opts?.useFreeAdPull || useFreeTen ? 0 : count === 10 ? GEM_COST_TEN : GEM_COST_SINGLE;

  if (gems < cost) {
    return { ok: false, reason: `보석이 모자라요 (${cost}개 필요, 지금 ${gems}개)` };
  }

  const pool = buildGemBannerPool(spec);
  const byRarity = (r: Rarity) => {
    const arr = pool.filter(c => c.rarity === r);
    return arr.length > 0 ? arr : pool;
  };
  const pickFrom = (arr: typeof pool) => arr[Math.floor(rng() * arr.length)].id;

  const pickUrId = () => pickFrom(byRarity('UR'));

  const ownedBases = new Set(
    Object.keys(save.collection ?? {})
      .filter(k => (save.collection[k] ?? 0) > 0)
      .map(k => k.split('~')[0])
  );
  let pity = save.pityUrCount ?? 0;
  let pityTriggered = false;
  const cards: string[] = [];

  for (let i = 0; i < count; i++) {
    const isTenGuaranteeSlot = count === 10 && i === 9;
    let rarity: Rarity;

    if (pity >= UR_PITY_LIMIT - 1) {
      rarity = 'UR';
      pityTriggered = true;
    } else if (isTenGuaranteeSlot) {
      rarity = rng() < GEM_TEN_GUARANTEE_ODDS.UR ? 'UR' : 'SR';
    } else {
      const r = rng();
      if (r < GEM_RARITY_ODDS.UR) rarity = 'UR';
      else if (r < GEM_RARITY_ODDS.UR + GEM_RARITY_ODDS.SR) rarity = 'SR';
      else if (r < GEM_RARITY_ODDS.UR + GEM_RARITY_ODDS.SR + GEM_RARITY_ODDS.R) rarity = 'R';
      else rarity = 'N';
    }

    if (rarity === 'UR') {
      pity = 0;
    } else {
      pity++;
    }

    let chosenBaseId = rarity === 'UR' ? pickUrId() : pickFrom(byRarity(rarity));
    if (useFreeTen && rarity !== 'UR') {
      const fresh = byRarity(rarity).filter(c => !ownedBases.has(c.id));
      if (fresh.length > 0) chosenBaseId = pickFrom(fresh);
    }
    ownedBases.add(chosenBaseId);
    const foilGrade = rollFoilGrade(isTenGuaranteeSlot ? GEM_FOIL_ODDS_TEN_SLOT : GEM_FOIL_ODDS_NORMAL, rng);
    cards.push(withGrade(chosenBaseId, foilGrade));
  }

  // Spend and grant as one step: if anything throws on the way, the save goes back as it was
  const before = JSON.stringify(save);
  let granted: ReturnType<typeof grantCardsToSave>;
  try {
    save.gems = gems - cost;
    if (useFreeTen) save.freeTenPullAvailable = false;
    if (opts?.useFreeAdPull) {
      const ads = ensureFreshDailyAds(save);
      ads.freePull = (ads.freePull ?? 0) + 1;
    }
    save.pityUrCount = pity;
    // One summon is one, whether it brings one card or ten
    recordMissionStat(save, 'summons', 1);
    granted = grantCardsToSave(save, cards);
  } catch {
    const was = JSON.parse(before) as Record<string, unknown>;
    for (const k of Object.keys(save)) if (!(k in was)) delete (save as unknown as Record<string, unknown>)[k];
    Object.assign(save, was);
    return { ok: false, reason: '소환하지 못했어요. 보석은 그대로예요' };
  }

  return {
    ok: true,
    cards,
    newCards: granted.newCards,
    newlyDiscovered: granted.newlyDiscovered,
    pityTriggered,
    usedFreeTen: useFreeTen,
  };
}

export interface CardOddsRow {
  cardId: string;
  name: string;
  elName: string;
  rarity: Rarity;
  normalPct: string;
  tenSlotPct: string;
  /** Exact chance (0..1), so cards with the same odds always read the same */
  normalExact: number;
  tenExact: number;
}

function allocatePercentUnits(weights: number[], totalUnits = 1_000_000): number[] {
  const sumW = weights.reduce((a, b) => a + b, 0);
  if (sumW <= 0) return weights.map(() => 0);
  const exact = weights.map(w => (w / sumW) * totalUnits);
  const floors = exact.map(v => Math.floor(v));
  const rem = totalUnits - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((v, idx) => ({ idx, frac: v - floors[idx], weight: weights[idx] }))
    .filter(x => x.weight > 0)
    .sort((a, b) => b.frac - a.frac || b.weight - a.weight || a.idx - b.idx);
  for (let k = 0; k < rem && order.length > 0; k++) {
    floors[order[k % order.length].idx] += 1;
  }
  return floors;
}

export function getGemSummonOddsDisclosure(spec: GemBannerSpec): {
  bannerTitle: string;
  rows: CardOddsRow[];
} {
  const pool = buildGemBannerPool(spec);
  const urList = pool.filter(c => c.rarity === 'UR');
  const srList = pool.filter(c => c.rarity === 'SR');
  const rList = pool.filter(c => c.rarity === 'R');
  const nList = pool.filter(c => c.rarity === 'N');

  const bannerTitle =
    spec.kind === 'element' && spec.element
        ? `${ELEMENTS[spec.element].name} 속성 선택 소환`
        : '상시 소환';

  const rarityOrder: Record<Rarity, number> = { UR: 0, SR: 1, R: 2, N: 3 };
  const sorted = pool.slice().sort((a, b) => rarityOrder[a.rarity] - rarityOrder[b.rarity]);

  const rawProbs = sorted.map(c => {
    let normalProb = 0;
    let tenProb = 0;
    if (c.rarity === 'UR') {
      normalProb = GEM_RARITY_ODDS.UR / Math.max(1, urList.length);
      tenProb = GEM_TEN_GUARANTEE_ODDS.UR / Math.max(1, urList.length);
    } else if (c.rarity === 'SR') {
      normalProb = GEM_RARITY_ODDS.SR / Math.max(1, srList.length);
      tenProb = GEM_TEN_GUARANTEE_ODDS.SR / Math.max(1, srList.length);
    } else if (c.rarity === 'R') {
      normalProb = GEM_RARITY_ODDS.R / Math.max(1, rList.length);
      tenProb = 0;
    } else {
      normalProb = GEM_RARITY_ODDS.N / Math.max(1, nList.length);
      tenProb = 0;
    }
    return { c, normalProb, tenProb };
  });

  const normalUnits = allocatePercentUnits(rawProbs.map(x => x.normalProb));
  const tenUnits = allocatePercentUnits(rawProbs.map(x => x.tenProb));

  const rows: CardOddsRow[] = rawProbs.map(({ c, normalProb, tenProb }, idx) => ({
    cardId: c.id,
    name: c.name,
    elName: ELEMENTS[c.el].name,
    rarity: c.rarity,
    normalPct: `${(normalUnits[idx] / 10000).toFixed(4)}%`,
    tenSlotPct: tenProb > 0 ? `${(tenUnits[idx] / 10000).toFixed(4)}%` : '—',
    normalExact: normalProb,
    tenExact: tenProb,
  }));

  return { bannerTitle, rows };
}

// =========================================================================
// MISSIONS (DAILY 50×3 + CANDLE 80 = 230 GEMS / 5 WEEKLY / 510★ ACHIEVEMENTS) & ATTENDANCE
// =========================================================================

type MissionsRuntimeState = NonNullable<SaveData['missions']> & {
  dailyDate?: string;
  weekKey?: string;
  /** The day's three daily missions, fixed when the day starts: a clock set back cannot draw three more */
  dailyIds?: string[];
};

/** Missions that need a part of the game still shut: they are not drawn as dailies and show as locked */
const MISSION_NEEDS: Record<string, ('shop' | 'craft' | 'skirmish')[]> = {
  m_daily_candle: ['skirmish'],
  m_daily_summon1: ['shop', 'craft'],
  m_weekly_candle3: ['skirmish'],
  m_weekly_summon3: ['shop'],
  m_weekly_craft3: ['craft'],
};

/** Why a mission cannot be played yet (what opens it), or null when it can */
export function missionLockedReason(save: SaveData, id: string): string | null {
  const needs = MISSION_NEEDS[id];
  if (!needs) return null;
  const st = needs.map(f => getFeatureUnlockStatus(save, f));
  if (st.some(x => x.unlocked)) return null;
  return st[0].reqText ?? '아직 열리지 않았어요';
}

function rawTotalBattles(s: SaveData): number {
  return Math.max(s.missions?.stats.battles ?? 0, s.wins + s.losses);
}

function rawTotalWins(s: SaveData): number {
  return Math.max(s.missions?.stats.wins ?? 0, s.wins);
}

function rawTotalSummonsCrafts(s: SaveData): number {
  return (s.missions?.stats.summons ?? 0) + (s.missions?.stats.crafts ?? 0);
}

function rawTotalCandles(s: SaveData): number {
  return Math.max(s.dailyCandle?.total ?? 0, s.missions?.stats.candles ?? 0);
}

export interface MissionDef {
  id: string;
  category: 'daily' | 'weekly' | 'achievement';
  title: string;
  desc: string;
  target: number;
  rewardGems: number;
  rewardGold?: number;
  /** Achievements only: which shelf it sits on */
  group?: AchGroup;
  progressOf: (save: SaveData) => number;
}

export type AchGroup = 'road' | 'card' | 'gear' | 'trial';
export const ACH_GROUPS: [AchGroup, string][] = [['road', '모험'], ['card', '카드'], ['gear', '장비와 주인공'], ['trial', '도전']];
/** Medal metal by how much the achievement asks: 1 bronze, 2 silver, 3 gold */
export const achMetal = (m: { rewardGems: number }): 1 | 2 | 3 => (m.rewardGems >= 400 ? 3 : m.rewardGems >= 150 ? 2 : 1);

const guardians = (s: SaveData) => s.clearedStages.filter(id => /^(forest|fire|water|light|dark)_15$/.test(id)).length;

function todayCount(s: SaveData, key: string): number {
  const ms = s.missions as MissionsRuntimeState | undefined;
  if (ms?.dailyDate && todayDateKey() > ms.dailyDate) return 0;
  return ms?.stats[`d_${key}`] ?? 0;
}

export type DailyStatKey =
  | 'skills'
  | 'ults'
  | 'sacs'
  | 'spells'
  | 'stars3'
  | 'candle'
  | 'win_kain'
  | 'win_sera'
  | 'win_nox'
  | 'win_roan'
  | 'win_erin'
  | 'win_chloe'
  | 'bossdodge';

export function recordDailyStat(save: SaveData, key: DailyStatKey, delta = 1) {
  syncMissionPeriods(save);
  const k = `d_${key}`;
  save.missions!.stats[k] = (save.missions!.stats[k] ?? 0) + delta;
  if (key === 'candle') {
    save.missions!.stats.candles = Math.max(
      save.dailyCandle?.total ?? 0,
      (save.missions!.stats.candles ?? 0) + delta
    );
  }
}

const daily = (id: string, title: string, desc: string, target: number, rewardGems: number, key: DailyStatKey): MissionDef => ({
  id,
  category: 'daily',
  title,
  desc,
  target,
  rewardGems,
  progressOf: s => todayCount(s, key),
});

export const DAILY_POOL_IDS = [
  'm_daily_battle1', 'm_daily_win1', 'm_daily_summon1',
  'm_daily_skill3', 'm_daily_ult1', 'm_daily_sac2', 'm_daily_spell3', 'm_daily_star3', 'm_daily_candle', 'm_daily_hero',
];

export function todaysDailyIds(now: Date = new Date(), save?: SaveData): string[] {
  const day = todayDateKey(now);
  let h = 2166136261;
  for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  const first = h % 2 === 0 ? 'm_daily_battle1' : 'm_daily_win1';
  // A new player is never asked for what is still shut (the candle, summoning)
  const rest = DAILY_POOL_IDS.filter(id => id !== 'm_daily_battle1' && id !== 'm_daily_win1' && !(save && missionLockedReason(save, id)));
  const a = rest[h % rest.length];
  const others = rest.filter(id => id !== a);
  const b = others[Math.floor(h / rest.length) % others.length];
  return [first, a, b];
}

export function activeMissionDefs(now: Date = new Date(), save?: SaveData): MissionDef[] {
  const fixed = (save?.missions as MissionsRuntimeState | undefined)?.dailyIds;
  const today = new Set(fixed?.length ? fixed : todaysDailyIds(now, save));
  return MISSION_DEFS.filter(m => m.category !== 'daily' || today.has(m.id));
}

export function heroOfDay(_now: Date = new Date()): [MasterDef['id'], string] {
  return ['roan', '로안'];
}

export const MISSION_DEFS: MissionDef[] = [
  // Daily rotating missions (all 50 gems each -> 3 × 50 = 150 gems/day + 80 candle = 230 baseline!)
  daily('m_daily_skill3', '주인공 기술 세 번', '전투에서 주인공 기술을 세 번 쓰기', 3, 50, 'skills'),
  daily('m_daily_ult1', '결전 기술', '주황 막대를 채워 결전 기술을 한 번 쓰기', 1, 50, 'ults'),
  daily('m_daily_sac2', '제물 소환 두 번', '생물을 제물로 바쳐 Lv.2 이상을 두 번 부르기', 2, 50, 'sacs'),
  daily('m_daily_spell3', '마법 세 번', '전투에서 마법 카드를 세 번 쓰기', 3, 50, 'spells'),
  daily('m_daily_star3', '별 셋', '관문 하나를 별 세 개로 이기기', 1, 50, 'stars3'),
  daily('m_daily_candle', '오늘의 촛불', '오늘의 촛불 전투에서 이기기', 1, 50, 'candle'),
  {
    id: 'm_daily_hero',
    category: 'daily',
    title: '로안으로 이기기',
    get desc() {
      const [hid, hname] = heroOfDay();
      return `${hname}${hid === 'kain' || hid === 'roan' ? '으로' : '로'} 한 번 이기기`;
    },
    target: 1,
    rewardGems: 50,
    progressOf: s => todayCount(s, `win_${heroOfDay()[0]}` as DailyStatKey),
  },
  {
    id: 'm_daily_battle1',
    category: 'daily',
    title: '한 판 싸우기',
    desc: '관문이나 자유 대전에서 한 번 싸우기',
    target: 1,
    rewardGems: 50,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.dailyDate && todayDateKey() > ms.dailyDate) return 0;
      return Math.max(0, rawTotalBattles(s) - (ms?.stats.dailyBaseBattles ?? 0));
    },
  },
  {
    id: 'm_daily_win1',
    category: 'daily',
    title: '한 번 이기기',
    desc: '어디서든 한 번 이기기',
    target: 1,
    rewardGems: 50,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.dailyDate && todayDateKey() > ms.dailyDate) return 0;
      return Math.max(0, rawTotalWins(s) - (ms?.stats.dailyBaseWins ?? 0));
    },
  },
  {
    id: 'm_daily_summon1',
    category: 'daily',
    title: '소환이나 조합 한 번',
    desc: '소환(무료·광고 포함)이나 5장 조합 한 번 하기',
    target: 1,
    rewardGems: 50,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.dailyDate && todayDateKey() > ms.dailyDate) return 0;
      return Math.max(0, rawTotalSummonsCrafts(s) - (ms?.stats.dailyBaseSummonsCrafts ?? 0));
    },
  },

  // 5 Weekly Missions
  {
    id: 'm_weekly_win5',
    category: 'weekly',
    title: '이번 주 다섯 번 이기기',
    desc: '이번 주에 모두 다섯 번 이기기',
    target: 5,
    rewardGems: 150,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.weekKey && weekDateKey() > ms.weekKey) return 0;
      return Math.max(0, rawTotalWins(s) - (ms?.stats.weeklyBaseWins ?? 0));
    },
  },
  {
    id: 'm_weekly_craft3',
    category: 'weekly',
    title: '이번 주 세 번 조합하기',
    desc: '이번 주에 5장 카드 조합 세 번 하기',
    target: 3,
    rewardGems: 120,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.weekKey && weekDateKey() > ms.weekKey) return 0;
      return Math.max(0, (ms?.stats.crafts ?? 0) - (ms?.stats.weeklyBaseCrafts ?? 0));
    },
  },
  {
    id: 'm_weekly_candle3',
    category: 'weekly',
    title: '이번 주 오늘의 촛불 세 번 켜기',
    desc: '이번 주에 오늘의 촛불 전투 세 번 이기기',
    target: 3,
    rewardGems: 150,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.weekKey && weekDateKey() > ms.weekKey) return 0;
      return Math.max(0, rawTotalCandles(s) - (ms?.stats.weeklyBaseCandles ?? 0));
    },
  },
  {
    id: 'm_weekly_summon3',
    category: 'weekly',
    title: '이번 주 소환 세 번 하기',
    desc: '1회든 10회든, 무료든 광고든 소환 한 번이 한 번이에요',
    target: 3,
    rewardGems: 120,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.weekKey && weekDateKey() > ms.weekKey) return 0;
      return Math.max(0, (ms?.stats.summons ?? 0) - (ms?.stats.weeklyBaseSummons ?? 0));
    },
  },
  {
    id: 'm_weekly_battle10',
    category: 'weekly',
    title: '이번 주 열 판 싸우기',
    desc: '이번 주에 어디서든 열 판 싸우기',
    target: 10,
    rewardGems: 140,
    progressOf: s => {
      const ms = s.missions as MissionsRuntimeState | undefined;
      if (ms?.weekKey && weekDateKey() > ms.weekKey) return 0;
      return Math.max(0, rawTotalBattles(s) - (ms?.stats.weeklyBaseBattles ?? 0));
    },
  },

  // Achievements (gear + 255/510★ split stars + hard-mode stag king)
  {
    id: 'm_ach_disc40',
    category: 'achievement',
    group: 'card',
    title: '카드 40종 모으기',
    desc: '도감에 카드 40종 채우기',
    target: 40,
    rewardGems: 250,
    progressOf: s => new Set((s.discoveredCards ?? extractOwnedBaseIds(s.collection)).map(baseId)).size,
  },
  {
    id: 'm_ach_equip',
    category: 'achievement',
    group: 'gear',
    title: '장비 세 개 갖추기',
    desc: '보스를 처음 이기거나 골드로 사서 서로 다른 장비 세 개 갖추기',
    target: 3,
    rewardGems: 150,
    progressOf: ownedGearKinds,
  },
  {
    id: 'm_ach_mythic1',
    category: 'achievement',
    group: 'card',
    title: '첫 전설 카드',
    desc: '전설 등급 카드 한 장 얻기',
    target: 1,
    rewardGems: 350,
    progressOf: s => Object.entries(s.collection).filter(([id, cnt]) => cnt > 0 && gradeOf(id) === 5).length,
  },
  {
    id: 'm_ach_win10',
    category: 'achievement',
    group: 'trial',
    title: '열 번 이기기',
    desc: '모두 열 번 이기기',
    target: 10,
    rewardGems: 100,
    progressOf: s => rawTotalWins(s),
  },
  {
    id: 'm_ach_win50',
    category: 'achievement',
    group: 'trial',
    title: '쉰 번 이기기',
    desc: '모두 쉰 번 이기기',
    target: 50,
    rewardGems: 250,
    progressOf: s => rawTotalWins(s),
  },
  {
    id: 'm_ach_win200',
    category: 'achievement',
    group: 'trial',
    title: '이백 번 이기기',
    desc: '모두 이백 번 이기기',
    target: 200,
    rewardGems: 600,
    progressOf: s => rawTotalWins(s),
  },
  {
    id: 'm_ach_star30',
    category: 'achievement',
    group: 'road',
    title: '별 30개',
    desc: '스토리에서 별 30개 모으기',
    target: 30,
    rewardGems: 120,
    progressOf: s => getCombinedWorldStars(s).total,
  },
  {
    id: 'm_ach_star120',
    category: 'achievement',
    group: 'road',
    title: '별 120개',
    desc: '스토리에서 별 120개 모으기',
    target: 120,
    rewardGems: 300,
    progressOf: s => getCombinedWorldStars(s).total,
  },
  {
    id: 'm_ach_star255',
    category: 'achievement',
    group: 'road',
    title: '보통의 별 255개',
    desc: '보통 모드의 별 255개를 모두 모으기',
    target: 255,
    rewardGems: 1000,
    progressOf: s => getCombinedWorldStars(s).normal,
  },
  {
    id: 'm_ach_boss1',
    category: 'achievement',
    group: 'road',
    title: '첫 수호자',
    desc: '다섯 지역 가운데 한 곳의 보스 이기기',
    target: 1,
    rewardGems: 150,
    progressOf: s => guardians(s),
  },
  {
    id: 'm_ach_boss5',
    category: 'achievement',
    group: 'road',
    title: '다섯 수호자',
    desc: '다섯 지역의 보스 모두 이기기',
    target: 5,
    rewardGems: 500,
    progressOf: s => guardians(s),
  },
  {
    id: 'm_ach_king',
    category: 'achievement',
    group: 'road',
    title: '촛불이 꺼진 날',
    desc: '보통 모드에서 칠흑성좌의 신왕 이기기',
    target: 1,
    rewardGems: 800,
    progressOf: s => Number(s.clearedStages.includes('star_5')),
  },
  {
    id: 'm_ach_hard_king',
    category: 'achievement',
    group: 'road',
    title: '검은 촛불 재봉인',
    desc: '검은 촛불(어려움) 모드에서 칠흑성좌의 일식신황 이기기',
    target: 1,
    rewardGems: 1000,
    progressOf: s => Number(Boolean(s.hardClearedStages?.includes('star_5'))),
  },
  {
    id: 'm_ach_star510',
    category: 'achievement',
    group: 'road',
    title: '모든 별 510개',
    desc: '보통과 어려움의 별 510개를 모두 모으기',
    target: 510,
    rewardGems: 1500,
    progressOf: s => getCombinedWorldStars(s).total,
  },
  {
    id: 'm_ach_craft30',
    category: 'achievement',
    group: 'card',
    title: '솜씨 좋은 손',
    desc: '카드 조합 서른 번 하기',
    target: 30,
    rewardGems: 250,
    progressOf: s => s.missions?.stats.crafts ?? 0,
  },
  {
    id: 'm_ach_all60',
    category: 'achievement',
    group: 'card',
    title: '숙련 수집가 (60종)',
    desc: '도감에 카드 60종 모으기',
    target: 60,
    rewardGems: 500,
    progressOf: s => new Set((s.discoveredCards ?? []).map(baseId)).size,
  },
  {
    id: 'm_ach_all120',
    category: 'achievement',
    group: 'card',
    title: '대도감 완성 (120종)',
    desc: '카드 120종 모두 모으기',
    target: 120,
    rewardGems: 1000,
    progressOf: s => new Set((s.discoveredCards ?? []).map(baseId)).size,
  },
  // 12/24: gear, heroes and daily trials (2,290 gems in all, about ten days of daily missions)
  { id: 'm_ach_mythic10', category: 'achievement', group: 'card', title: '전설 카드 열 장', desc: '전설 등급 카드 열 장 갖기', target: 10, rewardGems: 200, progressOf: s => Object.entries(s.collection).reduce((n, [id, cnt]) => n + (gradeOf(id) === 5 ? cnt : 0), 0) },
  { id: 'm_ach_gear1', category: 'achievement', group: 'gear', title: '첫 장비', desc: '장비 하나 갖추기', target: 1, rewardGems: 30, progressOf: ownedGearKinds },
  { id: 'm_ach_gear9', category: 'achievement', group: 'gear', title: '장비 수집가', desc: '서로 다른 장비 아홉 개 갖추기', target: 9, rewardGems: 100, progressOf: ownedGearKinds },
  { id: 'm_ach_gear18', category: 'achievement', group: 'gear', title: '장비 창고의 주인', desc: '서로 다른 장비 열여덟 개 모두 갖추기', target: 18, rewardGems: 300, progressOf: ownedGearKinds },
  { id: 'm_ach_set3', category: 'achievement', group: 'gear', title: '한 벌 갖춰 입기', desc: '한 주인공이 세 부위를 모두 입어 세트 효과 받기', target: 1, rewardGems: 80, progressOf: s => Number(ALL_HEROES.some(h => (resolveMasterEquipBonus(s, h).setCount ?? 0) >= 3)) },
  { id: 'm_ach_gear_legend', category: 'achievement', group: 'gear', title: '전설의 장인', desc: '장비 하나를 전설까지 강화하기', target: 1, rewardGems: 150, progressOf: s => Object.values(s.heroEquipTiers ?? {}).reduce((n, t) => n + Object.values(t ?? {}).filter(x => x === 3).length, 0) },
  { id: 'm_ach_hero5', category: 'achievement', group: 'gear', title: '믿음직한 동료', desc: '주인공 한 명을 레벨 5로 키우기', target: 5, rewardGems: 50, progressOf: s => maxHeroLevel(s) },
  { id: 'm_ach_hero10', category: 'achievement', group: 'gear', title: '각성한 결투가', desc: '주인공 한 명을 레벨 10으로 키우기', target: 10, rewardGems: 150, progressOf: s => maxHeroLevel(s) },
  { id: 'm_ach_tower10', category: 'achievement', group: 'trial', title: '탑 10층', desc: '시련의 탑 10층 오르기', target: 10, rewardGems: 80, progressOf: s => s.tower?.best ?? 0 },
  { id: 'm_ach_tower25', category: 'achievement', group: 'trial', title: '탑 25층', desc: '시련의 탑 25층 오르기', target: 25, rewardGems: 150, progressOf: s => s.tower?.best ?? 0 },
  { id: 'm_ach_tower50', category: 'achievement', group: 'trial', title: '탑 50층', desc: '시련의 탑 50층 오르기', target: 50, rewardGems: 400, progressOf: s => s.tower?.best ?? 0 },
  { id: 'm_ach_candle7', category: 'achievement', group: 'trial', title: '꺼지지 않는 이레', desc: '오늘의 촛불을 7일 이어서 켜기', target: 7, rewardGems: 100, progressOf: s => s.dailyCandle?.best ?? 0 },
  { id: 'm_ach_candle30', category: 'achievement', group: 'trial', title: '서른 개의 촛불', desc: '오늘의 촛불을 모두 서른 번 켜기', target: 30, rewardGems: 200, progressOf: s => rawTotalCandles(s) },
  { id: 'm_ach_hard5', category: 'achievement', group: 'road', title: '검은 다섯 봉인', desc: '검은 촛불에서 다섯 지역의 보스 모두 이기기', target: 5, rewardGems: 300, progressOf: s => (s.hardClearedStages ?? []).filter(id => /^(forest|fire|water|light|dark)_15$/.test(id)).length },
];

export function syncMissionPeriods(save: SaveData, now: Date = new Date()): boolean {
  const today = todayDateKey(now);
  const curWeek = weekDateKey(now);
  if (!save.missions) {
    const fresh: MissionsRuntimeState = {
      stats: { battles: 0, wins: 0, summons: 0, crafts: 0, candles: 0 },
      claimed: [],
      dailyDate: today,
      weekKey: curWeek,
      dailyIds: todaysDailyIds(now, save),
    };
    save.missions = fresh;
    return true;
  }

  const ms = save.missions as MissionsRuntimeState;
  if (!ms.stats || typeof ms.stats !== 'object') ms.stats = {};
  if (!Array.isArray(ms.claimed)) ms.claimed = [];

  let changed = false;
  const dailyIds = new Set(MISSION_DEFS.filter(m => m.category === 'daily').map(m => m.id));
  const weeklyIds = new Set(MISSION_DEFS.filter(m => m.category === 'weekly').map(m => m.id));

  const legacyAdsDate = save.dailyAds?.date;
  let legacyAdsWeek: string | undefined;
  if (legacyAdsDate && /^\d{4}-\d{2}-\d{2}$/.test(legacyAdsDate)) {
    const [y, m, d] = legacyAdsDate.split('-').map(Number);
    legacyAdsWeek = weekDateKey(new Date(y, m - 1, d));
  }

  if (!ms.dailyDate) {
    ms.dailyDate = today;
    if (legacyAdsDate && today > legacyAdsDate) {
      ms.claimed = ms.claimed.filter(id => !dailyIds.has(id));
      ms.stats.dailyBaseBattles = rawTotalBattles(save);
      ms.stats.dailyBaseWins = rawTotalWins(save);
      ms.stats.dailyBaseSummonsCrafts = rawTotalSummonsCrafts(save);
    }
    changed = true;
  } else if (today > ms.dailyDate) {
    ms.dailyDate = today;
    ms.dailyIds = todaysDailyIds(now, save);
    ms.claimed = ms.claimed.filter(id => !dailyIds.has(id));
    for (const k of Object.keys(ms.stats)) if (k.startsWith('d_')) delete ms.stats[k];
    ms.stats.dailyBaseBattles = rawTotalBattles(save);
    ms.stats.dailyBaseWins = rawTotalWins(save);
    ms.stats.dailyBaseSummonsCrafts = rawTotalSummonsCrafts(save);
    changed = true;
  }

  // Saves from before the day's list was kept, or with ids no longer in the pool: draw today's now
  if (!Array.isArray(ms.dailyIds) || ms.dailyIds.length !== 3 || ms.dailyIds.some(id => !DAILY_POOL_IDS.includes(id))) {
    ms.dailyIds = todaysDailyIds(now, save);
    changed = true;
  }

  const resetWeeklyBaselines = () => {
    ms.claimed = ms.claimed.filter(id => !weeklyIds.has(id));
    ms.stats.weeklyBaseBattles = rawTotalBattles(save);
    ms.stats.weeklyBaseWins = rawTotalWins(save);
    ms.stats.weeklyBaseCrafts = ms.stats.crafts ?? 0;
    ms.stats.weeklyBaseSummons = ms.stats.summons ?? 0;
    ms.stats.weeklyBaseCandles = rawTotalCandles(save);
  };

  if (!ms.weekKey) {
    ms.weekKey = curWeek;
    if (legacyAdsWeek && curWeek > legacyAdsWeek) {
      resetWeeklyBaselines();
    }
    changed = true;
  } else if (curWeek > ms.weekKey) {
    ms.weekKey = curWeek;
    resetWeeklyBaselines();
    changed = true;
  }

  return changed;
}

export interface AttendanceDayDef {
  day: number;
  label: string;
  desc?: string;
  gems?: number;
  gold?: number;
  bonusCardId?: string;
}

export const ATTENDANCE_DAYS: AttendanceDayDef[] = [
  { day: 1, label: '보석 100개', gems: 100 },
  { day: 2, label: '150 G', gold: 150 },
  { day: 3, label: '보석 150개', gems: 150 },
  { day: 4, label: '불사조(고급)', bonusCardId: 'f_phoenix~2' },
  { day: 5, label: '보석 200개', gems: 200 },
  { day: 6, label: '300 G', gold: 300 },
  {
    day: 7,
    label: '보석 300개 + ★★★★ 보스(고급)',
    desc: '보석 300개 + 원하는 ★★★★ 보스(고급) 확정 선택',
    bonusCardId: 'd_demon~2',
    gems: 300,
  },
];

const ATTENDANCE_DAY7_UR_POOL = new Set([
  'f_dragon', 'f_surt',
  'w_leviathan', 'w_skadi',
  'g_treant', 'g_fenrir',
  'l_seraph', 'l_sol',
  'd_demon',
]);

export function recordMissionStat(save: SaveData, key: 'battles' | 'wins' | 'summons' | 'crafts', delta = 1) {
  syncMissionPeriods(save);
  save.missions!.stats[key] = (save.missions!.stats[key] ?? 0) + delta;
}

/** Never writes storage, so it is safe while drawing; a new day's reset (in memory) is written by the next save, at app start or on resume */
export function canClaimAttendanceToday(save: SaveData): boolean {
  syncMissionPeriods(save);
  const att = save.attendance ?? { daysClaimed: 0, lastClaimDate: '' };
  const today = todayDateKey();
  return att.lastClaimDate === '' || today > att.lastClaimDate;
}

export function claimAttendanceToday(
  save: SaveData,
  opts?: { chosenBossBaseId?: string }
): { ok: boolean; reward?: AttendanceDayDef; reason?: string } {
  if (!canClaimAttendanceToday(save)) {
    return { ok: false, reason: '오늘 출석 보상을 이미 받았어요' };
  }
  const att = save.attendance ?? { daysClaimed: 0, lastClaimDate: '' };
  const slotIdx = att.daysClaimed % ATTENDANCE_DAYS.length;
  const baseReward = ATTENDANCE_DAYS[slotIdx];
  let reward: AttendanceDayDef = baseReward;
  if (baseReward.day === 7 && opts?.chosenBossBaseId) {
    const pickedBase = baseId(opts.chosenBossBaseId);
    if (ATTENDANCE_DAY7_UR_POOL.has(pickedBase)) {
      reward = { ...baseReward, bonusCardId: withGrade(pickedBase, 2) };
    }
  }
  att.daysClaimed += 1;
  att.lastClaimDate = todayDateKey();
  save.attendance = att;

  if (reward.gems) save.gems = (save.gems ?? 0) + reward.gems;
  if (reward.gold) save.gold += reward.gold;
  if (reward.bonusCardId) {
    grantCardsToSave(save, [reward.bonusCardId]);
  } else {
    persistSave(save);
  }
  return { ok: true, reward };
}

export function claimMissionReward(save: SaveData, missionId: string): { ok: boolean; rewardGems?: number; reason?: string } {
  const def = MISSION_DEFS.find(m => m.id === missionId);
  if (!def) return { ok: false, reason: '존재하지 않는 미션이에요' };
  syncMissionPeriods(save);
  if (!activeMissionDefs(new Date(), save).some(m => m.id === missionId)) return { ok: false, reason: '날이 바뀌어 미션이 새로 바뀌었어요' };
  if (missionLockedReason(save, missionId)) return { ok: false, reason: '아직 열리지 않은 미션이에요' };
  if (save.missions!.claimed.includes(missionId)) return { ok: false, reason: '이미 받은 미션 보상이에요' };
  if (def.progressOf(save) < def.target) return { ok: false, reason: '아직 달성 조건에 도달하지 못했어요' };

  save.missions!.claimed.push(missionId);
  save.gems = (save.gems ?? 0) + def.rewardGems;
  if (def.rewardGold) save.gold += def.rewardGold;
  persistSave(save);
  return { ok: true, rewardGems: def.rewardGems };
}

/** `only` limits it to one tab: the achievements, or the daily and weekly missions */
export function claimAllReadyMissions(save: SaveData, now: Date = new Date(), only?: 'achievements' | 'missions'): {
  count: number;
  totalGems: number;
  totalGold: number;
} {
  syncMissionPeriods(save);
  let count = 0;
  let totalGems = 0;
  let totalGold = 0;
  for (const def of activeMissionDefs(now, save)) {
    if (only && (def.category === 'achievement') !== (only === 'achievements')) continue;
    if (missionLockedReason(save, def.id)) continue;
    if (save.missions!.claimed.includes(def.id)) continue;
    if (def.progressOf(save) < def.target) continue;
    save.missions!.claimed.push(def.id);
    save.gems = (save.gems ?? 0) + def.rewardGems;
    totalGems += def.rewardGems;
    if (def.rewardGold) {
      save.gold += def.rewardGold;
      totalGold += def.rewardGold;
    }
    count++;
  }
  if (count > 0) persistSave(save);
  return { count, totalGems, totalGold };
}

export function claimRewardedAd(
  save: SaveData,
  placement: RewardedAdPlacement,
  rng: () => number = Math.random
): {
  ok: boolean;
  reason?: string;
  rewardGems?: number;
  pulledCard?: string;
  newCard?: boolean;
  remaining?: number;
} {
  const today = todayDateKey();
  if (dailyAdsClockBack(save)) {
    return { ok: false, reason: '기기 날짜가 마지막 기록보다 이전이에요. 날짜와 시간을 맞춰 주세요' };
  }
  const ads = ensureFreshDailyAds(save);
  const max = DAILY_AD_LIMITS[placement].maxPerDay;
  if ((ads[placement] ?? 0) >= max) {
    return { ok: false, reason: `오늘 ${DAILY_AD_LIMITS[placement].label} 한도(${max}회)를 모두 사용했어요.`, remaining: 0 };
  }

  if (placement === 'freePull') {
    const res = executeGemSummon(save, { kind: 'standard' }, 1, { useFreeAdPull: true, rng });
    if (!res.ok) return { ok: false, reason: res.reason };
    return {
      ok: true,
      pulledCard: res.cards?.[0],
      newCard: Boolean(res.newCards && res.newCards.length > 0),
      remaining: Math.max(0, max - (save.dailyAds?.freePull ?? 0)),
    };
  }

  if (placement === 'candleRelight') {
    if (!canRelightDailyCandle(save, today)) {
      return { ok: false, reason: '되살릴 수 있는 끊어진 오늘의 촛불 연속 기록이 없어요' };
    }
    relightDailyCandle(save, today);
    ads.candleRelight = (ads.candleRelight ?? 0) + 1;
    persistSave(save);
    return { ok: true, remaining: Math.max(0, max - ads.candleRelight) };
  }

  ads[placement] = (ads[placement] ?? 0) + 1;
  if (placement === 'gems') {
    const rewardGems = AD_REWARD_GEMS;
    save.gems = (save.gems ?? 0) + rewardGems;
    persistSave(save);
    return { ok: true, rewardGems, remaining: Math.max(0, max - ads.gems) };
  }

  if (placement === 'speedBoost') {
    save.speedBoostUntil = Date.now() + SPEED_BOOST_MS;
  }

  persistSave(save);
  return { ok: true, remaining: Math.max(0, max - (ads[placement] ?? 0)) };
}

/** Never writes storage, so it is safe while drawing (see canClaimAttendanceToday) */
export function hasClaimableMissionOrAttendance(save: SaveData): boolean {
  syncMissionPeriods(save);
  if (canClaimAttendanceToday(save)) return true;
  const claimed = new Set(save.missions?.claimed ?? []);
  return activeMissionDefs(new Date(), save).some(m => !claimed.has(m.id) && !missionLockedReason(save, m.id) && m.progressOf(save) >= m.target);
}

// =========================================================================
// CUMULATIVE STAGE STARS (255 + 255 = 510★), REGION CHESTS, VN LOGS & ONBOARDING
// =========================================================================

export function recordStageStars(
  save: SaveData,
  stageId: string,
  stars: [boolean, boolean, boolean],
  hardMode = false
): [boolean, boolean, boolean] {
  if (hardMode) {
    if (!save.hardStageStars) save.hardStageStars = {};
    const prev = save.hardStageStars[stageId] ?? [false, false, false];
    const merged: [boolean, boolean, boolean] = [
      Boolean(prev[0] || stars[0]),
      Boolean(prev[1] || stars[1]),
      Boolean(prev[2] || stars[2]),
    ];
    save.hardStageStars[stageId] = merged;
    return merged;
  }
  if (!save.stageStars) save.stageStars = {};
  const prev = save.stageStars[stageId] ?? [false, false, false];
  const merged: [boolean, boolean, boolean] = [
    Boolean(prev[0] || stars[0]),
    Boolean(prev[1] || stars[1]),
    Boolean(prev[2] || stars[2]),
  ];
  save.stageStars[stageId] = merged;
  return merged;
}

export function claimRegionStarChest(
  save: SaveData,
  chest: RegionStarRewardDef,
  currentRegionStars: number,
  hardMode = isHardModeActive(save)
): { ok: boolean; reason?: string } {
  // Each mode keeps its own list of chests taken, by the chest's own id
  const key = hardMode ? 'hardRegionStarClaims' : 'regionStarClaims';
  const claimed = new Set(save[key] ?? []);
  if (claimed.has(chest.id)) return { ok: false, reason: '이미 받은 별 상자예요' };
  if (currentRegionStars < chest.reqStars) return { ok: false, reason: `지역 별 ${currentRegionStars}개 / 필요 ${chest.reqStars}개` };
  claimed.add(chest.id);
  save[key] = Array.from(claimed);

  if (chest.titleBadge) {
    save.titles = Array.from(new Set([...(save.titles ?? []), chest.titleBadge]));
    if (!save.title) save.title = chest.titleBadge;
  }
  save.gems = (save.gems ?? 0) + chest.rewardGems;
  save.gold += chest.rewardGold;
  grantCardsToSave(save, [chestRewardCard(chest, hardMode)]);
  return { ok: true };
}

export function hasSeenVn(save: SaveData, vnId?: string): boolean {
  if (!vnId) return true;
  return Boolean(save.seenVnScripts?.includes(vnId));
}

export function markVnSeen(save: SaveData, vnId?: string) {
  if (!vnId) return;
  const set = new Set(save.seenVnScripts ?? []);
  set.add(vnId);
  save.seenVnScripts = Array.from(set);
  persistSave(save);
}

export function completePrologueMasterChoice(
  save: SaveData,
  masterId: MasterDef['id'],
  skipTutorial = false
) {
  const idx = save.decks.findIndex(d => d.masterId === masterId);
  if (idx >= 0) save.activeDeckIdx = idx;
  save.chosenStarterMaster = masterId;
  save.tutorialSeen = true;
  if (skipTutorial) save.onboardingSkipped = true;
  persistSave(save);
}

export function skipOnboardingUnlockAll(save: SaveData) {
  save.tutorialSeen = true;
  save.onboardingSkipped = true;
  persistSave(save);
}
