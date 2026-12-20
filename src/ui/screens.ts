import { BOSS_MOVE_TEXT } from '../engine/gameEngine';
import { pxElementIcon, pxIcon } from '../art/pixelIcons';
import { josa, josaRo } from './josa';
import { gearPicture, GRADE_RGB, heroPicture, setHeroLooks } from '../art/heroLook';
import { bossScene, renderCharacterSpriteHtml, renderFaceHtml } from '../art/svgArt';
import { SPRITE_HEIGHT } from '../art/spriteSizes';
import { bgm } from '../audio/bgm';
import { sfx } from '../audio/sfx';
import { withoutLookalikes } from '../engine/setup';
import { DAILY_REWARD, dailyCandleFor, dailyGems, liveStreak, nextDay, nextStreakGift, winDailyCandle, type DailyCandle } from '../data/daily';
import { HERO_PERKS, grantHeroXp, heroLevel, heroPerkPicks, perkToPick, setHeroPerk } from '../data/heroLevel';
import { clearTowerFloor, isTowerOpen, nextTowerFloor, towerBest, towerFloor, towerReward, type TowerFloor } from '../data/tower';
import { COLLECTIBLE_CARDS, ELEMENT_ORDER, ELEMENTS, getCard, MASTERS, TRIBES } from '../data/cards';
import {
  ARCANE_RECIPES,
  autoPickRandomCraft3,
  claimCollectionMilestone,
  COLLECTION_MILESTONES,
  executeArcaneRecipe,
  executeBulkSellDuplicates,
  executeRandomCraft3,
  getCardSellPrice,
  getCollectionProgress,
  getMilestoneProgressValue,
  getRecipeStatus,
  getSpareCount,
  getUnlockedSpareCount,
  hasClaimableMilestone,
  previewBulkSellDuplicates,
  previewRandomCraft3,
  sellSingleCardCopy,
} from '../data/crafting';
import {
  DEFAULT_MASTER_EQUIP,
  EQUIP_ITEMS,
  EQUIP_SLOT_LABELS,
  getEquipDef,
  getMasterEquippedIds,
  equipGainsText,
  equipGradeOf,
  gradeOffers,
  ownsEquip,
  recordEquipWin,
  resolveMasterEquipBonus,
  STAR_GEAR,
  upgradeEquip,
  upgradeNeed,
} from '../data/equipment';
import { equipSourceText } from '../data/gearSources';
import { HERO_PREVIEW, HERO_SEALS, HERO_SOON, isHeroOpen, openHeroes, sealProgress } from '../data/heroes';
import { PACK_ODDS, baseId, Grade, GRADE_NAMES, gradeGains, gradeOf, GRADES, withGrade } from '../data/grades';
import {
  DECK_SIZE,
  MAX_COPIES,
  MAX_MYTHIC_PER_CARD,
  MAX_UR_PER_CARD,
  SHOP_PACKS,
  STAGES,
} from '../data/stages';
import { getVnScript } from '../data/vnScripts';
import {
  ELEMENTAL_BOSS_STAGE_IDS,
  evaluateStageStars,
  star2RuleOf,
  getFeatureUnlockStatus,
  getNextWorldStageInRegion,
  getRegionEarnedStars,
  getStageBandOdds,
  getStageStarArray,
  getTotalWorldStars,
  getWorldRegion,
  getStageFor,
  getWorldStage,
  hasClaimableRegionStarChest,
  isOnboardingFullyUnlocked,
  isRegionUnlocked,
  isWorldStageUnlocked,
  rollStageRewardChoices,
  STAGE_REWARD_PITY_LIMIT,
  TERRAIN_DEFS,
  WORLD_REGIONS,
  type WorldRegionDef,
  type WorldStageDef,
} from '../data/worldMap';
import {
  exportVerifiedBackupCode,
  getRemainingDailyAdCount,
  importVerifiedBackupCode,
  showRewardedAd,
  type RewardedAdPlacement,
} from '../state/platformServices';
import {
  ATTENDANCE_DAYS,
  buildAutoDeck,
  canClaimAttendanceToday,
  claimAllReadyMissions,
  claimAttendanceToday,
  claimMissionReward,
  claimRegionStarChest,
  claimRewardedAd,
  completePrologueMasterChoice,
  executeGemSummon,
  GEM_COST_SINGLE,
  GEM_COST_TEN,
  GemBannerKind,
  GemBannerSpec,
  getActiveDeck,
  getGemSummonOddsDisclosure,
  grantCardsToSave,
  hasClaimableMissionOrAttendance,
  hasSeenVn,
  isCardDiscovered,
  isCardLocked,
  loadReport,
  loadSave,
  markVnSeen,
  MISSION_DEFS,
  activeMissionDefs,
  recordDailyStat,
  normalizeLoadedSave,
  openCardPack,
  persistSave,
  unsealHeroes,
  PICKUP_UR_BOSSES,
  recordMissionStat,
  recordStageStars,
  resetSaveData,
  skipOnboardingUnlockAll,
  syncMissionPeriods,
  toggleCardLock,
  upgradeDeckToBestGrades,
  UR_PITY_LIMIT,
  deckRoomFor,
  validateDeck,
} from '../state/storage';
import type { CardDef, CardType, ElementType, EquipSlot, MasterDef, SaveData, StageDef, Tribe } from '../types';
import { BattleController, resetHints, type BattleResultSummary } from './battleView';
import {
  renderCardDetailModalHtml,
  renderDeckCardHtml,
  renderCardFace,
  renderCardMiniHtml,
  renderMysteryCardModalHtml,
} from './cardHtml';
import { DAILY_AD_LIMITS, todayDateKey } from '../state/platformServices';
import { burstAt, loadFilms, playFilm, type ShowTier, TURN_DELAY } from './cinema';
import { VnPlayer } from './vnPlayer';
import { GOLD_TRADES, grantProduct, hasPremium, productsOnSale, requestPayment, tradeGemsForGold, won } from '../state/shop';

/** Representative monster & backdrop card shown on the front of each sealed foil booster pack. */
const PACK_COVER: Record<string, string> = {
  basic: 'f_knight',
  royal: 'l_valkyrie',
  fire: 'f_dragon',
  water: 'w_leviathan',
  forest: 'g_treant',
  light: 'l_seraph',
  dark: 'd_demon',
  neutral: 'n_captain',
};

/** Card shown for each element's own summon */
const ELEMENT_COVER: Record<Exclude<ElementType, 'neutral'>, string> = {
  fire: 'f_phoenix',
  water: 'w_knight',
  forest: 'g_beast',
  light: 'l_valkyrie',
  dark: 'd_reaper',
};

const LOBBY_ICONS = {
  home: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/></svg>`,
  store: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l1 13H4z"/><path d="M8.5 11V6.5a3.5 3.5 0 0 1 7 0V11"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
  chevron: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="7 4 13 10 7 16"/></svg>`,
  filter: `<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="5" x2="17" y2="5"/><line x1="6" y1="10" x2="14" y2="10"/><line x1="8.5" y1="15" x2="11.5" y2="15"/></svg>`,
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

/** Rules text of a weapon with its grade bonuses already added in. */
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
  return `<div class="pk"><img src="./assets/ui/pack_${skin}.png" alt="" draggable="false" /></div>`;
}

/** True for the first copy, in this opening, of a card the player had never owned */
const isFirstFind = (cards: string[], found: string[], i: number) =>
  found.includes(baseId(cards[i])) && cards.findIndex(id => baseId(id) === baseId(cards[i])) === i;

const NEW_STAMP = '<em class="new-stamp">새 카드</em>';

/** How grand a card's entrance should be */
function showTier(cardId: string): ShowTier {
  const g = gradeOf(cardId);
  const r = getCard(cardId).rarity;
  return g === 5 || r === 'UR' ? 3 : g === 4 ? 2 : g === 3 || r === 'SR' ? 1 : 0;
}

/** Face-down card that turns over; is-fresh is added once, when it first appears */
function renderTurningCard(cardId: string, key: string, isNew: boolean): string {
  const t = showTier(cardId);
  return `<div class="op-flip t${t}" data-flip="${key}" data-tier="${t}" style="--d:${TURN_DELAY[t]}ms"><img class="op-back" src="./assets/cards/back.png" alt="" draggable="false" />${renderCardFace(getCard(cardId))}${isNew ? NEW_STAMP : ''}</div>`;
}

/** Kinds in the gold packs: see openCardPack */
const PACK_KIND_ODDS = [
  ['모험가, 속성 팩', '70%', '26%', '4%', '0%'],
  ['그 팩의 마지막 한 장', '0%', '86%', '13.5%', '0.5%'],
  ['왕실 소울 팩', '52%', '36%', '11.2%', '0.8%'],
  ['그 팩의 마지막 한 장', '0%', '0%', '94%', '6%'],
];
const SPENDS = '[data-buy-pack], [data-reopen-pack], [data-upgrade-equip], [data-sell-card], [data-act="execBulkSell"], [data-act="skipOnboarding"], [data-act="importBackupCode"], [data-act="confirmResetSave"], [data-claim-ad], [data-buy-product], [data-trade-gold]';
const VISITED = 'card_road_visited';
const visitedMenus = (): string => localStorage.getItem(VISITED) ?? '';
const markVisited = (menu: string) => visitedMenus().includes(menu) || localStorage.setItem(VISITED, `${visitedMenus()} ${menu}`);

/** Menus that open during the first land */
const NEW_DOORS = [['deck', '덱'], ['equip', '꾸미기'], ['shop', '소환과 상점'], ['missions', '미션'], ['craft', '조합'], ['skirmish', '자유 대전']] as const;
const APP_VERSION = '0.2.0';

/** Gates passed and stars earned, as two large figures with bars */
const regionStats = (done: number, total: number, stars: { earned: number; max: number }) => `
  <dl class="rg-stats">
    <div><dt>지나온 관문</dt><dd><b>${done}</b> / ${total}</dd><i style="--v:${(done / total) * 100}%"></i></div>
    <div class="is-star"><dt>모은 별</dt><dd>${pxIcon('star', 18)}<b>${stars.earned}</b> / ${stars.max}</dd><i style="--v:${(stars.earned / stars.max) * 100}%"></i></div>
  </dl>`;

interface CodexPage {
  el: ElementType | 'rewards';
  cards: CardDef[];
}

/** Two pages side by side when there is room */
const WIDE_BOOK = typeof window === 'undefined' ? null : window.matchMedia('(min-width: 860px)');

const TYPE_NAMES = { creature: '생물', spell: '마법', trap: '함정', land: '땅' } as const;

const CODEX_NO_MAP = new Map<string, number>(COLLECTIBLE_CARDS.map((c, i) => [c.id, i + 1]));

function renderRivalFullSprite(st: StageDef): string {
  const file = st.guardian ? 'stag' : st.sprite ?? MASTERS[st.masterId].motif.replace('master_', '');
  const nh = SPRITE_HEIGHT[file] ?? 54;
  return `<img class="px-sprite" src="./assets/sprites/${file}.png" alt="${st.name}" draggable="false" style="--nh:${nh};--sp-flip:-1" />`;
}

function canReplaceDeckCardWith(deckCards: string[], outId: string, inId: string): boolean {
  if (outId === inId) return false;
  const inDef = getCard(inId);
  const inBase = baseId(inId);
  const outBase = baseId(outId);
  const inGrade = gradeOf(inId);

  const maxSpecies = inDef.rarity === 'UR' ? MAX_UR_PER_CARD : MAX_COPIES;
  const curSpecies = deckCards.filter(c => baseId(c) === inBase).length - (outBase === inBase ? 1 : 0);
  if (curSpecies >= maxSpecies) return false;

  if (inGrade === 5) {
    const curMythic =
      deckCards.filter(c => baseId(c) === inBase && gradeOf(c) === 5).length -
      (outBase === inBase && gradeOf(outId) === 5 ? 1 : 0);
    if (curMythic >= MAX_MYTHIC_PER_CARD) return false;
  }
  return true;
}

const APP_NAV_SCREENS: string[] = ['stages', 'deck', 'craft', 'shop', 'store', 'collection'];
type ScreenId = 'home' | 'stages' | 'skirmish' | 'deck' | 'craft' | 'shop' | 'store' | 'collection' | 'guide' | 'battle';

export class AppShell {
  private root: HTMLElement;
  private save: SaveData;
  private screen: ScreenId = 'home';
  private dailyOpen = false;
  private towerOpen = false;
  /** The level-gift room: which hero, which marked level, what is chosen now, and whether it was opened to look back */
  private perkRoom: { hero: MasterDef['id']; slot: number; pick: 0 | 1 | null; review: boolean } | null = null;
  private battle: BattleController | null = null;
  private activeVn: VnPlayer | null = null;

  private elFilter: ElementType | 'all' = 'all';
  private typeFilter: CardType | 'all' = 'all';
  private tribeFilter: Tribe | 'all' = 'all';
  private deckFilterOpen = false;
  /** The deck before auto-fill or bulk upgrade replaced it, for one-tap undo */
  private deckBefore: string[] | null = null;
  private deckInfoOpen = false;
  private deckLastAdded: string | null = null;
  private pendingSwapCardId: string | null = null;
  private codexPage = 0;
  private codexTurn: 'next' | 'prev' | '' = '';

  // v3.0 Synthesis Altar (3 Tabs)
  private craftTab: 'random' | 'recipe' = 'random';
  /** Recipe on the altar */
  private craftFocusCard: string | null = null;
  private sellPick: string | null = null;
  /** First tap on bulk sell asks, the second sells */
  private bulkAsk = false;
  private randomCraftSlots: string[] = [];
  private craftReveal: { kicker?: string; title: string; subtitle: string; cardId: string; newlyDiscovered?: boolean } | null = null;

  // v3.0 Gem Summon Sanctum & Legal Odds Modal
  private shopTab: 'gem' | 'gold' = 'gem';
  private storeTab: 'buy' | 'sell' = 'buy';
  private packPick = 'pack_basic';
  private warePick = '';
  /** Paid item or trade waiting for its second tap */
  private buyAsk = '';
  private saveRoomOpen = false;
  /** Card already turned over, so a re-render does not play it again */
  private flipShown = '';
  private turnUntil = 0;
  private gemBannerKind: GemBannerKind = 'standard';
  private gemBannerEl: Exclude<ElementType, 'neutral'> = 'fire';
  private gemPickupUrId: string = PICKUP_UR_BOSSES[0].cardId;
  private oddsModalOpen = false;
  private exportedBackupCode = '';

  // v3.0 Master 3-Slot Equipment Customization Studio Modal
  private equipModalOpen = false;
  private equipMasterId: MasterDef['id'] | null = null;
  private equipSlotTab: EquipSlot = 'head';
  /** Piece being tried on; null shows what is worn */
  private equipTry: string | null = null;
  /** Which of the two grade-4/5 gains the player has tapped */
  private equipPick: 0 | 1 = 0;

  // v3.0 Missions & 7-Day Attendance Modal
  private missionModalOpen = false;
  private missionSubTab: 'attendance' | 'gifts' | 'missions' = 'attendance';
  /** The free gift picked on the board's gift tab */
  private giftPick: 'gift' | 'pull' = 'gift';
  private day7BossChoice = 'd_demon';
  /** Day looked at on the gift board; null follows today */
  private dayPick: number | null = null;
  private rulePage = 0;

  // v3.0 Phase 2: 7-Region World Map, Stage Briefing & Onboarding
  private worldViewMode: 'world' | 'region' = 'world';
  private selectedRegionId = 'reg_border';
  /** Set by the home "이어하기" button: open the region the road continues in, not the whole map */
  private continueRoad = false;
  private briefingStageId: string | null = null;
  private chestInfo: string | null = null;
  /** Region and next gate last scrolled to, so the road only jumps when that changes */
  private pathShown = '';
  private pendingStarterMaster: MasterDef['id'] = 'kain';
  /** The locked hero last tapped on the first-launch screen, to say when they come */
  private lockedTap: MasterDef['id'] | null = null;

