import { pxElementIcon, pxIcon } from '../art/pixelIcons';
import { ASSET } from './assetUrl';
import { showChestOpen, showRewardPop } from './rewardPop';
import {
  buildRandomDuelDeck,
  countSkirmishReward,
  duelCardGate,
  randomDuelPool,
  SKIRMISH_DAILY_REWARDS,
  SKIRMISH_LEVELS,
  SKIRMISH_RIVALS,
  skirmishDeck,
  skirmishRewardsLeft,
  skirmishRivalLock,
  skirmishRivalLockShort,
  type SkirmishLevel,
} from '../data/skirmish';
import { josa, josaRo } from './josa';
import { backTarget } from './back';
import { gearPicture, heroPicture, setHeroLooks } from '../art/heroLook';
import { bossScene, renderCharacterSpriteHtml, renderFaceHtml } from '../art/svgArt';
import { SPRITE_HEIGHT } from '../art/spriteSizes';
import { bgm } from '../audio/bgm';
import { sfx } from '../audio/sfx';
import { twistHealth, withoutLookalikes } from '../engine/setup';
import { BOSS_MOVE_TEXT, RULES } from '../engine/gameEngine';
import {
  canRelightDailyCandle,
  DAILY_REWARD,
  dailyCandleFor,
  dailyGems,
  liveStreak,
  nextDay,
  nextStreakGift,
  winDailyCandle,
  candleWinDay,
  candleLitToday,
  type DailyCandle,
} from '../data/daily';
import {
  grantHeroXp,
  heroLevel,
  isCatchUpHero,
  isRoyalSwapUnlocked,
  isStyleBUnlocked,
} from '../data/heroLevel';
import { heroGateHp, heroGateNote } from '../data/heroGate';
import { clearTowerFloor, isTowerOpen, nextTowerFloor, towerBest, towerFloor, towerReward, TOWER_TITLES, type TowerFloor } from '../data/tower';
import {
  COLLECTIBLE_CARDS,
  deckMainElement,
  ELEMENT_ORDER,
  ELEMENTS,
  strongAgainst,
  getCard,
  MASTERS,
  RARITY_STAR_COUNTS,
  rarityStarsLabel,
  TRIBES,
} from '../data/cards';
import {
  autoPickRandomCraft3,
  claimCollectionMilestone,
  COLLECTION_MILESTONES,
  craftFailPct,
  CRAFT_FAIL_RETURN,
  CRAFT_SIZE,
  RANDOM_CRAFT_GOLD_COST,
  executeBulkSellDuplicates,
  executeRandomCraft3,
  CRAFT_GIFT_CARD,
  grantFirstCraftGift,
  getCardSellPrice,
  getCollectionProgress,
  getMilestoneProgressValue,
  milestoneGoalLabel,
  getSpareCount,
  getUnlockedSpareCount,
  hasClaimableMilestone,
  previewBulkSellDuplicates,
  previewRandomCraft3,
  planBulkSameCraft,
  executeBulkSameCraft,
  sellSingleCardCopy,
  defaultStoreTab,
  undoCardSale,
  displayCraftOdds,
  craftOddsTable,
  getDeckLockedCount,
  CRAFT_STAR_WEIGHTS,
} from '../data/crafting';
import {
  DEFAULT_MASTER_EQUIP,
  EQUIP_ITEMS,
  EQUIP_SET_RESONANCES,
  lostSetLines,
  EQUIP_SLOT_LABELS,
  EQUIP_TIER_NAMES,
  equipLookTiers,
  findEquipDef,
  isEquipOwned,
  NO_GEAR,
  equipTierOf,
  type EquipTier,
  getEquipDef,
  getMasterEquippedIds,
  nextEquipTierPrice,
  tryUpgradeEquip,
  grantEquip,
  EQUIP_UP_PCT,
  resolveMasterEquipBonus,
} from '../data/equipment';
import type { BossMove, MasterEquipBonus } from '../types';
import { BILLING_READY, PACK_HEROES, PRODUCTS } from '../data/products';
import { ALL_HEROES, HERO_SOON, HERO_UNLOCK_NOTE, HERO_UNLOCK_SHORT, HERO_UNLOCK_STAGE, isHeroOpen } from '../data/heroes';
import { baseId, Grade, GRADE_NAMES, gradeGains, gradeOf, GRADES, withGrade } from '../data/grades';
import {
  MAX_COPIES,
  MAX_DECK_SIZE,
  MIN_DECK_SIZE,
  STAGES,
  STARTER_DECK,
  STARTER_DECK_FOREST,
  STARTER_DECK_FROST,
  STARTER_DECK_SPIRIT,
  STARTER_DECK_TACTICAL,
  STARTER_DECK_UNDEAD,
} from '../data/stages';
import { getVnScript } from '../data/vnScripts';
import {
  ELEMENTAL_BOSS_STAGE_IDS,
  evaluateStageStars,
  getCombinedWorldStars,
  getFeatureUnlockStatus,
  getNextWorldStageInRegion,
  getRegionEarnedStars,
  getStageBandOdds,
  hardLandOrder,
  HARD_LAND_STAR_REQ,
  bossRewardCard,
  chestRewardCard,
  getGateTier,
  firstLandEase,
  firstLandWarn,
  getStageStarArray,
  getWorldRegion,
  getStageFor,
  hasClaimableRegionStarChest,
  isHardModeActive,
  isHardModeUnlocked,
  isOnboardingFullyUnlocked,
  isRegionUnlocked,
  pickRoadRegion,
  nextUnlockHint,
  isWorldStageUnlocked,
  replayGold,
  rollStageRewardChoices,
  stageRewardPity,
  TERRAIN_DEFS,
  WORLD_REGIONS,
  ALL_WORLD_STAGES,
  type WorldRegionDef,
  type WorldStageDef,
  tutorialHealth,
} from '../data/worldMap';
import {
  exportVerifiedBackupCode,
  copyBackupCodeToClipboard,
  getRemainingDailyAdCount,
  importVerifiedBackupCode,
  type RewardedAdPlacement,
} from '../state/platformServices';
import {
  addDeckSlot,
  ATTENDANCE_DAYS,
  buildAutoDeck,
  deleteDeckSlot,
  countLv1Creatures,
  fillDeck,
  MIN_LV1_CREATURES,
  canReplaceDeckCardWith,
  canClaimAttendanceToday,
  ACH_GROUPS,
  achMetal,
  claimAllReadyMissions,
  claimAttendanceToday,
  claimMissionReward,
  claimRegionStarChest,
  claimRewardedAd,
  completePrologueMasterChoice,
  executeGemSummon,
  executeGoldSummon,
  getGoldSummonOddsDisclosure,
  GOLD_STAR_ODDS,
  GOLD_SUMMON_DAILY_MAX,
  GOLD_SUMMON_PRICE,
  goldSummonsLeft,
  isGoldSummonOpen,
  GEM_COST_SINGLE,
  GEM_COST_TEN,
  GemBannerKind,
  GemBannerSpec,
  getActiveDeck,
  getGemSummonOddsDisclosure,
  getMasterStyle,
  grantCardsToSave,
  grantEndingStagReward,
  hasClaimableMissionOrAttendance,
  hasSeenVn,
  isCardDiscovered,
  isCardLocked,
  loadReport,
  loadSave,
  markVnSeen,
  MAX_DECK_SLOTS,
  MISSION_DEFS,
  activeMissionDefs,
  missionLockedReason,
  recordDailyStat,
  normalizeLoadedSave,
  persistSave,
  recordBeforeImport,
  keepBeforeImport,
  dropBeforeImport,
  BOSS_UR_CARDS,
  elementBannerSideCards,
  recordMissionStat,
  recordStageStars,
  renameDeck,
  resetSaveData,
  saveErrorState,
  setMasterStyle,
  skipOnboardingUnlockAll,
  syncMissionPeriods,
  toggleCardLock,
  unlockHeroForClearedStage,
  upgradeDeckToBestGrades,
  UR_PITY_LIMIT,
  GEM_RARITY_ODDS,
  GEM_TEN_GUARANTEE_ODDS,
  GEM_FOIL_ODDS_NORMAL,
  GEM_FOIL_ODDS_TEN_SLOT,
  deckRoomFor,
  validateDeck,
} from '../state/storage';
import type {
  CardDef,
  CardType,
  ElementType,
  EquipSlot,
  MasterDef,
  MasterStyle,
  Rarity,
  SaveData,
  StageDef,
  Tribe,
  VnTextSpeed,
} from '../types';
import { BattleController, resetHints, syncDefaultBattleSpeed, syncTapToPlace, type BattleResultSummary } from './battleView';
import {
  renderCardDetailModalHtml,
  renderDeckCardHtml,
  renderCardFace,
  renderCardMiniHtml,
  renderMysteryCardModalHtml,
  cardSourcePlaces,
  cardSourceShort,
  gatedGoButtons,
} from './cardHtml';
import { COUPONS_OPEN, redeemCoupon } from '../state/testCoupon';
import { AD_REWARD_GEMS, dailyAdsClockBack, DAILY_AD_LIMITS, speedBoostLeftMs, todayDateKey } from '../state/platformServices';
import { adOutcomeNote, adPrivacyOptionsNeeded, playRewardedAd, playRewardedAdFor, showAdPrivacyOptions } from '../state/ads';
import { burstAt, loadFilms, playFilm, type ShowTier, TURN_DELAY } from './cinema';
import { type CraftShowKind, playCraftShow, preloadCraftFilm } from './craftShow';
import { VnPlayer } from './vnPlayer';

/** Representative monster & backdrop card shown on the front of each sealed foil booster pack. */
const PACK_COVER: Record<string, string> = {
  basic: 'f_knight',
  royal: 'l_valkyrie',
  fire: 'f_dragon',
  water: 'w_leviathan',
  forest: 'g_treant',
  light: 'l_seraph',
  dark: 'd_demon',
  undead: 'd_stag',
  fallen: 'd_demon',
  neutral: 'n_captain',
};

/** Card shown for each element's own summon: its best (★★★★) card */
const ELEMENT_COVER: Record<Exclude<ElementType, 'neutral'>, string> = {
  fire: 'f_surt',
  water: 'w_skadi',
  forest: 'g_fenrir',
  light: 'l_sol',
  dark: 'd_demon',
};

/** Pixel menu icons of the home screen (28 art pixels, drawn for the gold and navy UI) */
const homeIcon = (name: 'deck' | 'craft' | 'summon' | 'store' | 'codex' | 'mission' | 'dress' | 'chest') =>
  `<img class="hm-ic" src="./assets/ui/icons/${name}.png" alt="" draggable="false" />`;
/** Set after the first add or remove on the deck screen; until then the tap hint stays up on phones */
const DECK_HINT_KEY = 'card_road_deck_hint_seen';
/** Chained-lock pictures (73e6732): a card-sized one over a locked card, a square one in a locked rival's box */
const LOCK_CARD = '<img class="lock-x-card" src="./assets/ui/lock_x_card.png" alt="" draggable="false" aria-hidden="true" />';
const LOCK_BOX = '<img class="lock-x" src="./assets/ui/lock_x.png" width="64" height="64" alt="" draggable="false" aria-hidden="true" />';
/** The three words on a card, said the same way in the deck, craft, store and summon sheets */
const CARD_KEY =
  '<p class="card-key"><b>별(★)</b>은 카드마다 정해진 체급, <b>홀로 등급</b>은 조합으로 올리는 등급이에요. <b>Lv.2</b>부터는 생물을 바쳐서 불러요.</p>';

/** Short words for the "받을 보상" line, so three or four waiting things all fit by name */
/** How each hero fights, in one line (first launch and the hero page) */
const HERO_LINES: Record<MasterDef['id'], string> = {
  roan: '여러 속성의 용병을 아울러 진형 재정비와 일제사격으로 전장을 지휘해요',
  kain: '빠르게 몰아치는 화염 검술로 적진을 돌파해요',
  erin: '야수와 정령을 키우고 덩굴로 적의 발을 묶어요',
  chloe: '빙결과 해류로 적 진형을 단숨에 뒤집어요',
  sera: '보호막과 기도로 아군을 든든하게 지켜 줘요',
  nox: '쓰러진 아군의 영혼까지 새로운 힘으로 바꿔요',
};
const WAITING_SHORT: Record<string, string> = { 출석: '출석', 미션: '미션', 업적: '업적', '별 상자': '상자', '무료 소환': '소환', '도감 보상': '도감' };
const HOME_NAV_ICON = { deck: 'deck', craft: 'craft', shop: 'summon', store: 'store', collection: 'codex' } as const;

const LOBBY_ICONS = {
  store: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l1 13H4z"/><path d="M8.5 11V6.5a3.5 3.5 0 0 1 7 0V11"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
  chevron: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="7 4 13 10 7 16"/></svg>`,
  filter: `<img class="px-ui-ic" src="./assets/ui/icons/filter_more.png" width="16" height="16" alt="" draggable="false" />`,
  chart: `<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="10" width="3" height="7" rx="0.8"/><rect x="8.5" y="6" width="3" height="11" rx="0.8"/><rect x="14" y="3" width="3" height="14" rx="0.8"/></svg>`,
  info: `<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="4.4" r="0.9" fill="currentColor" stroke="none"/><line x1="8" y1="7.3" x2="8" y2="11.8"/></svg>`,
  deck: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3" width="13" height="17" rx="2"/><path d="M4 7v11a2 2 0 0 0 2 2h10"/><path d="M12.5 8.5 15 11.5l-2.5 3-2.5-3z"/></svg>`,
  craft: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 19.5 8.5 16.5 19.5 7.5 19.5 4.5 8.5"/><circle cx="12" cy="11.5" r="3"/><path d="M12 2.5v6M4.5 8.5l4.8 1.8M19.5 8.5l-4.8 1.8"/></svg>`,
  shop: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 14.6 8l6 .8-4.4 4.2 1.1 6-5.3-2.9L6.7 19l1.1-6L3.4 8.8l6-.8z"/></svg>`,
  collection: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H19v18H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H19"/><path d="M12 7l2.2 3-2.2 3-2.2-3z"/></svg>`,
  guide: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><polyline points="14 2 14 7 19 7"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>`,
  story: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5a2.5 2.5 0 0 1 2.5 2.5z"/></svg>`,
  chest: `<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="15" height="10" rx="2"/><path d="M2.5 9.5h15"/><path d="M4 7l2-3.5h8L16 7"/><rect x="8.5" y="8.2" width="3" height="3.2" rx="0.6"/></svg>`,
};

/** Where each region sits on map/world.png, in percent */
const MAP_SPOTS: Record<string, [number, number]> = {
  reg_border: [51, 55],
  reg_forest: [19, 70],
  reg_fire: [80, 72],
  reg_water: [25, 41],
  reg_light: [75, 38],
  reg_dark: [51, 88],
  reg_constellation: [50, 23],
};

/** Set once the star isle's awakening has been shown */
const ISLE_SEEN_KEY = 'card_road_isle_seen';

/** Ground picture of a region in assets/map */
const landOf = (reg: WorldRegionDef) => (reg.id === 'reg_constellation' ? 'star' : reg.id.replace('reg_', ''));

/** A sealed deck: the card back's crest on cloth in the pack's colour */
function renderPackHtml(skin: string): string {
  const safe =
    skin === 'neutral'
      ? 'star'
      : ['basic', 'royal', 'star', 'boss', 'fire', 'water', 'forest', 'light', 'dark'].includes(skin)
        ? skin
        : 'basic';
  return `<div class="pk"><img src="./assets/ui/pack_${safe}.png" alt="" draggable="false" /></div>`;
}

/** True for the first copy, in this opening, of a card the player had never owned */
const isFirstFind = (cards: string[], found: string[], i: number) =>
  found.includes(baseId(cards[i])) && cards.findIndex(id => baseId(id) === baseId(cards[i])) === i;

const NEW_STAMP = '<em class="new-stamp">새 카드</em>';
/** How many results pages have shown the stars vs grade legend */
const SUM_KEY_SEEN = 'card_road_sum_key_seen';

/** How grand a card's entrance should be */
function showTier(cardId: string): ShowTier {
  const g = gradeOf(cardId);
  const r = getCard(cardId).rarity;
  return g === 5 || r === 'UR' ? 3 : g === 4 ? 2 : g === 3 || r === 'SR' ? 1 : 0;
}

const STAR_RANK: Record<Rarity, number> = { N: 0, R: 1, SR: 2, UR: 3 };
/** Reveal order: stars first, then holo grade, so the best card by stars is always last */
const revealRank = (cardId: string) => STAR_RANK[getCard(cardId).rarity] * 10 + gradeOf(cardId);

/** A ★★★ card that is not already a grand reveal: its back glows blue and it waits a beat before turning
 *  (weaker than the ★★★★ / 영웅·전설 show, no new pictures) */
const SR_PAUSE_MS = 650;
const isSrPause = (cardId: string) => getCard(cardId).rarity === 'SR' && showTier(cardId) < 2;

/** Face-down card that turns over; is-fresh is added once, when it first appears */
function renderTurningCard(cardId: string, key: string, isNew: boolean): string {
  const t = showTier(cardId);
  const sr = isSrPause(cardId);
  return `<div class="op-flip t${t} ${sr ? 'is-sr' : ''}" data-flip="${key}" data-tier="${t}" ${sr ? 'data-sr="1"' : ''} style="--d:${sr ? SR_PAUSE_MS : TURN_DELAY[t]}ms"><img class="op-back" src="./assets/cards/back.png" alt="" draggable="false" />${renderCardFace(getCard(cardId))}${isNew ? NEW_STAMP : ''}</div>`;
}

/** Where a mission is done: its 가기 button goes there */
const MISSION_GO: Record<string, 'stages' | 'daily' | 'shop' | 'craft'> = {
  m_daily_battle1: 'stages', m_daily_win1: 'stages', m_daily_skill3: 'stages', m_daily_ult1: 'stages', m_daily_sac2: 'stages',
  m_daily_spell3: 'stages', m_daily_star3: 'stages', m_daily_hero: 'stages', m_daily_candle: 'daily', m_daily_summon1: 'shop',
  m_weekly_win5: 'stages', m_weekly_battle10: 'stages', m_weekly_candle3: 'daily', m_weekly_summon3: 'shop', m_weekly_craft3: 'craft',
};
/** Time left today, short: '5시간 12분' */
function untilMidnight(now = new Date()): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const min = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60000));
  return Math.floor(min / 60) ? `${Math.floor(min / 60)}시간 ${min % 60}분` : `${min}분`;
}
/** Time left this week (the week turns on Monday at 0:00) */
function untilMonday(now = new Date()): string {
  const days = (8 - (now.getDay() || 7)) % 7 || 7;
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  const hours = Math.ceil((next.getTime() - now.getTime()) / 3600000);
  return hours >= 24 ? `${Math.floor(hours / 24)}일 ${hours % 24}시간` : `${hours}시간`;
}

/** Time until the daily gifts come back (local midnight, the same day key the ad limits use) */
function storeResetLeft(now = new Date()): string {
  return `새 선물까지 ${untilMidnight(now)}`;
}

const SPENDS = '[data-claim-reg-chest], [data-unlock-equip], [data-upgrade-equip], [data-act="useHero"], [data-sell-card], [data-act="execBulkSell"], [data-act="skipOnboarding"], [data-act="importBackupCode"], [data-act="confirmResetSave"], [data-claim-ad], [data-act="deleteDeck"], [data-act="autoDeck"], [data-act="newDeck"], [data-act="bulkSameCraft"], [data-act="bulkCraftGo"], [data-act="execRandomCraft"], [data-act="autoPickRandomCraft"], [data-rc-add3], [data-close-craft-reveal="again"], [data-act="gemSummon1"], [data-act="gemSummon10"], [data-act="goldSummon1"], [data-act="goldSummon5"], [data-act="replayGemSummon"], [data-act="replayGemSummonOne"], [data-toggle-lock]';

/** Menus that open during the first land */
const NEW_DOORS = [['deck', '덱'], ['equip', '장비'], ['shop', '소환과 상점'], ['missions', '미션'], ['craft', '조합'], ['skirmish', '자유 대전']] as const;
const APP_VERSION = '0.3.2';
const SUPPORT_EMAIL = 'sounghan94@gmail.com';
/** The full privacy policy online, the same page as the store listing; empty until it is published */
const PRIVACY_URL = 'https://naxa-dev.github.io/privacy.html';
const PLAY_STORE_WEB_URL = 'https://play.google.com/store/apps/details?id=com.naxa.cardroad';

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function defaultStarterCardsForHero(masterId: MasterDef['id']): string[] {
  switch (masterId) {
    case 'roan':
      return STARTER_DECK_TACTICAL.slice();
    case 'erin':
      return STARTER_DECK_FOREST.slice();
    case 'chloe':
      return STARTER_DECK_FROST.slice();
    case 'sera':
      return STARTER_DECK_SPIRIT.slice();
    case 'nox':
      return STARTER_DECK_UNDEAD.slice();
    default:
      return STARTER_DECK.slice();
  }
}

/** Gates passed and stars earned, as two large figures with bars */
const regionStats = (done: number, total: number, stars: { earned: number; max: number }) => `
  <dl class="rg-stats">
    <div><dt>지나온 관문</dt><dd><b>${done}</b> / ${total}</dd><i style="--v:${(done / total) * 100}%"></i></div>
    <div class="is-star"><dt>모은 별</dt><dd>${pxIcon('star', 18)}<b>${stars.earned}</b> / ${stars.max}</dd><i style="--v:${(stars.earned / stars.max) * 100}%"></i></div>
  </dl>`;

interface CodexPage {
  el: ElementType | 'rewards';
  cards: CardDef[];
  /** Blank right-hand page that closes a chapter, so the next chapter opens on a left page */
  end?: boolean;
}

/** Two pages side by side: wide screens held sideways. An upright tablet keeps one page, wide enough to read */
const WIDE_BOOK = typeof window === 'undefined' ? null : window.matchMedia('(min-width: 860px) and (orientation: landscape)');
/** Where older versions kept the codex's seen cards, outside the save: read once into the save, then removed */
const CODEX_SEEN_KEY = 'card_road_codex_seen';
/** The world region whose wins drop each element's cards */
const REGION_OF_EL: Record<ElementType, string> = { fire: 'reg_fire', water: 'reg_water', forest: 'reg_forest', light: 'reg_light', dark: 'reg_dark', neutral: 'reg_border' };
/** Landscape phone: the codex shows 4 x 2 cards a page */
/** Upright screens show the deck as card faces, sideways ones as art plus a name strip: only that one is drawn */
const UPRIGHT = typeof window === 'undefined' ? null : window.matchMedia('(orientation: portrait)');
const LOW_BOOK = typeof window === 'undefined' ? null : window.matchMedia('(orientation: landscape) and (max-height: 500px)');
/** Tall upright screen: the codex shows 3 x 3 cards a page instead of 3 x 2. Below 840 nine cards would shrink past reading */
const TALL_BOOK = typeof window === 'undefined' ? null : window.matchMedia('(orientation: portrait) and (min-height: 840px)');

const TYPE_NAMES = { creature: '생물', spell: '마법', trap: '함정', land: '땅' } as const;

/** Cards a codex page holds: 3 x 3 on a tall upright screen or a two-page spread, one row of 5 on a phone held sideways (big enough to read), else 3 x 2 */
const codexPerPage = () => (TALL_BOOK?.matches || WIDE_BOOK?.matches ? 9 : LOW_BOOK?.matches ? 5 : 6);

const CODEX_NO_MAP = new Map<string, number>(COLLECTIBLE_CARDS.map((c, i) => [c.id, i + 1]));

const SKIRMISH_PICK_KEY = 'card_road_skirmish_pick';
function readSkirmishPick(): { idx: number; diff: SkirmishLevel } {
  try {
    const v = JSON.parse(localStorage.getItem(SKIRMISH_PICK_KEY) ?? 'null');
    const idx = Number.isInteger(v?.idx) && v.idx >= 0 && v.idx < SKIRMISH_RIVALS.length && !SKIRMISH_RIVALS[v.idx].guardian ? v.idx : 0;
    const diff: SkirmishLevel = v && typeof v.diff === 'string' && v.diff in SKIRMISH_LEVELS ? v.diff : 'normal';
    return { idx, diff };
  } catch {
    return { idx: 0, diff: 'normal' };
  }
}
function saveSkirmishPick(idx: number, diff: SkirmishLevel) {
  try {
    localStorage.setItem(SKIRMISH_PICK_KEY, JSON.stringify({ idx, diff }));
  } catch {
    /* storage blocked: the pick lasts this session */
  }
}

function renderRivalFullSprite(st: StageDef): string {
  const file = st.guardian ? 'stag' : st.sprite ?? MASTERS[st.masterId].motif.replace('master_', '');
  const nh = SPRITE_HEIGHT[file] ?? 54;
  return `<img class="px-sprite" src="./assets/sprites/${file}.png" alt="${st.name}" draggable="false" style="--nh:${nh};--sp-flip:-1" />`;
}

type ScreenId = 'home' | 'stages' | 'skirmish' | 'deck' | 'craft' | 'shop' | 'store' | 'collection' | 'guide' | 'battle';

/** The dialog on top, if any: the last open modal in the page. */
function topDialog(scope: ParentNode = document): HTMLElement | null {
  const all = scope.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]');
  return all.length ? all[all.length - 1] : null;
}

/** Controls a keyboard can reach inside an element, in order. */
function focusables(scope: HTMLElement): HTMLElement[] {
  return Array.from(
    scope.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
  ).filter(el => (el.offsetParent !== null || el === document.activeElement) && shown(el));
}

/** Visible now, not waiting behind an opening animation that hides it. */
function shown(el: HTMLElement): boolean {
  return el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : getComputedStyle(el).visibility === 'visible';
}

/** A selector that finds the same control again after the page is drawn anew. */
function focusKey(el: HTMLElement | null | undefined): string {
  if (!el) return '';
  if (el.id) return `#${CSS.escape(el.id)}`;
  for (const a of Array.from(el.attributes)) {
    if (a.name.startsWith('data-') && !a.name.startsWith('data-modal')) return `${el.tagName.toLowerCase()}[${a.name}="${CSS.escape(a.value)}"]`;
  }
  return '';
}

/** Attack on a sword and health on a heart, for the bottom corners of a card face in a box */
function cornerStatsHtml(c: CardDef): string {
  return c.type === 'creature'
    ? `<span class="dk-corner" aria-hidden="true"><span class="dk-ts"><i class="a">${pxIcon('sword', 11)}<b>${c.atk}</b></i><i class="h">${pxIcon('heart', 11)}<b>${c.hp}</b></i></span></span>`
    : '';
}

/**
 * Cells a long card list starts with. A phone sees about a dozen at a time, and every tap redraws them all,
 * so it starts with half; a wide screen needs them all to fill the box (an unfilled box could not be scrolled for more).
 */
const firstGridCap = () => (window.innerWidth <= 480 && window.innerHeight <= 960 ? 30 : 60);

export class AppShell {
  private root: HTMLElement;
  private save: SaveData;
  private screen: ScreenId = 'home';
  private dailyOpen = false;
  private towerOpen = false;
  private battle: BattleController | null = null;
  private activeVn: VnPlayer | null = null;

  private elFilter: ElementType | 'all' = 'all';
  private rarityFilter: Rarity | 'all' = 'all';
  /** The grade row in the filter panel (deck and craft) */
  private gradeFilter: Grade | 'all' = 'all';
  private typeFilter: CardType | 'all' = 'all';
  /** Deck box only: creatures of one Lv (tier) */
  private tierFilter: 1 | 2 | 3 | 'all' = 'all';
  private tribeFilter: Tribe | 'all' = 'all';
  private deckFilterOpen = false;
  private deckSearchQuery = '';
  private deckSortBy: 'cost' | 'rarity' | 'grade' | 'name' = 'cost';
  /** Cards just summoned: first in the box and marked, until the deck screen is left */
  private deckFresh = new Set<string>();
  /** Deck box: show only cards that can still go in */
  private deckAddableOnly = false;
  private deckRenaming = false;
  /** Rebuilding a full deck and deleting a deck each wait for a second tap */
  private deckAutoAsk = false;
  /** What the rebuild was asked under: a changed hero, deck or filter calls the question off */
  private deckAutoAskFor = '';
  private autoDeckKey(): string {
    return `${this.save.activeDeckIdx}|${getActiveDeck(this.save).masterId}`;
  }
  /** The message the undo button belongs to: claimed on the first render after a change */
  private deckUndoMsg: string | null = null;
  /** Where focus goes back when the card detail closes */
  private modalReturn: string | null = null;
  private deckSwapScroll = false;
  /** Set by renderDeck: the full reason a card cannot go in */
  private deckBlockWhy: ((id: string) => string) | null = null;
  /** Cards the last fill put in, lit in the deck list */
  private deckFilled: string[] = [];
  private deckDeleteAsk = false;
  /** "+ 새 덱" opens a row to pick how the new deck starts: recommended cards, a copy, or empty */
  private deckNewAsk = false;
  /** The deck just deleted, kept until another deck action so one tap can bring it back */
  private deckDeleted: { deck: SaveData['decks'][number]; idx: number; msg: string } | null = null;
  /** The deck before auto-fill or bulk upgrade replaced it, for one-tap undo */
  private deckBefore: string[] | null = null;
  /** Single removals and swaps in a row, newest last, so 되돌리기 can step back more than once (top === deckBefore) */
  private deckUndoStack: string[][] = [];
  private pushDeckUndo(before: string[]) {
    // Another action replaced or cleared deckBefore since the last push: the old chain no longer leads anywhere
    if (this.deckBefore !== this.deckUndoStack[this.deckUndoStack.length - 1]) this.deckUndoStack = [];
    this.deckUndoStack.push(before);
    if (this.deckUndoStack.length > 10) this.deckUndoStack.shift();
    this.deckBefore = before;
  }
  private deckInfoOpen = false;
  /** The hero looked at on the hero page (locked ones too); null: the deck's own hero */
  private heroPeek: MasterDef['id'] | null = null;
  /** What a fill leans on: the element picked in the box filter, else the one most of the deck's cards share, else the hero's */
  private fillElement(): ElementType {
    if (this.elFilter !== 'all') return this.elFilter;
    const deck = getActiveDeck(this.save);
    const n = new Map<ElementType, number>();
    for (const id of deck.cards) {
      const el = getCard(id).el;
      if (el !== 'neutral') n.set(el, (n.get(el) ?? 0) + 1);
    }
    const top = [...n].sort((a, b) => b[1] - a[1])[0];
    return top && top[1] * 2 > deck.cards.length ? top[0] : MASTERS[deck.masterId].el;
  }
  /** The gate the deck is being made for (the one asked about, else the next on the road) and the element that hits it for 1.5x */
  private deckAim(): { name: string; beats: ElementType } | null {
    const hard = this.isHardWorld();
    const back = this.deckReturn;
    const cleared = this.clearedStageList(hard);
    const id = back?.screen === 'stages' ? back.stageId : back?.screen === 'skirmish' || back?.screen === 'home' ? null : this.roadRegion().stages.find(s => !cleared.includes(s.id))?.id;
    const st = id ? getStageFor(this.save, id, hard) : undefined;
    const foe = st && deckMainElement(st.deck);
    const beats = foe && strongAgainst(foe);
    return st && beats ? { name: st.name, beats } : null;
  }
  /** The hero page: big art, how they fight, both schools and the cards that suit them. Locked heroes can be looked at too. */
  private renderHeroPage(): string {
    const deck = getActiveDeck(this.save);
    const id = this.heroPeek ?? deck.masterId;
    const m = MASTERS[id];
    const short = (x: MasterDef['id']) => MASTERS[x].name.split(' ').pop()!;
    const open = isHeroOpen(this.save, id);
    const mine = id === deck.masterId;
    const lv = heroLevel(this.save, id);
    const bOpen = open && isStyleBUnlocked(this.save, id);
    const style: MasterStyle = bOpen ? getMasterStyle(this.save, id, mine ? this.save.activeDeckIdx : undefined) : 'A';
    const eq = resolveMasterEquipBonus(this.save, id);
    const at = ALL_HEROES.indexOf(id);
    const step = (d: number) => ALL_HEROES[(at + d + ALL_HEROES.length) % ALL_HEROES.length];
    // Owned cards of the hero's element, the rarest first
    const cards = COLLECTIBLE_CARDS.filter(c => c.el === m.el && GRADES.some(g => (this.save.collection[withGrade(c.id, g)] ?? 0) > 0))
      .sort((a, b) => RARITY_STAR_COUNTS[b.rarity] - RARITY_STAR_COUNTS[a.rarity] || b.cost - a.cost)
      .slice(0, 3);
    const school = (s: MasterStyle) => {
      const on = mine && style === s;
      const shut = s === 'B' && !bOpen;
      const name = s === 'B' ? m.styleBName : m.skillName;
      const inner = `<small>유파 ${s} · 소울 ${Math.max(1, (s === 'B' ? m.styleBCost : m.skillCost) - eq.skillCostDiscount)}${shut ? ` · ${pxIcon('lock', 11)} Lv.3에 열림` : on ? ' · 쓰는 중' : ''}</small><b>${name}</b><span>${s === 'B' ? m.styleBDesc : m.skillDesc}</span>`;
      return mine
        ? `<button class="hr-school ${on ? 'on' : ''} ${shut ? 'is-shut' : ''}" data-pick-style="${s}" data-style-master="${id}" data-style-deck="${this.save.activeDeckIdx}" aria-pressed="${on}" ${shut ? 'aria-disabled="true"' : ''}>${inner}</button>`
        : `<div class="hr-school ${shut ? 'is-shut' : ''}">${inner}</div>`;
    };
    return `
      <div class="hr-page el-${m.el}" role="dialog" aria-modal="true" aria-label="주인공">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${m.el}_tall.png');--wide:url('${ASSET}scenes/${m.el}_wide.png')" aria-hidden="true"></div>
        <header><button class="hp-link dk-back" data-act="toggleDeckInfo">‹ 덱</button><h2>주인공</h2></header>
        <div class="hr-art ${open ? '' : 'is-shut'}">
          <img src="./assets/sprites/ult_${id}.png" alt="" draggable="false" />
          <button class="hr-step" data-hero-peek="${step(-1)}" aria-label="이전 주인공 ${short(step(-1))}">‹</button>
          <button class="hr-step is-next" data-hero-peek="${step(1)}" aria-label="다음 주인공 ${short(step(1))}">›</button>
        </div>
        <div class="hr-body">
          <p class="hr-role">${pxElementIcon(m.el, 15)} ${m.name.slice(0, -short(id).length).trim()}</p>
          <h3>${short(id)}${open ? ` <em>Lv.${lv}</em>` : ''}${open && isCatchUpHero(this.save, id) ? ' <em class="is-up">경험치 2.5배</em>' : ''}</h3>
          <p class="hr-line">${HERO_LINES[id]}</p>
          ${this.toastMsg ? `<p class="hr-said" role="status">${this.toastMsg}</p>` : ''}
          <dl><div><dt>체력</dt><dd>${m.hp + eq.bonusHp}</dd></div><div><dt>공격력</dt><dd>${m.atk + eq.bonusAtk}</dd></div><div><dt>속성</dt><dd>${ELEMENTS[m.el].name}</dd></div></dl>
          <div class="hr-schools">${school('A')}${school('B')}</div>
          <p class="hr-more"><b>결전 기술 · ${m.ultName}</b> ${m.ultDesc}</p>
          <p class="hr-more"><b>왕의 교대${open && isRoyalSwapUnlocked(this.save, id) ? '' : ' · Lv.6에 열림'}</b> ${m.royalSwapDesc}</p>
          ${cards.length ? `<div class="hr-cards"><b>어울리는 내 카드</b><div>${cards.map(c => `<button data-inspect-card="${c.id}" aria-label="${c.name} 자세히">${renderCardMiniHtml(c.id)}</button>`).join('')}</div></div>` : ''}
        </div>
        <div class="hr-foot">
          <div class="hr-faces" role="group" aria-label="주인공 고르기">${ALL_HEROES.map(h => {
            const shut = !isHeroOpen(this.save, h);
            return `<button class="hr-face el-${MASTERS[h].el} ${h === id ? 'on' : ''} ${shut ? 'is-shut' : ''}" data-hero-peek="${h}" aria-pressed="${h === id}" aria-label="${short(h)}${shut ? ', 아직 합류 전' : ''}${h === deck.masterId ? ', 지금 주인공' : ''}">${renderFaceHtml(MASTERS[h].motif, MASTERS[h].el)}${shut ? `<i>${pxIcon('lock', 12)}</i>` : ''}<span>${short(h)}</span></button>`;
          }).join('')}</div>
          ${
            open
              ? mine
                ? '<button class="hp-go" data-act="toggleDeckInfo">덱으로 돌아가기</button>'
                : `<button class="hp-go" data-pick-master="${id}">${josaRo(short(id))} 바꾸기</button>`
              : `<p class="hr-lock">${pxIcon('lock', 14)} ${HERO_UNLOCK_NOTE[id] ?? HERO_SOON}</p>`
          }
        </div>
      </div>`;
  }
  /** The deck list sheet ("덱 2/4 ▾"): pick a deck, make one, rename or delete */
  private deckListOpen = false;
  /** The first-craft gift was just handed over: its note shows on the craft screen until closed */
  private craftGiftNote = false;
  /** Kinds of card the deck box shows under the current filter, for the filter's "N종 보기" button */
  private deckShownKinds = 0;
  /** Phones held upright: the deck strip and the box of owned cards together (the default),
   *  or, after 덱 크게 보기, the whole deck as a wall of cards */
  private deckPicking = true;
  /** Where the deck screen was opened from (a stage briefing or skirmish), so 출전 goes back there */
  /** Where the deck's way back leads: a gate's briefing, a region road or the map (stageId null), or 자유 대전 */
  private deckReturn: { screen: 'stages'; stageId: string | null; regionId: string | null } | { screen: 'skirmish' } | { screen: 'shop' } | { screen: 'home'; open: 'tower' | 'daily' } | null = null;
  /** Where the deck's way back should lead when the deck is opened from a battle's result */
  private deckReturnNext: { screen: 'stages'; stageId: string | null; regionId: string | null } | { screen: 'skirmish' } | { screen: 'shop' } | { screen: 'home'; open: 'tower' | 'daily' } | null = null;
  /** When a held card opened its detail: the click that ends the hold must not also act on the card */
  private holdOpenedAt = 0;
  /** Set by a deck action that should be read out again even when its words are the same as before */
  private speakAgain = false;
  /** The words shown when the locked 출전 was tapped: they stay in warning colour */
  private deckWarn = '';
  /** The card just added completed the deck: 출전 lights up once */
  private deckDone = false;
  /** Pinch zoom is off only while a battle is on screen */
  private zoomOff = false;
  private deckLastAdded: string | null = null;
  private pendingSwapCardId: string | null = null;
  private codexPage = 0;
  /** Codex filter: every card, only the ones owned, or only the ones still missing */
  private codexFilter: 'all' | 'owned' | 'missing' = 'all';
  /** Cards shown as NEW during this codex visit: they stay stamped until you leave */
  private codexNewVisit = new Set<string>();
  /** Chapter on screen, so a layout change keeps it and the next visit this run opens on it */
  private codexEl: CodexPage['el'] | null = null;
  /** Left the codex for a region, summon, craft or the deck: the way back, to the same page and view */
  private backToCodex: { page: number; filter: 'all' | 'owned' | 'missing'; el?: string; offset?: number } | null = null;
  /** The codex's name search is open */
  private codexFindOpen = false;
  /** The road was opened by home's 이어하기: its back link goes home, not to the map */
  private roadFromHome = false;
  /** Briefing to open once navigate() has cleared the old one */
  private briefingStageIdNext: string | null = null;
  private homeToastTimer = 0;
  /** The battle just settled beat a guardian for the first time */
  private bossFirstClear = false;
  /** The move-save page was opened from the first welcome, so its back closes it */
  private moveFromWelcome = false;
  private codexTurn: 'next' | 'prev' | '' = '';

  // Unified 3-Card Synthesis Altar
  private sellPick: string | null = null;
  /** First tap on bulk sell asks, the second sells */
  private bulkAsk = false;
  private randomCraftSlots: string[] = [];
  private craftReveal: {
    kicker?: string;
    title: string;
    subtitle: string;
    cardId: string;
    newlyDiscovered?: boolean;
    extra?: string[];
    /** 한 번에 조합: the cards handed back by sets that failed, shown greyed in the strip */
    failedBack?: string[];
    summary?: string;
    /** Gems and gold that fly to the purse once this sheet is closed */
    pop?: { gems?: number; gold?: number; label?: string };
    down?: boolean;
    /** Five of one card went up a grade: the card as it was, shown beside the new one */
    wasId?: string;
    /** No cards fly together on the altar (한 번에 조합 never used the altar) */
    noMerge?: boolean;
    /** An ad pull: how many more are left today, for "광고 보고 1번 더" */
    adAgain?: number;
  } | null = null;

  // Gem Summon Sanctum & Legal Odds Modal
  private storeTab: 'buy' | 'goods' | 'sell' = 'buy';
  /** Purse as the store last drew it, so a new gem or gold count can pop */
  private stPurse: { gems: number; gold: number } | null = null;
  /** The single sale that the status line can still take back */
  /** The last sale (one card or a whole bulk sale), kept while in the store so it can be put back */
  private sellUndo: { items: { id: string; n: number }[]; gold: number } | null = null;
  /** The tab the next visit to the store opens on (set by the door used); null lets the store choose */
  private storeTabNext: 'buy' | 'sell' | null = null;
  /** A rewarded ad is playing: every gift button waits */
  private adBusy = false;
  /** Came to the store from the summon screen: a way back there */
  private backToSummon = false;
  /** Sell tab order */
  private storeSort: 'book' | 'price' | 'spare' = 'book';
  private stTick = 0;
  private saveRoomOpen = false;
  /** The rules were opened from settings: their back button returns there */
  private guideFromSettings = false;
  /** The rules' table of contents is open */
  private ruleToc = false;
  private saveWarnDismissed = false;
  /** Card already turned over, so a re-render does not play it again */
  private flipShown = '';
  private turnUntil = 0;
  private codexFindQuery = '';
  private codexFindHits: string[] = [];
  private packPageKey = '';
  private replayReadyAt = 0;
  /** The saved summon kind is read once, on the first visit to the summon screen */
  private gemBannerRestored = false;
  private gemBannerKind: GemBannerKind = 'standard';
  private gemBannerEl: Exclude<ElementType, 'neutral'> = 'fire';
  private oddsModalOpen = false;
  /** The gold summon tab (balance stage 5) and its odds sheet */
  private goldTab = false;
  /** Free duel: the player's own deck or a random deck for both sides (balance stage 5) */
  private skirmishDeckMode: 'mine' | 'random' = 'mine';
  private goldOddsOpen = false;
  /** The odds sheet opened from an ad free pull: it always shows the standard summon, what the ad pull draws */
  private oddsStandard = false;
  private exportedBackupCode = '';
  /** A pasted code kept between redraws of the move page */
  private importDraft = '';
  /** Why the last code could not be read, shown in the receive box */
  private importError = '';
  private couponDraft = '';
  private couponNote = '';
  /** 되돌리기 pressed once: the confirm shows */
  private undoAsk = false;
  /** The record replaced by the last import can still be brought back (this run only) */
  private importUndoReady = false;
  /** Why 2배속 is locked, said under the speed row where it was tapped */
  private speedNote = '';

  // Master 3-Slot Equipment Customization Studio Modal
  private equipModalOpen = false;
  private equipMasterId: MasterDef['id'] | null = null;
  private equipSlotTab: EquipSlot = 'head';
  /** The fourth tab of the dressing room: tactics style instead of a gear slot */
  private equipStyleTab = false;
  /** 겉모습 올리기 asked once on this piece: the second tap pays */
  private equipUpAsk: string | null = null;
  /** "지금 덱을 ○○로" asked once: the second tap changes the deck's hero */
  private equipUseAsk = false;
  /** Piece being tried on; null shows what is worn */
  /** Unbought pieces being tried on, one per slot: they stay on while the other slots are looked at */
  private equipTries: Partial<Record<EquipSlot, string>> = {};

  // Missions & 7-Day Attendance Modal
  private missionModalOpen = false;
  private missionSubTab: 'attendance' | 'missions' | 'achievements' = 'attendance';

  /** The board opens on what can be collected: attendance, then missions, then achievements */
  private missionTabToOpen(): 'attendance' | 'missions' | 'achievements' {
    if (canClaimAttendanceToday(this.save)) return 'attendance';
    const claimed = this.save.missions?.claimed ?? [];
    const ready = activeMissionDefs(new Date(), this.save).filter(m => !claimed.includes(m.id) && !missionLockedReason(this.save, m.id) && m.progressOf(this.save) >= m.target);
    return ready.length && ready.every(m => m.category === 'achievement') ? 'achievements' : 'missions';
  }
  /** The boss picked for the 7th attendance day, kept on the device so a pick made early stays */
  private day7BossChoice = (() => {
    try {
      const v = localStorage.getItem('card_road_day7_pick');
      return v && BOSS_UR_CARDS.some(p => p.cardId === v) ? v : 'd_demon';
    } catch {
      return 'd_demon';
    }
  })();
  /** Day looked at on the gift board; null follows today */
  private dayPick: number | null = null;
  private rulePage = 0;

  // 7-Region World Map (Normal + Hard '검은 촛불'), Stage Briefing & Roan Onboarding
  private worldViewMode: 'world' | 'region' = 'world';
  private selectedRegionId = 'reg_border';
  /** Set by the home "이어하기" button: open the region the road continues in, not the whole map */
  private continueRoad = false;
  /** Set by the home star-chest button: the region road to open, where the chest waits */
  private chestRegion: string | null = null;
  private briefingStageId: string | null = null;
  /** The store rating ask waits for a win in this session (set when a battle is won, cleared by 나중에) */
  private ratingReady = false;
  private chestInfo: string | null = null;
  /** Region and next gate last scrolled to, so the road only jumps when that changes */
  private pathShown = '';
  private pendingStarterMaster: MasterDef['id'] = 'roan';
  /** The locked hero last tapped on the first-launch screen, to say when they come */
  private lockedTap: MasterDef['id'] | null = null;

  private modalCardId: string | null = null;
  private mysteryModalCard: { id: string; codexNo: number } | null = null;
  private shownScreen: ScreenId | null = null;
  private packReveal: {
    packId: string;
    packName: string;
    packEl?: ElementType;
    isRoyal: boolean;
    coverId: string;
    cards: string[];
    newCards: string[];
    newlyDiscovered: string[];
    refundGold: number;
    pityTriggered?: boolean;
    /** The 10th card of a 10-pull: the one sure to be ★★★ or better */
    sureId?: string;
    gemReplay?: { spec: GemBannerSpec; count: 1 | 10 };
    stage: 'sealed' | 'spotlight' | 'summary';
    slashing: boolean;
    spotIdx: number;
    /** The results legend was counted for this opening already */
    keyCounted?: boolean;
  } | null = null;
  private skirmishStageIdx = readSkirmishPick().idx;
  private skirmishDiff: SkirmishLevel = readSkirmishPick().diff;
  private confirmResetSave = false;
  private settingsPage: 'main' | 'move' | 'legal' | 'credits' = 'main';
  /** A transfer code that was read and waits for a yes */
  private importAsk: SaveData | null = null;
  private revealClosedAt = 0;
  private skipAsk = false;
  /** The banner whose 10회 소환 was tapped once and waits for the second tap */
  private tenAsk = '';
  private sellAsk = '';
  /** A craft that may hand back a lower grade waits for a second tap. */
  private craftAsk = false;
  /** '한 번에 조합' sheet is open (it lists every set before anything is spent) */
  private bulkCraftAsk = false;
  /** The sheet also takes 희귀/영웅-grade and ★★★+ sets */
  private bulkCraftWide = false;
  /** Cards the player took out of this bulk run */
  private bulkCraftSkip = new Set<string>();
  /** The craft odds table is open */
  private craftOddsOpen = false;
  /** Box order on the craft screen: book order, or most spare first */
  private craftSort: 'book' | 'spare' = 'book';
  /** Crafts made in this visit to the craft screen */
  private craftLog = { ok: 0, fail: 0 };
  /** Left the craft screen for a reason (sell cards for gold, free a card from a deck): offer the way back */
  private backToCraft = false;
  private craftToastTimer = 0;
  /** Portrait: the altar folds into a slim bar while the card box is scrolled. */
  private craftCompact = false;
  /** One render of the world map right after the relighting scene: the lands seal again on screen */
  private resealFx = false;
  /** After a filter change the box starts from its top. */
  private craftScrollTop = false;
  /** Cards made in this visit to the craft screen, marked NEW in the box. */
  private craftNew = new Set<string>();
  private lastSpend = 0;
  /** Which dialog is open (by name), and how to find the control that opened it once it closes */
  private dialogKey = '';
  private dialogOpener = '';
  private lastPress = '';
  private lastPressAt = 0;
  /** Losses in a row at one gate; kept across reloads so the comeback help is not lost */
  private lossRun: { id: string; n: number } = (() => {
    try {
      const v = JSON.parse(localStorage.getItem('card_road_loss_run') ?? '');
      return typeof v?.id === 'string' && Number.isFinite(v?.n) ? v : { id: '', n: 0 };
    } catch {
      return { id: '', n: 0 };
    }
  })();
  /** How many cells long card lists show; grows while scrolling */
  private gridCap = firstGridCap();
  private toastMsg = '';

  constructor(root: HTMLElement) {
    this.root = root;
    this.save = loadSave();
    persistSave(this.save);
    // Testing only: opening the dev server with ?rich fills the purse. Not part of a release build.
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('rich')) {
      this.save.gems = 99999;
      this.save.gold = 99999;
      persistSave(this.save);
      history.replaceState(null, '', location.pathname);
    }
    this.toastMsg = loadReport.note;
    const won = this.grantPendingLoot();
    if (won) this.toastMsg = `지난 전투의 보상으로 ${josa(won, '을', '를')} 받았어요`;
    sfx.enabled = this.save.soundOn;
    bgm.enabled = this.save.soundOn;
    sfx.volume = this.save.sfxVol ?? 1;
    bgm.volume = this.save.musicVol ?? 1;
    sfx.buzzOn = !this.save.vibrateOff;
    syncDefaultBattleSpeed(this.save.defaultBattleSpeed ?? 1);
    syncTapToPlace(this.save.tapToPlace === true);
    this.worldViewMode = isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
    this.render();
    this.playPendingVn();
    // First launch: the prologue comes first, then Roan's introduction (the welcome), then the border village.
    // The prologue is marked seen only when it ends or is skipped, so closing the app halfway plays it again
    // and the introduction is never missed; 기록 불러오기 is one skip away.
    if (!this.activeVn && this.shouldShowWelcomeOnboarding() && !hasSeenVn(this.save, 'prologue')) this.playVnScript('prologue', () => this.render());
    window.addEventListener('keydown', e => {
      // Codex detail: arrow keys step to the card before or after
      if (this.screen === 'collection' && this.modalCardId && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        this.root.querySelector<HTMLElement>(e.key === 'ArrowLeft' ? '.cdm-step.is-prev' : '.cdm-step.is-next')?.click();
        return;
      }
      // Codex: arrow keys and Page Up / Down turn the book
      const inCodexControl = (e.target as HTMLElement | null)?.closest?.('.bk-tabs, .cx-find, .cx-hits');
      if (this.screen === 'collection' && !inCodexControl && !this.mysteryModalCard && !this.modalCardId && !this.craftReveal && /^(ArrowLeft|ArrowRight|PageUp|PageDown)$/.test(e.key)) {
        const step = (WIDE_BOOK?.matches ? 2 : 1) * (e.key === 'ArrowLeft' || e.key === 'PageUp' ? -1 : 1);
        this.turnCodex(this.codexPage + step);
        return;
      }
      const dlg = topDialog();
      // Tab stays inside the open dialog
      if (e.key === 'Tab' && dlg) {
        const items = focusables(dlg);
        if (!items.length) return;
        const at = items.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : at === items.length - 1 ? 0 : at + 1;
        if (at === -1 || (e.shiftKey ? at === 0 : at === items.length - 1)) {
          e.preventDefault();
          items[next].focus();
        }
        return;
      }
      if (e.key !== 'Escape') return;
      // Story scenes answer their own keys (Esc closes the log, then skips)
      if (document.querySelector('.vn-overlay')) return;
      // Esc does what the phone back button does, but only to step out of a dialog or a scene,
      // and only by a control inside it: it never leaves a plain screen
      const cine = document.querySelector<HTMLElement>('.cine');
      // Deck swap mode is a pending choice too: Esc cancels it
      if (!cine && !dlg) {
        const swap = this.root.querySelector<HTMLElement>('[data-act="cancelQuickSwap"], [data-act="cancelCraftAsk"]');
        // Anything laid over a screen (a filter, the new-deck row, the rename bar, the mission board, the rules' contents)
        // steps back the way the phone back button does. Only steps that would leave the screen itself are not Esc's to take,
        // except on the rules page, which is read and closed like a sheet
        const leave = '.rg-home, [data-act="backToWorldMap"], [data-act="deckDeployBack"], .cf-backlink, .app-bar .ab-back, button[data-nav="home"], .dk-pick-open, .dk-back[data-act="toggleDeckInfo"]';
        const step = backTarget();
        const layer =
          swap ??
          (step && step.isConnected && (!step.matches(leave) || (this.screen === 'guide' && !step.matches('.dk-pick-open, .dk-back'))) ? step : null);
        if (layer) {
          e.preventDefault();
          layer.click();
        } else if (this.screen === 'deck' && !this.deckPicking && this.root.querySelector('.dk-pick-open')?.checkVisibility()) {
          // The big deck view steps back to the deck with its box of cards
          e.preventDefault();
          this.deckPicking = true;
          this.render();
          this.root.querySelector<HTMLElement>('.dk-all')?.focus({ preventScroll: true });
        } else if (this.screen === 'deck' && this.deckInfoOpen) {
          // The hero panel closes like a layer, focus back on the hero chip
          e.preventDefault();
          this.deckInfoOpen = false;
          this.render();
          this.root.querySelector<HTMLElement>('.dk-chip')?.focus();
        }
        return;
      }
      const target = backTarget();
      if (!target) return;
      if (dlg && !cine && !dlg.contains(target)) return;
      e.preventDefault();
      target.click();
    });
    // Remember what was pressed last, so focus can go back to it when a dialog it opened closes
    root.addEventListener('pointerdown', e => {
      this.lastPress = focusKey((e.target as HTMLElement).closest<HTMLElement>('button, a, input, select, [tabindex]'));
      this.lastPressAt = performance.now();
    }, true);
    root.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      this.lastPress = focusKey(document.activeElement as HTMLElement);
      this.lastPressAt = performance.now();
    }, true);
    // Page counts change with the layout: stay in the same chapter
    const relayoutBook = () => {
      if (this.screen !== 'collection') return;
      const at = this.codexPages().findIndex(pg => pg.el === this.codexEl);
      if (at >= 0) this.codexPage = at;
      this.render();
    };
    WIDE_BOOK?.addEventListener('change', relayoutBook);
    TALL_BOOK?.addEventListener('change', relayoutBook);
    LOW_BOOK?.addEventListener('change', relayoutBook);
    // The deck draws only the card layer its orientation shows: turning the phone redraws it
    UPRIGHT?.addEventListener('change', () => {
      if (this.screen === 'deck') this.render();
    });
    // The app going to the background (home button, app switch, phone locked) writes the save,
    // so nothing done just before can be lost if the system then closes the app
    const saveNow = () => persistSave(this.save);
    // A new day (midnight passed, or the app comes back the next morning): daily missions reset and
    // the screen shows today's state. Only a calm screen is redrawn: never a battle, a story scene or an open dialog
    let shownDay = todayDateKey();
    const dayCheck = () => {
      const day = todayDateKey();
      if (day === shownDay) return;
      shownDay = day;
      if (syncMissionPeriods(this.save)) persistSave(this.save);
      if (this.screen !== 'battle' && !this.activeVn && !document.querySelector('[role="dialog"][aria-modal="true"]')) this.render();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveNow();
      else dayCheck();
    });
    window.addEventListener('app-resume', dayCheck);
    window.setInterval(dayCheck, 60_000);
    // 불러오기 되돌리기 is offered for the run that imported: an older copy is not kept on the device
    dropBeforeImport();
    if (syncMissionPeriods(this.save)) persistSave(this.save);
    window.addEventListener('pagehide', saveNow);
    // A quick second tap must not confirm, buy or upgrade what the first one just changed
    root.addEventListener('click', e => {
      if (!(e.target as HTMLElement).closest?.(SPENDS)) return;
      const now = performance.now();
      if (now - this.lastSpend < 550) {
        e.stopPropagation();
        // A held-back tap still answers: the button gives a small shake
        const btn = (e.target as HTMLElement).closest<HTMLElement>('button');
        if (btn) {
          btn.classList.remove('is-nudge');
          void btn.offsetWidth;
          btn.classList.add('is-nudge');
        }
      } else this.lastSpend = now;
    }, true);
    // Turning the phone changes the road's height, so bring the next gate back into view
    window.matchMedia?.('(orientation: portrait)').addEventListener('change', () => this.showNextStone());
  }

  private getCurrentGemBannerSpec(): GemBannerSpec {
    return {
      kind: this.gemBannerKind,
      element: this.gemBannerKind === 'element' ? this.gemBannerEl : undefined,
    };
  }

  private isHardWorld(): boolean {
    return isHardModeActive(this.save);
  }

  private clearedStageList(hard = this.isHardWorld()): string[] {
    return hard ? (this.save.hardClearedStages ?? []) : this.save.clearedStages;
  }

  private shouldShowWelcomeOnboarding(): boolean {
    return !this.save.tutorialSeen && !isOnboardingFullyUnlocked(this.save) && this.save.clearedStages.length === 0;
  }

  private playVnScript(vnId: string, onDone?: () => void) {
    const resolveVn = getVnScript as (id?: string, save?: SaveData) => ReturnType<typeof getVnScript>;
    const script = resolveVn(vnId, this.save);
    if (!script) {
      onDone?.();
      return;
    }
    if (this.activeVn) {
      this.activeVn.destroy();
      this.activeVn = null;
    }
    bgm.play(vnId === 'hard_ending_true' ? 'true_ending' : vnId === 'star_5_post' ? 'ending' : 'story');
    this.activeVn = new VnPlayer(
      this.root,
      script,
      () => {
        this.activeVn = null;
        markVnSeen(this.save, vnId);
        if (onDone) onDone();
        else this.render();
      },
      {
        save: this.save,
        vnSpeed: this.save.vnSpeed ?? 'normal',
      }
    );
  }

  private navigate(next: ScreenId) {
    if (next !== 'collection') this.codexNewVisit.clear();
    if (next !== 'deck') this.deckFresh.clear();
    const fromCodex = this.screen === 'collection';
    // Check progressive onboarding lock on gated menus
    if (next === 'deck' || next === 'craft' || next === 'shop' || next === 'store' || next === 'skirmish') {
      const gate = getFeatureUnlockStatus(this.save, next === 'store' ? 'shop' : next);
      if (!gate.unlocked) {
        // Say what opens, not only when: "소환은 국경 마을 3관문을 깨면 열려요"
        const what = ({ deck: '덱', craft: '조합', shop: '소환', store: '상점', skirmish: '자유 대전' } as const)[next];
        this.toastMsg = `${josa(what, '은', '는')} ${gate.reqText ?? '아직 잠겨 있어요'}`;
        this.render();
        return;
      }
    }

    if (next === 'guide' && this.screen !== 'guide') {
      this.guideFromSettings = this.saveRoomOpen;
      this.ruleToc = false;
    }
    if (next === 'deck' && this.screen !== 'deck') {
      this.deckReturn =
        this.screen === 'stages' && this.briefingStageId
          ? { screen: 'stages', stageId: this.briefingStageId, regionId: this.worldViewMode === 'region' ? this.selectedRegionId : null }
          : this.screen === 'stages'
            ? { screen: 'stages', stageId: null, regionId: this.worldViewMode === 'region' ? this.selectedRegionId : null }
          : this.screen === 'skirmish'
            ? { screen: 'skirmish' }
            : this.deckReturnNext;
      this.deckReturnNext = null;
    }
    if (next === 'store') {
      if (this.save.storeSeenDay !== todayDateKey()) {
        this.save.storeSeenDay = todayDateKey();
        persistSave(this.save);
      }
      this.backToSummon = this.screen === 'shop';
      this.storeTab = this.storeTabNext ?? defaultStoreTab(this.save);
      this.storeTabNext = null;
    } else this.backToSummon = false;
    // Leaving a deck that cannot play yet: say so once on the next screen
    let leaveNote = '';
    if (this.screen === 'deck' && next !== 'deck') {
      const d = getActiveDeck(this.save);
      const why = validateDeck(d.cards, this.save.collection);
      if (!why.ok) leaveNote = d.cards.length < MIN_DECK_SIZE ? `「${d.name}」 덱에 ${MIN_DECK_SIZE - d.cards.length}장 더 넣어야 출전할 수 있어요` : `「${d.name}」 덱은 아직 출전할 수 없어요 · ${why.reason ?? ''}`;
    }
    if (this.battle) {
      this.battle.destroy();
      this.battle = null;
    }
    if (this.activeVn) {
      this.activeVn.destroy();
      this.activeVn = null;
    }
    this.root.classList.toggle('in-battle', next === 'battle');
    this.screen = next;
    if (next === 'shop' || next === 'store') loadFilms('summon', 'legend');
    if (next === 'craft') {
      this.craftNew.clear();
      // The craft film is fetched ahead, so the first craft starts at once
      preloadCraftFilm();
      // First visit to crafting: five 떠돌이 용병 once per record, for a sure first craft (user decision 16)
      if (grantFirstCraftGift(this.save)) {
        this.craftGiftNote = true;
        this.craftNew.add(CRAFT_GIFT_CARD);
      }
    }
    if (next === 'stages') {
      const road = this.roadRegion();
      const goOn = this.continueRoad;
      this.continueRoad = false;
      this.worldViewMode = isOnboardingFullyUnlocked(this.save) && !goOn ? 'world' : 'region';
      this.selectedRegionId = isOnboardingFullyUnlocked(this.save) ? road.id : 'reg_border';
      const viaChest = Boolean(this.chestRegion);
      if (this.chestRegion) {
        this.worldViewMode = 'region';
        this.selectedRegionId = this.chestRegion;
        this.chestRegion = null;
      }
      // 이어하기 or a star chest from home: back returns home; 이어하기 also opens the next gate's briefing at once
      this.roadFromHome = (goOn || viaChest) && this.worldViewMode === 'region';
      if (goOn && this.roadFromHome) {
        const hw = this.isHardWorld();
        const cl = this.clearedStageList(hw);
        const nextGate = getWorldRegion(this.selectedRegionId).stages.find(st => !cl.includes(st.id) && isWorldStageUnlocked(this.save, st.id, hw));
        if (nextGate) this.briefingStageIdNext = nextGate.id;
      }
    } else {
      this.roadFromHome = false;
    }
    this.modalCardId = null;
    this.mysteryModalCard = null;
    // Only a briefing asked for by 이어하기 survives the move
    this.briefingStageId = this.briefingStageIdNext;
    this.briefingStageIdNext = null;
    this.confirmResetSave = false;
    this.skipAsk = false;
    this.tenAsk = '';
    this.sellAsk = '';
    this.gridCap = firstGridCap();
    this.packReveal = null;
    this.equipModalOpen = false;
    this.missionModalOpen = false;
    this.oddsModalOpen = false;
    this.craftReveal = null;
    this.sellPick = null;
    this.bulkAsk = false;
    this.stPurse = null;
    this.sellUndo = null;
    this.saveRoomOpen = false;
    this.rulePage = 0;
    this.toastMsg = leaveNote;
    this.deckWarn = '';
    this.elFilter = 'all';
    this.rarityFilter = 'all';
    this.typeFilter = 'all';
    this.tierFilter = 'all';
    this.tribeFilter = 'all';
    this.gradeFilter = 'all';
    this.deckAddableOnly = false;
    this.deckFilterOpen = false;
    this.deckSearchQuery = '';
    this.deckRenaming = false;
    this.deckDeleteAsk = false;
    this.deckAutoAsk = false;
    this.deckPicking = true;
    this.deckNewAsk = false;
    this.deckDeleted = null;
    // A craft question asked before leaving never carries over to the next visit
    this.craftAsk = false;
    this.bulkCraftAsk = false;
    this.bulkCraftWide = false;
    this.craftOddsOpen = false;
    // The way back to craft lasts for the trip it was offered for (store or deck), and this visit's log with it
    if (next === 'craft' || (next !== 'store' && next !== 'deck')) this.backToCraft = false;
    if (next !== 'craft' && !this.backToCraft) this.craftLog = { ok: 0, fail: 0 };
    this.deckBefore = null;
    this.deckInfoOpen = false;
    this.deckListOpen = false;
    this.deckLastAdded = null;
    this.deckFilled = [];
    this.pendingSwapCardId = null;
    this.codexFindOpen = false;
    if (next === 'collection' && !fromCodex) this.codexEnter();
    // The way back to the codex lasts while the trip stays on the screens it was offered for
    if (next === 'collection' || !['stages', 'shop', 'store', 'craft', 'deck'].includes(next)) this.backToCodex = null;
    this.render();
  }

  /** Puts a whole record in place (an import, or taking one back): its sound and vibration settings apply at once,
   *  nothing from the old record's screens carries over, and it is written to the device */
  private applyLoadedSave(next: SaveData): void {
    this.save = next;
    this.randomCraftSlots = [];
    this.craftAsk = false;
    this.lossRun = { id: '', n: 0 };
    this.exportedBackupCode = '';
    sfx.buzzOn = !next.vibrateOff;
    sfx.enabled = next.soundOn;
    bgm.enabled = next.soundOn;
    sfx.volume = next.sfxVol ?? 1;
    bgm.volume = next.musicVol ?? 1;
    this.worldViewMode = isOnboardingFullyUnlocked(next) ? 'world' : 'region';
    persistSave(next);
  }

  /** Leaving the codex by one of its own buttons: remember the page, so the way back lands on it */
  private leaveCodex(): void {
    if (this.screen !== 'collection') return;
    // The chapter and the page within it: a page count that changes while away (new cards) still lands in the same chapter
    const pages = this.codexPages();
    const el = pages[this.codexPage]?.el;
    const first = pages.findIndex(pg => pg.el === el);
    this.backToCodex = { page: this.codexPage, filter: this.codexFilter, el, offset: first >= 0 ? this.codexPage - first : 0 };
  }

  /**
   * The page a codex visit opens on. Back from a trip it offered: the same page and view.
   * Otherwise every card is shown, from the first page with a new card on it,
   * else the chapter last read this run, else the chapter of the hero now leading the deck.
   */
  private codexEnter(): void {
    const back = this.backToCodex;
    if (back) {
      this.codexFilter = back.filter;
      const pages = this.codexPages();
      const first = back.el ? pages.findIndex(pg => pg.el === back.el) : -1;
      if (first < 0) {
        this.codexPage = Math.min(back.page, Math.max(0, pages.length - 1));
        return;
      }
      let last = first;
      while (last + 1 < pages.length && pages[last + 1].el === back.el) last++;
      this.codexPage = Math.min(first + (back.offset ?? 0), last);
      return;
    }
    this.codexFilter = 'all';
    const pages = this.codexPages();
    const fresh = this.codexFresh();
    let at = fresh.size ? pages.findIndex(pg => pg.cards.some(c => fresh.has(c.id))) : -1;
    // No new card but a reward to take: open on the rewards, where the tab badge and the big button point
    if (at < 0) {
      const prog = getCollectionProgress(this.save);
      const claimed = new Set(this.save.claimedMilestones ?? []);
      if (COLLECTION_MILESTONES.some(ms => !claimed.has(ms.id) && getMilestoneProgressValue(ms, prog) >= ms.target)) at = pages.findIndex(pg => pg.el === 'rewards');
    }
    if (at < 0 && this.codexEl && this.codexEl !== 'rewards') at = pages.findIndex(pg => pg.el === this.codexEl);
    if (at < 0) at = pages.findIndex(pg => pg.el === MASTERS[getActiveDeck(this.save).masterId].el);
    this.codexPage = Math.max(0, at);
  }

  /** Cards the codex has shown as found, or null before the first visit. Older saves kept them outside the save */
  private codexSeenIds(): Set<string> | null {
    if (this.save.codexSeen) return new Set(this.save.codexSeen);
    try {
      const raw = localStorage.getItem(CODEX_SEEN_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      /* unreadable: treat as a first visit */
    }
    return null;
  }

  private saveCodexSeenIds(ids: Set<string>): void {
    this.save.codexSeen = [...ids];
    persistSave(this.save);
    try {
      localStorage.removeItem(CODEX_SEEN_KEY);
    } catch {
      /* storage blocked */
    }
  }

  /** Found cards the codex has not shown yet: none before the first visit, which counts everything found so far as seen */
  private codexFresh(): Set<string> {
    const seen = this.codexSeenIds();
    if (!seen) return new Set();
    return new Set(COLLECTIBLE_CARDS.filter(c => isCardDiscovered(this.save, c.id) && !seen.has(c.id)).map(c => c.id));
  }

  /** Short gate note ("3관문 후") for a shut feature, or nothing when it is open */
  private gateNote(f: 'shop' | 'craft' | 'deck'): string | undefined {
    const st = getFeatureUnlockStatus(this.save, f);
    if (st.unlocked) return undefined;
    const n = /(\d+)관문/.exec(st.reqText ?? '')?.[1];
    return n ? `${n}관문 후` : '아직 잠김';
  }

  /** Launches a World Map Story Stage (playing pre-battle VN on first visit, then Battle, then post-battle VN on first clear). */
  private initiateWorldStage(st: WorldStageDef) {
    const deck = getActiveDeck(this.save);
    const check = validateDeck(deck.cards, this.save.collection);
    if (!check.ok) {
      this.toastMsg = `덱 오류: ${check.reason}`;
      this.render();
      return;
    }
    this.briefingStageId = null;
    // The land being played: 이어하기 and the map come back to it
    this.save.lastRegion = { ...this.save.lastRegion, [this.isHardWorld() ? 'hard' : 'normal']: st.regionId };
    persistSave(this.save);
    if (st.preVnId && !hasSeenVn(this.save, st.preVnId)) {
      this.render();
      this.playVnScript(st.preVnId, () => {
        this.launchWorldStageBattle(st);
      });
      return;
    }
    this.launchWorldStageBattle(st);
  }

  /** Shows the closing scene a boss left behind; forgotten only once it has been seen to the end */
  private playPendingVn(then?: () => void) {
    const id = this.save.pendingVn;
    if (!id) {
      then?.();
      return;
    }
    this.playVnScript(id, () => {
      delete this.save.pendingVn;
      persistSave(this.save);
      // The first ending hands straight over to the black candles: the land is sealed again
      if (id === 'star_5_post') this.beginReseal();
      else {
        if (id === 'hard_ending_true') this.toastMsg = '진 엔딩을 봤어요. 월드맵 위쪽의 보통 · 검은 촛불 버튼으로 두 세계 모두 다시 도전할 수 있어요';
        then?.();
        if (id === 'hard_ending_true' && !then) this.render();
      }
    });
  }

  /**
   * After the first sealing: the black candles relight, the world turns to 검은 촛불 by itself and
   * every land is sealed again, starting from the border village. Happens once; the world map toggle
   * still lets the player go back to the first world.
   */
  private beginReseal() {
    if (!isHardModeUnlocked(this.save) || hasSeenVn(this.save, 'hard_intro')) {
      this.render();
      return;
    }
    this.save.worldMode = 'hard';
    persistSave(this.save);
    this.navigate('stages');
    this.worldViewMode = 'world';
    this.selectedRegionId = WORLD_REGIONS[0].id;
    this.render();
    this.playVnScript('hard_intro', () => {
      this.toastMsg = '검은 촛불이 다시 타올라 모든 지역이 다시 봉인됐어요. 국경 마을부터 다시 정화해요';
      this.resealFx = true;
      sfx.play('cineBoom');
      this.render();
      this.resealFx = false;
    });
  }

  private launchWorldStageBattle(base: WorldStageDef) {
    // A first guardian win counts for the result of this battle only
    this.bossFirstClear = false;
    const hard = this.isHardWorld();
    const st = getStageFor(this.save, base.id, hard) ?? base;
    const nextInReg = getNextWorldStageInRegion(st.id);
    const guideStage: 1 | 2 | undefined =
      // Opening every menu early (설정) does not take the first lessons away
      !hard && st.id === 'border_1' && !this.save.clearedStages.includes('border_1')
        ? 1
        : !hard && st.id === 'border_2' && !this.save.clearedStages.includes('border_2')
          ? 2
          : undefined;

    this.startBattle({
      enemyName: st.name,
      enemyMaster: st.masterId,
      enemyDeck: st.deck,
      enemyHp: st.hp,
      enemyManaBonus: st.manaBonus,
      difficulty: st.difficulty,
      stage: st,
      worldStage: st,
      worldHardMode: hard,
      guardian: st.guardian,
      enemySprite: st.sprite,
      tutorialGuideStage: guideStage,
      coachGate: !hard && st.regionId === 'reg_border' && !this.save.clearedStages.includes(st.id) ? st.stageNo : undefined,
      // The border village is the tutorial: gates 3-5 never field more than three creatures until they are first beaten,
      // and the first land's opening gates go on the same way (docs/BALANCE.md, 12/26)
      foeCreatureCap: (!hard && st.regionId === 'reg_border' && !this.save.clearedStages.includes(st.id)) || this.firstLandOpening(st, hard) ? (st.regionId === 'reg_border' ? (st.id !== 'border_5' ? 3 : 2) : firstLandEase(st.stageNo)?.cap) : undefined,
      warnMove: this.firstLandOpening(st, hard) ? firstLandWarn(st.el, st.stageNo) : undefined,
      onWorldPostClearCheck: firstClearWon => {
        if (firstClearWon && st.postVnId && !hasSeenVn(this.save, st.postVnId)) {
          this.save.pendingVn = st.postVnId;
        }
      },
      customNextStage: nextInReg
        ? () => {
            const proceed = () => {
              // Goals, twist and reward of the next gate first, then the fight
              this.briefingStageId = nextInReg.id;
              this.render();
            };
            this.navigate('stages');
            this.worldViewMode = 'region';
            this.selectedRegionId = st.regionId;
            this.render();
            this.playPendingVn(proceed);
          }
        : undefined,
      customExit: () => {
        const firstBoss = this.bossFirstClear;
        this.bossFirstClear = false;
        this.navigate('stages');
        const activeHard = this.isHardWorld();
        const clearedNow = this.clearedStageList(activeHard);
        // A guardian beaten for the first time: the map, pointing at a land that still waits. Anything else: back on this road
        this.worldViewMode = firstBoss && isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
        const open = WORLD_REGIONS.find(
          x => isRegionUnlocked(this.save, x.id, activeHard).unlocked && x.stages.some(y => !clearedNow.includes(y.id))
        );
        this.selectedRegionId = firstBoss && open ? open.id : st.regionId;
        this.render();
        this.playPendingVn();
      },
    });
  }

  /** The first free duel won each day also gives a card */
  private duelCardReady(): boolean {
    return todayDateKey() > (this.save.duelCardDay ?? '');
  }

  /** The gates before the guardian of whichever land comes first, until each is beaten: nothing is added for a strong hero */
  private firstLandOpening(st: WorldStageDef, hard: boolean): boolean {
    return !hard && st.regionId !== 'reg_border' && st.regionId !== 'reg_constellation' && Boolean(firstLandEase(st.stageNo)) && getGateTier(this.save, st.id, hard) === 0 && !this.save.clearedStages.includes(st.id);
  }

  /** The border village's cheer: extra health at the tutorial gates, fading over the first land */
  private cheerHealth(stageId: string): number {
    const hard = this.isHardWorld();
    return tutorialHealth(stageId, hard, getGateTier(this.save, stageId, hard));
  }

  /** Losing the same gate again and again makes the next try a little easier */
  private courage(stageId: string): number {
    const key = `${this.isHardWorld() ? 'hard:' : ''}${stageId}`;
    return this.lossRun.id === key ? Math.min(5, this.lossRun.n) * 6 : 0;
  }

  /** Reward cards left unturned: chance picks one. Returns its name. */
  private grantPendingLoot(): string {
    const all = this.save.pendingLoot;
    delete this.save.pendingLoot;
    if (!all?.length) return '';
    const id = all[Math.floor(Math.random() * all.length)];
    grantCardsToSave(this.save, [id]);
    return getCard(id).name;
  }

  /** Pinch zoom stays on for reading menus and cards; only a battle, where taps and drags are the game, turns it off */
  private setPinchZoom(on: boolean) {
    if (on === !this.zoomOff) return;
    this.zoomOff = !on;
    document
      .querySelector('meta[name="viewport"]')
      ?.setAttribute('content', `width=device-width, initial-scale=1.0, viewport-fit=cover${on ? '' : ', maximum-scale=1.0, user-scalable=no'}`);
  }

  private startBattle(opts: {
    enemyName: string;
    enemyMaster: MasterDef['id'];
    enemyDeck: string[];
    enemyHp?: number;
    enemyManaBonus?: number;
    difficulty: 'easy' | 'normal' | 'hard';
    stage?: StageDef;
    worldStage?: WorldStageDef;
    worldHardMode?: boolean;
    guardian?: StageDef['guardian'];
    enemySprite?: string;
    look?: { el: ElementType; quote: string };
    tutorialGuideStage?: 1 | 2;
    coachGate?: number;
    foeCreatureCap?: number;
    warnMove?: BossMove;
    onWorldPostClearCheck?: (firstClearWon: boolean) => void;
    customNextStage?: () => void;
    customExit?: () => void;
    /** Today's Candle: a set hero and rule, its own reward */
    daily?: DailyCandle;
    /** Trial Tower floor */
    tower?: TowerFloor;
    /** A free duel */
    skirmish?: boolean;
    /** A deck for this battle only (the free duel's random deck): not the player's cards, so not checked against them */
    playerDeckOverride?: string[];
  }) {
    const active = getActiveDeck(this.save);
    const deck = opts.playerDeckOverride ? { ...active, cards: opts.playerDeckOverride } : active;
    const check = opts.playerDeckOverride ? { ok: true as const, reason: undefined } : validateDeck(deck.cards, this.save.collection);
    if (!check.ok) {
      this.toastMsg = `덱 오류: ${check.reason}`;
      this.render();
      return;
    }

    const ws = opts.worldStage;
    const legacyIdx = !ws && opts.stage ? STAGES.findIndex(s => s.id === opts.stage!.id) : -1;
    const legacyNext = legacyIdx >= 0 && legacyIdx + 1 < STAGES.length ? STAGES[legacyIdx + 1] : undefined;
    const hasNext = Boolean(opts.customNextStage || legacyNext);
    const hero = opts.daily?.hero ?? deck.masterId;
    const playerStyle: MasterStyle = isStyleBUnlocked(this.save, hero)
      ? getMasterStyle(this.save, hero, hero === deck.masterId ? this.save.activeDeckIdx : undefined)
      : 'A';
    const playerEquip = resolveMasterEquipBonus(this.save, hero);
    if (ws) playerEquip.bonusHp += this.courage(ws.id) + this.cheerHealth(ws.id);
    const ensurePendingLootGranted = () => this.grantPendingLoot();

    this.screen = 'battle';
    // A note from before the battle (like last battle's reward on launch) must not greet the player again afterwards
    this.toastMsg = '';
    this.setPinchZoom(false);
    this.root.classList.add('in-battle');
    this.battle = new BattleController(this.root, {
      playerName: MASTERS[hero].name.split(' ').pop() ?? '플레이어',
      playerMaster: hero,
      playerStyle,
      playerDeck: deck.cards,
      playerEquip,
      enemyName: opts.enemyName,
      enemyMaster: opts.enemyMaster,
      // A boss keeps its own signature card (balance stage 3: land bosses lost it to another element's boss card)
      enemyDeck: withoutLookalikes(
        opts.enemyDeck,
        opts.guardian ?? opts.stage?.guardian ?? (ws?.nodeKind === 'boss' || opts.tower?.isGuardian) ? undefined : opts.enemySprite ?? opts.stage?.sprite
      ),
      // Gate rival health follows the hero (balance: hero gate pass); never in free duels
      enemyHp: opts.enemyHp === undefined || opts.skirmish || (ws && this.firstLandOpening(ws, Boolean(opts.worldHardMode))) ? opts.enemyHp : heroGateHp(opts.enemyHp, hero, ws?.id, Boolean(opts.worldHardMode)),
      enemyManaBonus: opts.enemyManaBonus,
      difficulty: opts.difficulty,
      stage: opts.stage,
      worldHardMode: opts.worldHardMode,
      look: opts.look,
      twist: opts.daily?.twist ?? opts.tower?.twist ?? ws?.twist,
      terrain: opts.daily?.stage.terrain ?? opts.tower?.stage.terrain ?? ws?.terrain,
      isBossStage: ws?.nodeKind === 'boss' || Boolean(opts.guardian) || Boolean(opts.tower?.isGuardian),
      tutorialGuideStage: opts.tutorialGuideStage,
      coachGate: opts.coachGate,
      foeCreatureCap: opts.foeCreatureCap,
      warnMove: opts.warnMove,
      guardian: opts.guardian ?? opts.stage?.guardian,
      enemySprite: opts.enemySprite ?? opts.stage?.sprite,
      hasNextStage: hasNext,
      defaultBattleSpeed: this.save.defaultBattleSpeed ?? 1,
      // Past the border the basic "tap this, then that" lines stop, on a new phone too
      veteran: this.save.clearedStages.length >= 8,
      sound: {
        on: () => this.save.soundOn,
        toggle: () => {
          this.save.soundOn = !this.save.soundOn;
          sfx.enabled = this.save.soundOn;
          bgm.enabled = this.save.soundOn;
          persistSave(this.save);
        },
      },
      setTapToPlace: on => {
        this.save.tapToPlace = on;
        syncTapToPlace(on);
        persistSave(this.save);
      },
      speedOpen: () => speedBoostLeftMs(this.save) > 0,
      nextLabel: opts.tower ? (() => { const up = towerFloor(opts.tower.floor + 1); return `다음 층 (${up.floor}층 · ${up.isGuardian ? '수호자' : up.ruleName})`; })() : undefined,
      // After a loss the deck room is one tap away, as the loss tip suggests
      // A random deck cannot be fixed: no 덱 고치기 then (the result screen keeps its plain 나가기)
      onFixDeck: getFeatureUnlockStatus(this.save, 'deck').unlocked && !opts.playerDeckOverride
        ? () => {
            // Back from the deck lands where the loss was: this gate's briefing, or the rival list of 자유 대전
            this.deckReturnNext = ws
              ? { screen: 'stages', stageId: ws.id, regionId: ws.regionId }
              : opts.tower
                ? { screen: 'home', open: 'tower' }
                : opts.daily
                  ? { screen: 'home', open: 'daily' }
                  : { screen: 'skirmish' };
            this.navigate('deck');
          }
        : undefined,
      speedAd: {
        left: () => getRemainingDailyAdCount(this.save, 'speedBoost'),
        watch: async () => {
          const outcome = await playRewardedAd();
          if (outcome !== 'rewarded') return adOutcomeNote(outcome);
          const res = claimRewardedAd(this.save, 'speedBoost');
          return res.ok ? true : (res.reason ?? '오늘은 더 볼 수 없어요');
        },
      },
      doubleRewardAd: {
        left: () => getRemainingDailyAdCount(this.save, 'doubleReward'),
        watch: async (baseGold: number) => {
          if (baseGold <= 0) return '추가로 받을 골드가 없어요';
          const outcome = await playRewardedAdFor('doubleReward');
          if (outcome !== 'rewarded') return adOutcomeNote(outcome);
          const res = claimRewardedAd(this.save, 'doubleReward');
          if (!res.ok) return res.reason ?? '오늘은 보상 2배 횟수를 모두 썼어요';
          this.save.gold += baseGold;
          persistSave(this.save);
          return true;
        },
      },
      reviveAd: {
        left: () => getRemainingDailyAdCount(this.save, 'revive'),
        watch: async () => {
          const outcome = await playRewardedAdFor('revive');
          if (outcome !== 'rewarded') return adOutcomeNote(outcome);
          const res = claimRewardedAd(this.save, 'revive');
          return res.ok ? true : (res.reason ?? '오늘은 부활 횟수를 모두 썼어요');
        },
      },
      // The first tap on a reward card marks it: if the app closes before the second tap, that card is the one kept
      onLeanRewardCard: cardId => {
        if (!this.save.pendingLoot?.length) return;
        this.save.pendingLoot = [cardId];
        persistSave(this.save);
      },
      onPickRewardCard: cardId => {
        delete this.save.pendingLoot;
        // grantCardsToSave writes the save, so the card picked is the card kept even if the app is closed now
        grantCardsToSave(this.save, [cardId]);
        // '새 카드 덱에 넣기' leads straight to the deck: the card just picked is marked there
        this.deckFresh = new Set([baseId(cardId)]);
      },
      onFinish: fin => {
        if (fin.won) this.ratingReady = true;
        // After an ad revive the battle reports again. The loss before it was settled already:
        // a second loss changes nothing, a win takes that loss back (its count and its 25 gold) and is counted once
        if (fin.revived) {
          if (!fin.won) return { rewardGold: 0, firstClearBonus: 0, courage: ws ? this.courage(ws.id) : 0 };
          this.save.losses = Math.max(0, this.save.losses - 1);
          this.save.gold = Math.max(0, this.save.gold - 25);
        }
        const out = (({ won, draw, stage, telemetry }: typeof fin): BattleResultSummary => {
        let rewardGold = 0;
        let firstClearBonus = 0;
        if (!fin.revived) {
          recordMissionStat(this.save, 'battles', 1);
          if (telemetry.playerSkillUses) recordDailyStat(this.save, 'skills', telemetry.playerSkillUses);
          if (telemetry.playerUltUsed) recordDailyStat(this.save, 'ults', 1);
          if (telemetry.playerSacSummons) recordDailyStat(this.save, 'sacs', telemetry.playerSacSummons);
          if (telemetry.playerSpellsCast) recordDailyStat(this.save, 'spells', telemetry.playerSpellsCast);
        }
        if (won && telemetry.playerMaster) recordDailyStat(this.save, `win_${telemetry.playerMaster}`, 1);
        if (opts.tower) {
          if (won) {
            this.save.wins++;
            recordMissionStat(this.save, 'wins', 1);
          } else if (!draw) {
            this.save.losses++;
            this.save.gold += 25;
          }
          const got = won ? clearTowerFloor(this.save, opts.tower.floor) : null;
          if (got?.cardId) grantCardsToSave(this.save, [got.cardId]);
          persistSave(this.save);
          return {
            rewardGold: got ? got.gold : won ? 0 : 25,
            firstClearBonus: 0,
            bossBonusGems: got?.gems,
            bossJoinCardId: got?.cardId,
            unlocked: won
              ? `시련의 탑 ${opts.tower.floor}층을 올랐어요${got?.title ? `. 칭호 '${got.title}'를 얻었어요` : ''}`
              : `${opts.tower.floor}층은 다음에 다시 올라요`,
            noRematch: won,
            lossNote: !won,
          };
        }
        if (won && opts.daily) {
          this.save.wins++;
          recordMissionStat(this.save, 'wins', 1);
          const got = winDailyCandle(this.save, candleWinDay(opts.daily.day, todayDateKey()), opts.daily.hero);
          if (got) {
            recordDailyStat(this.save, 'candle', 1);
            if (got.cardId) grantCardsToSave(this.save, [got.cardId]);
          }
          persistSave(this.save);
          return {
            rewardGold: got ? got.gold : 0,
            firstClearBonus: 0,
            unlocked: got
              ? `오늘의 촛불을 밝혔어요. 연속 ${got.streak}일째! 보석 ${got.gems}개${got.cardId ? `, ${getCard(got.cardId).name} (${GRADE_NAMES[gradeOf(got.cardId)]})` : ''}`
              : '오늘의 촛불은 이미 밝혔어요',
            bossJoinCardId: got?.cardId,
            // Once a day: the main button leads home, not into the same fight again
            onward: '홈으로',
            noRematch: true,
          };
        }
        if (ws) {
          // Losses count per world: a first-run defeat does not carry into the 검은 촛불 gate of the same name
          const runKey = `${opts.worldHardMode ? 'hard:' : ''}${ws.id}`;
          this.lossRun = won ? { id: '', n: 0 } : { id: runKey, n: this.lossRun.id === runKey ? this.lossRun.n + 1 : 1 };
          try {
            localStorage.setItem('card_road_loss_run', JSON.stringify(this.lossRun));
          } catch {
            /* storage full or blocked: the help just lasts this session */
          }
        }

        const shut = NEW_DOORS.filter(([f]) => !getFeatureUnlockStatus(this.save, f).unlocked);
        if (won) {
          this.save.wins++;
          recordMissionStat(this.save, 'wins', 1);

          if (ws) {
            const battleHard = Boolean(opts.worldHardMode);
            if (battleHard && !this.save.hardClearedStages) this.save.hardClearedStages = [];
            const targetClears = battleHard ? this.save.hardClearedStages! : this.save.clearedStages;
            const firstClear = !targetClears.includes(ws.id);
            this.bossFirstClear = firstClear && ws.nodeKind === 'boss';
            if (firstClear) targetClears.push(ws.id);
            const opened = !battleHard
              ? shut.filter(([f]) => getFeatureUnlockStatus(this.save, f).unlocked).map(([, name]) => name)
              : [];
            // A door with something free behind it takes the main button on this very win
            const opensNow = (f: 'shop' | 'craft' | 'deck') => !battleHard && shut.some(([x]) => x === f) && getFeatureUnlockStatus(this.save, f).unlocked;
            const openNow =
              opensNow('shop') && this.save.freeTenPullAvailable
                ? ({ label: '무료 10회 소환하기', nav: 'shop' } as const)
                : opensNow('craft')
                  ? ({ label: '첫 조합 해 보기', nav: 'craft' } as const)
                  : opensNow('deck')
                    ? ({ label: '새 카드 덱에 넣기', nav: 'deck' } as const)
                    : undefined;
            const lands = !battleHard && firstClear && ws.id === 'border_5' ? '다섯 지역이 열렸어요. 어디든 먼저 가도 돼요' : '';
            firstClearBonus = firstClear ? ws.firstClearGold : 0;
            // Repeat clear farming dampener: 60% base gold on repeat clears
            const baseGold = firstClear ? ws.rewardGold : replayGold(ws);
            rewardGold = baseGold + firstClearBonus;
            this.save.gold += rewardGold;

            const earnedNow = evaluateStageStars(ws, true, telemetry);
            recordStageStars(this.save, ws.id, earnedNow, battleHard);
            if (earnedNow.every(Boolean)) recordDailyStat(this.save, 'stars3', 1);

            const loot = rollStageRewardChoices(this.save, ws, firstClear, undefined, battleHard);
            this.save.pendingLoot = loot.choices;
            let bossJoinCardId: string | undefined;
            let unlockedEquipName: string | undefined;
            let unlockedEquipArt: string | undefined;
            let equipRefundLine = '';
            let equipRefundGold = 0;
            let bossBonusGems: number | undefined;

            let heroJoined = '';
            if (!battleHard) {
              const joinedId = unlockHeroForClearedStage(this.save, ws.id);
              if (joinedId) {
                const heroDeckNames: Record<MasterDef['id'], string> = {
                  roan: '잿빛 다속성 유격대',
                  kain: '적염 용기사단',
                  erin: '신록 야수교감',
                  chloe: '만년설 빙결마도',
                  sera: '성광 정령수호',
                  nox: '심연 언데드',
                };
                // The joining hero brings their starter cards, so their deck is playable at once (balance stage 5: the deck
                // was added without its cards and failed the deck check)
                const starter = defaultStarterCardsForHero(joinedId);
                const need: Record<string, number> = {};
                for (const id of starter) need[id] = (need[id] ?? 0) + 1;
                const missing = Object.entries(need).flatMap(([id, n]) => Array(Math.max(0, n - (this.save.collection[id] ?? 0))).fill(id));
                if (missing.length) grantCardsToSave(this.save, missing);
                if (this.save.decks.length < MAX_DECK_SLOTS && !this.save.decks.some(d => d.masterId === joinedId)) {
                  this.save.decks.push({
                    name: heroDeckNames[joinedId],
                    masterId: joinedId,
                    style: 'A',
                    cards: starter,
                  });
                }
                heroJoined = `✦ 새 동료 합류: ${MASTERS[joinedId].name}! 이제 홈과 덱에서 함께 싸울 수 있어요`;
              }
            }

            let stagEndingLine = '';
            if (ws.id === 'star_5') {
              const stagRes = grantEndingStagReward(this.save, battleHard);
              if (stagRes.granted) {
                bossJoinCardId = stagRes.cardId;
                stagEndingLine = battleHard
                  ? '✦ 진 엔딩 달성: 전설 칠흑성좌의 신왕이 동료 카드로 합류했어요!'
                  : // Two short lines so the win screen keeps room for the hero (the gear is added to the second line)
                    '✦ 엔딩! 칠흑성좌의 신왕이 합류했어요<br />검은 촛불(어려움) 열림';
              }
            }

            if (firstClear && ws.nodeKind === 'boss') {
              const bossCard = ws.id !== 'star_5' ? bossRewardCard(ws, battleHard) : undefined;
              if (bossCard) {
                grantCardsToSave(this.save, [bossCard]);
                bossJoinCardId = bossCard;
              }
              if (ws.bossRewardEquipId) {
                const eqDef = findEquipDef(ws.bossRewardEquipId);
                // The hero who fought gets it; gear is not shared
                const fighter = getActiveDeck(this.save).masterId;
                if (eqDef && isEquipOwned(this.save, fighter, eqDef.id)) {
                  // Already bought with gold: the normal clear pays that gold back instead of the piece vanishing (검은 촛불 gave it already)
                  if (!battleHard) {
                    this.save.gold += eqDef.unlockGold;
                    rewardGold += eqDef.unlockGold;
                    equipRefundGold = eqDef.unlockGold;
                    equipRefundLine = `이미 가진 장비 '${eqDef.name}' 대신 ${eqDef.unlockGold.toLocaleString()}골드를 받았어요`;
                  }
                } else if (eqDef) {
                  grantEquip(this.save, fighter, eqDef.id);
                  unlockedEquipName = eqDef.name;
                  unlockedEquipArt = gearPicture(fighter, eqDef.id, eqDef.slot, 1)?.url;
                }
              }
              if (ws.bossRewardGems) {
                this.save.gems = (this.save.gems ?? 0) + ws.bossRewardGems;
                bossBonusGems = ws.bossRewardGems;
              }
            }

            opts.onWorldPostClearCheck?.(firstClear);
            persistSave(this.save);
            return {
              rewardGold,
              firstClearBonus,
              starsEarned: earnedNow,
              starLabels: ['이기기', '체력 절반 이상 남기기', ws.star3Rule.label],
              rewardChoices: loot.choices,
              pityTriggered: loot.pityTriggered,
              bossJoinCardId,
              openNow,
              unlockedEquipName,
              unlockedEquipArt,
              bossBonusGems,
              equipRefundGold,
              unlocked: [heroJoined, stagEndingLine, equipRefundLine, opened.length ? `새로 열렸어요: ${opened.join(', ')}` : '', lands].filter(Boolean).join('<br />'),
              // Only a guardian beaten for the first time sends the player on to choose a land; a rematch stays in its region
              onward: ws.nodeKind === 'boss' ? (firstClear ? (ws.regionId === 'reg_constellation' ? '지도로' : '다음 지역 고르기') : '지역으로') : undefined,
            };
          }

          if (stage) {
            const firstClear = !this.save.clearedStages.includes(stage.id);
            firstClearBonus = firstClear ? stage.firstClearGold : 0;
            rewardGold = stage.rewardGold + firstClearBonus;
            this.save.gold += rewardGold;
            if (firstClear) this.save.clearedStages.push(stage.id);
          } else {
            // Balance stage 5: a daily number of paid wins; after that the duel goes on for fun
            const paid = skirmishRewardsLeft(this.save, todayDateKey()) > 0;
            rewardGold = paid ? SKIRMISH_LEVELS[opts.difficulty].gold : 0;
            if (paid) countSkirmishReward(this.save, todayDateKey());
            this.save.gold += rewardGold;
            // The harder the rival, the better the odds: that land's gate table (a neutral rival: 국경 마을), one lookup
            // shared with the odds line
            const like = opts.look?.el ? duelCardGate(opts.look.el, opts.difficulty) : undefined;
            if (like && this.duelCardReady()) {
              const loot = rollStageRewardChoices(this.save, like, false);
              this.save.duelCardDay = todayDateKey();
              this.save.pendingLoot = loot.choices;
              persistSave(this.save);
              return { rewardGold, firstClearBonus, rewardChoices: loot.choices, pityTriggered: loot.pityTriggered };
            }
          }
        } else if (!draw) {
          this.save.losses++;
          // A free-duel loss pays only while the day's paid wins last (balance stage 5: losses went round the cap)
          rewardGold = opts.skirmish && skirmishRewardsLeft(this.save, todayDateKey()) <= 0 ? 0 : 25;
          this.save.gold += rewardGold;
        }
        persistSave(this.save);
        return { rewardGold, firstClearBonus, courage: ws ? this.courage(ws.id) : 0 };
        })(fin);
        // A revived battle earned its loss XP with the first report; a win after the revive adds the win's XP
        if (!fin.draw && (!fin.revived || fin.won)) {
          // A free duel is practice: even the stag there gives plain experience
          const big = Boolean(opts.tower || (ws && ws.nodeKind !== 'normal') || (opts.guardian && !opts.skirmish));
          const grow = grantHeroXp(this.save, hero, fin.won, big);
          // The ending win keeps its lines few (the hero must still fit): the level-up rides on the last line, in short
          const ending = Boolean(out.unlocked?.includes('✦ 엔딩!'));
          if (grow) out.unlocked = ending ? `${out.unlocked} · ${grow.split('!')[0]}!` : [out.unlocked, grow].filter(Boolean).join('<br />');
          persistSave(this.save);
        }
        return out;
      },
      onNextStage:
        opts.customNextStage
          ? () => {
              ensurePendingLootGranted();
              opts.customNextStage!();
            }
          : legacyNext
            ? () => {
                ensurePendingLootGranted();
                this.startBattle({
                  enemyName: legacyNext.name,
                  enemyMaster: legacyNext.masterId,
                  enemyDeck: legacyNext.deck,
                  enemyHp: legacyNext.hp,
                  enemyManaBonus: legacyNext.manaBonus,
                  difficulty: legacyNext.difficulty,
                  stage: legacyNext,
                });
              }
            : undefined,
      onRematch: () => {
        ensurePendingLootGranted();
        this.startBattle(opts);
      },
      onOpenNow: nav => {
        ensurePendingLootGranted();
        this.navigate(nav);
        this.playPendingVn();
      },
      onGoShop: getFeatureUnlockStatus(this.save, 'shop').unlocked
        ? () => {
            ensurePendingLootGranted();
            this.navigate('shop');
            this.playPendingVn();
          }
        : undefined,
      onExit: () => {
        ensurePendingLootGranted();
        if (opts.customExit) opts.customExit();
        else this.navigate(opts.stage ? 'stages' : 'home');
      },
    });
  }

  private renderHome(): string {
    const deck = getActiveDeck(this.save);
    const m = MASTERS[deck.masterId];
    const hard = this.isHardWorld();
    const clearedNow = this.clearedStageList(hard);
    const gems = this.save.gems ?? 0;

    const deckUnlocked = getFeatureUnlockStatus(this.save, 'deck').unlocked;
    const equipUnlocked = getFeatureUnlockStatus(this.save, 'equip').unlocked;
    const shopUnlocked = getFeatureUnlockStatus(this.save, 'shop').unlocked;
    const craftUnlocked = getFeatureUnlockStatus(this.save, 'craft').unlocked;
    const skirmishUnlocked = getFeatureUnlockStatus(this.save, 'skirmish').unlocked;

    // Red dots only for something to take right now. The store's free ads count once a day, until the store is opened
    const canSummon = shopUnlocked && Boolean(this.save.freeTenPullAvailable);
    const hasMilestoneDot = hasClaimableMilestone(this.save);
    // Cards found since the codex last showed them: a count on its button, unlike the reward dot
    const codexNew = hasMilestoneDot ? 0 : this.codexFresh().size;
    const hasMissionDot = hasClaimableMissionOrAttendance(this.save);
    const chestRegions = WORLD_REGIONS.filter(r => hasClaimableRegionStarChest(this.save, r.id, hard));
    const chestRegion = chestRegions[0];
    const storeDot =
      shopUnlocked && this.save.storeSeenDay !== todayDateKey() && getRemainingDailyAdCount(this.save, 'gems') + getRemainingDailyAdCount(this.save, 'freePull') > 0;
    // Everything waiting, in the order the "받을 보상" chip opens them
    // The mission dot also covers the attendance gift, which is the tab the line opens first: name it so
    // Everything that waits to be taken is in this line; the store's ad gifts are not (they need an ad) and keep their own dot
    const waiting = [hasMissionDot && { attendance: '출석', missions: '미션', achievements: '업적' }[this.missionTabToOpen()],chestRegion && '별 상자', canSummon && '무료 소환', hasMilestoneDot && this.save.clearedStages.length > 0 && '도감 보상'].filter(Boolean) as string[];
    // DECIDED (2026-12-24, after evaluators flip-flopped twice): the "받을 보상" line holds every waiting thing, so while it
    // shows it is the one call to act and the doors keep no dots. Do not bring the door dots back next to the line;
    // judge instead whether the line alone tells what can be taken.
    const bundled = waiting.length >= 1 && this.save.clearedStages.length > 0;
    const dot = (on: unknown) => Boolean(on) && !bundled;

    // Next recommended World Region / Stage summary for primary hero banner
    const activeRegion = this.roadRegion();
    const nextWorldStage =
      activeRegion.stages.find(s => !clearedNow.includes(s.id)) ??
      activeRegion.stages[activeRegion.stages.length - 1];
    const allWorldCleared = WORLD_REGIONS.every(r => r.stages.every(s => clearedNow.includes(s.id)));

    // What the next gate opens, while the tutorial is still running
    const nextUnlock = nextUnlockHint(this.save);

    // Stars of the region the road is in: a number that moves, not 0 / 255 on day one
    const regStars = getRegionEarnedStars(this.save, activeRegion.id, hard);
    const regMax = activeRegion.stages.length * 3;
    // "3관문 후" under a locked menu, read from the same gate text the toast uses
    const gateOf = (nav: string) => {
      const f = nav === 'store' ? 'shop' : nav;
      const n = /(\d+)관문/.exec(getFeatureUnlockStatus(this.save, f as 'deck').reqText ?? '')?.[1];
      return n ? `${n}관문 후` : '';
    };
    // Narrow phones show 12.8만 instead of 128,000, so the hero's name and level keep their room.
    // Below 100,000 every number stays whole: 2.4만 hid a gain of 100
    const amount = (n: number) => {
      const full = n.toLocaleString();
      if (n < 100000) return `<span>${full}</span>`;
      const man = n / 10000;
      // One decimal up to 100만 (128,450 reads 12.8만, not 12만)
      const short = n >= 1e8 ? `${Math.floor(n / 1e7) / 10}억` : `${man >= 100 ? Math.floor(man) : Math.floor(man * 10) / 10}만`;
      return `<span class="hm-n-full">${full}</span><span class="hm-n-short" aria-hidden="true">${short}</span>`;
    };
    const coin = (icon: 'gem' | 'gold', n: number, say: string) =>
      shopUnlocked
        ? `<button class="hm-coin" data-act="goStore" data-store-to="${icon === 'gem' ? 'buy' : 'sell'}" aria-label="${say}, 상점으로 이동">${pxIcon(icon, 15)}${amount(n)}<i aria-hidden="true">+</i></button>`
        : `<span class="hm-coin" role="img" aria-label="${say}">${pxIcon(icon, 15)}${amount(n)}</span>`;
    const lock = (open: boolean) => (open ? '' : pxIcon('lock', 10, 'hm-lock'));
    const candleDone = candleLitToday(this.save, todayDateKey());
    const towerOpen = isTowerOpen(this.save);
    const claimed = new Set(this.save.missions?.claimed ?? []);
    const missionsLeft = activeMissionDefs(new Date(), this.save).filter(x => x.category === 'daily' && !claimed.has(x.id)).length;
    const heroName = m.name.split(' ').pop() ?? m.name;
    const heroLv = heroLevel(this.save, m.id);
    // The last road walked: the black candle waits once the plain one is done
    const hardNext = allWorldCleared && !hard && isHardModeUnlocked(this.save) && !(this.save.hardClearedStages ?? []).length;
    /** What a dot means, for screen readers only: the dot itself is hidden from them */
    const said = (what: string) => `<span class="sr-only">, ${what}</span>`;
    // Under the locked menus only the next gate is named; the hint line says the rest
    const lockedGates = (['deck', 'shop', 'craft'] as const).filter(f => !getFeatureUnlockStatus(this.save, f).unlocked).map(f => gateOf(f));
    const nearGate = lockedGates[0] ?? '';

    return `
      <div class="screen home-screen el-${m.el}">
        ${/* The land being walked now stands behind the hero, so home changes as the road goes on */ ''}
        <div class="hp-scene" style="--tall:url('${ASSET}map/${allWorldCleared ? 'star' : landOf(activeRegion)}.png');--wide:url('${ASSET}scenes/${allWorldCleared ? 'b_stag' : activeRegion.sceneKey}_wide.png')" aria-hidden="true"></div>

        <header class="hm-top">
          ${deckUnlocked ? `<button class="hm-me" data-nav="deck" aria-label="${heroName} Lv.${heroLv}, ${this.save.title ?? deck.name}, 주인공과 덱">` : '<div class="hm-me">'}
            ${renderFaceHtml(m.motif, m.el)}
            <span><strong><b class="hm-name">${heroName}</b><em class="hm-lv">Lv.${heroLv}</em></strong><small>${this.save.title ?? deck.name}</small></span>
          ${deckUnlocked ? '</button>' : '</div>'}
          <div class="hm-wallet">
            ${coin('gem', gems, `보석 ${gems.toLocaleString()}개`)}
            ${coin('gold', this.save.gold, `골드 ${this.save.gold.toLocaleString()}`)}
            <button class="hm-gear" data-act="openSaveRoom" aria-label="설정"><img class="hm-ic" src="./assets/ui/gear.png" alt="" draggable="false" /></button>
          </div>
        </header>

        <section class="hm-stage" aria-label="출전 중인 주인공">
          <h1 class="sr-only">카드 로드: 촛불의 봉인</h1>
          <i class="hp-light"></i>
          <button class="hm-hero" data-act="openEquipModal" aria-label="${m.name} 장비${equipUnlocked ? '' : `, ${gateOf('equip')} 열림`}"${equipUnlocked ? '' : ' aria-disabled="true"'}>
            ${renderCharacterSpriteHtml(m.motif)}
          </button>
          <span class="hp-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <div class="hm-side">
            <button data-act="openMissionModal" aria-label="미션${missionsLeft ? `, 오늘 ${missionsLeft}개 남음` : ''}${hasMissionDot ? ', 받을 보상 있음' : ''}">
              <span>${homeIcon('mission')}${dot(hasMissionDot) ? '<i class="hm-dot" aria-hidden="true"></i>' : ''}</span>미션${missionsLeft ? `<small aria-hidden="true">${missionsLeft}개 남음</small>` : ''}
            </button>
            <button class="${equipUnlocked ? '' : 'is-locked'}" data-act="openEquipModal"${equipUnlocked ? '' : ` aria-disabled="true" aria-label="장비, ${gateOf('equip')} 열림"`}>
              <span>${homeIcon('dress')}${lock(equipUnlocked)}</span>장비
            </button>
            ${
              chestRegion
                ? `<button class="hm-chest" data-act="openChest" data-region="${chestRegion.id}" aria-label="별 상자 보러 가기, ${chestRegion.name}${chestRegions.length > 1 ? ` 외 ${chestRegions.length - 1}곳` : ''}">
              <span>${homeIcon('chest')}${dot(true) ? '<i class="hm-dot" aria-hidden="true"></i>' : ''}</span>별 상자<small>${chestRegions.length > 1 ? `${chestRegions.length}곳` : chestRegion.name}</small>
            </button>`
                : ''
            }
          </div>
        </section>

        <section class="hm-play" aria-label="전투 시작">
          ${this.toastMsg ? `<p class="hm-toast" role="status">${this.toastMsg.replace(/[🔒⚡]\s*/gu, '')}</p>` : ''}
          ${waiting.length >= 1 && this.save.clearedStages.length ? `<button class="hm-waiting" data-act="openFirstReward" aria-label="받을 보상 ${waiting.length}개: ${waiting.join(', ')}. ${waiting[0]}부터 열기"><img class="px-ui-ic" src="./assets/ui/chest_star.png" width="16" height="16" alt="" draggable="false" /><span>받을 보상 <b>${waiting.length}</b>개</span><small>${waiting.length > 2 ? waiting.map(w => WAITING_SHORT[w] ?? w).join(' · ') : waiting.join(' · ')}</small><b aria-hidden="true">›</b></button>` : ''}
          <p class="hm-where">${
            isOnboardingFullyUnlocked(this.save)
              ? `<button class="hm-at hm-map" data-nav="stages" aria-label="지도 열기, ${hard ? '검은 촛불, ' : ''}${allWorldCleared ? '모든 지역을 지나왔어요' : `${activeRegion.name} ${nextWorldStage.stageNo}관문`}">${hard ? '검은 촛불 · ' : ''}${allWorldCleared ? '모든 지역을 지나왔어요' : `${activeRegion.name} ${nextWorldStage.stageNo}관문`}<b aria-hidden="true">지도 ›</b></button>`
              : `<span class="hm-at">${hard ? '검은 촛불 · ' : ''}${allWorldCleared ? '모든 지역을 지나왔어요' : `${activeRegion.name} ${nextWorldStage.stageNo}관문`}</span>`
          }${
            // Every land passed: the line names no land, so the stars are the whole world's (this mode), not one land's
            allWorldCleared
              ? (() => {
                  const all = getCombinedWorldStars(this.save);
                  const got = hard ? all.hard : all.normal;
                  const max = hard ? all.maxHard : all.maxNormal;
                  return `<span class="hm-stars" role="img" aria-label="${hard ? '검은 촛불' : '보통'} 전체 별 ${max}개 중 ${got}개"><small>${hard ? '검은 촛불 별' : '전체 별'}</small>${pxIcon('star', 12)} ${got} / ${max}</span>`;
                })()
              : regStars.earned
                ? `<span class="hm-stars" role="img" aria-label="이 지역에서 모은 별 ${regMax}개 중 ${regStars.earned}개"><small>이 지역 별</small>${pxIcon('star', 12)} ${regStars.earned} / ${regMax}</span>`
                : ''
          }</p>
          ${
            allWorldCleared
              ? `<h2 class="hm-next">${hardNext ? '검은 촛불이 기다려요' : '다시 걷는 카드 로드'}</h2>`
              : `<div class="hm-foe">${nextWorldStage.sprite || nextWorldStage.guardian ? renderFaceHtml(m.motif, nextWorldStage.el, nextWorldStage.sprite ?? 'stag_face') : ''}<div><p class="hm-kicker${nextWorldStage.nodeKind === 'boss' ? ' is-boss' : ''}">${nextWorldStage.nodeKind === 'boss' ? '지역 수호자' : nextWorldStage.nodeKind === 'elite' ? '강적' : '다음 상대'}</p><h2 class="hm-next${nextWorldStage.name.length > 8 ? ' is-long' : ''}">${nextWorldStage.name}</h2></div></div>`
          }
          ${nextUnlock ? `<p class="hm-hint" ${this.toastMsg ? 'style="visibility:hidden" aria-hidden="true"' : ''}>${nextUnlock}</p>` : hardNext ? '<p class="hm-hint"><button data-nav="stages">보통 모드 월드맵 보기</button></p>' : ''}
          <div class="hm-go ${skirmishUnlocked ? '' : 'is-solo'}">
            ${
              hardNext
                ? `<button class="hp-go" data-act="startHardRoad"><span>${pxIcon('sword', 18)}검은 촛불 도전하기</span></button>`
                : `<button class="hp-go" data-nav="stages" ${allWorldCleared ? '' : 'data-continue-road="1"'}><span>${pxIcon('sword', 18)}${allWorldCleared ? '월드맵 보기' : clearedNow.length ? '이어하기' : hard ? '다시 정화하기' : '스토리 시작하기'}</span></button>`
            }
            ${skirmishUnlocked ? `<button class="hm-duel" data-nav="skirmish"><span>${pxIcon('card', 16)}자유 대전</span></button>` : ''}
          </div>
          ${
            skirmishUnlocked
              ? `<div class="hm-today" aria-label="오늘의 도전">
            <button class="hm-chip ${candleDone ? 'is-done' : 'is-ready'}" data-act="openDaily"><img src="./assets/ui/daily_candle.png" alt="" draggable="false" /><span><b>오늘의 촛불</b><small>${candleDone ? '✓ 오늘 완료' : `도전 가능 · 보석 ${dailyGems(liveStreak(this.save, todayDateKey()) + 1)}`}</small></span></button>
            ${towerOpen ? `<button class="hm-chip" data-act="openTower"><img src="./assets/ui/tower.png" alt="" draggable="false" /><span><b>시련의 탑</b><small>${nextTowerFloor(this.save)}층 · 보석 ${towerReward(nextTowerFloor(this.save)).gems}</small></span></button>` : ''}
          </div>`
              : ''
          }
        </section>

        <nav class="hm-nav" aria-label="메뉴">
          ${(
            [
              ['deck', '덱', deckUnlocked, false],
              ['craft', '조합', craftUnlocked, false],
              ['shop', '소환', shopUnlocked, dot(canSummon)],
              // While the line shows, no door has a dot: a lone one on the store (an ad gift) read as the reward the line meant (12/26)
              ['store', '상점', shopUnlocked, dot(storeDot)],
              // Before the first gate the codex reward would pull a new player away from the story start
              ['collection', '도감', true, dot(hasMilestoneDot && this.save.clearedStages.length > 0)],
            ] as const
          )
            .map(
              ([nav, label, open, dot]) => `
          <button class="${open ? '' : 'is-locked'}" data-nav="${nav}"${open ? '' : ` aria-disabled="true" aria-label="${label}, ${gateOf(nav)} 열림"`}>
            <span>${homeIcon(HOME_NAV_ICON[nav])}${dot ? '<i class="hm-dot" aria-hidden="true"></i>' : nav === 'collection' && codexNew ? `<i class="hm-new" aria-hidden="true">${codexNew > 99 ? '99+' : codexNew}</i>` : ''}${lock(open)}</span><em>${label}${open || !gateOf(nav) ? '' : `<small class="hm-gate ${gateOf(nav) === nearGate ? 'is-next' : ''}" aria-hidden="true">${gateOf(nav)}</small>`}${open ? (dot ? said(nav === 'store' ? '오늘 무료 보상 있음' : nav === 'shop' ? '무료 10회 소환 있음' : '받을 보상 있음') : nav === 'collection' && codexNew ? said(`새 카드 ${codexNew}장`) : '') : ''}</em>
          </button>`
            )
            .join('')}
        </nav>
      </div>
    `;
  }

  private renderStages(): string {
    return this.worldViewMode === 'world' ? this.renderWorldMap() : this.renderRegionRoad();
  }

  /** Why a region is still closed, or '' when it is open. */
  private regionLock(id: string, hard = this.isHardWorld()): string {
    // One wording for every place that says why a land is shut: the rule's own
    const st = isRegionUnlocked(this.save, id, hard);
    return st.unlocked ? '' : (st.reason ?? '아직 잠겨 있어요');
  }

  /** Short badge text shown right on a locked region pin on the World Map (Item 7.6) */
  private regionShortLockBadge(id: string, hard = this.isHardWorld()): string {
    if (hard && id !== 'reg_constellation' && (this.save.hardClearedStages ?? []).includes('border_5')) {
      // The black candle opens its lands one by one: the guardian before, or this land's first-run stars
      const order = hardLandOrder(this.save);
      const idx = order.indexOf(id);
      const prev = order[idx - 1];
      if (prev && !(this.save.hardClearedStages ?? []).includes(`${getWorldRegion(prev).stages[0].id.split('_')[0]}_15`)) return `${pxIcon('lock', 10)} ${getWorldRegion(prev).name} 후`;
      return `${pxIcon('lock', 10)} 별 ${getRegionEarnedStars(this.save, id, false).earned}/${HARD_LAND_STAR_REQ[Math.max(0, idx)]}`;
    }
    if (id !== 'reg_constellation') return `${pxIcon('lock', 10)} 국경 5관문 후`;
    const clearedList = this.clearedStageList(hard);
    const beaten = ELEMENTAL_BOSS_STAGE_IDS.filter(b => clearedList.includes(b)).length;
    return `${pxIcon('lock', 10)} 수호자 ${beaten}/5`;
  }

  /** The continent. Tapping a region selects it; the hero stands there and its details show below. */
  private renderWorldMap(): string {
    const hard = this.isHardWorld();
    const hardUnlocked = isHardModeUnlocked(this.save);
    const comb = getCombinedWorldStars(this.save);
    const clearedNow = this.clearedStageList(hard);

    // The star isle floats apart from the continent; the first visit after it opens plays its awakening once
    const isleOpen = !this.regionLock('reg_constellation', hard);
    let wakes = false;
    // Once the star isle itself is cleared there is nothing to wake: no "길이 열렸어요" line
    const isleDone = WORLD_REGIONS.find(r => r.id === 'reg_constellation')?.stages.every(st => clearedNow.includes(st.id)) ?? false;
    if (isleOpen && !hard && !isleDone) {
      try {
        wakes = !localStorage.getItem(ISLE_SEEN_KEY);
        localStorage.setItem(ISLE_SEEN_KEY, '1');
      } catch {
        /* storage blocked: skip the one-time show */
      }
      if (wakes) this.selectedRegionId = 'reg_constellation';
    }
    const cleared = (reg: WorldRegionDef) => reg.stages.filter(x => clearedNow.includes(x.id)).length;
    const sel = getWorldRegion(this.selectedRegionId);
    const lock = this.regionLock(sel.id, hard);
    const selStars = getRegionEarnedStars(this.save, sel.id, hard);
    const done = cleared(sel);
    const hero = MASTERS[getActiveDeck(this.save).masterId];
    // Who joins once this land's guardian falls: the reason to pick one land over another
    const joinId = hard || lock ? undefined : ALL_HEROES.find(id => sel.stages.some(x => x.id === HERO_UNLOCK_STAGE[id]) && !isHeroOpen(this.save, id));
    const joins = joinId ? MASTERS[joinId] : null;
    // Where the road goes on in the picked region, and whether a star chest is waiting there
    const selNext = lock ? undefined : sel.stages.find(x => !clearedNow.includes(x.id) && isWorldStageUnlocked(this.save, x.id, hard));
    const selChest = !lock && hasClaimableRegionStarChest(this.save, sel.id, hard);
    const nextKind = selNext?.nodeKind === 'boss' ? ' (보스)' : selNext?.nodeKind === 'elite' ? ' (강적)' : '';
    const nextLine = lock
      ? ''
      : `<p class="wm-next">${selNext ? `<button class="wm-next-go" data-open-briefing="${selNext.id}" aria-label="다음 ${selNext.stageNo}관문 ${selNext.name}${nextKind}, 바로 도전"><b>다음</b><span>${selNext.stageNo}관문 ${selNext.name}${nextKind}</span><i aria-hidden="true">›</i></button>` : '<b class="is-done">완료</b><span>모든 관문을 지났어요</span>'}${selChest ? `<button class="wm-chest-go" data-enter-region="${sel.id}">${pxIcon('star', 12)} 별 상자 받으러 가기 ›</button>` : ''}</p>`;

    // Five lands open at once: until one is begun, the gentlest road says so (win rates in docs/BALANCE.md, 12/26)
    const firstLand = (id: string) =>
      !hard && id === 'reg_forest' && !this.regionLock(id, hard) && !WORLD_REGIONS.some(r => r.id !== 'reg_border' && r.stages.some(x => clearedNow.includes(x.id)));
    const pins = WORLD_REGIONS.map(reg => {
      const [x, y] = MAP_SPOTS[reg.id];
      const shut = this.regionLock(reg.id, hard) !== '';
      const n = cleared(reg);
      const on = reg.id === sel.id;
      const chestHere = hasClaimableRegionStarChest(this.save, reg.id, hard);
      return `
        <button class="wm-pin el-${reg.el} ${on ? 'on' : ''} ${shut ? 'is-shut' : ''} ${y < 30 ? 'is-top' : ''} ${n >= reg.stages.length ? 'is-done' : ''}" style="left:${x}%;top:${y}%" data-pick-region="${reg.id}" aria-pressed="${on}" aria-label="${reg.name}, ${shut ? this.regionLock(reg.id, hard) : `${reg.stages.length}관문 중 ${n}관문 통과, 별 ${getRegionEarnedStars(this.save, reg.id, hard).earned}개${chestHere ? ', 받을 별 상자 있음' : ''}`}${on && !shut ? ', 고름. 한 번 더 누르면 들어가요' : on ? ', 고름' : ''}">
          ${on && !shut ? `<span class="wm-hero">${renderCharacterSpriteHtml(hero.motif)}</span>` : ''}
          <strong>${reg.name}</strong>
          ${
            shut
              ? `<small class="wm-lock-badge">${this.regionShortLockBadge(reg.id, hard)}</small>`
              : firstLand(reg.id)
                ? '<small class="wm-first">처음 가기 좋아요</small>'
              : `<small>${n >= reg.stages.length ? '완료' : `${n}/${reg.stages.length}`}<em>${pxIcon('star', 13)}${getRegionEarnedStars(this.save, reg.id, hard).earned}</em></small>
          <u style="--v:${(n / reg.stages.length) * 100}%"></u>`
          }
          ${chestHere ? '<i class="hm-dot" aria-hidden="true"></i>' : ''}
        </button>`;
    }).join('');

    const text = this.toastMsg
      ? this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '')
      : wakes
        ? '다섯 수호자를 모두 이겨 하늘섬으로 가는 길이 열렸어요'
        : lock || `${TERRAIN_DEFS[sel.terrain].name}: ${TERRAIN_DEFS[sel.terrain].shortDesc}`;

    const modeBar = `
      <div class="wm-modes" role="group" aria-label="월드맵 난이도 선택">
        <button class="wm-mode-btn ${!hard ? 'on' : ''}" data-world-mode="normal" aria-pressed="${!hard}" aria-label="보통, 별 ${comb.maxNormal}개 중 ${comb.normal}개${hasClaimableRegionStarChest(this.save, undefined, false) ? ', 받을 별 상자 있음' : ''}">
          보통 ★${comb.normal}${hard && hasClaimableRegionStarChest(this.save, undefined, false) ? '<i class="hm-dot" aria-hidden="true"></i>' : ''}
        </button>
        <button class="wm-mode-btn is-hard ${hard ? 'on' : ''} ${hardUnlocked ? '' : 'is-locked'}" data-world-mode="hard" aria-pressed="${hard}" aria-disabled="${!hardUnlocked}" aria-label="${hardUnlocked ? `검은 촛불, 별 ${comb.maxHard}개 중 ${comb.hard}개${hasClaimableRegionStarChest(this.save, undefined, true) ? ', 받을 별 상자 있음' : ''}` : '검은 촛불 (어려움), 보통 모드 마지막 관문을 깨면 열려요'}">
          <img class="px-ui-ic wm-hard-ic" src="./assets/ui/icon_hard_candle.png" width="18" height="18" alt="" draggable="false" /> ${hardUnlocked ? `검은 촛불 ★${comb.hard}` : `${pxIcon('lock', 12)} 검은 촛불`}${hardUnlocked && !hard && hasClaimableRegionStarChest(this.save, undefined, true) ? '<i class="hm-dot" aria-hidden="true"></i>' : ''}
        </button>
        ${hardUnlocked ? `<span class="wm-total-stars">합계 <b>${comb.total}</b>/${comb.maxTotal}★</span>` : ''}
      </div>`;

    return `
      <div class="screen wm-screen el-${sel.el} ${hard ? 'is-hard' : ''} ${this.resealFx ? 'is-resealing' : ''}">
        <div class="hp-scene wm-scene" style="--tall:url('${ASSET}map/${landOf(sel)}.png');--wide:url('${ASSET}scenes/${sel.sceneKey}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <button class="hp-link" data-nav="home">홈</button><h2 class="ab-title">지도</h2>
          ${modeBar}
        </div>
        <div class="wm-map">
          <img class="wm-land" src="./assets/map/world.png" alt="" draggable="false" />
          <div class="wm-isle ${isleOpen ? 'is-open' : ''} ${wakes ? 'is-waking' : ''}" aria-hidden="true"><i></i><img src="./assets/map/isle.png" alt="" draggable="false" /></div>
          ${pins}
        </div>
        <section class="wm-info ${lock ? 'is-shut' : ''}" aria-live="polite">
          <p class="hp-role">${hard ? '<img class="px-ui-ic wm-hard-ic" src="./assets/ui/icon_hard_candle.png" width="16" height="16" alt="" draggable="false" /> 검은 촛불 · ' : ''}수호자 ${sel.guardianName}</p>
          <h2>${sel.name}</h2>
          ${lock ? '' : regionStats(done, sel.stages.length, selStars)}
          ${nextLine}
          ${joins && !this.toastMsg ? `<div class="wm-join"><span class="wm-join-face" aria-hidden="true">${renderFaceHtml(joins.motif, joins.el)}</span><span>수호자를 이기면 <b>${joins.name.split(' ').pop()}</b> 합류</span></div>` : ''}
          <p class="wm-text">${text}</p>
          <div class="hm-go">
            <button class="hp-go" data-enter-region="${sel.id}" ${lock ? 'disabled' : ''}>${lock ? '아직 잠겨 있어요' : `<span>${pxIcon('sword', 18)}들어가기</span>`}</button>
            ${
              getFeatureUnlockStatus(this.save, 'deck').unlocked
                ? '<button class="hm-duel" data-nav="deck">덱 바꾸기</button>'
                : sel.id === 'reg_border'
                  ? '<button class="hm-duel" data-play-vn="prologue">서막 보기</button>'
                  : ''
            }
          </div>
        </section>
      </div>
    `;
  }

  /** One region: stepping stones from the bottom up to the guardian. */
  private renderRegionRoad(): string {
    const hard = this.isHardWorld();
    const clearedNow = this.clearedStageList(hard);
    const reg = getWorldRegion(this.selectedRegionId);
    const stars = getRegionEarnedStars(this.save, reg.id, hard);
    const claimed = new Set(hard ? (this.save.hardRegionStarClaims ?? []) : (this.save.regionStarClaims ?? []));
    const isChestClaimed = (id: string) => claimed.has(id);
    const next = reg.stages.find(x => !clearedNow.includes(x.id) && isWorldStageUnlocked(this.save, x.id, hard));
    const hero = MASTERS[getActiveDeck(this.save).masterId];
    const last = reg.stages.length - 1;
    const boss = reg.stages[last];
    // Once the road is walked, the button and the ringed gate point at the first gate still missing stars
    const starGap = next ? undefined : reg.stages.find(x => getStageStarArray(this.save, x.id, hard).filter(Boolean).length < 3);

    // Stones sway left and right; the guardian stands in the middle at the top
    const STEP = 136;
    // Room above the guardian so a big boss is never cut by the top fade
    const TOP = 290;
    const height = TOP + last * STEP + 130;
    // x is the sway from the middle (-1 to 1); CSS turns it into a distance, narrower on short phones
    const spot = (i: number): [number, number] => [i === last ? 0 : Math.sin(i * 1.15 + 0.4), TOP + (last - i) * STEP];

    const trail = reg.stages
      .slice(1)
      .map((_, k) => {
        const [x1, y1] = spot(k);
        const [x2, y2] = spot(k + 1);
        const walked = clearedNow.includes(reg.stages[k].id);
        // The dots stop short of the guardian's name
        return (k + 1 === last ? [0.22, 0.34, 0.46] : [0.3, 0.43, 0.57, 0.7])
          .map(t => `<i class="${walked ? 'open' : ''}" style="--x:${(x1 + (x2 - x1) * t).toFixed(3)};top:${Math.round(y1 + (y2 - y1) * t)}px"></i>`)
          .join('');
      })
      .join('');

    const stones = reg.stages
      .map((x, i) => {
        const [left, top] = spot(i);
        const done = clearedNow.includes(x.id);
        const open = isWorldStageUnlocked(this.save, x.id, hard);
        const isNext = next?.id === x.id;
        const isGoal = !next && starGap?.id === x.id;
        const got = getStageStarArray(this.save, x.id, hard).filter(Boolean).length;
        const kind = x.nodeKind === 'boss' ? '보스' : x.nodeKind === 'elite' ? '강적' : '';
        const label = done
          ? `<span class="rg-stars">${[0, 1, 2].map(n => `<em class="${n < got ? 'on' : ''}">${pxIcon('star', 12)}</em>`).join('')}</span>`
          : `${isNext ? `<strong>${x.name}</strong>` : ''}${kind ? `<small>${kind}</small>` : ''}`;
        return `
          <button class="rg-stone kind-${x.nodeKind} ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${isGoal ? 'is-goal' : ''} ${open ? '' : 'is-shut'}" style="--x:${left.toFixed(3)};top:${top}px" data-open-briefing="${x.id}" ${open ? '' : 'aria-disabled="true"'} aria-label="${x.stageNo}관문 ${open ? x.name : '아직 모르는 상대'}${kind ? `, ${kind}` : ''}, ${done ? `통과, 별 ${got}개` : open ? '도전할 수 있음' : '잠김'}">
            <img class="rg-pad" src="./assets/map/stone_${landOf(reg)}.png" alt="" draggable="false" />
            ${done && i === last ? `<span class="rg-foe is-beaten">${renderRivalFullSprite(x)}</span>` : ''}
            ${done ? '<img class="rg-flag" src="./assets/map/flag.png" alt="" draggable="false" />' : open ? `<span class="rg-foe">${renderRivalFullSprite(x)}</span>` : '<img class="rg-unknown" src="./assets/ui/unknown.png" alt="" draggable="false" />'}
            ${isNext ? `<span class="rg-me">${renderCharacterSpriteHtml(hero.motif)}</span>` : ''}
            <span class="rg-label"><b>${x.stageNo}</b>${label}</span>
          </button>`;
      })
      .join('');

    const chests = reg.starChests
      .map(ch => {
        const got = isChestClaimed(ch.id);
        const can = !got && stars.earned >= ch.reqStars;
        const card = chestRewardCard(ch, this.isHardWorld());
        return `
          <button class="${got ? 'is-done' : can ? 'is-ready' : ''} ${this.chestInfo === ch.id ? 'is-picked' : ''}" ${can ? `data-claim-reg-chest="${ch.id}"` : `data-chest-info="${ch.id}"`} aria-label="별 ${ch.reqStars}개 상자: 보석 ${ch.rewardGems}개, ${ch.rewardGold.toLocaleString()}골드, ${getCard(card).name}, ${got ? '받음' : can ? '받기' : `별 ${stars.earned}/${ch.reqStars}`}">
            ${renderDeckCardHtml(getCard(card), 1)}
            <small>${got ? '✓ 받음' : can ? '받기' : `${pxIcon('star', 10)} ${stars.earned}/${ch.reqStars}`}</small>
            ${can ? '<i class="hm-dot" aria-hidden="true"></i>' : ''}
          </button>`;
      })
      .join('');

    const info = reg.starChests.find(ch => ch.id === this.chestInfo);
    const status = this.toastMsg
      ? this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '')
      : info
        ? `별 ${info.reqStars}개: 보석 ${info.rewardGems}개, ${info.rewardGold.toLocaleString()}골드, ${getCard(chestRewardCard(info, this.isHardWorld())).name} (${GRADE_NAMES[gradeOf(chestRewardCard(info, this.isHardWorld()))]})${info.titleBadge ? `, 칭호 '${info.titleBadge}'` : ''}`
        : `${TERRAIN_DEFS[reg.terrain].name}: ${TERRAIN_DEFS[reg.terrain].shortDesc}`;
    // How far the guardian still is; once the road is walked, the first gate still missing stars
    const togo = next ? last - reg.stages.indexOf(next) : 0;
    const goStage = next ?? starGap ?? boss;
    const goLabel = next
      ? `${next.stageNo}관문 ${next.nodeKind === 'boss' ? '보스 ' : ''}도전`
      : starGap
        ? `${starGap.stageNo}관문 별 모으기`
        : '보스와 다시 싸우기';
    const chip = next
      ? togo > 0
        ? `<span class="rg-togo">보스까지 <b>${togo}</b>관문</span>`
        : '<span class="rg-togo is-boss">보스 관문</span>'
      : `<span class="rg-togo is-done">${stars.earned >= stars.max ? '별을 모두 모았어요' : `별 ${stars.max - stars.earned}개 남았어요`}</span>`;

    return `
      <div class="screen deck-screen rg-screen el-${reg.el} ${hard ? 'is-hard' : ''}">
        <div class="hp-scene" style="--tall:url('${ASSET}map/${landOf(reg)}.png');--wide:url('${ASSET}scenes/${reg.sceneKey}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="${reg.name}">
          <div class="hp-top">
            ${this.roadFromHome ? '<span class="rg-back"><button class="hp-link rg-home" data-nav="home">홈</button><button class="hp-link rg-map" data-act="backToWorldMap">지도</button></span>' : '<button class="hp-link" data-act="backToWorldMap">지도</button>'}
            ${chip}
          </div>
          <div class="dk-title">
            <p class="hp-role rg-role">${hard ? '<img class="px-ui-ic wm-hard-ic" src="./assets/ui/icon_hard_candle.png" width="16" height="16" alt="" draggable="false" /> 검은 촛불 · ' : ''}수호자 ${reg.guardianName}</p>
            <h2>${reg.name}</h2>
          </div>
          ${regionStats(reg.stages.filter(x => clearedNow.includes(x.id)).length, reg.stages.length, stars)}
          <p class="rg-chests-h"><img class="px-ui-ic rg-chest-ic" src="./assets/ui/chest_star.png" width="16" height="16" alt="" draggable="false" /> 별 상자</p>
          <div class="rg-chests" role="group" aria-label="별 상자">${chests}</div>
          <p class="dk-status ${this.toastMsg ? 'is-toast' : ''}" role="status">${status}</p>
          <div class="dk-foot hm-go">
            <button class="hp-go" data-open-briefing="${goStage.id}"><span>${pxIcon('sword', 18)}${goLabel}</span></button>
            ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? '<button class="hm-duel" data-nav="deck">덱 바꾸기</button>' : ''}
          </div>
        </section>

        <section class="dk-box rg-box" aria-label="관문">
          <div class="rg-land" style="background-image:url('./assets/map/${landOf(reg)}.png')" aria-hidden="true"></div>
          <div class="rg-path" data-path-key="${hard ? 'hard' : 'normal'}:${reg.id}:${next?.id ?? 'done'}">
            <div class="rg-road" style="height:${height}px">${trail}${stones}</div>
          </div>
        </section>
      </div>
    `;
  }

  /** Before a battle: the rival full screen, what the ground does, stars and loot. */
  private renderStageBriefingModal(): string {
    const hard = this.isHardWorld();
    const st = this.briefingStageId ? getStageFor(this.save, this.briefingStageId, hard) : undefined;
    if (!st || !isWorldStageUnlocked(this.save, st.id, hard)) return '';
    const clearedNow = this.clearedStageList(hard);
    const done = clearedNow.includes(st.id);
    const got = getStageStarArray(this.save, st.id, hard);
    const ground = TERRAIN_DEFS[st.terrain];
    const deck = getActiveDeck(this.save);
    const deckOk = validateDeck(deck.cards, this.save.collection).ok;
    const foeHp = this.firstLandOpening(st, hard) ? st.hp : heroGateHp(st.hp, deck.masterId, st.id, hard);
    // Said only once there is another hero to pick: before that it reads as a penalty with no way out
    const foeHpNote = foeHp === st.hp || ALL_HEROES.filter(id => isHeroOpen(this.save, id)).length < 2 ? '' : heroGateNote(deck.masterId, MASTERS[deck.masterId].name.split(' ').pop() ?? '', st.id, hard);
    // Why it is more, and who would face less: a number alone reads as a punishment
    const lastName = (id: MasterDef['id']) => MASTERS[id].name.split(' ').pop() ?? '';
    const easier = foeHpNote ? ALL_HEROES.filter(id => isHeroOpen(this.save, id) && heroGateHp(100, id, st.id, hard) < heroGateHp(100, deck.masterId, st.id, hard)).sort((a, b) => heroGateHp(100, a, st.id, hard) - heroGateHp(100, b, st.id, hard))[0] : undefined;
    const easierPct = easier ? heroGateHp(100, easier, st.id, hard) - 100 : 0;
    const easierNote = easier ? ` · ${josa(lastName(easier), '이면', '면')} ${easierPct ? `${easierPct > 0 ? '+' : ''}${easierPct}%` : '그대로'}` : '';
    const foeHpMore = foeHp > st.hp;
    const reg = getWorldRegion(st.regionId);
    const foeGrades = st.deck.map(gradeOf);
    const foeTop = Math.max(...foeGrades) as Grade;
    const foeHigh = foeGrades.filter(g => g >= 4).length;
    // What the rival mostly fields, and what hits it for 1.5x
    const foeEl = deckMainElement(st.deck);
    const beats = foeEl && strongAgainst(foeEl);
    const foeLow = Math.min(...foeGrades) as Grade;
    const foeCards = `${GRADE_NAMES[foeLow]}${foeTop > foeLow ? `~${GRADE_NAMES[foeTop]}` : ''}${foeHigh ? `, 영웅 이상 ${foeHigh}장` : ''}`;
    const odds = getStageBandOdds(st, hard, getGateTier(this.save, st.id, hard), done)
      .map((pct, i) => (pct > 0 ? `${GRADE_NAMES[GRADES[i]]} ${pct}%` : ''))
      .filter(Boolean)
      .join(', ');
    const giant = (SPRITE_HEIGHT[st.guardian ? 'stag' : (st.sprite ?? '')] ?? 54) > 70;
    const kind = st.nodeKind === 'boss' ? ', 보스' : st.nodeKind === 'elite' ? ', 강적' : '';
    const goals = ['이기기', '체력 절반 이상 남기기', st.star3Rule.label];
    const warn = this.firstLandOpening(st, hard) ? firstLandWarn(st.el, st.stageNo) : undefined;
    const stagCardReward = st.id === 'star_5' ? (hard ? withGrade('d_stag', 5) : 'd_stag') : bossRewardCard(st, hard);
    const gift =
      !done && stagCardReward
        ? `<p><b>처음 이기면</b> ${getCard(stagCardReward).name} (${GRADE_NAMES[gradeOf(stagCardReward)]})${st.bossRewardEquipId && !isEquipOwned(this.save, getActiveDeck(this.save).masterId, st.bossRewardEquipId) ? `, ${getEquipDef(st.bossRewardEquipId).name}` : ''}${st.bossRewardGems ? `, 보석 ${st.bossRewardGems}개` : ''}</p>`
        : '';

    return `
      <div class="modal-backdrop hero-pick card-room brief-room el-${st.el} ${giant ? 'is-giant' : ''}" role="dialog" aria-modal="true" aria-label="${st.stageNo}관문 ${st.name}">
        <div class="hp-scene" style="--tall:url('${ASSET}map/${landOf(reg)}.png');--wide:url('${ASSET}scenes/${reg.sceneKey}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <button class="hp-link" data-close-briefing="1">닫기</button>
          <span>
            ${st.preVnId ? `<button class="hp-link" data-play-vn="${st.preVnId}">이야기 보기</button>` : ''}
            ${st.postVnId && done ? `<button class="hp-link" data-play-vn="${st.postVnId}">뒷이야기</button>` : ''}
          </span>
        </div>
        <div class="hp-figure">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          ${renderRivalFullSprite(st)}
          <dl class="gr-stats">
            <div><dt>상대 체력</dt><dd>${twistHealth(foeHp, st.twist)}</dd></div>
            ${st.manaBonus > 0 ? `<div><dt>추가 소울</dt><dd>${st.manaBonus}</dd></div>` : ''}
          </dl>
        </div>
        <div class="hp-copy">
          <p class="hp-role">${hard ? '<b class="br-hard">검은 촛불 · 보통보다 강해요</b> · ' : ''}${reg.name} ${st.stageNo}관문${kind}</p>
          <h2 class="cr-name">${st.name}</h2>
          <p class="cr-desc">${st.quote}</p>
          <div class="cr-notes">
            ${this.cheerHealth(st.id) ? `<p class="br-twist">국경 마을의 응원으로 체력 +${this.cheerHealth(st.id)}</p>` : ''}
            ${this.courage(st.id) ? `<p class="br-twist">다시 도전하는 용기로 체력 +${this.courage(st.id)}</p>` : ''}
            ${st.nodeKind === 'boss' ? '<p class="br-rage"><b>보스 분노</b> 체력이 절반 아래로 떨어지면 고유 권능을 쓰고 호위를 불러요</p>' : ''}
            ${warn ? `<p class="br-rage"><b>${BOSS_MOVE_TEXT[warn].name}</b> 빨간 칸이 보이면 비켜 서세요</p>` : ''}
            ${st.twist ? `<p class="br-twist">${st.twist.text}</p>` : ''}
            <ul class="br-goals">${goals.map((text, i) => `<li class="${got[i] ? 'on' : ''}">${pxIcon('star', 13)} ${text}${got[i] ? '<span class="sr-only"> (받음)</span>' : ''}</li>`).join('')}</ul>
            <p><b>상대 카드</b> ${foeCards}${foeEl && beats ? `, <span class="br-el">${pxElementIcon(foeEl, 14)} ${ELEMENTS[foeEl].name}</span><br><span class="br-el">${pxElementIcon(beats, 14)} ${josaRo(ELEMENTS[beats].name)} 생물을 치면 1.5배</span> <span class="br-mine">내 덱에 ${ELEMENTS[beats].name} ${deck.cards.filter(id => getCard(id).el === beats).length}장</span>` : ''}</p>
            ${gift}
            <div class="br-rew"><p><b>보상</b> ${(done ? replayGold(st) : st.rewardGold + st.firstClearGold).toLocaleString()}골드, 카드 후보 3장 중 1장</p>
            <details class="br-more"><summary aria-label="보상 카드 등급 확률">확률</summary><p>후보 3장마다 ${odds}${done || st.nodeKind === 'normal' ? '' : ', 처음 이기면 한 장은 한 등급 높게'}${done && st.nodeKind === 'boss' ? ' (다시 이기면 11~14관문과 같은 확률)' : ''}. ${stageRewardPity(hard).limit}번 안에 ${GRADE_NAMES[stageRewardPity(hard).grade]} 이상이 꼭 나와요 (지금 ${GRADE_NAMES[stageRewardPity(hard).grade]} 없이 ${(hard ? this.save.stageRewardPityHard : this.save.stageRewardPity) ?? 0}번)</p></details></div>
            <p><b>${ground.name}</b> ${ground.fullDesc}</p>
          </div>
        </div>
        <div class="hp-dock">
          ${foeHpNote ? `<p class="br-hpnote ${foeHpMore ? '' : 'is-less'}">${foeHpMore ? `강한 ${lastName(deck.masterId)}에게 맞서 상대 체력 +${heroGateHp(100, deck.masterId, st.id, hard) - 100}%` : foeHpNote}${easierNote}</p>` : ''}
          <div class="hm-go">
            <button class="hp-go" data-launch-world-stage="${st.id}" ${deckOk ? '' : 'disabled'}>${deckOk ? '출격하기' : '덱을 먼저 채워 주세요'}</button>
            ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? `<button class="hm-duel" data-nav="deck">덱 바꾸기<small>${deck.name}</small></button>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  /** A locked hero: dimmed face with a lock, its name, and unlock boss requirement. */
  private lockedHeroFace(id: MasterDef['id'], extraCls = ''): string {
    const hm = MASTERS[id];
    const name = hm.name.split(' ').pop() ?? hm.name;
    const shortLabel = HERO_UNLOCK_SHORT[id] ?? HERO_SOON;
    const ariaNote = HERO_UNLOCK_NOTE[id] ?? shortLabel;
    return `<button class="hp-face is-locked el-${hm.el} ${extraCls}" data-locked-hero="${id}" aria-disabled="true" aria-label="${name}, ${ariaNote}">${renderFaceHtml(hm.motif, hm.el, undefined, true)}<i class="hp-lock">${pxIcon('lock', 14)}</i><span>${name}<small>${shortLabel}</small></span></button>`;
  }

  /** First launch: full-screen Roan protagonist introduction & 3×2 hero roster preview. */
  private renderWelcomeOnboardingModal(): string {
    if (!this.shouldShowWelcomeOnboarding()) return '';
    const startDeck: Record<MasterDef['id'], string> = {
      roan: '잿빛 다속성 유격대',
      kain: '적염 용기사단',
      erin: '신록 야수교감',
      chloe: '만년설 빙결마도',
      sera: '성광 정령수호',
      nox: '심연 언데드',
    };
    const heroes = ALL_HEROES.map(id => ({ id, line: HERO_LINES[id], deck: startDeck[id] }));
    const openPick = isHeroOpen(this.save, this.pendingStarterMaster) ? this.pendingStarterMaster : 'roan';
    const sel = heroes.find(h => h.id === openPick) ?? heroes[0];
    const m = MASTERS[sel.id];
    const shortOf = (name: string) => name.split(' ').pop() ?? name;
    const name = shortOf(m.name);
    const role = m.name.slice(0, m.name.length - name.length).trim();

    return `
      <div class="modal-backdrop hero-pick welcome-room el-${m.el}" role="dialog" aria-modal="true" aria-label="첫 주인공 안내">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${m.el}_tall.png');--wide:url('${ASSET}scenes/${m.el}_wide.png')" aria-hidden="true"></div>

        <div class="hp-top">
          <button class="hp-link" data-play-vn="prologue">서막 보기</button>
          <button class="hp-link" data-act="openImportFromWelcome">기록 불러오기</button>
        </div>

        <div class="hp-figure" aria-hidden="true">
          <i class="hp-light"></i>
          <i class="hp-shadow"></i>
          ${renderCharacterSpriteHtml(m.motif, false, true)}
          <span class="hp-motes"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>

        <div class="hp-copy">
          <p class="hp-role">${role} · 시작 주인공</p>
          <h2 class="hp-name">${name}</h2>
          <p class="hp-mini" aria-hidden="true">체력 <b>${m.hp}</b> · 공격력 <b>${m.atk}</b></p>
          <p class="hp-line">${sel.line}</p>
          <p class="hp-skill"><b>${pxElementIcon(m.el, 15)} ${m.skillName}</b> ${m.skillDesc.replace(/\)(?=[가-힣])/g, ')&#8288;')}</p>
          <details class="hp-more" ${window.innerHeight >= 820 ? 'open' : ''}>
            <summary>능력치와 시작 덱</summary>
            <dl>
              <div><dt>체력</dt><dd>${m.hp}</dd></div>
              <div><dt>공격력</dt><dd>${m.atk}</dd></div>
              <div><dt>시작 덱</dt><dd>${sel.deck}</dd></div>
            </dl>
          </details>
        </div>

        <div class="hp-dock">
          <div class="hp-faces" role="group" aria-label="6인의 주인공">
            ${heroes
              .map(h => {
                const hm = MASTERS[h.id];
                const on = h.id === sel.id;
                if (!isHeroOpen(this.save, h.id)) return this.lockedHeroFace(h.id);
                const catchUp = isCatchUpHero(this.save, h.id);
                return `<button class="hp-face el-${hm.el} ${on ? 'on' : ''}" data-pick-starter="${h.id}" aria-pressed="${on}">${renderFaceHtml(hm.motif, hm.el, undefined, true)}<span>${shortOf(hm.name)}</span>${catchUp ? '<em class="hp-catchup">따라잡기 2.5배</em>' : ''}</button>`;
              })
              .join('')}
          </div>
          <button class="hp-go" data-act="confirmStarterMaster">${josa(name, '과', '와')} 여정 시작하기</button>
          <p class="hp-note ${this.lockedTap ? 'is-said' : ''}" role="status">${this.lockedTap ? (HERO_UNLOCK_NOTE[this.lockedTap] ?? `${josa(MASTERS[this.lockedTap].name.split(' ').pop() ?? '', '은', '는')} 지역 수호자를 물리치면 합류해요`) : '잿빛 전술가 로안과 함께 출발해요. 다섯 지역 수호자를 이길 때마다 새 동료가 합류해요!'}</p>
        </div>
      </div>
    `;
  }

  /** Free duel: pick a rival and how hard they fight, in the same room layout as the gate briefing. */
  private renderSkirmish(): string {
    // A rival still sealed (the saved pick, or the stag before the story ends) falls back to the first open one
    if (skirmishRivalLock(this.save, SKIRMISH_RIVALS[this.skirmishStageIdx] ?? SKIRMISH_RIVALS[0])) {
      const first = SKIRMISH_RIVALS.findIndex(st => !skirmishRivalLock(this.save, st));
      this.skirmishStageIdx = Math.max(0, first);
    }
    const foe = SKIRMISH_RIVALS[this.skirmishStageIdx] ?? SKIRMISH_RIVALS[0];
    const randomMode = this.skirmishDeckMode === 'random';
    const paidLeft = skirmishRewardsLeft(this.save, todayDateKey());
    const deck = getActiveDeck(this.save);
    const deckCheck = validateDeck(deck.cards, this.save.collection);
    const deckOk = deckCheck.ok || randomMode;
    const short = Math.max(0, MIN_DECK_SIZE - deck.cards.length);
    const lv1 = deck.cards.filter(id => getCard(id).type === 'creature' && getCard(id).tier === 1).length;
    const why = short > 0 ? `덱이 ${short}장 모자라요` : /Lv\.1/.test(deckCheck.reason ?? '') ? `Lv.1 생물이 모자라요 (${lv1} / ${MIN_LV1_CREATURES})` : '덱이 규칙에 맞지 않아요';
    const levels = SKIRMISH_LEVELS;
    const { hp, gold } = levels[this.skirmishDiff];
    // (the stag's seal is in skirmishRivalLock)
    const giant = (SPRITE_HEIGHT[foe.guardian ? 'stag' : (foe.sprite ?? '')] ?? 54) > 70;
    const scene = foe.guardian ? 'b_stag' : foe.el;
    return `
      <div class="modal-backdrop hero-pick card-room brief-room duel-room el-${foe.el} ${giant ? 'is-giant' : ''}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${scene}_tall.png');--wide:url('${ASSET}scenes/${scene}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <button class="hp-link" data-nav="home">홈</button><h2 class="ab-title">자유 대전</h2>
          <span class="sm-purse"><span class="gr-gold">${pxIcon('gem', 15)} ${this.purseNum(this.save.gems ?? 0)}</span><span class="gr-gold">${pxIcon('gold', 15)} ${this.purseNum(this.save.gold)}</span></span>
        </div>
        <div class="hp-figure">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          ${renderRivalFullSprite(foe)}
          <dl class="gr-stats">
            <div><dt>상대 체력</dt><dd>${hp}</dd></div>
            <div><dt>속성</dt><dd>${ELEMENTS[foe.el].name}</dd></div>
            ${levels[this.skirmishDiff].manaBonus > 0 ? `<div><dt>추가 소울</dt><dd>${levels[this.skirmishDiff].manaBonus}</dd></div>` : ''}
          </dl>
        </div>
        <div class="hp-copy">
          <p class="hp-role">${foe.archetype}</p>
          <h2 class="cr-name">${foe.name}</h2>
          <p class="cr-desc">${foe.quote}</p>
          ${this.toastMsg ? `<p class="dc-toast" role="status">${this.toastMsg}</p>` : ''}
          ${this.duelCardReady() ? `<details class="br-more du-odds"><summary>오늘 처음 이기면 카드도 한 장 받아요</summary><p>${this.duelCardOdds(foe.el).replace(/^ \(|\)$/g, '')}</p></details>` : ''}
          <p class="sm-sure">${paidLeft ? `오늘 골드를 받는 승리 ${paidLeft} / ${SKIRMISH_DAILY_REWARDS}번 남음` : '오늘 골드 보상은 다 받았어요 · 대전은 계속할 수 있어요'}</p>
        </div>
        <div class="hp-dock">
          <div class="du-mode" role="group" aria-label="덱 고르기"><button class="${randomMode ? '' : 'on'}" data-duel-mode="mine" aria-pressed="${!randomMode}">내 덱</button><button class="${randomMode ? 'on' : ''}" data-duel-mode="random" aria-pressed="${randomMode}">랜덤 덱</button></div>
          <div class="du-foes" role="group" aria-label="상대 고르기">${SKIRMISH_RIVALS.map((st, i) => ({ st, i })).sort((a, b) => Number(Boolean(skirmishRivalLock(this.save, a.st))) - Number(Boolean(skirmishRivalLock(this.save, b.st)))).map(({ st, i }) =>
            skirmishRivalLock(this.save, st)
              ? `<button class="hp-face is-locked" data-pick-rival="locked" data-lock-why="${skirmishRivalLock(this.save, st)}" aria-disabled="true" aria-label="잠긴 상대, ${skirmishRivalLock(this.save, st)}"><span class="face du-lockface">${LOCK_BOX}</span><small class="du-lockel" aria-hidden="true">${st.guardian ? '' : `<b>${st.name.split(' ').pop()}</b><br>`}${skirmishRivalLockShort(this.save, st)?.replace(/ 보스$/, '')}</small></button>`
              : `<button class="hp-face el-${st.el} ${st === foe ? 'on' : ''}" data-pick-rival="${i}" aria-pressed="${st === foe}" aria-label="${st.name}, ${ELEMENTS[st.el].name} 속성">${renderFaceHtml(MASTERS[st.masterId].motif, st.el, st.guardian ?? st.sprite)}<small class="du-lockel is-name" aria-hidden="true">${st.name.split(' ').pop()}</small></button>`
          ).join('')}</div>
          <div class="du-levels" role="group" aria-label="난이도">${(Object.keys(levels) as (keyof typeof levels)[])
            .map(id => `<button class="${this.skirmishDiff === id ? 'on' : ''}" data-pick-diff="${id}" aria-pressed="${this.skirmishDiff === id}">${levels[id].name}</button>`)
            .join('')}</div>
          <div class="hm-go">
            ${deckOk ? `<button class="hp-go" data-act="startSkirmish">싸우기 <span class="du-win">${paidLeft ? `이기면 ${pxIcon('gold', 15)} ${gold}` : '보상 없이 연습'}</span></button>` : `<button class="hp-go is-locked" data-nav="deck" aria-label="${why}, 덱 고치러 가기">덱 고치기 <span class="du-win">${why}</span></button>`}
            ${randomMode ? `<button class="hm-duel" data-duel-mode="mine">내 덱으로<small>${deck.name}</small></button>` : `<button class="hm-duel ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? '' : 'is-locked'}" data-nav="deck">덱 바꾸기<small>${deck.name}</small></button>`}
          </div>
        </div>
      </div>
    `;
  }

  /** v3.0 Variable Deck Builder (24 Cards, Same<=3, Same-Card g5<=1, UR<=1 + Master Equip Studio Trigger) */
  /**
   * The one top bar every sub-screen shares: back to home, the screen's name (the same word as the
   * bottom nav), then gems and gold in the same place. The purse leads to the store, where both are
   * earned; on the store itself it keeps its shortcuts to summon and craft.
   */
  private appBar(title: string, opts: { extra?: string; gemUp?: number; goldUp?: number; goldShort?: boolean; gold?: number } = {}): string {
    const gems = this.save.gems ?? 0;
    // Summon passes a lower number while a reveal still owes its duplicate refund
    const gold = opts.gold ?? this.save.gold;
    const inStore = this.screen === 'store';
    // The same rule as the home purse: from 100,000 on, a phone shows 12.8만 (the full number stays in the label)
    const coin = (kind: 'gem' | 'gold', n: number, up = 0, cls = '') => {
      const sh = n >= 100000;
      const name = kind === 'gem' ? '보석' : '골드';
      // Gems come from the store's gifts and gold from selling cards: each coin opens the tab that gives it
      const go = kind === 'gem' ? (inStore ? '무료 선물 보기' : '상점에서 무료 보석 받기') : inStore ? '카드 팔기 보기' : '카드 팔아 골드 받기';
      const tabTo = kind === 'gem' ? 'buy' : 'sell';
      const target = inStore ? `data-store-tab="${tabTo}"` : `data-nav="store" data-store-to="${tabTo}"`;
      return `<button class="gr-gold ab-coin ${cls} ${up ? 'st-up' : ''}" ${target} aria-label="${name} ${n.toLocaleString()}, ${go}">${pxIcon(kind, 15)} <span class="ab-n-full ${sh ? 'is-long' : ''}">${n.toLocaleString()}</span>${sh ? `<span class="ab-n-short" aria-hidden="true">${n >= 1e8 ? `${Math.floor(n / 1e7) / 10}억` : `${Math.floor(n / 1000) / 10}만`}</span>` : ''}${up ? `<i class="st-plus" aria-hidden="true">+${up.toLocaleString()}</i>` : ''}</button>`;
    };
    return `<div class="hp-top app-bar">
            ${
              this.screen === 'deck' && this.deckReturn
                ? `<button class="hp-link" data-act="deckDeployBack">${this.deckReturn.screen === 'skirmish' ? '자유 대전' : this.deckReturn.screen === 'shop' ? '소환' : this.deckReturn.screen === 'home' ? (this.deckReturn.open === 'tower' ? '시련의 탑' : '오늘의 촛불') : this.deckReturn.stageId ? '관문' : this.deckReturn.regionId ? '지역' : '지도'}</button>`
                : this.screen === 'store' && this.backToCraft
                  ? '<button class="hp-link ab-back" data-nav="craft" aria-label="조합으로 돌아가기">조합</button>'
                  : this.screen === 'store' && this.backToSummon
                    ? '<button class="hp-link ab-back" data-nav="shop" aria-label="소환으로 돌아가기">소환</button>'
                    : '<button class="hp-link" data-nav="home">홈</button>'
            }
            <h2 class="ab-title">${title}</h2>
            ${opts.extra ?? ''}
            <span class="ab-purse">${coin('gem', gems, opts.gemUp)}${coin('gold', gold, opts.goldUp, opts.goldShort ? 'is-short' : '')}</span>
          </div>`;
  }

  /** Deck list sheet: every deck with its hero and count, the one in use marked; make a new one, rename or delete */
  private renderDeckListModal(): string {
    const n = this.save.decks.length;
    const rows = this.save.decks
      .map((d, i) => {
        const m = MASTERS[d.masterId];
        const on = i === this.save.activeDeckIdx;
        const ok = validateDeck(d.cards, this.save.collection).ok;
        return `<button class="dk-list-row ${on ? 'on' : ''}" data-deck-slot="${i}" aria-pressed="${on}" aria-label="${escapeAttr(d.name)}, ${m.name.split(' ').pop()}, ${d.cards.length}장${on ? ', 지금 덱' : ''}">
          ${renderFaceHtml(m.motif, m.el)}
          <span><b>${escapeAttr(d.name)}</b><small>${m.name.split(' ').pop()} · ${d.cards.length} / ${MAX_DECK_SIZE}장${ok ? '' : ' · 출전 못 함'}</small></span>
          ${on ? '<em>지금 덱</em>' : ''}
        </button>`;
      })
      .join('');
    const full = n >= MAX_DECK_SLOTS;
    return `
      <div class="modal-backdrop dk-list-modal" role="dialog" aria-modal="true" aria-label="덱 목록" data-close-decklist="bg">
        <div class="dk-list-card" data-modal-body>
          <header><h3>덱 목록 <small>${n} / ${MAX_DECK_SLOTS}</small></h3><button class="hp-link" data-close-decklist="1">닫기</button></header>
          <div class="dk-list-rows">${rows}</div>
          ${
            this.deckNewAsk
              ? `<div class="dk-list-new" role="group" aria-label="새 덱 만들기"><p>새 덱을 어떻게 시작할까요?</p><div>
                  <button class="hp-go" data-act="newDeck" data-new-kind="auto">추천 카드로</button>
                  <button class="hm-duel" data-act="newDeck" data-new-kind="copy">지금 덱 복사</button>
                  <button class="hm-duel" data-act="newDeck" data-new-kind="empty">빈 덱</button>
                  <button class="hp-link" data-act="cancelNewDeck">취소</button></div></div>`
              : `<div class="dk-list-foot">
                  <button class="hm-duel" data-act="addNewDeck" ${full ? 'disabled' : ''}>${full ? `덱은 ${MAX_DECK_SLOTS}개까지` : '+ 새 덱 만들기'}</button>
                  <button class="hm-duel" data-act="renameFromList">${n > 1 ? '이름 바꾸기 · 삭제' : '이름 바꾸기'}</button>
                </div>`
          }
        </div>
      </div>`;
  }

  private renderDeck(): string {
    const deck = getActiveDeck(this.save);
    // "넣을 수 있는 것만" was turned on to fill empty places: once the deck is full it would only hide the box, so it lets go
    if (this.deckAddableOnly && deck.cards.length >= MAX_DECK_SIZE) this.deckAddableOnly = false;
    const activeMaster = MASTERS[deck.masterId];
    const masterLv = heroLevel(this.save, deck.masterId);
    const check = validateDeck(deck.cards, this.save.collection);
    // A full deck can still be locked: the button says why in a few words, a tap says it in full
    const lv1Creatures = deck.cards.filter(id => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1).length;
    const lockedWhyShort = check.ok ? '' : lv1Creatures < MIN_LV1_CREATURES && /Lv\.1/.test(check.reason ?? '') ? `Lv.1 생물 ${lv1Creatures} / ${MIN_LV1_CREATURES}장` : '규칙에 맞지 않아요';

    const inDeck: Record<string, number> = {};
    const tribeCounts: Record<string, number> = {};
    const typeCounts = { creature: 0, spell: 0, trap: 0, land: 0 };
    const levels = [0, 0, 0];
    const curve = [0, 0, 0, 0, 0, 0];
    for (const id of deck.cards) {
      inDeck[id] = (inDeck[id] ?? 0) + 1;
      const c = getCard(id);
      typeCounts[c.type]++;
      curve[Math.min(6, Math.max(1, c.cost)) - 1]++;
      if (c.type === 'creature') {
        levels[(c.tier ?? 1) - 1]++;
        if (c.tribe) tribeCounts[c.tribe] = (tribeCounts[c.tribe] ?? 0) + 1;
      }
    }
    const costBuckets = [
      curve[0],
      curve[1],
      curve[2],
      curve[3] + curve[4] + curve[5],
    ];
    const peak4 = Math.max(1, ...costBuckets);
    const short = MIN_DECK_SIZE - deck.cards.length;
    // Auto fill / rebuild leans on the hero's element, whatever the box filter shows
    const autoAsking = this.deckAutoAsk && this.deckAutoAskFor === this.autoDeckKey();
    // A rebuild question asked on another deck or hero is off, and so are its words
    if (this.deckAutoAsk && !autoAsking) {
      this.deckAutoAsk = false;
      if (this.toastMsg.includes('한 번 더 누르면 바꿔요')) this.toastMsg = '';
    }
    const warnNow = Boolean(this.deckWarn) && this.toastMsg === this.deckWarn;
    const justDone = this.deckDone;
    this.deckDone = false;
    // Cards that break a rule (more than owned, or over a copy limit), to point at in the deck
    const badIds = new Set<string>();
    if (!check.ok) {
      for (const id of new Set(deck.cards)) {
        const rest = deck.cards.slice();
        rest.splice(rest.indexOf(id), 1);
        if (deckRoomFor(rest, this.save.collection, id) <= 0) badIds.add(id);
      }
    }

    const upright = UPRIGHT?.matches ?? true;
    const swapIn = this.pendingSwapCardId;
    const canSwapOut = (outId: string) => swapIn !== null && canReplaceDeckCardWith(deck.cards, outId, swapIn);

    // One entry per card: its grades together, shown as the best one, a tap takes out the lowest
    const byBase = new Map<string, string[]>();
    for (const id of Object.keys(inDeck)) byBase.set(baseId(id), [...(byBase.get(baseId(id)) ?? []), id]);
    const deckEntries = [...byBase.values()]
      .map(ids => {
        ids.sort((a, b) => gradeOf(a) - gradeOf(b));
        const best = ids[ids.length - 1];
        const count = ids.reduce((n, x) => n + inDeck[x], 0);
        const outId = (swapIn ? ids.find(x => canSwapOut(x)) : undefined) ?? ids[0];
        const grades = ids.map(x => `${GRADE_NAMES[gradeOf(x)]} ${inDeck[x]}`).join(', ');
        return { id: best, ids, outId, count, grades, card: getCard(best), grade: gradeOf(best) };
      })
      .sort((x, y) => x.card.cost - y.card.cost || (x.card.tier ?? 1) - (y.card.tier ?? 1) || x.card.name.localeCompare(y.card.name, 'ko'));

    const q = this.deckSearchQuery.trim().toLowerCase();
    const matchesSearch = (c: CardDef): boolean => {
      if (!q) return true;
      const tribeName = c.tribe ? TRIBES[c.tribe].name : '';
      const elName = ELEMENTS[c.el].name;
      return (
        c.name.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        elName.toLowerCase().includes(q) ||
        tribeName.toLowerCase().includes(q)
      );
    };

    const shown = COLLECTIBLE_CARDS.flatMap(c => [...GRADES].reverse().map(g => getCard(withGrade(c.id, g))))
      .filter(
        c =>
          (this.save.collection[c.id] ?? 0) > 0 &&
          (this.elFilter === 'all' || c.el === this.elFilter) &&
          (this.rarityFilter === 'all' || c.rarity === this.rarityFilter) &&
          (this.typeFilter === 'all' || c.type === this.typeFilter) &&
          (this.tierFilter === 'all' || (c.type === 'creature' && (c.tier ?? 1) === this.tierFilter)) &&
          (this.tribeFilter === 'all' || c.tribe === this.tribeFilter) &&
          (this.gradeFilter === 'all' || gradeOf(c.id) === this.gradeFilter) &&
          (!this.deckAddableOnly || deckRoomFor(deck.cards, this.save.collection, c.id) > 0) &&
          matchesSearch(c)
      )
      .sort((a, b) => {
        if (this.deckFresh.size) {
          const fa = this.deckFresh.has(baseId(a.id)) ? 1 : 0;
          const fb = this.deckFresh.has(baseId(b.id)) ? 1 : 0;
          if (fa !== fb) return fb - fa;
          if (fa) return RARITY_STAR_COUNTS[b.rarity] - RARITY_STAR_COUNTS[a.rarity] || a.cost - b.cost;
        }
        if (this.deckSortBy === 'rarity') {
          return (
            RARITY_STAR_COUNTS[b.rarity] - RARITY_STAR_COUNTS[a.rarity] ||
            gradeOf(b.id) - gradeOf(a.id) ||
            a.cost - b.cost ||
            a.name.localeCompare(b.name, 'ko')
          );
        }
        if (this.deckSortBy === 'grade') {
          return (
            gradeOf(b.id) - gradeOf(a.id) ||
            RARITY_STAR_COUNTS[b.rarity] - RARITY_STAR_COUNTS[a.rarity] ||
            a.cost - b.cost ||
            a.name.localeCompare(b.name, 'ko')
          );
        }
        if (this.deckSortBy === 'name') {
          return a.name.localeCompare(b.name, 'ko') || gradeOf(b.id) - gradeOf(a.id);
        }
        // Default: 'cost'
        return (
          a.cost - b.cost ||
          gradeOf(b.id) - gradeOf(a.id) ||
          RARITY_STAR_COUNTS[b.rarity] - RARITY_STAR_COUNTS[a.rarity] ||
          a.name.localeCompare(b.name, 'ko')
        );
      });
    const canUpgrade = upgradeDeckToBestGrades(deck.cards, this.save.collection).upgradedCount > 0;

    /** Attack and health (or the card kind) as on the full card */
    const tileStats = (c: CardDef): string =>
      c.type === 'creature'
        ? `<span class="dk-ts"><i class="a" title="공격력 ${c.atk}">${pxIcon('sword', 11)}<b>${c.atk}</b></i><i class="h" title="체력 ${c.hp}">${pxIcon('heart', 11)}<b>${c.hp}</b></i></span>`
        : `<span class="dk-ts"><i class="k">${TYPE_NAMES[c.type]}</i></span>`;
    /** Why a card cannot go in, in a few words for the tile and in full for the message */
    const blockWhy = (id: string): { short: string; long: string } => {
      const same = deck.cards.filter(x => baseId(x) === baseId(id)).length;
      const unused = (this.save.collection[id] ?? 0) - deck.cards.filter(x => x === id).length;
      // The copy limit comes first: a cell that groups grades is blocked by it even when its best grade is all used
      if (same >= MAX_COPIES) return { short: `같은 카드 ${same}장 사용 중`, long: `같은 카드는 ${MAX_COPIES}장까지 넣을 수 있어요 (지금 ${same}장)` };
      if (unused <= 0) return { short: '가진 카드 모두 넣음', long: '가진 카드를 모두 넣었어요' };
      return { short: `같은 카드 ${same}장 사용 중`, long: `같은 카드는 ${MAX_COPIES}장까지 넣을 수 있어요 (지금 ${same}장)` };
    };
    this.deckBlockWhy = id => blockWhy(id).long;
    /** One box cell per card: `ids` are its owned grades in view; a tap puts in the best grade that fits */
    const cell = (c: CardDef, ids: string[] = [c.id]): string => {
      const used = deck.cards.filter(x => baseId(x) === baseId(c.id)).length;
      // How many more go in, every grade counted with its own limits (legend and boss cards: one)
      const sim = deck.cards.slice();
      let room = 0;
      for (const id of ids) {
        while (room < MAX_COPIES && deckRoomFor(sim, this.save.collection, id) > 0) {
          sim.push(id);
          room++;
        }
      }
      const full = deck.cards.length >= MAX_DECK_SIZE;
      const gradesOwned = ids.length > 1 ? ids.map(id => GRADE_NAMES[gradeOf(id)]).join('·') : GRADE_NAMES[gradeOf(c.id)];
      // A card that is in the deck shows the grade that is in the deck; a better one left in the box is named under it
      const inDeck = deck.cards.filter(x => baseId(x) === baseId(c.id)).sort((a, b) => gradeOf(b) - gradeOf(a));
      const face = inDeck[0] ?? c.id;
      const better = room && inDeck.length && gradeOf(c.id) > gradeOf(inDeck[inDeck.length - 1]) ? ` <i class="dk-better g${gradeOf(c.id)}">↑${GRADE_NAMES[gradeOf(c.id)]}</i>` : '';
      return `
        <button class="dk-cell ${used ? 'in-deck' : ''} ${room ? '' : 'is-full'} ${swapIn && ids.includes(swapIn) ? 'is-waiting' : ''}" data-deck-add="${c.id}" data-hold-card="${c.id}" aria-label="${c.name} (${RARITY_STAR_COUNTS[c.rarity]}성, ${gradesOwned}), ${used ? `덱에 ${used}장, ` : ''}${room ? (full ? '덱이 가득 참, 누르면 바꿔 넣기' : `${room}장 더 넣을 수 있음`) : blockWhy(c.id).short}, 길게 누르면 자세히">
          ${renderCardMiniHtml(face)}${this.deckFresh.has(baseId(c.id)) && !(used && !room) ? '<i class="dk-new">새 카드</i>' : ''}
          <small>${room && full ? (used ? `<b>${used}</b>장${better || ' 넣음'}` : '') : room || used ? (used ? `<b>${used}</b>장${better || (room ? ' 넣음' : ' 다 넣음')}` : '넣을 수 있음') : `<span class="dk-max">${blockWhy(c.id).short}</span>`}</small>
        </button>`;
    };

    // The box shows each card once: its grades together, the face of the grade a tap would put in
    const boxGroups = new Map<string, CardDef[]>();
    for (const c of shown) {
      const b = baseId(c.id);
      const list = boxGroups.get(b) ?? [];
      list.push(c);
      boxGroups.set(b, list);
    }
    this.deckShownKinds = boxGroups.size;
    const boxCells = [...boxGroups.values()].map(cs => {
      const ids = cs.map(c => c.id).sort((a, b) => gradeOf(b) - gradeOf(a));
      const addId = ids.find(id => deckRoomFor(deck.cards, this.save.collection, id) > 0);
      return cell(getCard(addId ?? ids[0]), ids);
    });

    let firstVisit = false;
    try {
      firstVisit = !localStorage.getItem(DECK_HINT_KEY);
    } catch {
      /* storage blocked: no first-visit hint */
    }
    if (this.deckBefore && this.deckUndoMsg === null) this.deckUndoMsg = this.toastMsg;
    if (!this.deckBefore) this.deckUndoMsg = null;
    const undoHere = Boolean(this.deckBefore) && this.toastMsg === this.deckUndoMsg;
    // The card on its way in, drawn small beside the line, so swapping is not done by name alone
    const swapDef = swapIn ? getCard(swapIn) : null;
    const swapArt = swapDef
      ? `<span class="dk-swap-art" aria-hidden="true">${renderCardMiniHtml(swapIn!)}</span><span class="dk-swap-st" aria-label="넣을 카드: 소울 ${swapDef.cost}${swapDef.type === 'creature' ? `, 공격 ${swapDef.atk}, 체력 ${swapDef.hp}` : ''}">소울 <b>${swapDef.cost}</b>${swapDef.type === 'creature' ? ` ${pxIcon('sword', 13)}<b>${swapDef.atk}</b> ${pxIcon('heart', 13)}<b>${swapDef.hp}</b>` : ` ${TYPE_NAMES[swapDef.type]}`}</span>`
      : '';
    // While a card waits to go in, the deck is half-changed: 출전 and 추천 덱 wait too
    const footWait = swapIn ? ' disabled aria-disabled="true"' : '';
    const status = swapIn
      ? deck.cards.length < MAX_DECK_SIZE
        ? `${swapArt}<span class="dk-msg">${blockWhy(swapIn).long} · 덱의 <b>${getCard(swapIn).name}</b> 한 장을 골라 바꾸세요</span>`
        : `${swapArt}<span class="dk-msg is-swapdo"><strong>뺄 카드를 누르세요</strong><small><b>${getCard(swapIn).name}</b> 넣기 · ${swapDef!.shortDesc ?? swapDef!.desc}</small></span>`
      : this.toastMsg
        ? `<span class="dk-msg">${this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '')}</span>${undoHere ? '<button data-act="undoDeck">되돌리기</button>' : this.deckDeleted && this.toastMsg === this.deckDeleted.msg ? '<button data-act="undoDeleteDeck">되돌리기</button>' : autoAsking ? '<button data-act="cancelAutoDeck">취소</button>' : warnNow && short > 0 ? '<button data-act="showDeckAddable">넣을 카드 보기</button>' : warnNow && lv1Creatures < MIN_LV1_CREATURES ? '<button data-act="showLv1">Lv.1 생물 보기</button>' : short <= 0 && lv1Creatures < MIN_LV1_CREATURES ? '<button data-act="showLv1">Lv.1 생물 보기</button>' : ''}`
        : check.ok && this.deckReturn?.screen === 'stages' && this.deckReturn.stageId && this.deckAim()
          ? (() => {
              // Come from a gate: say what hits its rival hard, and open those cards with one tap
              const { beats } = this.deckAim()!;
              const n = deck.cards.filter(id => getCard(id).el === beats).length;
              return `<span class="dk-msg">이 관문엔 <b>${ELEMENTS[beats].name}</b> 카드가 1.5배 · 덱에 ${n}장</span>${this.elFilter === beats ? '' : `<button data-el-filter="${beats}">${pxElementIcon(beats, 14)} ${ELEMENTS[beats].name} 보기</button>`}`;
            })()
        : check.ok
          ? `<span class="dk-msg">${this.deckPicking ? (deck.cards.length >= MAX_DECK_SIZE ? '덱이 가득 찼어요 · 아래 카드를 누르면 덱 카드와 바꿔 넣어요' : '카드를 누르면 넣고, 덱 카드를 누르면 빼요 · 길게 누르면 자세히') : '덱 카드를 누르면 빼요 · 길게 누르면 자세히'}</span>`
          : short > 0
            ? `<span class="dk-msg">${short}장 더 넣어 주세요</span>`
            : lv1Creatures < MIN_LV1_CREATURES
              ? `<span class="dk-msg">Lv.1 생물 ${lv1Creatures}/${MIN_LV1_CREATURES}장 · ${MIN_LV1_CREATURES}장 넣어야 출전해요</span><button data-act="showLv1">Lv.1 생물 보기</button>`
              : `<span class="dk-msg">${check.reason ?? ''}</span>`;

    const miniCurve = `<div class="dk-mini-curve" role="img" aria-label="비용 분포: 1비용 ${costBuckets[0]}장, 2비용 ${costBuckets[1]}장, 3비용 ${costBuckets[2]}장, 4이상 ${costBuckets[3]}장">
              <em>비용 분포</em>
              <div class="dk-mini-bars">
                ${costBuckets
                  .map(
                    (n, idx) =>
                      `<span class="dk-mini-col"><b>${n}</b><u class="dk-mini-bar"><i style="height:${n ? Math.max(18, Math.round((n / peak4) * 100)) : 0}%"></i></u><small class="dk-cost">${idx === 3 ? '4+' : idx + 1}</small></span>`
                  )
                  .join('')}
              </div>
            </div>`;

    return `
      <div class="screen deck-screen dkb el-${activeMaster.el} ${swapIn ? 'is-swapping' : ''} ${this.deckInfoOpen ? 'is-info' : ''} ${canUpgrade ? 'can-up' : ''} ${this.deckPicking && !swapIn ? 'is-pick' : 'is-view'}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${activeMaster.el}_tall.png');--wide:url('${ASSET}scenes/${activeMaster.el}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="내 덱">
          ${this.appBar('덱', { extra: `<button class="hp-link ab-extra" data-act="upgradeDeckGrades" ${canUpgrade ? '' : 'disabled'} title="덱 카드를 가진 것 중 가장 좋은 등급으로 바꿔요" aria-label="${canUpgrade ? '덱 카드를 가진 좋은 등급으로 올리기' : '더 좋은 등급이 없어요'}">↑ 등급</button>` })}

          <button class="dk-hero" data-act="toggleDeckInfo" tabindex="-1" aria-hidden="true">
            <i class="hp-light"></i>
            ${renderCharacterSpriteHtml(activeMaster.motif)}
          </button>

          <div class="dk-title">
            <button class="dk-chip" data-act="toggleDeckInfo" aria-expanded="${this.deckInfoOpen}" aria-label="${activeMaster.name}, 주인공 바꾸기">${renderFaceHtml(activeMaster.motif, activeMaster.el)}<span><b>${activeMaster.name.split(' ').pop()}<i class="dk-caret" aria-hidden="true">${this.deckInfoOpen ? '▴' : '▾'}</i></b><em>Lv.${masterLv}</em>${isCatchUpHero(this.save, deck.masterId) ? '<em class="hp-catchup">2.5배</em>' : ''}</span></button>
            <div class="dk-decks" role="group" aria-label="덱 고르기">
              <button class="on dk-list-btn" data-act="openDeckList" aria-haspopup="dialog" aria-expanded="${this.deckListOpen}" aria-label="덱 목록 열기, ${this.save.decks.length}개 중 ${this.save.activeDeckIdx + 1}번째 덱"><span class="dk-nth">덱 <b>${this.save.activeDeckIdx + 1}</b>/${this.save.decks.length}</span><span class="dk-now"><b>${escapeAttr(deck.name)}</b><small class="${check.ok ? '' : 'is-bad'}">${deck.cards.length} / ${MAX_DECK_SIZE}장${short > 0 ? ` · ${short}장 더` : ''}</small></span> <i aria-hidden="true">▾</i></button>
            </div>
            <h2><button class="dk-name" data-act="toggleRenameDeck" aria-label="${escapeAttr(deck.name)}, 덱 이름 바꾸기${this.save.decks.length > 1 ? '·삭제' : ''}">${escapeAttr(deck.name)}</button> <button class="hp-link dk-rename" data-act="toggleRenameDeck" tabindex="-1" aria-hidden="true"><img class="px-ui-ic" src="./assets/ui/icons/pencil.png" width="14" height="14" alt="" draggable="false" />${this.save.decks.length > 1 ? ' 이름 · 삭제' : ' 이름 변경'}</button></h2>
            <div class="dk-stat">
              <p class="dk-count ${check.ok ? '' : 'is-bad'}"><b>${deck.cards.length}</b> / ${MAX_DECK_SIZE}장<small>${short > 0 ? `<em>${short}장 더 넣어 주세요</em>` : ''}</small></p>
              <p class="dk-rule">같은 카드 ${MAX_COPIES}장까지 · Lv.1 생물 ${MIN_LV1_CREATURES}장 이상 (지금 <b class="${lv1Creatures < MIN_LV1_CREATURES ? 'is-bad' : ''}">${lv1Creatures}</b>장)</p>
              ${miniCurve}
            </div>
          </div>

          ${
            this.deckRenaming
              ? `<div class="dk-rename-bar">
                  <input id="deck-rename-input" type="text" maxlength="18" value="${escapeAttr(deck.name)}" placeholder="새 덱 이름 입력" aria-label="덱 이름 입력" />
                  <button data-act="saveDeckRename">저장</button>
                  <button class="dk-bar-cancel" data-act="cancelDeckRename">취소</button>
                  ${this.save.decks.length > 1 ? `<button class="dk-del ${this.deckDeleteAsk ? 'is-ask' : ''}" data-act="deleteDeck">${this.deckDeleteAsk ? '한 번 더 눌러 삭제' : '덱 삭제'}</button>` : ''}
                </div>`
              : ''
          }

          <div class="dk-status ${swapIn ? 'is-swap is-note' : warnNow ? 'is-bad is-warn' : this.toastMsg ? 'is-note' : check.ok ? '' : short <= 0 ? 'is-bad is-note' : 'is-bad'} ${!swapIn && !warnNow && (this.toastMsg || (firstVisit && check.ok)) ? 'is-note' : ''} ${firstVisit && check.ok && !this.toastMsg && !swapIn ? 'is-first' : ''}">${status}</div>

          ${
            !this.deckPicking && !swapIn
              ? `<div class="dk-makeup">
                  <div class="dk-pills" aria-label="덱 구성"><span class="dk-pills-k">덱 구성</span>
                    ${(Object.keys(TYPE_NAMES) as (keyof typeof TYPE_NAMES)[]).filter(t => typeCounts[t]).map(t => `<span>${TYPE_NAMES[t]} <b>${typeCounts[t]}</b></span>`).join('') || '<span>빈 덱</span>'}
                    ${levels.map((n, k) => (n ? `<span>Lv.${k + 1} 생물 <b>${n}</b></span>` : '')).join('')}
                  </div>
                  ${Object.keys(tribeCounts).length ? `<div class="dk-pills is-tribe" aria-label="종족">${Object.entries(tribeCounts).sort((x, y) => y[1] - x[1]).map(([t, n]) => `<span>${TRIBES[t as Tribe].name} <b>${n}</b></span>`).join('')}</div>` : ''}
                </div>`
              : ''
          }

          <div class="dk-tray ${deckEntries.length > 16 ? 'is-dense' : ''} ${deckEntries.length + (short > 0 ? 1 : 0) > 20 ? 'is-many' : deckEntries.length + (short > 0 ? 1 : 0) <= 12 ? 'is-few' : ''}">
            ${short > 0 ? Array.from({ length: short }, (_, i) => `<button class="dk-empty ${i ? '' : 'is-first'}" data-act="showDeckAddable" ${i ? 'tabindex="-1" aria-hidden="true"' : `aria-label="빈 자리 ${short}칸, 넣을 수 있는 카드 보기"`}>+<span>빈 자리 ${short}칸 · 넣을 카드 보기</span>${i ? '' : `<b class="dk-empty-n">${short}장 비었어요</b>`}</button>`).join('') : ''}
            ${deckEntries
              .map(
                e => `
              <button class="g${e.grade} ${swapIn ? (e.ids.some(canSwapOut) ? 'swap-cand' : 'no-swap') : ''} ${e.ids.some(x => this.deckLastAdded === x || this.deckFilled.includes(x)) ? 'is-new' : ''} ${e.ids.some(x => badIds.has(x)) ? 'is-bad' : ''}" data-deck-tray-tap="${e.outId}" data-hold-card="${e.id}" title="${e.card.name}" aria-label="${e.card.name} (${e.grades}) ${e.count}장, ${e.ids.some(x => badIds.has(x)) ? '규칙에 맞지 않는 카드, ' : ''}${swapIn ? (e.ids.some(canSwapOut) ? `누르면 ${GRADE_NAMES[gradeOf(e.outId)]} 한 장을 ${josa(getCard(swapIn).name, '과', '와')} 바꾸기` : '바꿀 수 없음') : e.ids.length > 1 ? `누르면 ${GRADE_NAMES[gradeOf(e.outId)]} 한 장 빼기` : '누르면 한 장 빼기'}">
                ${
                  upright
                    ? `<span class="dk-face">${renderCardMiniHtml(e.id)}</span>`
                    : `<span class="dk-art">${renderDeckCardHtml(e.card, e.count)}${tileStats(e.card)}</span><span class="dk-strip"><em>${e.card.name}</em>${tileStats(e.card)}</span>`
                }${e.count > 1 ? `<b class="dk-x">×${e.count}</b>` : ''}
              </button>`
              )
              .join('')}
            ${this.deckPicking && !swapIn && deckEntries.length ? `<button class="dk-all" data-act="toggleDeckPick" aria-label="덱 전체 보기, ${deckEntries.length}종 ${deck.cards.length}장"><b>전체 보기</b><small>${deckEntries.length}종 ${deck.cards.length}장</small></button>` : ''}
          </div>
        </section>

        <section class="dk-box" aria-label="보관함">
          ${firstVisit && check.ok && !this.toastMsg && !swapIn ? '<p class="dk-firsthint" aria-hidden="true">카드를 누르면 넣고, 덱 카드를 누르면 빼요 · 길게 누르면 자세히</p>' : ''}
          ${this.renderDeckFilter()}
          <div class="dk-grid">
            ${boxCells.slice(0, this.gridCap).join('') || '<p class="dk-none">조건에 맞는 카드가 없어요<button class="hp-link" data-act="resetDeckFilters">필터 모두 풀기</button></p>'}
          </div>
        </section>

        <div class="dk-foot hm-go">
          ${
            swapIn
              ? `<button class="hm-duel dk-swap-cancel" data-act="cancelQuickSwap">바꾸기 취소</button>`
              : this.deckPicking
              ? '' // 덱만 보기 lives at the end of the deck strip now (전체 보기), always in sight
              : `<button class="hm-duel dk-pick-open" data-act="toggleDeckPick" aria-label="가진 카드 보기, 카드 넣기">카드 넣기</button>`
          }
          ${
            check.ok
              ? `<button class="hp-go ${justDone ? 'is-done' : ''}"${footWait} ${this.deckReturn && this.deckReturn.screen !== 'shop' ? 'data-act="deckDeployBack"' : 'data-nav="stages" data-continue-road="1" aria-label="이 덱으로 출전, 다음 관문 안내 열기"'}><span>${pxIcon('sword', 18)}${this.deckReturn?.screen === 'skirmish' ? '자유 대전으로' : this.deckReturn?.screen === 'shop' ? '이 덱으로 출전' : this.deckReturn?.screen === 'home' ? (this.deckReturn.open === 'tower' ? '탑으로 출전' : '촛불로 출전') : this.deckReturn?.stageId ? '이 덱으로 관문에' : this.deckReturn?.regionId ? '이 덱으로 지역에' : this.deckReturn ? '이 덱으로 지도에' : this.deckPicking ? '이 덱으로 출전' : '출전'}</span></button>
          <button class="hm-duel ${autoAsking ? 'is-ask' : ''}"${footWait} data-act="autoDeck">${autoAsking ? '한 번 더 눌러 확정' : '추천 덱'}</button>`
              : `<button class="hp-go is-locked" data-act="deckLockedWhy" aria-disabled="true"${swapIn ? ' disabled' : ''} aria-label="이 덱으로 출전, 잠김: ${short > 0 ? `${short}장 부족` : escapeAttr(check.reason ?? '')}"><span>${pxIcon('lock', 12)} 이 덱으로 출전</span>${short > 0 ? `<small>${deck.cards.length} / ${MIN_DECK_SIZE}장</small>` : lv1Creatures < MIN_LV1_CREATURES ? '' : `<small>${lockedWhyShort}</small>`}</button>
          <button class="hm-duel is-gold"${footWait} data-act="autoDeck">${
            // Two lines at most in the narrow third column: the verb, then what and how many
            short > 0 ? `채우기<small>${ELEMENTS[this.fillElement()].name} ${short}장</small>` : lv1Creatures < MIN_LV1_CREATURES ? `채우기<small>Lv.1 생물 ${MIN_LV1_CREATURES - lv1Creatures}장</small>` : '추천 덱'
          }</button>`
          }
        </div>
        ${this.deckInfoOpen ? this.renderHeroPage() : ''}
      </div>
    `;
  }

  /** Summon Sanctum: Gem Summon only (Standard / Element / Boss Pickup) + Free 10-Pull & Rewarded Ad Free Pull */
  /** The summon kind last used comes back on entering (saved), else 상시 with the leading hero's element ready */
  private restoreGemBanner() {
    if (this.gemBannerRestored) return;
    this.gemBannerRestored = true;
    const last = this.save.lastGemBanner;
    const heroEl = MASTERS[getActiveDeck(this.save).masterId]?.el;
    if (heroEl && heroEl !== 'neutral' && heroEl in ELEMENT_COVER) this.gemBannerEl = heroEl as Exclude<ElementType, 'neutral'>;
    // The one free 10-pull is best spent on 상시, so the room opens there while it is left
    if (!last || this.save.freeTenPullAvailable) return;
    if (last.kind === 'standard' || last.kind === 'element') this.gemBannerKind = last.kind;
    if (last.el && last.el in ELEMENT_COVER) this.gemBannerEl = last.el as Exclude<ElementType, 'neutral'>;
  }

  /** Where 보석 얻기 leads: the store while its free gems are left, else the gates (star chests, the daily candle) */
  private gemDoorAttr(): string {
    return getRemainingDailyAdCount(this.save, 'gems') > 0 ? 'data-nav="store" data-store-to="buy"' : 'data-nav="stages"';
  }

  /** The device clock went back past the day the gifts were counted on */
  private clockWentBack(): boolean {
    return dailyAdsClockBack(this.save);
  }

  private renderShop(): string {
    this.restoreGemBanner();
    const gems = this.save.gems ?? 0;
    const freeTen = Boolean(this.save.freeTenPullAvailable);
    const pullAdLeft = getRemainingDailyAdCount(this.save, 'freePull');
    const tab = this.gemBannerKind;
    // Short of even one pull but an ad pull is left: that is the thing to do now
    const adFirst = !freeTen && gems < GEM_COST_SINGLE && pullAdLeft > 0;
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '');

    const tiles = (
      [
        ['standard', '상시', 'star'],
        ['element', '속성', 'elem'],
      ] as const
    )
      .map(
        ([id, label, art]) =>
          `<button class="${tab === id ? 'on' : ''}" data-shop-pick="${id}" aria-pressed="${tab === id}"><span><img src="./assets/ui/menu_${art}.png" alt="" draggable="false" /></span>${label}</button>`
      )
      .join('');
    const goldOpen = isGoldSummonOpen(this.save);
    const goldTile = `<button class="sm-gold-tile ${this.goldTab ? 'on' : ''}" data-shop-pick="gold" aria-pressed="${this.goldTab}" ${goldOpen ? '' : 'aria-disabled="true"'}><span>${pxIcon('gold', 30)}${goldOpen ? '' : pxIcon('lock', 10, 'hm-lock')}</span>골드</button>`;
    const menu = `<div class="sm-tiles" role="group" aria-label="소환 종류">${this.goldTab ? tiles.replace(/ class="on"/g, ' class=""').replace(/aria-pressed="true"/g, 'aria-pressed="false"') : tiles}${goldTile}</div>`;
    if (this.goldTab) return this.renderGoldSummon(menu, note);

    const pips = (ids: string[], on: string, attr: string, icon: (id: string) => string, names: (id: string) => string) =>
      `<div class="sm-pips" role="group" aria-label="속성 고르기">${ids.map(id => `<button class="${id === on ? 'on' : ''}" ${attr}="${id}" aria-pressed="${id === on}" aria-label="${names(id)}" title="${names(id)}">${icon(id)}</button>`).join('')}</div>`;

    const coverId = tab === 'element' ? ELEMENT_COVER[this.gemBannerEl] : 'l_seraph';
    const cover = getCard(coverId);
    const el: ElementType = cover.el;
    const scene = tab === 'standard' ? 'summon' : cover.el;
    const left = UR_PITY_LIMIT - (this.save.pityUrCount ?? 0);
    const elName = ELEMENTS[this.gemBannerEl].name;
    const title = tab === 'standard' ? '상시 소환' : `${elName} 소환`;
    const desc = tab === 'standard' ? '모든 카드가 나오는 기본 소환이에요' : `${elName} 속성 카드만 나와요`;
    const card = (id: string, g: Grade) => renderCardFace(getCard(withGrade(id, g)));
    const front = `<button class="is-front" data-inspect-card="${withGrade(coverId, 5)}" aria-label="${cover.name} 자세히, 전설 홀로 모습">${card(coverId, 5)}<span class="sm-sample">전설 홀로 모습</span></button>`;
    const els = Object.keys(ELEMENT_COVER) as Exclude<ElementType, 'neutral'>[];
    // Beside the cover only cards this summon can give: for an element, two more of that element (the pips switch elements)
    const sides = tab === 'element' ? elementBannerSideCards(this.gemBannerEl, coverId) : ['f_dragon', 'd_demon'];
    const fan = `<div class="sm-fan"${tab === 'element' ? ' data-fan="1"' : ''}><span class="is-prev">${card(sides[0], 4)}</span><span class="is-next">${card(sides[1], 4)}</span>${front}</div>`;
    // 상시 has no element row: picking an element is what the 속성 tab is for
    const dots = tab === 'element' ? pips(els, this.gemBannerEl, 'data-gem-el', e => pxElementIcon(e as ElementType, 20), e => ELEMENTS[e as ElementType].name) : '';
    // Short of gems: one button to where gems come from. The store while its free gems are left, else the stages
    const storeGems = getRemainingDailyAdCount(this.save, 'gems') > 0;
    const gemDoor = (need: number, small: boolean) => {
      const what = need === GEM_COST_TEN ? '10회' : '1회';
      const attr = storeGems ? 'data-nav="store" data-store-to="buy"' : 'data-nav="stages"';
      const where = storeGems ? '상점에서 무료 보석 받기' : '별 상자 · 오늘의 촛불에서 모아요';
      // The big button keeps saying 10회 소환, so the summon buttons never swap places
      // While one summon is affordable, that button is the gold one and this door steps back to the plain style
      const plain = small || gems >= GEM_COST_SINGLE;
      const label = small ? '보석 얻기' : plain ? '10회 소환' : `10회 소환 · ${need - gems}개 부족`;
      const sub = small ? `${what} ${need} · ${need - gems}개 부족` : plain ? `${need - gems}개 부족 · 보석 얻기` : where;
      return `<button class="${plain ? 'hm-duel' : 'hp-go'} ${small ? '' : 'is-tall is-short'}" ${attr} aria-label="${what} 소환은 보석 ${need}개, ${need - gems}개 더 필요, ${where}">${label} ›<small>${sub}</small></button>`;
    };
    const body = `
      <div class="hp-figure">
        <i class="hp-light"></i>
        ${fan}
      </div>
      <div class="hp-copy">
        <h2 class="cr-name">${title}</h2>
        <p class="cr-desc" aria-live="polite">${note || desc}</p>
        <div class="sm-pity">
          <p>${left <= 1 ? '<b>다음 소환</b>에서 <span aria-label="별 4개">★★★★</span> 확정' : `<span aria-label="별 4개">★★★★</span> <b>${left}번</b> 안에 확정`} <span class="sm-common">· 모든 소환 공통</span></p>
          <button class="hp-link" data-act="openOddsModal">확률 보기</button>
          <i style="--v:${((UR_PITY_LIMIT - left) / UR_PITY_LIMIT) * 100}%"></i>
        </div>
      </div>
      <div class="hp-dock">
        ${menu}
        ${dots}
        ${
          freeTen
            ? tab === 'standard'
              ? '<p class="sm-ad-note">무료 10회는 아직 없는 카드가 먼저 나와요</p>'
              : ''
            : adFirst
            ? '<p class="sm-ad-note">보석이 모자라도 광고로 상시 소환 1회를 받을 수 있어요</p>'
            : `<button class="hp-link sm-ad-odds" data-act="openOddsAd">광고 무료 소환 확률 (상시 소환)</button><button class="sm-ad-pull" data-claim-ad="freePull" ${pullAdLeft > 0 ? '' : 'disabled'}>${pullAdLeft > 0 ? `<img class="px-ui-ic" src="./assets/ui/icons/ad_play.png" width="16" height="16" alt="" draggable="false" /> 광고 보고 무료 1회${tab === 'standard' ? '' : ' · <em>상시 소환</em>'}<b>${pullAdLeft} / ${DAILY_AD_LIMITS.freePull.maxPerDay}</b>` : this.clockWentBack() ? '기기 날짜가 마지막 기록보다 이전이에요 · 날짜를 맞추면 열려요' : '광고 무료 소환은 내일 다시 열려요'}</button>`
        }
        <div class="hm-go">
          ${
            adFirst
              ? `<button class="hp-go is-tall" data-claim-ad="freePull">${tab === 'standard' ? '광고 보고 무료 1회' : '광고 보고 상시 1회'}<small>상시 소환 · 오늘 ${pullAdLeft} / ${DAILY_AD_LIMITS.freePull.maxPerDay}</small></button>
          ${gemDoor(GEM_COST_SINGLE, true)}`
              : `${
                  freeTen
                    ? `<button class="hp-go is-tall is-free" data-act="gemSummon10">10회 소환 <span>무료</span><small>★★★ 이상 1장 확정</small></button>`
                    : gems >= GEM_COST_TEN
                      ? this.tenAsk === `${this.gemBannerKind}:${this.gemBannerEl}`
                        ? `<button class="hp-go is-tall is-ask" data-act="gemSummon10">정말 소환할까요?<small>보석 ${GEM_COST_TEN}개 · 한 번 더 누르기</small></button>`
                        : `<button class="hp-go is-tall" data-act="gemSummon10">10회 소환 <span>${pxIcon('gem', 15)} ${GEM_COST_TEN}</span><small>★★★ 이상 1장 확정</small></button>`
                      : gemDoor(GEM_COST_TEN, false)
                }
          ${
            gems >= GEM_COST_SINGLE
              ? `<button class="${gems < GEM_COST_TEN && !freeTen ? 'hp-go is-tall' : 'hm-duel'}" data-act="gemSummon1">1회 소환<small>${pxIcon('gem', 12)} ${GEM_COST_SINGLE} · ${Math.floor(gems / GEM_COST_SINGLE)}번 가능</small></button>`
              : gems < GEM_COST_TEN && !freeTen
                ? `<button class="hm-duel" data-act="openOddsModal">확률 보기<small>천장 ${left}번 남음</small></button>`
                : gemDoor(GEM_COST_SINGLE, true)
          }`
          }
        </div>
      </div>`;

    return `
      <div class="screen sm-screen el-${el} is-${tab}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${scene}_tall.png');--wide:url('${ASSET}scenes/${scene}_wide.png')" aria-hidden="true"></div>
        ${this.appBar('소환')}
        ${body}
      </div>
      ${this.renderPackOpeningModal()}
    `;
  }

  /** The free duel's card odds, the same table the roll uses (gates 1, 6 or 11 of the rival's land by difficulty) */
  private duelCardOdds(el: ElementType): string {
    const like = duelCardGate(el, this.skirmishDiff);
    if (!like) return '';
    const odds = getStageBandOdds(like, false, getGateTier(this.save, like.id, false))
      .map((p, i) => (p > 0 ? `${GRADE_NAMES[GRADES[i]]} ${p}%` : ''))
      .filter(Boolean)
      .join(' · ');
    return ` (후보 3장마다 ${odds} · 관문 보상과 천장 횟수를 함께 세요)`;
  }

  /** The gold summon tab: ★/★★ cards for gold only, a daily limit, its own odds sheet (balance stage 5) */
  private renderGoldSummon(menu: string, note: string): string {
    const left = goldSummonsLeft(this.save);
    const gold = this.save.gold;
    const can = (n: number) => left >= n && gold >= GOLD_SUMMON_PRICE * n;
    const card = (id: string) => renderCardFace(getCard(id));
    // The day's count is said once, on the big button; the small one speaks only when it cannot be pressed
    const btn = (n: number, big: boolean) => {
      const why = left < n ? (left ? `오늘 ${left}번 남음` : '오늘은 다 했어요 · 내일 다시') : gold < GOLD_SUMMON_PRICE * n ? `골드 ${GOLD_SUMMON_PRICE * n - gold} 부족` : big ? `오늘 ${left} / ${GOLD_SUMMON_DAILY_MAX}번 남음` : '';
      return `<button class="${big ? 'hp-go is-tall' : 'hm-duel'}" data-act="goldSummon${n}" ${can(n) ? '' : 'disabled'}>${n}회 소환 <span>${pxIcon('gold', big ? 15 : 12)} ${(GOLD_SUMMON_PRICE * n).toLocaleString()}</span>${why ? `<small>${why}</small>` : ''}</button>`;
    };
    return `
      <div class="screen sm-screen el-neutral is-gold">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/summon_tall.png');--wide:url('${ASSET}scenes/summon_wide.png')" aria-hidden="true"></div>
        ${this.appBar('소환')}
        <div class="hp-figure">
          <i class="hp-light"></i>
          <div class="sm-fan"><span class="is-prev">${card('g_wolf')}</span><span class="is-next">${card('w_slime')}</span><span class="is-front">${card('n_merc~2')}</span></div>
        </div>
        <div class="hp-copy">
          <h2 class="cr-name">골드 소환</h2>
          <p class="cr-desc" aria-live="polite">${note || (isGoldSummonOpen(this.save) ? '골드로 ★·★★ 카드를 불러요. 높은 별 카드는 모험에서 만나요' : '첫 지역 수호자를 이기면 열려요')}</p>
          <div class="sm-pity"><p>★ ${GOLD_STAR_ODDS.N * 100}% · ★★ ${GOLD_STAR_ODDS.R * 100}% <span class="sm-common">· 보석은 쓰지 않아요</span></p><button class="hp-link" data-act="openGoldOdds">확률 보기</button></div>
        </div>
        <div class="hp-dock">
          ${menu}
          <div class="hm-go">${isGoldSummonOpen(this.save) ? `${btn(5, true)}${btn(1, false)}` : '<button class="hp-go is-tall" data-nav="stages">모험 계속하기<small>첫 지역 수호자를 이기면 열려요</small></button>'}</div>
        </div>
      </div>
      ${this.goldOddsOpen ? this.renderGoldOdds() : ''}
      ${this.renderPackOpeningModal()}
    `;
  }

  /** The gold summon's odds: the same numbers the summon reads (displayed odds = real odds) */
  private renderGoldOdds(): string {
    const d = getGoldSummonOddsDisclosure();
    const pct = (p: number) => `${parseFloat(p.toFixed(4))}%`;
    return `
      <div class="modal-backdrop hero-pick odds-room" role="dialog" aria-modal="true" aria-label="골드 소환 확률">
        <div class="hp-top"><button class="hp-link od-x" data-act="closeGoldOdds" aria-label="확률 닫기">닫기</button></div>
        <div class="od-body">
          <h2 class="cr-name">골드 소환 확률</h2>
          <p class="od-lead">1회에 ${GOLD_SUMMON_PRICE}골드, 하루 ${GOLD_SUMMON_DAILY_MAX}번까지 할 수 있어요. ★★★·★★★★ 카드는 나오지 않아요.</p>
          <h3>별(★) 확률</h3>
          <table><thead><tr><th>별</th><th>확률</th><th>카드 종류</th><th>카드 한 종마다</th></tr></thead><tbody>${d.stars.map(s => `<tr><td>${rarityStarsLabel(s.rarity)}</td><td>${pct(s.pct)}</td><td>${s.kinds}종</td><td>${pct(s.each)}</td></tr>`).join('')}</tbody></table>
          <h3>등급 확률</h3>
          <table><thead><tr>${GRADES.map(g => `<th>${GRADE_NAMES[g]}</th>`).join('')}</tr></thead><tbody><tr>${d.grades.map(p => `<td>${pct(p)}</td>`).join('')}</tr></tbody></table>
          <p>별과 등급은 따로 정해져요. 같은 별 안의 카드는 모두 같은 확률이에요.</p>
        </div>
        <div class="hp-dock"><div class="hm-go"><button class="hp-go" data-act="closeGoldOdds">확인</button></div></div>
      </div>`;
  }

  private launchGoldSummon(count: number) {
    if (performance.now() - this.revealClosedAt < 1200) return;
    const res = executeGoldSummon(this.save, count);
    if (!res.ok || !res.cards) {
      this.toastMsg = res.reason ?? '소환에 실패했어요';
      this.render();
      return;
    }
    sfx.play('packShake');
    this.toastMsg = '';
    this.packReveal = {
      packId: `gold_${count}`,
      packName: '골드 소환',
      isRoyal: false,
      coverId: 'n_merc',
      cards: res.cards.slice().sort((a, b) => revealRank(a) - revealRank(b)),
      newCards: res.newCards ?? [],
      newlyDiscovered: res.newlyDiscovered ?? [],
      refundGold: 0,
      stage: 'sealed',
      slashing: false,
      spotIdx: 0,
    };
    this.render();
  }

  /** Cards the sell tab lists, in a fixed book order so selling never reshuffles the grid; locked cards go last */
  private storeSellList(): CardDef[] {
    const q = this.deckSearchQuery.trim().toLowerCase();
    const fits = (c: CardDef) =>
      (this.elFilter === 'all' || c.el === this.elFilter) &&
      (this.rarityFilter === 'all' || c.rarity === this.rarityFilter) &&
      (this.typeFilter === 'all' || c.type === this.typeFilter) &&
      (this.tribeFilter === 'all' || c.tribe === this.tribeFilter) &&
      (this.gradeFilter === 'all' || gradeOf(c.id) === this.gradeFilter) &&
      (!q || c.name.toLowerCase().includes(q));
    const all = COLLECTIBLE_CARDS.flatMap(b => GRADES.map(g => getCard(withGrade(b.id, g)))).filter(c => (this.save.collection[c.id] ?? 0) > 0 && fits(c));
    const open = all.filter(c => !isCardLocked(this.save, c.id) && getSpareCount(this.save, c.id) > 0);
    // Book order keeps the grid still while selling; the other orders are asked for
    if (this.storeSort === 'price') open.sort((a, b) => getCardSellPrice(b.id) - getCardSellPrice(a.id));
    else if (this.storeSort === 'spare') open.sort((a, b) => getSpareCount(this.save, b.id) - getSpareCount(this.save, a.id));
    return [...open, ...all.filter(c => isCardLocked(this.save, c.id))];
  }

  /** Card detail opened from the deck: put it in or take it out, right there */
  private deckModalDock(id: string): string | undefined {
    if (this.screen !== 'deck') return undefined;
    const deck = getActiveDeck(this.save);
    const inDeck = deck.cards.filter(x => x === id).length;
    const room = deckRoomFor(deck.cards, this.save.collection, id) > 0 && deck.cards.length < MAX_DECK_SIZE;
    // The button that can act leads; a card that cannot go in says why underneath
    if (room) {
      return `<div class="hm-go">
      <button class="hp-go" data-deck-add="${id}">덱에 넣기${inDeck ? ` <small>지금 ${inDeck}장</small>` : ''}</button>
      ${inDeck ? `<button class="hm-duel" data-deck-tray-tap="${id}">덱에서 빼기</button>` : ''}
    </div>`;
    }
    // Would it go in if some deck card left? The same test as a tap on its box cell
    const spare = (this.save.collection[id] ?? 0) > inDeck;
    const swap = spare && deck.cards.some(outId => canReplaceDeckCardWith(deck.cards, outId, id));
    const why = swap
      ? deck.cards.length >= MAX_DECK_SIZE
        ? '덱이 가득 찼어요 · 뺄 카드를 고르면 바꿔 넣어요'
        : `${this.deckBlockWhy?.(id) ?? '더 넣을 수 없어요'} · 덱 카드와 바꿀 수 있어요`
      : this.deckBlockWhy?.(id) ?? '더 넣을 수 없어요';
    return `<div class="hm-go">
      ${swap ? `<button class="hp-go" data-deck-add="${id}">덱 카드와 바꾸기</button>` : ''}
      ${inDeck ? `<button class="${swap ? 'hm-duel' : 'hp-go'}" data-deck-tray-tap="${id}">덱에서 빼기 <small>지금 ${inDeck}장</small></button>` : ''}
      <p class="cdm-why">${why}</p>
    </div>`;
  }

  /** Card page opened from the store's sell grid: sell one copy right there instead of leaving the store */
  private storeModalDock(id: string): string | undefined {
    if (this.screen !== 'store' || this.storeTab !== 'sell') return undefined;
    const price = `<span>${pxIcon('gold', 15)} ${getCardSellPrice(id).toLocaleString()}</span>`;
    const spare = getSpareCount(this.save, id);
    const asking = this.sellAsk === id;
    const sell = isCardLocked(this.save, id)
      ? `<button class="hp-go" disabled>${pxIcon('lock', 15)} 잠근 카드는 못 팔아요</button>`
      : spare > 0
        ? asking
          ? `<button class="hp-go is-ask is-tall" data-sell-card="${id}">정말 팔까요? ${price}<small>${(this.save.collection[id] ?? 0) <= 1 ? '마지막 한 장이에요' : '귀한 카드예요'}. 한 번 더 누르면 팔아요</small></button>`
          : `<button class="hp-go" data-sell-card="${id}">1장 팔기 ${price}</button>`
        : `<button class="hp-go" disabled>팔 수 있는 카드가 없어요</button>`;
    return `<div class="hm-go st-dock">${sell}</div>`;
  }

  /** Store: the day's free gifts (ads), the paid products (data/products.ts) and selling cards for gold */
  private renderStore(): string {
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '');
    const cost = (n: number) => `<span>${pxIcon('gold', 15)} ${n.toLocaleString()}</span>`;
    const gemsLeft = getRemainingDailyAdCount(this.save, 'gems');
    const pullLeft = getRemainingDailyAdCount(this.save, 'freePull');
    // The device clock went back: the gifts wait for the saved day, so say that instead of a countdown
    const clockBack = this.clockWentBack();
    let altar = '';
    let status = '';
    let cells = '';
    let empty = '';
    let foot = '';
    let ask = '';
    let noFilter = false;
    let open = 0;

    if (this.storeTab === 'buy') {
      const wares = [
        { id: 'gift', ad: 'gems', art: 'shop_gift', left: gemsLeft, reward: `보석 ${AD_REWARD_GEMS}개`, tag: `오늘 ${gemsLeft} / ${DAILY_AD_LIMITS.gems.maxPerDay}`, name: '오늘의 무료 보석', go: `광고 보고 받기, 보석 ${AD_REWARD_GEMS}개` },
        { id: 'pull', ad: 'freePull', art: 'pack_star', left: pullLeft, reward: '무료 카드 1장', tag: `오늘 ${pullLeft} / ${DAILY_AD_LIMITS.freePull.maxPerDay}`, name: '오늘의 무료 카드', go: '광고 보고 받기, 무료 카드 1장' },
      ];
      const art = (w: (typeof wares)[number]) =>
        `<span class="wr">${w.left > 0 ? '<i class="st-ad is-px" aria-hidden="true"><img src="./assets/ui/st_ad_badge.png" width="32" height="16" alt="" draggable="false" /></i>' : clockBack ? '<i class="st-done" aria-hidden="true">대기</i>' : `<i class="st-done" aria-hidden="true">받음</i>`}<img src="./assets/ui/${w.left > 0 ? w.art : `${w.art}_claimed`}.png" alt="" draggable="false" /></span>`;
      open = wares.filter(w => w.left > 0).length;
      // The merchant says how the gifts work, and says what just came in: one voice, no second status line
      const say = note
        ? `<span>${note}</span>`
        : open
          ? '<span>광고를 끝까지 보면</span> <span>선물을 바로 드려요</span>'
          : clockBack
            ? '<span>기기 날짜가 마지막 기록보다 이전이에요.</span> <span>날짜를 맞추면 선물이 다시 열려요</span>'
            : `<span>오늘 선물은 다 드렸어요.</span> <span>자정에 보석 ${AD_REWARD_GEMS}개와</span> <span>무료 카드 ${DAILY_AD_LIMITS.freePull.maxPerDay}장이 다시 열려요</span>`;
      altar = `<p class="cf-note st-host ${note ? 'is-said' : ''}" role="status"><b>떠돌이 상인</b><span class="st-say">${say}</span></p>`;
      // Each gift claims from its own button: one tap, no picking first; while an ad plays, every gift waits
      cells = wares
        .map(
          w =>
            `<div class="dk-cell is-have st-gift ${w.left > 0 ? '' : 'is-done'}" role="group" aria-label="${w.name}, ${w.left > 0 ? w.tag : clockBack ? '기기 날짜 확인 필요' : '오늘 받음'}">${art(w)}<small><b>${w.reward}</b><span>${w.left > 0 ? w.tag : clockBack ? '기기 날짜 확인 필요' : '오늘 받았어요'}</span>${w.ad === 'freePull' ? '<button class="hp-link st-odds" data-act="openOddsAd">확률 보기</button>' : '<span class="hp-link st-odds" style="visibility:hidden" aria-hidden="true">확률 보기</span>'}</small><button class="${w.left > 0 ? 'hp-go' : 'hm-duel'} st-claim" data-claim-ad="${w.ad}" ${w.left > 0 && !this.adBusy ? '' : 'disabled'} ${this.adBusy ? 'aria-busy="true"' : ''} aria-label="${w.left > 0 ? (this.adBusy ? '광고 불러오는 중' : w.go) : clockBack ? `${w.name}, 날짜를 맞추면 열려요` : `${w.name}, 자정에 다시 열려요`}">${w.left > 0 ? (this.adBusy ? '잠시만요' : '광고 보고 받기') : clockBack ? '날짜를 맞추면 열려요' : '자정에 다시'}</button></div>`
        )
        .join('');
      // Nothing left today and cards to sell: point there
      const sellable = previewBulkSellDuplicates(this.save).totalCards;
      const toSummon = `<button class="hm-duel st-to-summon" data-act="goGemShop"><span>${pxIcon('gem', 15)} 소환하러 가기</span><small>보석 ${(this.save.gems ?? 0).toLocaleString()}개로 새 카드를 불러요</small></button>`;
      // Come from summon: its way back is the top link, so the foot offers selling instead
      foot = `${this.backToSummon ? '' : toSummon}${(!open || this.backToSummon) && sellable ? `<button class="hm-duel" data-store-tab="sell">카드 팔기<small>겹친 카드 ${sellable}장</small></button>` : ''}`;
    } else if (this.storeTab === 'goods') {
      // The three paid products. No price and no button until billing is in (BILLING_READY), so nothing here can mislead
      altar = `<p class="cf-note st-host" role="status"><b>떠돌이 상인</b><span class="st-say">${BILLING_READY ? '<span>한 번 사면</span> <span>계속 쓸 수 있어요</span>' : '<span>아직 준비 중인 상품이에요.</span> <span>열리면 여기서 살 수 있어요</span>'}</span></p>`;
      const allOpen = PACK_HEROES.every(id => isHeroOpen(this.save, id));
      cells = PRODUCTS.map(p => {
        const art = p.art
          ? `<img src="./assets/ui/${p.art}.png" alt="" draggable="false" />`
          : `<span class="pd-heroes">${PACK_HEROES.map(id => renderFaceHtml(MASTERS[id].motif, MASTERS[id].el, undefined, true)).join('')}</span>`;
        const have = p.id === 'heroPack' && allOpen;
        return `<article class="pd-row"><span class="pd-art" aria-hidden="true">${art}</span><div><h3>${p.name}</h3><p>${p.gives}</p><p class="pd-note">${p.note}</p></div><span class="pd-soon">${have ? '모두 합류했어요' : '준비 중'}</span></article>`;
      }).join('');
      foot = '<button class="hm-duel" data-store-tab="buy">무료 선물 보기</button>';
    } else {
      const list = this.storeSellList();
      // Nothing is picked on entering: the first tap is the player's choice, and the main button tidies duplicates
      const pick = list.find(c => c.id === this.sellPick);
      const bulk = previewBulkSellDuplicates(this.save);
      // The same merchant buys: who you are selling to, on every screen size
      const buyer = `<p class="st-buyer"><img src="./assets/sprites/merchant_bust.png" width="32" height="32" alt="" draggable="false" /><span><b>떠돌이 상인</b>덱에 넣지 않은 카드를 골드로 사 드려요</span></p>`;
      if (pick) {
        const locked = isCardLocked(this.save, pick.id);
        const spare = getSpareCount(this.save, pick.id);
        const owned = this.save.collection[pick.id] ?? 0;
        const asking = this.sellAsk === pick.id;
        altar = `${buyer}<button class="${locked ? 'st-locked' : ''}" data-inspect-card="${pick.id}" aria-label="${pick.name}${locked ? ', 잠금' : ''} 자세히">${renderCardFace(pick)}${locked ? LOCK_CARD : ''}</button>
          <p class="cf-note st-pick"><b class="st-name">${pick.name}</b><span class="g${gradeOf(pick.id)}">${rarityStarsLabel(pick.rarity)} · ${GRADE_NAMES[gradeOf(pick.id)]}</span>${locked ? `${pxIcon('lock', 12)} 잠근 카드는 팔지 않아요` : `<span class="st-nw">팔 수 있는 <b class="st-n">${spare}장</b> · 가진 ${owned}장</span>${owned <= 1 ? ' <span class="st-nw st-last">마지막 한 장</span>' : ''}`}<br /> <span class="st-nw">한 장에 ${pxIcon('gold', 12)} ${getCardSellPrice(pick.id)}골드</span> <button class="hp-link st-lock-btn" data-toggle-lock="${pick.id}">${locked ? '잠금 풀기' : '잠그기'}</button></p>`;
        foot = locked
          ? `<button class="hp-go" data-toggle-lock="${pick.id}">${pxIcon('lock', 15)} 잠금 풀기</button>`
          : `<button class="hp-go ${asking ? 'is-ask' : ''}" data-sell-card="${pick.id}" ${spare > 0 ? '' : 'disabled'}>${asking ? '정말 팔까요?' : '1장 팔기'} ${cost(getCardSellPrice(pick.id))}</button>`;
      } else if (list.length) {
        altar = `${buyer}<p class="cf-note st-hint"><b>팔 카드를 고르세요</b>${bulk.totalCards ? `겹친 카드 ${bulk.totalCards}장은 한 번에 팔 수 있어요` : '카드를 누르면 값과 팔 수 있는 장수가 보여요'}</p>`;
      } else {
        altar = buyer;
      }
      if (list.length || bulk.totalCards) {
        foot += `<button class="${pick ? 'hm-duel' : 'hp-go'}" data-act="execBulkSell" ${bulk.totalCards > 0 ? '' : 'disabled'}>한 번에 팔기<small>${bulk.totalCards ? `${bulk.totalCards}장 · ${bulk.totalGold.toLocaleString()}골드` : `이름마다 ${MAX_COPIES}장 넘는 카드만 팔아요`}</small></button>`;
      } else {
        // Nothing to sell yet: one place to get cards, no repeated "nothing" lines
        foot = `<button class="hp-go" data-act="goGemShop">소환하러 가기</button><button class="hm-duel" data-nav="stages">관문으로</button>`;
      }
      status = note || '덱에 넣은 카드와 잠근 카드는 팔지 않아요';
      cells = list
        .slice(0, this.gridCap)
        .map(c => {
          const locked = isCardLocked(this.save, c.id);
          const n = getSpareCount(this.save, c.id);
          return `<button class="dk-cell is-have ${c.id === pick?.id ? 'is-picked' : ''} ${locked ? 'is-out is-locked' : ''}" data-sell-pick="${c.id}" data-hold-card="${c.id}" aria-pressed="${c.id === pick?.id}" aria-label="${c.name}${locked ? ', 잠금' : `, 팔 수 있는 카드 ${n}장, 한 장에 ${getCardSellPrice(c.id)}골드`}">${renderCardFace(c)}${locked ? LOCK_CARD : ''}<small>${locked ? `${pxIcon('lock', 11)} 잠금` : `<span>${pxIcon('gold', 11)}${getCardSellPrice(c.id)}골드</span><span>${n}장</span>`}</small></button>`;
        })
        .join('');
      const filtered = this.elFilter !== 'all' || this.rarityFilter !== 'all' || this.typeFilter !== 'all' || this.tribeFilter !== 'all' || this.gradeFilter !== 'all' || Boolean(this.deckSearchQuery.trim());
      empty = filtered
        ? '이 조건에 맞는 팔 카드가 없어요<button class="hp-link" data-act="resetDeckFilters">필터 모두 풀기</button>'
        : '아직 팔 카드가 없어요<small>소환이나 관문 보상으로 카드를 더 모으면 덱에 넣지 않은 카드를 팔 수 있어요</small>';
      noFilter = !filtered && !list.length;
      if (this.bulkAsk && bulk.totalCards > 0) {
        const rows = bulk.items
          .map(x => {
            const c = getCard(x.cardId);
            return `<li><span>${c.name}<em class="g${gradeOf(x.cardId)}">${GRADE_NAMES[gradeOf(x.cardId)]}</em></span><b>${x.sellCount}장</b><i>${pxIcon('gold', 12)} ${x.totalGold.toLocaleString()}</i></li>`;
          })
          .join('');
        ask = `
          <div class="modal-backdrop st-ask-backdrop" role="dialog" aria-modal="true" aria-label="한 번에 팔기">
            <div class="st-ask">
              <h3>같은 이름은 3장씩만 남기고 팔까요?</h3>
              <p><span>등급을 합쳐 이름마다 3장을, 높은 등급부터 남겨요.</span> <span>넘는 ${bulk.totalCards}장을 팔아요.</span> <span>덱에 넣은 카드, 잠근 카드,</span> <span>★★★★ 카드와 전설 등급은 늘 남겨요</span></p>
              <p class="st-ask-craft">같은 카드 5장은 조합에서 합쳐 등급을 올릴 수도 있어요. 팔기 전에 조합을 먼저 해 보세요${getFeatureUnlockStatus(this.save, 'craft').unlocked ? ' <button class="hp-link st-ask-go" data-act="goCraftFromBulk">조합하러 가기 ›</button>' : ''}</p>
              <ul class="st-ask-list">${rows}</ul>
              <p class="st-ask-sum">받는 골드 <b>${pxIcon('gold', 15)} ${bulk.totalGold.toLocaleString()}</b></p>
              <div class="rating-actions">
                <button class="hm-duel" data-act="cancelBulkSell" data-autofocus>취소</button>
                <button class="hp-go" data-act="execBulkSell">${bulk.totalCards}장 팔기</button>
              </div>
            </div>
          </div>`;
      }
    }

    // Gems or gold that just came in pop on the purse
    const gems = this.save.gems ?? 0;
    const gemUp = this.stPurse && gems > this.stPurse.gems ? gems - this.stPurse.gems : 0;
    const goldUp = this.stPurse && this.save.gold > this.stPurse.gold ? this.save.gold - this.stPurse.gold : 0;
    this.stPurse = { gems, gold: this.save.gold };
    const giftDot = gemsLeft + pullLeft > 0 && this.storeTab !== 'buy' ? '<i class="hm-dot" aria-hidden="true"></i>' : '';
    const tab = (id: 'buy' | 'goods' | 'sell', label: string, dot = '') =>
      `<button role="tab" id="st-tab-${id}" aria-selected="${this.storeTab === id}" aria-controls="st-panel" tabindex="${this.storeTab === id ? 0 : -1}" class="${this.storeTab === id ? 'on' : ''}" data-store-tab="${id}">${label}${dot}</button>`;
    // 되돌리기 stays for the last sale while in the store, outside the announced line
    const undo =
      this.storeTab === 'sell' && this.sellUndo && this.save.gold >= this.sellUndo.gold
        ? `<button class="st-undo" data-act="undoSell" aria-label="방금 판 ${this.sellUndo.items.reduce((n, x) => n + x.n, 0)}장 되돌리기">되돌리기</button>`
        : '';
    const pill = clockBack ? '기기 날짜를 확인해 주세요' : storeResetLeft();
    return `
      <div class="screen deck-screen cf-screen st-screen is-${this.storeTab === 'goods' ? 'buy is-goods' : this.storeTab} el-neutral">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/store_tall.png');--wide:url('${ASSET}scenes/store_wide.png')" aria-hidden="true"></div>
        <section class="dk-mine" aria-label="상점">
          ${this.appBar('상점', { gemUp, goldUp })}
          <div class="dk-decks" role="tablist" aria-label="상점 메뉴">${tab('buy', '무료 선물', giftDot)}${BILLING_READY ? tab('goods', '상품') : ''}${tab('sell', '카드 팔기')}</div>
          <div class="cf-altar is-sell"><img class="cf-seller" src="./assets/sprites/merchant.png" alt="떠돌이 상인" draggable="false" />${altar}</div>
          ${this.storeTab === 'sell' ? `<div class="st-status-row ${note || undo ? '' : 'is-idle'}"><p class="dk-status ${note ? 'is-said' : ''}" role="status">${status}</p>${undo}</div>` : ''}
        </section>
        <section class="dk-box" id="st-panel" role="tabpanel" aria-labelledby="st-tab-${this.storeTab}">
          ${this.storeTab === 'sell' && !noFilter ? this.renderDeckFilter(false) : ''}
          ${this.storeTab === 'buy' && (open < 2 || clockBack) ? `<p class="st-reset"><img class="px-ui-ic st-clock-ic" src="./assets/icons/clock.png" width="16" height="16" alt="" draggable="false" /><span data-st-reset>${pill}</span></p>` : ''}
          <div class="dk-grid ${this.storeTab === 'goods' ? 'pd-list' : ''}">${cells || `<p class="dk-none">${empty}</p>`}</div>
        </section>
        <div class="dk-foot hm-go">${foot}</div>
      </div>
      ${ask}
    `;
  }

  /** Today's Candle: one fight a day with a set hero and rule; winning days in a row keeps the streak */
  private renderDaily(): string {
    const today = todayDateKey();
    const dc = dailyCandleFor(this.save, today);
    const hero = MASTERS[dc.hero];
    const name = hero.name.split(' ').pop() ?? '';
    // A clock turned back before the last win reads as already lit: nothing to win until the date catches up
    const won = candleLitToday(this.save, today);
    const clockBack = (this.save.dailyCandle?.lastWonDay ?? '') > today;
    const streak = liveStreak(this.save, today);
    const canRelight = canRelightDailyCandle(this.save, today);
    const prevBrokenStreak = this.save.dailyCandle?.streak ?? 0;
    // The week of the streak the next (or today's) win belongs to: each candle is a real day of the streak
    const target = won ? streak : streak + 1;
    const base = Math.floor((Math.max(1, target) - 1) / 7) * 7;
    const pips = Array.from({ length: 7 }, (_, i) => {
      const n = base + i + 1;
      const gift = n % 7 === 0 ? '희귀 카드' : n % 3 === 0 ? '고급 카드' : '';
      return `<li class="${n <= streak ? 'on' : !won && n === streak + 1 ? 'is-next' : ''}"><img src="./assets/ui/daily_candle.png" alt="" draggable="false" /><span>${n}일</span>${gift ? `<em class="${n % 7 === 0 ? 'is-rare' : ''}">${gift.split(' ')[0]}</em>` : ''}</li>`;
    }).join('');
    const rival = dc.stage.name;
    const foeFile = dc.stage.sprite ?? MASTERS[dc.stage.masterId].motif.replace('master_', '');
    const deck = getActiveDeck(this.save);
    const deckOk = validateDeck(deck.cards, this.save.collection).ok;
    const gift = nextStreakGift(streak + 1);
    const giftLine = /일째에/.test(gift) ? gift : `${gift}도 받아요`;
    const tmr = dailyCandleFor(this.save, nextDay(today));
    const tmrHero = MASTERS[tmr.hero].name.split(' ').pop() ?? '';
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '');
    return `
      <div class="modal-backdrop hero-pick card-room daily-room el-${dc.stage.el} ${(SPRITE_HEIGHT[foeFile] ?? 54) > 70 ? 'is-giant' : ''}" role="dialog" aria-modal="true" aria-label="오늘의 촛불">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${dc.stage.el}_tall.png');--wide:url('${ASSET}scenes/${dc.stage.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top"><button class="hp-link" data-act="closeDaily">닫기</button><span class="dc-streak-n">연속 ${streak}일</span></div>
        <div class="hp-figure">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          <img class="px-sprite" src="./assets/sprites/${foeFile}.png" alt="${rival}" draggable="false" style="--nh:${SPRITE_HEIGHT[foeFile] ?? 54};--sp-flip:-1" />
        </div>
        <div class="hp-copy">
          <p class="dc-kicker">${won ? '오늘의 촛불 ✓ 밝혔어요' : `오늘의 촛불 · ${dc.ruleName}`}</p>
          <h2 class="cr-name">${rival}</h2>
          <p class="cr-desc">${
            won
              ? clockBack
                ? '기기 날짜가 마지막으로 이긴 날보다 앞이에요. 날짜를 확인해 주세요.'
                : `내일 촛불은 ${untilMidnight()} 뒤에 켜져요.`
              : `오늘은 ${josa(name, '이', '가')} 나서요. ${dc.twist.text}. 카드는 지금 덱 「${escapeAttr(deck.name)}」${josa(deck.name, '을', '를').slice(deck.name.length)} 써요.`
          }</p>
          ${note ? `<p class="dc-toast" role="status">${note}</p>` : ''}
          <ol class="dc-week" role="img" aria-label="연속 ${streak}일, 3일째와 6일째 고급 카드, 7일째 희귀 카드">${pips}</ol>
          <p class="dc-pips-key" aria-hidden="true"><b>${won ? `연속 ${streak}일째 밝힘` : `이기면 연속 ${streak + 1}일째`}</b></p>
          <p class="cr-desc dc-gift" ${clockBack ? 'hidden' : ''}>${
            won
              ? `내일도 이기면 연속 ${streak + 1}일 · 보석 ${dailyGems(streak + 1)}개${/일째에/.test(gift) ? '' : `와 ${gift}`}`
              : canRelight
                ? `되살리고 이기면 연속 ${prevBrokenStreak + 1}일 · 보석 ${dailyGems(prevBrokenStreak + 1)}개. 그냥 이기면 보석 ${dailyGems(1)}개`
                : `이기면 보석 ${dailyGems(streak + 1)}개와 ${DAILY_REWARD.gold}골드 · ${giftLine}`
          }</p>
          <p class="cr-desc dc-next">내일: ${tmr.ruleName} · ${tmrHero}, 상대 ${tmr.stage.name}</p>
        </div>
        <div class="hp-dock">
          ${canRelight ? `<button class="dc-relight-btn" data-claim-ad="candleRelight">광고 보고 되살리기<small>연속 ${prevBrokenStreak}일 · 하루 1회</small></button>` : ''}
          <div class="hm-go">
            ${
              won
                ? '<button class="hp-go" data-act="closeDaily">닫기</button>'
                : deckOk
                  ? '<button class="hp-go" data-act="startDaily">도전하기</button>'
                  : '<button class="hp-go is-locked" data-act="dailyDeck">덱 고치기<span class="du-win">지금 덱은 출전할 수 없어요</span></button>'
            }
            ${won ? '' : `<button class="hm-duel ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? '' : 'is-locked'}" data-act="dailyDeck">덱 바꾸기<small>${escapeAttr(deck.name)}</small></button>`}
          </div>
        </div>
      </div>`;
  }

  private startTowerFloor() {
    const tf = towerFloor(nextTowerFloor(this.save));
    this.startBattle({
      enemyName: tf.stage.name,
      enemyMaster: tf.stage.masterId,
      enemyDeck: tf.stage.deck,
      enemyHp: tf.stage.hp,
      enemyManaBonus: tf.stage.manaBonus,
      difficulty: tf.stage.difficulty,
      enemySprite: tf.stage.sprite,
      look: { el: tf.stage.el, quote: tf.stage.quote },
      tower: tf,
      customNextStage: () => this.startTowerFloor(),
      customExit: () => {
        this.towerOpen = true;
        this.navigate('home');
      },
    });
  }

  private renderTower(): string {
    const deck = getActiveDeck(this.save);
    const hero = MASTERS[deck.masterId];
    const tf = towerFloor(nextTowerFloor(this.save));
    const reward = towerReward(tf.floor);
    const best = towerBest(this.save);
    const lv = heroLevel(this.save, hero.id);
    const desc = tf.isGuardian
      ? '다섯 층마다 지역의 수호자가 기다려요. 위험 칸을 미리 보여 주고 크게 때려요.'
      : tf.twist
        ? `${tf.twist.text}.`
        : '특별한 규칙 없이 맞붙어요.';
    const gift = [`보석 ${reward.gems}개`, `${reward.gold}골드`, reward.cardId ? `${getCard(reward.cardId).name} (${GRADE_NAMES[gradeOf(reward.cardId)]} 등급)` : '', reward.title ? `칭호 '${reward.title}'` : '']
      .filter(Boolean)
      .join(', ');
    const deckOk = validateDeck(deck.cards, this.save.collection).ok;
    const heroName = hero.name.split(' ').pop() ?? '';
    // The next milestones above this floor: a guardian every five, titles at 10, 25 and 50
    const nextGuard = tf.isGuardian ? tf.floor : Math.ceil(tf.floor / 5) * 5;
    const nextTitle = Object.keys(TOWER_TITLES).map(Number).sort((a, b) => a - b).find(f => f > tf.floor);
    const goal = [
      tf.isGuardian ? '' : nextGuard - tf.floor === 1 ? '다음 층에 수호자' : `${nextGuard - tf.floor}층 더 오르면 ${nextGuard}층 수호자`,
      nextTitle ? `${nextTitle}층에 칭호` : '',
    ].filter(Boolean).join(' · ');
    // The tower itself: the floor just passed, this one, and the climb to the next guardian
    const from = Math.max(1, tf.floor - 1);
    const floors = Array.from({ length: 7 }, (_, i) => from + 6 - i)
      .map(n => `<li class="${n === tf.floor ? 'on' : n < tf.floor ? 'is-past' : ''} ${TOWER_TITLES[n] ? 'is-title' : n % 5 === 0 ? 'is-guard' : ''}">${n}층${TOWER_TITLES[n] ? ' 칭호' : n % 5 === 0 ? ' 수호' : ''}</li>`)
      .join('');
    return `
      <div class="modal-backdrop hero-pick card-room brief-room tower-room el-${tf.stage.el} ${(SPRITE_HEIGHT[tf.stage.sprite ?? ''] ?? 54) > 70 ? 'is-giant' : ''}" role="dialog" aria-modal="true" aria-label="시련의 탑">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${tf.stage.el}_tall.png');--wide:url('${ASSET}scenes/${tf.stage.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top"><button class="hp-link" data-act="closeTower">닫기</button><span class="dc-streak-n">${best ? `최고 ${best}층` : '첫 도전'}</span></div>
        <div class="hp-figure">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          <ol class="tw-floors" aria-hidden="true">${floors}</ol>
          <img class="px-sprite" src="./assets/sprites/${tf.stage.sprite}.png" alt="" draggable="false" style="--nh:${SPRITE_HEIGHT[tf.stage.sprite ?? ''] ?? 54};--sp-flip:-1" />
          <dl class="gr-stats">
            <div><dt>상대 체력</dt><dd>${twistHealth(heroGateHp(tf.stage.hp, getActiveDeck(this.save).masterId, undefined, true), tf.twist)}</dd></div>
            <div><dt>속성</dt><dd>${ELEMENTS[tf.stage.el].name}</dd></div>
            ${tf.stage.manaBonus ? `<div><dt>추가 소울</dt><dd>${tf.stage.manaBonus}</dd></div>` : ''}
          </dl>
        </div>
        <div class="hp-copy">
          <p class="dc-kicker">시련의 탑 · ${tf.floor}층 · ${tf.isGuardian ? '수호자 층' : tf.ruleName}</p>
          <h2 class="cr-name">${tf.stage.name}</h2>
          <p class="cr-desc">${best ? '' : '끝없이 오르는 탑이에요. 층을 처음 넘을 때마다 보상을 받고, 다섯 층마다 수호자가 나와요. '}${desc} ${josaRo(`${heroName} Lv.${lv}`)} 도전해요.</p>
          <p class="cr-desc dc-gift">이 층을 넘으면 ${gift}</p>
          ${goal ? `<p class="cr-desc dc-next">다음 목표: ${goal}</p>` : ''}
        </div>
        <div class="hp-dock">
          <div class="hm-go">
            ${deckOk ? `<button class="hp-go" data-act="startTower">${tf.floor}층 오르기</button>` : '<button class="hp-go is-locked" data-act="towerDeck">덱 고치기<span class="du-win">지금 덱은 출전할 수 없어요</span></button>'}
            <button class="hm-duel ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? '' : 'is-locked'}" data-act="towerDeck">덱 바꾸기<small>${escapeAttr(deck.name)}</small></button>
          </div>
        </div>
      </div>`;
  }

  /** Sound, vibration, text/battle speed, tutorial skip/replay, save transfer, legal/privacy (AdMob), credits, reset. */
  private renderSettings(): string {
    const page = this.settingsPage;
    const row = (act: string, label: string, value = '', go = false) =>
      `<button class="se-row ${go ? 'is-go' : ''}" data-act="${act}"><b>${label}</b><span>${value}${go ? '<i aria-hidden="true">›</i>' : ''}</span></button>`;
    // A switch reads as one: its state is said as checked, not as a word in the label
    const toggle = (act: string, label: string, on: boolean) =>
      `<button class="se-row is-switch" data-act="${act}" role="switch" aria-checked="${on}"><b>${label}</b><span>${on ? '켜짐' : '꺼짐'}<i class="se-sw ${on ? 'on' : ''}" aria-hidden="true"></i></span></button>`;
    const head = (text: string) => `<h3 class="se-head">${text}</h3>`;
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '');
    const vnSpd: VnTextSpeed = this.save.vnSpeed ?? 'normal';
    const btSpd: 1 | 2 = this.save.defaultBattleSpeed ?? 1;
    // Volume: the same four steps the old cycle had (0 / 40 / 70 / 100%), as a row of choices like the other settings
    const VOL_CHOICES = [
      [0, '끔'],
      [0.4, '작게'],
      [0.7, '보통'],
      [1, '크게'],
    ] as const;
    const volSeg = (key: 'musicVol' | 'sfxVol', label: string, v: number | undefined) => {
      const now = v ?? 1;
      return `<div class="se-row-seg se-vol" role="group" aria-label="${label}">
          <b>${label}</b>
          <span class="se-seg">${VOL_CHOICES.map(([x, name]) => {
            const on = Math.abs(now - x) < 0.05;
            return `<button class="${on ? 'on' : ''}" data-act="setVol" data-vol-key="${key}" data-vol="${x}" aria-pressed="${on}" aria-label="${label} ${name}${x ? ` (${Math.round(x * 100)}%)` : ''}">${name}</button>`;
          }).join('')}</span>
        </div>`;
    };
    let title = '설정';
    let body = '';
    let dock = '';
    if (page === 'move') {
      title = '기록 옮기기';
      const ask = this.importAsk;
      const sum = (s: SaveData) => `별 ${getCombinedWorldStars(s).total}개, 카드 ${(s.discoveredCards ?? []).length}종, 보석 ${(s.gems ?? 0).toLocaleString()}개`;
      const before = this.importUndoReady ? recordBeforeImport() : null;
      // A new phone (opened from the welcome) only receives; otherwise both halves show, each with its own box
      const send = this.moveFromWelcome
        ? ''
        : `<section class="sv-half" aria-label="이 기기 기록 보내기">
            <h3 class="se-head">이 기기 기록 보내기</h3>
            ${
              this.exportedBackupCode
                ? `<textarea id="backup-code-out" class="sv-code" readonly rows="3" aria-label="만든 옮기기 코드">${this.exportedBackupCode}</textarea>
                   <div class="hm-go"><button class="hp-go" data-act="copyBackupCode">복사</button>${typeof navigator !== 'undefined' && 'share' in navigator ? '<button class="hm-duel" data-act="shareBackupCode">보내기</button>' : ''}</div>`
                : '<div class="hm-go"><button class="hp-go" data-act="exportBackupCode">옮기기 코드 만들기</button></div>'
            }
          </section>`;
      const receive = `<section class="sv-half" aria-label="다른 기기 기록 받기">
          <h3 class="se-head">다른 기기 기록 받기</h3>
          ${this.importError ? `<p class="sv-err" role="alert">${this.importError}</p>` : ''}
          <textarea id="backup-code-input" class="sv-code" rows="3" aria-label="받을 옮기기 코드" placeholder="CR3_로 시작하는 코드를 붙여 넣어요">${escapeAttr(this.importDraft)}</textarea>
          <div class="hm-go"><button class="hp-go" data-act="importBackupCode" ${this.importDraft.trim() ? '' : 'disabled'}>불러오기</button></div>
        </section>`;
      body = `<p class="cr-desc sv-note" role="status">${(this.importError ? '' : note) || (this.moveFromWelcome ? '전에 쓰던 기기에서 만든 옮기기 코드를 붙여 넣어요' : '코드를 만들어 새 기기로 보내고, 새 기기에서 붙여 넣어 불러와요')}</p>
        <div class="sv-move">
          ${before && !this.undoAsk ? `<div class="sv-undo"><p>불러오기 전 기록: ${sum(before)}</p><button class="hm-duel" data-act="undoImport">불러오기 되돌리기</button></div>` : ''}
          ${send}${receive}
        </div>`;
      dock = this.undoAsk && before
        ? `<div class="sv-ask" role="dialog" aria-modal="true" aria-label="되돌리기 확인"><p>지금 기록: ${sum(this.save)}<br />되돌릴 기록: ${sum(before)}<br />지금 기록은 다시 보관해 두어 또 바꿀 수 있어요</p><button data-act="cancelUndoImport">취소</button><button class="is-danger" data-act="undoImport">되돌리기</button></div>`
        : ask
        ? `<div class="sv-ask" role="dialog" aria-modal="true" aria-label="기록 바꾸기 확인"><p>지금 기록: ${sum(this.save)}<br />불러올 기록: ${sum(ask)}<br />지금 기록은 이 기기에 한 번 보관해 두고, 되돌릴 수 있어요</p><button data-act="cancelImport">취소</button><button class="is-danger" data-act="importBackupCode">바꾸기</button></div>`
        : '';
    } else if (page === 'legal') {
      title = '약관 · 개인정보';
      body = `<div class="se-text">
        <p><b class="se-h">개인정보처리방침</b> 이 게임은 회원가입이 없고, 진행 기록은 이 기기 안에만 보관해요. 이름, 연락처, 정밀 위치처럼 나를 알아볼 수 있는 정보는 모으지 않아요. 무료 보상형 광고를 위해 <b>Google AdMob</b>을 쓰며, 광고 송출과 부정 클릭 방지, 맞춤형 광고를 위해 기기 광고 ID, 대략적인 접속 정보, 광고 이용 기록이 Google에서 처리될 수 있어요. 맞춤형 광고는 기기 설정(Google › 광고)에서 언제든 끌 수 있어요.${PRIVACY_URL ? ` <a class="se-link" href="${PRIVACY_URL}" target="_blank" rel="noopener">전체 방침 보기</a>` : ''}</p>
        <p><b class="se-h">기록 지우기</b> 설정의 '처음부터 다시 하기'를 누르거나 앱을 지우면(또는 앱 정보 › 저장공간 › 데이터 삭제) 이 기기의 기록이 모두 지워져요. 서버에 따로 남는 기록은 없어요.</p>
        <p><b class="se-h">이용약관</b> 게임 안의 보석, 골드, 카드는 게임에서만 쓰는 데이터로 현금으로 바꿀 수 없어요. 기기를 바꾸기 전에는 설정의 '기록 옮기기'로 옮기기 코드를 꼭 만들어 두세요.</p>
        <p><b class="se-h">소환 · 조합 확률</b> 보석·골드 소환 화면의 '확률 보기'(광고 무료 소환은 상시 소환 확률)와 조합 제단의 '확률표', 관문 정보의 '보상 카드 등급 확률'에서 볼 수 있어요.</p>
      </div>`;
    } else if (page === 'credits') {
      title = '만든 사람';
      body = `<div class="se-text">
        <p><b class="se-h">카드 로드: 촛불의 봉인 (CARD ROAD) · v${APP_VERSION}</b></p>
        <p><b class="se-h">기획 · 시스템 · 픽셀 아트 디렉션</b> Team Naxa (CARD ROAD Studio) with Sokury</p>
        <p><b class="se-h">오픈소스 글꼴 (SIL Open Font License 1.1)</b> Pretendard, Noto Serif KR, Cinzel, Song Myung, UnifrakturMaguntia</p>
        <p><b class="se-h">함께해 주신 소환사 여러분께</b> 여섯 동료와 함께 촛불의 봉인을 지켜 주셔서 고마워요!</p>
      </div>`;
    } else {
      body = `<div class="se-list">
        ${head('소리')}
        ${toggle('toggleSound', '소리', this.save.soundOn)}
        ${this.save.soundOn ? volSeg('musicVol', '배경 음악 크기', this.save.musicVol) : ''}
        ${this.save.soundOn ? volSeg('sfxVol', '효과음 크기', this.save.sfxVol) : ''}
        ${toggle('toggleVibrate', '진동', !this.save.vibrateOff)}
        ${head('기록 · 문의')}
        ${row('settingsMove', '기록 옮기기', '옮기기 코드', true)}
        ${row('contactSupport', '문의하기', SUPPORT_EMAIL, true)}
        ${COUPONS_OPEN ? `<form class="se-coupon" data-coupon><b>쿠폰 등록 (테스트용)</b><input type="text" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="쿠폰 번호" placeholder="쿠폰 번호" value="${escapeAttr(this.couponDraft)}" /><button type="submit">등록</button>${this.couponNote ? `<p role="status">${this.couponNote}</p>` : ''}</form>` : ''}
        ${head('플레이')}
        <div class="se-row-seg" role="group" aria-label="대사 속도">
          <b>대사 속도</b>
          <span class="se-seg">
            <button class="${vnSpd === 'normal' ? 'on' : ''}" data-vn-speed="normal" aria-pressed="${vnSpd === 'normal'}">보통</button>
            <button class="${vnSpd === 'fast' ? 'on' : ''}" data-vn-speed="fast" aria-pressed="${vnSpd === 'fast'}">빠름</button>
            <button class="${vnSpd === 'instant' ? 'on' : ''}" data-vn-speed="instant" aria-pressed="${vnSpd === 'instant'}">즉시</button>
          </span>
        </div>
        <div class="se-row-seg" role="group" aria-label="전투 기본 속도">
          <b>전투 기본 속도</b>
          <span class="se-seg">
            <button class="${btSpd === 1 || speedBoostLeftMs(this.save) <= 0 ? 'on' : ''}" data-bt-speed="1" aria-pressed="${btSpd === 1 || speedBoostLeftMs(this.save) <= 0}">1배속</button>
            ${
              speedBoostLeftMs(this.save) > 0
                ? `<button class="${btSpd === 2 ? 'on' : ''}" data-bt-speed="2" aria-pressed="${btSpd === 2}">2배속</button>`
                : `<button class="is-locked" data-bt-speed="2" aria-pressed="false" aria-label="2배속, 잠김. 전투 중 속도 버튼에서 광고를 보면 30분 동안 쓸 수 있어요">${pxIcon('lock', 12)} 2배속<small>전투 중 광고로 30분</small></button>`
            }
          </span>
        </div>
        ${this.speedNote ? `<p class="se-inline-note" role="status">${this.speedNote}</p>` : ''}
        <div class="se-row-seg" role="group" aria-label="카드 내는 방법">
          <b>카드 내는 방법<small>${this.save.tapToPlace ? '카드를 누른 뒤 칸을 눌러도 내요' : '카드를 칸까지 끌어다 놓아 내요'}</small></b>
          <span class="se-seg">
            <button class="${!this.save.tapToPlace ? 'on' : ''}" data-tap-place="0" aria-pressed="${!this.save.tapToPlace}">끌기</button>
            <button class="${this.save.tapToPlace ? 'on' : ''}" data-tap-place="1" aria-pressed="${!!this.save.tapToPlace}">끌기 + 누르기</button>
          </span>
        </div>
        ${!isOnboardingFullyUnlocked(this.save) ? row('skipOnboarding', '모든 메뉴 바로 열기', this.skipAsk ? '한 번 더 누르면 열림' : '첫 전투 안내는 그대로') : ''}
        ${head('도움말 · 정보')}
        <button class="se-row is-go" data-nav="guide"><b>게임 규칙</b><span>카드 · 전투<i aria-hidden="true">›</i></span></button>
        ${row('replayPrologue', '서막 이야기 다시 보기', '로안의 출정 ▶')}
        ${hasSeenVn(this.save, 'hard_intro') ? row('replayHardIntro', '검은 촛불 서막 다시 보기', '다시 켜진 촛불 ▶') : ''}
        ${adPrivacyOptionsNeeded() ? row('adPrivacy', '광고 개인정보 선택', '다시 고르기', true) : ''}
        ${row('settingsLegal', '약관 · 개인정보', '', true)}
        ${row('settingsCredits', '만든 사람', `v${APP_VERSION}`, true)}
        <div class="se-danger">${this.confirmResetSave ? '' : '<button class="se-row sv-reset" data-act="askResetSave"><b>처음부터 다시 하기</b><span>이 기기의 모든 기록 지우기</span></button>'}</div>
      </div>`;
      dock = this.confirmResetSave
        ? '<div class="sv-ask" role="dialog" aria-modal="true" aria-label="기록 지우기 확인"><p>카드, 보석, 진행 기록이 이 기기에서 모두 사라지고 되돌릴 수 없어요<br /><button class="se-inline" data-act="settingsMove">먼저 옮기기 코드 만들기</button></p><button data-act="cancelResetSave">취소</button><button class="is-danger" data-act="confirmResetSave">모두 지우기</button></div>'
        : '';
    }
    return `
      <div class="modal-backdrop hero-pick card-room save-room el-light is-${page}" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/store_tall.png');--wide:url('${ASSET}scenes/store_wide.png')" aria-hidden="true"></div>
        <div class="hp-top"><button class="hp-link" data-act="${page === 'main' ? 'closeSaveRoom' : 'settingsMain'}">${page === 'main' ? '닫기' : '뒤로'}</button></div>
        <div class="hp-copy"><h2 class="cr-name">${title}</h2>${note && page === 'main' ? `<p class="cr-desc" role="status">${note}</p>` : ''}${body}</div>
        <div class="hp-dock">${dock}</div>
      </div>`;
  }

  /** Opening: tear the pack, turn the cards one by one, then see them all. */
  private renderPackOpeningModal(): string {
    const pr = this.packReveal;
    if (!pr) return '';
    // A new page of the reveal: its 'summon again' waits a moment, so taps meant for the page before spend nothing
    const pageKey = `${pr.stage}:${pr.spotIdx}:${pr.cards.join(',')}`;
    if (pageKey !== this.packPageKey) {
      this.packPageKey = pageKey;
      this.replayReadyAt = Date.now() + 800;
    }
    const skin = pr.packEl ?? (pr.gemReplay ? 'star' : pr.isRoyal ? 'royal' : 'basic');
    const best = Math.max(...pr.cards.map(gradeOf));
    const hasBoss = pr.cards.some(id => getCard(id).rarity === 'UR');
    const stage = (scene: string) =>
      `<div class="hp-scene" style="--tall:url('${ASSET}scenes/${scene}_tall.png');--wide:url('${ASSET}scenes/${scene}_wide.png')" aria-hidden="true"></div>`;

    if (pr.stage === 'sealed') {
      const el = pr.packEl ?? 'neutral';
      const hint = pr.pityTriggered
        ? pr.gemReplay
          ? '★★★★ 확정'
          : '★★★ 이상 확정'
        : best >= 5
          ? '금빛: 전설 등급이 들어 있어요'
          : hasBoss
            ? '★★★★ 카드가 들어 있어요'
            : best === 4
              ? '보랏빛: 영웅 등급이 들어 있어요'
              : `카드 ${pr.cards.length}장`;
      return `
        <div class="modal-backdrop hero-pick card-room open-room el-${el} g${hasBoss ? 5 : best} ${pr.slashing ? 'is-slashing' : ''}" role="dialog" aria-modal="true" aria-label="${pr.packName} 열기">
          ${stage(pr.packEl ?? 'summon')}
          <div class="hp-top"></div>
          <div class="hp-figure">
            <i class="hp-light"></i>
            <div class="op-pack" data-slash-pouch="1" aria-hidden="true">${renderPackHtml(skin)}<i class="op-seal"></i></div>
            <span class="hp-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          </div>
          <div class="hp-copy">
            <p class="hp-role">${hint}</p>
            <h2 class="cr-name">${pr.packName}</h2>
            <p class="cr-desc">가운데 보석을 누르면 봉인이 풀려요</p>
          </div>
          <div class="hp-dock">
            <div class="hm-go">
              <button class="hp-go" data-act="slashOpenPack">봉인 풀기</button>
              <button class="hm-duel" data-act="skipToPackSummary">건너뛰기</button>
            </div>
          </div>
        </div>`;
    }

    if (pr.stage === 'spotlight') {
      const cid = pr.cards[pr.spotIdx];
      const c = getCard(cid);
      const g = gradeOf(cid);
      const grand = showTier(cid) >= 2;
      const firstFind = isFirstFind(pr.cards, pr.newlyDiscovered, pr.spotIdx);
      const fresh = firstFind ? '' : pr.newCards.includes(cid) ? '새 홀로 등급' : '';
      const dupOwned = !firstFind && !fresh ? (this.save.collection[cid] ?? 0) : 0;
      const last = pr.spotIdx >= pr.cards.length - 1;
      const solo = pr.cards.length === 1;
      const soloCost = GEM_COST_SINGLE;
      const soloAgain = solo && Boolean(pr.gemReplay);
      const soloShort = (this.save.gems ?? 0) < soloCost;
      return `
        <div class="modal-backdrop hero-pick card-room open-room turn-room el-${c.el} g${g} t${showTier(cid)} ${grand ? 'is-grand' : ''}" role="dialog" aria-modal="true" aria-label="${c.name}, ${GRADE_NAMES[g]}">
          ${stage(c.el)}
          <i class="op-veil" aria-hidden="true"></i>
          <div class="hp-top">
            ${solo ? '<span></span>' : `<span class="op-count">${pr.spotIdx + 1} / ${pr.cards.length}</span>`}
            ${last ? `<span class="op-purse" aria-label="보석 ${(this.save.gems ?? 0).toLocaleString()}개">${pxIcon('gem', 15)} ${(this.save.gems ?? 0).toLocaleString()}</span>` : '<button class="hp-link op-skip" data-act="skipToPackSummary">건너뛰기</button>'}
          </div>
          <div class="hp-figure" data-act="nextSpotCard">
            ${grand ? '<i class="op-rays" aria-hidden="true"></i>' : ''}
            <i class="hp-light"></i>
            ${renderTurningCard(cid, `pack-${pr.spotIdx}`, isFirstFind(pr.cards, pr.newlyDiscovered, pr.spotIdx))}
            ${grand ? '<span class="hp-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : ''}
          </div>
          <div class="hp-copy">
            <p class="op-grade t${showTier(cid)}"><span class="chip-star" aria-label="별 ${rarityStarsLabel(c.rarity).length}개">${rarityStarsLabel(c.rarity)}</span><span class="chip-holo g${g}">홀로 · ${GRADE_NAMES[g]}</span>${fresh ? `<span class="op-new">${fresh}</span>` : dupOwned ? `<span class="op-dup">중복 · 보유 ${dupOwned}</span>` : ''}</p>
            <h2 class="cr-name">${c.name}</h2>
            <p class="cr-desc">${c.desc}</p>
          </div>
          <div class="hp-dock">
            <div class="hm-go">
              ${
                solo
                  ? `<button class="hp-go" data-close-pack="1">확인</button>
              ${soloAgain ? (soloShort ? `<button class="hm-duel is-short" ${this.gemDoorAttr()}>보석 얻기 ›<small>${soloCost - (this.save.gems ?? 0)}개 더 필요</small></button>` : `<button class="hm-duel" data-act="replayGemSummon">1회 더 소환 <span>${pxIcon('gem', 15)} ${soloCost}</span></button>`) : ''}
              <button class="hm-duel" data-inspect-card="${cid}">자세히</button>`
                  : `<button class="hp-go" data-act="nextSpotCard">${last ? '결과 보기' : '다음 카드'}</button>
              <button class="hm-duel" data-inspect-card="${cid}">자세히</button>`
              }
            </div>
          </div>
        </div>`;
    }

    const gemCost = pr.gemReplay?.count === 10 ? GEM_COST_TEN : GEM_COST_SINGLE;
    const again = !pr.gemReplay
      ? ''
      : (this.save.gems ?? 0) >= gemCost
        ? `<button class="hm-duel" data-act="replayGemSummon">${pr.gemReplay.count}회 더 소환 <span>${pxIcon('gem', 15)} ${gemCost}</span></button>`
        : pr.gemReplay.count === 10 && (this.save.gems ?? 0) >= GEM_COST_SINGLE
          ? `<button class="hm-duel" data-act="replayGemSummonOne">1회 더 소환 <span>${pxIcon('gem', 15)} ${GEM_COST_SINGLE}</span></button>`
          : `<button class="hm-duel is-short" ${this.gemDoorAttr()}>보석 얻기 ›<small>${pr.gemReplay.count}회 더 소환까지 ${gemCost - (this.save.gems ?? 0)}개 더 필요</small></button>`;
    const firsts = pr.newlyDiscovered.length;
    // The stars vs grade legend shows on the first three results pages only
    let showKey = true;
    try {
      const seen = Number(localStorage.getItem(SUM_KEY_SEEN) ?? 0);
      // Once is enough: the legend lines push the cards down on every later page
      showKey = seen < 1;
      if (showKey && !pr.keyCounted) {
        localStorage.setItem(SUM_KEY_SEEN, String(seen + 1));
        pr.keyCounted = true;
      }
    } catch {
      /* storage blocked: keep the legend */
    }
    const el = pr.packEl ?? 'neutral';
    return `
      <div class="modal-backdrop hero-pick card-room sum-room el-${el}" role="dialog" aria-modal="true" aria-label="${pr.packName} 결과">
        ${stage(pr.packEl ?? 'summon')}
        <span class="op-purse" aria-label="보석 ${(this.save.gems ?? 0).toLocaleString()}개">${pxIcon('gem', 15)} ${(this.save.gems ?? 0).toLocaleString()}</span>
        <div class="sum-head">
          <p class="hp-role">${pr.packName}</p>
          <h2 class="cr-name">${firsts ? `새 카드 ${firsts}종을 찾았어요` : `카드 ${pr.cards.length}장을 얻었어요`}</h2>
          ${getFeatureUnlockStatus(this.save, 'deck').unlocked && pr.newCards.length ? '<button class="hm-duel sum-deck" data-act="deckFromSummon">덱에 넣으러 가기 ›</button>' : ''}
          ${(() => {
            const top = pr.cards[pr.cards.length - 1];
            const tc = getCard(top);
            return pr.cards.length > 1 ? `${showKey ? '<p class="sum-key">별은 카드 체급, 홀로는 반짝임 등급 · 중복은 조합 재료예요</p>' : ''}<p class="sum-best">가장 좋은 카드 <b>${tc.name}</b> <span class="chip-star">${rarityStarsLabel(tc.rarity)}</span><span class="chip-holo g${gradeOf(top)}">홀로 · ${GRADE_NAMES[gradeOf(top)]}</span></p>` : '';
          })()}
        </div>
        <div class="sum-grid n${pr.cards.length}">
          ${pr.cards
            .slice()
            .reverse()
            .map((id, k, shown) => {
              const c = getCard(id);
              const g = gradeOf(id);
              // The sure slot is marked once, on the first card that matches it
              const sure = Boolean(pr.sureId) && id === pr.sureId && shown.indexOf(id) === k;
              const first = isFirstFind(shown, pr.newlyDiscovered, k);
              // A second copy of the same card at the same grade is a duplicate, not another new grade
              const newGrade = pr.newCards.includes(id) && shown.indexOf(id) === k;
              return `<button class="g${g} t${showTier(id)}" data-inspect-card="${id}" style="--i:${k}" aria-label="${c.name}, ${rarityStarsLabel(c.rarity)}, ${GRADE_NAMES[g]} 등급${first ? ', 새 카드' : newGrade ? ', 새 등급' : ', 중복'}">${renderCardFace(c)}${first ? '<em class="sum-own is-new">새 카드</em>' : newGrade ? '<em class="sum-own is-grade">새 등급</em>' : `<em class="sum-own">중복${this.save.collection[id] ? ` · 보유 ${this.save.collection[id]}` : ''}</em>`}${sure ? '<i class="sum-sure" aria-hidden="true">확정</i>' : ''}<small><b>${c.name}</b>${rarityStarsLabel(c.rarity)} · ${GRADE_NAMES[g]} 등급</small></button>`;
            })
            .join('')}
        </div>
        <p class="sum-more" aria-hidden="true">▼ 아래에 더 있어요</p>
        <div class="hp-dock">
          <div class="hm-go">
            <button class="hp-go" data-close-pack="1">확인</button>
            ${again}
          </div>
        </div>
      </div>`;
  }

  /** Unified 3-Card Synthesis Altar: always shows grade probabilities & gold costs even when slots are empty! */
  /** Brings the craft state in line before drawing: altar cards that are no longer spare leave (and say so),
   *  a said line gets its timer, and questions whose reason is gone are called off. Rendering itself changes nothing. */
  private prepareCraft() {
    const kept: Record<string, number> = {};
    const dropped: string[] = [];
    this.randomCraftSlots = this.randomCraftSlots.filter(id => {
      const cur = kept[id] ?? 0;
      if (cur >= getUnlockedSpareCount(this.save, id)) {
        dropped.push(id);
        return false;
      }
      kept[id] = cur + 1;
      return true;
    });
    if (dropped.length && !this.craftReveal) {
      const name = getCard(dropped[0]).name;
      const why = getDeckLockedCount(this.save, dropped[0]) > 0 ? '덱에 들어가' : isCardLocked(this.save, dropped[0]) ? '잠겨서' : '남는 장이 없어';
      this.toastMsg = `${josa(name, '은', '는')} ${why} 제단에서 뺐어요`;
    }
    // A said line steps aside after a while, so it never hides the live hint for long
    if (this.toastMsg) {
      const msg = this.toastMsg;
      window.clearTimeout(this.craftToastTimer);
      this.craftToastTimer = window.setTimeout(() => {
        if (this.toastMsg !== msg || this.screen !== 'craft' || this.craftReveal) return;
        this.toastMsg = '';
        this.render();
      }, 3500);
    }
    if (this.craftAsk && !this.craftIsRisky()) this.craftAsk = false;
    const bulk = planBulkSameCraft(this.save);
    if (!bulk.total && !bulk.heldBack) this.bulkCraftAsk = false;
  }

  private renderCraft(): string {
    const usedInSlots: Record<string, number> = {};
    for (const id of this.randomCraftSlots) usedInSlots[id] = (usedInSlots[id] ?? 0) + 1;

    const fits = (c: CardDef) => this.craftFits(c);
    const filtered = this.elFilter !== 'all' || this.rarityFilter !== 'all' || this.typeFilter !== 'all' || this.tribeFilter !== 'all' || this.gradeFilter !== 'all';
    const all = COLLECTIBLE_CARDS.flatMap(b => GRADES.map(g => getCard(withGrade(b.id, g)))).filter(c => (this.save.collection[c.id] ?? 0) > 0);
    // Nothing spare at all (often a new player whose every card sits in the deck): say why and where cards come from
    const noSpare = !all.some(c => getUnlockedSpareCount(this.save, c.id) > 0);
    const cost = (n: number) => `<span>${pxIcon('gold', 15)} ${n}</span>`;
    const said = this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '');

    const pv = previewRandomCraft3(this.save, this.randomCraftSlots);
    const n = this.randomCraftSlots.length;
    const title = `${CRAFT_SIZE}장 조합`;
    // What a craft can do, in one line: no guarantee, it can fail
    const lowIn = (n ? Math.min(...this.randomCraftSlots.map(gradeOf)) : 1) as Grade;
    const failNow = pv.giftSure ? 0 : craftFailPct(n === CRAFT_SIZE ? pv.minGrade : lowIn);
    const top = pv.odds.length ? pv.odds[pv.odds.length - 1].grade : 1;
    const floor = pv.odds.length ? pv.odds[0].grade : 1;
    const sure = Boolean(pv.allSameBase && pv.fixedBaseId);
    const altar =
      Array.from({ length: CRAFT_SIZE }, (_, i) => i)
        .map(i => {
          const id = this.randomCraftSlots[i];
          return id
            ? `<button data-rc-unslot="${i}" aria-label="${i + 1}번 자리 ${getCard(id).name} ${GRADE_NAMES[gradeOf(id)]}, 누르면 빠져요">${renderCardFace(getCard(id))}<em class="cf-chip g${gradeOf(id)}" aria-hidden="true">${GRADE_NAMES[gradeOf(id)]}</em></button>`
            : `<button class="cf-hole" data-act="autoPickRandomCraft" aria-label="빈 자리, 누르면 자동으로 채워요"><b aria-hidden="true">+</b></button>`;
        })
        .join('') +
      `<i class="cf-arrow" aria-hidden="true"></i>
      <span class="cf-result g${top} ${pv.canExecute ? 'is-live' : ''} ${sure ? 'is-sure' : ''}" role="img" aria-label="${
        sure
          ? `나올 카드: ${getCard(pv.fixedBaseId!).name}, 성공하면 한 등급 이상 위`
          : n === CRAFT_SIZE && pv.odds.length
            ? `나올 카드: ${GRADE_NAMES[floor]}${top > floor ? `부터 ${GRADE_NAMES[top]}까지` : ''}`
            : '나올 카드'
      }">${
        sure
          ? renderCardFace(getCard(withGrade(pv.fixedBaseId!, pv.odds[0]?.grade ?? 1)))
          : '<img src="./assets/cards/back.png" alt="" draggable="false" />'
      }${sure ? `<em class="cf-up">${pv.giftSure ? '꼭 UP' : '성공하면 UP'}</em>` : '<b>?</b>'}${
        n === CRAFT_SIZE && pv.odds.length && !sure ? `<small class="cf-range" aria-hidden="true">${GRADE_NAMES[floor]}${top > floor ? `~${GRADE_NAMES[top]}` : ''}</small>` : ''
      }</span>`;

    // Cards better than the worst outcome may come back lower: say so, and ask twice
    const risky = n === CRAFT_SIZE ? this.randomCraftSlots.filter(id => gradeOf(id) > floor) : [];
    const precious = n === CRAFT_SIZE ? this.preciousCraftPicks() : [];
    // Named by the best stars in there: "★★★★ 카드 2장", or both when mixed
    const starry = this.starCraftPicks();
    const starName = [...new Set(starry.map(id => (getCard(id).rarity === 'UR' ? '★★★★' : '★★★')))].join('·');
    // A craft that fails one time in five or more asks twice too
    const failHigh = n === CRAFT_SIZE && failNow >= 15;
    // Odds only once all five are in: before that any number would be a guess (same-card odds read wrong for a mix)
    const shown = displayCraftOdds(pv.odds, failNow);
    const riskyGrade = (risky.length ? Math.max(...risky.map(gradeOf)) : 1) as Grade;
    const short = n === CRAFT_SIZE ? Math.max(0, pv.goldCost - this.save.gold) : 0;
    // Before any card goes in, say it if even the cheapest craft is out of reach
    const shortBase = n < CRAFT_SIZE && this.save.gold < RANDOM_CRAFT_GOLD_COST[1];

    // The odds sit right under the card that comes out, with the price
    const oddsLink = '<button class="cf-odds-link" data-act="openCraftOdds" aria-label="조합 확률표 보기">확률표</button>';
    const oddsCol =
      n < CRAFT_SIZE
        ? `<div class="cf-rodds is-wait" role="group" aria-label="조합 확률">
        <span class="cf-rwait">${n ? `${CRAFT_SIZE - n}장 더 넣으면 확률이 나와요` : `카드 ${CRAFT_SIZE}장을 넣어 주세요`}</span>
        <em class="${shortBase ? 'is-short' : ''}">${pxIcon('gold', 12)}${RANDOM_CRAFT_GOLD_COST[lowIn]}~</em>
        ${oddsLink}
      </div>`
        : pv.giftSure
          ? `<div class="cf-rodds is-gift" role="group" aria-label="첫 조합은 꼭 성공해요, 100%, 골드 없이">
        <span class="cf-rwait">첫 조합은 꼭 성공해요 <b>(100%)</b></span>
        <em>${pxIcon('gold', 12)}0</em>
        ${oddsLink}
      </div>`
          : `<div class="cf-rodds ${risky.length ? 'is-risky' : ''}" role="group" aria-label="이번 조합 결과 확률">
        ${shown.grades.map(o => `<i class="g${o.grade}"><s aria-hidden="true"></s>${GRADE_NAMES[o.grade]}<b>${o.pct}%</b></i>`).join('')}
        <i class="is-fail"><s aria-hidden="true"></s>실패<b>${shown.fail}%</b></i>
        <em class="${short ? 'is-short' : ''}">${pxIcon('gold', 12)}${pv.goldCost}</em>
        ${oddsLink}
      </div>`;
    // One warning, said long on the status line and short on the slim bar
    const warn: { long: string; short: string } | null = short
      ? { long: `<b class="is-warn">골드를 더 모아야 해요</b>전투·미션 보상이나 <button class="cf-link" data-act="goSellCards">카드 팔기</button>로 모아요`, short: `골드 ${short} 부족` }
      : shortBase
        ? { long: `<b class="is-warn">조합하려면 골드가 ${RANDOM_CRAFT_GOLD_COST[1]} 이상 필요해요</b>전투·미션 보상이나 <button class="cf-link" data-act="goSellCards">카드 팔기</button>로 모아요`, short: `골드 ${RANDOM_CRAFT_GOLD_COST[1]} 이상 필요` }
        : starry.length
          ? {
              long: `<b class="is-warn">${starName} 카드 ${starry.length}장이 재료로 사라져요</b>별이 더 적은 카드가 나올 수 있어요${precious.length ? `<br />${josa(getCard(precious[0]).name, '은', '는')} 마지막 남은 카드예요` : ''}`,
              short: `${starName} 카드 ${starry.length}장이 사라져요`
            }
        : precious.length
          ? { long: `<b class="is-warn">${josa(getCard(precious[0]).name, '은', '는')} 마지막 남은 카드예요 · 조합하면 손에서 사라져요</b>`, short: `마지막 남은 ${getCard(precious[0]).name}${josa(getCard(precious[0]).name, '이', '가').slice(getCard(precious[0]).name.length)} 들어 있어요` }
          : risky.length
            ? { long: `<b class="is-warn">${GRADE_NAMES[riskyGrade]} 재료가 더 낮은 등급으로 나올 수 있어요</b>`, short: `${GRADE_NAMES[riskyGrade]} 재료가 낮게 나올 수 있어요` }
            : failHigh
              ? { long: `<b class="is-warn">실패할 확률이 ${failNow}%예요</b>실패하면 재료 ${CRAFT_FAIL_RETURN}장만 돌아오고 골드는 써요`, short: `실패 ${failNow}%` }
              : null;
    const status =
      said ||
      warn?.long ||
      (n === CRAFT_SIZE && !pv.canExecute
        ? (pv.reason ?? '')
        : n === CRAFT_SIZE && pv.giftSure
          ? `선물받은 ${getCard(CRAFT_GIFT_CARD).name} ${CRAFT_SIZE}장으로, 골드 없이 등급이 한 단계 올라요`
        : n === CRAFT_SIZE
          ? `${pv.bonuses.length ? `<b class="cf-bonus">${pv.bonuses.join(' · ')}</b>` : ''}${sure ? '' : '섞은 재료라 무작위로 나와요. '}실패하면 재료 ${CRAFT_SIZE}장 중 ${CRAFT_FAIL_RETURN}장이 돌아오고 골드는 써요`
          : n === 0
            ? noSpare
              ? '<b class="is-warn">덱에 든 카드는 재료로 쓸 수 없어요</b>소환이나 전투로 같은 카드를 더 모아 보세요'
              : `같은 카드 ${CRAFT_SIZE}장이면 등급이 오르고, 섞으면 무작위예요 · 길게 누르면 자세히`
            : '');

    // Book order, each card's grades side by side: places never jump after a craft.
    // Cards all held by decks stay in view too, dimmed, so the player knows where they went
    const inDecks = (id: string) => getDeckLockedCount(this.save, id);
    const listed = all.filter(
      c => fits(c) && (getUnlockedSpareCount(this.save, c.id) > 0 || (isCardLocked(this.save, c.id) && getSpareCount(this.save, c.id) > 0) || inDecks(c.id) > 0)
    );
    const sorted = this.craftSort === 'spare' ? [...listed].sort((a, b) => getUnlockedSpareCount(this.save, b.id) - getUnlockedSpareCount(this.save, a.id)) : listed;
    // Cards that can go up a grade right now (five or more spare, below 전설) lead the list, in the same order
    const canUp = (c: CardDef) => gradeOf(c.id) < 5 && getUnlockedSpareCount(this.save, c.id) >= CRAFT_SIZE;
    const ordered = [...sorted.filter(canUp), ...sorted.filter(c => !canUp(c))];
    const cells = ordered
      .slice(0, this.gridCap)
      .map(c => {
        const g = gradeOf(c.id);
        // Locked cards stay in view, dimmed, so the player can find them again
        if (isCardLocked(this.save, c.id) && getSpareCount(this.save, c.id) > 0) {
          return `<button class="dk-cell is-have is-locked g${g}" data-rc-locked="${c.id}" data-hold-card="${c.id}" aria-label="${c.name} ${GRADE_NAMES[g]}, 잠긴 카드. 길게 눌러 잠금을 풀 수 있어요">${renderCardFace(c)}${cornerStatsHtml(c)}${LOCK_CARD}<small><span class="g${g}">${GRADE_NAMES[g]}</span></small></button>`;
        }
        const spare = getUnlockedSpareCount(this.save, c.id);
        if (spare <= 0) {
          const k = inDecks(c.id);
          return `<button class="dk-cell is-have is-indeck g${g}" data-rc-indeck="${c.id}" data-hold-card="${c.id}" aria-label="${c.name} ${GRADE_NAMES[g]}, 덱에 ${k}장 들어 있어 재료로 쓸 수 없어요">${renderCardFace(c)}${cornerStatsHtml(c)}<i class="cf-deck-tag" aria-hidden="true">덱</i><small><span class="g${g}">${GRADE_NAMES[g]}</span> 덱에 <b>${k}</b>장</small></button>`;
        }
        const used = usedInSlots[c.id] ?? 0;
        return `<button class="dk-cell is-have g${g} ${used >= spare ? 'is-out' : ''} ${used ? 'is-picked' : ''}" data-rc-pick="${c.id}" data-hold-card="${c.id}" ${used >= spare ? 'aria-disabled="true"' : ''} aria-label="${c.name} ${GRADE_NAMES[g]}, 남는 카드 ${spare - used}장${used ? `, ${used}장 넣음` : spare >= CRAFT_SIZE && g < 5 ? `, ${CRAFT_SIZE}장으로 등급 올리기 가능` : ''}, 길게 누르면 자세히">${renderCardFace(c)}${cornerStatsHtml(c)}${this.craftNew.has(c.id) ? '<i class="cf-new" aria-hidden="true">새 카드</i>' : ''}${used ? `<i class="cf-in" aria-hidden="true">${used}</i>` : ''}<small><span class="g${g}">${GRADE_NAMES[g]}</span> ${used >= spare ? '다 넣음' : !used && spare >= CRAFT_SIZE && g < 5 ? `<i class="cf-up3">${spare}장 ↑</i>` : `남는 <b>${spare - used}</b>장`}</small></button>`;
      })
      .join('');
    const empty = filtered
      ? '조건에 맞는 남는 카드가 없어요<button class="hm-duel" data-act="resetCraftFilter">필터 풀기</button>'
      : '조합할 수 있는 남는 카드가 없어요<button class="hm-duel" data-nav="shop">소환하러 가기</button>';
    // The big button always does the next useful thing: pick, fill, then craft.
    // A short purse keeps it live so a tap can say why.
    const foldOn = this.rarityFilter !== 'all' || this.typeFilter !== 'all' || this.tribeFilter !== 'all' || this.gradeFilter !== 'all';
    // Fill buttons are off when the shown cards cannot make three
    const fillable = n || foldOn ? this.fillCraftSlots().length === CRAFT_SIZE : autoPickRandomCraft3(this.save, this.elFilter).length === CRAFT_SIZE;
    // '한 번에 조합' opens a sheet that lists every set first; it steps aside once the altar is full
    const bulk = planBulkSameCraft(this.save);
    const bulkAny = bulk.total + bulk.heldBack > 0;
    // Only from an empty altar: the run plans with every spare card and would take the ones placed here
    const bulkBtn = bulkAny && n === 0
      ? `<button class="hm-duel cf-bulk" data-act="bulkSameCraft" aria-haspopup="dialog" aria-label="같은 카드 ${CRAFT_SIZE}장 묶음 한 번에 조합, 목록 보기">한 번에 조합<small>${bulk.total ? `${bulk.total}묶음` : `확인할 묶음 ${bulk.heldBack}개`}</small></button>`
      : '';
    const foot =
      n === 0 && noSpare
        ? '<button class="hp-go" data-nav="shop">소환하러 가기</button>'
        : n === 0
        ? `<button class="hp-go is-fill" data-act="autoPickRandomCraft" ${fillable ? '' : 'disabled'}>${fillable ? '자동 채우기' : listed.some(c => getUnlockedSpareCount(this.save, c.id) > 0) ? `카드 ${CRAFT_SIZE}장을 골라 주세요` : filtered ? '조건에 맞는 재료가 없어요' : '재료가 없어요'}</button>${bulkBtn}`
        : n < CRAFT_SIZE
          ? `<button class="hp-go is-fill" data-act="autoPickRandomCraft" ${fillable ? '' : 'disabled'} aria-label="${fillable ? `나머지 ${CRAFT_SIZE - n}장 자동으로 채우기` : '같은 등급 재료가 모자라요'}">${fillable ? `자동 채우기 <small>${CRAFT_SIZE - n}장</small>` : '같은 등급 재료가 모자라요'}</button>${bulkBtn}`
          : `<button class="hp-go ${short ? 'is-short' : ''} ${this.craftAsk ? 'is-ask' : ''}" data-act="execRandomCraft" aria-label="${short ? `골드 ${short} 부족, ${CRAFT_SIZE}장 조합하기 ${pv.goldCost}골드` : this.craftAsk ? `한 번 더 눌러 조합, ${pv.goldCost}골드` : `${CRAFT_SIZE}장 조합하기, ${pv.goldCost}골드`}" ${pv.canExecute || short ? '' : 'disabled'}>${short ? `골드 ${short} 부족` : this.craftAsk ? `한 번 더 눌러 조합 ${cost(pv.goldCost)}` : `${CRAFT_SIZE}장 조합하기 ${cost(pv.goldCost)}`}</button>
      ${this.craftAsk ? '<button class="hm-duel" data-act="cancelCraftAsk">취소</button>' : ''}`;
    const log = this.craftLog.ok + this.craftLog.fail;

    return `
      <div class="screen deck-screen cf-screen el-neutral ${this.craftCompact || this.deckFilterOpen ? 'is-compact' : ''} ${this.deckFilterOpen ? 'is-filtering' : ''}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/altar_tall.png');--wide:url('${ASSET}scenes/altar_wide.png')" aria-hidden="true"></div>
        <section class="dk-mine" aria-label="${title}">
          ${this.appBar('조합', { goldShort: Boolean(short || shortBase) })}
          <div class="cf-altar is-random is-five n${n}" role="group" aria-label="재료 ${n}/${CRAFT_SIZE}장">${altar}</div>
          ${oddsCol}
          ${log ? `<p class="cf-log">이번에 ${log}번 조합 · 성공 ${this.craftLog.ok}${this.craftLog.fail ? ` · 실패 ${this.craftLog.fail}` : ''}</p>` : ''}
          <p class="dk-status ${status || n ? '' : 'is-empty'} ${!said && !warn ? 'is-hint' : ''}">${status}</p>
          ${n ? `<button class="cf-link cf-clear is-row" data-act="clearRandomCraft" aria-label="제단의 재료 모두 빼기">모두 빼기</button>` : ''}
          ${n === CRAFT_SIZE ? `<p class="cf-mini ${warn ? 'is-warn' : ''}" aria-hidden="true">${warn ? warn.short : pv.giftSure ? '꼭 성공 (100%)' : `실패 ${shown.fail}%`}</p>` : ''}
        </section>
        <section class="dk-box" aria-label="카드 고르기">
          ${this.renderDeckFilter(false)}
          <div class="dk-grid">${cells || `<p class="dk-none">${empty}</p>`}</div>
        </section>
        <div class="dk-foot hm-go">${foot}</div>
      </div>
      ${this.bulkCraftAsk ? this.renderBulkCraftSheet() : ''}
      ${this.craftOddsOpen ? this.renderCraftOddsSheet() : ''}
      ${this.craftGiftNote ? this.renderCraftGiftNote() : ''}
    `;
  }

  /** The first-craft gift's note: what came, what it does, then [제단에 넣기] or [닫기]. Never forced. */
  private renderCraftGiftNote(): string {
    const c = getCard(CRAFT_GIFT_CARD);
    return `
      <div class="modal-backdrop cf-gift" role="dialog" aria-modal="true" aria-label="첫 조합 선물" data-close-gift="bg">
        <div class="cf-gift-card" data-modal-body>
          <p class="cf-gift-kicker">첫 조합 선물</p>
          <div class="cf-gift-cards" aria-hidden="true">${Array.from({ length: CRAFT_SIZE }, () => `<span>${renderCardFace(c)}</span>`).join('')}</div>
          <h3>${c.name} ${CRAFT_SIZE}장을 받았어요</h3>
          <p>같은 카드 ${CRAFT_SIZE}장을 조합하면 등급이 올라요. 이 ${CRAFT_SIZE}장으로 하는 첫 조합은 <b>꼭 성공해요 (100%)</b> · 골드도 들지 않아요.</p>
          <div class="hm-go"><button class="hp-go" data-act="placeCraftGift">제단에 넣기</button><button class="hm-duel" data-close-gift="1">닫기</button></div>
        </div>
      </div>`;
  }

  /** '한 번에 조합': every set it would craft, what each may fail at, the gold, then [조합] or [취소].
   *  A tap on a row leaves that card out of this run. */
  private renderBulkCraftSheet(): string {
    const all = planBulkSameCraft(this.save, { wide: this.bulkCraftWide });
    const plan = planBulkSameCraft(this.save, { wide: this.bulkCraftWide, skip: this.bulkCraftSkip });
    const heldBack = planBulkSameCraft(this.save).heldBack;
    const short = Math.max(0, plan.gold - this.save.gold);
    // The gold the first craft of the run needs (the gift's set starts free)
    const first = plan.groups[0];
    const firstNeed = !first ? 0 : first.gift ? 0 : first.goldEach;
    const rows = all.groups
      .map(g => {
        const c = getCard(g.id);
        const gr = gradeOf(g.id);
        const up = Math.min(5, gr + 1) as Grade;
        const off = this.bulkCraftSkip.has(g.id);
        return `<li><button class="cf-bulk-row g${gr} ${off ? 'is-off' : ''}" data-act="toggleBulkSkip" data-bulk-id="${g.id}" role="checkbox" aria-checked="${!off}" aria-label="${c.name} ${GRADE_NAMES[gr]} ${g.times}번, 성공하면 ${GRADE_NAMES[up]}, ${g.gift ? (g.times > 1 ? `첫 번은 무료로 꼭 성공, 그다음 실패 ${g.failPct}%` : '무료로 꼭 성공') : `실패 ${g.failPct}%`}, ${g.gold}골드${off ? ', 빼 둠' : ''}">
          <span class="cf-bulk-thumb" aria-hidden="true">${renderDeckCardHtml(c, 1)}</span>
          <span class="cf-bulk-name"><span class="nm">${c.name}</span><i class="g${gr}">${GRADE_NAMES[gr]}</i><b class="g${up}">→ ${GRADE_NAMES[up]}</b></span>
          <span class="cf-bulk-n">×${g.times}</span>
          <em class="${g.gift ? 'is-sure' : g.failPct >= 15 ? 'is-risky' : ''}">${g.gift ? (g.times > 1 ? `첫 번 100%<small>뒤 실패 ${g.failPct}%</small>` : '꼭 성공') : `실패 ${g.failPct}%`}</em>
          <small>${pxIcon('gold', 11)}${g.gold.toLocaleString()}</small>
        </button></li>`;
      })
      .join('');
    return `
      <div class="modal-backdrop hero-pick odds-room cf-bulk-room" role="dialog" aria-modal="true" aria-label="한 번에 조합">
        <div class="hp-top"><button class="hp-link od-x" data-act="cancelBulkCraft" aria-label="한 번에 조합 닫기">닫기</button></div>
        <div class="od-body">
          <h2 class="cr-name">한 번에 조합</h2>
          <p class="od-lead">같은 카드 ${CRAFT_SIZE}장 묶음을 하나씩 조합해 한 등급 위로 올려요 (가끔 두 등급, 확률표 참고). 묶음마다 따로 실패할 수 있고, 실패하면 그 묶음의 재료 ${CRAFT_FAIL_RETURN}장이 돌아와요. 줄을 누르면 그 카드는 이번에 빼요.</p>
          ${all.groups.length ? `<ul class="cf-bulk-list">${rows}</ul>` : '<p class="od-lead">지금 범위에는 조합할 묶음이 없어요.</p>'}
          ${
            heldBack
              ? `<button class="cf-bulk-wide ${this.bulkCraftWide ? 'on' : ''}" data-act="toggleBulkWide" aria-pressed="${this.bulkCraftWide}">희귀·영웅 등급과 ★★★ 이상 묶음 ${heldBack}개도 넣기<small>실패율이 9% 이상이거나 귀한 카드예요</small></button>`
              : ''
          }
          ${short ? `<p class="od-lead is-warn">골드가 ${short.toLocaleString()} 모자라요. 골드가 떨어지면 위에서부터 거기까지만 조합해요</p>` : ''}
        </div>
        <div class="hp-dock"><div class="hm-go">
          ${
            plan.total && this.save.gold < firstNeed
              ? `<button class="hp-go is-short" data-act="goSellCards">골드 ${firstNeed - this.save.gold} 부족 ›<small>카드 팔기</small></button>`
              : `<button class="hp-go" data-act="bulkCraftGo" ${plan.total ? '' : 'disabled'}>${plan.total}번 조합 <span>${pxIcon('gold', 15)} ${plan.gold.toLocaleString()}</span></button>`
          }
          <button class="hm-duel" data-act="cancelBulkCraft">취소</button>
        </div></div>
      </div>`;
  }

  /** Every craft's odds, by its lowest grade: five of one card, five of one grade, or mixed */
  private renderCraftOddsSheet(): string {
    const cell = (xs: { grade: Grade; pct: number }[]) => (xs.length ? xs.map(o => `<span class="g${o.grade}">${GRADE_NAMES[o.grade]} ${o.pct}%</span>`).join(' ') : '<span>—</span>');
    const rows = craftOddsTable()
      .map(r => `<tr><th class="g${r.minGrade}">${GRADE_NAMES[r.minGrade]}</th><td>${cell(r.same)}</td><td>${cell(r.oneGrade)}</td><td>${cell(r.mixed)}</td><td>${r.fail}%</td><td>${r.gold.toLocaleString()}~</td></tr>`)
      .join('');
    const w = CRAFT_STAR_WEIGHTS;
    // What the weights add up to over the whole box, as real shares
    const craftable = COLLECTIBLE_CARDS.filter(c => c.id !== 'd_stag');
    const totalW = craftable.reduce((n, c) => n + w[c.rarity], 0);
    const starShare = (['N', 'R', 'SR', 'UR'] as const)
      .map(r => `${rarityStarsLabel(r)} ${((craftable.filter(c => c.rarity === r).length * w[r] * 100) / totalW).toFixed(1)}%`)
      .join(' · ');
    return `
      <div class="modal-backdrop hero-pick odds-room cf-odds-room" role="dialog" aria-modal="true" aria-label="조합 확률">
        <div class="hp-top"><button class="hp-link od-x" data-act="closeCraftOdds" aria-label="조합 확률 닫기">닫기</button></div>
        <div class="od-body">
          <h2 class="cr-name">조합 확률</h2>
          ${CARD_KEY}
          <p class="od-lead">재료 ${CRAFT_SIZE}장 중 <b>가장 낮은 등급</b>이 기준이에요. 실패하면 카드는 나오지 않고 재료 ${CRAFT_FAIL_RETURN}장이 돌아오며, 골드는 써요. 전설 ${CRAFT_SIZE}장은 성공하면 <b>다른</b> 전설 카드로 바뀌어요.</p>
          <div class="cf-odds-table"><table><thead><tr><th>기준</th><th>같은 카드</th><th>같은 등급</th><th>섞음</th><th>실패</th><th>골드</th></tr></thead><tbody>${rows}</tbody></table></div>
          <h3>나오는 카드의 ★</h3>
          <p class="od-lead">같은 카드 ${CRAFT_SIZE}장이 아니면, 나올 수 있는 카드 중에서 ★에 따른 비중(카드 한 장마다 ★ ${w.N} · ★★ ${w.R} · ★★★ ${w.SR} · ★★★★ ${w.UR})으로 하나를 골라요. 조건 없이 섞으면 실제로는 ${starShare}로 나와요. 재료가 모두 같은 속성·진영이면 그 속성·진영 카드만 나오고, 모두 같은 종족이고 그 안에 나올 카드가 3종 이상이면 그 종족 생물만 나와요 (조합 화면에 따로 알려요).</p>
          <p class="od-lead">골드는 재료 카드의 ★에 따라 더 들 수 있어요. 성공한 경우의 확률에 실패 확률을 함께 넣고, 소수점 아래는 반올림해 합이 100%가 되게 적었어요(한 칸이 실제와 많아야 1%p 달라요).</p>
        </div>
        <div class="od-foot"><button class="hp-go" data-act="closeCraftOdds">확인</button></div>
      </div>`;
  }

  /** Element row plus the fold-out for ★ rarity, type and tribe. */
  /** Deck box: one filter button; sort, element and the other filters live in its panel */
  private renderDeckFilter(withSort = true): string {
    const open = this.deckFilterOpen;
    const sorts = { cost: '비용순', rarity: '별(★)순', grade: '홀로 등급순', name: '이름순' } as const;
    const picked = [
      this.elFilter !== 'all' ? ELEMENTS[this.elFilter].name : '',
      this.rarityFilter !== 'all' ? rarityStarsLabel(this.rarityFilter) : '',
      this.typeFilter !== 'all' ? TYPE_NAMES[this.typeFilter] : '',
      withSort && this.tierFilter !== 'all' ? `Lv.${this.tierFilter} 생물` : '',
      this.tribeFilter !== 'all' ? TRIBES[this.tribeFilter].name : '',
      this.gradeFilter !== 'all' ? GRADE_NAMES[this.gradeFilter] : '',
      withSort && this.deckAddableOnly ? '넣을 수 있는 것만' : '',
    ].filter(Boolean);
    const creaturesOnly = this.typeFilter === 'all' || this.typeFilter === 'creature';
    const chip = (on: boolean, attrs: string, label: string, cls = '') => `<button class="${cls} ${on ? 'on' : ''}" ${attrs} aria-pressed="${on}">${label}</button>`;
    const search =
      this.screen === 'deck' || this.screen === 'store'
        ? `<label class="dk-find"><span class="sr-only">${this.screen === 'deck' ? '카드 이름·효과·종족 검색' : '카드 이름 검색'}</span><input id="deck-card-search" type="search" enterkeyhint="search" autocomplete="off" placeholder="${this.screen === 'deck' ? '이름·효과·종족 검색' : '카드 이름 검색'}" value="${escapeAttr(this.deckSearchQuery)}" />${this.deckSearchQuery ? '<button class="dk-find-x" data-act="clearDeckSearch" aria-label="검색어 지우기">×</button>' : ''}</label>`
        : '';
    return `
          <div class="dk-fbar">
            ${search}
            <button class="dk-fbtn ${open || picked.length ? 'on' : ''}" data-act="toggleDeckFilter" aria-expanded="${open}" aria-label="${withSort ? `필터와 정렬, ${sorts[this.deckSortBy]}` : '필터'}${picked.length ? `, ${picked.join(', ')}` : ''}">
              ${LOBBY_ICONS.filter}<b>${withSort ? '필터 · 정렬' : '필터'}</b><small>${(withSort ? [sorts[this.deckSortBy], ...picked] : picked.length ? picked : ['전체 카드']).join(' · ')}</small>${picked.length ? `<i class="f-count" aria-hidden="true">${picked.length}</i>` : ''}
            </button>
            ${picked.length ? '<button class="hp-link dk-freset" data-act="resetDeckFilters">모두 풀기</button>' : ''}
          </div>
          ${picked.length && search ? `<p class="dk-fpicked"><span>걸린 조건: <b>${picked.join(' · ')}</b></span><button class="hp-link" data-act="resetDeckFilters">모두 풀기</button></p>` : ''}
          ${
            open
              ? `<div class="dk-more is-deck">
                  ${CARD_KEY}
                  ${withSort ? `<div aria-label="정렬"><em>정렬</em>${(Object.keys(sorts) as (keyof typeof sorts)[]).map(k => chip(this.deckSortBy === k, `data-deck-sort="${k}"`, sorts[k])).join('')}</div>` : ''}
                  ${this.screen === 'craft' ? `<div aria-label="정렬"><em>정렬</em>${chip(this.craftSort === 'book', 'data-craft-sort="book"', '도감순')}${chip(this.craftSort === 'spare', 'data-craft-sort="spare"', '남는 장 많은 순')}</div>` : ''}
                  ${this.screen === 'store' ? `<div aria-label="정렬"><em>정렬</em>${chip(this.storeSort === 'book', 'data-store-sort="book"', '도감순')}${chip(this.storeSort === 'price', 'data-store-sort="price"', '비싼 순')}${chip(this.storeSort === 'spare', 'data-store-sort="spare"', '많은 순')}</div>` : ''}
                  ${withSort ? `<div aria-label="보기"><em>보기</em>${chip(!this.deckAddableOnly, 'data-act="toggleDeckAddable"', '모든 카드')}${chip(this.deckAddableOnly, 'data-act="toggleDeckAddable"', '넣을 수 있는 것만')}</div>` : ''}
                  <div aria-label="속성"><em>속성</em>${chip(this.elFilter === 'all', 'data-el-filter="all"', '전체')}${ELEMENT_ORDER.map(el => chip(this.elFilter === el, `data-el-filter="${el}"`, `${pxElementIcon(el, 16)}<span>${ELEMENTS[el].name}</span>`, `is-el el-${el}`)).join('')}</div>
                  <div aria-label="홀로 등급"><em>홀로<br />등급</em>${chip(this.gradeFilter === 'all', 'data-grade-filter="all"', '전체')}${GRADES.map(g => chip(this.gradeFilter === g, `data-grade-filter="${g}"`, GRADE_NAMES[g], `g${g}`)).join('')}</div>
                  <div aria-label="별 (카드 체급)"><em>별</em>${(['all', 'N', 'R', 'SR', 'UR'] as const).map(r => chip(this.rarityFilter === r, `data-rarity-filter="${r}"`, r === 'all' ? '전체' : rarityStarsLabel(r))).join('')}</div>
                  <div aria-label="종류"><em>종류</em>${(['all', 'creature', 'spell', 'trap', 'land'] as const).map(t => chip(this.typeFilter === t, `data-type-filter="${t}"`, t === 'all' ? '전체' : TYPE_NAMES[t])).join('')}</div>
                  ${withSort && creaturesOnly ? `<div aria-label="생물 Lv"><em>생물 Lv</em>${(['all', 1, 2, 3] as const).map(t => chip(this.tierFilter === t, `data-tier-filter="${t}"`, t === 'all' ? '전체' : `Lv.${t}`)).join('')}</div>` : ''}
                  ${creaturesOnly ? `<div aria-label="종족"><em>종족</em>${chip(this.tribeFilter === 'all', 'data-tribe-filter="all"', '전체')}${(Object.keys(TRIBES) as Tribe[]).map(t => chip(this.tribeFilter === t, `data-tribe-filter="${t}"`, TRIBES[t].name)).join('')}</div>` : ''}
                  <div class="dk-more-foot"><button class="hm-duel" data-act="resetDeckFilters">모두 풀기</button><button class="hm-duel dk-more-close" data-act="toggleDeckFilter"${this.screen === 'deck' ? ` aria-label="닫고 카드 ${this.deckShownKinds}종 보기">${this.deckShownKinds}종 보기` : '>닫기'}</button></div>
                </div>`
              : ''
          }`;
  }

  /** The book, page by page: six places a page, so one element fills an open spread. Rewards come last. */
  private codexPages(): CodexPage[] {
    const pages: CodexPage[] = [];
    const per = codexPerPage();
    const keep = (c: CardDef) =>
      this.codexFilter === 'all' ? true : this.codexFilter === 'owned' ? isCardDiscovered(this.save, c.id) : !isCardDiscovered(this.save, c.id);
    for (const el of ELEMENT_ORDER) {
      const start = pages.length;
      const cards = COLLECTIBLE_CARDS.filter(c => c.el === el && keep(c));
      if (!cards.length) pages.push({ el, cards: [] });
      for (let i = 0; i < cards.length; i += per) pages.push({ el, cards: cards.slice(i, i + per) });
      // Two-page spreads: every chapter fills whole spreads, so no spread shows two chapters
      if (WIDE_BOOK?.matches && (pages.length - start) % 2) pages.push({ el, cards: [], end: true });
    }
    pages.push({ el: 'rewards', cards: [] });
    return pages;
  }

  /** Found cards around this one in book order, best grade held, for the detail popup's arrows: the last of a chapter steps on to the next */
  private codexNeighbors(cardId: string): { prev?: string; next?: string; pos: string } | undefined {
    const el = getCard(cardId).el;
    const best = (c: CardDef) => [...GRADES].reverse().map(g => withGrade(c.id, g)).find(id => (this.save.collection[id] ?? 0) > 0) ?? c.id;
    const book = ELEMENT_ORDER.flatMap(e => COLLECTIBLE_CARDS.filter(c => c.el === e && isCardDiscovered(this.save, c.id)));
    const at = book.findIndex(c => c.id === baseId(cardId));
    if (at < 0) return undefined;
    const chapter = book.filter(c => c.el === el);
    return {
      prev: at > 0 ? best(book[at - 1]) : undefined,
      next: at < book.length - 1 ? best(book[at + 1]) : undefined,
      pos: `${ELEMENTS[el].name} · 찾은 ${chapter.length}종 중 ${chapter.findIndex(c => c.id === baseId(cardId)) + 1}번째`,
    };
  }

  /** The page that holds this card in the current view, or -1 */
  private codexPageOf(cardId: string): number {
    return this.codexPages().findIndex(pg => pg.cards.some(c => c.id === baseId(cardId)));
  }

  private turnCodex(to: number): void {
    const last = this.codexPages().length - 1;
    const next = Math.max(0, Math.min(last, to));
    if (next === this.codexPage) return;
    sfx.play('move');
    this.codexTurn = next > this.codexPage ? 'next' : 'prev';
    this.codexPage = next;
    this.toastMsg = '';
    this.render();
    this.codexTurn = '';
  }

  /** Detail popup from the codex: an owned card leads to the deck, one held no more to summon and craft */
  /**
   * Places a card is only looked at (a reward to come, a pull just made, the summon cover, the candle or tower):
   * no road away from them, or the window under the card would close with it
   */
  private lookOnlyModalDock(): string | undefined {
    // The seventh day's boss, looked at from attendance: the one thing to do here is choose it
    if (this.missionModalOpen && this.missionSubTab === 'attendance' && this.modalCardId) {
      const base = baseId(this.modalCardId);
      if (BOSS_UR_CARDS.some(p => p.cardId === base)) {
        const got7 = (this.save.attendance?.daysClaimed ?? 0) >= 7;
        return base === this.day7BossChoice
          ? `<div class="hm-go"><button class="hp-go" disabled>${got7 ? '받은 보스예요' : '7일째에 받을 보스예요'}</button></div>`
          : `<div class="hm-go"><button class="hp-go" data-day7-boss="${base}">이 보스로 정하기</button></div>`;
      }
    }
    if (this.missionModalOpen || this.packReveal || this.dailyOpen || this.towerOpen || this.screen === 'shop') return '';
    return undefined;
  }

  private codexModalDock(id: string): string | undefined {
    if (this.screen !== 'collection') return undefined;
    const c = getCard(id);
    if (c.tokenOnly || baseId(id) === 'd_stag') return '';
    const held = GRADES.some(g => (this.save.collection[withGrade(id, g)] ?? 0) > 0);
    const locks = { shop: this.gateNote('shop'), craft: this.gateNote('craft') };
    if (!held || this.gateNote('deck')) return `<div class="hm-go">${gatedGoButtons(c.el, locks)}</div>`;
    const craft = locks.craft
      ? `<button class="hm-duel is-locked" data-goto-random-craft="${c.el}" aria-label="조합하기, ${locks.craft} 열림">${pxIcon('lock', 12)} 조합하기<small>${locks.craft}</small></button>`
      : `<button class="hm-duel" data-goto-random-craft="${c.el}">조합하기</button>`;
    return `<div class="hm-go"><button class="hp-go" data-codex-deck="${baseId(id)}">덱에서 보기</button>${craft}</div>`;
  }

  /** Codex: an open book on the shared stage. Found cards sit in their places, missing ones leave a gap. */
  private renderCollection(): string {
    const prog = getCollectionProgress(this.save);
    const found = COLLECTIBLE_CARDS.filter(c => isCardDiscovered(this.save, c.id));
    // First visit: everything found so far counts as seen, so only later finds are NEW
    let seen = this.codexSeenIds();
    if (!seen) {
      seen = new Set(found.map(c => c.id));
      this.saveCodexSeenIds(seen);
    }
    const fresh = new Set(found.filter(c => !seen!.has(c.id)).map(c => c.id));
    const stamped = new Set([...fresh, ...this.codexNewVisit]);
    const bestOf = (c: CardDef) => [...GRADES].reverse().map(g => withGrade(c.id, g)).find(id => (this.save.collection[id] ?? 0) > 0);

    const pages = this.codexPages();
    this.codexPage = Math.max(0, Math.min(this.codexPage, pages.length - 1));
    const spread = WIDE_BOOK?.matches ? 2 : 1;
    const per = codexPerPage();
    const cols = per === 5 ? 5 : 3;
    const at = spread === 2 ? this.codexPage - (this.codexPage % 2) : this.codexPage;
    const here = pages[this.codexPage];
    this.codexEl = here.el;
    const openEls = new Set(pages.slice(at, at + spread).map(pg => pg.el));
    // A NEW card counts as seen once its page is open; the stamp stays until the codex is left
    const shownNew = pages
      .slice(at, at + spread)
      .flatMap(pg => pg.cards)
      .filter(c => fresh.has(c.id));
    if (shownNew.length) {
      shownNew.forEach(c => {
        seen!.add(c.id);
        this.codexNewVisit.add(c.id);
      });
      this.saveCodexSeenIds(seen);
    }
    // New cards not on screen yet, and the first page that holds one
    const unseen = found.filter(c => fresh.has(c.id) && !this.codexNewVisit.has(c.id));
    const nextNewPage = this.codexFilter === 'missing' ? -1 : pages.findIndex(pg => pg.cards.some(c => unseen.some(u => u.id === c.id)));

    const chapterEl = here.el === 'rewards' ? null : here.el;
    const star = found
      .filter(c => c.type === 'creature' && (!chapterEl || c.el === chapterEl))
      .sort((x, y) => (y.tier ?? 1) - (x.tier ?? 1) || gradeOf(bestOf(y) ?? y.id) - gradeOf(bestOf(x) ?? x.id) || y.atk! + y.hp! - x.atk! - x.hp!)[0];
    const sceneEl = chapterEl ?? star?.el ?? 'neutral';

    const claimed = new Set(this.save.claimedMilestones ?? []);
    const rewards = COLLECTION_MILESTONES.map(ms => {
      const value = Math.min(getMilestoneProgressValue(ms, prog), ms.target);
      return { ms, value, done: claimed.has(ms.id), ready: !claimed.has(ms.id) && value >= ms.target };
    });
    const readyCount = rewards.filter(x => x.ready).length;
    const doneCount = rewards.filter(x => x.done).length;
    const next = rewards.find(x => !x.done && !x.ready && x.ms.kind === 'species');
    // The stag comes only at the story's end: a goal that needs it says so
    const findable = COLLECTIBLE_CARDS.filter(c => c.id !== 'd_stag' && !isCardDiscovered(this.save, c.id)).length;
    const needsEnding = Boolean(next) && next!.ms.target - next!.value > findable;
    const goal = next
      ? `${next.ms.target - next.value}종 더 모으면 ${next.ms.rewardGold.toLocaleString()}골드${next.ms.bonusCardId ? `와 ${getCard(next.ms.bonusCardId).name}${isCardDiscovered(this.save, next.ms.bonusCardId) ? ' 한\u00a0장\u00a0더' : ''}` : ''}${needsEnding ? ' · 마지막 1종은 이야기 끝에서 만나요' : ''}`
      : '모든 카드를 모았어요';
    // A reward waiting comes before the next goal; new cards off screen get a jump
    const newJump =
      nextNewPage >= 0 && unseen.length
        ? `<button class="cx-newjump" data-codex-page="${nextNewPage}">새 카드 ${unseen.length}장 <b>›</b></button>`
        : '';
    const status = this.toastMsg
      ? this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '')
      : `<span class="cx-goal">${readyCount && here.el !== 'rewards' ? `받을 보상 ${readyCount}개가 있어요` : goal}</span>${newJump}`;

    const slot = (c: CardDef): string => {
      const no = CODEX_NO_MAP.get(c.id) ?? 1;
      const tag = `No.${String(no).padStart(2, '0')}`;
      if (!isCardDiscovered(this.save, c.id)) {
        const from = cardSourceShort(c);
        const regionCard = c.rarity !== 'UR' && baseId(c.id) !== 'd_stag';
        const fromOpen = regionCard && isRegionUnlocked(this.save, REGION_OF_EL[c.el], false).unlocked;
        return `<button class="bk-slot is-empty" data-inspect-mystery="${c.id}" data-codex-no="${no}" aria-label="${tag}, 아직 못 찾은 ${rarityStarsLabel(c.rarity)} 카드, ${from}에서 나와요"><span>${c.type === 'creature' ? `<i class="bk-sil" aria-hidden="true">${renderCharacterSpriteHtml(c.motif, false, true)}</i>` : '?'}<em class="bk-stars" aria-hidden="true">${'★'.repeat(RARITY_STAR_COUNTS[c.rarity])}</em></span><small><i class="bk-n">${tag}</i>${this.codexFilter === 'missing' ? `<b class="bk-from ${fromOpen ? 'is-open' : ''}">${from}</b>` : ''}</small></button>`;
      }
      const total = GRADES.reduce((n, g) => n + (this.save.collection[withGrade(c.id, g)] ?? 0), 0);
      const locked = GRADES.some(g => isCardLocked(this.save, withGrade(c.id, g)));
      const isNew = stamped.has(c.id);
      const best = bestOf(c);
      return `<button class="bk-slot ${total ? '' : 'is-gone'} ${isNew ? 'is-new' : ''}" data-inspect-card="${best ?? c.id}" data-codex-seen="${c.id}" aria-label="${tag} ${c.name}${isNew ? ', 새 카드' : ''}, ${total ? `${GRADE_NAMES[gradeOf(best!)]}까지, ${total}장 보유` : '지금은 없음'}${locked ? ', 잠금' : ''}">${isNew ? NEW_STAMP : ''}${renderCardMiniHtml(best ?? c.id)}<small><b class="bk-name">${c.name}</b><span class="bk-meta"><i class="bk-n">${tag}</i>${total ? `×${total}${locked ? ` ${pxIcon('lock', 10)}` : ''}` : '없음'}</span></small></button>`;
    };

    const rewardRows = rewards
      .slice()
      .sort((x, y) => Number(y.ready) - Number(x.ready) || Number(x.done) - Number(y.done))
      .map(({ ms, value, done, ready: can }) => {
        const card = ms.bonusCardId ? getCard(ms.bonusCardId) : null;
        return `
          <li class="${done ? 'is-done' : can ? 'is-ready' : ''}">
            ${card ? renderDeckCardHtml(card, 1) : ''}
            <div><b>${milestoneGoalLabel(ms)}</b><p>${ms.rewardGold.toLocaleString()}골드${card ? `, ${card.name} (${GRADE_NAMES[gradeOf(card.id)]})` : ''}</p>${done ? '' : `<span class="bk-bar"><i style="width:${(value / ms.target) * 100}%"></i></span>`}</div>
            ${done ? '<em class="bk-got">✓ 받음</em>' : can ? `<button data-claim-ms="${ms.id}">받기</button>` : `<em>${value}/${ms.target}</em>`}
          </li>`;
      })
      .join('');

    // Link to the chapter after page i, with what is left there in the words of the view
    const nextChapter = (i: number): string => {
      const to = pages.findIndex((p, k) => k > i && p.el !== pages[i].el);
      if (to < 0) return '';
      const el = pages[to].el;
      if (el === 'rewards') return `<button class="bk-nextch" data-codex-page="${to}"><img class="px-ui-ic" src="./assets/ui/icons/reward_medal.png" width="16" height="16" alt="" draggable="false" /><span>수집 보상 보기</span><b>›</b></button>`;
      const of = COLLECTIBLE_CARDS.filter(c => c.el === el);
      const got = of.filter(c => isCardDiscovered(this.save, c.id)).length;
      const say = this.codexFilter === 'owned' ? `찾은 ${got}종` : got === of.length ? '모두 모음' : `${of.length - got}종 못 찾음`;
      return `<button class="bk-nextch" data-codex-page="${to}">${pxElementIcon(el, 14)}<span>다음 장 · ${ELEMENTS[el].name} ${say}</span><b>›</b></button>`;
    };

    const page = (i: number): string => {
      const pg = pages[i];
      if (!pg) return '<div class="bk-page is-blank"></div>';
      if (pg.el === 'rewards') {
        return `<div class="bk-page is-rewards"><header><h3>수집 보상</h3><p>${doneCount} / ${rewards.length} 받음</p></header><ul class="bk-rewards">${rewardRows}</ul></div>`;
      }
      const all = COLLECTIBLE_CARDS.filter(c => c.el === pg.el);
      const have = all.filter(c => isCardDiscovered(this.save, c.id)).length;
      const chapter = pages.map((p, k) => ({ p, k })).filter(x => x.p.el === pg.el && !x.p.end);
      const nth = chapter.findIndex(x => x.k === i) + 1;
      // One chapter across both pages: the right page carries on without repeating the title
      const rightHalf = spread === 2 && i > at && pages[at].el === pg.el;
      if (pg.end) {
        const missing = all.filter(c => !isCardDiscovered(this.save, c.id));
        // Each found card counts once, at the best grade held; found cards held no more get their own chip
        const chips = GRADES.map(g => ({
          cls: `g${g}`,
          n: all.filter(c => {
            const b = bestOf(c);
            return Boolean(b) && gradeOf(b!) === g;
          }).length,
          label: GRADE_NAMES[g] as string,
        }));
        const gone = all.filter(c => isCardDiscovered(this.save, c.id) && !bestOf(c)).length;
        if (gone) chips.push({ cls: 'is-gone', n: gone, label: '지금 없음' });
        // Lands first, then boss, summon, craft, the story's end: the order the clue window uses
        const rank = (p: string) => ['보스', '소환', '조합', '이야기 끝'].indexOf(p);
        const places = [...new Set(missing.flatMap(c => cardSourcePlaces(c)))].sort((x, y) => rank(x) - rank(y));
        return `
        <div class="bk-page is-end">
          <header><h3></h3><p></p></header>
          <div class="bk-end">
            ${pxElementIcon(pg.el, 48)}
            <b>${ELEMENTS[pg.el].name} 장 끝</b>
            <p>${have} / ${all.length}종 찾았어요</p>
            <small class="bk-end-cap">카드마다 가진 가장 높은 등급</small><span class="bk-end-bar"><i style="width:${(have / all.length) * 100}%"></i></span>
            <ul class="bk-end-grades" style="grid-template-columns:repeat(${chips.length},1fr)" aria-label="카드마다 가진 가장 높은 등급">${chips.map(x => `<li class="${x.cls}"><b>${x.n}</b><small>${x.label}</small></li>`).join('')}</ul>
            ${
              missing.length
                ? `<p class="bk-end-sub">못 찾은 ${missing.length}종은 ${places.join(', ')}에서 나와요</p>`
                : '<p class="bk-end-sub is-done">이 장을 모두 모았어요</p>'
            }
            ${nextChapter(i)}
          </div>
          <footer></footer>
        </div>`;
      }
      const empty = !pg.cards.length
        ? `<p class="bk-none">${this.codexFilter === 'missing' ? `${ELEMENTS[pg.el].name} 카드는 모두 찾았어요` : `아직 찾은 ${ELEMENTS[pg.el].name} 카드가 없어요`}</p>`
        : '';
      // The last page of a filtered chapter: when a row is free, the way to the next chapter sits in it
      const roomBelow = Math.ceil(pg.cards.length / cols) < per / cols;
      return `
        <div class="bk-page">
          <header class="${rightHalf ? 'is-cont' : ''}">${rightHalf ? `<h3>${ELEMENTS[pg.el].name} <small>이어서</small></h3><p></p>` : `<h3>${ELEMENTS[pg.el].name}</h3><p>${this.codexFilter === 'missing' ? `${all.length - have}종 못 찾음 · ${have}/${all.length}` : this.codexFilter === 'owned' ? `찾은 ${have}종` : `${have} / ${all.length}`}${this.codexFilter === 'missing' ? '' : `<span class="bk-hbar"><i style="width:${(have / all.length) * 100}%"></i></span>`}</p>`}</header>
          <div class="bk-slots">${empty || pg.cards.map(slot).join('')}</div>
          ${this.codexFilter !== 'all' && spread === 1 && roomBelow && nth === chapter.length ? nextChapter(i) : ''}
          <footer>${chapter.length > 1 ? `${nth} / ${chapter.length}` : ''}</footer>
        </div>`;
    };

    const tab = (el: CodexPage['el'], label: string, icon: string): string => {
      const first = pages.findIndex(pg => pg.el === el);
      const of = el === 'rewards' ? null : COLLECTIBLE_CARDS.filter(c => c.el === el);
      const got = of ? of.filter(c => isCardDiscovered(this.save, c.id)).length : 0;
      const full = of ? got === of.length : false;
      const hasNew = of ? of.some(c => unseen.some(u => u.id === c.id)) : false;
      const sub = of ? (full ? '✓' : `${got}/${of.length}`) : '';
      const on = here.el === el;
      return `<button role="tab" id="cx-tab-${el}" tabindex="${on ? 0 : -1}" aria-controls="codex-book" aria-selected="${on}" class="el-${el} ${openEls.has(el) ? 'on' : ''} ${full ? 'is-complete' : ''}" data-codex-page="${first}" aria-label="${label}${of ? `, ${got} / ${of.length}${full ? ', 다 모음' : ''}${hasNew ? ', 새 카드 있음' : ''}` : readyCount ? `, 받을 보상 ${readyCount}개` : ''}" title="${label}">${icon}<small><b>${label}</b> ${sub}</small>${!of && readyCount ? `<i class="bk-badge">${readyCount}</i>` : hasNew ? '<i class="hm-dot"></i>' : ''}</button>`;
    };

    // Footer: a reward waiting first, then the way to a missing card's land, then summon, or the story while summon is shut
    const shopGate = this.gateNote('shop');
    const craftGate = this.gateNote('craft');
    const regionGo = (el: ElementType) =>
      el === 'neutral'
        ? '<button class="hp-go" data-goto-region-el="neutral">월드맵 가기</button>'
        : `<button class="hp-go" data-goto-region-el="${el}">${getWorldRegion(REGION_OF_EL[el]).name} 가기${isRegionUnlocked(this.save, REGION_OF_EL[el], false).unlocked ? '' : ` ${pxIcon('lock', 14)}`}</button>`;
    const primary = readyCount
      ? `<button class="hp-go" data-act="claimAllMs">보상 받기${readyCount > 1 ? ` (${readyCount})` : ''}</button>`
      : this.codexFilter === 'missing' && chapterEl
        ? regionGo(chapterEl)
        : shopGate
          ? '<button class="hp-go" data-nav="stages" data-continue-road="1">이어하기</button>'
          : '<button class="hp-go" data-goto-shop="1">소환하러 가기</button>';

    const filterRow = this.codexFindOpen
      ? `<form class="cx-find" role="search" aria-label="찾은 카드 이름으로 검색"><input id="codex-find" type="search" enterkeyhint="search" autocomplete="off" placeholder="찾은 카드 이름" aria-label="찾은 카드 이름" value="${escapeAttr(this.codexFindQuery)}" /><button type="submit">검색</button><button type="button" data-act="closeCodexFind">닫기</button></form>${
          this.codexFindHits.length
            ? `<div class="cx-hits" role="group" aria-label="검색 결과 ${this.codexFindHits.length}종"><p class="cx-hits-n" aria-hidden="true">${this.codexFindHits.length}종 · 골라 주세요</p>${this.codexFindHits.map(id => `<button data-codex-hit="${id}">${getCard(id).name}<small>${ELEMENTS[getCard(id).el].name} · ${rarityStarsLabel(getCard(id).rarity)}</small></button>`).join('')}</div>`
            : ''
        }`
      : here.el === 'rewards'
        ? `<p class="cx-rsum">${readyCount ? `받을 보상 <b>${readyCount}</b>개 · ` : ''}${goal}</p>`
        : `<div class="cx-filter" role="group" aria-label="보기">
              ${(
                [
                  ['all', '전체'],
                  ['owned', '찾은 것'],
                  ['missing', '못 찾은 것'],
                ] as const
              )
                .map(([id, label]) => `<button class="${this.codexFilter === id ? 'on' : ''}" data-codex-filter="${id}" aria-pressed="${this.codexFilter === id}">${label}</button>`)
                .join('')}
              <button class="cx-findbtn" data-act="openCodexFind" aria-label="찾은 카드 이름으로 검색">검색</button>
            </div>`;

    return `
      <div class="screen deck-screen codex-screen el-${sceneEl}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${sceneEl}_tall.png');--wide:url('${ASSET}scenes/${sceneEl}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="모은 정도">
          ${this.appBar('도감')}
          ${
            star
              ? `<button class="dk-hero cx-star ${bossScene(star.motif) ? 'is-giant' : ''}" data-inspect-card="${bestOf(star) ?? star.id}" aria-label="${star.name} 자세히 보기"><i class="hp-light"></i><i class="hp-shadow"></i>${renderCharacterSpriteHtml(star.motif, true)}</button>`
              : '<div class="dk-hero"></div>'
          }
          <div class="dk-title">
            <p class="dk-count cx-total" aria-label="모은 카드 ${found.length}종, 전체 ${COLLECTIBLE_CARDS.length}종"><b>${found.length}</b> / ${COLLECTIBLE_CARDS.length}종 모음</p>
            ${filterRow}
          </div>
          ${here.el === 'rewards' && !this.toastMsg ? '' : `<p class="dk-status" ${this.toastMsg ? 'role="status"' : ''}>${status}</p>`}
        </section>

        <section class="dk-box bk" aria-label="도감 책" data-codex-swipe="1">
          <div class="bk-tabs" role="tablist" aria-label="장 고르기">
            ${ELEMENT_ORDER.map(el => tab(el, ELEMENTS[el].name, pxElementIcon(el, 16))).join('')}
            ${tab('rewards', '보상', '<img class="px-ui-ic" src="./assets/ui/icons/reward_medal.png" width="16" height="16" alt="" draggable="false" />')}
          </div>
          <div class="bk-cover" id="codex-book" role="tabpanel" aria-labelledby="cx-tab-${here.el}">
            <div class="bk-spread ${this.codexTurn ? `turn-${this.codexTurn}` : ''}">
              ${Array.from({ length: spread }, (_, k) => page(at + k)).join('')}
            </div>
            ${at > 0 ? `<button class="bk-turn is-prev" id="cx-turn-prev" data-codex-page="${at - spread}" aria-label="앞 쪽, 지금 ${at + 1}쪽, 전체 ${pages.length}쪽">${LOBBY_ICONS.chevron}</button>` : ''}
            ${
              at + spread < pages.length
                ? (() => {
                    const to = pages[at + spread];
                    const newChapter = to.el !== pages[at + spread - 1].el;
                    const toName = to.el === 'rewards' ? '보상' : ELEMENTS[to.el].name;
                    return `<button class="bk-turn is-next ${newChapter ? 'is-chapter' : ''}" id="cx-turn-next" data-codex-page="${at + spread}" aria-label="${newChapter ? `다음 장, ${toName}` : `다음 쪽, 지금 ${at + 1}쪽, 전체 ${pages.length}쪽`}">${newChapter ? (to.el === 'rewards' ? '<img class="px-ui-ic" src="./assets/ui/icons/reward_medal.png" width="14" height="14" alt="" draggable="false" />' : pxElementIcon(to.el, 14)) : ''}${LOBBY_ICONS.chevron}</button>`;
                  })()
                : ''
            }
          </div>
        </section>

        <div class="dk-foot hm-go">
          ${primary}
          <button class="hm-duel ${craftGate ? 'is-locked' : ''}" data-goto-random-craft="${chapterEl ?? 'all'}"${craftGate ? ` aria-label="조합하기, ${craftGate} 열림"` : ''}>${craftGate ? `${pxIcon('lock', 12)} 조합하기<small>${craftGate}</small>` : '조합하기'}</button>
        </div>
      </div>
    `;
  }

  /** Rules, one idea a page, acted out by the game's own figures. */
  private renderGuide(): string {
    const who = (id: string, flip = false) => renderCharacterSpriteHtml(getCard(id).motif, flip);
    /** Figure standing on a tile; x and y are percent of the picture */
    const stand = (art: string, x: number, y: number, label = '', cls = '') =>
      `<div class="ru-one ${cls}" style="left:${x}%;top:${y}%"><i></i>${art}${label ? `<b>${label}</b>` : ''}</div>`;
    const arrow = (x: number, y: number, turn = 0, cls = '') => `<i class="ru-arrow ${cls}" style="left:${x}%;top:${y}%;--t:${turn}deg"></i>`;
    const hero = renderCharacterSpriteHtml(MASTERS[getActiveDeck(this.save).masterId].motif);
    const el = (e: ElementType, x: number, y: number) => `<div class="ru-el el-${e}" style="left:${x}%;top:${y}%">${pxElementIcon(e, 48)}<b>${ELEMENTS[e].name}</b></div>`;
    const face = (id: string) => renderCardFace(getCard(id));
    const tribeArt: Record<Tribe, [string, string]> = {
      dragon: ['f_dragon', '공격력 +1. 더 부르면 상대에게 피해 2'],
      knight: ['l_paladin', '공격력 +1. 앞줄은 피해 1 덜 받기'],
      undead: ['d_skeleton', '공격력 +1(토큰 제외). 내 언데드가 쓰러질 때 다른 언데드가 남아 있으면 나는 체력 +1, 상대는 -1 (차례마다 2번까지)'],
      beast: ['f_wolf', '공격력 +1. 새로 나온 야수는 바로 공격'],
      spirit: ['l_wisp', '내 차례마다 정령들과 주인공 체력 +1'],
      arcane: ['f_mage', '마법을 쓰면 적 하나에게 피해 2, 결계 +1'],
    };

    const pages = [
      {
        title: '상대 체력을 0으로',
        text: `차례마다 소울이 늘어나요. 소울로 카드를 내고, 빛나는 캐릭터를 적에게 끌어다 놓거나, 캐릭터가 선 바닥 칸을 눌러 고른 뒤 적을 눌러 공격하세요. 카드를 누르면 크게 보여요.`,
        art: `${stand(hero, 24, 72, `${pxIcon('heart', 20)} 40`)}${arrow(50, 54, -12)}${stand(renderCharacterSpriteHtml(MASTERS.nox.motif, true), 76, 60, `${pxIcon('heart', 20)} 0`, 'is-foe is-hit')}`,
      },
      {
        title: '앞줄이 뒤를 지켜요',
        text: '바로 앞에 생물이 있으면 뒤에 있는 주인공은 맞지 않아요. 활을 쏘거나 나는 생물은 뒷줄에서도 공격할 수 있어요.',
        art: `${stand(hero, 17, 80, '뒷줄')}${stand(who('l_paladin'), 45, 66, '앞줄')}${arrow(64, 50, 168, 'is-bad')}${stand(who('d_skeleton', true), 83, 50, '', 'is-foe')}`,
      },
      {
        title: '센 생물은 제물이 필요해요',
        text: 'Lv.1은 소울만 있으면 나와요. Lv.2는 내 생물 하나, Lv.3(보스 카드)은 셋을 바쳐요. Lv.2는 제물 둘로 쳐요. 바칠 생물이 없으면 소울을 더 내고 빈 칸에 불러요: Lv.2는 +2, Lv.3은 +6.',
        art: `${stand(who('f_imp'), 13, 82, 'Lv.1')}${arrow(26, 68, -14)}${stand(who('f_knight'), 39, 72, 'Lv.2')}${arrow(53, 56, -14)}${stand(who('f_dragon'), 77, 78, 'Lv.3', 'is-giant')}`,
      },
      {
        title: '약점을 때리면 1.5배',
        text: '화염은 대지에, 대지는 냉기에, 냉기는 화염에 강해요. 성광과 어둠은 서로에게 강해요.',
        art: `${el('fire', 30, 20)}${el('forest', 50, 62)}${el('water', 12, 62)}${arrow(43, 41, 60)}${arrow(31, 66, 180)}${arrow(18, 41, -60)}${el('light', 80, 20)}${el('dark', 80, 66)}${arrow(80, 44, 90, 'is-both')}`,
      },
      {
        title: '마법, 함정, 땅',
        text: `마법은 바로 써요. 함정은 ${RULES.maxTraps}장까지 몰래 놓아 두면 저절로 터져요. 땅을 깔면 같은 속성인 내 생물이 강해져요.`,
        art: `<div class="ru-cards">${face('f_fireball')}${face('l_trap_mirror')}${face('f_land')}</div>`,
      },
      {
        title: '차례마다 한 번은 무료',
        text: '내 생물의 자리를 한 번 옮기고, 손에 든 카드를 한 장 바꿀 수 있어요. 소울은 들지 않아요.',
        art: `${stand(who('g_golem'), 20, 78)}${arrow(38, 62, 0, 'is-both')}${stand(who('g_archer'), 56, 78)}<div class="ru-swap">${face('n_elixir')}</div>`,
      },
      {
        title: '같은 종족이 둘이면 강해져요',
        text: '',
        art: `<ul class="ru-tribes">${(Object.keys(TRIBES) as Tribe[])
          .map(t => `<li>${renderFaceHtml(getCard(tribeArt[t][0]).motif, getCard(tribeArt[t][0]).el)}<p><b>${TRIBES[t].name}</b>${tribeArt[t][1]}</p></li>`)
          .join('')}</ul>`,
      },
      {
        title: '등급이 높을수록 강해요',
        text: '같은 카드라도 등급이 다섯 가지예요. 다섯 장을 조합하면 더 높은 등급이 나올 수 있어요.',
        art: `<div class="ru-grades">${GRADES.map(g => `<span class="g${g}">${renderCardFace(getCard(withGrade('l_valkyrie', g)))}<b>${GRADE_NAMES[g]}</b></span>`).join('')}</div>`,
      },
      {
        title: '주인공의 기술과 결전 기술',
        text: '',
        art: (() => {
          const me = MASTERS[getActiveDeck(this.save).masterId];
          const nm = me.name.split(' ').pop() ?? me.name;
          return `<ul class="ru-tips">
          <li>${pxIcon('mana', 30)}<p><b>기술 · 차례마다 한 번</b>${josa(nm, '은', '는')} 소울 ${me.skillCost}로 「${me.skillName}」${josa(me.skillName, '을', '를').slice(me.skillName.length)} 써요. ${me.skillDesc}</p></li>
          <li>${pxIcon('crown', 30)}<p><b>결전 기술 · 전투마다 한 번</b>카드를 내고, 공격하고, 맞을수록 게이지가 차요. 가득 차거나 체력이 절반 이하가 되면 「${me.ultName}」: ${me.ultDesc}. 버튼을 한 번 눌러 고르고, 한 번 더 눌러야 써요</p></li>
          <li>${pxIcon('helm', 30)}<p><b>장비</b>모자·등 장식·발밑 문양을 끼우면 주인공이 강해져요. 홈의 장비에서 바꿔요.</p></li>
        </ul>`;
        })(),
      },
      {
        title: '알아 두면 좋아요',
        text: '',
        art: `<ul class="ru-tips">
          <li>${pxIcon('card', 30)}<p><b>덱은 ${MAX_DECK_SIZE}장</b>Lv.1 생물 ${MIN_LV1_CREATURES}장 이상. 같은 카드는 등급과 상관없이 ${MAX_COPIES}장까지</p></li>
          <li>${pxIcon('skull', 30)}<p><b>카드가 다 떨어지면</b>차례마다 체력이 점점 더 많이 줄어요</p></li>
          <li>${pxIcon('fire', 30)}<p><b>${RULES.overheatTurn}라운드부터 붕괴</b>양쪽 주인공 모두 차례마다 체력 1씩 줄어요</p></li>
          <li>${pxIcon('heart', 30)}<p><b>${RULES.maxTurns}라운드가 지나면</b>남은 체력의 비율이 높은 쪽이 이겨요</p></li>
          <li>${pxIcon('crown', 30)}<p><b>보스는 반쯤 다치면</b>분노해서 더 세져요</p></li>
        </ul>`,
      },
    ];
    const at = Math.min(this.rulePage, pages.length - 1);
    const pg = pages[at];
    const last = at === pages.length - 1;

    return `
      <div class="screen sm-screen ru-screen el-light">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/drill_tall.png');--wide:url('${ASSET}scenes/drill_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          ${this.guideFromSettings ? '<button class="hp-link ab-back" data-act="guideBack" aria-label="설정으로 돌아가기">설정</button>' : '<button class="hp-link" data-nav="home">홈</button>'}
          <button class="hp-link ru-toc-btn" data-act="toggleRuleToc" aria-expanded="${this.ruleToc}">${this.ruleToc ? '닫기' : `목차 · ${at + 1} / ${pages.length}`}</button>
        </div>
        ${
          this.ruleToc
            ? `<nav class="hp-figure ru-toc" aria-label="목차"><h2 class="cr-name ru-toc-title">목차</h2><ol>${pages.map((x, i) => `<li><button class="${i === at ? 'on' : ''}" data-rule-page="${i}" ${i === at ? 'aria-current="page"' : ''}><i>${i + 1}</i>${x.title}</button></li>`).join('')}</ol></nav>`
            : `<div class="hp-figure ru-figure"><div class="ru-art">${pg.art}</div></div>
        <div class="hp-copy">
          <h2 class="cr-name">${pg.title}</h2>
          ${pg.text ? `<p class="cr-desc">${pg.text}</p>` : ''}
        </div>`
        }
        <div class="hp-dock">
          <div class="ru-dots" role="group" aria-label="쪽" ${this.ruleToc ? 'hidden' : ''}>${pages.map((x, i) => `<button class="${i === at ? 'on' : ''}" data-rule-page="${i}" aria-label="${i + 1}쪽, ${x.title}" ${i === at ? 'aria-current="page"' : ''}></button>`).join('')}</div>
          <div class="hm-go is-pager" ${this.ruleToc ? 'hidden' : ''}>
            <button class="hm-duel" ${at ? `data-rule-page="${at - 1}"` : 'disabled'}>이전</button>
            ${last ? '<button class="hp-go" data-nav="stages">싸우러 가기</button>' : `<button class="hp-go" data-rule-page="${at + 1}">다음</button>`}
          </div>
        </div>
      </div>
    `;
  }

  /** One line of what is left to do today: the candle, today's missions and the next tower floor */
  /** The region the road continues in: the first open one with a gate still to clear */
  private roadRegion() {
    // Follows the mode being played, so 검은 촛불 never sends the player to a region that is still shut there
    return pickRoadRegion(this.save, this.isHardWorld());
  }

  /** Opens the gear room the same way from every door: this hero, the first empty slot (or the hat), nothing pending */
  private openEquipRoom() {
    const mid = getActiveDeck(this.save).masterId;
    const worn = getMasterEquippedIds(this.save, mid);
    this.equipMasterId = mid;
    this.equipSlotTab = (['head', 'armor', 'weapon'] as const).find(sl => !worn[sl]) ?? 'head';
    this.equipStyleTab = false;
    this.equipTries = {};
    this.equipUpAsk = null;
    this.equipUseAsk = false;
    this.toastMsg = '';
    this.equipModalOpen = true;
  }

  /** Gear room: the hero fills the screen; three worn slots and the tactical style sit in one row above the pieces. */
  private renderEquipModal(): string {
    if (!this.equipModalOpen) return '';
    const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
    const m = MASTERS[mid];
    const heroName = m.name.split(' ').pop() ?? m.name;
    const slot = this.equipSlotTab;
    const styleTab = this.equipStyleTab;
    const worn = getMasterEquippedIds(this.save, mid);
    // '' is an empty slot
    const shownId = this.equipTries[slot] ?? worn[slot];
    const def = findEquipDef(shownId);
    const owned = (id: string) => isEquipOwned(this.save, mid, id);
    const tierKey = `${slot}Tier` as 'headTier' | 'armorTier' | 'weaponTier';

    // Numbers & set effect now vs with the piece being looked at
    const trying = { ...worn, ...this.equipTries };
    const tried = Object.values(this.equipTries).filter(id => !isEquipOwned(this.save, mid, id));
    const now = resolveMasterEquipBonus(this.save, mid);
    const next = resolveMasterEquipBonus(
      { ...this.save, masterEquip: { ...(this.save.masterEquip ?? DEFAULT_MASTER_EQUIP), [mid]: trying } },
      mid
    );
    const stat = (label: string, base: number, a: number, b: number) =>
      `<div><dt>${label}</dt><dd>${base + b}${b === a ? '' : `<em class="${b > a ? 'up' : 'down'}">${b > a ? '+' : ''}${b - a}</em>`}</dd></div>`;

    const shownTier = def ? equipTierOf(this.save, mid, shownId) : 1;
    const upPrice = def && owned(shownId) ? nextEquipTierPrice(this.save, mid, shownId) : null;
    // While 강화 waits for its second tap, the hero already wears the next look
    const asking = Boolean(def) && this.equipUpAsk === shownId && upPrice !== null;
    const look = { ...trying, ...equipLookTiers(this.save, mid, trying) };
    if (asking) look[tierKey] = (shownTier + 1) as EquipTier;
    const pic = heroPicture(mid, look);
    const figure = pic
      ? `<img class="px-sprite" src="${pic.url}" alt="" draggable="false" style="--nh:${pic.height};translate:0 ${(pic.below * 100).toFixed(2)}%" />`
      : renderCharacterSpriteHtml(m.motif);

    const lv = heroLevel(this.save, mid);
    const styleBOpen = isStyleBUnlocked(this.save, mid);
    const royalOpen = isRoyalSwapUnlocked(this.save, mid);
    const activeDeck = getActiveDeck(this.save);
    const eqDeckIdx = activeDeck.masterId === mid ? this.save.activeDeckIdx : this.save.decks.findIndex(d => d.masterId === mid);
    const styleDeckAttr = eqDeckIdx >= 0 ? ` data-style-deck="${eqDeckIdx}"` : '';
    const curStyle: MasterStyle = styleBOpen ? getMasterStyle(this.save, mid, eqDeckIdx >= 0 ? eqDeckIdx : undefined) : 'A';

    const isWorn = Boolean(def) && worn[slot] === shownId;
    const gold = this.save.gold;
    const price = (n: number) => `${pxIcon('gold', 15)} ${n.toLocaleString()}`;
    // Nothing picked yet: the button's place is kept, so the list and the hero stay where they are at the first tap
    const main = !def
      ? '<button class="hp-go gr-pick-first" disabled>장비를 하나 골라 보세요</button>'
      : !owned(shownId)
        ? `<button class="hp-go ${gold < def.unlockGold ? 'is-short' : ''} ${this.equipUpAsk === `buy:${shownId}` ? 'is-ask' : ''}" data-unlock-equip="${shownId}">${this.equipUpAsk === `buy:${shownId}` ? '한 번 더 눌러 사기' : '사서 입기'} <span>${price(def.unlockGold)}</span></button>`
        : isWorn
          ? `<button class="hp-link gr-unequip" data-unequip="${slot}">벗기</button>`
          : `<button class="hp-go" data-try-gear="${shownId}">입기</button>`;
    const nextTierName = upPrice === null ? '' : EQUIP_TIER_NAMES[(shownTier + 1) as EquipTier];
    const upgrade =
      upPrice === null
        ? ''
        : `<button class="hm-duel gr-up ${asking ? 'is-ask' : ''} ${gold < upPrice ? 'is-short' : ''}" data-upgrade-equip="${shownId}">${asking ? '한 번 더 누르면 강화' : `겉모습 강화: ${nextTierName}`}<small>${price(upPrice)} · 성공 ${EQUIP_UP_PCT[(shownTier + 1) as 2 | 3]}%</small></button>`;
    const allCost = tried.reduce((n, id) => n + (findEquipDef(id)?.unlockGold ?? 0), 0);
    const buyAll =
      tried.length < 2
        ? ''
        : `<button class="hm-duel gr-up ${this.equipUpAsk === 'buy:all' ? 'is-ask' : ''} ${gold < allCost ? 'is-short' : ''}" data-buy-tried="1">${this.equipUpAsk === 'buy:all' ? '한 번 더 눌러 사기' : `입어 본 ${tried.length}개 모두 사기`}<small>${price(allCost)}</small></button>`;
    const bossFor = def && !owned(shownId) ? ALL_WORLD_STAGES.find((st: { bossRewardEquipId?: string; id: string; name: string }) => st.bossRewardEquipId === shownId && !(this.save.clearedStages ?? []).includes(st.id)) : undefined;
    const note = !def || !owned(shownId) ? `<p class="gr-note">${bossFor ? `${bossFor.name} 첫 승리 때 무료 · ` : ''}산 장비는 ${heroName}만 입어요</p>` : upPrice !== null ? '<p class="gr-note">능력은 그대로예요 · 실패하면 골드만 써요</p>' : '';

    // The set effect: what is on now, and what it becomes with this piece
    const setName = (b: MasterEquipBonus) => b.setBonusTitle ?? '세트 효과 없음';
    const setChanged = (now.setBonusTitle ?? '') !== (next.setBonusTitle ?? '');
    // Only the lines that really go away count as lost (a 3-set dropping to its 2-set keeps the 2-set line)
    const lostLines = setChanged ? lostSetLines(now, next) : [];
    const setLost = lostLines.length > 0;
    const setTone = !setChanged ? '' : (next.setCount ?? 0) > (now.setCount ?? 0) ? 'up' : (next.setCount ?? 0) < (now.setCount ?? 0) || !next.setBonusTitle ? 'down' : 'side';
    const setElInfo = def ? EQUIP_SET_RESONANCES[def.el] : null;
    const resonancePanel = `
      <div class="gr-resonance ${next.setBonusTitle ? `is-active el-${next.setElement ?? 'neutral'}` : ''}">
        ${setChanged ? `<p class="gr-res-diff ${setTone}">지금 ${setName(now)} → 바꾸면 ${setName(next)}</p>` : ''}
        ${
          next.setBonusTitle && next.setBonusDesc
            ? `<div class="gr-res-body"><strong>✦ ${next.setBonusTitle}</strong><p>${next.setBonusDesc}</p></div>`
            : `<div class="gr-res-body is-empty">
                <strong>세트 효과 없음</strong>
                ${setElInfo?.twoSetDesc ? `<p>${setElInfo.name} · 2세트: ${setElInfo.twoSetDesc} · 3세트: ${setElInfo.threeSetDesc}</p>` : '<p>같은 무늬 2부위 이상, 또는 세 무늬 모두 다르면 세트 효과</p>'}
              </div>`
        }
        ${setLost ? `<p class="gr-res-lose">잃는 효과: ${lostLines.join(' · ')}</p>` : ''}
      </div>`;

    const lockIc = pxIcon('lock', 11);
    const stylePanel = `
      <div class="gr-style-panel">
        <div class="gr-style-toggle" role="group" aria-label="주인공 전술 유파">
          <button class="gr-style-btn ${curStyle === 'A' ? 'on' : ''}" data-pick-style="A" data-style-master="${mid}"${styleDeckAttr} aria-pressed="${curStyle === 'A'}">
            <span class="gs-top"><em>유파 A</em><small>소울 ${m.skillCost}</small></span>
            <strong>${m.skillName}</strong>
          </button>
          <button class="gr-style-btn ${curStyle === 'B' ? 'on' : ''} ${styleBOpen ? '' : 'is-locked'}" ${styleBOpen ? '' : 'aria-disabled="true"'} data-pick-style="B" data-style-master="${mid}"${styleDeckAttr} aria-pressed="${curStyle === 'B'}">
            <span class="gs-top"><em>${styleBOpen ? '유파 B' : `${lockIc} Lv.3에 열림`}</em><small>소울 ${m.styleBCost}</small></span>
            <strong>${m.styleBName}</strong>
          </button>
        </div>
        <div class="gr-resonance is-active gr-style-now">
          <div class="gr-res-head">
            <span class="gr-aura-label">지금 쓰는 유파 <b>${curStyle}</b></span>
            <span class="gr-aura-label">소울 <b>${curStyle === 'B' ? m.styleBCost : m.skillCost}</b></span>
          </div>
          <div class="gr-res-body">
            <strong>✦ ${curStyle === 'B' ? m.styleBName : m.skillName}</strong>
            <p class="gr-style-desc">${curStyle === 'B' ? m.styleBDesc : m.skillDesc}</p>
          </div>
        </div>
        <p class="gr-royal ${royalOpen ? 'is-on' : 'is-locked'}">
          <span>${royalOpen ? '✦ 왕의 교대' : `${lockIc} 왕의 교대 · Lv.6에 열림`}</span>
          ${m.royalSwapDesc}
        </p>
        <p class="gr-note">${eqDeckIdx >= 0 ? `「${escapeAttr(this.save.decks[eqDeckIdx].name)}」 덱에 적용돼요` : `${heroName}의 덱을 만들면 그 덱에 적용돼요`}</p>
      </div>`;

    const picker = `<div class="gr-items" role="group" aria-label="${EQUIP_SLOT_LABELS[slot].name} 고르기">
      ${EQUIP_ITEMS.filter(it => it.slot === slot)
        .map(it => {
          const have = owned(it.id);
          const tier = equipTierOf(this.save, mid, it.id);
          const art = gearPicture(mid, it.id, slot, tier);
          const on = worn[slot] === it.id;
          const boss = have ? undefined : ALL_WORLD_STAGES.find((st: { bossRewardEquipId?: string; id: string; name: string }) => st.bossRewardEquipId === it.id && !(this.save.clearedStages ?? []).includes(st.id));
          // The look tier is not a grade: say 겉모습 so it does not read as more power (balance stage 4)
          const state = on ? '사용 중' : have ? (tier > 1 ? `겉모습 ${EQUIP_TIER_NAMES[tier]}` : '보유') : boss ? `${pxIcon('gold', 11)}${it.unlockGold.toLocaleString()}<i class="gr-free">보스 이기면 무료</i>` : `${pxIcon('gold', 11)}${it.unlockGold.toLocaleString()}`;
          return `<button class="el-${it.el} ${it.id === shownId ? 'on' : ''} ${on ? 'is-worn' : ''} ${have ? '' : 'is-unowned'}" data-try-gear="${it.id}" aria-label="${it.name}, ${ELEMENTS[it.el].name}, ${on ? '사용 중' : have ? `겉모습 ${EQUIP_TIER_NAMES[tier]}, 누르면 입기` : boss ? `${boss.name} 보스를 처음 이기면 받아요, ${it.unlockGold}골드로도 살 수 있음, 누르면 미리 보기` : `${it.unlockGold}골드, 누르면 미리 보기`}" aria-pressed="${it.id === shownId}">
            <i class="gr-el" aria-hidden="true">${pxElementIcon(it.el, 12)}</i>
            <span>${art ? `<img src="${art.url}" alt="" draggable="false" />` : pxElementIcon(it.el, 20)}</span>
            <em>${it.name.split(' ').slice(-2).join(' ')}</em>
            <b class="gr-stat" aria-hidden="true">${it.trait}</b>
            <small>${state}</small>
          </button>`;
        })
        .join('')}
    </div>`;

    // Three worn slots and the style: they show what is on and pick what the list below changes
    const slots = `<div class="gr-slots" role="group" aria-label="부위 고르기">
      ${(['head', 'armor', 'weapon'] as const)
        .map(sl => {
          const d = findEquipDef(trying[sl]);
          const isTry = Boolean(this.equipTries[sl]);
          const art = d ? gearPicture(mid, d.id, sl, equipTierOf(this.save, mid, d.id)) : null;
          const on = !styleTab && sl === slot;
          return `<button class="gr-slot ${d ? `el-${d.el}` : 'is-empty'} ${isTry ? 'is-try' : ''} ${on ? 'on' : ''}" data-eq-slot="${sl}" aria-pressed="${on}" aria-label="${EQUIP_SLOT_LABELS[sl].name}, ${d ? d.name : '비어 있음'}${isTry ? ', 입어 보는 중' : ''}">
            <span class="gr-slot-art">${art ? `<img src="${art.url}" alt="" draggable="false" />` : '<i aria-hidden="true">+</i>'}</span>
            <em>${isTry ? '입어 봄' : EQUIP_SLOT_LABELS[sl].name}</em><small>${d ? d.name.split(' ').slice(-2).join(' ') : '비어 있음'}</small>
          </button>`;
        })
        .join('')}
      <button class="gr-slot is-style ${styleTab ? 'on' : ''}" data-eq-slot="style" aria-pressed="${styleTab}" aria-label="유파 ${curStyle}, ${curStyle === 'B' ? m.styleBName : m.skillName}">
        <span class="gr-slot-art"><b>${curStyle}</b></span>
        <em>유파</em><small>${curStyle === 'B' ? m.styleBName : m.skillName}</small>
      </button>
    </div>`;

    const allEmpty = !worn.head && !worn.armor && !worn.weapon;
    // Empty slots that something already owned could fill: one tap puts them all on
    const fillable = (['head', 'armor', 'weapon'] as const).some(sl => !worn[sl] && EQUIP_ITEMS.some(it => it.slot === sl && owned(it.id)));
    const ownDeck = this.save.decks.some(d => d.masterId === mid);
    const useBtn =
      mid !== activeDeck.masterId
        ? `<button class="gr-use ${this.equipUseAsk ? 'is-ask' : ''}" data-act="useHero">${this.equipUseAsk ? '한 번 더 눌러 바꾸기' : ownDeck ? `${josaRo(heroName)} 싸우기` : `지금 덱을 ${josaRo(heroName)}`}</button>`
        : '';
    const askCancel = asking || this.equipUseAsk || this.equipUpAsk?.startsWith('buy:') ? '<button class="gr-toast-x" data-cancel-equip-ask="1">취소</button>' : '';

    return `
      <div class="modal-backdrop hero-pick gear-room el-${m.el} ${styleTab ? 'is-style' : ''}" role="dialog" aria-modal="true" aria-label="장비, ${heroName}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${m.el}_tall.png');--wide:url('${ASSET}scenes/${m.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <button class="hp-link" data-close-equip="1">닫기</button>
          <span class="gr-hero-name">${heroName} <em class="hm-lv">Lv.${lv}</em></span>
          <span class="gr-top-meta"><span class="gr-gold">${pxIcon('gold', 15)} ${gold.toLocaleString()}</span></span>
        </div>

        <div class="hp-figure">
          <i class="hp-light"></i>
          <i class="hp-shadow"></i>
          ${figure}
          <div class="gr-heroes" role="group" aria-label="주인공 고르기">
            ${ALL_HEROES
              .map(id => {
                if (!isHeroOpen(this.save, id)) return this.lockedHeroFace(id);
                const catchUp = isCatchUpHero(this.save, id);
                return `<button class="hp-face el-${MASTERS[id].el} ${id === mid ? 'on' : ''}" data-eq-master="${id}" aria-label="${MASTERS[id].name}${catchUp ? ', 경험치 2.5배 따라잡기 중' : ''}" aria-pressed="${id === mid}">${renderFaceHtml(MASTERS[id].motif, MASTERS[id].el)}${catchUp ? '<em class="hp-catchup" aria-hidden="true">2.5x</em>' : ''}</button>`;
              })
              .join('')}
          </div>
          <dl class="gr-stats">
            ${stat('체력', m.hp, now.bonusHp, next.bonusHp)}
            ${stat('공격력', m.atk, now.bonusAtk, next.bonusAtk)}
          </dl>
        </div>

        <div class="hp-copy">
          ${useBtn}
          ${this.toastMsg ? `<p class="gr-toast ${asking || this.equipUseAsk || this.equipUpAsk?.startsWith('buy:') ? 'is-ask' : ''}" role="status">${this.toastMsg}${askCancel}</p>` : ''}
          ${
            styleTab
              ? `<h2 class="gr-name">${m.name}</h2>
          <p class="gr-desc">유파를 고르면 전투에서 쓰는 주인공 기술이 바뀌어요</p>`
              : def
                ? `<h2 class="gr-name">${def.name}${owned(shownId) ? ` <span class="gr-tier t${shownTier}">겉모습 ${EQUIP_TIER_NAMES[shownTier]}</span>` : ''}</h2>
          <p class="gr-desc">${def.desc}</p>

          ${resonancePanel}`
                : `<h2 class="gr-name is-empty">${allEmpty ? '장비를 입어 보세요' : `${josa(EQUIP_SLOT_LABELS[slot].name, '을', '를')} 골라 입어 보세요`}</h2>
          <p class="gr-desc is-empty">장비를 누르면 미리 입어 보고, 마음에 들면 살 수 있어요${allEmpty ? ' · 세 부위를 섞거나 한 벌로 맞춰 보세요' : ''}</p>
          ${fillable ? `<button class="hp-go gr-fill" data-act="wearAllOwned">가진 장비로 빈 부위 모두 입기</button>` : ''}
          ${resonancePanel}`
          }
        </div>

        <div class="hp-dock">
          ${slots}
          ${
            styleTab
              ? stylePanel
              : `${picker}
          ${main || upgrade ? `<div class="hm-go">${main}${buyAll || upgrade}</div>` : ''}
          ${def && fillable ? `<button class="hp-link gr-fill-chip" data-act="wearAllOwned">빈 부위 ${(['head', 'armor', 'weapon'] as const).filter(sl => !worn[sl]).length}곳 채우기 ›</button>` : ''}
          ${note}`
          }
        </div>
      </div>
    `;
  }

  /** Guild board: daily gifts and missions, in the same room layout as craft and the store. */
  private renderMissionModal(): string {
    if (syncMissionPeriods(this.save)) persistSave(this.save);
    const att = this.save.attendance ?? { daysClaimed: 0, lastClaimDate: '' };
    const canAtt = canClaimAttendanceToday(this.save);
    const len = ATTENDANCE_DAYS.length;
    const full = att.daysClaimed > 0 && att.daysClaimed % len === 0 && !canAtt;
    const got = full ? len : att.daysClaimed % len;
    const claimed = new Set(this.save.missions?.claimed ?? []);
    const locked = (m: (typeof MISSION_DEFS)[number]) => missionLockedReason(this.save, m.id);
    const isReady = (m: (typeof MISSION_DEFS)[number]) => !claimed.has(m.id) && !locked(m) && m.progressOf(this.save) >= m.target;
    const shown = activeMissionDefs(new Date(), this.save);
    const achTab = this.missionSubTab === 'achievements';
    // What the open tab can hand out: 모두 받기 takes only these
    const ready = shown.filter(m => isReady(m) && (m.category === 'achievement') === achTab);

    let altar = '';
    let status = '';
    let box = '';
    let foot = '';
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[「]+/u, '');

    if (this.missionSubTab === 'attendance') {
      // The same grade claimAttendanceToday gives (고급)
      const bossId = withGrade(this.day7BossChoice, gradeOf(ATTENDANCE_DAYS[len - 1].bonusCardId!));
      const cardOf = (d: (typeof ATTENDANCE_DAYS)[number]) => (d.day === 7 ? bossId : d.bonusCardId);
      const text = (d: (typeof ATTENDANCE_DAYS)[number]) =>
        [cardOf(d) ? `${d.day === 7 ? '고른 보스: ' : ''}${getCard(cardOf(d)!).name} (${GRADE_NAMES[gradeOf(cardOf(d)!)]} 홀로)` : '', d.gems ? `보석 ${d.gems}개` : '', d.gold ? `${d.gold}골드` : ''].filter(Boolean).join(', ');
      const art = (d: (typeof ATTENDANCE_DAYS)[number]) =>
        cardOf(d)
          ? renderCardFace(getCard(cardOf(d)!))
          : `<span class="wr"><img src="./assets/ui/${d.gold ? 'shop_gold' : d.gems! > 150 ? 'shop_gem2' : 'shop_gem1'}.png" alt="" draggable="false" /></span>`;
      const now = Math.min(got, len - 1);
      const at = Math.min(this.dayPick ?? now, len - 1);
      const d = ATTENDANCE_DAYS[at];
      const state = at < got ? '받았어요' : at === got && canAtt ? '오늘 받을 수 있어요' : at === got ? '내일 받을 수 있어요' : `${at - got + (canAtt ? 0 : 1)}일 뒤에 받아요`;
      altar = `${cardOf(d) ? `<button class="ms-card" data-inspect-card="${cardOf(d)}" aria-label="${getCard(cardOf(d)!).name} 자세히">${art(d)}<small class="ms-card-hint" aria-hidden="true">눌러서 자세히</small></button>` : art(d)}<p class="cf-note"><b>${d.day}일째</b>${text(d)}<br />${state}</p>`;
      status =
        note ||
        (d.day === 7 && at >= got
          ? `<span class="ms-boss" role="group" aria-label="받을 보스 고르기">${BOSS_UR_CARDS.map(p => p.cardId)
              .map(id => `<button class="${this.day7BossChoice === id ? 'on' : ''}" data-day7-boss="${id}" aria-pressed="${this.day7BossChoice === id}" aria-label="${getCard(id).name}${this.day7BossChoice === id ? ', 고른 보스' : ', 눌러서 자세히 보고 고르기'}" title="${getCard(id).name}">${renderFaceHtml(getCard(id).motif, getCard(id).el)}</button>`)
              .join('')}</span>`
          : '7일째에는 ★★★★ 보스 9종 중 하나를 골라요');
      box = `<div class="dk-grid">${ATTENDANCE_DAYS.map(
        (x, i) =>
          `<button class="dk-cell ${i < got ? 'is-out' : ''} is-have ${i === at ? 'is-picked' : ''}" data-day-pick="${i}" aria-pressed="${i === at}" aria-label="${x.day}일째, ${text(x)}${i < got ? ', 받음' : ''}">${x.day === 7 ? '<span class="wr is-day7"><img src="./assets/ui/day7_chest.png" alt="" draggable="false" /></span>' : art(x)}<small>${i < got ? '받음' : i === got && canAtt ? '<b class="wr-free">오늘</b>' : `${x.day}일째`}<span class="ms-qty">${x.day === 7 ? '보스 골라 받기' : x.bonusCardId ? `${GRADE_NAMES[gradeOf(x.bonusCardId)]} 카드` : x.gems ? `보석 ${x.gems}` : x.gold ? `${x.gold}골드` : ''}</span></small>${i === got && canAtt ? '<i class="hm-dot"></i>' : ''}</button>`
      ).join('')}</div>`;
      foot = `<button class="hp-go" data-act="claimAttendance" ${canAtt ? '' : 'disabled'}>${canAtt ? `${got + 1}일째 선물 받기` : full ? '내일부터 새 7일 출석이 시작돼요' : '내일 또 만나요'}</button>`;
    } else if (achTab) {
      const all = shown.filter(m => m.category === 'achievement');
      const met = (m: (typeof MISSION_DEFS)[number]) => claimed.has(m.id) || m.progressOf(this.save) >= m.target;
      const medal = (m: (typeof MISSION_DEFS)[number]) => `<img class="ac-medal ${met(m) ? '' : 'is-off'}" src="${ASSET}ui/medal_${m.group}${achMetal(m)}.png" alt="" draggable="false" />`;
      const nMet = all.filter(met).length;
      altar = `<dl class="rg-stats ms-stats ac-stats"><div class="is-star"><dt>이룬 업적</dt><dd><b>${nMet}</b> / ${all.length}</dd><i style="--v:${(nMet / all.length) * 100}%"></i></div>${([1, 2, 3] as const)
        .map(k => {
          const of = all.filter(m => achMetal(m) === k);
          return `<div class="ac-metal"><img class="ac-medal" src="${ASSET}ui/medal_road${k}.png" alt="${['동', '은', '금'][k - 1]}메달" draggable="false" /><dd><b>${of.filter(met).length}</b> / ${of.length}</dd></div>`;
        })
        .join('')}</dl>`;
      status = note || (ready.length ? '' : '한 번 이루면 계속 남아요');
      // A group with something to collect comes first, so a waiting reward is never below the fold
      const groupReady = (g: string) => Number(all.some(m => m.group === g && isReady(m)));
      box = `<div class="ms-list ac-list">${[...ACH_GROUPS].sort((a, b) => groupReady(b[0]) - groupReady(a[0])).map(([g, name]) => {
        const mine = all.filter(m => m.group === g);
        return `<h3>${name} <small>${mine.filter(met).length} / ${mine.length}</small></h3><ul>${mine
          // Ready first, then the nearest to done, collected at the bottom
          .sort((a, b) => Number(isReady(b)) - Number(isReady(a)) || Number(claimed.has(a.id)) - Number(claimed.has(b.id)) || b.progressOf(this.save) / b.target - a.progressOf(this.save) / a.target)
          .map(m => {
            const cur = Math.min(m.progressOf(this.save), m.target);
            const got = claimed.has(m.id);
            return `<li class="${isReady(m) ? 'is-ready' : got ? 'is-done' : ''}">${medal(m)}
              <div><b>${m.title}</b><small>${m.desc}</small><i style="--v:${got ? 100 : (cur / m.target) * 100}%"></i></div>
              ${
                isReady(m)
                  ? `<button data-claim-mission="${m.id}" aria-label="${m.title}, 보석 ${m.rewardGems}개 받기">${pxIcon('gem', 15)} ${m.rewardGems.toLocaleString()} 받기</button>`
                  : `<span>${got ? '받음' : `<i class="ms-rw"><b>${pxIcon('gem', 14)} ${m.rewardGems.toLocaleString()}</b><em>${cur} / ${m.target}</em></i>`}</span>`
              }</li>`;
          })
          .join('')}</ul>`;
      }).join('')}</div>`;
      foot = `<button class="hp-go" data-act="claimAllMissions" ${ready.length ? '' : 'disabled'}>${ready.length ? `모두 받기 <span>${pxIcon('gem', 15)} ${ready.reduce((n, m) => n + m.rewardGems, 0).toLocaleString()}</span>` : '아직 받을 게 없어요'}</button>`;
    } else {
      // Today and this week, the lists that reset; one-time goals sit on the 업적 tab
      const dailies = shown.filter(m => m.category === 'daily');
      const weeklies = shown.filter(m => m.category === 'weekly' && !locked(m));
      // Done means done, claimed or still waiting to be claimed, so the bar never reads 0 with rewards ready
      const done = (m: (typeof MISSION_DEFS)[number]) => claimed.has(m.id) || m.progressOf(this.save) >= m.target;
      const dDone = dailies.filter(done).length;
      const wDone = weeklies.filter(done).length;
      altar = `<dl class="rg-stats ms-stats"><div><dt>오늘</dt><dd><b>${dDone}</b> / ${dailies.length}</dd><i style="--v:${dailies.length ? (dDone / dailies.length) * 100 : 0}%"></i></div><div class="is-star"><dt>이번 주</dt><dd><b>${wDone}</b> / ${weeklies.length}</dd><i style="--v:${weeklies.length ? (wDone / weeklies.length) * 100 : 0}%"></i></div></dl>`;
      const anyGo = shown.some(m => m.category !== 'achievement' && !claimed.has(m.id) && !locked(m) && MISSION_GO[m.id]);
      // The gold button below already says what waits: this line speaks only when it adds something
      status = note || (ready.length ? '' : anyGo ? '가기를 누르면 바로 하러 가요' : '오늘 할 일은 다 했어요');
      const group = (cat: 'daily' | 'weekly' | 'achievement', name: string) => `
        <h3>${name}${cat === 'daily' ? ` <small>${untilMidnight()} 뒤 바뀜</small>` : cat === 'weekly' ? ` <small>${untilMonday()} 뒤 바뀜</small>` : ''}</h3>
        <ul>${
          cat !== 'achievement' && shown.filter(m => m.category === cat && !locked(m)).length > 0 && shown.filter(m => m.category === cat && !locked(m)).every(m => claimed.has(m.id))
            ? `<li class="is-done ms-alldone"><div><b>${cat === 'daily' ? '오늘 미션' : '이번 주 미션'} ${shown.filter(m => m.category === cat && !locked(m)).length}개를 모두 받았어요 ✓</b><small>${cat === 'daily' ? '내일 새 미션이 와요' : '다음 주 새 미션이 와요'}${shown.some(m => m.category === cat && locked(m)) ? ' · 잠긴 미션은 관문을 깨면 열려요' : ''}</small></div></li>`
            : shown.filter(m => m.category === cat)
          // Ready to claim first, then still to do, then locked, and already claimed at the bottom
          .sort((a, b) => Number(isReady(b)) - Number(isReady(a)) || Number(claimed.has(a.id)) - Number(claimed.has(b.id)) || Number(Boolean(locked(a))) - Number(Boolean(locked(b))))
          .map(m => {
            const cur = Math.min(m.progressOf(this.save), m.target);
            const done = claimed.has(m.id);
            const lock = locked(m);
            // The candle burns once a day: after today's, there is nothing to go to until tomorrow
            const candleDone = MISSION_GO[m.id] === 'daily' && candleLitToday(this.save, todayDateKey());
            const go = !done && !isReady(m) && !lock && !candleDone ? MISSION_GO[m.id] : undefined;
            return `<li class="${isReady(m) ? 'is-ready' : done ? 'is-done' : lock ? 'is-locked' : ''}">
              <div><b>${m.title}</b><small>${lock ? `${pxIcon('lock', 11)} ${lock}` : candleDone && !done ? `${m.desc} · 오늘은 켰어요, 내일 다시` : m.desc}</small><i style="--v:${done ? 100 : lock ? 0 : (cur / m.target) * 100}%"></i></div>
              ${
                isReady(m)
                  ? `<button data-claim-mission="${m.id}" aria-label="${m.title}, 보석 ${m.rewardGems}개 받기">${pxIcon('gem', 15)} ${m.rewardGems} 받기</button>`
                  : `<span>${done ? '받음' : `<i class="ms-rw"><b>${pxIcon('gem', 14)} ${m.rewardGems}</b><em>${lock ? '잠김' : `${cur} / ${m.target}`}</em></i>`}${go ? `<button class="ms-go" data-mission-go="${go}" aria-label="${m.title}, 하러 가기">가기 ›</button>` : ''}</span>`
              }
            </li>`;
          })
          .join('')
        }</ul>`;
      box = `<div class="ms-list">${group('daily', '매일')}${group('weekly', '매주')}</div>`;
      foot = `<button class="hp-go" data-act="claimAllMissions" ${ready.length ? '' : 'disabled'}>${ready.length ? `모두 받기 <span>${pxIcon('gem', 15)} ${ready.reduce((n, m) => n + m.rewardGems, 0).toLocaleString()}</span>` : '아직 받을 게 없어요'}</button>`;
    }

    const readyIn = (ach: boolean) => shown.some(m => isReady(m) && (m.category === 'achievement') === ach);
    const tab = (id: 'attendance' | 'missions' | 'achievements', label: string, dot: boolean) =>
      `<button role="tab" aria-selected="${this.missionSubTab === id}" class="${this.missionSubTab === id ? 'on' : ''}" data-mission-tab="${id}">${label}${dot ? '<i class="hm-dot"></i>' : ''}</button>`;
    return `
      <div class="screen deck-screen cf-screen ms-screen is-${this.missionSubTab} el-neutral">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/guild_tall.png');--wide:url('${ASSET}scenes/guild_wide.png')" aria-hidden="true"></div>
        <section class="dk-mine" aria-label="미션">
          <div class="hp-top">
            <button class="hp-link" data-close-mission="1">홈</button><h2 class="ab-title">미션</h2>
            <span class="sm-purse"><span class="gr-gold">${pxIcon('gem', 15)} ${this.purseNum(this.save.gems ?? 0)}</span><span class="gr-gold">${pxIcon('gold', 15)} ${this.purseNum(this.save.gold)}</span></span>
          </div>
          <div class="dk-decks" role="tablist" aria-label="할 일">${tab('attendance', '출석 선물', canAtt)}${tab('missions', '미션', readyIn(false))}${tab('achievements', '업적', readyIn(true))}</div>
          <div class="cf-altar is-sell">${altar}</div>
          <p class="dk-status" role="status">${status}</p>
        </section>
        <section class="dk-box" aria-label="${this.missionSubTab === 'attendance' ? '이레 동안의 선물' : achTab ? '업적 목록' : '미션 목록'}">${box}</section>
        <div class="dk-foot hm-go">${foot}</div>
      </div>
    `;
  }

  /** v3.0 Module 6: Korean Game Industry Promotion Act Compliant Probability Disclosure Modal */
  private renderOddsModal(): string {
    if (!this.oddsModalOpen) return '';
    const { rows } = getGemSummonOddsDisclosure(this.oddsStandard ? { kind: 'standard' } : this.getCurrentGemBannerSpec());
    const name =
      this.oddsStandard || this.gemBannerKind === 'standard' ? '상시 소환' : `${ELEMENTS[this.gemBannerEl].name} 소환`;
    // From the exact chance: same odds read the same; five decimals, no trailing zeros (0.09375%, 7.5%)
    const oneEl = new Set(rows.map(x => x.elName)).size === 1;
    const pctOf = (p: number) => `${parseFloat((p * 100).toFixed(2))}%`;
    const table = (head: string[], lines: string[][]) =>
      `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${lines.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

    return `
      <div class="modal-backdrop hero-pick odds-room" role="dialog" aria-modal="true" aria-label="소환 확률">
        <div class="hp-top"><button class="hp-link od-x" data-close-odds="1" aria-label="확률 닫기">닫기</button></div>
        <div class="od-body is-split">
          <div class="od-intro">
          <h2 class="cr-name">${name} 확률</h2>
          <p class="od-lead">10회 소환의 <b>10번째 카드</b>는 ★★★ 이상이 확정이에요. 1회 소환과 1~9번째 카드는 같은 확률이에요.</p>
          <p class="od-lead">광고 무료 소환은 탭과 상관없이 <b>상시 소환</b> 확률로 나와요.</p>
          <div class="od-pity"><span>★★★★ 천장 · <b class="od-left">${UR_PITY_LIMIT - (this.save.pityUrCount ?? 0)}번 남음</b></span><b>${this.save.pityUrCount ?? 0} / ${UR_PITY_LIMIT}</b><i style="--v:${((this.save.pityUrCount ?? 0) / UR_PITY_LIMIT) * 100}%"></i></div>
          <p>★★★★가 ${UR_PITY_LIMIT - 1}번 연속 안 나오면 ${UR_PITY_LIMIT}번째에는 꼭 나와요. 천장은 모든 소환이 함께 세요.</p>
          </div>
          <div class="od-rest">
          <h3>별(★) 확률</h3>
          ${table(['', '★', '★★', '★★★', '★★★★'], [['1~9번째', ...(['N', 'R', 'SR', 'UR'] as const).map(r => pctOf(GEM_RARITY_ODDS[r]))], ['10번째', ...(['N', 'R', 'SR', 'UR'] as const).map(r => pctOf(r === 'SR' || r === 'UR' ? GEM_TEN_GUARANTEE_ODDS[r] : 0))]])}
          ${CARD_KEY}
          <h3>홀로 등급 확률</h3>
          <div class="od-holo">${table(['', ...GRADES.map(g => GRADE_NAMES[g])], [['1~9번째', ...GEM_FOIL_ODDS_NORMAL.map(pctOf)], ['10번째', ...GEM_FOIL_ODDS_TEN_SLOT.map(pctOf)]])}</div>
          <p>카드마다 확률은 소수 넷째 자리까지 보이고, 더하면 100%예요. 별과 홀로 등급은 따로 정해져요. 칠흑성좌의 신왕은 소환에서 나오지 않고 스토리 엔딩 보상으로 얻어요.</p>
          <p class="od-free"><b>처음 무료 10회</b>는 ★★★★가 아닌 칸에서 아직 없는 카드가 먼저 나와요. 그래서 그때만 아래 카드별 확률과 달라요. 별과 홀로 등급 확률은 같아요.</p>
          <h3>카드마다 나올 확률</h3>
          ${(['UR', 'SR', 'R', 'N'] as Rarity[])
            .map(r => {
              const part = rows.filter(x => x.rarity === r);
              return part.length
                ? `<h4>${rarityStarsLabel(r)} <small>${part.length}종</small></h4>${
                    oneEl
                      ? table(['카드', '1~9번째', '10번째'], part.map(x => [x.name, x.normalPct, x.tenSlotPct === '—' ? '0%' : x.tenSlotPct]))
                      : table(['카드', '속성', '1~9번째', '10번째'], part.map(x => [x.name, x.elName, x.normalPct, x.tenSlotPct === '—' ? '0%' : x.tenSlotPct]))
                  }`
                : '';
            })
            .join('')}
          </div>
        </div>
        <div class="od-foot"><button class="hp-go" data-close-odds="1">확인</button></div>
      </div>
    `;
  }

  private renderSaveWarningBar(): string {
    // A save that worked again clears the dismissal: a later failure warns afresh
    if (!saveErrorState.failed) this.saveWarnDismissed = false;
    if (!saveErrorState.failed || this.saveWarnDismissed) return '';
    return `
      <div class="save-warn-bar" role="alert" aria-label="${saveErrorState.message}">
        <span aria-hidden="true"><b>자동 저장 실패</b> · 옮기기 코드를 만들어 두세요</span>
        <div class="save-warn-actions">
          <button data-act="openBackupFromWarn">코드 만들기</button>
          <button class="is-ghost" data-act="dismissSaveWarn">닫기</button>
        </div>
      </div>`;
  }

  private renderRatingModal(): string {
    if (this.save.ratingPromptHandled) return '';
    // Asked right after a win, back on the home or map screen, never the moment the app opens
    if (!this.ratingReady) return '';
    if (this.screen !== 'home' && this.screen !== 'stages') return '';
    if (this.activeVn || this.save.pendingVn || this.briefingStageId || this.equipModalOpen || this.missionModalOpen || this.saveRoomOpen) return '';
    // Never on top of another window
    if (this.modalCardId || this.mysteryModalCard || this.craftReveal || this.oddsModalOpen || this.dailyOpen || this.towerOpen) return '';
    const beatFirstGuardian = ELEMENTAL_BOSS_STAGE_IDS.some(id => this.save.clearedStages.includes(id));
    if (!beatFirstGuardian) return '';
    return `
      <div class="modal-backdrop rating-modal-backdrop" role="dialog" aria-modal="true" aria-label="평점 남기기">
        <div class="rating-card">
          <button class="hp-link rating-later" data-act="laterRating">나중에</button>
          <div class="rating-art" aria-hidden="true"><i class="hp-light"></i>${renderCharacterSpriteHtml(MASTERS[getActiveDeck(this.save).masterId].motif)}</div>
          <h3>첫 지역 수호자를 물리쳤어요!</h3>
          <p>카드 로드: 촛불의 봉인이 즐거우셨다면 스토어에 짧은 응원과 별점을 남겨 주세요. 다음 업데이트에 큰 힘이 돼요!</p>
          <div class="rating-actions">
            <button class="hp-go" data-act="acceptRating">평점 남기러 가기</button>
            <button class="hm-duel" data-act="dismissRating">괜찮아요<small>다시 묻지 않아요</small></button>
          </div>
        </div>
      </div>`;
  }

  /** An amount in a purse: from 100,000 on, a phone shows 12.8만 */
  private purseNum(n: number): string {
    const full = n.toLocaleString();
    if (n < 100000) return full;
    return `<span class="pn-full">${full}</span><span class="pn-short" aria-hidden="true">${n >= 1e8 ? `${Math.floor(n / 1e7) / 10}억` : `${Math.floor(n / 1000) / 10}만`}</span>`;
  }

  private renderCraftRevealModal(): string {
    if (!this.craftReveal) return '';
    const { kicker, title, subtitle, cardId, newlyDiscovered, extra, failedBack, summary, down, wasId } = this.craftReveal;
    const many = (extra?.length ?? 0) + (failedBack?.length ?? 0) > 1;
    const c = getCard(cardId);
    const g = gradeOf(c.id);
    const was = wasId ? getCard(wasId) : null;
    // Attack and health read old to new; whatever else the grade adds follows in words
    const steps = was
      ? [
          `${GRADE_NAMES[gradeOf(was.id)]} <i aria-hidden="true">→</i><span class="sr-only">에서</span> <b>${GRADE_NAMES[g]}</b>`,
          ...([['공격력', was.atk, c.atk], ['체력', was.hp, c.hp]] as const)
            .filter(([, a, b]) => a !== b)
            .map(([label, a, b]) => `${label} ${a} <i aria-hidden="true">→</i><span class="sr-only">에서</span> <b>${b}</b>`),
          ...gradeGains(was, c).filter(x => !/^(공격력|체력) /.test(x)),
        ]
      : [];
    // Many cards: the best stands large in the middle, the strip below holds the rest (one copy of the best taken out)
    const rest = (() => {
      const list = (extra ?? []).slice();
      const at = list.indexOf(cardId);
      if (at >= 0) list.splice(at, 1);
      return list;
    })();
    // Exactly two gifts stand side by side at one size; a strip under one big card made the second look lesser
    const duo = rest.length === 1 && !failedBack?.length;
    return `
      <div class="modal-backdrop hero-pick card-room open-room turn-room el-${c.el} g${g} t${down ? 0 : showTier(c.id)} ${down ? 'is-down' : ''} ${many ? 'is-many' : ''} ${duo ? 'is-duo' : ''}${was ? 'has-was' : ''}" style="--d:${TURN_DELAY[down ? 0 : showTier(c.id)]}ms" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="hp-scene" style="--tall:url('${ASSET}scenes/${c.el}_tall.png');--wide:url('${ASSET}scenes/${c.el}_wide.png')" aria-hidden="true"></div>
        <i class="op-veil" aria-hidden="true"></i>
        <div class="hp-top">${!many && this.screen === 'craft' ? `<button class="hp-link cf-more" data-inspect-card="${c.id}">자세히</button>` : ''}</div>
        <div class="hp-figure">
          ${showTier(c.id) >= 2 && !down ? '<i class="op-rays" aria-hidden="true"></i>' : ''}
          <i class="hp-light"></i>
          ${was ? `<div class="cf-was" aria-hidden="true">${renderCardFace(was)}<span>${GRADE_NAMES[gradeOf(was.id)]}</span></div><i class="cf-was-arrow" aria-hidden="true"></i>` : ''}
          ${renderTurningCard(c.id, 'craft', Boolean(newlyDiscovered))}
          ${duo ? `<button class="cr-second" data-inspect-card="${rest[0]}" aria-label="${getCard(rest[0]).name} 자세히">${renderCardFace(getCard(rest[0]))}</button>` : ''}
          <span class="hp-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>
        <div class="hp-copy">
          <p class="hp-role">${kicker ?? '조합 결과'}</p>
          <h2 class="cr-name ${down ? 'is-down' : ''}">${title}</h2>
          <p class="cr-desc">${subtitle}</p>
          ${
            many
              ? `<div class="cr-strip" aria-label="함께 받은 카드, 눌러서 자세히">${[...new Set(duo ? [] : rest)]
                  .map((id, k) => {
                    // Only the very same card and grade merge; different grades stay separate
                    const n = rest.filter(x => x === id).length;
                    return `<button data-inspect-card="${id}" style="--i:${k}" aria-label="${getCard(id).name}${n > 1 ? ` ${n}장` : ''} 자세히">${renderDeckCardHtml(getCard(id), 1)}${n > 1 ? `<em>×${n}</em>` : ''}<small>${getCard(id).name}<i class="g${gradeOf(id)}">${GRADE_NAMES[gradeOf(id)]}</i></small></button>`;
                  })
                  .join('')}${[...new Set(failedBack ?? [])]
                  .map((id, k) => {
                    const n = failedBack!.filter(x => x === id).length;
                    return `<button class="is-fail" data-inspect-card="${id}" style="--i:${(extra?.length ?? 0) + k}" aria-label="실패, ${getCard(id).name} ${n}장 돌아옴">${renderDeckCardHtml(getCard(id), 1)}<em>실패</em><small>${getCard(id).name}<i>${n}장 돌아옴</i></small></button>`;
                  })
                  .join('')}</div>${summary ? `<p class="cf-sum">${summary}</p>` : ''}${newlyDiscovered ? '<p class="cf-sum">도감에 새로 기록한 카드가 있어요</p>' : ''}`
              : `<div class="cr-notes">${steps.length ? `<ul class="cf-steps">${steps.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${summary ? `<p class="cf-sum">${summary}</p>` : ''}${newlyDiscovered ? '<p>도감에 새로 기록했어요</p>' : ''}</div>`
          }
        </div>
        <div class="hp-dock">
          <div class="hm-go">
            <button class="hp-go" data-close-craft-reveal="1">확인</button>
            ${
              many
                ? ''
                : this.screen === 'craft'
                  ? '<button class="hm-duel" data-close-craft-reveal="again">자동 채우기</button>'
                  : this.craftReveal.adAgain
                    ? `<button class="hm-duel" data-claim-ad="freePull">광고 보고 1번 더<small>오늘 ${this.craftReveal.adAgain}회 남음</small></button>`
                    : `<button class="hm-duel" data-inspect-card="${c.id}">자세히</button>`
            }
          </div>
        </div>
      </div>
    `;
  }

  public render() {
    setHeroLooks(this.save);
    if (this.screen === 'battle') return;

    let html = '';
    switch (this.screen) {
      case 'home': html = this.missionModalOpen ? this.renderMissionModal() : this.dailyOpen ? this.renderHome() + this.renderDaily() : this.towerOpen ? this.renderHome() + this.renderTower() : this.renderHome(); break;
      case 'stages': html = this.renderStages(); break;
      case 'skirmish': html = this.renderSkirmish(); break;
      case 'deck': html = this.renderDeck(); break;
      case 'craft':
        this.prepareCraft();
        html = this.renderCraft();
        break;
      case 'shop': html = this.renderShop(); break;
      case 'store': html = this.renderStore(); break;
      case 'collection': html = this.renderCollection(); break;
      case 'guide': html = this.renderGuide(); break;
    }

    const old = this.root.querySelector<HTMLElement>('.screen');
    const stripSelectors = '.dk-tray, .dk-grid, .rg-path, .ms-list, .save-room.is-main .se-list';
    const kept =
      this.shownScreen === this.screen
        ? [
            old?.scrollTop ?? 0,
            old?.parentElement?.scrollTop ?? 0,
            window.scrollY,
            ...Array.from(this.root.querySelectorAll(stripSelectors), el => el.scrollTop),
          ]
        : null;
    // Sideways strips (the deck strip while picking, the deck tabs) keep their place too
    const sideSelectors = ['.dk-tray', '.dk-decks'];
    const keptLeft = kept ? sideSelectors.map(sel => this.root.querySelector<HTMLElement>(sel)?.scrollLeft ?? 0) : null;
    this.shownScreen = this.screen;
    this.setPinchZoom(true);
    // A story scene on top keeps its own music
    if (!this.activeVn) bgm.play(this.screen === 'stages' ? 'story' : 'home');
    const hadFocus = this.root.contains(document.activeElement) ? focusKey(document.activeElement as HTMLElement) : '';
    // Home's note fades after five seconds (the length of a pending second-tap question), unless a dialog is up
    window.clearTimeout(this.homeToastTimer);
    if (this.screen === 'home' && this.toastMsg) {
      const msg = this.toastMsg;
      this.homeToastTimer = window.setTimeout(() => {
        if (this.screen !== 'home' || this.toastMsg !== msg || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        this.toastMsg = '';
        this.render();
      }, 5000);
    }
    this.root.innerHTML = `
      ${this.renderSaveWarningBar()}
      ${html}
      ${
        this.backToCraft && this.screen === 'deck'
          ? '<button class="cf-backlink" data-nav="craft">‹ 조합으로 돌아가기</button>'
          : this.backToCodex && ['stages', 'shop', 'craft', 'deck'].includes(this.screen)
              ? '<button class="cf-backlink" data-nav="collection">‹ 도감으로 돌아가기</button>'
              : ''
      }
      ${this.renderWelcomeOnboardingModal()}
      ${this.briefingStageId ? this.renderStageBriefingModal() : ''}
      ${this.equipModalOpen ? this.renderEquipModal() : ''}
      ${this.oddsModalOpen ? this.renderOddsModal() : ''}
      ${this.saveRoomOpen ? this.renderSettings() : ''}
      ${this.craftReveal ? this.renderCraftRevealModal() : ''}
      ${this.screen === 'deck' && this.deckListOpen ? this.renderDeckListModal() : ''}
      ${this.mysteryModalCard ? renderMysteryCardModalHtml(getCard(this.mysteryModalCard.id), this.mysteryModalCard.codexNo, isRegionUnlocked(this.save, REGION_OF_EL[getCard(this.mysteryModalCard.id).el], false).unlocked, { shop: this.gateNote('shop'), craft: this.gateNote('craft') }) : ''}
      ${
        this.modalCardId
          ? renderCardDetailModalHtml(
              this.modalCardId,
              // A reward looked at before it is won shows the grade it comes in, without the other grades' tabs
              this.missionModalOpen ? undefined : this.save.collection,
              this.save.lockedCards,
              this.screen === 'collection' ? this.codexNeighbors(this.modalCardId) : undefined,
              this.screen === 'craft'
                ? {
                    left: Math.max(0, getUnlockedSpareCount(this.save, this.modalCardId) - this.randomCraftSlots.filter(x => x === this.modalCardId).length),
                    full: this.randomCraftSlots.length >= CRAFT_SIZE,
                    empty: this.randomCraftSlots.length === 0,
                    inDeck: Object.fromEntries(GRADES.map(g => [withGrade(this.modalCardId!, g), getDeckLockedCount(this.save, withGrade(this.modalCardId!, g))])),
                    locked: isCardLocked(this.save, this.modalCardId),
                    spare: Object.fromEntries(
                      GRADES.map(g => {
                        const gid = withGrade(this.modalCardId!, g);
                        return [gid, Math.max(0, getUnlockedSpareCount(this.save, gid) - this.randomCraftSlots.filter(x => x === gid).length)];
                      })
                    ),
                  }
                : undefined,
              this.storeModalDock(this.modalCardId) ?? this.deckModalDock(this.modalCardId) ?? this.codexModalDock(this.modalCardId) ?? this.lookOnlyModalDock(),
              this.screen === 'store' && this.storeTab === 'sell' ? (id: string) => (isCardLocked(this.save, id) ? 0 : getSpareCount(this.save, id)) : undefined,
              { shop: this.gateNote('shop'), craft: this.gateNote('craft') }
            )
          : ''
      }
      ${this.renderRatingModal()}
    `;
    this.activeVn?.reattach();
    this.syncDialogFocus(hadFocus);
    this.speak();
    if (kept) {
      const now = this.root.querySelector<HTMLElement>('.screen');
      if (now) now.scrollTop = kept[0];
      if (now?.parentElement) now.parentElement.scrollTop = kept[1];
      window.scrollTo(0, kept[2]);
      this.root.querySelectorAll(stripSelectors).forEach((el, n) => {
        el.scrollTop = kept[3 + n] ?? 0;
      });
      sideSelectors.forEach((sel, n) => {
        const el = this.root.querySelector<HTMLElement>(sel);
        if (el && keptLeft?.[n]) el.scrollLeft = keptLeft[n];
      });
    }
    // After the strips get their place back: the chosen deck tab comes into view (entering, or picking another deck)
    // Every redraw rebuilds the tab row at scroll 0: keep the chosen deck's tab in view each time, not only on arrival
    if (this.screen === 'deck') {
      const tab = this.root.querySelector<HTMLElement>('.dk-decks .on');
      const row = tab?.parentElement;
      if (tab && row) {
        const left = tab.offsetLeft - row.offsetLeft;
        if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth - 24) row.scrollLeft = Math.max(0, left - 12);
      }
    }
    const pathKey = this.root.querySelector<HTMLElement>('.rg-path')?.dataset.pathKey ?? '';
    if (pathKey && this.pathShown !== pathKey) this.showNextStone();
    this.pathShown = pathKey;
    // Craft: fold the altar while the box is scrolled, open it again at the top
    const craftGrid = this.root.querySelector<HTMLElement>('.cf-screen .dk-grid');
    if (craftGrid) {
      if (this.craftScrollTop) {
        craftGrid.scrollTop = 0;
        this.craftScrollTop = false;
        this.craftCompact = false;
      }
      const screen = craftGrid.closest<HTMLElement>('.cf-screen')!;
      if (craftGrid.scrollTop < 8) this.craftCompact = false;
      screen.classList.toggle('is-compact', this.craftCompact || this.deckFilterOpen);
      craftGrid.addEventListener(
        'scroll',
        () => {
          // Folding grows the box by about 200px; a short list would snap back to the top and unfold again
          const room = craftGrid.scrollHeight - craftGrid.clientHeight;
          const want = this.craftCompact ? craftGrid.scrollTop > 8 : craftGrid.scrollTop > 48 && room > 260;
          if (want === this.craftCompact) return;
          this.craftCompact = want;
          screen.classList.toggle('is-compact', want || this.deckFilterOpen);
        },
        { passive: true }
      );
    }
    this.root.querySelectorAll<HTMLElement>('.deck-screen .dk-grid').forEach(grid => {
      const shown = grid.childElementCount;
      if (shown < this.gridCap) return;
      grid.addEventListener('scroll', () => {
        if (shown < this.gridCap || grid.scrollTop + grid.clientHeight < grid.scrollHeight - 500) return;
        this.gridCap = shown + 60;
        this.render();
      }, { passive: true });
    });
    this.bindEvents();
    this.turnCard();
    // 자유 대전 rival row (one scrolling row on short phones): the chosen rival stays in view after the redraw
    const foeRow = this.root.querySelector<HTMLElement>('.duel-room .du-foes');
    const foeOn = foeRow?.querySelector<HTMLElement>('.hp-face.on');
    if (foeRow && foeOn && foeRow.scrollWidth > foeRow.clientWidth) {
      const row = foeRow.getBoundingClientRect();
      const it = foeOn.getBoundingClientRect();
      foeRow.scrollLeft += it.left - row.left - (row.width - it.width) / 2;
    }
    // Gear room note: once it has faded it leaves the page (and the message is cleared), so the description and the
    // set panel it covered come back; a timer does the same where animations are off (reduced motion)
    const gearNote = this.root.querySelector<HTMLElement>('.gear-room .gr-toast:not(.is-ask)');
    if (gearNote) {
      const said = this.toastMsg;
      const drop = () => {
        if (!gearNote.isConnected) return;
        gearNote.remove();
        if (this.toastMsg === said) this.toastMsg = '';
      };
      gearNote.addEventListener('animationend', drop, { once: true });
      window.setTimeout(drop, 4600);
    }
    // Results grid taller than the screen: a line under it says there is more, until it is scrolled to the end
    const sumGrid = this.root.querySelector<HTMLElement>('.sum-room .sum-grid');
    if (sumGrid) {
      const room = sumGrid.closest('.sum-room');
      // A card still cut off at the grid's foot, not just its bottom padding
      const more = () => {
        const foot = sumGrid.getBoundingClientRect().bottom;
        room?.classList.toggle('has-more', [...sumGrid.children].some(c => c.getBoundingClientRect().bottom > foot + 2));
      };
      more();
      sumGrid.addEventListener('scroll', more, { passive: true });
    }
  }

  /** Turns a newly shown card face up, with light and sound to match how good it is. */
  private turnCard() {
    const flip = this.root.querySelector<HTMLElement>('[data-flip]');
    const key = flip?.dataset.flip ?? '';
    if (!flip || key === this.flipShown) {
      this.flipShown = key;
      return;
    }
    this.flipShown = key;
    const tier = Number(flip.dataset.tier) as ShowTier;
    const sr = flip.dataset.sr === '1';
    const delay = sr ? SR_PAUSE_MS : TURN_DELAY[tier];
    const room = flip.closest('.turn-room');
    room?.classList.add('is-fresh');
    if (sr) room?.classList.add('is-sr');
    // The ★★★ beat is not skipped by a quick tap either
    this.turnUntil = tier >= 2 ? Date.now() + TURN_DELAY[tier] + 350 : sr ? Date.now() + delay + 100 : 0;
    if (tier >= 2) sfx.play('cineCharge');
    else if (sr) sfx.play('packShake');
    window.setTimeout(() => {
      if (!flip.isConnected) return;
      sfx.play(tier === 3 ? 'revealMythic' : tier === 2 ? 'summonSR' : tier === 1 ? 'summonRare' : 'cardFlip');
      if (tier >= 2) sfx.play('cineBoom');
      burstAt(flip, tier);
    }, delay);
  }

  /**
   * Fills the empty altar places around what the player already chose:
   * the same card first, then the same element at the same grade, then the same grade.
   * Leaves rare kinds and legends to the player, like the empty-altar auto pick.
   */
  /** What the auto button puts in: fill around what is there, or with folded filters on;
   *  else the safest set from everything the element row shows */
  private craftAutoPicks(): string[] {
    const foldFiltered = this.rarityFilter !== 'all' || this.typeFilter !== 'all' || this.tribeFilter !== 'all' || this.gradeFilter !== 'all';
    return this.randomCraftSlots.length || foldFiltered ? this.fillCraftSlots() : autoPickRandomCraft3(this.save, this.elFilter);
  }

  private fillCraftSlots(): string[] {
    const picks = [...this.randomCraftSlots];
    const used: Record<string, number> = {};
    for (const id of picks) used[id] = (used[id] ?? 0) + 1;
    const kindLeft = (id: string) =>
      GRADES.reduce((n, g) => n + (this.save.collection[withGrade(baseId(id), g)] ?? 0), 0) - picks.filter(p => baseId(p) === baseId(id)).length;
    // Only what the filters show; rare kinds and legends only when the player filtered for them
    const pickedRare = this.rarityFilter === 'SR' || this.rarityFilter === 'UR';
    const pool = COLLECTIBLE_CARDS.flatMap(b => GRADES.map(g => getCard(withGrade(b.id, g)))).filter(
      c =>
        this.craftFits(c) &&
        (pickedRare || (c.rarity !== 'SR' && c.rarity !== 'UR')) &&
        (this.gradeFilter === 5 || gradeOf(c.id) < 5) &&
        getUnlockedSpareCount(this.save, c.id) - (used[c.id] ?? 0) > 0 &&
        // The last copy of a kind goes in only for three of that same card
        (kindLeft(c.id) > 1 || (picks.length > 0 && picks.every(p => baseId(p) === baseId(c.id))))
    );
    if (!picks.length) {
      if (!pool.length) return [];
      // An empty altar starts from the card with the most spares, lowest grade first; cards made this visit go last
      const firstSpare = (c: CardDef) => getUnlockedSpareCount(this.save, c.id) - (this.craftNew.has(c.id) ? 100 : 0);
      pool.sort((a, b) => gradeOf(a.id) - gradeOf(b.id) || firstSpare(b) - firstSpare(a));
      picks.push(pool[0].id);
      used[pool[0].id] = 1;
    }
    const first = getCard(picks[0]);
    const grade = gradeOf(first.id);
    const rank = (c: CardDef) =>
      (baseId(c.id) === baseId(first.id) && gradeOf(c.id) === grade ? 0 : 4) +
      (c.el === first.el ? 0 : 2) +
      (gradeOf(c.id) === grade ? 0 : 1) +
      gradeOf(c.id) * 0.01;
    // Ties go to the card with the most spares; cards made this visit go last
    const spareOf = (c: CardDef) => getUnlockedSpareCount(this.save, c.id) - (this.craftNew.has(c.id) ? 100 : 0);
    pool.sort((a, b) => rank(a) - rank(b) || spareOf(b) - spareOf(a));
    // Only the same grade: filling must never set up a craft that hands back a lower grade
    for (const c of pool.filter(x => gradeOf(x.id) === grade)) {
      while (picks.length < CRAFT_SIZE && (used[c.id] ?? 0) < getUnlockedSpareCount(this.save, c.id)) {
        picks.push(c.id);
        used[c.id] = (used[c.id] ?? 0) + 1;
      }
      if (picks.length >= CRAFT_SIZE) break;
    }
    return picks;
  }

  /** A short glow on the altar after cards were put in for the player. */
  private nudgePulse(sel: string) {
    const el = this.root.querySelector<HTMLElement>(sel);
    if (!el) return;
    el.classList.remove('is-pulse');
    void el.offsetWidth;
    el.classList.add('is-pulse');
  }

  /**
   * One rule for every dialog: when one opens, the screen behind goes inert and focus moves to its
   * main button; while it stays open, focus stays on the same control across re-renders; when it
   * closes, focus goes back to the control that opened it.
   */
  /** One announcement region that stays put across renders: a region made anew with each render
   *  is often not read by screen readers (TalkBack), so what a tap did is said from here */
  private spoken = '';
  /** Says a line through the announcement region now, even when it is the same line as before */
  private announce(text: string) {
    const live = document.getElementById('sr-live');
    const line = text.replace(/\s+/g, ' ').trim();
    if (!live || !line) return;
    live.textContent = '';
    window.setTimeout(() => {
      live.textContent = line;
    }, 60);
  }
  private speak() {
    let live = document.getElementById('sr-live');
    if (!live) {
      live = document.createElement('div');
      live.id = 'sr-live';
      live.className = 'sr-only';
      live.setAttribute('role', 'status');
      live.setAttribute('aria-live', 'polite');
      document.body.appendChild(live);
    }
    const swapLine =
      this.screen === 'deck' && this.pendingSwapCardId && !this.toastMsg ? `${getCard(this.pendingSwapCardId).name} 바꿔 넣기: 덱에서 뺄 카드를 고르세요` : '';
    const text = (this.toastMsg || swapLine).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (text && this.speakAgain && text === this.spoken) this.announce(text);
    else if (text && text !== this.spoken) live.textContent = text;
    this.spoken = text;
    this.speakAgain = false;
  }

  private syncDialogFocus(hadFocus: string) {
    const dlg = topDialog(this.root);
    for (const child of Array.from(this.root.children) as HTMLElement[]) {
      const behind = Boolean(dlg) && !child.contains(dlg);
      // Only undo the inert this rule set; other code uses inert for its own pauses
      if (behind) {
        child.setAttribute('inert', '');
        child.dataset.modalInert = '1';
      } else if (child.dataset.modalInert) {
        child.removeAttribute('inert');
        delete child.dataset.modalInert;
      }
    }
    const key = dlg ? `${dlg.getAttribute('aria-label') ?? ''}|${dlg.className.split(' ').slice(0, 4).join(' ')}` : '';
    const find = (k: string) => (k ? this.root.querySelector<HTMLElement>(k) : null);
    if (dlg && key !== this.dialogKey) {
      // The press that opened it, if it was just now; else whatever had focus
      if (!this.dialogKey) this.dialogOpener = (performance.now() - this.lastPressAt < 1500 && this.lastPress) || hadFocus;
      const pick = (el: HTMLElement | null) => (el && shown(el) ? el : null);
      const first =
        pick(dlg.querySelector<HTMLElement>('[data-autofocus]')) ??
        pick(dlg.querySelector<HTMLElement>('.hp-go:not([disabled])')) ??
        focusables(dlg)[0];
      first?.focus({ preventScroll: true });
      // Buttons still hidden by an opening animation cannot take focus: hold it on the dialog itself,
      // also when an animation hides the chosen button a frame later
      const hold = () => {
        if (!dlg.isConnected || dlg.contains(document.activeElement)) return;
        dlg.tabIndex = -1;
        dlg.focus({ preventScroll: true });
      };
      hold();
      requestAnimationFrame(() => requestAnimationFrame(hold));
    } else if (!dlg && this.dialogKey) {
      // Back to the control that opened it, or, if that is gone (a craft that emptied the altar),
      // to the screen's main button
      const back =
        find(this.dialogOpener) ??
        this.root.querySelector<HTMLElement>('.screen .dk-foot button:not([disabled]), .screen .hm-go button:not([disabled])');
      back?.focus({ preventScroll: true });
      this.dialogOpener = '';
    } else if (hadFocus) {
      const same = find(hadFocus);
      if (same && (!dlg || dlg.contains(same))) same.focus({ preventScroll: true });
    }
    this.dialogKey = key;
  }

  /** Replays the little shake on an element, even if it shook a moment ago. */
  private nudge(sel: string) {
    const el = this.root.querySelector<HTMLElement>(sel);
    if (!el) return;
    el.classList.remove('is-nudge');
    void el.offsetWidth;
    el.classList.add('is-nudge');
  }

  /** A short note right on the card that was refused, so the reason shows where the finger is. */
  private craftTapNote(cardId: string, text: string, attr = '[data-rc-pick]') {
    const cell = this.root.querySelector<HTMLElement>(`${attr.slice(0, -1)}="${cardId}"]`);
    if (!cell) return;
    cell.classList.remove('is-nudge');
    void cell.offsetWidth;
    cell.classList.add('is-nudge');
    const note = document.createElement('span');
    note.className = 'cf-tap-note';
    note.setAttribute('aria-hidden', 'true');
    note.textContent = text;
    cell.appendChild(note);
    window.setTimeout(() => note.remove(), 1600);
  }

  /** ★★★ and ★★★★ cards in a mixed craft: what comes out is random, often fewer stars. Best first. */
  private starCraftPicks(): string[] {
    const ids = this.randomCraftSlots;
    if (ids.length < CRAFT_SIZE || ids.every(id => baseId(id) === baseId(ids[0]))) return [];
    const stars = (id: string) => (getCard(id).rarity === 'UR' ? 4 : getCard(id).rarity === 'SR' ? 3 : 0);
    return ids.filter(id => stars(id) > 0).sort((a, b) => stars(b) - stars(a));
  }

  /** A craft that asks once more: something good could be lost, or it fails often. */
  private craftIsRisky(): boolean {
    const ids = this.randomCraftSlots;
    if (ids.length !== CRAFT_SIZE) return false;
    const pv = previewRandomCraft3(this.save, ids);
    const floor = pv.odds.length ? pv.odds[0].grade : 1;
    return ids.some(id => gradeOf(id) > floor) || this.starCraftPicks().length > 0 || this.preciousCraftPicks().length > 0 || craftFailPct(pv.minGrade) >= 15;
  }

  /** Altar cards that are the last spare copy of something rare (★★★ and up, or 희귀 grade and up). */
  private preciousCraftPicks(): string[] {
    // Three of one card is the grade-up this screen is for: no warning for spending them
    const ids = this.randomCraftSlots;
    if (ids.length === CRAFT_SIZE && ids.every(id => baseId(id) === baseId(ids[0])) && gradeOf(ids[0]) < 5) return [];
    const count: Record<string, number> = {};
    for (const id of this.randomCraftSlots) count[id] = (count[id] ?? 0) + 1;
    const perBase: Record<string, number> = {};
    for (const id of this.randomCraftSlots) perBase[baseId(id)] = (perBase[baseId(id)] ?? 0) + 1;
    // The last copy of a kind, whatever its rarity: crafting it away leaves the kind only in the book
    const lastOfKind = (id: string) => GRADES.reduce((n, g) => n + (this.save.collection[withGrade(baseId(id), g)] ?? 0), 0) - perBase[baseId(id)] < 1;
    return Object.keys(count).filter(
      id =>
        lastOfKind(id) ||
        (count[id] >= getUnlockedSpareCount(this.save, id) && (getCard(id).rarity === 'SR' || getCard(id).rarity === 'UR' || gradeOf(id) >= 3))
    );
  }

  /** The craft box's filters: element row plus the fold-out. */
  private craftFits(c: CardDef): boolean {
    return (
      (this.elFilter === 'all' || c.el === this.elFilter) &&
      (this.rarityFilter === 'all' || c.rarity === this.rarityFilter) &&
      (this.typeFilter === 'all' || c.type === this.typeFilter) &&
      (this.tribeFilter === 'all' || c.tribe === this.tribeFilter) &&
      (this.gradeFilter === 'all' || gradeOf(c.id) === this.gradeFilter)
    );
  }

  /** The craft film plays (the same for every outcome), stops on its light orb, the orb tells the outcome, then the result. */
  private playCraft(cardId: string, reveal: NonNullable<AppShell['craftReveal']>, kind: CraftShowKind) {
    // No second craft while the film plays
    this.root.querySelector('.cf-screen')?.setAttribute('inert', '');
    playCraftShow({ kind, grade: gradeOf(cardId) }, () => {
      this.craftReveal = reveal;
      this.render();
    });
  }

  /** Scrolls the region road to the next gate, or to the guardian once every gate is cleared. */
  private showNextStone() {
    const path = this.root.querySelector<HTMLElement>('.rg-path');
    const target = path?.querySelector<HTMLElement>('.is-next') ?? path?.querySelector<HTMLElement>('.is-goal') ?? path?.querySelector<HTMLElement>('.kind-boss');
    // Short screens set the next gate a little lower so the gates ahead of it stay clear of the top fade
    const low = path && path.clientHeight < 420 && !target?.classList.contains('kind-boss');
    if (path && target) path.scrollTop = target.offsetTop - path.clientHeight * (low ? 0.62 : 0.56);
  }

  private launchGemSummon(count: 1 | 10) {
    // Taps meant for the reveal that just closed must not buy again
    if (performance.now() - this.revealClosedAt < 1200) return;
    const spec = this.getCurrentGemBannerSpec();
    // The kind used opens next time too (saved with the pull itself)
    this.save.lastGemBanner = { kind: this.gemBannerKind, el: this.gemBannerEl };
    const res = executeGemSummon(this.save, spec, count);
    if (!res.ok || !res.cards) {
      this.toastMsg = res.reason ?? '소환에 실패했습니다.';
      this.render();
      return;
    }
    const coverId = spec.kind === 'element' && spec.element ? PACK_COVER[spec.element] : 'l_valkyrie';
    const packName = spec.kind === 'element' && spec.element ? `${ELEMENTS[spec.element].name} 소환` : '상시 소환';
    sfx.play('packShake');
    this.toastMsg = '';
    this.packReveal = {
      packId: `gem_${spec.kind}_${count}`,
      packName,
      packEl: spec.element,
      isRoyal: count === 10,
      coverId,
      cards: res.cards.slice().sort((a, b) => revealRank(a) - revealRank(b)),
      sureId: count === 10 ? res.cards[9] : undefined,
      newCards: res.newCards ?? [],
      newlyDiscovered: res.newlyDiscovered ?? [],
      refundGold: 0,
      pityTriggered: res.pityTriggered,
      gemReplay: { spec, count },
      stage: 'sealed',
      slashing: false,
      spotIdx: 0,
    };
    this.render();
  }

  private triggerPackSlash() {
    const pr = this.packReveal;
    if (!pr || pr.stage !== 'sealed' || pr.slashing) return;
    pr.slashing = true;
    sfx.play('packSlash');
    this.render();
    const best = Math.max(...pr.cards.map(showTier)) as ShowTier;
    window.setTimeout(() => {
      if (this.packReveal !== pr || pr.stage !== 'sealed') return;
      playFilm('summon', best, () => {
        if (this.packReveal !== pr || pr.stage !== 'sealed') return;
        pr.stage = 'spotlight';
        pr.slashing = false;
        pr.spotIdx = 0;
        this.turnUntil = Math.max(this.turnUntil, Date.now() + 450);
        this.render();
        this.passDullCard();
      });
    }, 480);
  }

  /** In a pull of many, a plain card already owned turns to the next one by itself: taps are for the good ones */
  private passDullCard() {
    const pr = this.packReveal;
    if (!pr || pr.stage !== 'spotlight' || pr.cards.length < 2) return;
    const at = pr.spotIdx;
    const id = pr.cards[at];
    if (at >= pr.cards.length - 1 || RARITY_STAR_COUNTS[getCard(id).rarity] >= 3 || showTier(id) >= 1 || pr.newCards.includes(id) || isFirstFind(pr.cards, pr.newlyDiscovered, at)) return;
    window.setTimeout(() => {
      // Reading its details, or already moved on by a tap: leave it
      if (this.packReveal !== pr || pr.stage !== 'spotlight' || pr.spotIdx !== at || this.modalCardId) return;
      pr.spotIdx++;
      this.render();
      this.passDullCard();
    }, 1100);
  }

  private markDeckHintSeen() {
    try {
      localStorage.setItem(DECK_HINT_KEY, '1');
    } catch {
      /* storage blocked */
    }
  }

  /** The first card that just went in comes into view in the deck list */
  private scrollDeckToNew() {
    this.root.querySelector<HTMLElement>('.dk-tray .is-new')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  private tryRemoveOrQuickSwapDeckCard(outId: string) {
    const deck = getActiveDeck(this.save);
    const idx = deck.cards.lastIndexOf(outId);
    if (idx < 0) return;
    this.deckLastAdded = null;
    this.deckFilled = [];
    this.deckDeleteAsk = false;

    if (this.pendingSwapCardId) {
      const inId = this.pendingSwapCardId;
      if (!canReplaceDeckCardWith(deck.cards, outId, inId)) {
        this.toastMsg = `${josa(getCard(outId).name, '을', '를')} 빼도 ${josa(getCard(inId).name, '은', '는')} 더 넣을 수 없어요 (같은 카드 장수 제한)`;
        this.render();
        return;
      }
      const before = deck.cards.slice();
      deck.cards[idx] = inId;
      this.deckLastAdded = inId;
      this.markDeckHintSeen();
      this.pendingSwapCardId = null;
      this.toastMsg =
        baseId(outId) === baseId(inId)
          ? `${getCard(inId).name} 등급을 ${GRADE_NAMES[gradeOf(outId)]} → ${josaRo(GRADE_NAMES[gradeOf(inId)])} 바꿨어요`
          : `${josa(getCard(outId).name, '을', '를')} ${josaRo(getCard(inId).name)} 바꿨어요`;
      this.pushDeckUndo(before);
      this.deckUndoMsg = null;
      sfx.play('move');
      persistSave(this.save);
      this.render();
      return;
    }

    sfx.play('click');
    const before = deck.cards.slice();
    deck.cards.splice(idx, 1);
    this.markDeckHintSeen();
    this.toastMsg = `${josa(getCard(outId).name, '을', '를')} 뺐어요`;
    this.speakAgain = true;
    this.pushDeckUndo(before);
    this.deckUndoMsg = null;
    persistSave(this.save);
    this.render();
  }

  private bindEvents() {
    this.root.querySelectorAll<HTMLElement>('[data-nav]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        if (btn.dataset.continueRoad) this.continueRoad = true;
        if (btn.dataset.storeTo === 'buy' || btn.dataset.storeTo === 'sell') this.storeTabNext = btn.dataset.storeTo;
        this.navigate(btn.dataset.nav as ScreenId);
      };
    });

    // World Map Normal / Hard ('검은 촛불') Toggle & Region Road Stage Events
    this.root.querySelectorAll<HTMLElement>('[data-world-mode]').forEach(btn => {
      btn.onclick = () => {
        const targetMode = btn.dataset.worldMode as 'normal' | 'hard';
        if (targetMode === 'hard' && !isHardModeUnlocked(this.save)) {
          sfx.play('click');
          this.toastMsg = '보통 모드 마지막 관문(칠흑성좌의 신왕)을 깨면 검은 촛불이 열려요';
          this.render();
          return;
        }
        // The mode already on: nothing to switch
        if ((this.isHardWorld() ? 'hard' : 'normal') === targetMode) return;
        sfx.play('summonRare');
        this.save.worldMode = targetMode;
        // The land picked may be shut in the other mode: pick where that mode's road goes on
        if (this.regionLock(this.selectedRegionId, targetMode === 'hard')) this.selectedRegionId = this.roadRegion().id;
        this.toastMsg = '';
        persistSave(this.save);
        this.render();
        if (targetMode === 'hard' && !hasSeenVn(this.save, 'hard_intro')) {
          this.playVnScript('hard_intro');
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-enter-region]').forEach(btn => {
      btn.onclick = () => {
        const regId = btn.dataset.enterRegion!;
        const lock = isRegionUnlocked(this.save, regId, this.isHardWorld());
        if (!lock.unlocked) {
          sfx.play('click');
          this.toastMsg = `${lock.reason}`;
          this.render();
          return;
        }
        sfx.play('click');
        this.selectedRegionId = regId;
        this.worldViewMode = 'region';
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-region]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.pickRegion!;
        sfx.play('click');
        this.toastMsg = '';
        this.chestInfo = null;
        if (this.selectedRegionId === id && !this.regionLock(id, this.isHardWorld())) this.worldViewMode = 'region';
        this.selectedRegionId = id;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-chest-info]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.chestInfo = this.chestInfo === btn.dataset.chestInfo ? null : btn.dataset.chestInfo!;
        this.toastMsg = '';
        this.render();
      };
    });

    // What is pasted is kept as it is typed, so any redraw keeps it, and 불러오기 wakes only with something to read
    this.root.querySelectorAll<HTMLTextAreaElement>('#backup-code-input').forEach(t => {
      t.oninput = () => {
        this.importDraft = t.value;
        const go = this.root.querySelector<HTMLButtonElement>('[data-act="importBackupCode"]');
        if (go) go.disabled = !t.value.trim();
      };
    });

    this.root.querySelectorAll<HTMLFormElement>('[data-coupon]').forEach(f => {
      const box = f.querySelector('input')!;
      box.oninput = () => {
        this.couponDraft = box.value;
      };
      f.onsubmit = e => {
        e.preventDefault();
        const res = redeemCoupon(this.save, box.value);
        this.couponDraft = res.ok ? '' : box.value;
        this.couponNote = res.ok ? `보석 ${res.gems.toLocaleString()}개와 골드 ${res.gold.toLocaleString()}을 받았어요` : res.reason;
        sfx.play(res.ok ? 'victory' : 'click');
        this.render();
        if (res.ok) showRewardPop({ gems: res.gems, gold: res.gold, label: '쿠폰 등록' });
      };
    });

    // A made code selects whole at a tap, ready to copy by hand when the clipboard is not allowed
    this.root.querySelectorAll<HTMLTextAreaElement>('#backup-code-out').forEach(t => {
      t.onfocus = () => t.select();
      t.onclick = () => t.select();
    });

    // Briefing: an opened fold scrolls into view, so the odds show where the tap was
    this.root.querySelectorAll<HTMLDetailsElement>('.br-more').forEach(d => {
      d.addEventListener('toggle', () => {
        if (d.open) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-open-briefing]').forEach(btn => {
      btn.onclick = () => {
        const stId = btn.dataset.openBriefing!;
        if (!isWorldStageUnlocked(this.save, stId, this.isHardWorld())) {
          sfx.play('click');
          const hw = this.isHardWorld();
          const cl = this.clearedStageList(hw);
          const gate = WORLD_REGIONS.find(r => r.stages.some(x => x.id === stId))?.stages.find(x => !cl.includes(x.id) && isWorldStageUnlocked(this.save, x.id, hw));
          this.toastMsg = gate ? `${gate.stageNo}관문을 먼저 지나야 열려요` : '앞 관문을 먼저 지나야 해요';
          this.render();
          return;
        }
        sfx.play('click');
        this.briefingStageId = stId;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-briefing]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.briefingStageId = null;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-launch-world-stage]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const st = getStageFor(this.save, btn.dataset.launchWorldStage!, this.isHardWorld());
        if (!st) return;
        sfx.play('click');
        this.initiateWorldStage(st);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-reg-chest]').forEach(btn => {
      btn.onclick = () => {
        const hard = this.isHardWorld();
        const reg = getWorldRegion(this.selectedRegionId);
        const chest = reg.starChests.find(c => c.id === btn.dataset.claimRegChest);
        if (!chest) return;
        const stars = getRegionEarnedStars(this.save, reg.id, hard).earned;
        const res = claimRegionStarChest(this.save, chest, stars, hard);
        if (!res.ok) return;
        sfx.play('victory');
        const c = getCard(chestRewardCard(chest, hard));
        this.craftReveal = {
          kicker: `${hard ? '검은 촛불 · ' : ''}${reg.name}, 별 ${chest.reqStars}개 보상`,
          title: chest.titleBadge ? `칭호 '${chest.titleBadge}'` : '별 상자를 열었어요',
          subtitle: `보석 ${chest.rewardGems}개, ${chest.rewardGold.toLocaleString()}골드, ${c.name} (${GRADE_NAMES[gradeOf(c.id)]})`,
          cardId: c.id,
          pop: { gems: chest.rewardGems, gold: chest.rewardGold, label: '별 상자' },
        };
        showChestOpen(() => this.render());
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-play-vn]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const vnId = btn.dataset.playVn!;
        sfx.play('click');
        this.playVnScript(vnId);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-locked-hero]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const id = btn.dataset.lockedHero as MasterDef['id'];
        this.lockedTap = id;
        if (!this.shouldShowWelcomeOnboarding()) {
          this.toastMsg =
            HERO_UNLOCK_NOTE[id] ??
            `${josa(MASTERS[id].name.split(' ').pop() ?? '', '은', '는')} 보스 클리어 시 합류해요`;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-starter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.pendingStarterMaster = btn.dataset.pickStarter as MasterDef['id'];
        this.lockedTap = null;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-rival]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        if (btn.dataset.pickRival === 'locked') {
          this.toastMsg = btn.dataset.lockWhy ?? '아직 잠겨 있어요';
          this.render();
          return;
        }
        this.toastMsg = '';
        this.skirmishStageIdx = Number(btn.dataset.pickRival);
        saveSkirmishPick(this.skirmishStageIdx, this.skirmishDiff);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-duel-mode]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.skirmishDeckMode = btn.dataset.duelMode === 'random' ? 'random' : 'mine';
        this.toastMsg = this.skirmishDeckMode === 'random' ? '두 사람 모두 같은 등급의 무작위 덱으로 싸워요 (찾은 카드만)' : '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-diff]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.skirmishDiff = btn.dataset.pickDiff as SkirmishLevel;
        saveSkirmishPick(this.skirmishStageIdx, this.skirmishDiff);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-slot]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.save.activeDeckIdx = Number(btn.dataset.deckSlot);
        this.deckListOpen = false;
        // A pending delete or rebuild belongs to the deck it was asked on, never the next one
        this.deckDeleteAsk = false;
        this.deckNewAsk = false;
        this.deckDeleted = null;
        this.deckAutoAsk = false;
        this.deckRenaming = false;
        this.deckBefore = null;
        this.deckFilled = [];
        this.deckLastAdded = null;
        this.pendingSwapCardId = null;
        this.toastMsg = '';
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-master]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const deck = getActiveDeck(this.save);
        const mid = btn.dataset.pickMaster as MasterDef['id'];
        deck.masterId = mid;
        deck.style = isStyleBUnlocked(this.save, mid) ? getMasterStyle(this.save, mid) : 'A';
        this.deckBefore = null;
        const el = MASTERS[mid].el;
        const suits = el === 'neutral' || deck.cards.filter(id => getCard(id).el === el).length * 3 >= deck.cards.length;
        this.toastMsg = `주인공을 ${josaRo(MASTERS[mid].name.split(' ').pop()!)} 바꿨어요${suits ? '' : ` · 추천 덱을 누르면 ${ELEMENTS[el].name} 덱으로 짜요`}`;
        this.deckInfoOpen = false;
        this.heroPeek = null;
        persistSave(this.save);
        this.render();
        this.root.querySelector<HTMLElement>('.dk-chip')?.focus({ preventScroll: true });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-hero-peek]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.heroPeek = btn.dataset.heroPeek as MasterDef['id'];
        this.toastMsg = '';
        this.render();
        this.root.querySelector<HTMLElement>('.hr-face.on')?.focus({ preventScroll: true });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-style]').forEach(btn => {
      btn.onclick = () => {
        const mid = btn.dataset.styleMaster as MasterDef['id'];
        const style = btn.dataset.pickStyle as MasterStyle;
        const deckIdx = btn.dataset.styleDeck !== undefined ? Number(btn.dataset.styleDeck) : undefined;
        if (style === 'B' && !isStyleBUnlocked(this.save, mid)) {
          sfx.play('click');
          this.toastMsg = `${MASTERS[mid].name.split(' ').pop()} Lv.3 달성 시 유파 B(${MASTERS[mid].styleBName})가 해금돼요 (현재 Lv.${heroLevel(this.save, mid)})`;
          this.render();
          return;
        }
        sfx.play('move');
        setMasterStyle(this.save, mid, style, deckIdx);
        this.toastMsg = `전술 유파 ${style}: ${style === 'B' ? MASTERS[mid].styleBName : MASTERS[mid].skillName}`;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-el-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.elFilter = btn.dataset.elFilter as ElementType | 'all';
        if (this.screen === 'craft') {
          this.toastMsg = '';
          this.craftScrollTop = true;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-grade-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const g = btn.dataset.gradeFilter!;
        this.gradeFilter = g === 'all' ? 'all' : (Number(g) as Grade);
        if (this.screen === 'craft') {
          this.toastMsg = '';
          this.deckFilterOpen = false;
          this.craftScrollTop = true;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rarity-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.rarityFilter = btn.dataset.rarityFilter as Rarity | 'all';
        if (this.screen === 'craft') {
          this.toastMsg = '';
          this.deckFilterOpen = false;
          this.craftScrollTop = true;
        }
        this.render();
      };
    });

    const searchInput = this.root.querySelector<HTMLInputElement>('#deck-card-search');
    if (searchInput) {
      let composing = false;
      let wait = 0;
      const apply = () => {
        window.clearTimeout(wait);
        if (searchInput.value === this.deckSearchQuery) return;
        const pos = searchInput.selectionStart ?? searchInput.value.length;
        this.deckSearchQuery = searchInput.value;
        this.render();
        const nextInp = this.root.querySelector<HTMLInputElement>('#deck-card-search');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(pos, pos);
        }
      };
      // A redraw in the middle of a Korean syllable would break it: wait for the syllable, then a short pause
      searchInput.addEventListener('compositionstart', () => (composing = true));
      searchInput.addEventListener('compositionend', () => {
        composing = false;
        window.clearTimeout(wait);
        wait = window.setTimeout(apply, 250);
      });
      searchInput.oninput = () => {
        if (composing) return;
        window.clearTimeout(wait);
        wait = window.setTimeout(apply, 250);
      };
      searchInput.onkeydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          apply();
          searchInput.blur();
        }
      };
    }

    this.root.querySelectorAll<HTMLElement>('[data-deck-sort]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.deckSortBy = btn.dataset.deckSort as 'cost' | 'rarity' | 'grade' | 'name';
        this.render();
        this.root.querySelector<HTMLElement>(`[data-deck-sort="${this.deckSortBy}"]`)?.focus();
      };
    });

    const renameInput = this.root.querySelector<HTMLInputElement>('#deck-rename-input');
    if (renameInput) {
      renameInput.onkeydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.root.querySelector<HTMLElement>('[data-act="saveDeckRename"]')?.click();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          this.deckRenaming = false;
          this.deckDeleteAsk = false;
          if (this.toastMsg.includes('한 번 더 누르면 지워져요')) this.toastMsg = '';
          this.render();
        }
      };
    }

    this.root.querySelectorAll<HTMLElement>('[data-tier-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const v = btn.dataset.tierFilter;
        this.tierFilter = v === '1' || v === '2' || v === '3' ? (Number(v) as 1 | 2 | 3) : 'all';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-type-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.typeFilter = btn.dataset.typeFilter as CardType | 'all';
        // Tribes belong to creatures: the tribe row hides, so its filter must not stay on unseen
        if (this.typeFilter !== 'all' && this.typeFilter !== 'creature') {
          this.tribeFilter = 'all';
          this.tierFilter = 'all';
        }
        if (this.screen === 'craft') {
          this.toastMsg = '';
          this.deckFilterOpen = false;
          this.craftScrollTop = true;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-tribe-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.tribeFilter = btn.dataset.tribeFilter as Tribe | 'all';
        if (this.screen === 'craft') {
          this.toastMsg = '';
          this.deckFilterOpen = false;
          this.craftScrollTop = true;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-add]').forEach(btn => {
      btn.onclick = () => {
        // The finger that held a card open lifts here: that is not a tap on the card
        if (Date.now() - this.holdOpenedAt < 400) return;
        const id = btn.dataset.deckAdd!;
        // From the card detail too: the detail closes and the deck shows the change
        this.modalCardId = null;
        this.deckAutoAsk = false;
        this.deckDeleteAsk = false;
        const deck = getActiveDeck(this.save);
        const room = deckRoomFor(deck.cards, this.save.collection, id);
        const spare = (this.save.collection[id] ?? 0) > deck.cards.filter(x => x === id).length;
        this.deckLastAdded = null;
        this.deckFilled = [];
        if (room > 0 && deck.cards.length < MAX_DECK_SIZE) {
          deck.cards.push(id);
          this.deckLastAdded = id;
          this.pendingSwapCardId = null;
          this.deckBefore = null;
          this.markDeckHintSeen();
          const done = deck.cards.length === MAX_DECK_SIZE && validateDeck(deck.cards, this.save.collection).ok;
          sfx.play(done ? 'move' : 'click');
          const lv1Now = countLv1Creatures(deck.cards);
          this.toastMsg = done
            ? `${josa(getCard(id).name, '을', '를')} 넣어 덱이 완성됐어요 · 이제 출전할 수 있어요`
            : deck.cards.length === MAX_DECK_SIZE && lv1Now < MIN_LV1_CREATURES
              ? `${MAX_DECK_SIZE}장이 찼지만 Lv.1 생물이 ${lv1Now} / ${MIN_LV1_CREATURES}장이라 아직 출전할 수 없어요`
              : `${josa(getCard(id).name, '을', '를')} 넣었어요`;
          this.deckDone = done;
          this.speakAgain = true;
          persistSave(this.save);
        } else if (spare && deck.cards.some(outId => canReplaceDeckCardWith(deck.cards, outId, id))) {
          // Full deck, or too many copies of this card: wait for the card that leaves
          sfx.play('click');
          this.pendingSwapCardId = this.pendingSwapCardId === id ? null : id;
          this.toastMsg = '';
          this.deckSwapScroll = true;
        } else {
          this.pendingSwapCardId = null;
          this.toastMsg = this.deckBlockWhy?.(id) ?? (spare ? '이 카드는 더 넣을 수 없어요' : '가진 카드를 모두 넣었어요');
        }
        this.render();
        // The card that just went in comes into view in the deck list
        this.root.querySelector<HTMLElement>(this.deckSwapScroll ? '.dk-tray .swap-cand' : '.dk-tray .is-new')?.scrollIntoView({ block: 'nearest', inline: this.deckSwapScroll ? 'center' : 'nearest' });
        this.deckSwapScroll = false;
      };
    });

    // Hold or right-click a card to read it
    this.root.querySelectorAll<HTMLElement>('[data-hold-card]').forEach(el => {
      let timer = 0;
      let from = [0, 0];
      const open = () => {
        timer = 0;
        sfx.play('click');
        this.holdOpenedAt = Date.now();
        this.modalCardId = el.dataset.holdCard!;
        this.modalReturn = el.matches('[data-deck-tray-tap]')
          ? `.dk-tray [data-hold-card="${el.dataset.holdCard}"]`
          : this.screen === 'craft'
            ? `.cf-screen [data-hold-card="${el.dataset.holdCard}"]`
            : `[data-deck-add="${el.dataset.holdCard}"]`;
        this.render();
      };
      const stop = () => {
        window.clearTimeout(timer);
        timer = 0;
      };
      el.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        from = [e.clientX, e.clientY];
        timer = window.setTimeout(open, 420);
      });
      el.addEventListener('pointermove', e => {
        if (timer && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) stop();
      });
      for (const end of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(end, stop);
      el.addEventListener('contextmenu', e => {
        e.preventDefault();
        if (timer || (e as PointerEvent).pointerType !== 'touch') {
          stop();
          open();
        }
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-tray-tap]').forEach(el => {
      el.onclick = () => {
        if (Date.now() - this.holdOpenedAt < 400) return;
        this.modalCardId = null;
        this.deckAutoAsk = false;
        this.tryRemoveOrQuickSwapDeckCard(el.dataset.deckTrayTap!);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-shop-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        if (btn.dataset.shopPick === 'gold') {
          this.goldTab = true;
        } else {
          this.goldTab = false;
          this.gemBannerKind = btn.dataset.shopPick as GemBannerKind;
        }
        this.confirmResetSave = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-sell-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.sellPick = btn.dataset.sellPick!;
        this.sellAsk = '';
        this.bulkAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-gem-el]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.gemBannerEl = btn.dataset.gemEl as Exclude<ElementType, 'neutral'>;
        this.toastMsg = '';
        this.render();
      };
    });


    this.root.querySelectorAll<HTMLElement>('[data-slash-pouch]').forEach(pouch => {
      pouch.onclick = () => this.triggerPackSlash();
      pouch.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.triggerPackSlash();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-store-sort]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.storeSort = btn.dataset.storeSort as 'book' | 'price' | 'spare';
        this.render();
        this.root.querySelector<HTMLElement>(`[data-store-sort="${this.storeSort}"]`)?.focus();
      };
    });

    // Store tabs: arrow keys move between them, as a tab list should
    this.root.querySelectorAll<HTMLElement>('[role="tab"][data-store-tab]').forEach(btn => {
      btn.onkeydown = e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const tabs = [...this.root.querySelectorAll<HTMLElement>('[role="tab"][data-store-tab]')];
        tabs[(tabs.indexOf(btn) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]?.click();
        this.root.querySelector<HTMLElement>(`[role="tab"][data-store-tab="${this.storeTab}"]`)?.focus();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-store-tab]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.storeTab = btn.dataset.storeTab as 'buy' | 'goods' | 'sell';
        this.sellAsk = '';
        this.bulkAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    // Store gifts: the countdown moves, and the gifts reopen at midnight without leaving the screen
    if (this.screen === 'store' && !this.stTick) {
      let day = todayDateKey();
      this.stTick = window.setInterval(() => {
        if (this.screen !== 'store') {
          clearInterval(this.stTick);
          this.stTick = 0;
          return;
        }
        if (todayDateKey() !== day) {
          day = todayDateKey();
          if (!this.modalCardId && !this.bulkAsk) this.render();
          return;
        }
        const el = this.root.querySelector('[data-st-reset]');
        if (el) el.textContent = this.clockWentBack() ? '기기 날짜를 확인해 주세요' : storeResetLeft();
      }, 20000);
    }

    // The boss row scrolls sideways: keep the chosen boss in view after each render
    const bossOn = this.root.querySelector<HTMLElement>('.is-boss-pips .on');
    if (bossOn?.parentElement) {
      const row = bossOn.parentElement;
      row.scrollLeft = bossOn.offsetLeft - (row.clientWidth - bossOn.offsetWidth) / 2;
    }

    // Swiping the stage steps to the neighbour, same as tapping it
    this.root.querySelectorAll<HTMLElement>('[data-fan]').forEach(fan => {
      let x = 0;
      fan.addEventListener('touchstart', e => (x = e.touches[0].clientX), { passive: true });
      fan.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - x;
        if (Math.abs(dx) < 40) return;
        e.preventDefault();
        // A swipe steps to the next or previous element in the pip row
        const pips = [...this.root.querySelectorAll<HTMLElement>('.sm-pips [data-gem-el]')];
        const at = pips.findIndex(b => b.classList.contains('on'));
        if (at >= 0) pips[(at + (dx < 0 ? 1 : -1) + pips.length) % pips.length]?.click();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-pack]').forEach(el => {
      el.onclick = () => {
        // A results page just shown does not close on taps meant for the card before it
        if (Date.now() < this.replayReadyAt) {
          // Held back, but it still answers with a small shake
          el.classList.remove('is-nudge');
          void el.offsetWidth;
          el.classList.add('is-nudge');
          return;
        }
        this.packReveal = null;
        this.revealClosedAt = performance.now();
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-inspect-card]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        if (el.dataset.codexSeen) {
          const seen = this.codexSeenIds() ?? new Set<string>();
          seen.add(el.dataset.codexSeen);
          this.saveCodexSeenIds(seen);
        }
        this.mysteryModalCard = null;
        this.modalCardId = el.dataset.inspectCard!;
        // Stepping through cards in the codex: the book turns with them, so closing lands on the last one seen
        if (this.screen === 'collection') {
          const to = this.codexPageOf(this.modalCardId);
          const spread = WIDE_BOOK?.matches ? 2 : 1;
          if (to >= 0 && Math.floor(to / spread) !== Math.floor(this.codexPage / spread)) this.codexPage = to;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-inspect-mystery]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        this.modalCardId = null;
        this.mysteryModalCard = {
          id: el.dataset.inspectMystery!,
          codexNo: Number(el.dataset.codexNo ?? '1'),
        };
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-toggle-lock]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        const cid = el.dataset.toggleLock!;
        const nowLocked = toggleCardLock(this.save, cid);
        // Store: keep the card you just locked or unlocked in view, even though the grid moves it
        if (this.screen === 'store') {
          this.sellPick = cid;
          this.sellAsk = '';
        }
        sfx.play('click');
        const wasOnAltar = this.screen === 'craft' && this.randomCraftSlots.includes(cid);
        this.toastMsg = nowLocked
          ? wasOnAltar
            ? '잠가서 제단에서 뺐어요. 잠근 카드는 재료로 쓰지 않아요'
            : this.screen === 'store'
              ? '잠갔어요. 잠근 카드는 팔지 않아요'
              : '잠갔어요. 한 번에 팔기와 자동 채우기에서 빠져요'
          : '잠금을 풀었어요';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-modal]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.modalCardId = null;
        this.mysteryModalCard = null;
        // A sale asked on the card's page is called off with the page
        if (this.sellAsk) {
          this.sellAsk = '';
          if (/한 번 더 누르면 팔아요/.test(this.toastMsg)) this.toastMsg = '';
        }
        const back = this.modalReturn;
        this.modalReturn = null;
        this.render();
        if (back) this.root.querySelector<HTMLElement>(back)?.focus();
      };
    });

    // A tap while the result is still turning shows it at once instead of being lost
    const turning = this.root.querySelector<HTMLElement>('.turn-room');
    if (turning && this.craftReveal) {
      // Once the buttons show, focus held on the dialog moves to the main one
      const settle = () => {
        const a = document.activeElement;
        if (a === turning || a === document.body) turning.querySelector<HTMLElement>('.hp-go')?.focus({ preventScroll: true });
      };
      const ready = () => {
        if (!turning.isConnected) return;
        turning.classList.add('is-ready');
        settle();
      };
      turning.querySelector('.hp-dock')?.addEventListener('animationend', settle, { once: true });
      turning.addEventListener('pointerdown', e => {
        if (turning.classList.contains('is-ready') || (e.target as HTMLElement).closest('button:not([data-close-craft-reveal])')) return;
        this.turnUntil = 0;
        ready();
      });
      window.setTimeout(ready, 1600);
    }

    this.root.querySelectorAll<HTMLElement>('[data-close-craft-reveal]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        // Not before the card has turned face up
        if (Date.now() < this.turnUntil) return;
        if (this.craftReveal?.pop) showRewardPop(this.craftReveal.pop);
        this.craftReveal = null;
        // Again: the altar is filled the same way the auto button would
        if (el.dataset.closeCraftReveal === 'again') {
          const picks = this.craftAutoPicks();
          if (picks.length === CRAFT_SIZE) this.randomCraftSlots = picks;
          else {
            const filtered = this.elFilter !== 'all' || this.rarityFilter !== 'all' || this.typeFilter !== 'all' || this.tribeFilter !== 'all' || this.gradeFilter !== 'all';
            this.toastMsg = filtered ? `조건에 맞는 남는 카드가 ${CRAFT_SIZE}장보다 적어요` : `남는 카드가 ${CRAFT_SIZE}장보다 적어요`;
          }
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-equip]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        sfx.play('click');
        this.equipModalOpen = false;
        this.equipTries = {};
        this.equipUpAsk = null;
        this.equipUseAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    // A pending second tap in the gear room (겉모습 올리기, 덱 주인공 바꾸기) is called off; back presses this first
    this.root.querySelectorAll<HTMLElement>('[data-cancel-equip-ask]').forEach(el => {
      el.onclick = () => {
        sfx.play('click');
        this.equipUpAsk = null;
        this.equipUseAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-mission]').forEach(el => {
      el.onclick = () => {
        sfx.play('click');
        this.missionModalOpen = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-gift]').forEach(el => {
      el.onclick = e => {
        if (el.dataset.closeGift === 'bg' && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        sfx.play('click');
        this.craftGiftNote = false;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-decklist]').forEach(el => {
      el.onclick = e => {
        // The backdrop closes the sheet only when the tap lands outside the card
        if (el.dataset.closeDecklist === 'bg' && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        sfx.play('click');
        this.deckListOpen = false;
        this.deckNewAsk = false;
        this.render();
        this.root.querySelector<HTMLElement>('.dk-list-btn')?.focus();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-odds]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.oddsModalOpen = false;
        this.oddsStandard = false;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-eq-master]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const mid = btn.dataset.eqMaster as MasterDef['id'];
        this.equipMasterId = mid;
        // Another hero opens like the room does: on its first empty slot, not on the style tab
        const worn = getMasterEquippedIds(this.save, mid);
        const empty = (['head', 'armor', 'weapon'] as const).find(sl => !worn[sl]);
        if (empty) {
          this.equipSlotTab = empty;
          this.equipStyleTab = false;
        }
        this.equipTries = {};
        this.equipUpAsk = null;
        this.equipUseAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-eq-slot]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        if (btn.dataset.eqSlot === 'style') this.equipStyleTab = true;
        else {
          this.equipStyleTab = false;
          this.equipSlotTab = btn.dataset.eqSlot as EquipSlot;
        }
        this.equipUpAsk = null;
        this.equipUseAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    /** Puts a piece (or nothing, '') on a slot of the hero in the gear room and saves at once */
    const wear = (slotId: EquipSlot, eqId: string) => {
      const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
      const all = this.save.masterEquip ?? { ...DEFAULT_MASTER_EQUIP };
      all[mid] = { ...getMasterEquippedIds(this.save, mid), [slotId]: eqId };
      this.save.masterEquip = all;
      setHeroLooks(this.save);
      persistSave(this.save);
    };
    const goldShort = (need: number) => `골드가 ${(need - this.save.gold).toLocaleString()} 모자라요 · 관문과 자유 대전에서 이기면 모여요`;
    // When a piece makes (or grows) a set, the note names the set and what it now adds
    const gearMid = () => this.equipMasterId ?? getActiveDeck(this.save).masterId;
    const setNote = (before: MasterEquipBonus, after: MasterEquipBonus) => {
      if (after.setBonusTitle && after.setBonusTitle !== before.setBonusTitle) {
        const gained = lostSetLines(after, before);
        return ` · ✦ ${after.setBonusTitle}: ${gained.length ? gained.join(' · ') : after.setBonusDesc ?? ''}`;
      }
      return before.setBonusTitle && !after.setBonusTitle ? ` · ${before.setBonusTitle} 효과가 꺼졌어요` : '';
    };

    // A tap on a piece: owned ones go on at once (free, and back with one more tap), others are shown on the hero first
    this.root.querySelectorAll<HTMLElement>('[data-try-gear]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.tryGear!;
        const def = findEquipDef(id);
        if (!def) return;
        const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
        this.equipUpAsk = null;
        this.equipUseAsk = false;
        if (isEquipOwned(this.save, mid, id)) {
          delete this.equipTries[def.slot];
          const before = getMasterEquippedIds(this.save, mid);
          if (before[def.slot] !== id) {
            const wasEmpty = !before[def.slot];
            const setBefore = resolveMasterEquipBonus(this.save, mid);
            wear(def.slot, id);
            const setAfter = resolveMasterEquipBonus(this.save, mid);
            sfx.play('move');
            this.toastMsg = `${josa(def.name, '을', '를')} 입었어요${setNote(setBefore, setAfter)}`;
            // Filling an empty slot moves on to the next empty one
            if (wasEmpty) {
              const nowWorn = getMasterEquippedIds(this.save, mid);
              const nextEmpty = (['head', 'armor', 'weapon'] as const).find(sl => !nowWorn[sl]);
              if (nextEmpty) this.equipSlotTab = nextEmpty;
            }
          } else {
            sfx.play('click');
            this.toastMsg = '';
          }
        } else {
          sfx.play('click');
          // A second tap takes the tried piece off again
          if (this.equipTries[def.slot] === id) delete this.equipTries[def.slot];
          else this.equipTries[def.slot] = id;
          this.toastMsg = '';
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-unequip]').forEach(btn => {
      btn.onclick = () => {
        const slotId = btn.dataset.unequip as EquipSlot;
        const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
        const was = findEquipDef(getMasterEquippedIds(this.save, mid)[slotId]);
        if (!was) return;
        wear(slotId, NO_GEAR);
        sfx.play('click');
        delete this.equipTries[slotId];
        this.equipUpAsk = null;
        this.toastMsg = `${josa(was.name, '을', '를')} 벗었어요`;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-unlock-equip]').forEach(btn => {
      btn.onclick = () => {
        const def = findEquipDef(btn.dataset.unlockEquip);
        if (!def || isEquipOwned(this.save, gearMid(), def.id)) return;
        if (this.save.gold < def.unlockGold) {
          sfx.play('click');
          this.toastMsg = goldShort(def.unlockGold);
          this.render();
          return;
        }
        // Gold spent in this room asks twice, like 강화
        if (this.equipUpAsk !== `buy:${def.id}`) {
          sfx.play('click');
          this.equipUpAsk = `buy:${def.id}`;
          this.toastMsg = `${def.unlockGold.toLocaleString()}골드로 살까요? 한 번 더 누르면 사서 입어요`;
          this.render();
          return;
        }
        this.save.gold -= def.unlockGold;
        grantEquip(this.save, gearMid(), def.id);
        delete this.equipTries[def.slot];
        this.equipUpAsk = null;
        const setBefore = resolveMasterEquipBonus(this.save, gearMid());
        wear(def.slot, def.id);
        this.toastMsg = `${josa(def.name, '을', '를')} 사서 입었어요${setNote(setBefore, resolveMasterEquipBonus(this.save, gearMid()))}`;
        sfx.play('summonRare');
        this.render();
        // A new piece is put on with the same burst of light as a 강화 that worked
        this.root.querySelector('.gear-room')?.classList.add('is-forged');
      };
    });

    // Everything tried on, at once: the same prices added up, and the same two taps
    const buyTried = this.root.querySelector<HTMLElement>('[data-buy-tried]');
    if (buyTried)
      buyTried.onclick = () => {
        const mid = gearMid();
        const defs = Object.values(this.equipTries).flatMap(id => findEquipDef(id) ?? []).filter(d => !isEquipOwned(this.save, mid, d.id));
        const cost = defs.reduce((n, d) => n + d.unlockGold, 0);
        if (!defs.length) return;
        if (this.save.gold < cost || this.equipUpAsk !== 'buy:all') {
          sfx.play('click');
          const short = this.save.gold < cost;
          this.equipUpAsk = short ? null : 'buy:all';
          this.toastMsg = short ? goldShort(cost) : `${defs.length}개를 ${cost.toLocaleString()}골드로 살까요? 한 번 더 누르면 사서 입어요`;
          this.render();
          return;
        }
        const setBefore = resolveMasterEquipBonus(this.save, mid);
        this.save.gold -= cost;
        for (const d of defs) {
          grantEquip(this.save, mid, d.id);
          wear(d.slot, d.id);
        }
        this.equipTries = {};
        this.equipUpAsk = null;
        this.toastMsg = `장비 ${defs.length}개를 사서 입었어요${setNote(setBefore, resolveMasterEquipBonus(this.save, mid))}`;
        sfx.play('summonRare');
        this.render();
        this.root.querySelector('.gear-room')?.classList.add('is-forged');
      };

    // 강화: the first tap shows the next look on the hero and asks, the second pays and rolls the shown odds
    this.root.querySelectorAll<HTMLElement>('[data-upgrade-equip]').forEach(btn => {
      btn.onclick = () => {
        const def = findEquipDef(btn.dataset.upgradeEquip);
        const mid = gearMid();
        if (!def || !isEquipOwned(this.save, mid, def.id)) return;
        const cost = nextEquipTierPrice(this.save, mid, def.id);
        if (cost === null) return;
        const tier = (equipTierOf(this.save, mid, def.id) + 1) as 2 | 3;
        if (this.save.gold < cost) {
          sfx.play('click');
          this.equipUpAsk = null;
          this.toastMsg = goldShort(cost);
          this.render();
          return;
        }
        if (this.equipUpAsk !== def.id) {
          sfx.play('click');
          this.equipUpAsk = def.id;
          this.toastMsg = `겉모습만 바뀌고 능력은 그대로예요 · 실패하면 ${cost.toLocaleString()}골드만 써요`;
          this.render();
          return;
        }
        const res = tryUpgradeEquip(this.save, mid, def.id);
        if (!res) return;
        this.equipUpAsk = null;
        setHeroLooks(this.save);
        this.toastMsg = res.up
          ? `✦ 강화 성공! ${def.name} 겉모습이 ${josa(EQUIP_TIER_NAMES[tier], '이', '가')} 됐어요`
          : `강화 실패 · 장비는 그대로고 ${cost.toLocaleString()}골드를 썼어요`;
        sfx.play(res.up ? 'summonRare' : 'thump');
        persistSave(this.save);
        this.render();
        this.root.querySelector('.gear-room')?.classList.add(res.up ? 'is-forged' : 'is-misforged');
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-day7-boss]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const id = btn.dataset.day7Boss!;
        // A face first opens that boss's card to look at; the choice is made from there
        if (!btn.closest('.card-room') && id !== this.day7BossChoice) {
          this.modalCardId = withGrade(id, gradeOf(ATTENDANCE_DAYS[ATTENDANCE_DAYS.length - 1].bonusCardId!));
          this.render();
          return;
        }
        this.day7BossChoice = id;
        // Chosen from the card's own window: it closes back onto attendance
        if (btn.closest('.card-room')) this.modalCardId = null;
        try {
          localStorage.setItem('card_road_day7_pick', this.day7BossChoice);
        } catch {
          /* storage blocked: the pick lasts this run */
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-mission-tab]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.missionSubTab = btn.dataset.missionTab as 'attendance' | 'missions' | 'achievements';
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-mission]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.claimMission!;
        const res = claimMissionReward(this.save, id);
        if (!res.ok) {
          // A new day may have just changed the board: say so and show it
          sfx.play('click');
          this.toastMsg = res.reason ?? '새 날이 되어 미션이 바뀌었어요';
          this.render();
          return;
        }
        sfx.play('victory');
        const def = MISSION_DEFS.find(m => m.id === id);
        this.toastMsg = `「${def?.title ?? '미션'}」 보석 ${res.rewardGems ?? 0}개를 받았어요`;
        this.render();
        showRewardPop({ gems: res.rewardGems, label: def?.title });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-mission-go]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const to = btn.dataset.missionGo!;
        this.missionModalOpen = false;
        this.toastMsg = '';
        if (to === 'daily') {
          this.dailyOpen = true;
          this.navigate('home');
        } else this.navigate(to as ScreenId);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-day-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.dayPick = Number(btn.dataset.dayPick);
        this.toastMsg = '';
        this.render();
      };
    });

    const turnRule = (to: number) => {
      sfx.play('cardFlip');
      this.rulePage = to;
      this.ruleToc = false;
      this.render();
    };
    this.root.querySelectorAll<HTMLElement>('[data-rule-page]').forEach(btn => {
      btn.onclick = () => turnRule(Number(btn.dataset.rulePage));
    });
    const page = this.root.querySelector<HTMLElement>('.ru-screen');
    if (page) {
      let x = 0;
      page.addEventListener('touchstart', e => (x = e.touches[0].clientX), { passive: true });
      page.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - x;
        const to = this.rulePage + (dx < 0 ? 1 : -1);
        if (Math.abs(dx) > 40 && this.root.querySelector(`.ru-dots [data-rule-page="${to}"]`)) turnRule(to);
      });
    }

    this.root.querySelectorAll<HTMLElement>('[data-vn-speed]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.save.vnSpeed = btn.dataset.vnSpeed as VnTextSpeed;
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-tap-place]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.save.tapToPlace = btn.dataset.tapPlace === '1';
        syncTapToPlace(this.save.tapToPlace);
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-bt-speed]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const spd = Number(btn.dataset.btSpeed) === 2 ? 2 : 1;
        // 2배속 is a right (bought, or 30 minutes from an ad), not a setting: without it the choice stays 1배속
        if (spd === 2 && speedBoostLeftMs(this.save) <= 0) {
          this.speedNote = '2배속은 전투 중 속도 버튼에서 광고를 보면 30분 동안 쓸 수 있어요';
          this.render();
          return;
        }
        this.speedNote = '';
        this.save.defaultBattleSpeed = spd;
        syncDefaultBattleSpeed(spd);
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rc-pick]').forEach(el => {
      el.onclick = () => {
        const cid = el.dataset.rcPick!;
        this.bulkCraftAsk = false;
        const already = this.randomCraftSlots.filter(x => x === cid).length;
        if (already >= getUnlockedSpareCount(this.save, cid)) {
          this.toastMsg = '이 카드는 남는 장을 모두 넣었어요';
          this.render();
          this.craftTapNote(cid, '남는 장이 없어요');
          return;
        }
        if (this.randomCraftSlots.length >= CRAFT_SIZE) {
          this.toastMsg = '자리가 다 찼어요. 제단의 카드를 누르면 빠져요';
          this.render();
          this.nudge('.cf-altar');
          this.craftTapNote(cid, '자리가 다 찼어요');
          return;
        }
        sfx.play('click');
        this.randomCraftSlots.push(cid);
        this.craftAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rc-add]').forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.rcAdd!;
        if (this.randomCraftSlots.length >= CRAFT_SIZE) return;
        sfx.play('click');
        this.randomCraftSlots.push(cid);
        this.craftAsk = false;
        this.modalCardId = null;
        this.toastMsg = `${getCard(cid).name}${josa(getCard(cid).name, '을', '를').slice(getCard(cid).name.length)} 재료로 넣었어요`;
        this.render();
        this.nudgePulse('.cf-altar');
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rc-locked]').forEach(el => {
      el.onclick = () => {
        sfx.play('click');
        this.toastMsg = '길게 눌러 잠금을 풀면 재료로 쓸 수 있어요';
        this.render();
        this.craftTapNote(el.dataset.rcLocked!, '잠긴 카드예요', '[data-rc-locked]');
      };
    });

    // Cards held by a deck: say so, with the way to the deck
    this.root.querySelectorAll<HTMLElement>('[data-rc-indeck]').forEach(el => {
      el.onclick = () => {
        const id = el.dataset.rcIndeck!;
        sfx.play('click');
        this.toastMsg = `덱에 ${getDeckLockedCount(this.save, id)}장 들어 있어 재료로 쓸 수 없어요 · 덱에서 빼면 쓸 수 있어요 <button class="cf-link" data-act="craftToDeck">덱 열기</button>`;
        this.render();
        this.craftTapNote(id, '덱에 있어요', '[data-rc-indeck]');
      };
    });

    // Box order on the craft screen
    this.root.querySelectorAll<HTMLElement>('[data-craft-sort]').forEach(el => {
      el.onclick = () => {
        sfx.play('click');
        this.craftSort = el.dataset.craftSort as 'book' | 'spare';
        this.craftScrollTop = true;
        this.render();
      };
    });

    // Card detail: three of this card at once
    this.root.querySelectorAll<HTMLElement>('[data-rc-add3]').forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.rcAdd3!;
        sfx.play('click');
        this.randomCraftSlots = Array(CRAFT_SIZE).fill(cid);
        this.craftAsk = false;
        this.modalCardId = null;
        this.toastMsg = `${josa(getCard(cid).name, '을', '를')} ${CRAFT_SIZE}장 넣었어요`;
        this.render();
        this.nudgePulse('.cf-altar');
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rc-unslot]').forEach(el => {
      el.onclick = () => {
        const idx = Number(el.dataset.rcUnslot);
        if (idx >= 0 && idx < this.randomCraftSlots.length) {
          sfx.play('click');
          this.randomCraftSlots.splice(idx, 1);
          this.craftAsk = false;
          this.toastMsg = '';
          this.render();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-sell-card]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const cid = btn.dataset.sellCard!;
        this.sellPick = cid;
        // Great cards and the last copy ask once more
        const lastOne = (this.save.collection[cid] ?? 0) <= 1;
        if ((gradeOf(cid) >= 4 || getCard(cid).rarity === 'UR' || lastOne) && this.sellAsk !== cid) {
          sfx.play('click');
          this.sellAsk = cid;
          this.toastMsg = lastOne ? '마지막 한 장이에요. 한 번 더 누르면 팔아요' : '귀한 카드예요. 한 번 더 누르면 팔아요';
          this.render();
          return;
        }
        this.sellAsk = '';
        const res = sellSingleCardCopy(this.save, cid);
        if (!res.ok) {
          this.toastMsg = res.reason ?? '이 카드는 팔 수 없어요';
        } else {
          sfx.play('click');
          this.toastMsg = `1장 팔고 ${res.gainedGold}골드 받았어요`;
          this.sellUndo = { items: [{ id: cid, n: 1 }], gold: res.gainedGold ?? 0 };
          // Sold from the card's own page: close it so the sale and the purse show
          if (btn.closest('.card-room')) this.modalCardId = null;
          // The last spare copy is gone: nothing else is picked for the next tap, so a quick tap never sells another card
          if (getSpareCount(this.save, cid) <= 0) {
            this.sellPick = null;
            this.toastMsg = `${josa(getCard(cid).name, '은', '는')} 다 팔았어요 · ${res.gainedGold}골드 · 다음 카드를 고르세요`;
          }
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-ad]').forEach(btn => {
      btn.onclick = async () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const placement = btn.dataset.claimAd as RewardedAdPlacement;
        if (getRemainingDailyAdCount(this.save, placement) <= 0) {
          this.toastMsg = this.clockWentBack()
            ? '기기 날짜가 마지막 기록보다 이전이에요 · 날짜와 시간을 맞추면 다시 받을 수 있어요'
            : `${josa(DAILY_AD_LIMITS[placement].label, '은', '는')} 오늘 다 받았어요`;
          sfx.play('click');
          this.render();
          return;
        }
        (btn as HTMLButtonElement).disabled = true;
        btn.classList.add('is-busy');
        btn.textContent = btn.classList.contains('st-claim') ? '불러오는 중…' : '광고를 불러오는 중이에요…';
        btn.setAttribute('aria-busy', 'true');
        btn.setAttribute('aria-label', '광고 불러오는 중');
        // Every other gift button waits too, so a second ad is never asked for while one plays
        this.adBusy = true;
        this.root.querySelectorAll<HTMLButtonElement>('[data-claim-ad]').forEach(b => (b.disabled = true));
        const outcome = await playRewardedAdFor(placement).finally(() => (this.adBusy = false));
        if (outcome !== 'rewarded') {
          this.toastMsg = adOutcomeNote(outcome);
          sfx.play('click');
          this.render();
          return;
        }
        const res = claimRewardedAd(this.save, placement);
        if (!res.ok) {
          this.toastMsg = res.reason ?? '오늘 한도를 모두 사용했어요';
          sfx.play('click');
          this.render();
          return;
        }
        if (placement === 'gems') {
          this.toastMsg = `보석 ${res.rewardGems ?? AD_REWARD_GEMS}개를 받았어요`;
          sfx.play('victory');
        } else if (placement === 'candleRelight') {
          this.toastMsg = '꺼졌던 오늘의 촛불 연속 기록을 되살렸어요!';
          sfx.play('victory');
        } else if (placement === 'freePull' && res.pulledCard) {
          const c = getCard(res.pulledCard);
          const g = gradeOf(c.id);
          this.toastMsg = '';
          const reveal = {
            kicker: '광고 무료 소환',
            adAgain: res.remaining ?? 0,
            title: c.name,
            subtitle: `${rarityStarsLabel(c.rarity)} · ${GRADE_NAMES[g]} 등급. ${res.remaining ? `오늘 ${res.remaining}번 더 받을 수 있어요` : '오늘 무료 카드는 다 받았어요'}`,
            cardId: res.pulledCard,
            newlyDiscovered: Boolean(res.newCard),
          };
          playFilm('summon', showTier(c.id), () => {
            this.craftReveal = reveal;
            // Back in the store, the status line still says what came in
            if (this.screen === 'store') this.toastMsg = `${josa(c.name, '을', '를')} 받았어요`;
            this.render();
          });
          return;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-codex-page]').forEach(btn => {
      btn.onclick = () => this.turnCodex(Number(btn.dataset.codexPage));
    });

    // Chapter tabs: arrow keys, Home and End move between them and open the one reached
    this.root.querySelectorAll<HTMLElement>('.bk-tabs').forEach(list => {
      list.addEventListener('keydown', e => {
        const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
        const at = tabs.indexOf(document.activeElement as HTMLElement);
        if (at < 0) return;
        const to = e.key === 'ArrowRight' ? (at + 1) % tabs.length : e.key === 'ArrowLeft' ? (at - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (to < 0) return;
        e.preventDefault();
        tabs[to].focus();
        tabs[to].click();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-codex-swipe]').forEach(book => {
      let x = 0;
      let y = 0;
      book.addEventListener('touchstart', e => {
        x = e.touches[0].clientX;
        y = e.touches[0].clientY;
      }, { passive: true });
      book.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - x;
        const dy = e.changedTouches[0].clientY - y;
        if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        e.preventDefault(); // a swipe is not a tap on a card
        const step = WIDE_BOOK?.matches ? 2 : 1;
        this.turnCodex(this.codexPage + (dx < 0 ? step : -step));
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-codex-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        // Stay in the same chapter when the filter changes
        const el = this.codexPages()[this.codexPage]?.el;
        this.codexFilter = btn.dataset.codexFilter as 'all' | 'owned' | 'missing';
        const pages = this.codexPages();
        this.codexPage = Math.max(0, pages.findIndex(pg => pg.el === el));
        this.render();
      };
    });

    // Unfound card: straight to the region whose wins drop it
    this.root.querySelectorAll<HTMLElement>('[data-goto-region-el]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const regionId = REGION_OF_EL[btn.dataset.gotoRegionEl as ElementType];
        this.mysteryModalCard = null;
        this.modalCardId = null;
        this.leaveCodex();
        this.navigate('stages');
        // A neutral card drops in every land: the world map, not one region
        if (btn.dataset.gotoRegionEl === 'neutral') {
          this.render();
          return;
        }
        const open = isRegionUnlocked(this.save, regionId, false);
        if (open.unlocked) {
          this.selectedRegionId = regionId;
          this.worldViewMode = 'region';
        } else {
          this.toastMsg = open.reason ?? '아직 열리지 않은 지역이에요';
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-ms]').forEach(btn => {
      btn.onclick = () => {
        const res = claimCollectionMilestone(this.save, btn.dataset.claimMs!);
        if (!res.ok) return;
        sfx.play('victory');
        this.toastMsg = '';
        if (res.bonusCardId) {
          const c = getCard(res.bonusCardId);
          this.craftReveal = {
            kicker: '도감 수집 보상',
            title: '보상을 받았어요',
            subtitle: `${res.rewardGold.toLocaleString()}골드와 ${c.name} (${GRADE_NAMES[gradeOf(c.id)]})`,
            cardId: res.bonusCardId,
          };
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-goto-shop]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.mysteryModalCard = null;
        this.modalCardId = null;
        this.leaveCodex();
        this.navigate('shop');
      };
    });

    // Codex detail: the card in the deck room, found by its name
    this.root.querySelectorAll<HTMLElement>('[data-codex-deck]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const name = getCard(btn.dataset.codexDeck!).name;
        this.modalCardId = null;
        this.leaveCodex();
        this.navigate('deck');
        if (this.screen === 'deck') {
          this.deckSearchQuery = name;
          this.render();
        }
      };
    });

    // Codex search: a found card by name, opened on its page
    this.root.querySelectorAll<HTMLFormElement>('.cx-find').forEach(form => {
      form.onsubmit = e => {
        e.preventDefault();
        const q = (form.querySelector('input')?.value ?? '').replace(/\s+/g, '').toLowerCase();
        if (!q) return;
        const typed = (form.querySelector('input')?.value ?? '').trim();
        const hits = ELEMENT_ORDER.flatMap(el => COLLECTIBLE_CARDS.filter(c => c.el === el)).filter(
          c => isCardDiscovered(this.save, c.id) && c.name.replace(/\s+/g, '').toLowerCase().includes(q)
        );
        const hit = hits.length === 1 ? hits[0] : undefined;
        if (!hit) {
          sfx.play('click');
          this.codexFindQuery = typed;
          this.codexFindHits = hits.map(c => c.id);
          const said = escapeAttr(typed);
          this.toastMsg = hits.length ? `「${said}」 카드가 ${hits.length}종이에요 · 골라 주세요` : `찾은 카드 중에 「${said}」 이름은 없어요`;
          this.render();
          const input = this.root.querySelector<HTMLInputElement>('#codex-find');
          if (input) {
            input.value = typed;
            (hits.length ? this.root.querySelector<HTMLElement>('.cx-hits button') : input)?.focus();
          }
          return;
        }
        this.codexFindHits = [];
        sfx.play('click');
        this.codexFindOpen = false;
        this.codexFilter = 'all';
        this.toastMsg = '';
        this.codexPage = Math.max(0, this.codexPageOf(hit.id));
        this.modalCardId = [...GRADES].reverse().map(g => withGrade(hit.id, g)).find(id => (this.save.collection[id] ?? 0) > 0) ?? hit.id;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-codex-hit]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.codexHit!;
        sfx.play('click');
        this.codexFindOpen = false;
        this.codexFindHits = [];
        this.codexFindQuery = '';
        this.codexFilter = 'all';
        this.toastMsg = '';
        this.codexPage = Math.max(0, this.codexPageOf(id));
        this.modalCardId = [...GRADES].reverse().map(g => withGrade(id, g)).find(x => (this.save.collection[x] ?? 0) > 0) ?? id;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-goto-random-craft]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const el = (btn.dataset.gotoRandomCraft as ElementType) || 'all';
        this.mysteryModalCard = null;
        this.modalCardId = null;
        this.leaveCodex();
        this.navigate('craft');
        if (this.screen === 'craft') {
          this.elFilter = el;
          this.render();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === 'setVol') {
          const key = btn.dataset.volKey === 'sfxVol' ? 'sfxVol' : 'musicVol';
          const v = Number(btn.dataset.vol);
          this.save[key] = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
          bgm.volume = this.save.musicVol ?? 1;
          sfx.volume = this.save.sfxVol ?? 1;
          persistSave(this.save);
          sfx.play('click');
          this.render();
          this.root.querySelector<HTMLElement>(`[data-vol-key="${key}"][data-vol="${btn.dataset.vol}"]`)?.focus({ preventScroll: true });
        } else if (act === 'cycleMusicVol' || act === 'cycleSfxVol') {
          // 100 → 70 → 40 → 0 → 100
          const steps = [1, 0.7, 0.4, 0];
          const key = act === 'cycleMusicVol' ? 'musicVol' : 'sfxVol';
          const now = this.save[key] ?? 1;
          const next = steps[(steps.findIndex(v => Math.abs(v - now) < 0.05) + 1) % steps.length];
          this.save[key] = next;
          bgm.volume = this.save.musicVol ?? 1;
          sfx.volume = this.save.sfxVol ?? 1;
          persistSave(this.save);
          sfx.play('click');
          this.render();
        } else if (act === 'toggleSound') {
          this.save.soundOn = !this.save.soundOn;
          sfx.enabled = this.save.soundOn;
          bgm.enabled = this.save.soundOn;
          persistSave(this.save);
          if (sfx.enabled) sfx.play('click');
          this.render();
        } else if (act === 'backToWorldMap') {
          sfx.play('click');
          this.roadFromHome = false;
          this.worldViewMode = 'world';
          this.toastMsg = '';
          this.render();
        } else if (act === 'confirmStarterMaster') {
          sfx.play('summonRare');
          completePrologueMasterChoice(this.save, this.pendingStarterMaster, false);
          this.screen = 'stages';
          this.worldViewMode = 'region';
          this.selectedRegionId = 'reg_border';
          // The prologue was before this introduction, so the road starts at once: the first gate's briefing opens
          if (!this.save.clearedStages.length) this.briefingStageId = 'border_1';
          this.render();
        } else if (act === 'skipOnboarding') {
          if (!this.skipAsk) {
            this.skipAsk = true;
            sfx.play('click');
            this.toastMsg = '한 번 더 누르면 모든 메뉴를 바로 열어요. 첫 전투 안내는 그대로예요';
            window.setTimeout(() => {
              this.skipAsk = false;
              if (this.saveRoomOpen) this.render();
            }, 5000);
            this.render();
            return;
          }
          sfx.play('summonSR');
          skipOnboardingUnlockAll(this.save);
          this.worldViewMode = 'world';
          this.toastMsg = '모든 메뉴와 지역이 열렸어요';
          this.render();
        } else if (act === 'openFirstReward') {
          // The waiting chip opens the first thing to take: missions, a star chest, the free summon, then codex rewards
          sfx.play('click');
          const hard = this.isHardWorld();
          const chest = WORLD_REGIONS.find(r => hasClaimableRegionStarChest(this.save, r.id, hard));
          if (hasClaimableMissionOrAttendance(this.save)) {
            this.missionSubTab = this.missionTabToOpen();
            this.missionModalOpen = true;
            this.dayPick = null;
            this.toastMsg = '';
            this.render();
          } else if (chest) {
            // Same as the star-chest door: every ready chest at once
            const door = this.root.querySelector<HTMLElement>('[data-act="openChest"]');
            if (door) door.click();
            else {
              this.chestRegion = chest.id;
              this.navigate('stages');
            }
          } else if (getFeatureUnlockStatus(this.save, 'shop').unlocked && this.save.freeTenPullAvailable) {
            this.navigate('shop');
          } else if (hasClaimableMilestone(this.save)) {
            this.navigate('collection');
          } else {
            // The store's free gifts, last in the line as on the chip
            this.storeTabNext = 'buy';
            this.navigate('store');
          }
        } else if (act === 'startHardRoad') {
          // The plain road is walked: home's main button turns the world to the black candle and opens its map
          sfx.play('summonRare');
          this.save.worldMode = 'hard';
          persistSave(this.save);
          // Straight to the first black gate's briefing, as 이어하기 does
          this.continueRoad = true;
          this.navigate('stages');
          if (!hasSeenVn(this.save, 'hard_intro')) this.playVnScript('hard_intro');
        } else if (act === 'openImportFromWelcome') {
          // Back on a new phone: the move-save page opens over the welcome, before any new record is made
          sfx.play('click');
          this.saveRoomOpen = true;
          this.settingsPage = 'move';
          this.moveFromWelcome = true;
          this.toastMsg = '';
          this.render();
        } else if (act === 'openChest') {
          // Home's star-chest door opens every chest that is ready, in every land, with one result sheet
          // (it used to open one land's road, where each chest took its own tap and confirm: 22 taps for 4 lands)
          const hard = this.isHardWorld();
          const got: { reg: (typeof WORLD_REGIONS)[number]; chest: (typeof WORLD_REGIONS)[number]['starChests'][number] }[] = [];
          for (const reg of WORLD_REGIONS) {
            for (const chest of reg.starChests) {
              const stars = getRegionEarnedStars(this.save, reg.id, hard).earned;
              if (claimRegionStarChest(this.save, chest, stars, hard).ok) got.push({ reg, chest });
            }
          }
          if (!got.length) {
            sfx.play('click');
            this.chestRegion = btn.dataset.region ?? null;
            this.navigate('stages');
            return;
          }
          sfx.play('victory');
          const cards = got.map(g => chestRewardCard(g.chest, hard));
          const gems = got.reduce((n, g) => n + g.chest.rewardGems, 0);
          const gold = got.reduce((n, g) => n + g.chest.rewardGold, 0);
          const titles = got.map(g => g.chest.titleBadge).filter(Boolean);
          const lands = [...new Set(got.map(g => g.reg.name))];
          this.craftReveal = {
            kicker: `${hard ? '검은 촛불 · ' : ''}${lands.join(' · ')}`,
            title: got.length > 1 ? `별 상자 ${got.length}개를 열었어요` : titles.length ? `칭호 '${titles[0]}'` : '별 상자를 열었어요',
            subtitle: `보석 ${gems.toLocaleString()}개, ${gold.toLocaleString()}골드${got.length > 1 ? `, 카드 ${cards.length}장` : `, ${getCard(cards[0]).name} (${GRADE_NAMES[gradeOf(cards[0])]})`}`,
            // The best card stands large; the strip holds the rest, best first
            cardId: cards.slice().sort((a, b) => revealRank(b) - revealRank(a))[0],
            extra: got.length > 1 ? cards.slice().sort((a, b) => revealRank(b) - revealRank(a)) : undefined,
            summary: got.length > 1 && titles.length ? `칭호 ${titles.map(t => `'${t}'`).join(', ')}도 받았어요` : undefined,
            pop: { gems, gold, label: got.length > 1 ? `별 상자 ${got.length}개` : '별 상자' },
          };
          showChestOpen(() => this.render());
        } else if (act === 'goStore') {
          const gate = getFeatureUnlockStatus(this.save, 'shop');
          sfx.play('click');
          if (!gate.unlocked) {
            this.toastMsg = `${gate.reqText}`;
            this.render();
            return;
          }
          if (btn.dataset.storeTo === 'buy' || btn.dataset.storeTo === 'sell') this.storeTabNext = btn.dataset.storeTo;
          this.navigate('store');
        } else if (act === 'goGemShop') {
          const gate = getFeatureUnlockStatus(this.save, 'shop');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `${gate.reqText}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.navigate('shop');
        } else if (act === 'goGoldShop') {
          const craftGate = getFeatureUnlockStatus(this.save, 'craft');
          const equipGate = getFeatureUnlockStatus(this.save, 'equip');
          sfx.play('click');
          if (craftGate.unlocked) {
            this.navigate('craft');
          } else if (equipGate.unlocked) {
            this.openEquipRoom();
            this.render();
          } else {
            this.toastMsg = `${equipGate.reqText}`;
            this.render();
          }
        } else if (act === 'openDeckList') {
          sfx.play('click');
          this.deckListOpen = true;
          this.deckNewAsk = false;
          this.deckRenaming = false;
          this.deckDeleteAsk = false;
          this.render();
          this.root.querySelector<HTMLElement>('.dk-list-row.on')?.focus();
        } else if (act === 'renameFromList') {
          sfx.play('click');
          this.deckListOpen = false;
          this.deckNewAsk = false;
          this.deckRenaming = true;
          this.deckDeleteAsk = false;
          this.render();
          this.root.querySelector<HTMLInputElement>('#deck-rename-input')?.focus();
        } else if (act === 'addNewDeck') {
          sfx.play('click');
          this.deckNewAsk = !this.deckNewAsk;
          this.deckRenaming = false;
          this.deckDeleteAsk = false;
          this.render();
          this.root.querySelector<HTMLElement>('.dk-new-bar button')?.focus();
        } else if (act === 'cancelNewDeck') {
          sfx.play('click');
          this.deckNewAsk = false;
          this.render();
          this.root.querySelector<HTMLElement>('.dk-add-slot')?.focus();
        } else if (act === 'newDeck') {
          const kind = btn.dataset.newKind as 'auto' | 'copy' | 'empty';
          const from = getActiveDeck(this.save);
          sfx.play('move');
          const res =
            kind === 'copy'
              ? addDeckSlot(this.save, { masterId: from.masterId, name: `${from.name.slice(0, 15)} 복사`, cards: from.cards })
              : kind === 'empty'
                ? addDeckSlot(this.save, { cards: [] })
                : addDeckSlot(this.save);
          // The new deck becomes the active one: nothing asked on the old deck may carry over
          this.deckNewAsk = false;
          this.deckListOpen = false;
          this.deckDeleteAsk = false;
          this.deckAutoAsk = false;
          this.deckRenaming = false;
          this.deckDeleted = null;
          this.deckBefore = null;
          this.deckFilled = [];
          this.deckLastAdded = null;
          this.pendingSwapCardId = null;
          const made = kind === 'copy' ? '지금 덱을 복사한 새 덱' : kind === 'empty' ? '빈 새 덱' : '추천 카드로 채운 새 덱';
          this.toastMsg = res.ok ? `${made}을 만들었어요 (${this.save.decks.length}/${MAX_DECK_SLOTS})` : (res.reason ?? '덱을 더 늘릴 수 없어요');
          this.render();
        } else if (act === 'undoDeleteDeck') {
          const gone = this.deckDeleted;
          if (gone && this.save.decks.length < MAX_DECK_SLOTS) {
            sfx.play('move');
            this.save.decks.splice(Math.min(gone.idx, this.save.decks.length), 0, gone.deck);
            this.save.activeDeckIdx = Math.min(gone.idx, this.save.decks.length - 1);
            this.toastMsg = `「${gone.deck.name}」 덱을 되살렸어요`;
            persistSave(this.save);
          }
          this.deckDeleted = null;
          this.render();
        } else if (act === 'toggleRenameDeck') {
          sfx.play('click');
          this.deckRenaming = !this.deckRenaming;
          this.deckDeleteAsk = false;
          if (this.toastMsg.includes('한 번 더 누르면 지워져요')) this.toastMsg = '';
          this.render();
          if (this.deckRenaming) {
            this.root.querySelector<HTMLInputElement>('#deck-rename-input')?.focus();
          }
        } else if (act === 'saveDeckRename') {
          const inp = this.root.querySelector<HTMLInputElement>('#deck-rename-input');
          const res = renameDeck(this.save, this.save.activeDeckIdx, inp?.value ?? '');
          sfx.play('click');
          if (res.ok) {
            this.deckRenaming = false;
            this.deckBefore = null;
            this.toastMsg = '덱 이름을 바꿨어요';
          } else {
            this.toastMsg = res.reason ?? '덱 이름을 입력해 주세요';
          }
          this.render();
        } else if (act === 'deleteDeck') {
          if (!this.deckDeleteAsk) {
            sfx.play('click');
            this.deckDeleteAsk = true;
            this.toastMsg = `「${getActiveDeck(this.save).name}」 덱을 지울까요? 한 번 더 누르면 지워져요`;
            this.render();
            return;
          }
          const name = getActiveDeck(this.save).name;
          const goneIdx = this.save.activeDeckIdx;
          const goneDeck = getActiveDeck(this.save);
          const res = deleteDeckSlot(this.save, goneIdx);
          this.deckDeleteAsk = false;
          this.deckAutoAsk = false;
          this.deckBefore = null;
          this.pendingSwapCardId = null;
          this.deckRenaming = false;
          this.toastMsg = res.ok ? `「${name}」 덱을 지웠어요` : res.reason ?? '덱을 지울 수 없어요';
          this.deckDeleted = res.ok ? { deck: goneDeck, idx: goneIdx, msg: this.toastMsg } : null;
          sfx.play('click');
          persistSave(this.save);
          this.render();
        } else if (act === 'cancelDeckRename') {
          this.deckDeleteAsk = false;
          if (this.toastMsg.includes('한 번 더 누르면 지워져요')) this.toastMsg = '';
          sfx.play('click');
          this.deckRenaming = false;
          this.render();
          this.root.querySelector<HTMLElement>('.dk-name')?.focus();
        } else if (act === 'dismissSaveWarn') {
          sfx.play('click');
          this.saveWarnDismissed = true;
          this.render();
        } else if (act === 'openBackupFromWarn') {
          sfx.play('click');
          this.saveRoomOpen = true;
          this.settingsPage = 'move';
          this.exportedBackupCode = exportVerifiedBackupCode(this.save);
          this.toastMsg = '코드를 만들었어요. 복사해서 안전한 곳에 보관해 주세요';
          this.render();
        } else if (act === 'acceptRating') {
          sfx.play('victory');
          this.save.ratingPromptHandled = true;
          persistSave(this.save);
          window.open?.(PLAY_STORE_WEB_URL, '_blank', 'noopener,noreferrer');
          this.render();
        } else if (act === 'laterRating') {
          // Back (or 나중에) only puts the ask away for now; it comes again after a later win
          sfx.play('click');
          this.ratingReady = false;
          this.render();
        } else if (act === 'dismissRating') {
          sfx.play('click');
          this.save.ratingPromptHandled = true;
          persistSave(this.save);
          this.render();
        } else if (act === 'replayPrologue' || act === 'replayHardIntro') {
          sfx.play('click');
          this.saveRoomOpen = false;
          this.render();
          this.playVnScript(act === 'replayPrologue' ? 'prologue' : 'hard_intro');
        } else if (act === 'openEquipModal') {
          const gate = getFeatureUnlockStatus(this.save, 'equip');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `장비는 ${gate.reqText ?? '아직 잠겨 있어요'}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.openEquipRoom();
          this.render();
        } else if (act === 'openDaily') {
          sfx.play('click');
          this.toastMsg = '';
          this.dailyOpen = true;
          this.render();
        } else if (act === 'closeDaily') {
          sfx.play('click');
          this.dailyOpen = false;
          this.render();
        } else if (act === 'openTower') {
          sfx.play('click');
          this.towerOpen = true;
          this.render();
        } else if (act === 'towerDeck' || act === 'dailyDeck') {
          sfx.play('click');
          this.deckReturnNext = { screen: 'home', open: act === 'towerDeck' ? 'tower' : 'daily' };
          this.towerOpen = false;
          this.dailyOpen = false;
          this.navigate('deck');
        } else if (act === 'toggleRuleToc') {
          sfx.play('click');
          this.ruleToc = !this.ruleToc;
          this.render();
        } else if (act === 'guideBack') {
          sfx.play('click');
          this.navigate('home');
          this.saveRoomOpen = true;
          this.render();
        } else if (act === 'closeTower') {
          sfx.play('click');
          this.towerOpen = false;
          this.render();
        } else if (act === 'startTower') {
          sfx.play('click');
          this.towerOpen = false;
          this.startTowerFloor();
        } else if (act === 'startDaily') {
          sfx.play('click');
          const dc = dailyCandleFor(this.save, todayDateKey());
          this.dailyOpen = false;
          this.startBattle({
            enemyName: dc.stage.name,
            enemyMaster: dc.stage.masterId,
            enemyDeck: dc.stage.deck,
            enemyHp: dc.stage.hp,
            enemyManaBonus: dc.stage.manaBonus,
            difficulty: dc.stage.difficulty,
            enemySprite: dc.stage.sprite,
            look: { el: dc.stage.el, quote: dc.stage.quote },
            daily: dc,
            customExit: () => {
              // After a loss the candle waits where it was; after the win home is enough
              this.dailyOpen = this.save.dailyCandle?.lastWonDay !== dc.day;
              this.navigate('home');
            },
          });
        } else if (act === 'openMissionModal') {
          sfx.play('click');
          this.missionSubTab = this.missionTabToOpen();
          this.missionModalOpen = true;
          this.dayPick = null;
          this.toastMsg = '';
          this.render();
        } else if (act === 'claimAttendance') {
          const res = claimAttendanceToday(this.save, { chosenBossBaseId: this.day7BossChoice });
          if (!res.ok || !res.reward) return;
          sfx.play('victory');
          this.dayPick = null;
          this.toastMsg = res.reward.gems ? `보석 ${res.reward.gems}개를 받았어요` : res.reward.gold ? `${res.reward.gold}골드를 받았어요` : '';
          // The day just stamped stays in view; the dots on the tabs lead on to the missions
          this.dayPick = res.reward.day - 1;
          if (res.reward.bonusCardId) {
            const c = getCard(res.reward.bonusCardId);
            this.craftReveal = {
              kicker: `출석 ${res.reward.day}일째 보상`,
              title: '출석 보상을 받았어요',
              subtitle: `${c.name} (${GRADE_NAMES[gradeOf(c.id)]} 등급)${res.reward.gems ? `, 보석 ${res.reward.gems}개` : ''}`,
              cardId: res.reward.bonusCardId,
            };
          }
          this.render();
          if (!res.reward.bonusCardId) showRewardPop({ gems: res.reward.gems, gold: res.reward.gold, label: `출석 ${res.reward.day}일째` });
        } else if (act === 'openOddsModal' || act === 'openOddsAd') {
          sfx.play('click');
          this.oddsModalOpen = true;
          this.oddsStandard = act === 'openOddsAd';
          this.render();
        } else if (act === 'goldSummon1') {
          this.launchGoldSummon(1);
        } else if (act === 'goldSummon5') {
          this.launchGoldSummon(5);
        } else if (act === 'openGoldOdds') {
          sfx.play('click');
          this.goldOddsOpen = true;
          this.render();
        } else if (act === 'closeGoldOdds') {
          sfx.play('click');
          this.goldOddsOpen = false;
          this.render();
        } else if (act === 'gemSummon1') {
          this.launchGemSummon(1);
        } else if (act === 'gemSummon10') {
          // Gems are the scarcest thing here: ten at once asks first, like gear and the 추천 덱. The free ten goes straight on
          const key = `${this.gemBannerKind}:${this.gemBannerEl}`;
          if (this.save.freeTenPullAvailable || this.tenAsk === key) {
            this.tenAsk = '';
            this.launchGemSummon(10);
          } else if (performance.now() - this.revealClosedAt >= 1200) {
            sfx.play('click');
            this.tenAsk = key;
            this.render();
            window.setTimeout(() => {
              if (this.tenAsk !== key) return;
              this.tenAsk = '';
              if (this.screen === 'shop') this.render();
            }, 4000);
          }
        } else if (act === 'openCodexFind') {
          sfx.play('click');
          this.codexFindOpen = true;
          this.codexFindHits = [];
          this.codexFindQuery = '';
          this.toastMsg = '';
          this.render();
          this.root.querySelector<HTMLInputElement>('#codex-find')?.focus();
        } else if (act === 'closeCodexFind') {
          sfx.play('click');
          this.codexFindOpen = false;
          this.codexFindHits = [];
          this.codexFindQuery = '';
          this.toastMsg = '';
          this.render();
        } else if (act === 'claimAllMs') {
          // Every reward that is ready, in one go and one reveal
          // A bonus card can finish another reward: keep going until nothing is ready
          const readyNow = () => {
            const prog = getCollectionProgress(this.save);
            const claimed = new Set(this.save.claimedMilestones ?? []);
            return COLLECTION_MILESTONES.filter(ms => !claimed.has(ms.id) && getMilestoneProgressValue(ms, prog) >= ms.target).map(ms => ms.id);
          };
          let gold = 0;
          let got = 0;
          const cards: string[] = [];
          for (let ids = readyNow(), round = 0; ids.length && round < COLLECTION_MILESTONES.length; ids = readyNow(), round++) {
            for (const id of ids) {
              const res = claimCollectionMilestone(this.save, id);
              if (!res.ok) continue;
              got += 1;
              gold += res.rewardGold;
              if (res.bonusCardId) cards.push(res.bonusCardId);
            }
          }
          if (!gold && !cards.length) return;
          sfx.play('victory');
          this.toastMsg = '';
          const best = cards.slice().sort((a, b) => revealRank(b) - revealRank(a))[0];
          if (best) {
            this.craftReveal = {
              kicker: '도감 수집 보상',
              title: got > 1 ? `보상 ${got}개를 받았어요` : '보상을 받았어요',
              // The strip below names the cards; this line only counts them
              subtitle: `+${gold.toLocaleString()}골드 · 카드 ${cards.length}장`,
              cardId: best,
              extra: cards.slice().sort((a, b) => revealRank(b) - revealRank(a)),
            };
          } else {
            this.toastMsg = `${gold.toLocaleString()}골드를 받았어요`;
          }
          this.render();
        } else if (act === 'replayGemSummonOne') {
          const replay = this.packReveal?.gemReplay;
          if (!replay || Date.now() < this.replayReadyAt) return;
          this.gemBannerKind = replay.spec.kind;
          if (replay.spec.element) this.gemBannerEl = replay.spec.element;
          this.launchGemSummon(1);
        } else if (act === 'replayGemSummon') {
          const replay = this.packReveal?.gemReplay;
          if (!replay || Date.now() < this.replayReadyAt) return;
          this.gemBannerKind = replay.spec.kind;
          if (replay.spec.element) this.gemBannerEl = replay.spec.element;
          this.launchGemSummon(replay.count);
        } else if (act === 'autoPickRandomCraft') {
          this.bulkCraftAsk = false;
          const foldFiltered = this.rarityFilter !== 'all' || this.typeFilter !== 'all' || this.tribeFilter !== 'all' || this.gradeFilter !== 'all';
          const picks = this.craftAutoPicks();
          if (picks.length < CRAFT_SIZE) {
            this.toastMsg = this.randomCraftSlots.length
              ? '같은 등급 재료가 모자라요. 직접 골라 넣어 주세요'
              : foldFiltered || this.elFilter !== 'all'
                ? `조건에 맞는 남는 카드가 ${CRAFT_SIZE}장보다 적어요`
                : `남는 카드가 ${CRAFT_SIZE}장보다 적어요`;
            sfx.play('click');
          } else {
            this.randomCraftSlots = picks;
            this.toastMsg = '';
            sfx.play('move');
          }
          this.render();
          if (picks.length === CRAFT_SIZE) {
            this.nudgePulse('.cf-altar');
            this.root.querySelector<HTMLElement>(`[data-rc-pick="${picks[picks.length - 1]}"]`)?.scrollIntoView({ block: 'nearest' });
          }
        } else if (act === 'cancelCraftAsk') {
          sfx.play('click');
          this.craftAsk = false;
          this.render();
        } else if (act === 'goSellCards') {
          sfx.play('click');
          this.storeTabNext = 'sell';
          this.backToCraft = this.screen === 'craft';
          this.navigate('store');
        } else if (act === 'craftToDeck') {
          sfx.play('click');
          this.backToCraft = true;
          this.navigate('deck');
        } else if (act === 'resetCraftFilter') {
          sfx.play('click');
          this.toastMsg = '';
          this.elFilter = 'all';
          this.rarityFilter = 'all';
          this.typeFilter = 'all';
    this.tierFilter = 'all';
          this.tribeFilter = 'all';
          this.gradeFilter = 'all';
          this.render();
        } else if (act === 'bulkSameCraft') {
          // Opens the sheet: nothing is spent until its own [조합] button
          sfx.play('click');
          this.bulkCraftAsk = true;
          this.bulkCraftWide = false;
          this.bulkCraftSkip.clear();
          this.craftAsk = false;
          this.render();
        } else if (act === 'toggleBulkWide') {
          sfx.play('click');
          this.bulkCraftWide = !this.bulkCraftWide;
          this.render();
        } else if (act === 'cancelBulkCraft') {
          sfx.play('click');
          this.bulkCraftAsk = false;
          this.bulkCraftWide = false;
          this.bulkCraftSkip.clear();
          this.render();
          this.root.querySelector<HTMLElement>('.cf-bulk')?.focus();
        } else if (act === 'openCraftOdds') {
          sfx.play('click');
          this.craftOddsOpen = true;
          this.render();
        } else if (act === 'closeCraftOdds') {
          sfx.play('click');
          this.craftOddsOpen = false;
          this.render();
          this.root.querySelector<HTMLElement>('.cf-odds-link')?.focus();
        } else if (act === 'bulkCraftGo') {
          const wide = this.bulkCraftWide;
          const skip = [...this.bulkCraftSkip];
          // The sheet closes first; what sits on the altar stays (this run never touches it)
          this.bulkCraftAsk = false;
          this.bulkCraftWide = false;
          this.bulkCraftSkip.clear();
          this.craftAsk = false;
          const res = executeBulkSameCraft(this.save, Math.random, { wide, skip });
          if (!res.ok) {
            sfx.play('click');
            this.toastMsg = res.reason ?? '조합할 묶음이 없어요';
            this.render();
            return;
          }
          // What came out, and what came back from the sets that failed
          const made: string[] = [];
          const back: string[] = [];
          for (const r of res.results) {
            if (r.failed) {
              back.push(...(r.returnedCardIds ?? (r.returnedCardId ? [r.returnedCardId] : [])));
              continue;
            }
            if (!r.outputCardId) continue;
            this.craftNew.add(r.outputCardId);
            made.push(r.outputCardId);
          }
          const fails = res.results.length - made.length;
          this.craftLog.ok += made.length;
          this.craftLog.fail += fails;
          this.toastMsg = '';
          this.render();
          const best = made.length ? made.reduce((a, b) => (showTier(b) > showTier(a) ? b : a)) : back[0] ?? res.results[0].inputId;
          const found = res.results.some(r => r.newlyDiscovered?.length);
          this.playCraft(best, {
            kicker: '한 번에 조합',
            title: made.length ? `${made.length}장을 얻었어요` : '모두 실패했어요',
            down: !made.length,
            subtitle: `${res.results.length}번 조합 · 성공 ${made.length}${fails ? ` · 실패 ${fails}` : ''}`,
            cardId: best,
            newlyDiscovered: found,
            summary: `${res.goldSpent.toLocaleString()}골드 사용${fails ? ` · 실패한 ${fails}묶음은 재료 ${CRAFT_FAIL_RETURN}장씩 돌아왔어요` : ''}${res.outOfGold ? ' · 골드가 떨어져 멈췄어요' : ''}`,
            extra: made.length + back.length > 1 ? made : undefined,
            failedBack: made.length + back.length > 1 ? back : undefined,
            noMerge: true,
          }, made.length ? 'up' : 'fail');
        } else if (act === 'toggleBulkSkip') {
          const id = btn.dataset.bulkId!;
          sfx.play('click');
          if (this.bulkCraftSkip.has(id)) this.bulkCraftSkip.delete(id);
          else this.bulkCraftSkip.add(id);
          this.render();
          this.root.querySelector<HTMLElement>(`[data-bulk-id="${id}"]`)?.focus();
        } else if (act === 'placeCraftGift') {
          // The gift's five go on the altar, ready for the sure craft (still the player's tap to craft)
          sfx.play('click');
          this.craftGiftNote = false;
          this.craftAsk = false;
          if (getUnlockedSpareCount(this.save, CRAFT_GIFT_CARD) >= CRAFT_SIZE) {
            this.randomCraftSlots = Array.from({ length: CRAFT_SIZE }, () => CRAFT_GIFT_CARD);
            this.toastMsg = '';
          } else this.toastMsg = `남는 ${getCard(CRAFT_GIFT_CARD).name}${josa(getCard(CRAFT_GIFT_CARD).name, '이', '가').slice(getCard(CRAFT_GIFT_CARD).name.length)} ${CRAFT_SIZE}장보다 적어요`;
          this.render();
        } else if (act === 'goCraftFromBulk') {
          // From the bulk-sell sheet's craft tip: the sheet closes and crafting opens (its back comes to the store)
          sfx.play('click');
          this.bulkAsk = false;
          this.navigate('craft');
        } else if (act === 'clearRandomCraft') {
          sfx.play('click');
          this.bulkCraftAsk = false;
          this.randomCraftSlots = [];
          this.craftAsk = false;
          this.toastMsg = '';
          this.render();
        } else if (act === 'execRandomCraft') {
          const pv = previewRandomCraft3(this.save, this.randomCraftSlots);
          if (this.save.gold < pv.goldCost) {
            sfx.play('click');
            this.toastMsg = '';
            this.render();
            this.nudge('.cf-screen .dk-foot .hp-go');
            this.nudge('.cf-screen .dk-status');
            this.nudge('.cf-screen .gr-gold');
            this.announce(`골드가 ${pv.goldCost - this.save.gold} 모자라요. 전투·미션 보상이나 카드 팔기로 모아요`);
            return;
          }
          const risky = this.craftIsRisky();
          // A risky craft asks first; a quick second tap is held back by the tap guard (SPENDS), so it is seen first
          if (risky && !this.craftAsk) {
            sfx.play('click');
            this.craftAsk = true;
            this.toastMsg = '';
            this.render();
            // Screen readers hear why it asks, not only that it asks
            this.announce(`${this.root.querySelector('.cf-screen .dk-status')?.textContent ?? ''} 한 번 더 누르면 조합해요`);
            return;
          }
          this.craftAsk = false;
          const bestIn = Math.max(...this.randomCraftSlots.map(gradeOf));
          const lowestIn = Math.min(...this.randomCraftSlots.map(gradeOf));
          const firstIn = this.randomCraftSlots[0];
          const allSame = this.randomCraftSlots.every(id => id === firstIn);
          const paid = pv.goldCost ? `${pv.goldCost.toLocaleString()}골드 사용` : '골드 무료';
          const res = executeRandomCraft3(this.save, this.randomCraftSlots);
          if (res.ok && res.failed && res.returnedCardId) {
            // Failed: nothing came out, three of the inputs came back
            this.craftLog.fail++;
            this.randomCraftSlots = [];
            this.craftAsk = false;
            this.toastMsg = '';
            const backIds = res.returnedCardIds ?? [res.returnedCardId];
            const back = getCard(res.returnedCardId);
            const names = [...new Set(backIds)].map(id => `${getCard(id).name} (${GRADE_NAMES[gradeOf(id)]}) ${backIds.filter(x => x === id).length}장`).join(', ');
            this.playCraft(back.id, {
              kicker: `${CRAFT_SIZE}장 조합`,
              title: '조합에 실패했어요',
              down: true,
              subtitle: `${names}을 돌려받았어요`,
              cardId: res.returnedCardId,
              newlyDiscovered: false,
              summary: `재료 ${CRAFT_SIZE}장 · ${paid} · 재료 ${backIds.length}장은 돌아왔어요`,
            }, 'fail');
            return;
          }
          if (!res.ok || !res.outputCardId) {
            this.toastMsg = res.reason ?? '지금은 조합할 수 없어요';
            this.render();
            return;
          }
          this.randomCraftSlots = [];
          this.craftAsk = false;
          this.toastMsg = '';
          const c = getCard(res.outputCardId);
          const g = gradeOf(c.id);
          const unlockedNew = Boolean(res.newlyDiscovered && res.newlyDiscovered.length > 0);
          this.craftNew.add(res.outputCardId);
          this.craftLog.ok++;
          this.playCraft(c.id, {
            kicker: `${CRAFT_SIZE}장 조합`,
            title: g < bestIn ? (unlockedNew ? '새 카드를 찾았어요' : '이번엔 낮은 등급이 나왔어요') : unlockedNew ? '새 카드를 찾았어요' : res.upgradedGrade ? '등급이 올랐어요' : '조합했어요',
            down: g < bestIn && !unlockedNew,
            subtitle: `${c.name} (${GRADE_NAMES[g]})`,
            cardId: res.outputCardId,
            newlyDiscovered: unlockedNew,
            wasId: allSame && baseId(firstIn) === baseId(c.id) && g > gradeOf(firstIn) ? firstIn : undefined,
            summary: `재료 ${CRAFT_SIZE}장 · ${paid}${g < bestIn ? ` · ${GRADE_NAMES[bestIn as Grade]} 재료보다 낮게 나왔어요` : ''}`,
          }, g - lowestIn >= 2 ? 'up2' : g > lowestIn ? 'up' : 'same');
        } else if (act === 'execBulkSell') {
          if (!this.bulkAsk) {
            sfx.play('click');
            this.bulkAsk = true;
            this.toastMsg = '';
            this.render();
            return;
          }
          this.bulkAsk = false;
          const res = executeBulkSellDuplicates(this.save);
          if (!res.ok) {
            this.toastMsg = res.reason ?? '팔 카드가 없어요';
            sfx.play('click');
          } else {
            this.toastMsg = `${res.soldCards}장을 ${res.gainedGold.toLocaleString()}골드에 팔았어요`;
            this.sellUndo = res.items ? { items: res.items, gold: res.gainedGold } : null;
            sfx.play('victory');
          }
          this.render();
        } else if (act === 'undoSell') {
          // Puts back exactly the cards and the gold of the last sale (one card or a bulk sale)
          const u = this.sellUndo;
          this.sellUndo = null;
          sfx.play('click');
          if (u && undoCardSale(this.save, u)) {
            // A one-card sale brings that card back into view; a bulk sale's undo keeps the card that was picked
            if (u.items.length === 1 || !this.sellPick) this.sellPick = u.items[0].id;
            this.stPurse = { gems: this.save.gems ?? 0, gold: this.save.gold };
            const n = u.items.reduce((a, it) => a + it.n, 0);
            this.toastMsg = u.items.length === 1 && n === 1 ? `${getCard(u.items[0].id).name} 1장을 되돌렸어요` : `${n}장을 되돌렸어요`;
          }
          this.render();
        } else if (act === 'cancelBulkSell') {
          sfx.play('click');
          this.bulkAsk = false;
          this.render();
        } else if (act === 'claimAllMissions') {
          const res = claimAllReadyMissions(this.save, new Date(), this.missionSubTab === 'achievements' ? 'achievements' : 'missions');
          if (res.count <= 0) {
            sfx.play('click');
            this.toastMsg = '받을 보상이 없어요 · 새 날이 되어 미션이 바뀌었을 수 있어요';
            this.render();
            return;
          }
          sfx.play('victory');
          this.toastMsg = `보석 ${res.totalGems.toLocaleString()}개를 받았어요`;
          this.render();
          showRewardPop({ gems: res.totalGems, label: `${this.missionSubTab === 'achievements' ? '업적' : '미션'} ${res.count}개 달성!` });
        } else if (act === 'openSaveRoom' || act === 'closeSaveRoom') {
          sfx.play('click');
          this.saveRoomOpen = act === 'openSaveRoom';
          this.settingsPage = 'main';
          this.moveFromWelcome = false;
          this.importAsk = null;
          this.importDraft = '';
          this.importError = '';
          this.undoAsk = false;
          this.confirmResetSave = false;
          this.speedNote = '';
          this.toastMsg = '';
          this.render();
        } else if (act === 'askResetSave') {
          sfx.play('click');
          this.confirmResetSave = true;
          this.render();
        } else if (act === 'cancelResetSave') {
          sfx.play('click');
          this.confirmResetSave = false;
          this.render();
        } else if (act === 'confirmResetSave') {
          sfx.play('summonRare');
          // Every game key on this device goes (the last good copy too), and this run's memory of the old record
          this.save = resetSaveData();
          resetHints();
          this.lossRun = { id: '', n: 0 };
          this.importUndoReady = false;
          sfx.buzzOn = true;
          this.confirmResetSave = false;
          this.saveRoomOpen = false;
          this.exportedBackupCode = '';
          this.randomCraftSlots = [];
          this.craftAsk = false;
          this.day7BossChoice = 'd_demon';
          this.worldViewMode = 'region';
          this.selectedRegionId = 'reg_border';
          this.screen = 'home';
          this.toastMsg = '처음부터 다시 시작해요';
          this.render();
        } else if (act === 'exportBackupCode' || act === 'copyBackupCode') {
          if (act === 'exportBackupCode') this.exportedBackupCode = exportVerifiedBackupCode(this.save);
          this.importError = '';
          sfx.play('click');
          const code = this.exportedBackupCode;
          this.toastMsg = act === 'exportBackupCode' ? '코드를 만들었어요. 복사하거나 보내 주세요' : '';
          this.render();
          void copyBackupCodeToClipboard(code).then(ok => {
            // Only while the move page still shows this code
            if (!this.saveRoomOpen || this.settingsPage !== 'move' || this.exportedBackupCode !== code) return;
            this.toastMsg = ok ? '코드를 복사했어요. 새 기기에서 붙여 넣어 주세요' : '복사가 안 됐어요. 코드 칸을 눌러 전체를 선택해 복사해 주세요';
            this.render();
          });
        } else if (act === 'shareBackupCode') {
          sfx.play('click');
          const nav = navigator as Navigator & { share?: (d: { title?: string; text?: string }) => Promise<void> };
          void nav.share?.({ title: '카드 로드 옮기기 코드', text: this.exportedBackupCode }).catch(() => {});
        } else if (act === 'contactSupport') {
          sfx.play('click');
          const subject = encodeURIComponent(`[카드 로드 v${APP_VERSION}] 문의`);
          const bodyText = encodeURIComponent(`\n\n----\n버전: ${APP_VERSION}\n기기: ${navigator.userAgent}`);
          window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${bodyText}`;
          this.toastMsg = `메일 앱이 열리지 않으면 ${SUPPORT_EMAIL} 로 보내 주세요`;
          this.render();
        } else if (act === 'adPrivacy') {
          sfx.play('click');
          void showAdPrivacyOptions().then(ok => {
            if (ok || !this.saveRoomOpen) return;
            this.toastMsg = '지금은 광고 개인정보 선택을 열 수 없어요. 잠시 뒤 다시 해 주세요';
            this.render();
          });
        } else if (act === 'undoImport') {
          const before = recordBeforeImport();
          if (!before) return;
          sfx.play('click');
          // Asked first: what is played since the import would go
          if (!this.undoAsk) {
            this.undoAsk = true;
            this.render();
            return;
          }
          this.undoAsk = false;
          // The record being left is kept in its place, so the swap can be made again
          keepBeforeImport(this.save);
          this.applyLoadedSave(before);
          this.toastMsg = saveErrorState.failed ? '되돌렸지만 이 기기에 저장하지 못했어요. 저장 공간을 확인해 주세요' : '불러오기 전 기록으로 되돌렸어요';
          this.render();
        } else if (act === 'cancelUndoImport') {
          sfx.play('click');
          this.undoAsk = false;
          this.render();
        } else if (act === 'cancelImport') {
          sfx.play('click');
          this.importAsk = null;
          this.render();
        } else if (act === 'useHero') {
          const id = this.equipMasterId!;
          const name = MASTERS[id].name.split(' ').pop()!;
          const at = this.save.decks.findIndex(d => d.masterId === id);
          if (at >= 0) {
            // The hero has a deck of its own: just switch to it
            this.save.activeDeckIdx = at;
            this.toastMsg = `이제 ${name}의 덱 「${this.save.decks[at].name}」으로 싸워요`;
          } else if (!this.equipUseAsk) {
            // No deck of its own: the active deck's hero would change, so ask once
            sfx.play('click');
            this.equipUseAsk = true;
            this.toastMsg = `지금 덱 「${getActiveDeck(this.save).name}」의 주인공을 ${josaRo(name)} 바꿔요. 한 번 더 누르면 바꿔요`;
            this.render();
            return;
          } else {
            const deck = getActiveDeck(this.save);
            deck.masterId = id;
            deck.style = isStyleBUnlocked(this.save, id) ? getMasterStyle(this.save, id) : 'A';
            this.toastMsg = `「${deck.name}」 덱의 주인공을 ${josaRo(name)} 바꿨어요`;
          }
          this.equipUseAsk = false;
          sfx.play('move');
          setHeroLooks(this.save);
          persistSave(this.save);
          this.render();
        } else if (act === 'toggleVibrate') {
          this.save.vibrateOff = !this.save.vibrateOff;
          sfx.buzzOn = !this.save.vibrateOff;
          sfx.buzz(40);
          sfx.play('click');
          persistSave(this.save);
          this.render();
        } else if (act === 'settingsMain' && this.moveFromWelcome) {
          // Opened from the welcome: back closes the move page, the welcome is still there
          sfx.play('click');
          this.moveFromWelcome = false;
          this.saveRoomOpen = false;
          this.settingsPage = 'main';
          this.couponDraft = '';
          this.couponNote = '';
          this.toastMsg = '';
          this.render();
        } else if (act === 'settingsMove' || act === 'settingsLegal' || act === 'settingsCredits' || act === 'settingsMain') {
          sfx.play('click');
          this.settingsPage =
            act === 'settingsMove'
              ? 'move'
              : act === 'settingsLegal'
                ? 'legal'
                : act === 'settingsCredits'
                  ? 'credits'
                  : 'main';
          this.importAsk = null;
          this.importError = '';
          this.undoAsk = false;
          this.speedNote = '';
          this.confirmResetSave = false;
          this.toastMsg = '';
          this.render();
        } else if (act === 'importBackupCode') {
          const inp = this.root.querySelector<HTMLTextAreaElement>('#backup-code-input');
          const raw = inp?.value ?? this.importDraft;
          // What was pasted stays in the box through an error, so it can be fixed rather than pasted again
          this.importDraft = raw;
          const res = this.importAsk ? null : importVerifiedBackupCode(raw);
          if (res && (!res.ok || !res.data)) {
            this.importError = res.reason ?? '코드가 맞지 않아요. 다시 확인해 주세요';
            sfx.play('click');
          } else if (res) {
            this.importAsk = normalizeLoadedSave(res.data!);
            this.importError = '';
            this.toastMsg = '';
            sfx.play('click');
          } else {
            // The record being replaced is kept once, so the import can be taken back
            keepBeforeImport(this.save);
            this.importUndoReady = true;
            this.importDraft = '';
            this.importError = '';
            const next = this.importAsk!;
            this.importAsk = null;
            this.applyLoadedSave(next);
            this.toastMsg = saveErrorState.failed ? '불러왔지만 이 기기에 저장하지 못했어요. 저장 공간을 확인해 주세요' : '기록을 불러왔어요';
            sfx.play('victory');
          }
          this.render();
        } else if (act === 'undoDeck') {
          sfx.play('click');
          if (this.deckBefore) getActiveDeck(this.save).cards = this.deckBefore;
          // One step back; if earlier single edits are remembered, the next 되돌리기 goes to the one before
          const chained = this.deckBefore === this.deckUndoStack[this.deckUndoStack.length - 1];
          if (chained) this.deckUndoStack.pop();
          else this.deckUndoStack = [];
          this.deckBefore = this.deckUndoStack.length ? this.deckUndoStack[this.deckUndoStack.length - 1] : null;
          this.deckUndoMsg = null;
          this.deckFilled = [];
          this.toastMsg = this.deckBefore ? `되돌렸어요 · ${this.deckUndoStack.length}번 더 되돌릴 수 있어요` : '되돌렸어요';
          persistSave(this.save);
          this.render();
        } else if (act === 'resetDeckFilters') {
          sfx.play('click');
          this.elFilter = 'all';
          this.rarityFilter = 'all';
          this.gradeFilter = 'all';
          this.typeFilter = 'all';
    this.tierFilter = 'all';
          this.tribeFilter = 'all';
          this.deckSearchQuery = '';
          this.deckAddableOnly = false;
          this.render();
        } else if (act === 'toggleDeckFilter') {
          sfx.play('click');
          this.deckFilterOpen = !this.deckFilterOpen;
          this.render();
        } else if (act === 'toggleDeckPick') {
          sfx.play('click');
          this.deckPicking = !this.deckPicking;
          this.pendingSwapCardId = null;
          this.toastMsg = '';
          if (!this.deckPicking) this.deckFilterOpen = false;
          this.deckAutoAsk = false;
          this.deckDeleteAsk = false;
          this.render();
          this.root.querySelector<HTMLElement>(this.deckPicking ? '.dk-all' : '.dk-pick-open')?.focus({ preventScroll: true });
        } else if (act === 'deckFromSummon') {
          sfx.play('click');
          this.deckFresh = new Set((this.packReveal?.newCards ?? []).map(baseId));
          this.packReveal = null;
          this.deckReturnNext = { screen: 'shop' };
          this.navigate('deck');
        } else if (act === 'wearAllOwned') {
          const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
          this.equipUseAsk = false;
          this.equipUpAsk = null;
          const worn = { ...getMasterEquippedIds(this.save, mid) };
          const put: string[] = [];
          // The element that makes the biggest set: what is worn plus what is owned for the empty slots
          const empties = (['head', 'armor', 'weapon'] as const).filter(sl => !worn[sl]);
          const elScore = (el: string) =>
            (['head', 'armor', 'weapon'] as const).filter(sl => (worn[sl] ? findEquipDef(worn[sl])?.el === el : EQUIP_ITEMS.some(it => it.slot === sl && it.el === el && isEquipOwned(this.save, mid, it.id)))).length;
          const bestEl = [...new Set(EQUIP_ITEMS.filter(it => empties.includes(it.slot as 'head') && isEquipOwned(this.save, mid, it.id)).map(it => it.el))].sort(
            (a, b) => elScore(b) - elScore(a) || (a === 'neutral' ? 1 : 0) - (b === 'neutral' ? 1 : 0)
          )[0];
          for (const sl of ['head', 'armor', 'weapon'] as const) {
            if (worn[sl]) continue;
            const mine = EQUIP_ITEMS.filter(it => it.slot === sl && isEquipOwned(this.save, mid, it.id));
            const pick = mine.find(it => it.el === bestEl) ?? mine[0];
            if (!pick) continue;
            worn[sl] = pick.id;
            put.push(pick.name);
          }
          if (put.length) {
            const all = this.save.masterEquip ?? { ...DEFAULT_MASTER_EQUIP };
            all[mid] = worn;
            this.save.masterEquip = all;
            setHeroLooks(this.save);
            persistSave(this.save);
            sfx.play('move');
            const set = resolveMasterEquipBonus(this.save, mid);
            this.toastMsg = `${put.length}부위를 입었어요${set.setBonusTitle ? ` · ✦ ${set.setBonusTitle}: ${set.setBonusDesc ?? ''}` : ''}`;
          }
          this.equipTries = {};
          this.render();
        } else if (act === 'showLv1') {
          sfx.play('click');
          this.deckPicking = true;
          this.typeFilter = 'creature';
          this.tierFilter = 1;
          this.toastMsg = '';
          this.render();
          this.root.querySelector<HTMLElement>('.dk-grid .dk-cell')?.focus();
        } else if (act === 'showDeckAddable') {
          sfx.play('click');
          this.deckPicking = true;
          this.deckAddableOnly = true;
          this.render();
        } else if (act === 'deckLockedWhy') {
          sfx.play('click');
          const deck = getActiveDeck(this.save);
          const why = validateDeck(deck.cards, this.save.collection);
          const missing = MIN_DECK_SIZE - deck.cards.length;
          this.toastMsg = missing > 0 ? `${missing}장 더 넣어야 출전할 수 있어요` : (why.reason ?? '이 덱으로는 아직 출전할 수 없어요');
          this.deckWarn = this.toastMsg;
          this.speakAgain = true;
          this.render();
          this.root.querySelector<HTMLElement>('.dk-status')?.animate(
            [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }],
            { duration: 320, easing: 'ease-out' }
          );
        } else if (act === 'clearDeckSearch') {
          sfx.play('click');
          this.deckSearchQuery = '';
          this.render();
          this.root.querySelector<HTMLElement>('#deck-card-search')?.focus();
        } else if (act === 'cancelAutoDeck') {
          sfx.play('click');
          this.deckAutoAsk = false;
          this.toastMsg = '';
          this.render();
          this.root.querySelector<HTMLElement>('[data-act="autoDeck"]')?.focus();
        } else if (act === 'deckDeployBack') {
          sfx.play('click');
          const back = this.deckReturn;
          this.deckReturn = null;
          if (back?.screen === 'home') {
            if (back.open === 'tower') this.towerOpen = true;
            else this.dailyOpen = true;
            this.navigate('home');
          } else if (back?.screen === 'stages') {
            this.navigate('stages');
            if (back.regionId) {
              this.worldViewMode = 'region';
              this.selectedRegionId = back.regionId;
            } else this.worldViewMode = 'world';
            this.briefingStageId = back.stageId;
            this.render();
          } else {
            this.navigate(back?.screen ?? 'stages');
          }
        } else if (act === 'toggleDeckAddable') {
          sfx.play('click');
          this.deckAddableOnly = !this.deckAddableOnly;
          this.render();
        } else if (act === 'toggleDeckInfo') {
          sfx.play('click');
          this.deckInfoOpen = !this.deckInfoOpen;
          this.heroPeek = null;
          this.toastMsg = '';
          this.render();
          this.root.querySelector<HTMLElement>(this.deckInfoOpen ? '.hr-face.on' : '.dk-chip')?.focus({ preventScroll: true });
        } else if (act === 'cancelQuickSwap') {
          sfx.play('click');
          const was = this.pendingSwapCardId;
          this.pendingSwapCardId = null;
          this.render();
          this.root.querySelector<HTMLElement>(was ? `[data-deck-add="${was}"]` : '.dk-all')?.focus({ preventScroll: true });
        } else if (act === 'upgradeDeckGrades') {
          const deck = getActiveDeck(this.save);
          const { cards, upgradedCount } = upgradeDeckToBestGrades(deck.cards, this.save.collection);
          if (upgradedCount > 0) {
            this.deckBefore = deck.cards.slice();
            this.deckUndoMsg = null;
            deck.cards = cards;
            this.pendingSwapCardId = null;
            this.toastMsg = `${upgradedCount}장을 더 좋은 등급으로 바꿨어요`;
            sfx.play('move');
            persistSave(this.save);
          } else {
            this.toastMsg = '이미 가장 좋은 등급이에요';
            sfx.play('click');
          }
          this.render();
        } else if (act === 'slashOpenPack') {
          this.triggerPackSlash();
        } else if (act === 'nextSpotCard') {
          const pr = this.packReveal;
          if (!pr || pr.stage !== 'spotlight' || Date.now() < this.turnUntil) return;
          // One card is already its own result: only 확인 leaves it, no second page for the same card
          if (pr.cards.length === 1) return;
          if (pr.spotIdx < pr.cards.length - 1) pr.spotIdx++;
          else {
            pr.stage = 'summary';
            sfx.play('pack');
          }
          this.render();
          this.passDullCard();
        } else if (act === 'skipToPackSummary') {
          const pr = this.packReveal;
          if (!pr || Date.now() < this.turnUntil) return;
          // Skipping still stops at each heroic or better card, from the sealed pack too
          const from = pr.stage === 'spotlight' ? pr.spotIdx : -1;
          // A single pull has no results page: skipping the seal shows the card itself
          const great =
            pr.stage === 'summary' ? -1 : pr.cards.length === 1 && pr.stage === 'sealed' ? 0 : pr.cards.findIndex((id, i) => i > from && showTier(id) >= 2);
          if (great >= 0) {
            pr.stage = 'spotlight';
            pr.slashing = false;
            pr.spotIdx = great;
            this.render();
            return;
          }
          pr.stage = 'summary';
          pr.slashing = false;
          sfx.play('pack');
          this.render();
        } else if (act === 'autoDeck') {
          const deck = getActiveDeck(this.save);
          const short = MIN_DECK_SIZE - deck.cards.length;
          // A full deck short of Lv.1 creatures gets them in place of its costliest cards, not a whole new deck
          const lv1Short = short <= 0 && countLv1Creatures(deck.cards) < MIN_LV1_CREATURES;
          const fixing = short > 0 || lv1Short;
          // A full deck is rebuilt only on a second tap; a short one keeps every card and fills the gaps
          if (!fixing && !(this.deckAutoAsk && this.deckAutoAskFor === this.autoDeckKey())) {
            sfx.play('click');
            this.deckAutoAsk = true;
            this.deckAutoAskFor = this.autoDeckKey();
            const next = buildAutoDeck(this.save.collection, MASTERS[deck.masterId].el, undefined, this.deckAim()?.beats);
            const inOut = [...new Set([...next, ...deck.cards])].map(id => ({ id, n: next.filter(x => x === id).length - deck.cards.filter(x => x === id).length }));
            const comes = inOut.filter(x => x.n > 0).sort((x, y) => gradeOf(y.id) - gradeOf(x.id));
            const swaps = comes.reduce((n, x) => n + x.n, 0);
            if (!swaps) {
              this.deckAutoAsk = false;
              this.toastMsg = '이미 추천 덱과 같아요';
              this.render();
              return;
            }
            // Both ways round: what comes in, and what gives up its place
            const two = (list: { id: string }[]) => {
              const names = [...new Set(list.map(x => getCard(x.id).name))];
              return `${names.slice(0, 2).join(', ')}${names.length > 2 ? ' 등' : ''}`;
            };
            const goes = inOut.filter(x => x.n < 0);
            this.toastMsg = `${swaps}장을 바꿔요 · <b>넣기</b> ${two(comes)}${goes.length ? `<br><b>빼기</b> ${two(goes)}` : ''}`;
            this.render();
            return;
          }
          sfx.play('move');
          this.deckAutoAsk = false;
          this.deckDeleteAsk = false;
          this.deckBefore = deck.cards.slice();
          this.deckUndoMsg = null;
          this.pendingSwapCardId = null;
          if (fixing) {
            const before = this.deckBefore;
            // The list scrolls to the cards filled now, not to one put in by hand before
            this.deckLastAdded = null;
            deck.cards = fillDeck(deck.cards, this.save.collection, this.fillElement());
            this.deckFilled = deck.cards.filter(id => deck.cards.filter(x => x === id).length > before.filter(x => x === id).length);
            const added: string[] = [];
            const removed: string[] = [];
            for (const id of new Set([...deck.cards, ...before])) {
              const n = deck.cards.filter(x => x === id).length - before.filter(x => x === id).length;
              if (n > 0) added.push(`${getCard(id).name}${n > 1 ? ` ×${n}` : ''}`);
              else if (n < 0) removed.push(`${getCard(id).name}${n < -1 ? ` ×${-n}` : ''}`);
            }
            const lv1Left = MIN_LV1_CREATURES - countLv1Creatures(deck.cards);
            const stillShort = MIN_DECK_SIZE - deck.cards.length;
            const tail =
              stillShort > 0
                ? ` · 아직 ${stillShort}장 모자라요`
                : lv1Left > 0
                  ? ` · 아직 Lv.1 생물이 ${lv1Left}장 모자라요 (소환·관문에서 모아요)`
                  : validateDeck(deck.cards, this.save.collection).ok
                    ? ' · 출전할 수 있어요'
                    : ` · ${validateDeck(deck.cards, this.save.collection).reason ?? '아직 출전할 수 없어요'}`;
            if (added.length) {
              // One short line: how many went in (and out); the cards themselves are lit in the deck list
              const inN = deck.cards.length - before.length + removed.reduce((n, s) => n + Number(/×(\d+)/.exec(s)?.[1] ?? 1), 0);
              const outN = removed.reduce((n, s) => n + Number(/×(\d+)/.exec(s)?.[1] ?? 1), 0);
              this.toastMsg = `${outN ? `${outN}장 빼고 ` : ''}${inN}장 넣었어요${tail}`;
            } else {
              // Nothing owned fits: say where cards come from, and there is nothing to undo
              this.deckBefore = null;
              this.deckFilled = [];
              this.toastMsg = lv1Short ? 'Lv.1 생물을 더 넣을 수 없어요 · 소환이나 관문에서 모아 보세요' : '더 넣을 수 있는 카드가 없어요 · 소환이나 관문에서 카드를 모아 보세요';
            }
          } else {
            const aim = this.deckAim();
            const built = buildAutoDeck(this.save.collection, MASTERS[deck.masterId].el, undefined, aim?.beats);
            const aimed = aim ? built.filter(id => getCard(id).el === aim.beats).length : 0;
            if ([...built].sort().join() === [...deck.cards].sort().join()) {
              // Nothing would change: say so, nothing to undo
              this.deckBefore = null;
              this.toastMsg = '이미 추천 덱과 같아요';
            } else {
              deck.cards = built;
              this.toastMsg = aim && aimed ? `추천 덱으로 짰어요 · ${aim.name}에게 강한 ${ELEMENTS[aim.beats].name} ${aimed}장` : '추천 덱으로 짰어요';
            }
          }
          persistSave(this.save);
          this.render();
          this.scrollDeckToNew();
        } else if (act === 'startSkirmish') {
          sfx.play('click');
          const st = SKIRMISH_RIVALS[this.skirmishStageIdx] ?? SKIRMISH_RIVALS[0];
          if (skirmishRivalLock(this.save, st)) return;
          // Random deck: both sides get a deck by the same rules from the found cards of the unsealed lands, at one grade
          const mine = getActiveDeck(this.save).cards;
          const grade = Math.max(1, Math.min(5, Math.round(mine.reduce((n, id) => n + gradeOf(id), 0) / Math.max(1, mine.length)))) as Grade;
          const randomMode = this.skirmishDeckMode === 'random';
          const myRandom = randomMode ? buildRandomDuelDeck(randomDuelPool(this.save, MASTERS[getActiveDeck(this.save).masterId].el), grade, Math.random, MASTERS[getActiveDeck(this.save).masterId].el) : undefined;
          this.startBattle({
            playerDeckOverride: myRandom,
            enemyName: st.name,
            enemyMaster: st.masterId,
            enemyDeck: randomMode ? buildRandomDuelDeck(randomDuelPool(this.save, st.el), grade, Math.random, st.el) : skirmishDeck(st.deck, mine, this.skirmishDiff),
            enemyHp: SKIRMISH_LEVELS[this.skirmishDiff].hp,
            enemyManaBonus: SKIRMISH_LEVELS[this.skirmishDiff].manaBonus,
            difficulty: this.skirmishDiff,
            guardian: st.guardian,
            enemySprite: st.sprite,
            look: { el: st.el, quote: st.quote },
            skirmish: true,
            customExit: () => this.navigate('skirmish'),
          });
        }
      };
    });
  }
}