  private modalCardId: string | null = null;
  private mysteryModalCard: { id: string; codexNo: number } | null = null;
  private shownScreen: ScreenId | null = null;
  private confirmPack: string | null = null;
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
    gemReplay?: { spec: GemBannerSpec; count: 1 | 10 };
    stage: 'sealed' | 'spotlight' | 'summary';
    slashing: boolean;
    spotIdx: number;
  } | null = null;
  private skirmishStageIdx = 0;
  private skirmishDiff: 'easy' | 'normal' | 'hard' = 'normal';
  private confirmResetSave = false;
  private settingsPage: 'main' | 'move' | 'info' = 'main';
  /** A transfer code that was read and waits for a yes */
  private importAsk: SaveData | null = null;
  private revealClosedAt = 0;
  private skipAsk = false;
  private sellAsk = '';
  private lastSpend = 0;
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
  private gridCap = 60;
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
    this.worldViewMode = isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
    this.render();
    this.playPendingVn();
    WIDE_BOOK?.addEventListener('change', () => {
      if (this.screen === 'collection') this.render();
    });
    // A quick second tap must not confirm, buy or upgrade what the first one just changed
    root.addEventListener('click', e => {
      if (!(e.target as HTMLElement).closest?.(SPENDS)) return;
      const now = performance.now();
      if (now - this.lastSpend < 550) e.stopPropagation();
      else this.lastSpend = now;
    }, true);
    // Turning the phone changes the road's height, so bring the next gate back into view
    window.matchMedia?.('(orientation: portrait)').addEventListener('change', () => this.showNextStone());
  }

  private getCurrentGemBannerSpec(): GemBannerSpec {
    return {
      kind: this.gemBannerKind,
      element: this.gemBannerKind === 'element' ? this.gemBannerEl : undefined,
      pickupUrId: this.gemBannerKind === 'pickup' ? this.gemPickupUrId : undefined,
    };
  }

  private shouldShowWelcomeOnboarding(): boolean {
    return !this.save.tutorialSeen && !isOnboardingFullyUnlocked(this.save) && this.save.clearedStages.length === 0;
  }

  private playVnScript(vnId: string, onDone?: () => void) {
    const script = getVnScript(vnId);
    if (!script) {
      onDone?.();
      return;
    }
    if (this.activeVn) {
      this.activeVn.destroy();
      this.activeVn = null;
    }
    this.activeVn = new VnPlayer(this.root, script, () => {
      this.activeVn = null;
      markVnSeen(this.save, vnId);
      if (onDone) onDone();
      else this.render();
    });
  }

  private navigate(next: ScreenId) {
    // Check progressive onboarding lock on gated menus
    if (next === 'deck' || next === 'craft' || next === 'shop' || next === 'store' || next === 'skirmish') {
      const gate = getFeatureUnlockStatus(this.save, next === 'store' ? 'shop' : next);
      if (!gate.unlocked) {
        this.toastMsg = `${gate.reqText}`;
        this.render();
        return;
      }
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
    if (next === 'craft') loadFilms('craft', 'legend');
    if (next === 'stages') {
      const road = this.roadRegion();
      const goOn = this.continueRoad;
      this.continueRoad = false;
      this.worldViewMode = isOnboardingFullyUnlocked(this.save) && !goOn ? 'world' : 'region';
      this.selectedRegionId = isOnboardingFullyUnlocked(this.save) ? road.id : 'reg_border';
    }
    this.modalCardId = null;
    this.mysteryModalCard = null;
    this.briefingStageId = null;
    this.confirmPack = null;
    this.confirmResetSave = false;
    if (next === 'deck' || next === 'craft') markVisited(next);
    this.skipAsk = false;
    this.sellAsk = '';
    this.gridCap = 60;
    this.packReveal = null;
    this.equipModalOpen = false;
    this.missionModalOpen = false;
    this.oddsModalOpen = false;
    this.craftReveal = null;
    this.craftFocusCard = null;
    this.sellPick = null;
    this.bulkAsk = false;
    this.saveRoomOpen = false;
    this.rulePage = 0;
    this.toastMsg = '';
    this.elFilter = 'all';
    this.typeFilter = 'all';
    this.tribeFilter = 'all';
    this.deckFilterOpen = false;
    this.deckBefore = null;
    this.deckInfoOpen = false;
    this.deckLastAdded = null;
    this.pendingSwapCardId = null;
    this.codexPage = 0;
    this.render();
    // A prologue cut short (the app closed mid-scene) plays again the first time the road is opened
    if (next === 'stages' && !this.save.clearedStages.length && !isOnboardingFullyUnlocked(this.save) && !hasSeenVn(this.save, 'prologue')) this.playVnScript('prologue');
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
      then?.();
    });
  }

  private launchWorldStageBattle(base: WorldStageDef) {
    const st = getStageFor(this.save, base.id) ?? base;
    const nextInReg = getNextWorldStageInRegion(st.id);
    const guideStage: 1 | 2 | undefined =
      !this.save.onboardingSkipped && st.id === 'border_1' && !this.save.clearedStages.includes('border_1')
        ? 1
        : !this.save.onboardingSkipped && st.id === 'border_2' && !this.save.clearedStages.includes('border_2')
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
      guardian: st.guardian,
      enemySprite: st.sprite,
      tutorialGuideStage: guideStage,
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
        this.navigate('stages');
        this.worldViewMode = st.nodeKind === 'boss' && isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
        // After a guardian falls, point at a land that still waits
        const open = WORLD_REGIONS.find(x => isRegionUnlocked(this.save, x.id).unlocked && x.stages.some(y => !this.save.clearedStages.includes(y.id)));
        this.selectedRegionId = st.nodeKind === 'boss' && this.save.clearedStages.includes(st.id) && open ? open.id : st.regionId;
        this.render();
        this.playPendingVn();
      },
    });
  }

  /** The first free duel won each day also gives a card */
  private duelCardReady(): boolean {
    return todayDateKey() > (this.save.duelCardDay ?? '');
  }

  /** Losing the same gate again and again makes the next try a little easier */
  private courage(stageId: string): number {
    return this.lossRun.id === stageId ? Math.min(3, this.lossRun.n) * 6 : 0;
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

  private startBattle(opts: {
    enemyName: string;
    enemyMaster: MasterDef['id'];
    enemyDeck: string[];
    enemyHp?: number;
    enemyManaBonus?: number;
    difficulty: 'easy' | 'normal' | 'hard';
    stage?: StageDef;
    worldStage?: WorldStageDef;
    guardian?: StageDef['guardian'];
    enemySprite?: string;
    look?: { el: ElementType; quote: string };
    tutorialGuideStage?: 1 | 2;
    onWorldPostClearCheck?: (firstClearWon: boolean) => void;
    customNextStage?: () => void;
    nextLabel?: string;
    customExit?: () => void;
    /** Today's Candle: a set hero and rule, its own reward */
    daily?: DailyCandle;
    /** Trial Tower floor */
    tower?: TowerFloor;
  }) {
    const deck = getActiveDeck(this.save);
    const check = validateDeck(deck.cards, this.save.collection);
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
    const playerEquip = resolveMasterEquipBonus(this.save, hero);
    if (ws) playerEquip.bonusHp += this.courage(ws.id);
    const ensurePendingLootGranted = () => this.grantPendingLoot();

    this.screen = 'battle';
    this.root.classList.add('in-battle');
    this.battle = new BattleController(this.root, {
      playerName: MASTERS[hero].name.split(' ').pop() ?? '플레이어',
      playerMaster: hero,
      playerDeck: deck.cards,
      playerEquip,
      enemyName: opts.enemyName,
      enemyMaster: opts.enemyMaster,
      enemyDeck: withoutLookalikes(opts.enemyDeck, opts.guardian ?? opts.stage?.guardian ? undefined : opts.enemySprite ?? opts.stage?.sprite),
      enemyHp: opts.enemyHp,
      enemyManaBonus: opts.enemyManaBonus,
      difficulty: opts.difficulty,
      stage: opts.stage,
      look: opts.look,
      twist: opts.daily?.twist ?? opts.tower?.twist ?? ws?.twist,
      rivalBlow: opts.daily || opts.tower ? undefined : ws?.rivalBlow,
      alwaysFast: hasPremium(this.save),
      terrain: opts.daily?.stage.terrain ?? opts.tower?.stage.terrain ?? ws?.terrain,
      isBossStage: ws?.nodeKind === 'boss' || Boolean(opts.guardian) || Boolean(opts.tower?.isGuardian),
      tutorialGuideStage: opts.tutorialGuideStage,
      guardian: opts.guardian ?? opts.stage?.guardian,
      enemySprite: opts.enemySprite ?? opts.stage?.sprite,
      hasNextStage: hasNext,
      nextLabel: opts.nextLabel,
      onPickRewardCard: cardId => {
        delete this.save.pendingLoot;
        grantCardsToSave(this.save, [cardId]);
      },
      onFinish: fin => {
        const out = (({ won, draw, stage, telemetry }: typeof fin): BattleResultSummary => {
        let rewardGold = 0;
        let firstClearBonus = 0;
        recordMissionStat(this.save, 'battles', 1);
        if (telemetry.playerSkillUses) recordDailyStat(this.save, 'skills', telemetry.playerSkillUses);
        if (telemetry.playerUltUsed) recordDailyStat(this.save, 'ults', 1);
        if (telemetry.playerSacSummons) recordDailyStat(this.save, 'sacs', telemetry.playerSacSummons);
        if (telemetry.playerSpellsCast) recordDailyStat(this.save, 'spells', telemetry.playerSpellsCast);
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
              ? `시련의 탑 ${opts.tower.floor}층을 올랐어요${got?.title ? `. 칭호 '${got.title}'를 얻었어요` : ''}${got?.equipId ? `. ${josa(getEquipDef(got.equipId).name, '을', '를')} 얻었어요` : ''}`
              : `${opts.tower.floor}층은 다음에 다시 올라요`,
          };
        }
        if (won && opts.daily) {
          this.save.wins++;
          recordMissionStat(this.save, 'wins', 1);
          const got = winDailyCandle(this.save, todayDateKey(), opts.daily.hero);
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
          };
        }
        if (ws) {
          this.lossRun = won ? { id: '', n: 0 } : { id: ws.id, n: this.lossRun.id === ws.id ? this.lossRun.n + 1 : 1 };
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
            const firstClear = !this.save.clearedStages.includes(ws.id);
            if (firstClear) this.save.clearedStages.push(ws.id);
            const opened = shut.filter(([f]) => getFeatureUnlockStatus(this.save, f).unlocked).map(([, name]) => name);
            const lands = firstClear && ws.id === 'border_5' ? '다섯 지역이 열렸어요. 어디든 먼저 가도 돼요' : '';
            firstClearBonus = firstClear ? ws.firstClearGold : 0;
            // Repeat clear farming dampener: 60% base gold on repeat clears
            const baseGold = firstClear ? ws.rewardGold : Math.max(25, Math.round(ws.rewardGold * 0.6));
            rewardGold = baseGold + firstClearBonus;
            this.save.gold += rewardGold;

            const earnedNow = evaluateStageStars(ws, true, telemetry);
            const allStars = recordStageStars(this.save, ws.id, earnedNow).every(Boolean);
            const starGear = STAR_GEAR[ws.id];
            const starGearNew = Boolean(allStars && starGear && !ownsEquip(this.save, starGear));
            if (starGearNew) this.save.unlockedEquip = [...(this.save.unlockedEquip ?? []), starGear];
            if (earnedNow.every(Boolean)) recordDailyStat(this.save, 'stars3', 1);

            const loot = rollStageRewardChoices(this.save, ws, firstClear);
            this.save.pendingLoot = loot.choices;
            let bossJoinCardId: string | undefined;
            let unlockedEquipName: string | undefined;
            let bossBonusGems: number | undefined;

            const freed = firstClear ? unsealHeroes(this.save) : [];
            if (firstClear && ws.nodeKind === 'boss') {
              if (ws.bossRewardCardId) {
                grantCardsToSave(this.save, [ws.bossRewardCardId]);
                bossJoinCardId = ws.bossRewardCardId;
              }
              if (ws.bossRewardEquipId) {
                const eqSet = new Set(this.save.unlockedEquip ?? []);
                eqSet.add(ws.bossRewardEquipId);
                this.save.unlockedEquip = Array.from(eqSet);
                unlockedEquipName = getEquipDef(ws.bossRewardEquipId).name;
              }
              if (ws.bossRewardGems) {
                this.save.gems = (this.save.gems ?? 0) + ws.bossRewardGems;
                bossBonusGems = ws.bossRewardGems;
              }
            }

            if (starGearNew) unlockedEquipName = [unlockedEquipName, getEquipDef(starGear).name].filter(Boolean).join(', ');
            opts.onWorldPostClearCheck?.(firstClear);
            persistSave(this.save);
            return {
              rewardGold,
              firstClearBonus,
              starsEarned: earnedNow,
              starLabels: ['이기기', star2RuleOf(ws).label, ws.star3Rule.label],
              rewardChoices: loot.choices,
              pityTriggered: loot.pityTriggered,
              bossJoinCardId,
              unlockedEquipName,
              bossBonusGems,
              unlocked: [
                ...freed.map(id => `${MASTERS[id].name.split(' ').pop()}의 봉인이 풀렸어요! 이제 함께 싸워요`),
                opened.length ? `새로 열렸어요: ${opened.join(', ')}` : '',
                lands,
              ]
                .filter(Boolean)
                .join('<br />'),
              onward: ws.nodeKind === 'boss' ? (ws.regionId === 'reg_constellation' ? '지도로' : '다음 지역 고르기') : undefined,
            };
          }

          if (stage) {
            const firstClear = !this.save.clearedStages.includes(stage.id);
            firstClearBonus = firstClear ? stage.firstClearGold : 0;
            rewardGold = stage.rewardGold + firstClearBonus;
            this.save.gold += rewardGold;
            if (firstClear) this.save.clearedStages.push(stage.id);
          } else {
            rewardGold = opts.difficulty === 'hard' ? 140 : opts.difficulty === 'normal' ? 95 : 65;
            this.save.gold += rewardGold;
            const land = WORLD_REGIONS.find(x => x.el === opts.look?.el && x.stages.length > 5);
            if (land && this.duelCardReady()) {
              // The harder the rival, the better the odds: the same as gates 1, 6 and 11 of that land
              const like = land.stages[opts.difficulty === 'hard' ? 10 : opts.difficulty === 'normal' ? 5 : 0];
              const loot = rollStageRewardChoices(this.save, like, false);
              this.save.duelCardDay = todayDateKey();
              this.save.pendingLoot = loot.choices;
              persistSave(this.save);
              return { rewardGold, firstClearBonus, rewardChoices: loot.choices, pityTriggered: loot.pityTriggered };
            }
          }
        } else if (!draw) {
          this.save.losses++;
          rewardGold = 25;
          this.save.gold += rewardGold;
        }
        persistSave(this.save);
        return { rewardGold, firstClearBonus, courage: ws ? this.courage(ws.id) : 0 };
        })(fin);
        if (!fin.draw) {
          const big = Boolean(opts.tower || (ws && ws.nodeKind !== 'normal') || opts.guardian);
          const grow = grantHeroXp(this.save, hero, fin.won, big);
          if (fin.won) recordEquipWin(this.save, hero);
          if (grow) out.unlocked = [out.unlocked, grow].filter(Boolean).join('<br />');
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
    const totalStars = getTotalWorldStars(this.save);
    const gems = this.save.gems ?? 0;

    const fullyUnlocked = isOnboardingFullyUnlocked(this.save);
    const deckUnlocked = getFeatureUnlockStatus(this.save, 'deck').unlocked;
    const equipUnlocked = getFeatureUnlockStatus(this.save, 'equip').unlocked;
    const shopUnlocked = getFeatureUnlockStatus(this.save, 'shop').unlocked;
    const craftUnlocked = getFeatureUnlockStatus(this.save, 'craft').unlocked;
    const skirmishUnlocked = getFeatureUnlockStatus(this.save, 'skirmish').unlocked;
    const missionUnlocked = getFeatureUnlockStatus(this.save, 'missions').unlocked;

    const canSummon =
      shopUnlocked &&
      Boolean(this.save.freeTenPullAvailable);
    const hasMilestoneDot = hasClaimableMilestone(this.save);
    const isNew = (menu: string, open: boolean) => open && !fullyUnlocked && !visitedMenus().includes(menu);
    const hasMissionDot = missionUnlocked && hasClaimableMissionOrAttendance(this.save);
    const hasWorldChestDot = hasClaimableRegionStarChest(this.save);
    // One red dot for rewards waiting, on the one place that matters most, so a dot still means "go here".
    // Menus that just opened during the first gates keep their own dot until visited.
    const rewardSpot = hasMissionDot ? 'mission' : hasMilestoneDot ? 'collection' : canSummon ? 'shop' : '';
    const navDots = (
      [
        ['shop', rewardSpot === 'shop' || isNew('shop', shopUnlocked)],
        ['craft', isNew('craft', craftUnlocked)],
        ['deck', isNew('deck', deckUnlocked)],
        ['collection', rewardSpot === 'collection'],
      ] as const
    )
      .filter(([, on]) => on)
      .slice(0, 2)
      .map(([nav]) => nav as string);

    // Next recommended World Region / Stage summary for primary hero banner
    const activeRegion = this.roadRegion();
    const nextWorldStage =
      activeRegion.stages.find(s => !this.save.clearedStages.includes(s.id)) ??
      activeRegion.stages[activeRegion.stages.length - 1];
    const allWorldCleared = WORLD_REGIONS.every(r => r.stages.every(s => this.save.clearedStages.includes(s.id)));

    // What the next few gates open, while the tutorial is still running
    const borderCleared = WORLD_REGIONS[0].stages.filter(st => this.save.clearedStages.includes(st.id)).length;
    const nextUnlock = fullyUnlocked
      ? ''
      : borderCleared < 2
        ? '2관문을 깨면 덱과 꾸미기가 열려요'
        : borderCleared === 2
          ? '3관문을 깨면 소환과 첫 10회 무료 소환이 열려요'
          : borderCleared === 3
            ? '4관문을 깨면 카드 조합이 열려요'
            : '5관문을 깨면 모든 지역과 자유 대전이 열려요';

    // Two strongest creatures of active deck stand beside the master
    const showcaseUnits = Array.from(
      new Set(
        deck.cards
          .map(id => getCard(id))
          .filter(c => c.type === 'creature')
          .sort((a, b) => (b.tier ?? 1) - (a.tier ?? 1))
          .map(c => c.id)
      )
    ).slice(0, 2);
    const leftCard = showcaseUnits[0] ? getCard(showcaseUnits[0]) : getCard('f_dragon');
    const rightCard = showcaseUnits[1] ? getCard(showcaseUnits[1]) : getCard('f_knight');

    return `
      <div class="screen home-screen el-${m.el}">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${m.el}_tall.png');--wide:url('/assets/scenes/${m.el}_wide.png')" aria-hidden="true"></div>

        <header class="hm-top">
          <button class="hm-me" data-nav="deck" title="주인공과 덱">
            ${renderFaceHtml(m.motif, m.el)}
            <span><strong>${m.name.split(' ').pop()}<em class="hm-lv">Lv.${heroLevel(this.save, m.id)}</em></strong><small>${this.save.title ?? deck.name}</small></span>
          </button>
          <div class="hm-wallet">
            <button data-act="goGemShop" aria-label="보석 ${gems.toLocaleString()}개, 소환으로 이동">${pxIcon('gem', 15)}<span>${gems.toLocaleString()}</span></button>
            <button data-act="goGoldShop" aria-label="골드 ${this.save.gold.toLocaleString()}, 상점으로 이동">${pxIcon('gold', 15)}<span>${this.save.gold.toLocaleString()}</span></button>
            <button class="hm-sound" data-act="openSaveRoom" aria-label="설정"><img src="./assets/ui/gear.png" alt="" draggable="false" /></button>
          </div>
        </header>

        <section class="hm-stage" aria-label="출전 중인 주인공">
          <h1 class="hm-logo"><span class="hm-logo-en" lang="en">Card Road</span>카드 로드<small>촛불의 봉인</small></h1>
          <div class="hm-ally l" aria-hidden="true">${renderCharacterSpriteHtml(leftCard.motif)}</div>
          <div class="hm-ally r" aria-hidden="true">${renderCharacterSpriteHtml(rightCard.motif, true)}</div>
          <i class="hp-light"></i>
          <i class="hp-shadow"></i>
          <button class="hm-hero" data-act="openEquipModal" aria-label="${m.name} 꾸미기">
            ${renderCharacterSpriteHtml(m.motif)}
          </button>
          <span class="hp-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <div class="hm-side">
            <button class="${missionUnlocked ? '' : 'is-locked'}" data-act="openMissionModal">
              <span>${pxIcon(missionUnlocked ? 'star' : 'lock', 24)}${hasMissionDot ? '<i class="hm-dot"></i>' : ''}</span>미션
            </button>
            <button class="${equipUnlocked ? '' : 'is-locked'}" data-act="openEquipModal">
              <span>${pxIcon(equipUnlocked ? 'crown' : 'lock', 24)}${isNew('equip', equipUnlocked) ? '<i class="hm-dot"></i>' : ''}</span>꾸미기
            </button>
            ${skirmishUnlocked ? `<button data-act="openChallenge"><span><img class="hm-candle" src="./assets/ui/daily_candle.png" alt="" draggable="false" /></span>도전</button>` : ''}
          </div>
        </section>

        <section class="hm-play" aria-label="전투 시작">
          ${this.toastMsg ? `<p class="hm-toast" role="status">${this.toastMsg.replace(/[🔒⚡]\s*/gu, '')}</p>` : ''}
          <p class="hm-where">${allWorldCleared ? '모든 지역을 지나왔어요' : `${activeRegion.name} ${nextWorldStage.stageNo}관문`}<span>${pxIcon('star', 12)} ${totalStars.earned} / ${totalStars.max}</span></p>
          <h2 class="hm-next">${allWorldCleared ? '다시 걷는 카드 로드' : nextWorldStage.name}</h2>
          ${fullyUnlocked ? `<p class="hm-today">${this.todayLine()}</p>` : ''}
          ${nextUnlock ? `<p class="hm-hint">${nextUnlock} <button data-act="skipOnboarding">안내 건너뛰고 모두 열기</button></p>` : ''}
          <div class="hm-go">
            <button class="hp-go" data-nav="stages" ${allWorldCleared ? '' : 'data-continue-road="1"'}>${allWorldCleared ? '월드맵 보기' : this.save.clearedStages.length ? '이어하기' : '스토리 시작하기'}${hasWorldChestDot ? '<i class="hm-dot"></i>' : ''}</button>
            <button class="hm-duel ${skirmishUnlocked ? '' : 'is-locked'}" data-nav="skirmish">자유 대전${skirmishUnlocked ? '' : '<small>5관문 후 열림</small>'}</button>
          </div>
        </section>

        <nav class="hm-nav" aria-label="메뉴">
          ${(
            [
              ['deck', '덱', deckUnlocked, navDots.includes('deck')],
              ['craft', '조합', craftUnlocked, navDots.includes('craft')],
              ['shop', '소환', shopUnlocked, navDots.includes('shop')],
              ['store', '상점', shopUnlocked, navDots.includes('store')],
              ['collection', '도감', true, navDots.includes('collection')],
            ] as const
          )
            .map(
              ([nav, label, open, dot]) => `
          <button class="${open ? '' : 'is-locked'}" data-nav="${nav}"${open ? '' : ` aria-label="${label}, 잠김"`}>
            <span>${LOBBY_ICONS[nav]}${dot ? '<i class="hm-dot"></i>' : ''}${open ? '' : pxIcon('lock', 10, 'hm-lock')}</span>${label}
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
  private regionLock(id: string): string {
    if (isRegionUnlocked(this.save, id).unlocked) return '';
    if (id !== 'reg_constellation') return '국경 마을의 마지막 관문을 지나면 갈 수 있어요';
    const beaten = ELEMENTAL_BOSS_STAGE_IDS.filter(b => this.save.clearedStages.includes(b)).length;
    return `다섯 수호자를 모두 이기면 갈 수 있어요 (${beaten}/5)`;
  }

  /** The continent. Tapping a region selects it; the hero stands there and its details show below. */
  private renderWorldMap(): string {
    // The star isle floats apart from the continent; the first visit after it opens plays its awakening once
    const isleOpen = !this.regionLock('reg_constellation');
    let wakes = false;
    if (isleOpen) {
      try {
        wakes = !localStorage.getItem(ISLE_SEEN_KEY);
        localStorage.setItem(ISLE_SEEN_KEY, '1');
      } catch {
        /* storage blocked: skip the one-time show */
      }
      if (wakes) this.selectedRegionId = 'reg_constellation';
    }
    const cleared = (reg: WorldRegionDef) => reg.stages.filter(x => this.save.clearedStages.includes(x.id)).length;
    const sel = getWorldRegion(this.selectedRegionId);
    const lock = this.regionLock(sel.id);
    const stars = getTotalWorldStars(this.save);
    const selStars = getRegionEarnedStars(this.save, sel.id);
    const done = cleared(sel);
    const hero = MASTERS[getActiveDeck(this.save).masterId];

    const pins = WORLD_REGIONS.map(reg => {
      const [x, y] = MAP_SPOTS[reg.id];
      const shut = this.regionLock(reg.id) !== '';
      const n = cleared(reg);
      const on = reg.id === sel.id;
      return `
        <button class="wm-pin el-${reg.el} ${on ? 'on' : ''} ${shut ? 'is-shut' : ''} ${n >= reg.stages.length ? 'is-done' : ''}" style="left:${x}%;top:${y}%" data-pick-region="${reg.id}" aria-pressed="${on}" aria-label="${reg.name}, ${shut ? '잠김' : `${reg.stages.length}관문 중 ${n}관문 통과`}">
          ${on && !shut ? `<span class="wm-hero">${renderCharacterSpriteHtml(hero.motif)}</span>` : ''}
          <strong>${reg.name}</strong>
          ${
            shut
              ? `<small>${pxIcon('lock', 13)} 잠김</small>`
              : `<small>${n >= reg.stages.length ? '완료' : `${n}/${reg.stages.length}`}<em>${pxIcon('star', 13)}${getRegionEarnedStars(this.save, reg.id).earned}</em></small>
          <u style="--v:${(n / reg.stages.length) * 100}%"></u>`
          }
          ${hasClaimableRegionStarChest(this.save, reg.id) ? '<i class="hm-dot"></i>' : ''}
        </button>`;
    }).join('');

    const text = this.toastMsg
      ? this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '')
      : wakes
        ? '다섯 수호자를 모두 이겨 하늘섬으로 가는 길이 열렸어요'
        : lock || `${TERRAIN_DEFS[sel.terrain].name}: ${TERRAIN_DEFS[sel.terrain].shortDesc}`;

    return `
      <div class="screen wm-screen el-${sel.el}">
        <div class="hp-top">
          <span></span>
          <span class="gr-gold">${pxIcon('star', 15)} ${stars.earned} / ${stars.max}</span>
        </div>
        <div class="wm-map">
          <img class="wm-land" src="./assets/map/world.png" alt="" draggable="false" />
          <div class="wm-isle ${isleOpen ? 'is-open' : ''} ${wakes ? 'is-waking' : ''}" aria-hidden="true"><i></i><img src="./assets/map/isle.png" alt="" draggable="false" /></div>
          ${pins}
        </div>
        <section class="wm-info" aria-live="polite">
          <p class="hp-role">수호자 ${sel.guardianName}</p>
          <h2>${sel.name}</h2>
          ${lock ? '' : regionStats(done, sel.stages.length, selStars)}
          <p class="wm-text">${text}</p>
          <div class="hm-go">
            <button class="hp-go" data-enter-region="${sel.id}" ${lock ? 'disabled' : ''}>${lock ? '아직 잠겨 있어요' : '들어가기'}</button>
            ${sel.id === 'reg_border' ? '<button class="hm-duel" data-play-vn="prologue">서막 보기</button>' : '<button class="hm-duel" data-nav="deck">덱 바꾸기</button>'}
          </div>
        </section>
      </div>
    `;
  }

  /** One region: stepping stones from the bottom up to the guardian. */
  private renderRegionRoad(): string {
    const reg = getWorldRegion(this.selectedRegionId);
    const stars = getRegionEarnedStars(this.save, reg.id);
    const claimed = new Set(this.save.regionStarClaims ?? []);
    const next = reg.stages.find(x => !this.save.clearedStages.includes(x.id) && isWorldStageUnlocked(this.save, x.id));
    const hero = MASTERS[getActiveDeck(this.save).masterId];
    const last = reg.stages.length - 1;
    const boss = reg.stages[last];

    // Stones sway left and right; the guardian stands in the middle at the top
    const STEP = 136;
    const TOP = 250;
    const height = TOP + last * STEP + 130;
    const spot = (i: number): [number, number] => [i === last ? 50 : 50 + 25 * Math.sin(i * 1.15 + 0.4), TOP + (last - i) * STEP];

    const trail = reg.stages
      .slice(1)
      .map((_, k) => {
        const [x1, y1] = spot(k);
        const [x2, y2] = spot(k + 1);
        const walked = this.save.clearedStages.includes(reg.stages[k].id);
        // The dots stop short of the guardian's name
        return (k + 1 === last ? [0.22, 0.34, 0.46] : [0.3, 0.43, 0.57, 0.7])
          .map(t => `<i class="${walked ? 'open' : ''}" style="left:${(x1 + (x2 - x1) * t).toFixed(1)}%;top:${Math.round(y1 + (y2 - y1) * t)}px"></i>`)
          .join('');
      })
      .join('');

    const stones = reg.stages
      .map((x, i) => {
        const [left, top] = spot(i);
        const done = this.save.clearedStages.includes(x.id);
        const open = isWorldStageUnlocked(this.save, x.id);
        const isNext = next?.id === x.id;
        const got = getStageStarArray(this.save, x.id).filter(Boolean).length;
        const kind = x.nodeKind === 'boss' ? '보스' : x.nodeKind === 'elite' ? '정예' : '';
        const label = done
          ? `<span class="rg-stars">${[0, 1, 2].map(n => `<em class="${n < got ? 'on' : ''}">${pxIcon('star', 12)}</em>`).join('')}</span>`
          : `${isNext ? `<strong>${x.name}</strong>` : ''}${kind ? `<small>${kind}</small>` : ''}`;
        return `
          <button class="rg-stone kind-${x.nodeKind} ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${open ? '' : 'is-shut'}" style="left:${left.toFixed(1)}%;top:${top}px" data-open-briefing="${x.id}" ${open ? '' : 'disabled'} aria-label="${x.stageNo}관문 ${open ? x.name : '아직 모르는 상대'}${kind ? `, ${kind}` : ''}, ${done ? `통과, 별 ${got}개` : open ? '도전할 수 있음' : '잠김'}">
            <img class="rg-pad" src="./assets/map/stone_${landOf(reg)}.png" alt="" draggable="false" />
            ${done ? '<img class="rg-flag" src="./assets/map/flag.png" alt="" draggable="false" />' : open ? `<span class="rg-foe">${renderRivalFullSprite(x)}</span>` : '<img class="rg-unknown" src="./assets/ui/unknown.png" alt="" draggable="false" />'}
            ${isNext ? `<span class="rg-me">${renderCharacterSpriteHtml(hero.motif)}</span>` : ''}
            <span class="rg-label"><b>${x.stageNo}</b>${label}</span>
          </button>`;
      })
      .join('');

    const chests = reg.starChests
      .map(ch => {
        const got = claimed.has(ch.id);
        const can = !got && stars.earned >= ch.reqStars;
        return `
          <button class="${got ? 'is-done' : can ? 'is-ready' : ''}" ${can ? `data-claim-reg-chest="${ch.id}"` : `data-chest-info="${ch.id}"`} aria-label="별 ${ch.reqStars}개 보상, ${got ? '받음' : can ? '받기' : '아직'}">
            ${renderDeckCardHtml(getCard(ch.rewardCardId), 1)}
            <small>${got ? '받음' : can ? '받기' : `${pxIcon('star', 10)} ${ch.reqStars}`}</small>
            ${can ? '<i class="hm-dot"></i>' : ''}
          </button>`;
      })
      .join('');

    const info = reg.starChests.find(ch => ch.id === this.chestInfo);
    const status = this.toastMsg
      ? this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '')
      : info
        ? `별 ${info.reqStars}개: 보석 ${info.rewardGems}개, ${info.rewardGold.toLocaleString()}골드, ${getCard(info.rewardCardId).name} (${GRADE_NAMES[gradeOf(info.rewardCardId)]})${info.titleBadge ? `, 칭호 '${info.titleBadge}'` : ''}`
        : `${TERRAIN_DEFS[reg.terrain].name}: ${TERRAIN_DEFS[reg.terrain].shortDesc}`;

    return `
      <div class="screen deck-screen rg-screen el-${reg.el}">
        <div class="hp-scene" style="--tall:url('/assets/map/${landOf(reg)}.png');--wide:url('/assets/scenes/${reg.sceneKey}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="${reg.name}">
          <div class="hp-top">
            <span></span>
            <span>${isOnboardingFullyUnlocked(this.save) ? '' : '<button class="hp-link" data-act="skipOnboarding">튜토리얼 건너뛰기</button>'}</span>
          </div>
          <div class="dk-title">
            <h2>${reg.name}</h2>
          </div>
          ${regionStats(reg.stages.filter(x => this.save.clearedStages.includes(x.id)).length, reg.stages.length, stars)}
          <div class="rg-chests" role="group" aria-label="별 보상">${chests}</div>
          <p class="dk-status" role="status">${status}</p>
        </section>

        <section class="dk-box rg-box" aria-label="관문">
          <div class="rg-land" style="background-image:url('/assets/map/${landOf(reg)}.png')" aria-hidden="true"></div>
          <div class="rg-path" data-path-key="${reg.id}:${next?.id ?? 'done'}">
            <div class="rg-road" style="height:${height}px">${trail}${stones}</div>
          </div>
        </section>

        <div class="dk-foot hm-go">
          <button class="hp-go" data-open-briefing="${(next ?? boss).id}">${next ? `${next.stageNo}관문 도전` : '보스와 다시 싸우기'}</button>
          <button class="hm-duel" data-act="backToWorldMap">지도</button>
        </div>
      </div>
    `;
  }

  /** Before a battle: the rival full screen, what the ground does, stars and loot. */
  private renderStageBriefingModal(): string {
    const st = this.briefingStageId ? getStageFor(this.save, this.briefingStageId) : undefined;
    if (!st || !isWorldStageUnlocked(this.save, st.id)) return '';
    const done = this.save.clearedStages.includes(st.id);
    const got = getStageStarArray(this.save, st.id);
    const ground = TERRAIN_DEFS[st.terrain];
    const deck = getActiveDeck(this.save);
    const deckOk = validateDeck(deck.cards, this.save.collection).ok;
    const reg = getWorldRegion(st.regionId);
    const foeGrades = st.deck.map(gradeOf);
    const foeTop = Math.max(...foeGrades) as Grade;
    const foeHigh = foeGrades.filter(g => g >= 4).length;
    const foeCards = `${GRADE_NAMES[Math.min(...foeGrades) as Grade]}${foeTop > 1 ? `~${GRADE_NAMES[foeTop]}` : ''}${foeHigh ? `, 영웅 이상 ${foeHigh}장` : ''}`;
    const odds = getStageBandOdds(st)
      .map((pct, i) => (pct > 0 ? `${GRADE_NAMES[GRADES[i]]} ${pct}%` : ''))
      .filter(Boolean)
      .join(', ');
    const giant = (SPRITE_HEIGHT[st.guardian ? 'stag' : (st.sprite ?? '')] ?? 54) > 70;
    const kind = st.nodeKind === 'boss' ? ', 보스' : st.nodeKind === 'elite' ? ', 정예' : '';
    const goals = ['이기기', star2RuleOf(st).label, st.star3Rule.label];
    const gift =
      !done && st.bossRewardCardId
        ? `<p><b>처음 이기면</b> ${getCard(st.bossRewardCardId).name} (${GRADE_NAMES[gradeOf(st.bossRewardCardId)]})${st.bossRewardEquipId ? `, ${getEquipDef(st.bossRewardEquipId).name}` : ''}${st.bossRewardGems ? `, 보석 ${st.bossRewardGems}개` : ''}</p>`
        : '';
    const starGear = STAR_GEAR[st.id];
    const starGift = starGear && !ownsEquip(this.save, starGear) ? `<p><b>별 3개로 이기면</b> ${getEquipDef(starGear).name}</p>` : '';

    return `
      <div class="modal-backdrop hero-pick card-room brief-room el-${st.el} ${giant ? 'is-giant' : ''}" role="dialog" aria-modal="true" aria-label="${st.stageNo}관문 ${st.name}">
        <div class="hp-scene" style="--tall:url('/assets/map/${landOf(reg)}.png');--wide:url('/assets/scenes/${reg.sceneKey}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <span></span>
          <span>
            ${st.preVnId ? `<button class="hp-link" data-play-vn="${st.preVnId}">이야기 보기</button>` : ''}
            ${st.postVnId && done ? `<button class="hp-link" data-play-vn="${st.postVnId}">뒷이야기</button>` : ''}
          </span>
        </div>
        <div class="hp-figure">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          ${renderRivalFullSprite(st)}
          <dl class="gr-stats">
            <div><dt>체력</dt><dd>${st.hp}</dd></div>
            ${st.manaBonus > 0 ? `<div><dt>추가 소울</dt><dd>${st.manaBonus}</dd></div>` : ''}
          </dl>
        </div>
        <div class="hp-copy">
          <p class="hp-role">${reg.name} ${st.stageNo}관문${kind}</p>
          <h2 class="cr-name">${st.name}</h2>
          <p class="cr-desc">${st.quote}</p>
          <div class="cr-notes">
            ${this.courage(st.id) ? `<p class="br-twist">다시 도전하는 용기로 체력 +${this.courage(st.id)}</p>` : ''}
            ${st.twist ? `<p class="br-twist">${st.twist.text}</p>` : ''}
            ${st.rivalBlow ? `<p class="br-twist">세 차례마다 ${josa(BOSS_MOVE_TEXT[st.rivalBlow.kind].name, '을', '를')} 예고하고 써요 (${st.rivalBlow.dmg} 피해). 빨간 칸을 피하세요</p>` : ''}
            <ul class="br-goals">${goals.map((text, i) => `<li class="${got[i] ? 'on' : ''}">${pxIcon('star', 13)} ${text}</li>`).join('')}</ul>
            ${gift}${starGift}
            <p><b>보상</b> ${done ? Math.max(25, Math.round(st.rewardGold * 0.6)) : st.rewardGold + st.firstClearGold}골드, 카드 1장</p>
            <p><b>상대 카드</b> ${foeCards}</p>
            <p><b>${ground.name}</b> ${ground.fullDesc}</p>
            <p><b>카드 등급</b> ${done ? '' : '처음 이기면 한 등급 높게. '}${STAGE_REWARD_PITY_LIMIT}번 안에 희귀 이상이 꼭 나와요</p>
            <details class="br-odds"><summary>확률 보기</summary><p>${odds} (희귀 없이 ${this.save.stageRewardPity ?? 0}번 받았어요)</p></details>
            ${st.nodeKind === 'boss' ? '<p><b>보스</b> 체력이 절반 아래로 떨어지면 화가 나서 지역마다 다른 힘을 쓰고 호위를 불러요</p>' : ''}
          </div>
        </div>
        <div class="hp-dock">
          <div class="hm-go">
            <button class="hp-go" data-launch-world-stage="${st.id}" ${deckOk ? '' : 'disabled'}>${deckOk ? '싸우기' : '덱을 먼저 채워 주세요'}</button>
            ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? `<button class="hm-duel" data-nav="deck">덱 바꾸기<small>${deck.name}</small></button>` : ''}
            <button class="hm-duel" data-close-briefing="1">닫기</button>
          </div>
        </div>
      </div>
    `;
  }

  /** One line on a sealed hero: what they play like and where the seal breaks */
  private lockedHeroLine(id: MasterDef['id']): string {
    const name = MASTERS[id].name.split(' ').pop() ?? '';
    const seal = HERO_SEALS[id];
    return seal
      ? `${name}: ${HERO_PREVIEW[id]}. ${seal.land}의 수호자를 정화하면 봉인이 풀려요 (${sealProgress(this.save, id)}/15관문)`
      : `${name}: ${HERO_PREVIEW[id]}`;
  }

  private lockedHeroFace(id: MasterDef['id'], extraCls = ''): string {
    const hm = MASTERS[id];
    const name = hm.name.split(' ').pop() ?? hm.name;
    return `<button class="hp-face is-locked el-${hm.el} ${extraCls}" data-locked-hero="${id}" aria-disabled="true" aria-label="${name}, ${HERO_SOON}">${renderFaceHtml(hm.motif, hm.el, undefined, true)}<i class="hp-lock">${pxIcon('lock', 14)}</i><span>${name}<small>${HERO_SEALS[id] && sealProgress(this.save, id) ? `${sealProgress(this.save, id)}/15` : HERO_SOON}</small></span></button>`;
  }

  /** First launch: full-screen hero select. The figure is the screen; controls sit on top of it. */
  private renderWelcomeOnboardingModal(): string {
    if (!this.shouldShowWelcomeOnboarding()) return '';
    const heroes: { id: MasterDef['id']; line: string; deck: string }[] = [
      { id: 'kain', line: '빠르게 몰아치는 화염 공격수', deck: '적염 용기사단' },
      { id: 'sera', line: '보호막과 회복으로 버티는 수호자', deck: '성광 정령수호' },
      { id: 'nox', line: '쓰러진 아군까지 힘으로 바꾸는 소환사', deck: '심연 언데드' },
    ];
    const sel = heroes.find(h => h.id === this.pendingStarterMaster) ?? heroes[0];
    const m = MASTERS[sel.id];
    const shortOf = (name: string) => name.split(' ').pop() ?? name;
    const name = shortOf(m.name);
    const role = m.name.slice(0, m.name.length - name.length).trim();

    return `
      <div class="modal-backdrop hero-pick el-${m.el}" role="dialog" aria-modal="true" aria-label="주인공 선택">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${m.el}_tall.png');--wide:url('/assets/scenes/${m.el}_wide.png')" aria-hidden="true"></div>

        <div class="hp-top">
          <span></span>
        </div>

        <div class="hp-figure" aria-hidden="true">
          <i class="hp-light"></i>
          <i class="hp-shadow"></i>
          ${renderCharacterSpriteHtml(m.motif, false, true)}
          <span class="hp-motes"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>

        <div class="hp-copy">
          <p class="hp-role">${role}</p>
          <h2 class="hp-name">${name}</h2>
          <p class="hp-line">${sel.line}</p>
          <p class="hp-skill"><b>${pxElementIcon(m.el, 15)} ${m.skillName}</b> ${m.skillShort ?? m.skillDesc}</p>
          <details class="hp-more">
            <summary>능력치와 덱</summary>
            ${m.skillShort ? `<p class="hp-skill-full">${m.skillDesc.replace(/\)(?=[가-힣])/g, ')&#8288;')}</p>` : ''}
            <dl>
              <div><dt>체력</dt><dd>${m.hp}</dd></div>
              <div><dt>공격력</dt><dd>${m.atk}</dd></div>
              <div><dt>시작 덱</dt><dd>${sel.deck}</dd></div>
            </dl>
          </details>
        </div>

        <div class="hp-dock">
          <div class="hp-faces" role="tablist" aria-label="주인공 고르기">
            ${heroes
              .map(h => {
                const hm = MASTERS[h.id];
                const on = h.id === sel.id;
                if (!isHeroOpen(this.save, h.id)) return this.lockedHeroFace(h.id);
                return `<button class="hp-face el-${hm.el} ${on ? 'on' : ''}" data-pick-starter="${h.id}" role="tab" aria-selected="${on}">${renderFaceHtml(hm.motif, hm.el, undefined, true)}<span>${shortOf(hm.name)}</span></button>`;
              })
              .join('')}
          </div>
          <button class="hp-go" data-act="confirmStarterMaster">${josa(name, '과', '와')} 시작하기</button>
          <div class="hp-links"><button class="hp-link" data-play-vn="prologue">서막 보기</button><button class="hp-link" data-act="skipWithStarterMaster">튜토리얼 건너뛰기</button></div>
          <p class="hp-note">${this.lockedTap ? this.lockedHeroLine(this.lockedTap) : openHeroes(this.save).length < 3 ? '세라와 녹스는 봉인되어 있어요. 길을 가다 보면 풀려요' : '주인공은 나중에 언제든 바꿀 수 있어요'}</p>
        </div>
      </div>
    `;
  }

  /** Free duel: pick a rival and how hard they fight, in the same room layout as the gate briefing. */
  private renderSkirmish(): string {
    const foe = STAGES[this.skirmishStageIdx];
    const deck = getActiveDeck(this.save);
    const deckOk = validateDeck(deck.cards, this.save.collection).ok;
    const levels = { easy: ['쉬움', 24, 65], normal: ['보통', 28, 95], hard: ['어려움', 32, 140] } as const;
    const [, hp, gold] = levels[this.skirmishDiff];
    const giant = (SPRITE_HEIGHT[foe.guardian ? 'stag' : (foe.sprite ?? '')] ?? 54) > 70;
    const scene = foe.guardian ? 'b_stag' : foe.el;
    return `
      <div class="modal-backdrop hero-pick card-room brief-room duel-room el-${foe.el} ${giant ? 'is-giant' : ''}">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${scene}_tall.png');--wide:url('/assets/scenes/${scene}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <span></span>
          <span class="sm-purse"><span class="gr-gold">${pxIcon('gold', 15)} ${this.save.gold.toLocaleString()}</span></span>
        </div>
        <div class="hp-figure">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          ${renderRivalFullSprite(foe)}
          <dl class="gr-stats">
            <div><dt>체력</dt><dd>${hp}</dd></div>
            ${this.skirmishDiff === 'hard' ? '<div><dt>추가 소울</dt><dd>1</dd></div>' : ''}
          </dl>
        </div>
        <div class="hp-copy">
          <p class="hp-role">${foe.archetype}</p>
          <h2 class="cr-name">${foe.name}</h2>
          <p class="cr-desc">${foe.quote}</p>
          ${this.duelCardReady() ? '<p class="sm-sure">오늘 처음 이기면 카드도 한 장 받아요</p>' : ''}
        </div>
        <div class="hp-dock">
          <div class="du-foes" role="group" aria-label="상대 고르기">${STAGES.map(
            (st, i) =>
              `<button class="hp-face el-${st.el} ${st === foe ? 'on' : ''}" data-pick-rival="${i}" aria-pressed="${st === foe}" aria-label="${st.name}">${renderFaceHtml(MASTERS[st.masterId].motif, st.el, st.guardian ?? st.sprite)}</button>`
          ).join('')}</div>
          <div class="du-levels" role="group" aria-label="난이도">${(Object.keys(levels) as (keyof typeof levels)[])
            .map(id => `<button class="${this.skirmishDiff === id ? 'on' : ''}" data-pick-diff="${id}" aria-pressed="${this.skirmishDiff === id}">${levels[id][0]}</button>`)
            .join('')}</div>
          <div class="hm-go">
            <button class="hp-go" data-act="startSkirmish" ${deckOk ? '' : 'disabled'}>${deckOk ? `싸우기 <span class="du-win">이기면 ${pxIcon('gold', 15)} ${gold}</span>` : '덱을 먼저 채워 주세요'}</button>
            <button class="hm-duel ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? '' : 'is-locked'}" data-nav="deck">덱 바꾸기<small>${deck.name}</small></button>
            <button class="hm-duel" data-nav="home">닫기</button>
          </div>
        </div>
      </div>
    `;
  }

  /** v3.0 Variable Deck Builder (20~30 Cards, Same<=3, Same-Card g5<=1, UR<=1 + Master Equip Studio Trigger) */
  private renderDeck(): string {
    const deck = getActiveDeck(this.save);
    const activeMaster = MASTERS[deck.masterId];
    const masterEq = resolveMasterEquipBonus(this.save, deck.masterId);
    const effSkillCost = Math.max(1, activeMaster.skillCost - masterEq.skillCostDiscount);
    const check = validateDeck(deck.cards, this.save.collection);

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
    const peak = Math.max(1, ...curve);
    const short = DECK_SIZE - deck.cards.length;

    const swapIn = this.pendingSwapCardId;
    const canSwapOut = (outId: string) => swapIn !== null && canReplaceDeckCardWith(deck.cards, outId, swapIn);

    const deckEntries = Object.entries(inDeck)
      .map(([id, count]) => ({ id, count, card: getCard(id), grade: gradeOf(id) }))
      .sort((x, y) => x.card.cost - y.card.cost || (x.card.tier ?? 1) - (y.card.tier ?? 1) || x.card.name.localeCompare(y.card.name, 'ko'));

    const shown = COLLECTIBLE_CARDS.flatMap(c => [...GRADES].reverse().map(g => getCard(withGrade(c.id, g)))).filter(
      c =>
        (this.save.collection[c.id] ?? 0) > 0 &&
        (this.elFilter === 'all' || c.el === this.elFilter) &&
        (this.typeFilter === 'all' || c.type === this.typeFilter) &&
        (this.tribeFilter === 'all' || c.tribe === this.tribeFilter)
    );
    const canUpgrade = upgradeDeckToBestGrades(deck.cards, this.save.collection).upgradedCount > 0;

    const cell = (c: CardDef): string => {
      const used = inDeck[c.id] ?? 0;
      const room = deckRoomFor(deck.cards, this.save.collection, c.id);
      return `
        <button class="dk-cell ${used ? 'in-deck' : ''} ${room ? '' : 'is-full'} ${swapIn === c.id ? 'is-waiting' : ''}" data-deck-add="${c.id}" data-hold-card="${c.id}" aria-label="${c.name}, ${used ? `덱에 ${used}장, ` : ''}${room ? `${room}장 더 넣을 수 있음` : '더 넣을 수 없음'}">
          ${renderCardMiniHtml(c.id)}
          <small>${used ? '덱에 ' : ''}<b>${used}</b> / ${used + room}</small>
        </button>`;
    };

    const status = swapIn
      ? `<b>${josa(getCard(swapIn).name, '을', '를')}</b> 넣으려면 덱에서 뺄 카드를 누르세요 <button data-act="cancelQuickSwap">취소</button>`
      : this.toastMsg
        ? `${this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '')}${this.deckBefore ? ' <button data-act="undoDeck">되돌리기</button>' : ''}`
        : check.ok
          ? (check.hint ?? '누르면 넣고 빼요. 길게 누르면 자세히')
          : short > 0
            ? `${short}장 더 넣어 주세요`
            : check.reason;

    return `
      <div class="screen deck-screen el-${activeMaster.el} ${swapIn ? 'is-swapping' : ''}">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${activeMaster.el}_tall.png');--wide:url('/assets/scenes/${activeMaster.el}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="내 덱">
          <div class="hp-top">
            <span></span>
            ${canUpgrade ? '<button class="hp-link" data-act="upgradeDeckGrades">좋은 등급으로 바꾸기</button>' : ''}
          </div>

          <button class="dk-hero" data-act="toggleDeckInfo" aria-expanded="${this.deckInfoOpen}" aria-label="${activeMaster.name}, 주인공 바꾸기와 덱 구성">
            <i class="hp-light"></i>
            ${renderCharacterSpriteHtml(activeMaster.motif)}
          </button>

          <div class="dk-title">
            <div class="dk-decks" role="tablist" aria-label="덱 고르기">
              ${this.save.decks
                .map((d, i) => {
                  const on = i === this.save.activeDeckIdx;
                  return `<button role="tab" aria-selected="${on}" aria-label="${d.name}" class="${on ? 'on' : ''}" data-deck-slot="${i}">덱 ${i + 1}</button>`;
                })
                .join('')}
            </div>
            <h2>${deck.name}</h2>
            <p class="dk-count ${check.ok ? '' : 'is-bad'}"><b>${deck.cards.length}</b> / ${DECK_SIZE}장</p>
          </div>

          <p class="dk-status ${check.ok && !swapIn ? '' : 'is-bad'}" role="status">${status}</p>

          ${
            this.deckInfoOpen
              ? `<div class="dk-info">
                  <div class="dk-faces" role="group" aria-label="주인공 바꾸기">
                    ${(Object.keys(MASTERS) as MasterDef['id'][])
                      .map(
                        id =>
                          !isHeroOpen(this.save, id) ? this.lockedHeroFace(id) :
                          `<button class="hp-face el-${MASTERS[id].el} ${id === deck.masterId ? 'on' : ''}" data-pick-master="${id}" aria-pressed="${id === deck.masterId}">${renderFaceHtml(MASTERS[id].motif, MASTERS[id].el)}<span>${MASTERS[id].name.split(' ').pop()}</span></button>`
                      )
                      .join('')}
                    <div class="dk-curve" role="img" aria-label="비용별 장수: ${curve.map((n, k) => `${k + 1}${k === 5 ? ' 이상' : ''} ${n}장`).join(', ')}">
                      ${curve.map((n, k) => `<span><i style="height:${Math.round((n / peak) * 34)}px"></i>${k + 1}${k === 5 ? '+' : ''}</span>`).join('')}
                    </div>
                  </div>
                  <p>체력 <b>${activeMaster.hp + masterEq.bonusHp}</b>, 공격력 <b>${activeMaster.atk + masterEq.bonusAtk}</b>, ${activeMaster.skillName} (소울 ${effSkillCost})${
                    heroLevel(this.save, deck.masterId) >= HERO_PERKS[0].level
                      ? ` <button class="hp-link" data-act="openPerks">Lv.${heroLevel(this.save, deck.masterId)} 특전</button>`
                      : ` <span>Lv.${HERO_PERKS[0].level}에 첫 특전</span>`
                  }</p>
                  <p>${(Object.keys(TYPE_NAMES) as (keyof typeof TYPE_NAMES)[]).filter(t => typeCounts[t]).map(t => `${TYPE_NAMES[t]} ${typeCounts[t]}`).join(', ') || '빈 덱'}${typeCounts.creature ? ` (${levels.map((n, k) => `${k ? `제물 ${k}` : '보통'} ${n}`).join(', ')})` : ''}</p>
                  ${Object.keys(tribeCounts).length ? `<p>${Object.entries(tribeCounts).sort((x, y) => y[1] - x[1]).map(([t, n]) => `${TRIBES[t as Tribe].name} ${n}`).join(', ')}</p>` : ''}
                </div>`
              : ''
          }

          <div class="dk-tray ${deckEntries.length > 16 ? 'is-dense' : ''}">
            ${deckEntries
              .map(
                e => `
              <button class="g${e.grade} ${swapIn ? (canSwapOut(e.id) ? 'swap-cand' : 'no-swap') : ''} ${this.deckLastAdded === e.id ? 'is-new' : ''}" data-deck-tray-tap="${e.id}" data-hold-card="${e.id}" title="${e.card.name}" aria-label="${e.card.name} ${e.count}장, 누르면 한 장 빼기">
                ${renderDeckCardHtml(e.card, e.count)}
              </button>`
              )
              .join('')}
          </div>
        </section>

        <section class="dk-box" aria-label="보관함">
          ${this.renderCardFilter(this.deckFilterOpen, 'toggleDeckFilter')}
          <div class="dk-grid">
            ${shown.slice(0, this.gridCap).map(cell).join('') || '<p class="dk-none">조건에 맞는 카드가 없어요</p>'}
          </div>
        </section>

        <div class="dk-foot hm-go">
          <button class="hp-go" data-nav="stages" ${check.ok ? '' : 'disabled'}>이 덱으로 출전</button>
          <button class="hm-duel" data-act="autoDeck">자동 완성</button>
        </div>
      </div>
    `;
  }

  /** v3.0 Module 6: Gem Summon Sanctum & Gold Booster / Capacitor Platform Slots */
  /** Summon: picture tiles choose the stall, side cards on the stage step through its choices. */
  private renderShop(): string {
    const pr = this.packReveal;
    const gold = this.save.gold - (pr && pr.stage !== 'summary' ? pr.refundGold : 0);
    const gems = this.save.gems ?? 0;
    const freeTen = Boolean(this.save.freeTenPullAvailable);
    const tab = this.shopTab === 'gem' ? this.gemBannerKind : this.shopTab;
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '');

    const tiles = (
      [
        ['standard', '일반', 'star', freeTen],
        ['element', '속성', 'elem', false],
        ['gold', '카드팩', 'deck', false],
      ] as const
    )
      .map(
        ([id, label, art, dot]) =>
          `<button class="${tab === id ? 'on' : ''}" data-shop-pick="${id}" aria-pressed="${tab === id}"><span><img src="./assets/ui/menu_${art}.png" alt="" draggable="false" /></span>${label}${dot ? '<i class="hm-dot"></i>' : ''}</button>`
      )
      .join('');
    const menu = `<div class="sm-tiles" role="group" aria-label="소환 종류">${tiles}</div>`;

    /** Three in a row: the chosen one in front, its neighbours step back or forth */
    const stage = (ids: string[], at: number, attr: string, art: (id: string) => string, front: string, names: (id: string) => string) => {
      const side = (d: number) => {
        const id = ids[(at + d + ids.length) % ids.length];
        return `<button class="${d < 0 ? 'is-prev' : 'is-next'}" ${attr}="${id}" aria-label="${names(id)}">${art(id)}</button>`;
      };
      return `<div class="sm-fan" data-fan="1">${side(-1)}${side(1)}${front}</div>`;
    };
    const pips = (ids: string[], on: string, attr: string, icon: (id: string) => string, names: (id: string) => string) =>
      `<div class="sm-pips" role="group">${ids.map(id => `<button class="${id === on ? 'on' : ''}" ${attr}="${id}" aria-pressed="${id === on}" aria-label="${names(id)}">${icon(id)}</button>`).join('')}</div>`;

    let el: ElementType = 'neutral';
    let scene = 'summon';
    let body = '';

    if (tab === 'gold') {
      const pk = SHOP_PACKS.find(p => p.id === this.packPick) ?? SHOP_PACKS[0];
      const asking = this.confirmPack === pk.id;
      const poor = this.save.gold < pk.price;
      const ids = SHOP_PACKS.map(p => p.id);
      const of = (id: string) => SHOP_PACKS.find(p => p.id === id)!;
      const skin = (id: string) => of(id).element ?? (of(id).guaranteedRarity === 'SR' ? 'royal' : 'basic');
      el = pk.element ?? 'neutral';
      scene = pk.element ?? 'summon';
      body = `
        <div class="hp-figure">
          <i class="hp-light"></i>
          ${stage(ids, ids.indexOf(pk.id), 'data-pack-pick', id => renderPackHtml(skin(id)), `<div class="is-front">${renderPackHtml(skin(pk.id))}</div>`, id => of(id).name)}
        </div>
        <div class="hp-copy">
          <h2 class="cr-name">${pk.name}</h2>
          <p class="cr-desc">${pk.element ? `${josa(ELEMENTS[pk.element].name, '과', '와')} 무속성 카드` : '모든 속성 카드'} ${pk.count}장</p>
          <p class="sm-sure">${note || (pk.guaranteedRarity === 'SR' ? '희귀 등급 이상 카드 1장은 꼭 나와요' : '고급 등급 이상 카드 1장은 꼭 나와요')}</p>
        </div>
        <div class="hp-dock">
          ${pips(ids, pk.id, 'data-pack-pick', id => (of(id).element ? pxElementIcon(of(id).element!, 18) : pxIcon(skin(id) === 'royal' ? 'crown' : 'star', 18)), id => of(id).name)}
          <button class="hp-link sm-odds" data-act="openOddsModal">확률 보기</button>
          ${menu}
          <div class="hm-go">
            <button class="hp-go" data-buy-pack="${pk.id}" ${poor ? 'disabled' : ''}>${poor ? '골드가 모자라요' : asking ? '한 번 더 누르면 사요' : '카드팩 사기'} <span>${pxIcon('gold', 15)} ${pk.price}</span></button>
          </div>
        </div>`;
    } else {
      const boss = getCard(this.gemPickupUrId);
      const coverId = tab === 'pickup' ? boss.id : tab === 'element' ? ELEMENT_COVER[this.gemBannerEl] : 'l_valkyrie';
      const cover = getCard(coverId);
      el = cover.el;
      scene = tab === 'standard' ? 'summon' : cover.el;
      const left = UR_PITY_LIMIT - (this.save.pityUrCount ?? 0);
      const elName = ELEMENTS[this.gemBannerEl].name;
      const title = tab === 'standard' ? '일반 소환' : tab === 'element' ? `${elName} 소환` : `${boss.name} 소환`;
      const desc =
        tab === 'standard' ? '모든 카드가 나와요' : tab === 'element' ? `${josa(elName, '과', '와')} 무속성 카드만 나와요` : `보스 카드가 나오면 절반은 ${boss.name}`;
      const card = (id: string, g: Grade) => renderCardFace(getCard(withGrade(id, g)));
      const front = `<button class="is-front" data-inspect-card="${withGrade(coverId, 5)}" aria-label="${cover.name} 자세히">${card(coverId, 5)}</button>`;
      const els = Object.keys(ELEMENT_COVER) as Exclude<ElementType, 'neutral'>[];
      const bosses = els.map(e => PICKUP_UR_BOSSES.find(p => getCard(p.cardId).el === e)!.cardId);
      const elOf = (id: string) => getCard(id).el;
      const fan =
        tab === 'element'
          ? stage(els, els.indexOf(this.gemBannerEl), 'data-gem-el', e => card(ELEMENT_COVER[e as 'fire'], 4), front, e => ELEMENTS[e as ElementType].name)
          : tab === 'pickup'
            ? stage(bosses, bosses.indexOf(boss.id), 'data-gem-pickup', id => card(id, 4), front, id => getCard(id).name)
            : `<div class="sm-fan"><span class="is-prev">${card('f_dragon', 4)}</span><span class="is-next">${card('d_demon', 4)}</span>${front}</div>`;
      const dots =
        tab === 'element'
          ? pips(els, this.gemBannerEl, 'data-gem-el', e => pxElementIcon(e as ElementType, 18), e => ELEMENTS[e as ElementType].name)
          : tab === 'pickup'
            ? pips(bosses, boss.id, 'data-gem-pickup', id => pxElementIcon(elOf(id), 18), id => getCard(id).name)
            : '';
      body = `
        <div class="hp-figure">
          <i class="hp-light"></i>
          ${fan}
        </div>
        <div class="hp-copy">
          <h2 class="cr-name">${title}</h2>
          <p class="cr-desc">${note || desc}</p>
          <div class="sm-pity">
            <p>보스 카드 확정까지 <b>${left}번</b></p>
            <button class="hp-link" data-act="openOddsModal">확률 보기</button>
            <i style="--v:${((UR_PITY_LIMIT - left) / UR_PITY_LIMIT) * 100}%"></i>
          </div>
        </div>
        <div class="hp-dock">
          ${dots}
          ${menu}
          <div class="hm-go">
            <button class="hp-go is-tall" data-act="gemSummon10" ${!freeTen && gems < GEM_COST_TEN ? 'disabled' : ''}>${freeTen ? '첫 10회 무료 소환' : `10회 소환 <span>${pxIcon('gem', 15)} ${GEM_COST_TEN}</span>`}<small>마지막 카드는 희귀 등급 이상</small></button>
            <button class="hm-duel" data-act="gemSummon1" ${gems < GEM_COST_SINGLE ? 'disabled' : ''}>1회 소환<small>${pxIcon('gem', 11)} ${GEM_COST_SINGLE}</small></button>
          </div>
        </div>`;
    }

    return `
      <div class="screen sm-screen el-${el} is-${tab}">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${scene}_tall.png');--wide:url('/assets/scenes/${scene}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <span></span>
          <span class="sm-purse"><span class="gr-gold">${pxIcon('gem', 15)} ${gems.toLocaleString()}</span><span class="gr-gold">${pxIcon('gold', 15)} ${gold.toLocaleString()}</span></span>
        </div>
        ${body}
      </div>
      ${this.renderPackOpeningModal()}
    `;
  }

  /** Store: same room layout as craft. Buy or sell on the left, the goods as cards in the box. */
  private renderStore(): string {
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '');
    const said = note;
    const cost = (n: number) => `<span>${pxIcon('gold', 15)} ${n}</span>`;
    let altar = '';
    let status = '';
    let cells = '';
    let empty = '';
    let foot = '';

    if (this.storeTab === 'buy') {
      const PRODUCT_ART: Record<string, string> = { cr_starter: 'pack_royal', cr_gems_300: 'shop_gem1', cr_gems_1000: 'shop_gem2', cr_gems_3200: 'shop_gem3', cr_premium: 'shop_pass' };
      const wares = [
        ...productsOnSale(this.save).map(p => ({
          id: p.sku,
          art: PRODUCT_ART[p.sku],
          tag: p.kind === 'starter' ? '1회 한정' : p.kind === 'pass' ? '영구' : won(p.price),
          name: p.name,
          desc:
            p.kind === 'starter'
              ? `보석 ${p.gems}개, 골드 ${p.gold?.toLocaleString()}, 희귀 이상 카드 1장. 한 번만 살 수 있어요`
              : p.kind === 'pass'
                ? '무료 보상을 광고 없이 받고, 전투가 늘 2배속으로 시작해요. 한 번 사면 계속 써요'
                : `보석 ${p.gems?.toLocaleString()}개를 바로 드려요`,
          dot: false,
        })),
        ...GOLD_TRADES.map((t, i) => ({
          id: `gold${i}`,
          art: 'shop_gold',
          tag: `${t.gold.toLocaleString()}골드`,
          name: `골드 ${t.gold.toLocaleString()}`,
          desc: `보석 ${t.gems}개를 골드 ${t.gold.toLocaleString()}으로 바꿔요`,
          dot: false,
        })),
      ];
      const ware = wares.find(w => w.id === this.warePick) ?? wares[0];
      const product = productsOnSale(this.save).find(p => p.sku === ware.id);
      const trade = ware.id.startsWith('gold') ? GOLD_TRADES[Number(ware.id.slice(4))] : undefined;
      const art = (w: (typeof wares)[number]) => `<span class="wr"><img src="./assets/ui/${w.art}.png" alt="" draggable="false" /></span>`;
      altar = `${art(ware)}<p class="cf-note"><b>${ware.name}</b>${ware.desc}</p>`;
      status = note || (product ? '결제는 스토어 화면에서 한 번 더 확인해요' : '바꾼 골드는 카드팩과 강화에 써요');
      cells = wares
        .map(
          w =>
            `<button class="dk-cell is-have ${w.id === ware.id ? 'is-picked' : ''}" data-ware="${w.id}" aria-pressed="${w.id === ware.id}" aria-label="${w.name}">${art(w)}<small>${w.dot ? `<b class="wr-free">${w.tag}</b>` : w.tag}</small>${w.dot ? '<i class="hm-dot"></i>' : ''}</button>`
        )
        .join('');
      const asking = this.buyAsk === ware.id;
      foot = product
        ? `<button class="hp-go" data-buy-product="${product.sku}">${asking ? '한 번 더 누르면 사요' : '사기'} <span>${won(product.price)}</span></button>`
        : trade
          ? `<button class="hp-go" data-trade-gold="${ware.id.slice(4)}" ${(this.save.gems ?? 0) < trade.gems ? 'disabled' : ''}>${(this.save.gems ?? 0) < trade.gems ? '보석이 모자라요' : asking ? '한 번 더 누르면 바꿔요' : '바꾸기'} <span>${pxIcon('gem', 15)} ${trade.gems}</span></button>`
          : '';
    } else {
      const fits = (c: CardDef) =>
        (this.elFilter === 'all' || c.el === this.elFilter) &&
        (this.typeFilter === 'all' || c.type === this.typeFilter) &&
        (this.tribeFilter === 'all' || c.tribe === this.tribeFilter);
      const all = COLLECTIBLE_CARDS.flatMap(b => GRADES.map(g => getCard(withGrade(b.id, g)))).filter(c => (this.save.collection[c.id] ?? 0) > 0);
      const list = all
        .filter(c => fits(c) && (getSpareCount(this.save, c.id) > 0 || isCardLocked(this.save, c.id)))
        .sort((a, b) => getSpareCount(this.save, b.id) - getSpareCount(this.save, a.id) || gradeOf(a.id) - gradeOf(b.id));
      // The last copy is gone: wait for a new choice instead of sliding to another card
      const pick = list.find(c => c.id === this.sellPick) ?? (this.sellPick ? undefined : list[0]);
      const bulk = previewBulkSellDuplicates(this.save);
      if (pick) {
        const locked = isCardLocked(this.save, pick.id);
        const spare = getSpareCount(this.save, pick.id);
        altar = `<button data-inspect-card="${pick.id}" aria-label="${pick.name} 자세히">${renderCardFace(pick)}</button>
          <p class="cf-note"><b>${pick.name}</b><span class="g${gradeOf(pick.id)}">${GRADE_NAMES[gradeOf(pick.id)]}</span>${locked ? '잠근 카드예요' : `팔 수 있는 카드 ${spare}장`}<br />한 장에 ${getCardSellPrice(pick.id)}골드</p>`;
        foot = locked
          ? `<button class="hp-go" data-toggle-lock="${pick.id}">잠금 풀기</button>`
          : `<button class="hp-go" data-sell-card="${pick.id}" ${spare > 0 ? '' : 'disabled'}>${this.sellAsk === pick.id ? '정말 팔까요?' : '1장 팔기'} ${cost(getCardSellPrice(pick.id))}</button>`;
      } else foot = `<button class="hp-go" disabled>${list.length ? '팔 카드를 고르세요' : '팔 카드가 없어요'}</button>`;
      foot += `<button class="hm-duel" data-act="execBulkSell" ${bulk.totalCards > 0 ? '' : 'disabled'}>${this.bulkAsk ? '정말 팔까요?' : '한 번에 팔기'}<small>${bulk.totalCards ? `${bulk.totalCards}장 ${bulk.totalGold.toLocaleString()}골드` : '넘치는 카드 없음'}</small></button>`;
      status = said || '덱에 넣은 카드는 팔리지 않아요. 한 번에 팔기는 같은 카드가 4장 이상일 때 남는 것만 팔아요. 보스 카드는 팔지 않아요';
      cells = list
        .slice(0, this.gridCap)
        .map(c => {
          const locked = isCardLocked(this.save, c.id);
          return `<button class="dk-cell is-have ${c.id === pick?.id ? 'is-picked' : ''} ${locked ? 'is-out' : ''}" data-sell-pick="${c.id}" data-hold-card="${c.id}" aria-pressed="${c.id === pick?.id}" aria-label="${c.name}">${renderCardFace(c)}<small>${locked ? '잠금' : `<b>${getSpareCount(this.save, c.id)}</b>장`}</small></button>`;
        })
        .join('');
      empty = '팔 수 있는 카드가 없어요';
    }

    const tab = (id: 'buy' | 'sell', label: string) =>
      `<button role="tab" aria-selected="${this.storeTab === id}" class="${this.storeTab === id ? 'on' : ''}" data-store-tab="${id}">${label}</button>`;
    return `
      <div class="screen deck-screen cf-screen st-screen is-${this.storeTab} el-neutral">
        <div class="hp-scene" style="--tall:url('/assets/scenes/store_tall.png');--wide:url('/assets/scenes/store_wide.png')" aria-hidden="true"></div>
        <section class="dk-mine" aria-label="상점">
          <div class="hp-top">
            <span></span>
            <span class="sm-purse"><span class="gr-gold">${pxIcon('gem', 15)} ${(this.save.gems ?? 0).toLocaleString()}</span><span class="gr-gold">${pxIcon('gold', 15)} ${this.save.gold.toLocaleString()}</span></span>
          </div>
          <div class="dk-decks" role="tablist" aria-label="할 일">${tab('buy', '선물과 보석')}${tab('sell', '카드 팔기')}</div>
          <div class="cf-altar is-sell"><img class="cf-seller" src="./assets/sprites/merchant.png" alt="떠돌이 상인" draggable="false" />${altar}</div>
          <p class="dk-status" role="status">${status}</p>
        </section>
        <section class="dk-box" aria-label="물건 고르기">
          ${this.storeTab === 'sell' ? this.renderCardFilter(this.deckFilterOpen, 'toggleDeckFilter') : ''}
          <div class="dk-grid">${cells || `<p class="dk-none">${empty}</p>`}</div>
        </section>
        <div class="dk-foot hm-go">${foot}</div>
      </div>
    `;
  }

  /** Today's Candle: one fight a day with a set hero and rule; winning days in a row keeps the streak */
  /** Today's candle and the tower share one door on the home screen; these tabs move between them */
  private challengeTabs(on: 'daily' | 'tower'): string {
    if (!isTowerOpen(this.save)) return '<span></span>';
    const tab = (id: 'daily' | 'tower', label: string) =>
      `<button role="tab" aria-selected="${on === id}" class="${on === id ? 'on' : ''}" data-act="${id === 'daily' ? 'openDaily' : 'openTower'}">${label}</button>`;
    return `<div class="dk-decks" role="tablist" aria-label="도전">${tab('daily', '오늘의 촛불')}${tab('tower', '시련의 탑')}</div>`;
  }

  private renderDaily(): string {
    const today = todayDateKey();
    const dc = dailyCandleFor(this.save, today);
    const hero = MASTERS[dc.hero];
    const name = hero.name.split(' ').pop() ?? '';
    const won = this.save.dailyCandle?.lastWonDay === today;
    const streak = liveStreak(this.save, today);
    const pips = Array.from({ length: 7 }, (_, i) => `<i class="${i < streak % 7 || (streak > 0 && streak % 7 === 0) ? 'on' : ''} ${(i + 1) % 3 === 0 || i === 6 ? 'is-gift' : ''}"></i>`).join('');
    const rival = dc.stage.name;
    const tmr = dailyCandleFor(this.save, nextDay(today));
    const tmrHero = MASTERS[tmr.hero].name.split(' ').pop() ?? '';
    return `
      <div class="modal-backdrop hero-pick card-room daily-room el-${hero.el}" role="dialog" aria-modal="true" aria-label="오늘의 촛불">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${dc.stage.el}_tall.png');--wide:url('/assets/scenes/${dc.stage.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">${this.challengeTabs('daily')}<span class="dc-streak-n">연속 ${streak}일</span></div>
        <div class="hp-figure">
          <i class="hp-light"></i>
          ${
            // With one hero open the rival is the news of the day, as in the tower
            openHeroes(this.save).length > 1 || !dc.stage.sprite
              ? renderCharacterSpriteHtml(hero.motif)
              : `<i class="hp-shadow"></i><img class="px-sprite" src="./assets/sprites/${dc.stage.sprite}.png" alt="" draggable="false" style="--nh:${SPRITE_HEIGHT[dc.stage.sprite] ?? 54};--sp-flip:-1" />`
          }
        </div>
        <div class="hp-copy">
          <p class="dc-kicker">오늘의 촛불 · ${dc.ruleName}</p>
          <h2 class="cr-name">${rival}</h2>
          <p class="cr-desc">${openHeroes(this.save).length > 1 ? `오늘은 ${josa(name, '이', '가')} 나서요. ` : ''}${dc.twist.text}. 덱은 그대로예요.</p>
          <p class="dc-pips" aria-label="연속 ${streak}일">${pips}</p>
          <p class="cr-desc dc-gift">${won ? `내일도 이기면 ${streak + 1}일 연속, ${nextStreakGift(streak + 1)}` : `이기면 보석 ${dailyGems(streak + 1)}개와 ${DAILY_REWARD.gold}골드${(streak + 1) % 7 === 0 || (streak + 1) % 3 === 0 ? `, 그리고 ${nextStreakGift(streak + 1)}` : `. ${nextStreakGift(streak + 1)}`}`}</p>
          <p class="cr-desc dc-next">내일: ${tmr.ruleName}${openHeroes(this.save).length > 1 ? ` · ${tmrHero}` : ''}, 상대 ${tmr.stage.name}</p>
        </div>
        <div class="hp-dock"><div class="hm-go"><button class="hp-go" data-act="startDaily" ${won ? 'disabled' : ''}>${won ? '오늘은 촛불을 밝혔어요' : '도전하기'}</button><button class="hm-duel" data-act="closeDaily">닫기</button></div></div>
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
      // The next floor opens on its own briefing, so its rule is read before the fight
      customNextStage: () => {
        this.towerOpen = true;
        this.navigate('home');
      },
      nextLabel: '다음 층',
      customExit: () => {
        this.towerOpen = true;
        this.navigate('home');
      },
    });
  }

  /** Opens the gift room by itself when the hero going out has reached a level whose gift is not picked yet */
  private perkDue(): boolean {
    if (this.perkRoom) return true;
    if (this.dailyOpen || this.towerOpen) return false;
    const hero = getActiveDeck(this.save).masterId;
    const slot = perkToPick(this.save, hero);
    if (slot < 0) return false;
    this.perkRoom = { hero, slot, pick: null, review: false };
    return true;
  }

  private renderPerkRoom(): string {
    const r = this.perkRoom!;
    const m = MASTERS[r.hero];
    const name = m.name.split(' ').pop() ?? m.name;
    const lv = heroLevel(this.save, r.hero);
    const picks = heroPerkPicks(this.save, r.hero);
    const perk = HERO_PERKS[r.slot];
    const cur = r.pick ?? picks[r.slot];
    const reached = HERO_PERKS.map((p, i) => ({ p, i })).filter(x => x.p.level <= lv);
    const tabs = r.review && reached.length > 1
      ? `<div class="du-levels pk-tabs" role="tablist" aria-label="특전 레벨" style="grid-template-columns:repeat(${reached.length},1fr)">${reached
          .map(x => `<button role="tab" class="${x.i === r.slot ? 'on' : ''}" aria-selected="${x.i === r.slot}" data-perk-slot="${x.i}">Lv.${x.p.level}</button>`)
          .join('')}</div>`
      : '';
    const opts = perk.options
      .map((o, k) => `<button class="pk-opt ${cur === k ? 'on' : ''}" data-perk-pick="${k}" aria-pressed="${cur === k}"><small>${k ? '버티기' : '공격'}</small>${o.text}</button>`)
      .join('');
    const go = r.review
      ? '<button class="hp-go" data-act="closePerk">확인</button>'
      : `<button class="hp-go" data-act="confirmPerk" ${cur === null ? 'disabled' : ''}>${cur === null ? '하나를 골라요' : '고르기'}</button>`;
    return `
      <div class="modal-backdrop hero-pick card-room brief-room perk-room el-${m.el}" role="dialog" aria-modal="true" aria-label="${name} 특전">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${m.el}_tall.png');--wide:url('/assets/scenes/${m.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top"><span></span></div>
        <div class="hp-figure" aria-hidden="true">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          ${renderCharacterSpriteHtml(m.motif, false, true)}
        </div>
        <div class="hp-copy">
          <p class="dc-kicker">${name} Lv.${lv} · 레벨 ${perk.level} 특전</p>
          <h2 class="cr-name">${r.review ? '특전 바꾸기' : '특전 하나 고르기'}</h2>
          <p class="cr-desc">${r.review ? '누르면 바로 바뀌어요' : '고른 특전은 나중에 덱 화면에서 바꿀 수 있어요'}</p>
        </div>
        <div class="hp-dock">${tabs}<div class="pk-opts" role="group" aria-label="특전">${opts}</div><div class="hm-go">${go}</div></div>
      </div>`;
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
    const gift = [`보석 ${reward.gems}개`, `${reward.gold}골드`, reward.cardId ? `${getCard(reward.cardId).name} (${GRADE_NAMES[gradeOf(reward.cardId)]})` : '', reward.title ? `칭호 '${reward.title}'` : '']
      .filter(Boolean)
      .join(', ');
    return `
      <div class="modal-backdrop hero-pick card-room brief-room tower-room el-${tf.stage.el} ${(SPRITE_HEIGHT[tf.stage.sprite ?? ''] ?? 54) > 70 ? 'is-giant' : ''}" role="dialog" aria-modal="true" aria-label="시련의 탑">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${tf.stage.el}_tall.png');--wide:url('/assets/scenes/${tf.stage.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">${this.challengeTabs('tower')}<span class="dc-streak-n">최고 ${best}층</span></div>
        <div class="hp-figure">
          <i class="hp-light"></i><i class="hp-shadow"></i>
          <img class="px-sprite" src="./assets/sprites/${tf.stage.sprite}.png" alt="" draggable="false" style="--nh:${SPRITE_HEIGHT[tf.stage.sprite ?? ''] ?? 54};--sp-flip:-1" />
        </div>
        <div class="hp-copy">
          <p class="dc-kicker">시련의 탑 · ${tf.floor}층 · ${tf.isGuardian ? '수호자 층' : tf.ruleName}</p>
          <h2 class="cr-name">${tf.stage.name}</h2>
          <p class="cr-desc">${desc} 층마다 조금씩 강해져요. ${hero.name.split(' ').pop()} ${josaRo(`Lv.${lv}`)} 올라요.</p>
          <p class="cr-desc dc-gift">처음 오르면 ${gift}</p>
        </div>
        <div class="hp-dock"><div class="hm-go"><button class="hp-go" data-act="startTower">${tf.floor}층 오르기</button><button class="hm-duel" data-act="closeTower">닫기</button></div></div>
      </div>`;
  }

  /** Sound, vibration, moving the save, about, starting over. */
  private renderSettings(): string {
    const page = this.settingsPage;
    const row = (act: string, label: string, value = '') => `<button class="se-row" data-act="${act}"><b>${label}</b><span>${value}</span></button>`;
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '');
    let title = '설정';
    let body = '';
    let dock = '';
    if (page === 'move') {
      title = '저장 옮기기';
      const ask = this.importAsk;
      const sum = (s: SaveData) => `별 ${getTotalWorldStars(s).earned}개, 카드 ${(s.discoveredCards ?? []).length}종, 보석 ${(s.gems ?? 0).toLocaleString()}개`;
      body = `<p class="cr-desc">${note || '이 기기에서 코드를 만들고, 새 기기에 붙여 넣으세요'}</p>`;
      dock = ask
        ? `<div class="sv-ask"><p>지금 기록: ${sum(this.save)}<br />불러올 기록: ${sum(ask)}<br />지금 기록은 사라져요</p><button data-act="cancelImport">취소</button><button class="is-danger" data-act="importBackupCode">바꾸기</button></div>`
        : `<input id="backup-code-input" type="text" aria-label="옮기기 코드" placeholder="옮기기 코드" value="${this.exportedBackupCode}" />
           <div class="hm-go"><button class="hp-go" data-act="exportBackupCode">코드 만들기</button><button class="hm-duel" data-act="importBackupCode">불러오기</button></div>`;
    } else if (page === 'info') {
      title = '게임 정보';
      body = `<div class="se-text">
        <p><b>카드 로드: 촛불의 봉인 ${APP_VERSION}</b></p>
        <p><b>개인정보</b>이름, 연락처, 위치 같은 개인정보를 모으지 않아요. 게임 기록은 이 기기에 저장되고, 휴대폰 백업을 켜 두면 구글 계정에도 보관될 수 있어요.</p>
        <p><b>기록 보관</b>앱을 지우면 기록도 사라질 수 있어요. 기기를 바꿀 때는 저장 옮기기를 써 주세요.</p>
        <p><b>소환 확률</b>소환 화면의 확률 보기에서 카드마다 나올 확률을 볼 수 있어요.</p>
        <p><b>글꼴</b>Pretendard, Noto Serif KR, Cinzel, Song Myung, UnifrakturMaguntia (SIL Open Font License)</p>
      </div>`;
    } else {
      body = `<div class="se-list">
        ${row('toggleSound', '소리', this.save.soundOn ? '켜짐' : '꺼짐')}
        ${this.save.soundOn ? row('cycleMusicVol', '배경 음악 크기', `${Math.round((this.save.musicVol ?? 1) * 100)}%`) : ''}
        ${this.save.soundOn ? row('cycleSfxVol', '효과음 크기', `${Math.round((this.save.sfxVol ?? 1) * 100)}%`) : ''}
        ${row('toggleVibrate', '진동', this.save.vibrateOff ? '꺼짐' : '켜짐')}
        ${row('settingsGuide', '게임 규칙', '그림으로 보기')}
        ${row('settingsMove', '저장 옮기기', '다른 기기로')}
        ${row('settingsInfo', '게임 정보', APP_VERSION)}
      </div>`;
      dock = this.confirmResetSave
        ? '<div class="sv-ask"><p>카드, 보석, 진행 기록이 모두 사라져요</p><button data-act="cancelResetSave">취소</button><button class="is-danger" data-act="confirmResetSave">모두 지우기</button></div>'
        : '<button class="hp-link sv-reset" data-act="askResetSave">처음부터 다시 하기</button>';
    }
    return `
      <div class="modal-backdrop hero-pick card-room save-room el-light" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="hp-scene" style="--tall:url('/assets/scenes/store_tall.png');--wide:url('/assets/scenes/store_wide.png')" aria-hidden="true"></div>
        <div class="hp-top"><button class="hp-link" data-act="${page === 'main' ? 'closeSaveRoom' : 'settingsMain'}">${page === 'main' ? '닫기' : '뒤로'}</button></div>
        <div class="hp-figure">
          <i class="hp-light"></i>
          <img class="px-sprite" src="./assets/sprites/merchant.png" alt="" draggable="false" style="--nh:66" />
        </div>
        <div class="hp-copy"><h2 class="cr-name">${title}</h2>${body}</div>
        <div class="hp-dock">${dock}</div>
      </div>`;
  }

  /** Opening: tear the pack, turn the cards one by one, then see them all. */
  private renderPackOpeningModal(): string {
    const pr = this.packReveal;
    if (!pr) return '';
    const cover = getCard(pr.coverId);
    const pickup = pr.gemReplay?.spec.kind === 'pickup';
    const skin = pr.packEl ?? (pickup ? cover.el : pr.gemReplay ? 'star' : pr.isRoyal ? 'royal' : 'basic');
    const best = Math.max(...pr.cards.map(gradeOf));
    const hasBoss = pr.cards.some(id => getCard(id).rarity === 'UR');
    const stage = (scene: string) =>
      `<div class="hp-scene" style="--tall:url('/assets/scenes/${scene}_tall.png');--wide:url('/assets/scenes/${scene}_wide.png')" aria-hidden="true"></div>`;

    if (pr.stage === 'sealed') {
      const el = pr.packEl ?? (pickup ? cover.el : 'neutral');
      const hint = pr.pityTriggered
        ? '보스 카드 확정'
        : best >= 5
          ? '보석이 금빛으로 떨려요'
          : hasBoss
            ? '안에서 거대한 기척이 느껴져요'
            : best === 4
              ? '보석이 보랏빛으로 물들어요'
              : `카드 ${pr.cards.length}장`;
      return `
        <div class="modal-backdrop hero-pick card-room open-room el-${el} g${hasBoss ? 5 : best} ${pr.slashing ? 'is-slashing' : ''}" role="dialog" aria-modal="true" aria-label="${pr.packName} 열기">
          ${stage(pr.packEl ?? (pickup ? cover.el : 'summon'))}
          <div class="hp-top"></div>
          <div class="hp-figure">
            <i class="hp-light"></i>
            <div class="op-pack" data-slash-pouch="1" role="button" tabindex="0" aria-label="봉인 풀기">${renderPackHtml(skin)}<i class="op-seal"></i></div>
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
              <button class="hm-duel" data-act="skipToPackSummary">바로 보기</button>
            </div>
          </div>
        </div>`;
    }

    if (pr.stage === 'spotlight') {
      const cid = pr.cards[pr.spotIdx];
      const c = getCard(cid);
      const g = gradeOf(cid);
      const grand = showTier(cid) >= 2;
      const fresh = isFirstFind(pr.cards, pr.newlyDiscovered, pr.spotIdx) ? '처음 얻은 카드' : pr.newCards.includes(cid) ? '처음 얻은 등급' : '';
      const last = pr.spotIdx >= pr.cards.length - 1;
      return `
        <div class="modal-backdrop hero-pick card-room open-room turn-room el-${c.el} g${g} t${showTier(cid)} ${grand ? 'is-grand' : ''}" role="dialog" aria-modal="true" aria-label="${c.name}, ${GRADE_NAMES[g]}">
          ${stage(c.el)}
          <i class="op-veil" aria-hidden="true"></i>
          <div class="hp-top">
            <span class="op-count">${pr.spotIdx + 1} / ${pr.cards.length}</span>
            <button class="hp-link" data-act="skipToPackSummary">모두 보기</button>
          </div>
          <div class="hp-figure" data-act="nextSpotCard">
            ${grand ? '<i class="op-rays" aria-hidden="true"></i>' : ''}
            <i class="hp-light"></i>
            ${renderTurningCard(cid, `pack-${pr.spotIdx}`, isFirstFind(pr.cards, pr.newlyDiscovered, pr.spotIdx))}
            ${grand ? '<span class="hp-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : ''}
          </div>
          <div class="hp-copy">
            <p class="op-grade t${showTier(cid)}">${c.rarity === 'UR' ? `보스 카드<span>${GRADE_NAMES[g]} 등급</span>` : GRADE_NAMES[g]}${fresh ? `<span>${fresh}</span>` : ''}</p>
            <h2 class="cr-name">${c.name}</h2>
            <p class="cr-desc">${c.desc}</p>
          </div>
          <div class="hp-dock">
            <div class="hm-go">
              <button class="hp-go" data-act="nextSpotCard">${last ? '모두 보기' : '다음 카드'}</button>
              <button class="hm-duel" data-inspect-card="${cid}">자세히</button>
            </div>
          </div>
        </div>`;
    }

    const pack = SHOP_PACKS.find(p => p.id === pr.packId);
    const gemCost = pr.gemReplay?.count === 10 ? GEM_COST_TEN : GEM_COST_SINGLE;
    const again =
      pr.gemReplay && (this.save.gems ?? 0) >= gemCost
        ? `<button class="hp-go" data-act="replayGemSummon">${pr.gemReplay.count}회 더 소환 <span>${pxIcon('gem', 15)} ${gemCost}</span></button>`
        : pack && this.save.gold >= pack.price
          ? `<button class="hp-go" data-reopen-pack="${pack.id}">한 팩 더 열기 <span>${pxIcon('gold', 15)} ${pack.price}</span></button>`
          : '';
    const firsts = pr.newlyDiscovered.length;
    const el = pr.packEl ?? (pickup ? cover.el : 'neutral');
    return `
      <div class="modal-backdrop hero-pick card-room sum-room el-${el}" role="dialog" aria-modal="true" aria-label="${pr.packName} 결과">
        ${stage(pr.packEl ?? (pickup ? cover.el : 'summon'))}
        <div class="sum-head">
          <p class="hp-role">${pr.packName}</p>
          <h2 class="cr-name">${firsts ? `새 카드 ${firsts}종을 찾았어요` : `카드 ${pr.cards.length}장을 얻었어요`}</h2>
        </div>
        <div class="sum-grid n${pr.cards.length}">
          ${pr.cards
            .map((id, i) => {
              const g = gradeOf(id);
              const first = isFirstFind(pr.cards, pr.newlyDiscovered, i);
              return `<button class="g${g} t${showTier(id)}" data-inspect-card="${id}" style="--i:${i}" aria-label="${getCard(id).name}, ${GRADE_NAMES[g]}${first ? ', 새 카드' : ''}">${renderCardFace(getCard(id))}${first ? NEW_STAMP : ''}<small>${GRADE_NAMES[g]}</small></button>`;
            })
            .join('')}
        </div>
        <div class="hp-dock">
          <div class="hm-go">
            ${again}
            <button class="${again ? 'hm-duel' : 'hp-go'}" data-close-pack="1">확인</button>
          </div>
        </div>
      </div>`;
  }

  /** Craft: three jobs on one altar. The altar shows what is on it, the box below picks the cards. */
  private renderCraft(): string {
    const usedInSlots: Record<string, number> = {};
    this.randomCraftSlots = this.randomCraftSlots.filter(id => {
      const cur = usedInSlots[id] ?? 0;
      if (cur >= getUnlockedSpareCount(this.save, id)) return false;
      usedInSlots[id] = cur + 1;
      return true;
    });

    const fits = (c: CardDef) =>
      (this.elFilter === 'all' || c.el === this.elFilter) &&
      (this.typeFilter === 'all' || c.type === this.typeFilter) &&
      (this.tribeFilter === 'all' || c.tribe === this.tribeFilter);
    const all = COLLECTIBLE_CARDS.flatMap(b => GRADES.map(g => getCard(withGrade(b.id, g)))).filter(c => (this.save.collection[c.id] ?? 0) > 0);
    const cost = (n: number) => `<span>${pxIcon('gold', 15)} ${n}</span>`;
    const said = this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '');

    let title = '';
    let side = '';
    let altar = '';
    let status = '';
    let cells = '';
    let empty = '';
    let foot = '';

    if (this.craftTab === 'random') {
      const pv = previewRandomCraft3(this.save, this.randomCraftSlots);
      const n = this.randomCraftSlots.length;
      title = '3장 조합';
      side = '같은 카드 3장이면 <b>한 등급 위</b> 카드 1장이 돼요';
      const top = pv.odds.length ? pv.odds[pv.odds.length - 1].grade : 0;
      altar =
        [0, 1, 2]
          .map(i => {
            const id = this.randomCraftSlots[i];
            return id
              ? `<button data-rc-unslot="${i}" aria-label="${getCard(id).name} 빼기">${renderCardFace(getCard(id))}</button>`
              : `<span class="cf-hole" aria-label="빈 자리"></span>`;
          })
          .join('') +
        `<i class="cf-arrow" aria-hidden="true"></i>
        <span class="cf-result g${top} ${pv.canExecute ? 'is-live' : ''}" aria-label="나올 카드">${
          pv.canExecute && pv.fixedBaseId && top ? renderCardFace(getCard(withGrade(pv.fixedBaseId, top))) : '<img src="./assets/cards/back.png" alt="" draggable="false" /><b>?</b>'
        }</span>`;
      status =
        said ||
        (pv.odds.length && pv.fixedBaseId
          ? pv.canExecute
            ? `${getCard(pv.fixedBaseId).name}: <b>${GRADE_NAMES[pv.minGrade]}</b> 3장 → <b>${GRADE_NAMES[top as Grade]}</b> 1장`
            : this.save.gold < pv.goldCost
              ? '골드가 모자라요'
              : (pv.reason ?? '')
          : pv.validCount && pv.reason
            ? pv.reason
            : '남는 카드가 3장 이상인 카드를 누르세요');
      cells = all
        .filter(c => fits(c) && gradeOf(c.id) < 5 && getUnlockedSpareCount(this.save, c.id) >= 3)
        .sort((a, b) => gradeOf(a.id) - gradeOf(b.id) || getUnlockedSpareCount(this.save, b.id) - getUnlockedSpareCount(this.save, a.id))
        .slice(0, this.gridCap)
        .map(c => {
          const spare = getUnlockedSpareCount(this.save, c.id);
          const on = this.randomCraftSlots[0] === c.id;
          return `<button class="dk-cell is-have ${on ? 'is-picked' : ''}" data-rc-pick="${c.id}" data-hold-card="${c.id}" aria-label="${c.name}, 남는 카드 ${spare}장">${renderCardFace(c)}<small><b>${spare}</b>장 남음</small></button>`;
        })
        .join('');
      empty = '같은 카드가 3장 넘게 남으면 여기에 나와요';
      foot = `
        <button class="hp-go" data-act="execRandomCraft" ${pv.canExecute ? '' : 'disabled'}>${n === 3 ? `조합하기 ${pv.goldCost ? cost(pv.goldCost) : ''}` : `${3 - n}장 더 넣어 주세요`}</button>
        ${n === 3 ? '<button class="hm-duel" data-act="clearRandomCraft">비우기</button>' : '<button class="hm-duel" data-act="autoPickRandomCraft">자동으로 넣기</button>'}`;
    } else {
      const list = ARCANE_RECIPES.map(r => getRecipeStatus(this.save, r))
        .filter(s => fits(getCard(s.outputCardId)))
        .sort((a, b) => Number(b.canCraft) - Number(a.canCraft));
      const pick = list.find(s => s.recipe.id === this.craftFocusCard) ?? list[0];
      title = '특별 조합';
      side = '정해진 카드로 꼭 만들어요';
      if (pick) {
        const out = getCard(pick.outputCardId);
        altar = `${pick.ingredients
          .map(ing => {
            const c = getCard(ing.baseCardId);
            return `<button class="${ing.ok ? '' : 'is-missing'}" data-inspect-card="${c.id}" aria-label="재료 ${c.name}, ${ing.totalSpare}/${ing.needed}">${renderCardFace(c)}<small>${Math.min(ing.totalSpare, ing.needed)} / ${ing.needed}</small></button>`;
          })
          .join('')}<i class="cf-arrow" aria-hidden="true"></i><button data-inspect-card="${out.id}" aria-label="결과 ${out.name}">${renderCardFace(out)}<small>${GRADE_NAMES[gradeOf(out.id)]}</small></button>`;
        const lack = pick.ingredients.find(i => !i.ok);
        const why = pick.canCraft
          ? ''
          : pick.outputOwned >= 3
            ? '이 카드는 이미 3장 있어요'
            : lack
              ? lack.totalOwned >= lack.needed
                ? `${josa(getCard(lack.baseCardId).name, '은', '는')} 덱에 들어 있거나 잠겨 있어요`
                : `${josa(getCard(lack.baseCardId).name, '이', '가')} 더 필요해요`
              : this.save.gold < pick.recipe.goldCost
                ? '골드가 모자라요'
                : '덱을 만들 카드가 모자라져서 지금은 만들 수 없어요';
        status = said || why || `${josa(out.name, '을', '를')} 만들 수 있어요`;
        foot = `
          <button class="hp-go" data-craft-recipe="${pick.recipe.id}" ${pick.canCraft ? '' : 'disabled'}>${pick.canCraft ? '만들기' : '아직 못 만들어요'} ${cost(pick.recipe.goldCost)}</button>
          <button class="hm-duel" data-inspect-card="${out.id}">자세히</button>`;
      } else foot = '<button class="hp-go" disabled>만들 카드를 골라 주세요</button>';
      cells = list
        .map(s => {
          const c = getCard(s.outputCardId);
          const on = s.recipe.id === pick?.recipe.id;
          return `<button class="dk-cell ${s.canCraft ? 'is-have' : ''} ${on ? 'is-picked' : ''}" data-recipe-pick="${s.recipe.id}" data-hold-card="${c.id}" aria-pressed="${on}" aria-label="${c.name}">${renderCardFace(c)}<small>${s.canCraft ? '<b>만들 수 있음</b>' : `재료 ${s.ingredients.filter(i => i.ok).length} / ${s.ingredients.length}`}</small></button>`;
        })
        .join('');
      empty = '조건에 맞는 특별 조합이 없어요';
    }

    const tabs = ([['random', '3장 조합', false]] as const)
      .map(
        ([id, label, dot]) =>
          `<button role="tab" aria-selected="${this.craftTab === id}" class="${this.craftTab === id ? 'on' : ''}" data-craft-tab="${id}">${label}${dot ? '<i class="hm-dot"></i>' : ''}</button>`
      )
      .join('');

    return `
      <div class="screen deck-screen cf-screen el-neutral">
        <div class="hp-scene" style="--tall:url('/assets/scenes/altar_tall.png');--wide:url('/assets/scenes/altar_wide.png')" aria-hidden="true"></div>
        <section class="dk-mine" aria-label="${title}">
          <div class="hp-top">
            <span></span>
            <span class="gr-gold">${pxIcon('gold', 15)} ${this.save.gold.toLocaleString()}</span>
          </div>
          <div class="dk-decks" role="tablist" aria-label="할 일">${tabs}</div>
          <p class="dk-count">${side}</p>
          <div class="cf-altar is-${this.craftTab} n${this.craftTab === 'random' ? this.randomCraftSlots.length : 0}">${altar}</div>
          <p class="dk-status" role="status">${status}</p>
        </section>
        <section class="dk-box" aria-label="카드 고르기">
          ${this.renderCardFilter(this.deckFilterOpen, 'toggleDeckFilter')}
          <div class="dk-grid">${cells || `<p class="dk-none">${empty}</p>`}</div>
        </section>
        <div class="dk-foot hm-go">${foot}</div>
      </div>
    `;
  }

  /** Element row plus the fold-out for type and tribe. */
  private renderCardFilter(open: boolean, act: string): string {
    const count = (this.typeFilter !== 'all' ? 1 : 0) + (this.tribeFilter !== 'all' ? 1 : 0);
    return `
          <div class="dk-els" role="group" aria-label="속성">
            <button class="${this.elFilter === 'all' ? 'on' : ''}" data-el-filter="all">전체</button>
            ${ELEMENT_ORDER.map(el => `<button class="el-${el} ${this.elFilter === el ? 'on' : ''}" data-el-filter="${el}" aria-label="${ELEMENTS[el].name}" title="${ELEMENTS[el].name}">${pxElementIcon(el, 16)}</button>`).join('')}
            <button class="${open || count ? 'on' : ''}" data-act="${act}" aria-expanded="${open}" aria-label="필터${count ? ` ${count}개 적용 중` : ''}">${LOBBY_ICONS.filter}</button>
          </div>
          ${
            open
              ? `<div class="dk-more">
                  <div>${(['all', 'creature', 'spell', 'trap', 'land'] as const)
                    .map(t => `<button class="${this.typeFilter === t ? 'on' : ''}" data-type-filter="${t}">${t === 'all' ? '모든 종류' : TYPE_NAMES[t]}</button>`)
                    .join('')}</div>
                  <div><button class="${this.tribeFilter === 'all' ? 'on' : ''}" data-tribe-filter="all">모든 종족</button>${(Object.keys(TRIBES) as Tribe[])
                    .map(t => `<button class="${this.tribeFilter === t ? 'on' : ''}" data-tribe-filter="${t}">${TRIBES[t].name}</button>`)
                    .join('')}</div>
                </div>`
              : ''
          }`;
  }

  /** The book, page by page: six places a page, so one element fills an open spread. Rewards come last. */
  private codexPages(): CodexPage[] {
    const pages: CodexPage[] = [];
    for (const el of ELEMENT_ORDER) {
      const cards = COLLECTIBLE_CARDS.filter(c => c.el === el);
      for (let i = 0; i < cards.length; i += 6) pages.push({ el, cards: cards.slice(i, i + 6) });
    }
    pages.push({ el: 'rewards', cards: [] });
    return pages;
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

  /** Codex: an open book on the shared stage. Found cards sit in their places, missing ones leave a gap. */
  private renderCollection(): string {
    const prog = getCollectionProgress(this.save);
    const found = COLLECTIBLE_CARDS.filter(c => isCardDiscovered(this.save, c.id));
    const bestOf = (c: CardDef) => [...GRADES].reverse().map(g => withGrade(c.id, g)).find(id => (this.save.collection[id] ?? 0) > 0);

    const pages = this.codexPages();
    const spread = WIDE_BOOK?.matches ? 2 : 1;
    const at = spread === 2 ? this.codexPage - (this.codexPage % 2) : this.codexPage;
    const here = pages[this.codexPage];
    const openEls = new Set(pages.slice(at, at + spread).map(pg => pg.el));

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
    const ready = rewards.find(x => x.ready);
    const next = rewards.find(x => !x.done && !x.ready && x.ms.kind === 'species');
    const status = this.toastMsg
      ? this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '')
      : ready
        ? '받을 수 있는 보상이 있어요'
        : next
          ? `${next.ms.target - next.value}종 더 찾으면 보상을 받아요`
          : '';

    const slot = (c: CardDef): string => {
      const no = CODEX_NO_MAP.get(c.id) ?? 1;
      if (!isCardDiscovered(this.save, c.id)) {
        return `<button class="bk-slot is-empty" data-inspect-mystery="${c.id}" data-codex-no="${no}" aria-label="빈 자리, ${no}번 카드"><span>?</span><small>${no}번</small></button>`;
      }
      const total = GRADES.reduce((n, g) => n + (this.save.collection[withGrade(c.id, g)] ?? 0), 0);
      const locked = GRADES.some(g => isCardLocked(this.save, withGrade(c.id, g)));
      return `<button class="bk-slot ${total ? '' : 'is-gone'}" data-inspect-card="${bestOf(c) ?? c.id}" aria-label="${c.name}, ${total}장">${renderCardMiniHtml(bestOf(c) ?? c.id)}<small>${total ? `${total}장${locked ? ', 잠금' : ''}` : '지금은 없음'}</small></button>`;
    };

    const rewardRows = rewards
      .map(({ ms, value, done, ready: can }) => {
        const goal = ms.kind === 'species' ? `카드 ${ms.target}종` : `${ms.kind === 'rarePlus' ? '희귀' : '영웅'} 이상 ${ms.target}장`;
        const card = ms.bonusCardId ? getCard(ms.bonusCardId) : null;
        return `
          <li class="${done ? 'is-done' : can ? 'is-ready' : ''}">
            ${card ? renderDeckCardHtml(card, 1) : ''}
            <div><b>${goal}</b><p>${ms.rewardGold.toLocaleString()}골드${card ? `, ${card.name} (${GRADE_NAMES[gradeOf(card.id)]})` : ''}</p>${done ? '' : `<span class="bk-bar"><i style="width:${(value / ms.target) * 100}%"></i></span>`}</div>
            ${done ? '<em>받음</em>' : can ? `<button data-claim-ms="${ms.id}">받기</button>` : `<em>${value}/${ms.target}</em>`}
          </li>`;
      })
      .join('');

    const page = (i: number): string => {
      const pg = pages[i];
      if (!pg) return '<div class="bk-page is-blank"></div>';
      if (pg.el === 'rewards') {
        return `<div class="bk-page"><header><h3>수집 보상</h3></header><ul class="bk-rewards">${rewardRows}</ul><footer>${i + 1}</footer></div>`;
      }
      const all = COLLECTIBLE_CARDS.filter(c => c.el === pg.el);
      // One chapter across both pages: title on the left, count on the right
      const rightHalf = spread === 2 && i > at && pages[at].el === pg.el;
      const leftHalf = spread === 2 && i === at && pages[i + 1]?.el === pg.el;
      return `
        <div class="bk-page">
          <header><h3>${rightHalf ? '' : ELEMENTS[pg.el].name}</h3><p>${leftHalf ? '' : `${all.filter(c => isCardDiscovered(this.save, c.id)).length} / ${all.length}`}</p></header>
          <div class="bk-slots">${pg.cards.map(slot).join('')}</div>
          <footer>${i + 1}</footer>
        </div>`;
    };

    const tab = (el: CodexPage['el'], label: string, icon: string, dot = false): string => {
      const first = pages.findIndex(pg => pg.el === el);
      return `<button role="tab" aria-selected="${openEls.has(el)}" class="el-${el} ${openEls.has(el) ? 'on' : ''}" data-codex-page="${first}" aria-label="${label}" title="${label}">${icon}${dot ? '<i class="hm-dot"></i>' : ''}</button>`;
    };

    return `
      <div class="screen deck-screen codex-screen el-${sceneEl}">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${sceneEl}_tall.png');--wide:url('/assets/scenes/${sceneEl}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="모은 정도">
          <div class="hp-top">
            <span></span>
            <span class="gr-gold">${pxIcon('gold', 15)} ${this.save.gold.toLocaleString()}</span>
          </div>
          ${
            star
              ? `<button class="dk-hero cx-star ${bossScene(star.motif) ? 'is-giant' : ''}" data-inspect-card="${bestOf(star) ?? star.id}" aria-label="${star.name} 자세히 보기"><i class="hp-light"></i><i class="hp-shadow"></i>${renderCharacterSpriteHtml(star.motif, true)}</button>`
              : '<div class="dk-hero"></div>'
          }
          <div class="dk-title">
            <h2>카드 도감</h2>
            <p class="dk-count"><b>${found.length}</b> / ${COLLECTIBLE_CARDS.length}종</p>
          </div>
          <p class="dk-status" role="status">${status}</p>
        </section>

        <section class="dk-box bk" aria-label="도감 책" data-codex-swipe="1">
          <div class="bk-tabs" role="tablist" aria-label="장 고르기">
            ${ELEMENT_ORDER.map(el => tab(el, ELEMENTS[el].name, pxElementIcon(el, 16))).join('')}
            ${tab('rewards', '수집 보상', pxIcon('star', 16), Boolean(ready))}
          </div>
          <div class="bk-cover">
            <div class="bk-spread ${this.codexTurn ? `turn-${this.codexTurn}` : ''}">
              ${Array.from({ length: spread }, (_, k) => page(at + k)).join('')}
            </div>
            ${at > 0 ? `<button class="bk-turn is-prev" data-codex-page="${at - spread}" aria-label="앞 장">${LOBBY_ICONS.chevron}</button>` : ''}
            ${at + spread < pages.length ? `<button class="bk-turn is-next" data-codex-page="${at + spread}" aria-label="다음 장">${LOBBY_ICONS.chevron}</button>` : ''}
          </div>
        </section>

        <div class="dk-foot hm-go">
          ${
            ready
              ? `<button class="hp-go" data-claim-ms="${ready.ms.id}">보상 받기</button>`
              : '<button class="hp-go" data-goto-shop="1">소환하러 가기</button>'
          }
          <button class="hm-duel" data-goto-random-craft="${chapterEl ?? 'all'}">조합하기</button>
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
      undead: ['d_skeleton', '내 생물이 쓰러지면 나는 체력 +1, 상대는 -1'],
      beast: ['f_wolf', '공격력 +1. 새로 나온 야수는 바로 공격'],
      spirit: ['l_wisp', '내 차례마다 체력 +1'],
      arcane: ['f_mage', '마법을 쓰면 적 하나에게 피해 2'],
    };

    const pages = [
      {
        title: '상대 체력을 0으로',
        text: '차례마다 소울이 늘어나요. 소울로 카드를 내고, 빛나는 캐릭터를 적에게 끌어다 놓아 공격하세요.',
        art: `${stand(hero, 24, 72, `${pxIcon('heart', 20)} 40`)}${arrow(50, 54, -12)}${stand(renderCharacterSpriteHtml(MASTERS.nox.motif, true), 76, 60, `${pxIcon('heart', 20)} 0`, 'is-foe is-hit')}`,
      },
      {
        title: '앞줄이 뒤를 지켜요',
        text: '바로 앞에 생물이 있으면 뒤에 있는 주인공은 맞지 않아요. 활을 쏘거나 나는 생물은 뒷줄에서도 공격할 수 있어요.',
        art: `${stand(hero, 17, 80, '뒷줄')}${stand(who('l_paladin'), 45, 66, '앞줄')}${arrow(64, 50, 168, 'is-bad')}${stand(who('d_skeleton', true), 83, 50, '', 'is-foe')}`,
      },
      {
        title: '센 생물은 제물이 필요해요',
        text: '보통 생물은 소울만 있으면 나와요. 카드에 \'제물 1\'이 적힌 생물은 내 생물 하나, \'제물 2\'는 둘을 바쳐요. \'제물 2\'는 \'제물 1\' 생물 하나만 바쳐도 돼요. 바칠 생물이 없으면 소울을 더 내고 빈 칸에 불러요: 제물 1은 +2, 제물 2는 +4.',
        art: `${stand(who('f_imp'), 13, 82, '보통')}${arrow(26, 68, -14)}${stand(who('f_knight'), 39, 72, '제물 1')}${arrow(53, 56, -14)}${stand(who('f_dragon'), 77, 78, '제물 2', 'is-giant')}`,
      },
      {
        title: '약점을 때리면 1.5배',
        text: '화염은 대지에, 대지는 냉기에, 냉기는 화염에 강해요. 성광과 어둠은 서로에게 강해요.',
        art: `${el('fire', 30, 20)}${el('forest', 50, 62)}${el('water', 12, 62)}${arrow(43, 41, 60)}${arrow(31, 66, 180)}${arrow(18, 41, -60)}${el('light', 80, 20)}${el('dark', 80, 66)}${arrow(80, 44, 90, 'is-both')}`,
      },
      {
        title: '마법, 함정, 땅',
        text: '마법은 바로 써요. 함정은 두 장까지 몰래 놓아 두면 저절로 터져요. 땅을 깔면 같은 속성인 내 생물이 강해져요.',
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
        text: '같은 카드라도 등급이 다섯 가지예요. 세 장을 조합하면 더 높은 등급이 나올 수 있어요.',
        art: `<div class="ru-grades">${GRADES.map(g => `<span class="g${g}">${renderCardFace(getCard(withGrade('l_valkyrie', g)))}<b>${GRADE_NAMES[g]}</b></span>`).join('')}</div>`,
      },
      {
        title: '알아 두면 좋아요',
        text: '',
        art: `<ul class="ru-tips">
          <li>${pxIcon('card', 30)}<p><b>덱은 ${DECK_SIZE}장</b>같은 카드는 ${MAX_COPIES}장, 보스 카드는 1장까지</p></li>
          <li>${pxIcon('skull', 30)}<p><b>11라운드부터</b>촛불이 타들어 가 두 주인공의 체력이 점점 더 많이 줄어요</p></li>
          <li>${pxIcon('crown', 30)}<p><b>보스는 반쯤 다치면</b>분노해서 더 세져요</p></li>
        </ul>`,
      },
    ];
    const at = Math.min(this.rulePage, pages.length - 1);
    const pg = pages[at];
    const last = at === pages.length - 1;

    return `
      <div class="screen sm-screen ru-screen el-light">
        <div class="hp-scene" style="--tall:url('/assets/scenes/drill_tall.png');--wide:url('/assets/scenes/drill_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <span></span>
          <span class="op-count">${at + 1} / ${pages.length}</span>
        </div>
        <div class="hp-figure ru-figure"><div class="ru-art">${pg.art}</div></div>
        <div class="hp-copy">
          <h2 class="cr-name">${pg.title}</h2>
          ${pg.text ? `<p class="cr-desc">${pg.text}</p>` : ''}
        </div>
        <div class="hp-dock">
          <div class="ru-dots" role="group" aria-label="쪽">${pages.map((x, i) => `<button class="${i === at ? 'on' : ''}" data-rule-page="${i}" aria-label="${x.title}" aria-pressed="${i === at}"></button>`).join('')}</div>
          <div class="hm-go is-pager">
            <button class="hm-duel" ${at ? `data-rule-page="${at - 1}"` : 'disabled'}>이전</button>
            ${last ? '<button class="hp-go" data-nav="stages">싸우러 가기</button>' : `<button class="hp-go" data-rule-page="${at + 1}">다음</button>`}
            <button class="hm-duel" data-nav="home">닫기</button>
          </div>
        </div>
      </div>
    `;
  }

  /** One line of what is left to do today: the candle, today's missions and the next tower floor */
  private todayLine(): string {
    const claimed = new Set(this.save.missions?.claimed ?? []);
    const left = activeMissionDefs().filter(m => m.category === 'daily' && !claimed.has(m.id)).length;
    const parts = [
      this.save.dailyCandle?.lastWonDay === todayDateKey() ? '' : '촛불 밝히기',
      left ? `미션 ${left}개` : '',
      isTowerOpen(this.save) ? `탑 ${nextTowerFloor(this.save)}층` : '',
    ].filter(Boolean);
    return parts.length ? `오늘 할 일 · ${parts.join(' · ')}` : '오늘 할 일을 다 했어요. 내일 또 만나요';
  }

  /** The region the road continues in: the first open one with a gate still to clear */
  private roadRegion() {
    return (
      WORLD_REGIONS.find(r => {
        if (!isRegionUnlocked(this.save, r.id).unlocked) return false;
        return r.stages.some(s => !this.save.clearedStages.includes(s.id));
      }) ?? WORLD_REGIONS[WORLD_REGIONS.length - 1]
    );
  }

  /** Gear room: the hero fills the screen and shows whatever is tapped, bought or not. */
  private renderEquipModal(): string {
    if (!this.equipModalOpen) return '';
    const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
    const m = MASTERS[mid];
    const slot = this.equipSlotTab;
    const worn = getMasterEquippedIds(this.save, mid);
    const shownId = this.equipTry ?? worn[slot];
    const def = getEquipDef(shownId);
    const owned = (id: string) => ownsEquip(this.save, id);
    const grade = equipGradeOf(this.save, shownId);
    const rgb = (g: Grade) => `rgb(${GRADE_RGB[g].join(' ')})`;

    // Numbers now, and what they would become with the piece being tried on
    const trying = { ...worn, [slot]: shownId };
    const now = resolveMasterEquipBonus(this.save, mid);
    const next = resolveMasterEquipBonus(
      { ...this.save, masterEquip: { ...(this.save.masterEquip ?? DEFAULT_MASTER_EQUIP), [mid]: trying } },
      mid
    );
    const stat = (label: string, base: number, a: number, b: number) =>
      `<div><dt>${label}</dt><dd>${base + b}${b === a ? '' : `<em class="${b > a ? 'up' : 'down'}">${b > a ? '+' : ''}${b - a}</em>`}</dd></div>`;

    const look = { ...trying, grade: equipGradeOf(this.save, trying.weapon) };
    const pic = heroPicture(mid, look);
    const figure = pic
      ? `<img class="px-sprite" src="${pic.url}" alt="" draggable="false" style="--nh:${pic.height};translate:0 ${(pic.below * 100).toFixed(2)}%" />`
      : renderCharacterSpriteHtml(m.motif);

    const isWorn = worn[slot] === shownId;
    const need = upgradeNeed(this.save, shownId);
    const gold = this.save.gold;
    const price = (n: number) => `${pxIcon('gold', 15)} ${n}`;
    const main = !owned(shownId)
      ? `<button class="hp-go" disabled>아직 없어요</button>`
      : !isWorn
        ? `<button class="hp-go" data-equip-item="${shownId}">쓰기</button>`
        : need
          ? need.gold === 0
            ? `<button class="hp-go" data-upgrade-equip="${shownId}">${GRADE_NAMES[need.next]}${/[귀설]$/.test(GRADE_NAMES[need.next]) ? '로' : '으로'} 강화</button>`
            : `<button class="hp-go" data-upgrade-equip="${shownId}" ${gold < need.gold ? 'disabled' : ''}>${gold < need.gold ? '골드가 부족해요' : '골드로 바로 강화'} <span>${price(need.gold)}</span></button>`
          : `<button class="hp-go" disabled>쓰고 있어요</button>`;

    // Grades 4 and 5 offer two gains; the player taps one before upgrading
    const offers = need ? gradeOffers(def, need.next) : [];
    const pick = offers.length > 1 ? this.equipPick : 0;
    const nextLine = !need
      ? '가장 높은 등급이에요'
      : offers.length > 1
        ? `다음 <b style="color:${rgb(need.next)}">${GRADE_NAMES[need.next]}</b>: 하나를 골라요`
        : `다음 <b style="color:${rgb(need.next)}">${GRADE_NAMES[need.next]}</b>: ${offers[0].text}`;
    const gradeRow = owned(shownId)
      ? `<div class="gr-grade" style="--g:${rgb(grade)}">
          <p><b>${GRADE_NAMES[grade]}</b><span class="gr-pips" aria-hidden="true">${GRADES.map(g => `<i class="${g <= grade ? 'on' : ''}" style="--g:${rgb(g)}"></i>`).join('')}</span></p>
          <p>${nextLine}${need ? ` · 끼고 이긴 판 ${need.wins}/${need.need}` : ''}</p>
          ${offers.length > 1 && isWorn ? `<div class="gr-runes gr-picks" role="group" aria-label="강화 고르기">${offers.map((o, k) => `<button class="${k === pick ? 'on' : ''}" data-eq-pick="${k}" aria-pressed="${k === pick}">${o.text}</button>`).join('')}</div>` : ''}
        </div>`
      : `<div class="gr-grade"><p>${equipSourceText(shownId)}</p></div>`;

    const picker = `<div class="gr-items" role="group" aria-label="${EQUIP_SLOT_LABELS[slot].name} 고르기">
          ${EQUIP_ITEMS.filter(it => it.slot === slot)
            .map(it => {
              const g = equipGradeOf(this.save, it.id);
              const art = gearPicture(mid, it.id, slot, slot === 'weapon' ? g : 1);
              const have = owned(it.id);
              return `<button class="el-${it.el} ${it.id === shownId ? 'on' : ''} ${have ? '' : 'is-unowned'}" ${g > 1 ? `style="--g:${rgb(g)}"` : ''} data-try-gear="${it.id}" aria-label="${it.name}${have ? '' : ', 아직 없어요'}" aria-pressed="${it.id === shownId}">
                <span>${art ? `<img src="${art.url}" alt="" draggable="false" />` : pxElementIcon(it.el, 20)}</span>
                <small>${worn[slot] === it.id ? '사용 중' : have ? (g > 1 ? GRADE_NAMES[g] : '보유') : '잠김'}</small>
              </button>`;
            })
            .join('')}
        </div>`;

    return `
      <div class="modal-backdrop hero-pick gear-room el-${m.el}" role="dialog" aria-modal="true" aria-label="꾸미기">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${m.el}_tall.png');--wide:url('/assets/scenes/${m.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <span></span>
          <span class="gr-gold">${pxIcon('gold', 15)} ${gold.toLocaleString()}</span>
        </div>

        <div class="hp-figure">
          <i class="hp-light"></i>
          <i class="hp-shadow"></i>
          ${figure}
          <div class="gr-heroes" role="group" aria-label="주인공 고르기">
            ${(Object.keys(MASTERS) as MasterDef['id'][])
              .map(id => !isHeroOpen(this.save, id) ? this.lockedHeroFace(id) : `<button class="hp-face el-${MASTERS[id].el} ${id === mid ? 'on' : ''}" data-eq-master="${id}" aria-label="${MASTERS[id].name}" aria-pressed="${id === mid}">${renderFaceHtml(MASTERS[id].motif, MASTERS[id].el)}</button>`)
              .join('')}
          </div>
          <dl class="gr-stats">
            ${stat('체력', m.hp, now.bonusHp, next.bonusHp)}
            ${stat('공격력', m.atk, now.bonusAtk, next.bonusAtk)}
          </dl>
        </div>

        <div class="hp-copy">
          <h2 class="gr-name">${def.name}</h2>
          <p class="gr-desc">${def.desc.replace(/마스터 최대 HP|최대 HP/g, '체력').replace(/마스터 공격력|마스터 직접 공격력/g, '공격력')}</p>
          ${owned(shownId) && equipGainsText(this.save, def) ? `<p class="gr-desc">강화: ${equipGainsText(this.save, def)}</p>` : ''}
          ${gradeRow}
        </div>

        <div class="hp-dock">
          ${this.toastMsg ? `<p class="gr-toast" role="status">${this.toastMsg}</p>` : mid !== getActiveDeck(this.save).masterId ? `<button class="gr-use" data-act="useHero">${m.name.split(' ').pop()}${/[가-힣]/.test(m.name.slice(-1)) && (m.name.charCodeAt(m.name.length - 1) - 0xac00) % 28 && (m.name.charCodeAt(m.name.length - 1) - 0xac00) % 28 !== 8 ? '으로' : '로'} 싸우기</button>` : ''}
          <div class="gr-tabs" role="tablist">
            ${(['head', 'armor', 'weapon'] as const)
              .map(id => `<button role="tab" aria-selected="${id === slot}" class="${id === slot ? 'on' : ''}" data-eq-slot="${id}">${EQUIP_SLOT_LABELS[id].name}</button>`)
              .join('')}
          </div>
          ${picker}
          <div class="hm-go">
            ${main}
            <button class="hm-duel" data-close-equip="1">닫기</button>
          </div>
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
    const isReady = (m: (typeof MISSION_DEFS)[number]) => !claimed.has(m.id) && m.progressOf(this.save) >= m.target;
    const shown = activeMissionDefs();
    const ready = shown.filter(isReady);

    let altar = '';
    let status = '';
    let box = '';
    let foot = '';
    const note = this.toastMsg.replace(/^[^\p{L}\p{N}[]+/u, '');

    if (this.missionSubTab === 'attendance') {
      const bossId = withGrade(this.day7BossChoice, 3);
      const cardOf = (d: (typeof ATTENDANCE_DAYS)[number]) => (d.day === 7 ? bossId : d.bonusCardId);
      const text = (d: (typeof ATTENDANCE_DAYS)[number]) =>
        [cardOf(d) ? `${getCard(cardOf(d)!).name} (희귀)` : '', d.gems ? `보석 ${d.gems}개` : '', d.gold ? `${d.gold}골드` : ''].filter(Boolean).join(', ');
      const art = (d: (typeof ATTENDANCE_DAYS)[number]) =>
        cardOf(d)
          ? renderCardFace(getCard(cardOf(d)!))
          : `<span class="wr"><img src="./assets/ui/${d.gold ? 'shop_gold' : d.gems! > 150 ? 'shop_gem2' : 'shop_gem1'}.png" alt="" draggable="false" /></span>`;
      const now = Math.min(got, len - 1);
      const at = Math.min(this.dayPick ?? now, len - 1);
      const d = ATTENDANCE_DAYS[at];
      const state = at < got ? '받았어요' : at === got && canAtt ? '오늘 받을 수 있어요' : at === got ? '내일 받을 수 있어요' : `${at - got + (canAtt ? 0 : 1)}일 뒤에 받아요`;
      altar = `${art(d)}<p class="cf-note"><b>${d.day}일째</b>${text(d)}<br />${state}</p>`;
      status =
        note ||
        (d.day === 7 && at >= got
          ? `<span class="ms-boss" role="group" aria-label="받을 보스 고르기">${(['f_dragon', 'w_leviathan', 'g_treant', 'l_seraph', 'd_demon'] as const)
              .map(id => `<button class="${this.day7BossChoice === id ? 'on' : ''}" data-day7-boss="${id}" aria-pressed="${this.day7BossChoice === id}" aria-label="${getCard(id).name}">${pxElementIcon(getCard(id).el, 24)}</button>`)
              .join('')}</span>`
          : '7일째에는 원하는 보스 카드를 골라 받아요');
      box = `<div class="dk-grid">${ATTENDANCE_DAYS.map(
        (x, i) =>
          `<button class="dk-cell ${i < got ? 'is-out' : ''} is-have ${i === at ? 'is-picked' : ''}" data-day-pick="${i}" aria-pressed="${i === at}" aria-label="${x.day}일째, ${text(x)}${i < got ? ', 받음' : ''}">${art(x)}<small>${i < got ? '받음' : i === got && canAtt ? '<b class="wr-free">오늘</b>' : `${x.day}일째`}</small>${i === got && canAtt ? '<i class="hm-dot"></i>' : ''}</button>`
      ).join('')}</div>`;
      foot = `<button class="hp-go" data-act="claimAttendance" ${canAtt ? '' : 'disabled'}>${canAtt ? `${got + 1}일째 선물 받기` : '내일 또 만나요'}</button>`;
    } else if (this.missionSubTab === 'gifts') {
      const premium = hasPremium(this.save);
      const gifts = [
        { id: 'gift' as const, art: 'shop_gift', ad: 'gems', left: getRemainingDailyAdCount(this.save, 'gems'), name: '오늘의 보석', desc: '보석 100개를 드려요. 하루에 한 번 받아요' },
        { id: 'pull' as const, art: 'pack_star', ad: 'freePull', left: getRemainingDailyAdCount(this.save, 'freePull'), name: '오늘의 카드', desc: `카드 1장을 드려요. 하루에 ${DAILY_AD_LIMITS.freePull.maxPerDay}번 받아요` },
      ];
      const g = gifts.find(x => x.id === this.giftPick) ?? gifts[0];
      const art = (x: (typeof gifts)[number]) => `<span class="wr"><img src="./assets/ui/${x.art}.png" alt="" draggable="false" /></span>`;
      altar = `${art(g)}<p class="cf-note"><b>${g.name}</b>${g.left ? g.desc : '오늘은 다 받았어요. 내일 또 드려요'}</p>`;
      status = note || (premium ? '프리미엄 패스: 광고 없이 바로 받아요' : '선물은 날마다 새로 드려요');
      box = `<div class="dk-grid">${gifts
        .map(
          x =>
            `<button class="dk-cell is-have ${x.left ? '' : 'is-out'} ${x.id === g.id ? 'is-picked' : ''}" data-gift-pick="${x.id}" aria-pressed="${x.id === g.id}" aria-label="${x.name}">${art(x)}<small>${x.left ? `<b class="wr-free">${x.left}번 남음</b>` : '내일 또'}</small>${x.left ? '<i class="hm-dot"></i>' : ''}</button>`
        )
        .join('')}</div>`;
      foot = `<button class="hp-go" data-claim-ad="${g.ad}" ${g.left ? '' : 'disabled'}>${g.left ? (premium ? '바로 받기' : '무료로 받기') : '내일 또 받을 수 있어요'}</button>`;
    } else {
      const doneCount = shown.filter(m => claimed.has(m.id)).length;
      altar = `<dl class="rg-stats ms-stats"><div><dt>끝낸 미션</dt><dd><b>${doneCount}</b> / ${shown.length}</dd><i style="--v:${(doneCount / shown.length) * 100}%"></i></div><div class="is-star"><dt>받을 보석</dt><dd>${pxIcon('gem', 18)}<b>${ready.reduce((n, m) => n + m.rewardGems, 0)}</b></dd><i style="--v:${ready.length ? 100 : 0}%"></i></div></dl>`;
      status = note || '매일 미션 세 개는 날마다 다른 것으로 바뀌어요';
      const group = (cat: 'daily' | 'weekly' | 'achievement', name: string) => `
        <h3>${name}</h3>
        <ul>${shown.filter(m => m.category === cat)
          .sort((a, b) => Number(isReady(b)) - Number(isReady(a)) || Number(claimed.has(a.id)) - Number(claimed.has(b.id)))
          .map(m => {
            const cur = Math.min(m.progressOf(this.save), m.target);
            const done = claimed.has(m.id);
            return `<li class="${isReady(m) ? 'is-ready' : done ? 'is-done' : ''}">
              <div><b>${m.title}</b><small>${m.desc}</small><i style="--v:${done ? 100 : (cur / m.target) * 100}%"></i></div>
              ${isReady(m) ? `<button data-claim-mission="${m.id}">${pxIcon('gem', 15)} ${m.rewardGems} 받기</button>` : `<span>${done ? '받음' : `${pxIcon('gem', 14)} ${m.rewardGems}<em>${cur} / ${m.target}</em>`}</span>`}
            </li>`;
          })
          .join('')}</ul>`;
      box = `<div class="ms-list">${group('daily', '매일')}${group('weekly', '매주')}${group('achievement', '한 번만')}</div>`;
      foot = `<button class="hp-go" data-act="claimAllMissions" ${ready.length ? '' : 'disabled'}>${ready.length ? `모두 받기 <span>${pxIcon('gem', 15)} ${ready.reduce((n, m) => n + m.rewardGems, 0)}</span>` : '아직 받을 게 없어요'}</button>`;
    }

    const tab = (id: 'attendance' | 'gifts' | 'missions', label: string, dot: boolean) =>
      `<button role="tab" aria-selected="${this.missionSubTab === id}" class="${this.missionSubTab === id ? 'on' : ''}" data-mission-tab="${id}">${label}${dot ? '<i class="hm-dot"></i>' : ''}</button>`;
    return `
      <div class="screen deck-screen cf-screen ms-screen is-${this.missionSubTab === 'gifts' ? 'attendance is-gifts' : this.missionSubTab} el-neutral">
        <div class="hp-scene" style="--tall:url('/assets/scenes/guild_tall.png');--wide:url('/assets/scenes/guild_wide.png')" aria-hidden="true"></div>
        <section class="dk-mine" aria-label="미션">
          <div class="hp-top">
            <span></span>
            <span class="sm-purse"><span class="gr-gold">${pxIcon('gem', 15)} ${(this.save.gems ?? 0).toLocaleString()}</span><span class="gr-gold">${pxIcon('gold', 15)} ${this.save.gold.toLocaleString()}</span></span>
          </div>
          <div class="dk-decks" role="tablist" aria-label="할 일">${tab('attendance', '출석', canAtt)}${tab('gifts', '무료 선물', getRemainingDailyAdCount(this.save, 'gems') > 0)}${tab('missions', '미션', ready.length > 0)}</div>
          <div class="cf-altar is-sell">${altar}</div>
          <p class="dk-status" role="status">${status}</p>
        </section>
        <section class="dk-box" aria-label="${this.missionSubTab === 'attendance' ? '이레 동안의 선물' : this.missionSubTab === 'gifts' ? '무료 선물' : '미션 목록'}">${box}</section>
        <div class="dk-foot hm-go">${foot}<button class="hm-duel" data-close-mission="1">닫기</button></div>
      </div>
    `;
  }

  /** v3.0 Module 6: Korean Game Industry Promotion Act Compliant Probability Disclosure Modal */
  private renderOddsModal(): string {
    if (!this.oddsModalOpen) return '';
    if (this.shopTab !== 'gem') return this.renderPackOdds();
    const { rows } = getGemSummonOddsDisclosure(this.getCurrentGemBannerSpec());
    const name =
      this.gemBannerKind === 'standard'
        ? '일반 소환'
        : this.gemBannerKind === 'element'
          ? `${ELEMENTS[this.gemBannerEl].name} 소환`
          : `${getCard(this.gemPickupUrId).name} 소환`;
    const table = (head: string[], lines: string[][]) =>
      `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${lines.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

    return `
      <div class="modal-backdrop hero-pick odds-room" role="dialog" aria-modal="true" aria-label="소환 확률">
        <div class="hp-top"><button class="hp-link" data-close-odds="1">닫기</button></div>
        <div class="od-body">
          <h2 class="cr-name">${name} 확률</h2>
          <h3>카드 종류</h3>
          ${table(['', '흔한', '드문', '아주 드문', '보스'], [['1~9회째', '60%', '30%', '8.5%', '1.5%'], ['10회째', '0%', '0%', '85%', '15%']])}
          <h3>카드 등급</h3>
          ${table(['', ...GRADES.map(g => GRADE_NAMES[g])], [['1~9회째', '70%', '20%', '7%', '2.5%', '0.5%'], ['10회째', '0%', '0%', '70%', '25%', '5%']])}
          <p>보스 카드가 59번 연속 안 나오면 60번째에는 꼭 나와요. 보스 카드가 나오면 처음부터 다시 세요.</p>
          <h3>카드마다 나올 확률</h3>
          ${table(['카드', '속성', '종류', '1~9회째', '10회째'], rows.map(x => [x.name, x.elName, { N: '흔한', R: '드문', SR: '아주 드문', UR: '보스' }[x.rarity] ?? x.rarity, x.normalPct, x.tenSlotPct]))}
        </div>
      </div>
    `;
  }

  /** Odds of the gold card packs, from the same numbers openCardPack uses */
  private renderPackOdds(): string {
    const table = (head: string[], lines: string[][]) =>
      `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${lines.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const pct = (a: number[]) => a.map(x => `${+(x * 100).toFixed(1)}%`);
    return `
      <div class="modal-backdrop hero-pick odds-room" role="dialog" aria-modal="true" aria-label="카드팩 확률">
        <div class="hp-top"><button class="hp-link" data-close-odds="1">닫기</button></div>
        <div class="od-body">
          <h2 class="cr-name">카드팩 확률</h2>
          <h3>카드 종류</h3>
          ${table(['', '흔한', '드문', '아주 드문', '보스'], PACK_KIND_ODDS)}
          <h3>카드 등급</h3>
          ${table(['', ...GRADES.map(g => GRADE_NAMES[g])], [['모험가, 속성 팩', ...pct(PACK_ODDS.basic)], ['왕실 소울 팩', ...pct(PACK_ODDS.royal)]])}
          <p>마지막 한 장은 모험가와 속성 팩이면 고급 등급, 왕실 소울 팩이면 희귀 등급보다 낮게 나오지 않아요. 같은 종류 안에서는 모든 카드가 같은 확률로 나와요.</p>
        </div>
      </div>`;
  }

  private renderCraftRevealModal(): string {
    if (!this.craftReveal) return '';
    const { kicker, title, subtitle, cardId, newlyDiscovered } = this.craftReveal;
    const c = getCard(cardId);
    const g = gradeOf(c.id);
    const gains = gradeGains(getCard(baseId(c.id)), c);
    return `
      <div class="modal-backdrop hero-pick card-room open-room turn-room el-${c.el} g${g} t${showTier(c.id)}" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="hp-scene" style="--tall:url('/assets/scenes/${c.el}_tall.png');--wide:url('/assets/scenes/${c.el}_wide.png')" aria-hidden="true"></div>
        <i class="op-veil" aria-hidden="true"></i>
        <div class="hp-top"></div>
        <div class="hp-figure">
          ${showTier(c.id) >= 2 ? '<i class="op-rays" aria-hidden="true"></i>' : ''}
          <i class="hp-light"></i>
          ${renderTurningCard(c.id, 'craft', Boolean(newlyDiscovered))}
          <span class="hp-motes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>
        <div class="hp-copy">
          <p class="hp-role">${kicker ?? '조합 결과'}</p>
          <h2 class="cr-name">${title}</h2>
          <p class="cr-desc">${subtitle}</p>
          <div class="cr-notes">${newlyDiscovered ? '<p>도감에 새로 기록했어요</p>' : ''}${gains.length ? `<p>${GRADE_NAMES[g]} 등급: ${gains.join(', ')}</p>` : ''}</div>
        </div>
        <div class="hp-dock">
          <div class="hm-go">
            <button class="hp-go" data-close-craft-reveal="1">확인</button>
            <button class="hm-duel" data-inspect-card="${c.id}">자세히</button>
          </div>
        </div>
      </div>
    `;
  }

  /** The menu row kept at the bottom of every menu screen, so going home or elsewhere is one thumb tap */
  private renderAppNav(): string {
    const open = (f: 'deck' | 'craft' | 'shop') => getFeatureUnlockStatus(this.save, f).unlocked;
    const items: [ScreenId, string, boolean][] = [
      ['home', '홈', true],
      ['deck', '덱', open('deck')],
      ['craft', '조합', open('craft')],
      ['shop', '소환', open('shop')],
      ['store', '상점', open('shop')],
      ['collection', '도감', true],
    ];
    return `<nav class="hm-nav app-nav" aria-label="메뉴">${items
      .map(
        ([nav, label, ok]) =>
          `<button class="${ok ? '' : 'is-locked'} ${nav === this.screen ? 'on' : ''}" data-nav="${nav}"${nav === this.screen ? ' aria-current="page"' : ''}${ok ? '' : ` aria-label="${label}, 잠김"`}><span>${LOBBY_ICONS[nav as keyof typeof LOBBY_ICONS]}${ok ? '' : pxIcon('lock', 10, 'hm-lock')}</span>${label}</button>`
      )
      .join('')}</nav>`;
  }

  public render() {
    setHeroLooks(this.save);
    if (this.screen === 'battle') return;

    let html = '';
    switch (this.screen) {
      case 'home': html = this.missionModalOpen ? this.renderMissionModal() : this.perkDue() ? this.renderHome() + this.renderPerkRoom() : this.dailyOpen ? this.renderHome() + this.renderDaily() : this.towerOpen ? this.renderHome() + this.renderTower() : this.renderHome(); break;
      case 'stages': html = this.renderStages(); break;
      case 'skirmish': html = this.renderSkirmish(); break;
      case 'deck': html = this.renderDeck() + (this.perkRoom ? this.renderPerkRoom() : ''); break;
      case 'craft': html = this.renderCraft(); break;
      case 'shop': html = this.renderShop(); break;
      case 'store': html = this.renderStore(); break;
      case 'collection': html = this.renderCollection(); break;
      case 'guide': html = this.renderGuide(); break;
    }

    const old = this.root.querySelector<HTMLElement>('.screen');
    const stripSelectors = '.dk-tray, .dk-grid, .rg-path, .ms-list';
    const kept =
      this.shownScreen === this.screen
        ? [
            old?.scrollTop ?? 0,
            old?.parentElement?.scrollTop ?? 0,
            window.scrollY,
            ...Array.from(this.root.querySelectorAll(stripSelectors), el => el.scrollTop),
          ]
        : null;
    this.shownScreen = this.screen;
    bgm.play('home');
    this.root.innerHTML = `
      ${html}
      ${APP_NAV_SCREENS.includes(this.screen) ? this.renderAppNav() : ''}
      ${this.renderWelcomeOnboardingModal()}
      ${this.briefingStageId ? this.renderStageBriefingModal() : ''}
      ${this.equipModalOpen ? this.renderEquipModal() : ''}
      ${this.oddsModalOpen ? this.renderOddsModal() : ''}
      ${this.saveRoomOpen ? this.renderSettings() : ''}
      ${this.craftReveal ? this.renderCraftRevealModal() : ''}
      ${this.mysteryModalCard ? renderMysteryCardModalHtml(getCard(this.mysteryModalCard.id), this.mysteryModalCard.codexNo) : ''}
      ${this.modalCardId ? renderCardDetailModalHtml(this.modalCardId, this.save.collection, this.save.lockedCards) : ''}
    `;
    if (kept) {
      const now = this.root.querySelector<HTMLElement>('.screen');
      if (now) now.scrollTop = kept[0];
      if (now?.parentElement) now.parentElement.scrollTop = kept[1];
      window.scrollTo(0, kept[2]);
      this.root.querySelectorAll(stripSelectors).forEach((el, n) => {
        el.scrollTop = kept[3 + n] ?? 0;
      });
    }
    const pathKey = this.root.querySelector<HTMLElement>('.rg-path')?.dataset.pathKey ?? '';
    if (pathKey && this.pathShown !== pathKey) this.showNextStone();
    this.pathShown = pathKey;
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
    this.bindHoloTilt();
    this.turnCard();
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
    flip.closest('.turn-room')?.classList.add('is-fresh');
    this.turnUntil = tier >= 2 ? Date.now() + TURN_DELAY[tier] + 350 : 0;
    if (tier >= 2) sfx.play('cineCharge');
    window.setTimeout(() => {
      if (!flip.isConnected) return;
      sfx.play(tier === 3 ? 'revealMythic' : tier === 2 ? 'summonSR' : tier === 1 ? 'summonRare' : 'cardFlip');
      if (tier >= 2) sfx.play('cineBoom');
      burstAt(flip, tier);
    }, TURN_DELAY[tier]);
  }

  /** The cards on the altar are drawn together, the film plays, then the result is shown. */
  private playCraft(cardId: string, reveal: NonNullable<AppShell['craftReveal']>) {
    this.root.querySelector('.cf-altar')?.classList.add('is-merging');
    // No second craft while the cards are still flying together
    this.root.querySelector('.cf-screen')?.setAttribute('inert', '');
    sfx.play('sacrifice');
    window.setTimeout(() => {
      playFilm('craft', showTier(cardId), () => {
        this.craftReveal = reveal;
        this.render();
      });
    }, 460);
  }

  /** Scrolls the region road to the next gate, or to the guardian once every gate is cleared. */
  private showNextStone() {
    const path = this.root.querySelector<HTMLElement>('.rg-path');
    const target = path?.querySelector<HTMLElement>('.is-next') ?? path?.querySelector<HTMLElement>('.kind-boss');
    if (path && target) path.scrollTop = target.offsetTop - path.clientHeight * 0.56;
  }

  private launchPackOpening(pk: (typeof SHOP_PACKS)[number]) {
    if (this.save.gold < pk.price) return;
    this.confirmPack = null;
    this.save.gold -= pk.price;
    const cards = openCardPack(pk);
    const { newCards, refundGold, newlyDiscovered } = grantCardsToSave(this.save, cards);
    const coverKey = pk.element ?? (pk.guaranteedRarity === 'SR' ? 'royal' : 'basic');
    sfx.play('packShake');
    this.packReveal = {
      packId: pk.id,
      packName: pk.name,
      packEl: pk.element,
      isRoyal: pk.guaranteedRarity === 'SR',
      coverId: PACK_COVER[coverKey] ?? 'f_knight',
      cards: cards.slice().sort((a, b) => showTier(a) - showTier(b)),
      newCards,
      newlyDiscovered,
      refundGold,
      stage: 'sealed',
      slashing: false,
      spotIdx: 0,
    };
    this.render();
  }

  private launchGemSummon(count: 1 | 10) {
    // Taps meant for the reveal that just closed must not buy again
    if (performance.now() - this.revealClosedAt < 700) return;
    const spec = this.getCurrentGemBannerSpec();
    const res = executeGemSummon(this.save, spec, count);
    if (!res.ok || !res.cards) {
      this.toastMsg = res.reason ?? '소환에 실패했습니다.';
      this.render();
      return;
    }
    const coverId =
      spec.kind === 'pickup' && spec.pickupUrId
        ? spec.pickupUrId
        : spec.kind === 'element' && spec.element
          ? PACK_COVER[spec.element]
          : 'l_valkyrie';
    const packName =
      spec.kind === 'pickup'
        ? `${getCard(spec.pickupUrId ?? 'f_dragon').name} 소환`
        : spec.kind === 'element' && spec.element
          ? `${ELEMENTS[spec.element].name} 소환`
          : '일반 소환';
    sfx.play('packShake');
    this.toastMsg = '';
    this.packReveal = {
      packId: `gem_${spec.kind}_${count}`,
      packName,
      packEl: spec.element,
      isRoyal: count === 10 || spec.kind === 'pickup',
      coverId,
      cards: res.cards.slice().sort((a, b) => showTier(a) - showTier(b)),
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
        if (this.packReveal !== pr) return;
        pr.stage = 'spotlight';
        pr.slashing = false;
        pr.spotIdx = 0;
        this.render();
      });
    }, 480);
  }

  private tryRemoveOrQuickSwapDeckCard(outId: string) {
    const deck = getActiveDeck(this.save);
    const idx = deck.cards.lastIndexOf(outId);
    if (idx < 0) return;
    this.deckLastAdded = null;

    if (this.pendingSwapCardId) {
      const inId = this.pendingSwapCardId;
      if (!canReplaceDeckCardWith(deck.cards, outId, inId)) {
        this.toastMsg = '';
        this.render();
        return;
      }
      deck.cards[idx] = inId;
      this.deckLastAdded = inId;
      this.pendingSwapCardId = null;
      this.toastMsg = `${josa(getCard(inId).name, '을', '를')} 넣었어요`;
      this.deckBefore = null;
      sfx.play('move');
      persistSave(this.save);
      this.render();
      return;
    }

    sfx.play('click');
    deck.cards.splice(idx, 1);
    this.toastMsg = '';
    this.deckBefore = null;
    persistSave(this.save);
    this.render();
  }

  private bindHoloTilt() {
    const targets = this.root.querySelectorAll<HTMLElement>(
      '.card-room .tcg, .spotlight-card-wrap .tcg, .pack-reveal-grid .tcg, .card-grid .tcg:not(.tcg-mystery)'
    );
    targets.forEach(card => {
      const isShowcase = Boolean(card.closest('.card-room, .spotlight-card-wrap, .pack-reveal-grid'));
      card.onpointermove = e => {
        if (!isShowcase && e.pointerType === 'touch') return;
        const r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const mx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        const my = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        const maxDeg = isShowcase ? 13 : 8;
        const ry = ((mx - 0.5) * 2 * maxDeg).toFixed(2);
        const rx = ((0.5 - my) * 2 * maxDeg).toFixed(2);
        card.style.setProperty('--mx', mx.toFixed(3));
        card.style.setProperty('--my', my.toFixed(3));
        card.style.setProperty('--rx', `${rx}deg`);
        card.style.setProperty('--ry', `${ry}deg`);
        card.classList.add('is-tilting');
      };
      card.onpointerleave = () => {
        card.classList.remove('is-tilting');
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      };
    });
  }

  private bindEvents() {
    this.root.querySelectorAll<HTMLElement>('[data-nav]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        if (btn.dataset.continueRoad) this.continueRoad = true;
        this.navigate(btn.dataset.nav as ScreenId);
      };
    });

    // World Map & Region Road Stage Events
    this.root.querySelectorAll<HTMLElement>('[data-enter-region]').forEach(btn => {
      btn.onclick = () => {
        const regId = btn.dataset.enterRegion!;
        const lock = isRegionUnlocked(this.save, regId);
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
        if (this.selectedRegionId === id && !this.regionLock(id)) this.worldViewMode = 'region';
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

    this.root.querySelectorAll<HTMLElement>('[data-open-briefing]').forEach(btn => {
      btn.onclick = () => {
        const stId = btn.dataset.openBriefing!;
        if (!isWorldStageUnlocked(this.save, stId)) {
          sfx.play('click');
          this.toastMsg = '앞 관문을 먼저 지나야 해요';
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
        const st = getWorldStage(btn.dataset.launchWorldStage!);
        if (!st) return;
        sfx.play('click');
        this.initiateWorldStage(st);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-reg-chest]').forEach(btn => {
      btn.onclick = () => {
        const reg = getWorldRegion(this.selectedRegionId);
        const chest = reg.starChests.find(c => c.id === btn.dataset.claimRegChest);
        if (!chest) return;
        const stars = getRegionEarnedStars(this.save, reg.id).earned;
        const res = claimRegionStarChest(this.save, chest, stars);
        if (!res.ok) return;
        sfx.play('victory');
        const c = getCard(chest.rewardCardId);
        this.craftReveal = {
          kicker: `${reg.name}, 별 ${chest.reqStars}개 보상`,
          title: chest.titleBadge ? `칭호 '${chest.titleBadge}'` : '별 상자를 열었어요',
          subtitle: `보석 ${chest.rewardGems}개, ${chest.rewardGold.toLocaleString()}골드, ${c.name} (${GRADE_NAMES[gradeOf(c.id)]})`,
          cardId: chest.rewardCardId,
        };
        this.render();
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
        if (!this.shouldShowWelcomeOnboarding()) this.toastMsg = this.lockedHeroLine(id);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-starter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.pendingStarterMaster = btn.dataset.pickStarter as MasterDef['id'];
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-rival]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.skirmishStageIdx = Number(btn.dataset.pickRival);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-perk-pick]').forEach(btn => {
      btn.onclick = () => {
        const r = this.perkRoom;
        if (!r) return;
        sfx.play('click');
        const pick = Number(btn.dataset.perkPick) as 0 | 1;
        if (r.review) {
          setHeroPerk(this.save, r.hero, r.slot, pick);
          persistSave(this.save);
        } else r.pick = pick;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-perk-slot]').forEach(btn => {
      btn.onclick = () => {
        if (!this.perkRoom) return;
        sfx.play('click');
        this.perkRoom = { ...this.perkRoom, slot: Number(btn.dataset.perkSlot), pick: null };
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-diff]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.skirmishDiff = btn.dataset.pickDiff as 'easy' | 'normal' | 'hard';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-slot]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.save.activeDeckIdx = Number(btn.dataset.deckSlot);
        this.deckBefore = null;
        this.toastMsg = '';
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
        deck.masterId = btn.dataset.pickMaster as MasterDef['id'];
            persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-el-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.elFilter = btn.dataset.elFilter as ElementType | 'all';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-type-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.typeFilter = btn.dataset.typeFilter as CardType | 'all';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-tribe-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.tribeFilter = btn.dataset.tribeFilter as Tribe | 'all';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-add]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.deckAdd!;
        const deck = getActiveDeck(this.save);
        const room = deckRoomFor(deck.cards, this.save.collection, id);
        const spare = (this.save.collection[id] ?? 0) > deck.cards.filter(x => x === id).length;
        this.deckLastAdded = null;
        if (room > 0 && deck.cards.length < DECK_SIZE) {
          sfx.play('click');
          deck.cards.push(id);
          this.deckLastAdded = id;
          this.pendingSwapCardId = null;
          this.deckBefore = null;
          this.toastMsg = '';
          persistSave(this.save);
        } else if (spare && deck.cards.some(outId => canReplaceDeckCardWith(deck.cards, outId, id))) {
          // Full deck, or too many copies of this card: wait for the card that leaves
          sfx.play('click');
          this.pendingSwapCardId = this.pendingSwapCardId === id ? null : id;
          this.toastMsg = '';
        } else {
          this.pendingSwapCardId = null;
          this.toastMsg = spare ? '이 카드는 더 넣을 수 없어요' : '가진 카드를 모두 넣었어요';
        }
        this.render();
      };
    });

    // Hold or right-click a card to read it
    this.root.querySelectorAll<HTMLElement>('[data-hold-card]').forEach(el => {
      let timer = 0;
      let from = [0, 0];
      const open = () => {
        timer = 0;
        sfx.play('click');
        this.modalCardId = el.dataset.holdCard!;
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

    this.root.querySelectorAll<HTMLElement>('[data-deck-rem]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        this.tryRemoveOrQuickSwapDeckCard(btn.dataset.deckRem!);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-tray-tap]').forEach(el => {
      el.onclick = () => {
        this.tryRemoveOrQuickSwapDeckCard(el.dataset.deckTrayTap!);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-shop-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const id = btn.dataset.shopPick!;
        if (id === 'gold') this.shopTab = id;
        else {
          this.shopTab = 'gem';
          this.gemBannerKind = id as GemBannerKind;
        }
        this.confirmPack = null;
        this.confirmResetSave = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pack-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.packPick = btn.dataset.packPick!;
        this.confirmPack = null;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-sell-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.sellPick = btn.dataset.sellPick!;
        this.bulkAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-recipe-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.craftFocusCard = btn.dataset.recipePick!;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-gem-el]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.gemBannerEl = btn.dataset.gemEl as Exclude<ElementType, 'neutral'>;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-gem-pickup]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.gemPickupUrId = btn.dataset.gemPickup!;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-buy-pack]').forEach(btn => {
      btn.onclick = () => {
        const pk = SHOP_PACKS.find(p => p.id === btn.dataset.buyPack);
        if (!pk || this.save.gold < pk.price) return;
        if (this.confirmPack !== pk.id) {
          sfx.play('click');
          this.confirmPack = pk.id;
          this.render();
          return;
        }
        this.launchPackOpening(pk);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-reopen-pack]').forEach(btn => {
      btn.onclick = () => {
        const pk = SHOP_PACKS.find(p => p.id === btn.dataset.reopenPack);
        if (!pk || this.save.gold < pk.price) return;
        this.launchPackOpening(pk);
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

    this.root.querySelectorAll<HTMLElement>('[data-store-tab]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.storeTab = btn.dataset.storeTab as 'buy' | 'sell';
        this.bulkAsk = false;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-ware]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.warePick = btn.dataset.ware!;
        this.buyAsk = '';
        this.toastMsg = '';
        this.render();
      };
    });

    // Swiping the stage steps to the neighbour, same as tapping it
    this.root.querySelectorAll<HTMLElement>('[data-fan]').forEach(fan => {
      let x = 0;
      fan.addEventListener('touchstart', e => (x = e.touches[0].clientX), { passive: true });
      fan.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - x;
        if (Math.abs(dx) < 40) return;
        e.preventDefault();
        fan.querySelector<HTMLElement>(dx < 0 ? '.is-next' : '.is-prev')?.click();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-pack]').forEach(el => {
      el.onclick = () => {
        this.packReveal = null;
        this.revealClosedAt = performance.now();
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-inspect-card]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        this.mysteryModalCard = null;
        this.modalCardId = el.dataset.inspectCard!;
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
        sfx.play('click');
        this.toastMsg = nowLocked ? '잠갔어요. 한 번에 팔기와 자동으로 넣기에서 빠져요' : '잠금을 풀었어요';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-modal]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.modalCardId = null;
        this.mysteryModalCard = null;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-craft-reveal]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.craftReveal = null;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-equip]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.equipModalOpen = false;
        this.equipTry = null;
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

    this.root.querySelectorAll<HTMLElement>('[data-close-odds]').forEach(el => {
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.oddsModalOpen = false;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-eq-master]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const mid = btn.dataset.eqMaster as MasterDef['id'];
        this.equipMasterId = mid;
        this.equipTry = null;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-eq-slot]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.equipSlotTab = btn.dataset.eqSlot as EquipSlot;
        this.equipTry = null;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-equip-item]').forEach(btn => {
      btn.onclick = () => {
        const eqId = btn.dataset.equipItem!;
        const def = getEquipDef(eqId);
        const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
        if (!this.save.masterEquip) {
          this.save.masterEquip = {
            kain: getMasterEquippedIds(this.save, 'kain'),
            sera: getMasterEquippedIds(this.save, 'sera'),
            nox: getMasterEquippedIds(this.save, 'nox'),
          };
        }
        this.save.masterEquip[mid] = { ...getMasterEquippedIds(this.save, mid), [def.slot]: def.id };
        this.equipTry = null;
        this.toastMsg = '';
        sfx.play('move');
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-eq-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.equipPick = btn.dataset.eqPick === '1' ? 1 : 0;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-try-gear]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.equipTry = btn.dataset.tryGear!;
        this.equipPick = 0;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-upgrade-equip]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const id = btn.dataset.upgradeEquip!;
        const offers = gradeOffers(getEquipDef(id), (equipGradeOf(this.save, id) + 1) as Grade);
        const pick = offers.length > 1 ? this.equipPick : 0;
        const res = upgradeEquip(this.save, id, pick);
        if (!res.ok) return;
        recordMissionStat(this.save, 'engraves', 1);
        this.equipPick = 0;
        this.toastMsg = `${GRADE_NAMES[res.grade]} 등급이 됐어요: ${offers[pick].text}`;
        sfx.play(res.grade >= 4 ? 'summonSR' : 'summonRare');
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-day7-boss]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.day7BossChoice = btn.dataset.day7Boss!;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-mission-tab]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.missionSubTab = btn.dataset.missionTab as 'attendance' | 'gifts' | 'missions';
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-mission]').forEach(btn => {
      btn.onclick = () => {
        const res = claimMissionReward(this.save, btn.dataset.claimMission!);
        if (!res.ok) return;
        sfx.play('victory');
        this.toastMsg = '보석을 받았어요';
        this.render();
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
      this.render();
    };
    this.root.querySelectorAll<HTMLElement>('[data-rule-page]').forEach(btn => {
      btn.onclick = () => turnRule(Number(btn.dataset.rulePage));
    });
    const page = this.root.querySelector<HTMLElement>('.ru-figure');
    if (page) {
      let x = 0;
      page.addEventListener('touchstart', e => (x = e.touches[0].clientX), { passive: true });
      page.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - x;
        const to = this.rulePage + (dx < 0 ? 1 : -1);
        if (Math.abs(dx) > 40 && this.root.querySelector(`.ru-dots [data-rule-page="${to}"]`)) turnRule(to);
      });
    }

    this.root.querySelectorAll<HTMLElement>('[data-craft-tab]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.craftTab = btn.dataset.craftTab as 'random' | 'recipe';
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rc-pick]').forEach(el => {
      el.onclick = () => {
        const cid = el.dataset.rcPick!;
        // Only three of one card can be crafted, so one tap lays all three on the altar
        if (getUnlockedSpareCount(this.save, cid) < 3) return;
        sfx.play('click');
        this.randomCraftSlots = [cid, cid, cid];
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rc-unslot]').forEach(el => {
      el.onclick = () => {
        const idx = Number(el.dataset.rcUnslot);
        if (idx >= 0 && idx < this.randomCraftSlots.length) {
          sfx.play('click');
          this.randomCraftSlots.splice(idx, 1);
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
        // Great cards ask once more
        if ((gradeOf(cid) >= 4 || getCard(cid).rarity === 'UR') && this.sellAsk !== cid) {
          sfx.play('click');
          this.sellAsk = cid;
          this.toastMsg = '귀한 카드예요. 한 번 더 누르면 팔아요';
          this.render();
          return;
        }
        this.sellAsk = '';
        const res = sellSingleCardCopy(this.save, cid);
        if (!res.ok) {
          this.toastMsg = res.reason ?? '이 카드는 팔 수 없어요';
        } else {
          sfx.play('click');
          this.toastMsg = `${getCard(cid).name} 1장을 ${res.gainedGold}골드에 팔았어요`;
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-craft-recipe]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const rDef = ARCANE_RECIPES.find(r => r.id === btn.dataset.craftRecipe);
        const wasDiscovered = rDef ? isCardDiscovered(this.save, rDef.outputBaseId) : true;
        const res = executeArcaneRecipe(this.save, btn.dataset.craftRecipe!);
        if (!res.ok || !res.outputCardId) {
          this.toastMsg = res.reason ?? '만들지 못했어요';
          this.render();
          return;
        }
        const c = getCard(res.outputCardId);
        this.toastMsg = '';
        this.playCraft(c.id, {
          kicker: '특별 조합',
          title: !wasDiscovered ? '새 카드를 찾았어요' : '조합에 성공했어요',
          subtitle: `${c.name} (${GRADE_NAMES[gradeOf(c.id)]})`,
          cardId: res.outputCardId,
          newlyDiscovered: !wasDiscovered,
        });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-buy-product]').forEach(btn => {
      btn.onclick = async () => {
        const sku = btn.dataset.buyProduct!;
        if (this.buyAsk !== sku) {
          this.buyAsk = sku;
          sfx.play('click');
          this.render();
          return;
        }
        this.buyAsk = '';
        (btn as HTMLButtonElement).disabled = true;
        const pay = await requestPayment(sku);
        if (!pay.paid) {
          this.toastMsg = pay.reason ?? '결제가 취소됐어요';
          this.render();
          return;
        }
        const got = grantProduct(this.save, sku);
        if (!got.ok) {
          this.toastMsg = got.reason ?? '받지 못했어요';
          this.render();
          return;
        }
        sfx.play('victory');
        const parts = [got.gems ? `보석 ${got.gems.toLocaleString()}개` : '', got.gold ? `골드 ${got.gold.toLocaleString()}` : '', got.cardId ? `${getCard(got.cardId).name} (${GRADE_NAMES[gradeOf(got.cardId)]})` : ''].filter(Boolean);
        this.toastMsg = parts.length ? `${parts.join(', ')}를 받았어요` : '프리미엄 패스가 열렸어요';
        this.warePick = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-trade-gold]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const id = `gold${btn.dataset.tradeGold}`;
        if (this.buyAsk !== id) {
          this.buyAsk = id;
          sfx.play('click');
          this.render();
          return;
        }
        this.buyAsk = '';
        const res = tradeGemsForGold(this.save, Number(btn.dataset.tradeGold));
        this.toastMsg = res.ok ? `골드 ${res.gold?.toLocaleString()}을 받았어요` : res.reason ?? '바꾸지 못했어요';
        sfx.play(res.ok ? 'victory' : 'click');
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-gift-pick]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.giftPick = btn.dataset.giftPick === 'pull' ? 'pull' : 'gift';
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-ad]').forEach(btn => {
      btn.onclick = async () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const placement = btn.dataset.claimAd as RewardedAdPlacement;
        // The premium pass skips the ad
        if (!hasPremium(this.save) && !(await showRewardedAd(placement))) {
          this.toastMsg = '광고를 끝까지 보면 받을 수 있어요';
          this.render();
          return;
        }
        const res = claimRewardedAd(this.save, placement);
        if (!res.ok) {
          this.toastMsg = res.reason ?? '오늘 보급 한도를 모두 사용했습니다.';
          sfx.play('click');
          this.render();
          return;
        }
        if (placement === 'gems') {
          this.toastMsg = `보석 ${res.rewardGems ?? 100}개를 받았어요`;
          sfx.play('victory');
        } else if (placement === 'freePull' && res.pulledCard) {
          const c = getCard(res.pulledCard);
          const g = gradeOf(c.id);
          this.toastMsg = '';
          const reveal = {
            kicker: '오늘의 무료 소환',
            title: c.name,
            subtitle: `${GRADE_NAMES[g]} 등급. 오늘 무료 소환이 ${res.remaining ?? 0}번 남았어요`,
            cardId: res.pulledCard,
            newlyDiscovered: Boolean(res.newCard),
          };
          playFilm('summon', showTier(c.id), () => {
            this.craftReveal = reveal;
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
        this.navigate('shop');
        if (this.screen === 'shop') {
          this.shopTab = 'gem';
          this.render();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-goto-random-craft]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const el = (btn.dataset.gotoRandomCraft as ElementType) || 'all';
        this.mysteryModalCard = null;
        this.modalCardId = null;
        this.navigate('craft');
        if (this.screen === 'craft') {
          this.craftTab = 'random';
          this.elFilter = el;
          this.render();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === 'cycleMusicVol' || act === 'cycleSfxVol') {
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
          this.worldViewMode = 'world';
          this.toastMsg = '';
          this.render();
        } else if (act === 'confirmStarterMaster') {
          sfx.play('summonRare');
          completePrologueMasterChoice(this.save, this.pendingStarterMaster, false);
          this.screen = 'stages';
          this.worldViewMode = 'region';
          this.selectedRegionId = 'reg_border';
          this.render();
          if (!hasSeenVn(this.save, 'prologue')) {
            this.playVnScript('prologue');
          }
        } else if (act === 'skipWithStarterMaster') {
          sfx.play('summonSR');
          completePrologueMasterChoice(this.save, this.pendingStarterMaster, true);
          this.worldViewMode = 'world';
          this.toastMsg = '모든 메뉴와 지역이 열렸어요';
          this.render();
        } else if (act === 'skipOnboarding') {
          if (!this.skipAsk) {
            this.skipAsk = true;
            sfx.play('click');
            this.toastMsg = '한 번 더 누르면 배우기를 건너뛰고 모든 메뉴를 열어요';
            window.setTimeout(() => (this.skipAsk = false), 5000);
            this.render();
            return;
          }
          sfx.play('summonSR');
          skipOnboardingUnlockAll(this.save);
          this.worldViewMode = 'world';
          this.toastMsg = '모든 메뉴와 지역이 열렸어요';
          this.render();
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
          this.shopTab = 'gem';
          this.render();
        } else if (act === 'goGoldShop') {
          sfx.play('click');
          this.navigate('store');
        } else if (act === 'openEquipModal') {
          markVisited('equip');
          const gate = getFeatureUnlockStatus(this.save, 'equip');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `${gate.reqText}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.toastMsg = '';
          this.equipMasterId = getActiveDeck(this.save).masterId;
          this.equipTry = null;
          this.equipModalOpen = true;
          this.render();
        } else if (act === 'openChallenge') {
          // The candle first while today's is still unlit, otherwise the tower
          sfx.play('click');
          this.toastMsg = '';
          const lit = this.save.dailyCandle?.lastWonDay === todayDateKey();
          this.dailyOpen = !lit || !isTowerOpen(this.save);
          this.towerOpen = !this.dailyOpen;
          this.render();
        } else if (act === 'openDaily') {
          sfx.play('click');
          this.toastMsg = '';
          this.towerOpen = false;
          this.dailyOpen = true;
          this.render();
        } else if (act === 'closeDaily') {
          sfx.play('click');
          this.dailyOpen = false;
          this.render();
        } else if (act === 'openTower') {
          sfx.play('click');
          this.dailyOpen = false;
          this.towerOpen = true;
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
            customExit: () => this.navigate('home'),
          });
        } else if (act === 'openMissionModal') {
          const gate = getFeatureUnlockStatus(this.save, 'missions');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `${gate.reqText}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.missionSubTab = canClaimAttendanceToday(this.save)
            ? 'attendance'
            : getRemainingDailyAdCount(this.save, 'gems') + getRemainingDailyAdCount(this.save, 'freePull') > 0
              ? 'gifts'
              : 'missions';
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
          if (res.reward.bonusCardId) {
            const c = getCard(res.reward.bonusCardId);
            this.craftReveal = {
              kicker: `출석 ${res.reward.day}일째 보상`,
              title: '출석 보상을 받았어요',
              subtitle: `${c.name} (${GRADE_NAMES[gradeOf(c.id)]})${res.reward.gems ? `, 보석 ${res.reward.gems}개` : ''}`,
              cardId: res.reward.bonusCardId,
            };
          }
          this.render();
        } else if (act === 'openOddsModal') {
          sfx.play('click');
          this.oddsModalOpen = true;
          this.render();
        } else if (act === 'gemSummon1') {
          this.launchGemSummon(1);
        } else if (act === 'gemSummon10') {
          this.launchGemSummon(10);
        } else if (act === 'replayGemSummon') {
          const replay = this.packReveal?.gemReplay;
          if (!replay) return;
          this.gemBannerKind = replay.spec.kind;
          if (replay.spec.element) this.gemBannerEl = replay.spec.element;
          if (replay.spec.pickupUrId) this.gemPickupUrId = replay.spec.pickupUrId;
          this.launchGemSummon(replay.count);
        } else if (act === 'autoPickRandomCraft') {
          const picks = autoPickRandomCraft3(this.save, this.elFilter);
          if (picks.length < 3) {
            this.toastMsg = '남는 카드가 3장보다 적어요';
            sfx.play('click');
          } else {
            this.randomCraftSlots = picks;
            this.toastMsg = '';
            sfx.play('move');
          }
          this.render();
        } else if (act === 'clearRandomCraft') {
          sfx.play('click');
          this.randomCraftSlots = [];
          this.toastMsg = '';
          this.render();
        } else if (act === 'execRandomCraft') {
          const res = executeRandomCraft3(this.save, this.randomCraftSlots);
          if (!res.ok || !res.outputCardId) {
            this.toastMsg = res.reason ?? '랜덤 조합에 실패했습니다.';
            this.render();
            return;
          }
          this.randomCraftSlots = [];
          this.toastMsg = '';
          const c = getCard(res.outputCardId);
          const g = gradeOf(c.id);
          const unlockedNew = Boolean(res.newlyDiscovered && res.newlyDiscovered.length > 0);
          this.playCraft(c.id, {
            kicker: '3장 조합',
            title: unlockedNew ? '새 카드를 찾았어요' : res.upgradedGrade ? '등급이 올랐어요' : '조합했어요',
            subtitle: `${c.name} (${GRADE_NAMES[g]})`,
            cardId: res.outputCardId,
            newlyDiscovered: unlockedNew,
          });
        } else if (act === 'execBulkSell') {
          if (!this.bulkAsk) {
            sfx.play('click');
            this.bulkAsk = true;
            const plan = previewBulkSellDuplicates(this.save).items;
            this.toastMsg = `${plan.slice(0, 3).map(x => `${getCard(x.cardId).name} ${x.sellCount}장`).join(', ')}${plan.length > 3 ? ` 등 ${plan.length}가지` : ''}를 팔아요`;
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
            sfx.play('victory');
          }
          this.render();
        } else if (act === 'claimAllMissions') {
          const res = claimAllReadyMissions(this.save);
          if (res.count <= 0) return;
          sfx.play('victory');
          this.toastMsg = `보석 ${res.totalGems.toLocaleString()}개를 받았어요`;
          this.render();
        } else if (act === 'openSaveRoom' || act === 'closeSaveRoom') {
          sfx.play('click');
          this.saveRoomOpen = act === 'openSaveRoom';
          this.settingsPage = 'main';
          this.importAsk = null;
          this.confirmResetSave = false;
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
          this.save = resetSaveData();
          for (const key of [VISITED, 'card_road_seen_recipes', ISLE_SEEN_KEY, 'card_road_fights']) localStorage.removeItem(key);
          resetHints();
          sfx.buzzOn = true;
          this.confirmResetSave = false;
          this.saveRoomOpen = false;
          this.exportedBackupCode = '';
          this.randomCraftSlots = [];
          this.craftFocusCard = null;
          this.day7BossChoice = 'd_demon';
          this.worldViewMode = 'region';
          this.selectedRegionId = 'reg_border';
          this.screen = 'home';
          this.toastMsg = '처음부터 다시 시작해요';
          this.render();
        } else if (act === 'exportBackupCode') {
          this.exportedBackupCode = exportVerifiedBackupCode(this.save);
          this.toastMsg = '코드를 만들었어요. 길게 눌러 복사해 주세요';
          navigator.clipboard?.writeText(this.exportedBackupCode).then(() => {
            this.toastMsg = '코드를 만들어 복사했어요';
            this.render();
          }, () => {});
          sfx.play('click');
          this.render();
        } else if (act === 'cancelImport') {
          sfx.play('click');
          this.importAsk = null;
          this.render();
        } else if (act === 'useHero') {
          const id = this.equipMasterId!;
          const at = this.save.decks.findIndex(d => d.masterId === id);
          if (at >= 0) this.save.activeDeckIdx = at;
          else getActiveDeck(this.save).masterId = id;
          sfx.play('summonRare');
          this.toastMsg = `이제 ${MASTERS[id].name.split(' ').pop()}의 덱으로 싸워요`;
          persistSave(this.save);
          this.render();
        } else if (act === 'toggleVibrate') {
          this.save.vibrateOff = !this.save.vibrateOff;
          sfx.buzzOn = !this.save.vibrateOff;
          sfx.buzz(40);
          sfx.play('click');
          persistSave(this.save);
          this.render();
        } else if (act === 'settingsGuide') {
          sfx.play('click');
          this.saveRoomOpen = false;
          this.settingsPage = 'main';
          this.rulePage = 0;
          this.navigate('guide');
        } else if (act === 'settingsMove' || act === 'settingsInfo' || act === 'settingsMain') {
          sfx.play('click');
          this.settingsPage = act === 'settingsMove' ? 'move' : act === 'settingsInfo' ? 'info' : 'main';
          this.importAsk = null;
          this.confirmResetSave = false;
          this.toastMsg = '';
          this.render();
        } else if (act === 'importBackupCode') {
          const inp = this.root.querySelector<HTMLInputElement>('#backup-code-input');
          const raw = inp?.value ?? '';
          const res = this.importAsk ? null : importVerifiedBackupCode(raw);
          if (res && (!res.ok || !res.data)) {
            this.toastMsg = '코드가 맞지 않아요. 다시 확인해 주세요';
            sfx.play('click');
          } else if (res) {
            this.importAsk = normalizeLoadedSave(res.data!);
            this.toastMsg = '';
            sfx.play('click');
          } else {
            this.save = this.importAsk!;
            this.importAsk = null;
            sfx.buzzOn = !this.save.vibrateOff;
            sfx.enabled = this.save.soundOn;
            bgm.enabled = this.save.soundOn;
            sfx.volume = this.save.sfxVol ?? 1;
            bgm.volume = this.save.musicVol ?? 1;
            this.worldViewMode = isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
            persistSave(this.save);
            this.toastMsg = '기록을 불러왔어요';
            sfx.play('victory');
          }
          this.render();
        } else if (act === 'undoDeck') {
          sfx.play('click');
          if (this.deckBefore) getActiveDeck(this.save).cards = this.deckBefore;
          this.deckBefore = null;
          this.toastMsg = '원래 덱으로 되돌렸어요';
          persistSave(this.save);
          this.render();
        } else if (act === 'toggleDeckFilter') {
          sfx.play('click');
          this.deckFilterOpen = !this.deckFilterOpen;
          this.render();
        } else if (act === 'confirmPerk') {
          const r = this.perkRoom;
          if (!r || r.pick === null) return;
          sfx.play('click');
          setHeroPerk(this.save, r.hero, r.slot, r.pick);
          persistSave(this.save);
          this.perkRoom = null;
          this.render();
        } else if (act === 'closePerk') {
          sfx.play('click');
          this.perkRoom = null;
          this.render();
        } else if (act === 'openPerks') {
          sfx.play('click');
          const hero = getActiveDeck(this.save).masterId;
          const lv = heroLevel(this.save, hero);
          const last = HERO_PERKS.reduce((a, p, i) => (p.level <= lv ? i : a), 0);
          this.perkRoom = { hero, slot: last, pick: null, review: true };
          this.render();
        } else if (act === 'toggleDeckInfo') {
          sfx.play('click');
          this.deckInfoOpen = !this.deckInfoOpen;
          this.render();
        } else if (act === 'cancelQuickSwap') {
          sfx.play('click');
          this.pendingSwapCardId = null;
          this.render();
        } else if (act === 'upgradeDeckGrades') {
          const deck = getActiveDeck(this.save);
          const { cards, upgradedCount } = upgradeDeckToBestGrades(deck.cards, this.save.collection);
          if (upgradedCount > 0) {
            this.deckBefore = deck.cards.slice();
            deck.cards = cards;
            this.pendingSwapCardId = null;
            this.toastMsg = `${upgradedCount}장을 더 좋은 등급으로 바꿨어요`;
            sfx.play('summonSR');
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
          if (pr.spotIdx < pr.cards.length - 1) pr.spotIdx++;
          else {
            pr.stage = 'summary';
            sfx.play('pack');
          }
          this.render();
        } else if (act === 'skipToPackSummary') {
          const pr = this.packReveal;
          if (!pr || Date.now() < this.turnUntil) return;
          // Skipping still stops at each heroic or better card
          const great = pr.stage === 'spotlight' ? pr.cards.findIndex((id, i) => i > pr.spotIdx && showTier(id) >= 2) : -1;
          if (great > 0) {
            pr.spotIdx = great;
            this.render();
            return;
          }
          pr.stage = 'summary';
          pr.slashing = false;
          sfx.play('pack');
          this.render();
        } else if (act === 'autoDeck') {
          sfx.play('summonRare');
          const deck = getActiveDeck(this.save);
          this.deckBefore = deck.cards.slice();
          this.pendingSwapCardId = null;
          this.toastMsg = '덱을 새로 채웠어요';
          deck.cards = buildAutoDeck(
            this.save.collection,
            this.elFilter === 'all' ? MASTERS[deck.masterId].el : this.elFilter,
            this.tribeFilter === 'all' ? undefined : this.tribeFilter
          );
          persistSave(this.save);
          this.render();
        } else if (act === 'startSkirmish') {
          sfx.play('click');
          const st = STAGES[this.skirmishStageIdx];
          this.startBattle({
            enemyName: st.name,
            enemyMaster: st.masterId,
            enemyDeck: st.deck,
            enemyHp: this.skirmishDiff === 'hard' ? 32 : this.skirmishDiff === 'normal' ? 28 : 24,
            enemyManaBonus: this.skirmishDiff === 'hard' ? 1 : 0,
            difficulty: this.skirmishDiff,
            guardian: st.guardian,
            enemySprite: st.sprite,
            look: { el: st.el, quote: st.quote },
          });
        }
      };
    });
  }
}
