import { pxElementIcon, pxIcon } from '../art/pixelIcons';
import { josa } from './josa';
import { gearPicture, GRADE_RGB, heroPicture, setHeroLooks } from '../art/heroLook';
import { bossScene, cardImage, creaturePopoutImage, renderCharacterSpriteHtml, renderFaceHtml } from '../art/svgArt';
import { SPRITE_HEIGHT } from '../art/spriteSizes';
import { bgm } from '../audio/bgm';
import { sfx } from '../audio/sfx';
import { COLLECTIBLE_CARDS, ELEMENT_ORDER, ELEMENTS, getCard, MASTERS, TRIBES } from '../data/cards';
import {
  ARCANE_RECIPES,
  autoPickRandomCraft3,
  claimCollectionMilestone,
  COLLECTION_MILESTONES,
  CRAFT_PITY_LIMIT,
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
  ENGRAVE_GOLD_COST,
  EQUIP_CUSTOM_RUNES,
  EQUIP_ITEMS,
  EQUIP_SLOT_LABELS,
  EquipItemDef,
  getEquipDef,
  getEquipRuneId,
  getMasterEquippedIds,
  gradeWeapon,
  resolveMasterEquipBonus,
  upgradeWeapon,
  WEAPON_GRADE_COST,
  weaponGradeOf,
  weaponGradeStep,
} from '../data/equipment';
import { baseId, Grade, GRADE_NAMES, gradeGains, gradeOf, GRADES, withGrade } from '../data/grades';
import {
  MAX_COPIES,
  MAX_DECK_SIZE,
  MAX_MYTHIC_PER_CARD,
  MAX_UR_PER_CARD,
  MIN_DECK_SIZE,
  SHOP_PACKS,
  STAGES,
} from '../data/stages';
import { getVnScript } from '../data/vnScripts';
import {
  ELEMENTAL_BOSS_STAGE_IDS,
  evaluateStageStars,
  getFeatureUnlockStatus,
  getNextWorldStageInRegion,
  getRegionEarnedStars,
  getStageBandOdds,
  getStageStarArray,
  getTotalWorldStars,
  getWorldRegion,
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
  DAILY_AD_LIMITS,
  exportVerifiedBackupCode,
  GEM_STORE_CATALOG,
  getPlatformStatus,
  getRemainingDailyAdCount,
  importVerifiedBackupCode,
  type RewardedAdPlacement,
  verifySaveChecksum,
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
  loadSave,
  markVnSeen,
  MISSION_DEFS,
  normalizeLoadedSave,
  openCardPack,
  persistSave,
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
import type { CardDef, CardType, ElementType, EquipCustomRuneId, EquipSlot, MasterDef, SaveData, StageDef, Tribe } from '../types';
import { BattleController } from './battleView';
import {
  renderCardDetailModalHtml,
  renderDeckCardHtml,
  renderCardFace,
  renderCardMiniHtml,
  renderMysteryCardModalHtml,
} from './cardHtml';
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
  neutral: 'n_captain',
};

const LOBBY_ICONS = {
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

const RUNE_TEXT: Record<EquipCustomRuneId, string> = {
  rune_hp: '체력 +3',
  rune_atk: '공격력 +1',
  rune_mana: '첫 턴 소울 +1',
  rune_regen: '매 턴 회복 +1',
  rune_vamp: '공격 시 회복 +1',
};

/** Rules text of a weapon with its grade bonuses already added in. */
function describeWeapon(w: EquipItemDef): string {
  return [
    w.bonusHp ? `체력 +${w.bonusHp}` : '',
    w.bonusAtk ? `공격력 +${w.bonusAtk}` : '',
    w.onMasterHitBurn ? `공격한 적에게 화상 ${w.onMasterHitBurn}턴` : '',
    w.onMasterHitFreeze ? '공격한 적을 빙결' : '',
    w.onMasterHitPoison ? `공격한 적에게 맹독 ${w.onMasterHitPoison}턴` : '',
    w.onMasterHitLifesteal ? `공격하면 체력 ${w.onMasterHitLifesteal} 회복` : '',
    w.masterWard ? `전투 시작 시 피해 ${w.masterWard} 흡수` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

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

const TYPE_NAMES = { creature: '생물', spell: '마법', trap: '함정', land: '랜드' } as const;

const CODEX_NO_MAP = new Map<string, number>(COLLECTIBLE_CARDS.map((c, i) => [c.id, i + 1]));

const stageMark = (st: StageDef, size: number) =>
  st.guardian
    ? `<img src="./assets/ui/fac_undead.png" width="${size + 5}" height="${size + 5}" alt="" style="image-rendering:pixelated;vertical-align:-3px" />`
    : pxElementIcon(st.el, size);

function renderRivalFullSprite(st: StageDef): string {
  const file = st.guardian ? 'stag' : st.sprite ?? MASTERS[st.masterId].motif.replace('master_', '');
  const nh = SPRITE_HEIGHT[file] ?? 54;
  return `<img class="px-sprite" src="./assets/sprites/${file}.png" alt="${st.name}" draggable="false" style="--nh:${nh};--sp-flip:-1" />`;
}

function formatPackDesc(desc: string): string {
  if (desc.includes('! ')) {
    const [head, tail] = desc.split('! ');
    return `<span class="nw">${head}!</span> <span class="nw">${tail}</span>`;
  }
  return desc.replace(/\([^)]+\)/g, m => `<span class="nw">${m}</span>`);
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

type ScreenId = 'home' | 'stages' | 'skirmish' | 'deck' | 'craft' | 'shop' | 'collection' | 'guide' | 'battle';

export class AppShell {
  private root: HTMLElement;
  private save: SaveData;
  private screen: ScreenId = 'home';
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
  private craftTab: 'random' | 'sell' | 'recipe' = 'random';
  private craftReadyOnly = false;
  private craftFocusCard: string | null = null;
  private randomCraftSlots: string[] = [];
  private craftReveal: { kicker?: string; title: string; subtitle: string; cardId: string; newlyDiscovered?: boolean } | null = null;

  // v3.0 Gem Summon Sanctum & Legal Odds Modal
  private shopTab: 'gem' | 'gold' = 'gem';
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
  private equipRuneOpen = false;

  // v3.0 Missions & 7-Day Attendance Modal
  private missionModalOpen = false;
  private missionSubTab: 'attendance' | 'missions' = 'attendance';
  private day7BossChoice = 'd_demon';

  // v3.0 Phase 2: 7-Region World Map, Stage Briefing & Onboarding
  private worldViewMode: 'world' | 'region' = 'world';
  private selectedRegionId = 'reg_border';
  private briefingStageId: string | null = null;
  private chestInfo: string | null = null;
  /** Region and next gate last scrolled to, so the road only jumps when that changes */
  private pathShown = '';
  private pendingStarterMaster: MasterDef['id'] = 'kain';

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
  private toastMsg = '';

  constructor(root: HTMLElement) {
    this.root = root;
    this.save = loadSave();
    sfx.enabled = this.save.soundOn;
    bgm.enabled = this.save.soundOn;
    this.worldViewMode = isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
    this.render();
    WIDE_BOOK?.addEventListener('change', () => {
      if (this.screen === 'collection') this.render();
    });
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

  private renderToastBanner(msg = this.toastMsg): string {
    if (!msg) return '';
    const isWarn =
      msg.startsWith('🔒') ||
      msg.includes('부족') ||
      msg.includes('실패') ||
      msg.includes('오류') ||
      msg.includes('제한') ||
      msg.includes('먼저') ||
      msg.includes('모두 찼습니다') ||
      msg.includes('없습니다');
    return `<div class="deck-toast-banner ${isWarn ? 'is-warn' : ''}">${msg}</div>`;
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
    if (next === 'deck' || next === 'craft' || next === 'shop' || next === 'skirmish') {
      const gate = getFeatureUnlockStatus(this.save, next);
      if (!gate.unlocked) {
        this.toastMsg = `🔒 ${gate.reqText}`;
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
    if (next === 'stages') {
      this.worldViewMode = isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
      if (!isOnboardingFullyUnlocked(this.save)) this.selectedRegionId = 'reg_border';
    }
    this.modalCardId = null;
    this.mysteryModalCard = null;
    this.briefingStageId = null;
    this.confirmPack = null;
    this.confirmResetSave = false;
    this.packReveal = null;
    this.equipModalOpen = false;
    this.missionModalOpen = false;
    this.oddsModalOpen = false;
    this.craftReveal = null;
    this.craftFocusCard = null;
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

  private launchWorldStageBattle(st: WorldStageDef) {
    const nextInReg = getNextWorldStageInRegion(st.id);
    let playPostVnOnExit = false;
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
          playPostVnOnExit = true;
        }
      },
      customNextStage: nextInReg
        ? () => {
            const proceed = () => {
              this.selectedRegionId = st.regionId;
              this.initiateWorldStage(nextInReg);
            };
            if (playPostVnOnExit && st.postVnId) {
              this.navigate('stages');
              this.worldViewMode = 'region';
              this.selectedRegionId = st.regionId;
              this.render();
              this.playVnScript(st.postVnId, proceed);
            } else {
              proceed();
            }
          }
        : undefined,
      customExit: () => {
        this.navigate('stages');
        this.worldViewMode = st.nodeKind === 'boss' && isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
        this.selectedRegionId = st.regionId;
        this.render();
        if (playPostVnOnExit && st.postVnId) {
          this.playVnScript(st.postVnId);
        }
      },
    });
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
    tutorialGuideStage?: 1 | 2;
    onWorldPostClearCheck?: (firstClearWon: boolean) => void;
    customNextStage?: () => void;
    customExit?: () => void;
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
    const playerEquip = resolveMasterEquipBonus(this.save, deck.masterId);
    let pendingLootChoices: string[] | null = null;
    let pendingLootPicked = false;
    const ensurePendingLootGranted = () => {
      if (pendingLootChoices && pendingLootChoices.length > 0 && !pendingLootPicked) {
        pendingLootPicked = true;
        grantCardsToSave(this.save, [pendingLootChoices[0]]);
      }
    };

    this.screen = 'battle';
    this.root.classList.add('in-battle');
    this.battle = new BattleController(this.root, {
      playerName: MASTERS[deck.masterId].name.split(' ').pop() ?? '플레이어',
      playerMaster: deck.masterId,
      playerDeck: deck.cards,
      playerEquip,
      enemyName: opts.enemyName,
      enemyMaster: opts.enemyMaster,
      enemyDeck: opts.enemyDeck,
      enemyHp: opts.enemyHp,
      enemyManaBonus: opts.enemyManaBonus,
      difficulty: opts.difficulty,
      stage: opts.stage,
      terrain: ws?.terrain,
      isBossStage: ws?.nodeKind === 'boss' || Boolean(opts.guardian),
      tutorialGuideStage: opts.tutorialGuideStage,
      guardian: opts.guardian ?? opts.stage?.guardian,
      enemySprite: opts.enemySprite ?? opts.stage?.sprite,
      hasNextStage: hasNext,
      onPickRewardCard: cardId => {
        pendingLootPicked = true;
        grantCardsToSave(this.save, [cardId]);
      },
      onFinish: ({ won, draw, stage, telemetry }) => {
        let rewardGold = 0;
        let firstClearBonus = 0;
        recordMissionStat(this.save, 'battles', 1);

        if (won) {
          this.save.wins++;
          recordMissionStat(this.save, 'wins', 1);

          if (ws) {
            const firstClear = !this.save.clearedStages.includes(ws.id);
            if (firstClear) this.save.clearedStages.push(ws.id);
            firstClearBonus = firstClear ? ws.firstClearGold : 0;
            // Repeat clear farming dampener: 60% base gold on repeat clears
            const baseGold = firstClear ? ws.rewardGold : Math.max(25, Math.round(ws.rewardGold * 0.6));
            rewardGold = baseGold + firstClearBonus;
            this.save.gold += rewardGold;

            const earnedNow = evaluateStageStars(ws, true, telemetry);
            recordStageStars(this.save, ws.id, earnedNow);

            const loot = rollStageRewardChoices(this.save, ws, firstClear);
            pendingLootChoices = loot.choices;
            pendingLootPicked = false;
            let bossJoinCardId: string | undefined;
            let unlockedEquipName: string | undefined;
            let bossBonusGems: number | undefined;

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

            opts.onWorldPostClearCheck?.(firstClear);
            persistSave(this.save);
            return {
              rewardGold,
              firstClearBonus,
              starsEarned: earnedNow,
              starLabels: ['스테이지 승리', '마스터 HP 50% 이상', ws.star3Rule.label],
              rewardChoices: loot.choices,
              pityTriggered: loot.pityTriggered,
              bossJoinCardId,
              unlockedEquipName,
              bossBonusGems,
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
          }
        } else if (!draw) {
          this.save.losses++;
          rewardGold = 25;
          this.save.gold += rewardGold;
        }
        persistSave(this.save);
        return { rewardGold, firstClearBonus };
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
      onGoShop: getFeatureUnlockStatus(this.save, 'shop').unlocked
        ? () => {
            ensurePendingLootGranted();
            this.navigate('shop');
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
      (Boolean(this.save.freeTenPullAvailable) || gems >= GEM_COST_SINGLE || this.save.gold >= Math.min(...SHOP_PACKS.map(p => p.price)));
    const hasMilestoneDot = hasClaimableMilestone(this.save);
    const hasMissionDot = missionUnlocked && hasClaimableMissionOrAttendance(this.save);
    const hasWorldChestDot = hasClaimableRegionStarChest(this.save);
    const hasCraftDot =
      craftUnlocked &&
      (ARCANE_RECIPES.some(r => getRecipeStatus(this.save, r).canCraft) ||
        autoPickRandomCraft3(this.save).length === 3 ||
        previewBulkSellDuplicates(this.save).totalCards > 0);

    // Next recommended World Region / Stage summary for primary hero banner
    const activeRegion =
      WORLD_REGIONS.find(r => {
        if (!isRegionUnlocked(this.save, r.id).unlocked) return false;
        return r.stages.some(s => !this.save.clearedStages.includes(s.id));
      }) ?? WORLD_REGIONS[WORLD_REGIONS.length - 1];
    const nextWorldStage =
      activeRegion.stages.find(s => !this.save.clearedStages.includes(s.id)) ??
      activeRegion.stages[activeRegion.stages.length - 1];
    const allWorldCleared = WORLD_REGIONS.every(r => r.stages.every(s => this.save.clearedStages.includes(s.id)));

    // What the next few gates open, while the tutorial is still running
    const borderCleared = WORLD_REGIONS[0].stages.filter(st => this.save.clearedStages.includes(st.id)).length;
    const nextUnlock = fullyUnlocked
      ? ''
      : borderCleared < 2
        ? '2관문을 깨면 덱 편성과 꾸미기가 열려요'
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
        <div class="hp-scene" style="--tall:url('./assets/scenes/${m.el}_tall.png');--wide:url('./assets/scenes/${m.el}_wide.png')" aria-hidden="true"></div>

        <header class="hm-top">
          <button class="hm-me" data-nav="deck" title="출전 마스터 및 덱 편성">
            ${renderFaceHtml(m.motif, m.el)}
            <span><strong>${m.name.split(' ').pop()}</strong><small>${deck.name}</small></span>
          </button>
          <div class="hm-wallet">
            <button data-act="goGemShop" aria-label="보석 ${gems.toLocaleString()}개, 소환으로 이동">${pxIcon('gem', 15)}<span>${gems.toLocaleString()}</span></button>
            <button data-act="goGoldShop" aria-label="골드 ${this.save.gold.toLocaleString()}, 상점으로 이동">${pxIcon('gold', 15)}<span>${this.save.gold.toLocaleString()}</span></button>
            <button class="hm-sound" data-act="toggleSound" aria-label="${this.save.soundOn ? '소리 끄기' : '소리 켜기'}">${this.save.soundOn ? LOBBY_ICONS.soundOn : LOBBY_ICONS.soundOff}</button>
          </div>
        </header>

        <section class="hm-stage" aria-label="출전 중인 주인공">
          <h1 class="hm-logo">카드 로드</h1>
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
              <span>${pxIcon(equipUnlocked ? 'crown' : 'lock', 24)}</span>꾸미기
            </button>
          </div>
        </section>

        <section class="hm-play" aria-label="전투 시작">
          ${this.toastMsg ? `<p class="hm-toast" role="status">${this.toastMsg.replace(/[🔒⚡]\s*/gu, '')}</p>` : ''}
          <p class="hm-where">${allWorldCleared ? '모든 지역 정화 완료' : `${activeRegion.name} ${nextWorldStage.stageNo}관문`}<span>${pxIcon('star', 12)} ${totalStars.earned} / ${totalStars.max}</span></p>
          <h2 class="hm-next">${allWorldCleared ? '다시 걷는 카드 로드' : nextWorldStage.name}</h2>
          ${nextUnlock ? `<p class="hm-hint">${nextUnlock} <button data-act="skipOnboarding">건너뛰기</button></p>` : ''}
          <div class="hm-go">
            <button class="hp-go" data-nav="stages">${allWorldCleared ? '월드맵 보기' : this.save.clearedStages.length ? '이어하기' : '스토리 시작하기'}${hasWorldChestDot ? '<i class="hm-dot"></i>' : ''}</button>
            <button class="hm-duel ${skirmishUnlocked ? '' : 'is-locked'}" data-nav="skirmish">자유 대전${skirmishUnlocked ? '' : '<small>5관문 후 열림</small>'}</button>
          </div>
        </section>

        <nav class="hm-nav" aria-label="메뉴">
          ${(
            [
              ['deck', '덱', deckUnlocked, false],
              ['craft', '조합', craftUnlocked, hasCraftDot],
              ['shop', '소환', shopUnlocked, canSummon],
              ['collection', '도감', true, hasMilestoneDot],
              ['guide', '규칙', true, false],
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
          <button class="hp-link" data-nav="home">홈</button>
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
          : `${isNext || kind === '보스' ? `<strong>${x.name}</strong>` : ''}${kind ? `<small>${kind}</small>` : ''}`;
        return `
          <button class="rg-stone kind-${x.nodeKind} ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${open ? '' : 'is-shut'}" style="left:${left.toFixed(1)}%;top:${top}px" data-open-briefing="${x.id}" ${open ? '' : 'disabled'} aria-label="${x.stageNo}관문 ${x.name}${kind ? `, ${kind}` : ''}, ${done ? `통과, 별 ${got}개` : open ? '도전할 수 있음' : '잠김'}">
            <img class="rg-pad" src="./assets/map/stone_${landOf(reg)}.png" alt="" draggable="false" />
            ${done ? '<img class="rg-flag" src="./assets/map/flag.png" alt="" draggable="false" />' : `<span class="rg-foe">${renderRivalFullSprite(x)}</span>`}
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
        <div class="hp-scene" style="--tall:url('./assets/map/${landOf(reg)}.png');--wide:url('./assets/scenes/${reg.sceneKey}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="${reg.name}">
          <div class="hp-top">
            <button class="hp-link" data-act="backToWorldMap">지도</button>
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
          <div class="rg-land" style="background-image:url('./assets/map/${landOf(reg)}.png')" aria-hidden="true"></div>
          <div class="rg-path" data-path-key="${reg.id}:${next?.id ?? 'done'}">
            <div class="rg-road" style="height:${height}px">${trail}${stones}</div>
          </div>
        </section>

        <div class="dk-foot hm-go">
          <button class="hp-go" data-open-briefing="${(next ?? boss).id}">${next ? `${next.stageNo}관문 도전` : '보스와 다시 싸우기'}</button>
          <button class="hm-duel ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? '' : 'is-locked'}" data-nav="deck">덱 바꾸기</button>
        </div>
      </div>
    `;
  }

  /** Before a battle: the rival full screen, what the ground does, stars and loot. */
  private renderStageBriefingModal(): string {
    const st = this.briefingStageId ? getWorldStage(this.briefingStageId) : undefined;
    if (!st || !isWorldStageUnlocked(this.save, st.id)) return '';
    const done = this.save.clearedStages.includes(st.id);
    const got = getStageStarArray(this.save, st.id);
    const ground = TERRAIN_DEFS[st.terrain];
    const deck = getActiveDeck(this.save);
    const deckOk = validateDeck(deck.cards, this.save.collection).ok;
    const reg = getWorldRegion(st.regionId);
    const odds = getStageBandOdds(st)
      .map((pct, i) => (pct > 0 ? `${GRADE_NAMES[GRADES[i]]} ${pct}%` : ''))
      .filter(Boolean)
      .join(', ');
    const giant = (SPRITE_HEIGHT[st.guardian ? 'stag' : (st.sprite ?? '')] ?? 54) > 70;
    const kind = st.nodeKind === 'boss' ? ', 보스' : st.nodeKind === 'elite' ? ', 정예' : '';
    const goals = ['이기기', '체력을 절반 이상 남기고 이기기', st.star3Rule.label];
    const gift =
      !done && st.bossRewardCardId
        ? `<p><b>처음 이기면</b> ${getCard(st.bossRewardCardId).name} (${GRADE_NAMES[gradeOf(st.bossRewardCardId)]})${st.bossRewardEquipId ? `, ${getEquipDef(st.bossRewardEquipId).name}` : ''}${st.bossRewardGems ? `, 보석 ${st.bossRewardGems}개` : ''}</p>`
        : '';

    return `
      <div class="modal-backdrop hero-pick card-room brief-room el-${st.el} ${giant ? 'is-giant' : ''}" role="dialog" aria-modal="true" aria-label="${st.stageNo}관문 ${st.name}">
        <div class="hp-scene" style="--tall:url('./assets/map/${landOf(reg)}.png');--wide:url('./assets/scenes/${reg.sceneKey}_wide.png')" aria-hidden="true"></div>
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
            <div><dt>체력</dt><dd>${st.hp}</dd></div>
            ${st.manaBonus > 0 ? `<div><dt>추가 소울</dt><dd>${st.manaBonus}</dd></div>` : ''}
          </dl>
        </div>
        <div class="hp-copy">
          <p class="hp-role">${reg.name} ${st.stageNo}관문${kind}</p>
          <h2 class="cr-name">${st.name}</h2>
          <p class="cr-desc">${st.quote}</p>
          <div class="cr-notes">
            <ul class="br-goals">${goals.map((text, i) => `<li class="${got[i] ? 'on' : ''}">${pxIcon('star', 13)} ${text}</li>`).join('')}</ul>
            <p><b>${ground.name}</b> ${ground.fullDesc}</p>
            ${st.nodeKind === 'boss' ? '<p><b>보스</b> 체력이 절반 아래로 떨어지면 공격력이 오르고 호위를 불러요</p>' : ''}
            ${gift}
            <p><b>보상</b> ${done ? Math.max(25, Math.round(st.rewardGold * 0.6)) : st.rewardGold + st.firstClearGold}골드, 카드 3장 중 1장 (${odds}${done ? '' : ', 처음엔 한 등급 높게'}). 희귀 이상이 안 나오면 ${STAGE_REWARD_PITY_LIMIT}번째엔 꼭 나와요 (지금 ${this.save.stageRewardPity ?? 0}번)</p>
          </div>
        </div>
        <div class="hp-dock">
          <div class="hm-go">
            <button class="hp-go" data-launch-world-stage="${st.id}" ${deckOk ? '' : 'disabled'}>${deckOk ? '싸우기' : '덱을 먼저 채워 주세요'}</button>
            <button class="hm-duel ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? '' : 'is-locked'}" data-nav="deck">덱 바꾸기<small>${deck.name}</small></button>
          </div>
        </div>
      </div>
    `;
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
        <div class="hp-scene" style="--tall:url('./assets/scenes/${m.el}_tall.png');--wide:url('./assets/scenes/${m.el}_wide.png')" aria-hidden="true"></div>

        <div class="hp-top">
          <button class="hp-link" data-play-vn="prologue">서막 보기</button>
          <button class="hp-link" data-act="skipWithStarterMaster">튜토리얼 건너뛰기</button>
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
          <p class="hp-skill"><b>${pxElementIcon(m.el, 15)} ${m.skillName}</b> ${m.skillDesc.replace(/\)(?=[가-힣])/g, ')&#8288;')}</p>
          <details class="hp-more">
            <summary>능력치와 덱</summary>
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
                return `<button class="hp-face el-${hm.el} ${on ? 'on' : ''}" data-pick-starter="${h.id}" role="tab" aria-selected="${on}">${renderFaceHtml(hm.motif, hm.el, undefined, true)}<span>${shortOf(hm.name)}</span></button>`;
              })
              .join('')}
          </div>
          <button class="hp-go" data-act="confirmStarterMaster">${josa(name, '과', '와')} 시작하기</button>
          <p class="hp-note">주인공은 나중에 언제든 바꿀 수 있어요</p>
        </div>
      </div>
    `;
  }

  /** Item 4: Skirmish — VS Matchup Duel Stage */
  private renderSkirmish(): string {
    const chosen = STAGES[this.skirmishStageIdx];
    const myDeck = getActiveDeck(this.save);
    const myMaster = MASTERS[myDeck.masterId];
    const myEq = resolveMasterEquipBonus(this.save, myDeck.masterId);
    const foeHp = this.skirmishDiff === 'hard' ? 32 : this.skirmishDiff === 'normal' ? 28 : 24;
    const foeMana = this.skirmishDiff === 'hard' ? '+1 보너스' : '기본 마나';
    const rewardGold = this.skirmishDiff === 'hard' ? 140 : this.skirmishDiff === 'normal' ? 95 : 65;
    const sceneKey = chosen.guardian ? 'b_stag' : chosen.el === 'fire' ? 'fire' : chosen.el;

    return `
      <div class="screen skirmish-screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 로비</button>
          <h2>자유 대전</h2>
          <span class="gold-pill">${pxIcon('gold', 13)} ${this.save.gold.toLocaleString()} G</span>
        </div>
        ${this.renderToastBanner()}

        <div class="skirmish-layout">
          <div class="vs-stage-col">
            <div class="vs-duel-stage el-${chosen.el}" style="background-image:url('./assets/scenes/${sceneKey}_wide.png')">
              <div class="vs-stage-shade"></div>

              <div class="vs-fighters">
                <div class="vs-side me el-${myMaster.el}">
                  <div class="vs-pedestal"></div>
                  <div class="vs-sprite-box">
                    ${renderCharacterSpriteHtml(myMaster.motif)}
                  </div>
                  <div class="vs-fighter-tag">
                    <small>PLAYER</small>
                    <strong>${myMaster.name.split(' ').pop()}</strong>
                    <span>HP ${myMaster.hp + myEq.bonusHp} · ATK ${myMaster.atk + myEq.bonusAtk}</span>
                  </div>
                </div>

                <div class="vs-emblem-col">
                  <div class="vs-medallion">VS</div>
                  <div class="vs-telemetry">
                    <span>적 HP <b>${foeHp}</b></span>
                    <span>${foeMana}</span>
                    <span class="vs-gold">${pxIcon('gold', 11)} <b>+${rewardGold}G</b></span>
                  </div>
                </div>

                <div class="vs-side foe el-${chosen.el}">
                  <div class="vs-pedestal"></div>
                  <div class="vs-sprite-box">${renderRivalFullSprite(chosen)}</div>
                  <div class="vs-fighter-tag foe-tag">
                    <small>${chosen.archetype}</small>
                    <strong>${chosen.name}</strong>
                    <span>HP ${foeHp}</span>
                  </div>
                </div>
              </div>

              <div class="vs-quote-bar">"${chosen.quote}"</div>
            </div>
          </div>

          <div class="vs-controls-col">
            <div class="vs-block">
              <div class="vs-block-head">
                <span class="sec-label">상대 라이벌 선택</span>
                <span class="vs-picked-name">${stageMark(chosen, 12)} ${chosen.name}</span>
              </div>
              <div class="vs-roster-grid">
                ${STAGES.map(
                  (st, idx) => `
                  <button class="vs-rival-tile ${idx === this.skirmishStageIdx ? 'on' : ''}" data-pick-rival="${idx}">
                    ${renderFaceHtml(MASTERS[st.masterId].motif, st.el, st.guardian ?? st.sprite)}
                    <span class="vrt-name">${stageMark(st, 10)} ${st.name.split(' ').pop()}</span>
                  </button>`
                ).join('')}
              </div>
            </div>

            <div class="vs-block">
              <div class="vs-block-head">
                <span class="sec-label">난이도 &amp; 승리 보상</span>
              </div>
              <div class="vs-diff-medals">
                ${(
                  [
                    { id: 'easy', label: '쉬움', meta: 'HP 24 · +65G' },
                    { id: 'normal', label: '보통', meta: 'HP 28 · +95G' },
                    { id: 'hard', label: '어려움', meta: 'HP 32 · 마나+1 · +140G' },
                  ] as const
                )
                  .map(
                    d => `
                    <button class="vs-diff-btn ${this.skirmishDiff === d.id ? 'on' : ''}" data-pick-diff="${d.id}">
                      <strong>${d.label}</strong>
                      <small>${d.meta}</small>
                    </button>`
                  )
                  .join('')}
              </div>
            </div>

            <button class="btn gold vs-start-cta" data-act="startSkirmish">
              ${pxIcon('sword', 18)}
              <span>듀얼 개시</span>
            </button>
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
    const short = MIN_DECK_SIZE - deck.cards.length;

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
          ? '누르면 넣고 빼요. 길게 누르면 자세히'
          : short > 0
            ? `${short}장 더 넣어 주세요`
            : check.reason;

    return `
      <div class="screen deck-screen el-${activeMaster.el} ${swapIn ? 'is-swapping' : ''}">
        <div class="hp-scene" style="--tall:url('./assets/scenes/${activeMaster.el}_tall.png');--wide:url('./assets/scenes/${activeMaster.el}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="내 덱">
          <div class="hp-top">
            <button class="hp-link" data-nav="home">홈</button>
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
            <p class="dk-count ${check.ok ? '' : 'is-bad'}"><b>${deck.cards.length}</b> / ${MAX_DECK_SIZE}장</p>
          </div>

          <p class="dk-status ${check.ok && !swapIn ? '' : 'is-bad'}" role="status">${status}</p>

          ${
            this.deckInfoOpen
              ? `<div class="dk-info">
                  <div class="dk-faces" role="group" aria-label="주인공 바꾸기">
                    ${(Object.keys(MASTERS) as MasterDef['id'][])
                      .map(
                        id =>
                          `<button class="hp-face el-${MASTERS[id].el} ${id === deck.masterId ? 'on' : ''}" data-pick-master="${id}" aria-pressed="${id === deck.masterId}">${renderFaceHtml(MASTERS[id].motif, MASTERS[id].el)}<span>${MASTERS[id].name.split(' ').pop()}</span></button>`
                      )
                      .join('')}
                    <div class="dk-curve" role="img" aria-label="비용별 장수: ${curve.map((n, k) => `${k + 1}${k === 5 ? ' 이상' : ''} ${n}장`).join(', ')}">
                      ${curve.map((n, k) => `<span><i style="height:${Math.round((n / peak) * 34)}px"></i>${k + 1}${k === 5 ? '+' : ''}</span>`).join('')}
                    </div>
                  </div>
                  <p>체력 <b>${activeMaster.hp + masterEq.bonusHp}</b>, 공격력 <b>${activeMaster.atk + masterEq.bonusAtk}</b>, ${activeMaster.skillName} (소울 ${effSkillCost})</p>
                  <p>${(Object.keys(TYPE_NAMES) as (keyof typeof TYPE_NAMES)[]).filter(t => typeCounts[t]).map(t => `${TYPE_NAMES[t]} ${typeCounts[t]}`).join(', ') || '빈 덱'}${typeCounts.creature ? ` (${levels.map((n, k) => `Lv.${k + 1} ${n}`).join(', ')})` : ''}</p>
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
            ${shown.map(cell).join('') || '<p class="dk-none">조건에 맞는 카드가 없어요</p>'}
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
  private renderShop(): string {
    const pr = this.packReveal;
    const displayedGold = this.save.gold - (pr && pr.stage !== 'summary' ? pr.refundGold : 0);
    const gems = this.save.gems ?? 0;
    const pity = this.save.pityUrCount ?? 0;
    const pityPct = Math.min(100, Math.round((pity / UR_PITY_LIMIT) * 100));
    const freeTen = Boolean(this.save.freeTenPullAvailable);

    const pickupDef = PICKUP_UR_BOSSES.find(p => p.cardId === this.gemPickupUrId) ?? PICKUP_UR_BOSSES[0];
    const bannerCoverId =
      this.gemBannerKind === 'pickup'
        ? pickupDef.cardId
        : this.gemBannerKind === 'element'
          ? PACK_COVER[this.gemBannerEl]
          : 'l_valkyrie';
    const bannerCoverCard = getCard(bannerCoverId);
    const bannerTitle =
      this.gemBannerKind === 'pickup'
        ? pickupDef.title
        : this.gemBannerKind === 'element'
          ? `${ELEMENTS[this.gemBannerEl].name} 성좌 선택 소환`
          : '만상의 성좌 일반 소환';
    const bannerDesc =
      this.gemBannerKind === 'pickup'
        ? `${pickupDef.subtitle} · 직접 홀로그램 포일 등급 출현!`
        : this.gemBannerKind === 'element'
          ? `${ELEMENTS[this.gemBannerEl].name} 속성 및 중립 카드만 집중 소환됩니다!`
          : '60종 전 도감 카드 & 5단계 홀로그램 포일이 출현하는 표준 성좌 소환';

    const gemTabHtml = `
      <div class="gem-sanctum-wrap">
        <div class="rpg-panel summon-pity-bar">
          <div class="spb-top">
            <div class="spb-copy">
              <span class="spb-kicker">ANCIENT UR PITY · 고대 보스 확정 천장</span>
              <strong><b>${pity}</b> / ${UR_PITY_LIMIT}회 <small>(${UR_PITY_LIMIT - pity}회 내 태생 UR 100% 확정)</small></strong>
            </div>
            <button class="btn small ghost odds-info-btn" data-act="openOddsModal">ⓘ 확률 정보 공개</button>
          </div>
          <div class="spb-track"><i style="width:${pityPct}%"></i></div>
        </div>

        <div class="summon-banner-tabs">
          <button class="sbt-btn ${this.gemBannerKind === 'standard' ? 'on' : ''}" data-gem-banner="standard">
            <strong>✦ 일반 성좌 소환</strong>
            <small>전 속성 표준 풀</small>
          </button>
          <button class="sbt-btn ${this.gemBannerKind === 'element' ? 'on' : ''}" data-gem-banner="element">
            <strong>${pxElementIcon(this.gemBannerEl, 12)} 속성 선택 소환</strong>
            <small>원하는 속성 집중</small>
          </button>
          <button class="sbt-btn ${this.gemBannerKind === 'pickup' ? 'on' : ''}" data-gem-banner="pickup">
            <strong>👑 기간 픽업 소환</strong>
            <small>픽업 UR 50% 집중</small>
          </button>
        </div>

        ${
          this.gemBannerKind === 'element'
            ? `<div class="summon-sub-strip">
                ${(['fire', 'water', 'forest', 'light', 'dark'] as const)
                  .map(
                    el => `<button class="chip ${this.gemBannerEl === el ? 'on' : ''}" data-gem-el="${el}">
                      ${pxElementIcon(el, 12)} ${ELEMENTS[el].name} 성좌
                    </button>`
                  )
                  .join('')}
              </div>`
            : this.gemBannerKind === 'pickup'
              ? `<div class="summon-sub-strip">
                  ${PICKUP_UR_BOSSES.map(p => {
                    const c = getCard(p.cardId);
                    return `<button class="chip ${this.gemPickupUrId === p.cardId ? 'on' : ''}" data-gem-pickup="${p.cardId}">
                      ${pxElementIcon(c.el, 11)} ${c.name}
                    </button>`;
                  }).join('')}
                </div>`
              : ''
        }

        <div class="rpg-panel gem-altar-stage el-${bannerCoverCard.el}">
          <div class="gas-visual">
            <div class="gas-halo" aria-hidden="true"></div>
            <img class="gas-monster" src="${creaturePopoutImage(bannerCoverCard.motif)}" alt="${bannerCoverCard.name}" draggable="false" />
            <button class="gas-inspect-pill" data-inspect-card="${withGrade(bannerCoverId, 5)}">👑 대표 카드 전설 미리보기</button>
          </div>

          <div class="gas-info">
            <div class="gas-badges">
              <span class="dc-pill rar-tag">${this.gemBannerKind === 'pickup' ? 'RATE UP · 50% UR' : this.gemBannerKind === 'element' ? 'ELEMENT FOCUS' : 'STANDARD SANCTUM'}</span>
              <span class="dc-pill">포일 보너스 0.5%~70%</span>
            </div>
            <h3 class="gas-title">${bannerTitle}</h3>
            <p class="gas-desc">${bannerDesc}</p>

            <div class="gas-guarantees">
              <span>✦ <b>10회 소환 특전</b>: 10번째 슬롯 <b>SR 이상 100%</b> + <b>희귀~전설 홀로그램 포일 100%</b> 확정</span>
              <span>✦ <b>여분 카드 활용</b>: 3장 초과 획득 카드는 보관되어 <b>3장 랜덤 조합</b> 및 <b>골드 판매</b>에 사용됩니다</span>
            </div>

            <div class="gas-cta-row">
              <button
                class="btn ghost gas-pull-btn"
                data-act="gemSummon1"
                ${gems < GEM_COST_SINGLE ? 'disabled' : ''}
              >
                <span class="gpb-main">1회 소환</span>
                <span class="gpb-cost">${pxIcon('gem', 12)} ${GEM_COST_SINGLE}</span>
              </button>

              <button
                class="btn gold gas-pull-btn is-ten ${freeTen ? 'is-free' : ''}"
                data-act="gemSummon10"
                ${!freeTen && gems < GEM_COST_TEN ? 'disabled' : ''}
              >
                <span class="gpb-main">${freeTen ? '🎁 첫 10회 무료 소환!' : '10회 연속 소환 (-10%)'}</span>
                <span class="gpb-cost">${freeTen ? 'FREE · SR+ 확정' : `${pxIcon('gem', 12)} ${GEM_COST_TEN} · SR+ 확정`}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const plat = getPlatformStatus();
    const remGemsAd = getRemainingDailyAdCount(this.save, 'gems');
    const remPullAd = getRemainingDailyAdCount(this.save, 'freePull');
    const remDoubleAd = getRemainingDailyAdCount(this.save, 'doubleReward');
    const remReviveAd = getRemainingDailyAdCount(this.save, 'revive');
    const usedGemsAd = DAILY_AD_LIMITS.gems.maxPerDay - remGemsAd;
    const usedPullAd = DAILY_AD_LIMITS.freePull.maxPerDay - remPullAd;
    const checksumOk = verifySaveChecksum(this.save).valid;

    const goldAndPlatformHtml = `
      <div class="shop-arcane-banner">
        <span class="sab-gem">✦</span>
        <span>골드로 개봉하는 클래식 부스터 파우치 · 여분은 연성 제단에서 조합/판매</span>
        <button class="sab-craft-link" data-nav="craft">⚗ 연성 제단 ▸</button>
      </div>

      <div class="booster-grid">
        ${SHOP_PACKS.map(pk => {
          const coverKey = pk.element ?? (pk.guaranteedRarity === 'SR' ? 'royal' : 'basic');
          const coverId = PACK_COVER[coverKey] ?? 'f_knight';
          const coverCard = getCard(coverId);
          const isRoyal = pk.guaranteedRarity === 'SR';
          const ribbonTxt = isRoyal ? '희귀+ 확정' : pk.element ? `${ELEMENTS[pk.element].name} 봉인` : '고급+ 확정';
          const confirming = this.confirmPack === pk.id;

          return `
            <div class="booster-pack foil-pouch ${pk.element ? `el-${pk.element}` : isRoyal ? 'is-royal' : 'is-basic'} ${confirming ? 'confirming' : ''}">
              <div class="fp-back-glow" aria-hidden="true"></div>
              <div class="fp-pouch-wrap" data-buy-pack="${pk.id}">
                <div class="fp-header-seal" aria-hidden="true">
                  <span class="fp-hang-hole"></span>
                </div>
                <div class="fp-tear-line" aria-hidden="true">
                  <i class="fp-notch l"></i>
                  <span class="fp-cut-dashes"></span>
                  <i class="fp-notch r"></i>
                </div>
                <div class="bp-body fp-belly">
                  <img class="bp-backdrop" src="${cardImage({ id: coverId })}" alt="" draggable="false" />
                  <div class="bp-aura"></div>
                  <div class="fp-foil-creases" aria-hidden="true"></div>
                  <div class="bp-foil-sheen" aria-hidden="true"></div>
                  <div class="bp-top-row">
                    <span class="bp-ribbon ${isRoyal ? 'sr' : ''}">${ribbonTxt}</span>
                    <span class="fp-wax-seal">${pk.count}장</span>
                  </div>
                  <div class="bp-figure">
                    <img class="bp-monster" src="${creaturePopoutImage(coverCard.motif)}" alt="${pk.name}" draggable="false" />
                  </div>
                  <div class="bp-info fp-sash-wrap">
                    <div class="fp-sash"><strong class="bp-name">${pk.name}</strong></div>
                    <small class="bp-desc">${formatPackDesc(pk.desc)}</small>
                  </div>
                </div>
                <div class="fp-footer-seal" aria-hidden="true"></div>
              </div>
              <button
                class="btn small ${confirming ? 'red' : 'gold'} bp-buy-btn"
                data-buy-pack="${pk.id}"
                ${this.save.gold < pk.price ? 'disabled' : ''}
              >
                ${confirming ? `${pk.price}G 구매 확정` : `${pxIcon('gold', 11)} ${pk.price} G`}
              </button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="platform-slots-grid">
        <section class="rpg-panel plat-card">
          <div class="plat-head">
            <strong>🎁 성좌 일일 무료 보급소</strong>
            <span class="plat-tag">${plat.admobReady ? '광고 보급 활성' : '매일 자정 초기화'}</span>
          </div>
          <div class="plat-list">
            <div class="plat-row">
              <span>${DAILY_AD_LIMITS.gems.label} <small>(${DAILY_AD_LIMITS.gems.rewardDesc})</small></span>
              <span class="plat-row-right">
                <b>${usedGemsAd}/${DAILY_AD_LIMITS.gems.maxPerDay}</b>
                <button class="btn small ${remGemsAd > 0 ? 'gold' : 'ghost'} plat-ad-preview-btn" data-claim-ad="gems" ${remGemsAd <= 0 ? 'disabled' : ''}>
                  ${remGemsAd > 0 ? '+20 💎 받기' : '오늘 완료'}
                </button>
              </span>
            </div>
            <div class="plat-row">
              <span>${DAILY_AD_LIMITS.freePull.label} <small>(${DAILY_AD_LIMITS.freePull.rewardDesc})</small></span>
              <span class="plat-row-right">
                <b>${usedPullAd}/${DAILY_AD_LIMITS.freePull.maxPerDay}</b>
                <button class="btn small ${remPullAd > 0 ? 'gold' : 'ghost'} plat-ad-preview-btn" data-claim-ad="freePull" ${remPullAd <= 0 ? 'disabled' : ''}>
                  ${remPullAd > 0 ? '무료 1회 소환' : '오늘 완료'}
                </button>
              </span>
            </div>
            <div class="plat-row">
              <span>${DAILY_AD_LIMITS.doubleReward.label} <small>(승리 정산 시 선택)</small></span>
              <span class="plat-row-right"><b>잔여 ${remDoubleAd}/${DAILY_AD_LIMITS.doubleReward.maxPerDay}</b></span>
            </div>
            <div class="plat-row">
              <span>${DAILY_AD_LIMITS.revive.label} <small>(전투 패배 시 선택)</small></span>
              <span class="plat-row-right"><b>잔여 ${remReviveAd}/${DAILY_AD_LIMITS.revive.maxPerDay}</b></span>
            </div>
          </div>
        </section>

        <section class="rpg-panel plat-card">
          <div class="plat-head">
            <strong>💎 성좌 보석 패키지 안내</strong>
            <span class="plat-tag">${plat.billingReady ? '스토어 연결됨' : '정식 스토어 예정'}</span>
          </div>
          <div class="plat-list">
            ${GEM_STORE_CATALOG.map(
              sku => `<div class="plat-row">
                <span>${pxIcon('gem', 11)} <b>${sku.name}</b> (${sku.gems.toLocaleString()}💎 · ${sku.bonusLabel})</span>
                <em class="plat-soon">${sku.priceDisplay}</em>
              </div>`
            ).join('')}
          </div>
        </section>

        <section class="rpg-panel plat-card plat-wide">
          <div class="plat-head">
            <strong>☁ 세이브 백업 &amp; 데이터 관리</strong>
            <span class="plat-tag ${checksumOk ? 'ok' : ''}">${checksumOk ? '무결성 서명 활성 ✓' : '재검증'}</span>
          </div>
          <small class="plat-note">로컬 세이브 위변조 방지 서명(<code>${(this.save.saveChecksum ?? '').slice(0, 16)}…</code>)이 자동 적용 중입니다. 기기 이전용 암호화 백업 코드를 발급하거나 데이터를 초기화할 수 있습니다.</small>
          <div class="backup-controls">
            <button class="btn small ghost" data-act="exportBackupCode">📋 백업 코드 발급</button>
            <input class="backup-input" id="backup-code-input" type="text" placeholder="CR3_ 백업 코드 붙여넣기" value="${this.exportedBackupCode}" />
            <button class="btn small gold" data-act="importBackupCode">📥 코드 복원</button>
          </div>
          <div class="reset-danger-row">
            <small class="plat-note">${this.confirmResetSave ? '⚠ 모든 카드·재화·진행도가 초기 상태로 리셋됩니다. 초기화 전 백업 코드 발급을 권장합니다.' : '처음부터 새 여정을 시작하려면 데이터 초기화를 사용할 수 있습니다.'}</small>
            <div class="rc3-quick-btns">
              ${
                this.confirmResetSave
                  ? `<button class="btn small ghost" data-act="cancelResetSave">취소</button>
                     <button class="btn small red" data-act="confirmResetSave">⚠ 초기화 확정</button>`
                  : `<button class="btn small ghost" data-act="askResetSave">🔄 데이터 초기화</button>`
              }
            </div>
          </div>
        </section>
      </div>
    `;

    return `
      <div class="screen shop-screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 로비</button>
          <h2>소환 성소</h2>
          <div class="dual-currency-bar">
            <span class="gem-pill">${pxIcon('gem', 12)} ${gems.toLocaleString()}</span>
            <span class="gold-pill">${pxIcon('gold', 12)} ${displayedGold.toLocaleString()} G</span>
          </div>
        </div>

        <div class="craft-mode-tabs">
          <button class="craft-mode-tab ${this.shopTab === 'gem' ? 'on' : ''}" data-shop-tab="gem">
            <span>${pxIcon('gem', 13)} 성좌 보석 소환</span>
            <b>${freeTen ? '첫10연 무료!' : `천장 ${pity}/${UR_PITY_LIMIT}`}</b>
          </button>
          <button class="craft-mode-tab ${this.shopTab === 'gold' ? 'on' : ''}" data-shop-tab="gold">
            <span>${pxIcon('gold', 13)} 골드 팩 &amp; 보급소</span>
            <b>부스터 · 백업</b>
          </button>
        </div>

        ${this.renderToastBanner()}
        ${this.shopTab === 'gem' ? gemTabHtml : goldAndPlatformHtml}
      </div>
      ${this.renderPackOpeningModal()}
    `;
  }

  private renderPackOpeningModal(): string {
    const pr = this.packReveal;
    if (!pr) return '';
    const coverCard = getCard(pr.coverId);
    const maxGrade = Math.max(...pr.cards.map(gradeOf));
    const hasUR = pr.cards.some(id => getCard(id).rarity === 'UR');
    const auraTier = maxGrade >= 5 ? 'mythic' : maxGrade === 4 ? 'heroic' : hasUR ? 'boss' : 'rare';
    const currentPack = SHOP_PACKS.find(p => p.id === pr.packId);
    const motesHtml = `<div class="gt-motes" aria-hidden="true">${Array.from({ length: 10 }, (_, k) => `<i style="--mx:${10 + ((k * 19) % 80)}%;--md:${(k * 0.37).toFixed(2)}s;--mt:${(3.2 + (k % 4) * 0.55).toFixed(2)}s"></i>`).join('')}</div>`;

    if (pr.stage === 'sealed') {
      const auraHint =
        auraTier === 'mythic'
          ? '★ 봉인 틈새로 전설빛 무지개 성좌가 요동칩니다!'
          : auraTier === 'heroic'
            ? '✦ 봉인 틈새로 영웅 자수정 번개가 새어 나옵니다!'
            : auraTier === 'boss'
              ? '🔥 봉인 틈새로 고대 보스의 심연 열기가 뿜어져 나옵니다!'
              : '✦ 봉인된 소울 에너지가 공명하고 있습니다';

      return `
        <div class="modal-backdrop gacha-backdrop">
          <div class="gacha-theater stage-sealed aura-${auraTier} ${pr.packEl ? `el-${pr.packEl}` : pr.isRoyal ? 'is-royal' : ''} ${pr.slashing ? 'is-slashing' : ''}" data-modal-body="1">
            <div class="gt-godrays" aria-hidden="true"></div>
            ${motesHtml}
            <div class="gt-head">
              <span class="gt-kicker">${pr.pityTriggered ? '★ 60회 UR 확정 천장 발동! ★' : auraHint}</span>
              <h2 class="gt-title">${pr.packName}</h2>
            </div>

            <div class="gacha-pouch-stage">
              <div class="gacha-pouch" data-slash-pouch="1" role="button" tabindex="0" aria-label="${pr.packName} 드래그 또는 터치하여 개봉">
                <div class="gp-seam-leak" aria-hidden="true"></div>
                <div class="gp-top-cap">
                  <div class="fp-header-seal"><span class="fp-hang-hole"></span></div>
                </div>
                <div class="gp-slash-track">
                  <i class="fp-notch l"></i>
                  <span class="gp-slash-guide">✂ 좌우로 그어 개봉 · TAP</span>
                  <div class="gp-slash-beam" aria-hidden="true"></div>
                  <i class="fp-notch r"></i>
                </div>
                <div class="gp-lower-bag">
                  <img class="bp-backdrop" src="${cardImage({ id: pr.coverId })}" alt="" draggable="false" />
                  <div class="bp-aura"></div>
                  <div class="fp-foil-creases" aria-hidden="true"></div>
                  <div class="bp-foil-sheen" aria-hidden="true"></div>
                  <div class="gp-monster-wrap">
                    <img class="bp-monster" src="${creaturePopoutImage(coverCard.motif)}" alt="" draggable="false" />
                  </div>
                  <div class="gp-sash"><strong>${pr.packName}</strong><span>봉인된 카드 ${pr.cards.length}장</span></div>
                </div>
                <div class="fp-footer-seal" aria-hidden="true"></div>
                <div class="gp-burst-flash" aria-hidden="true"></div>
              </div>
            </div>

            <div class="gt-foot">
              <button class="btn gold gacha-slash-btn" data-act="slashOpenPack">✂ 슬래시 개봉!</button>
              <button class="btn small ghost" data-act="skipToPackSummary">즉시 전체 공개 ▸</button>
            </div>
          </div>
        </div>
      `;
    }

    if (pr.stage === 'spotlight') {
      const cid = pr.cards[pr.spotIdx];
      const c = getCard(cid);
      const g = gradeOf(cid);
      const isNew = pr.newCards.includes(cid);
      const isUnlockedMystery = pr.newlyDiscovered.includes(baseId(cid));
      const isMythic = g === 5;
      const isHeroic = g === 4;
      const isRare = g === 3;
      const isAncientBoss = g <= 2 && c.rarity === 'UR';
      const tierCls = isMythic
        ? 'tier-mythic'
        : isHeroic
          ? 'tier-heroic'
          : isRare
            ? 'tier-rare'
            : isAncientBoss
              ? 'tier-boss'
              : g === 2
                ? 'tier-uncommon'
                : 'tier-normal';
      const spotAura = isMythic ? 'aura-mythic' : isHeroic ? 'aura-heroic' : isAncientBoss ? 'aura-boss' : 'aura-rare';
      const bannerLabel = isMythic
        ? '★ MYTHIC LEGEND · 전설 등급 강림! ★'
        : isHeroic
          ? '✦ HEROIC · 영웅 등급 출현! ✦'
          : isRare
            ? '◆ RARE · 희귀 등급 획득! ◆'
            : isAncientBoss
              ? '🔥 ANCIENT BOSS · 고대 보스 출현!'
              : g === 2
                ? '◇ UNCOMMON · 고급 등급 획득'
                : '일반 등급 획득';

      const stepPips = pr.cards
        .map((id, idx) => `<i class="${idx < pr.spotIdx ? `done g${gradeOf(id)}` : idx === pr.spotIdx ? `cur g${g}` : ''}"></i>`)
        .join('');

      const starParticles = isMythic
        ? `<div class="mythic-star-fountain" aria-hidden="true">${Array.from({ length: 12 }, (_, k) => `<i style="--ang:${k * 30}deg;--d:${(k % 3) * 0.06}s">✦</i>`).join('')}</div><div class="mythic-blackout-flash" aria-hidden="true"></div>`
        : isAncientBoss || isHeroic
          ? `<div class="mythic-star-fountain" aria-hidden="true">${Array.from({ length: 8 }, (_, k) => `<i style="--ang:${k * 45}deg;--d:${(k % 2) * 0.05}s">✦</i>`).join('')}</div>`
          : '';

      return `
        <div class="modal-backdrop gacha-backdrop">
          <div class="gacha-theater stage-spotlight ${spotAura} ${tierCls} el-${c.el} g${g}" data-modal-body="1">
            <div class="gt-godrays" aria-hidden="true"></div>
            ${motesHtml}
            <div class="spot-topbar">
              <div class="spot-steps">${stepPips}</div>
              <span class="spot-count">${pr.spotIdx + 1} / ${pr.cards.length}</span>
              <button class="btn small ghost" data-act="skipToPackSummary">모두 공개 ▸</button>
            </div>

            <div class="spotlight-arena" data-act="nextSpotCard" title="터치하여 다음 카드 공개">
              ${starParticles}
              <div class="shock-ring" aria-hidden="true"></div>
              <div class="spot-tier-banner">${bannerLabel}</div>
              <div class="spotlight-card-wrap">
                ${renderCardFace(c)}
                ${isUnlockedMystery ? `<span class="spot-new-stamp">🔓 봉인 해제!</span>` : isNew ? `<span class="spot-new-stamp">새 등급!</span>` : ''}
              </div>
              <div class="spot-card-caption">
                <strong>${c.name} <em class="g${g}">[${GRADE_NAMES[g]}]</em></strong>
                <small>${c.desc}</small>
              </div>
            </div>

            <div class="spot-actions">
              <button class="btn ghost" data-inspect-card="${cid}">상세 보기</button>
              <button class="btn gold" data-act="nextSpotCard">
                ${pr.spotIdx < pr.cards.length - 1 ? `다음 카드 (${pr.spotIdx + 1}/${pr.cards.length}) ▸` : `${pr.cards.length}장 전체 요약 ▸`}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    const canReopenGold = Boolean(currentPack && this.save.gold >= currentPack.price);
    const gemReplayCost = pr.gemReplay ? (pr.gemReplay.count === 10 ? GEM_COST_TEN : GEM_COST_SINGLE) : 0;
    const canReopenGem = Boolean(pr.gemReplay && (this.save.gems ?? 0) >= gemReplayCost);

    return `
      <div class="modal-backdrop gacha-backdrop">
        <div class="rpg-panel pack-modal stage-summary ${pr.cards.length >= 10 ? 'is-ten-summary' : ''}" data-modal-body="1">
          <div class="pm-kicker">SUMMON OPENING SUMMARY</div>
          <h2>${pr.packName} 결과 (${pr.cards.length}장)</h2>
          <div class="note">카드를 클릭하면 상세 능력과 ★잠금 보호를 설정할 수 있습니다</div>
          <div class="pack-reveal-grid ${pr.cards.length >= 10 ? 'grid-10' : ''}">
            ${pr.cards
              .map((id, i) => {
                const g = gradeOf(id);
                const unlockedMystery = pr.newlyDiscovered.includes(baseId(id));
                const isNew = pr.newCards.includes(id);
                const newTxt = unlockedMystery ? ' · 🔓NEW' : isNew ? ' · 새 등급' : '';
                return `
                  <div class="reveal-slot" data-inspect-card="${id}" style="animation-delay:${i * 0.04}s">
                    <div class="reveal-card reveal-g${g} fresh">${renderCardMiniHtml(id)}</div>
                    <div class="reveal-tag g${g}">${GRADE_NAMES[g]}${newTxt}</div>
                  </div>
                `;
              })
              .join('')}
          </div>
          ${
            pr.newlyDiscovered.length > 0
              ? `<div class="grade-gains" style="margin-bottom:10px;">🔓 도감 미발견 봉인 해제 ${pr.newlyDiscovered.length}종 달성!</div>`
              : ''
          }
          <div class="pm-summary-btns">
            ${
              canReopenGem && pr.gemReplay
                ? `<button class="btn gold" data-act="replayGemSummon">✦ ${pr.gemReplay.count}회 다시 소환 (${gemReplayCost} 💎)</button>`
                : canReopenGold && currentPack
                  ? `<button class="btn gold" data-reopen-pack="${currentPack.id}">✦ 한 팩 더 개봉 (${currentPack.price} G)</button>`
                  : ''
            }
            <button class="btn ${canReopenGem || canReopenGold ? 'ghost' : 'gold'}" data-close-pack="1">확인</button>
          </div>
        </div>
      </div>
    `;
  }

  /** v3.0 Module 5: Synthesis Altar — 3-Card Random Synthesis + Duplicate Sell Shop + Special Recipes */
  private renderCraft(): string {
    const usedInSlots: Record<string, number> = {};
    this.randomCraftSlots = this.randomCraftSlots.filter(id => {
      const sp = getUnlockedSpareCount(this.save, id);
      const cur = usedInSlots[id] ?? 0;
      if (cur < sp) {
        usedInSlots[id] = cur + 1;
        return true;
      }
      return false;
    });

    const recipeStatuses = ARCANE_RECIPES.map(r => getRecipeStatus(this.save, r));
    const readyRecipesCount = recipeStatuses.filter(s => s.canCraft).length;
    const bulkPlan = previewBulkSellDuplicates(this.save);
    const pityCount = this.save.craftPityCount ?? 0;
    const pityPct = Math.min(100, Math.round((pityCount / CRAFT_PITY_LIMIT) * 100));

    const rcPreview = previewRandomCraft3(this.save, this.randomCraftSlots);
    const spareCandidates = COLLECTIBLE_CARDS.flatMap(base =>
      GRADES.map(g => {
        const id = withGrade(base.id, g);
        const owned = this.save.collection[id] ?? 0;
        const unlockedSpare = getUnlockedSpareCount(this.save, id);
        const slotted = usedInSlots[id] ?? 0;
        const remSpare = Math.max(0, unlockedSpare - slotted);
        return { id, card: getCard(id), grade: g, owned, unlockedSpare, slotted, remSpare };
      }).filter(x => x.unlockedSpare > 0 && (this.elFilter === 'all' || x.card.el === this.elFilter))
    ).sort((a, b) => a.grade - b.grade || b.unlockedSpare - a.unlockedSpare);

    const slotsHtml = [0, 1, 2]
      .map(idx => {
        const cid = this.randomCraftSlots[idx];
        if (!cid) {
          return `
            <div class="rc3-slot empty">
              <span class="rc3-num">SLOT ${idx + 1}</span>
              <i class="rc3-plus">+</i>
              <small>여분 재료 선택</small>
            </div>
          `;
        }
        return `
          <div class="rc3-slot filled g${gradeOf(cid)}" data-rc-unslot="${idx}" title="탭하여 슬롯에서 제외">
            ${renderCardMiniHtml(cid, { badge: GRADE_NAMES[gradeOf(cid)] })}
            <span class="rc3-rem">✕</span>
          </div>
        `;
      })
      .join('');

    const randomTabHtml = `
      <div class="rc3-workspace">
        <div class="rpg-panel rc3-altar-panel">
          <div class="spb-top">
            <div class="spb-copy">
              <span class="spb-kicker">GRADE-UP PITY · 동일 등급 등급업 천장</span>
              <strong><b>${pityCount}</b> / ${CRAFT_PITY_LIMIT}회 <small>(10회 미승급 누적 시 다음 동일등급 조합 G+1 100% 확정)</small></strong>
            </div>
            <div class="rc3-quick-btns">
              <button class="btn small ghost" data-act="autoPickRandomCraft">⚡ 여분 자동 선택</button>
              ${this.randomCraftSlots.length > 0 ? `<button class="btn small ghost" data-act="clearRandomCraft">초기화</button>` : ''}
            </div>
          </div>
          <div class="spb-track"><i style="width:${pityPct}%"></i></div>

          <div class="rc3-circle-stage">
            ${slotsHtml}
          </div>

          <div class="rc3-preview-box">
            ${
              rcPreview.validCount
                ? `
                  <div class="rc3-odds-row">
                    ${rcPreview.odds
                      .map(o => `<span class="rc3-odd-pill g${o.grade}">${GRADE_NAMES[o.grade]} <b>${o.pct}%</b></span>`)
                      .join('')}
                  </div>
                  ${
                    rcPreview.bonuses.length > 0
                      ? `<div class="rc3-bonuses">${rcPreview.bonuses.map(b => `<span>${b}</span>`).join('')}</div>`
                      : `<div class="rc3-rule-hint">무작위 도감 카드 출현 (동일 이름 3장 투입 시 해당 카드 고정 · 동일 속성 3장 투입 시 속성 고정!)</div>`
                  }
                  ${!rcPreview.canExecute && rcPreview.reason ? `<div class="rc3-err">${rcPreview.reason}</div>` : ''}
                  <button class="btn gold rc3-exec-btn" data-act="execRandomCraft" ${rcPreview.canExecute ? '' : 'disabled'}>
                    🎲 3장 랜덤 조합 연성 (${pxIcon('gold', 12)} ${rcPreview.goldCost} G)
                  </button>
                `
                : `
                  <div class="rc3-guide-chips">
                    <span><b>동일 등급 3장</b> 유지 55% · <b>+1등급 40%</b> · <b>+2등급 5%</b></span>
                    <span><b>동일 이름 3장</b> 해당 카드 종류 100% 고정 승급 도전</span>
                    <span><b>동일 속성 3장</b> 해당 속성 출현 고정 · <b>전설 3장</b> 다른 전설 재연성</span>
                  </div>
                `
            }
          </div>
        </div>

        <div class="sec-label">투입 가능한 여분 카드 (3개 덱 편성분 &amp; ★잠금 카드 자동 제외)</div>
        ${
          spareCandidates.length > 0
            ? `<div class="card-grid rc3-spare-grid">
                ${spareCandidates
                  .map(
                    item => `
                    <div class="deck-cell ${item.remSpare === 0 ? 'maxed' : ''} ${item.slotted > 0 ? 'in-deck' : ''}" data-rc-pick="${item.id}">
                      ${renderCardMiniHtml(item.id, {
                        playable: item.remSpare > 0,
                        badge: item.slotted > 0 ? `투입 ${item.slotted}/${item.unlockedSpare}` : `여분 ${item.unlockedSpare}장`,
                      })}
                      <button class="card-info-pin" data-inspect-card="${item.id}" aria-label="${item.card.name} 상세">${LOBBY_ICONS.info}</button>
                    </div>`
                  )
                  .join('')}
              </div>`
            : `<div class="rpg-panel craft-empty">선택한 속성에 투입 가능한 여분 카드가 없습니다. 소환 성소에서 카드를 획득해 보세요!</div>`
        }
      </div>
    `;

    const sellCandidates = COLLECTIBLE_CARDS.flatMap(base =>
      GRADES.map(g => {
        const id = withGrade(base.id, g);
        const owned = this.save.collection[id] ?? 0;
        const spare = getSpareCount(this.save, id);
        const locked = isCardLocked(this.save, id);
        return { id, card: getCard(id), grade: g, owned, spare, locked, unitPrice: getCardSellPrice(id) };
      }).filter(x => x.owned > 0 && (x.spare > 0 || x.locked) && (this.elFilter === 'all' || x.card.el === this.elFilter))
    ).sort((a, b) => b.spare - a.spare || a.grade - b.grade);

    const sellTabHtml = `
      <div class="sell-workspace">
        <div class="rpg-panel bulk-sell-banner">
          <div class="bsb-copy">
            <span class="spb-kicker">SAFE DUPLICATE LIQUIDATION · 초과분 안전 정산</span>
            <strong>3장 초과 중복 카드 일괄 판매 <small>(높은 등급 우선 보존 · UR은 1장 보존)</small></strong>
            <small>🛡 3개 저장 덱 편성 카드 · 전설 등급 카드 · ★잠금 보호 카드는 일괄 판매에서 100% 자동 제외됩니다</small>
          </div>
          <button class="btn gold bsb-cta" data-act="execBulkSell" ${bulkPlan.totalCards > 0 ? '' : 'disabled'}>
            ${pxIcon('gold', 13)}
            <span>${bulkPlan.totalCards > 0 ? `초과분 ${bulkPlan.totalCards}장 일괄 판매 (+${bulkPlan.totalGold.toLocaleString()} G)` : '일괄 판매할 3장 초과분 없음'}</span>
          </button>
        </div>

        <div class="sec-label">개별 여분 판매 &amp; ★잠금 보호 설정</div>
        ${
          sellCandidates.length > 0
            ? `<div class="card-grid sell-card-grid">
                ${sellCandidates
                  .map(
                    item => `
                    <div class="sell-cell ${item.locked ? 'is-locked-card' : ''}">
                      <div class="sell-card-wrap" data-inspect-card="${item.id}">
                        ${renderCardMiniHtml(item.id, { playable: !item.locked && item.spare > 0, badge: `여분 ${item.spare}/${item.owned}` })}
                        <button class="card-lock-toggle ${item.locked ? 'on' : ''}" data-toggle-lock="${item.id}" title="${item.locked ? '잠금 해제' : '잠금 보호'}">${item.locked ? '★' : '☆'}</button>
                      </div>
                      <button
                        class="btn small ${item.locked ? 'ghost' : 'gold'} sell-one-btn"
                        data-sell-card="${item.id}"
                        ${item.locked || item.spare <= 0 ? 'disabled' : ''}
                      >
                        ${item.locked ? '★ 잠금 보호' : `+${item.unitPrice} G 판매`}
                      </button>
                    </div>`
                  )
                  .join('')}
              </div>`
            : `<div class="rpg-panel craft-empty">판매 가능한 여분 카드가 없습니다. (덱에 편성된 카드는 안전하게 보호됩니다)</div>`
        }
      </div>
    `;

    const filteredRecipes = recipeStatuses
      .filter(s => {
        if (this.elFilter !== 'all' && s.recipe.el !== this.elFilter) return false;
        if (this.craftReadyOnly && !s.canCraft) return false;
        return true;
      })
      .sort((a, b) => {
        if (this.craftFocusCard) {
          const aMatch = a.recipe.id === this.craftFocusCard || a.recipe.outputBaseId === this.craftFocusCard ? 1 : 0;
          const bMatch = b.recipe.id === this.craftFocusCard || b.recipe.outputBaseId === this.craftFocusCard ? 1 : 0;
          if (aMatch !== bMatch) return bMatch - aMatch;
        }
        return Number(b.canCraft) - Number(a.canCraft);
      });

    const recipesHtml = filteredRecipes.length
      ? `<div class="landscape-2col craft-grid">${filteredRecipes
          .map(st => {
            const r = st.recipe;
            const outDef = getCard(st.outputCardId);
            const focused = this.craftFocusCard === r.id || this.craftFocusCard === r.outputBaseId;
            const ingChips = st.ingredients
              .map(ing => {
                const ic = getCard(ing.baseCardId);
                return `
                  <button class="craft-ing-chip ${ing.ok ? 'ok' : 'lack'}" data-inspect-card="${ic.id}" title="${ic.name} 상세">
                    <img class="cic-thumb" src="${ic.type === 'creature' ? creaturePopoutImage(ic.motif) : cardImage(ic)}" alt="" draggable="false" />
                    <span class="cic-meta">
                      <strong>${ic.name}</strong>
                      <small>${ing.ok ? `여분 ${ing.totalSpare}/${ing.needed}` : ing.totalOwned >= ing.needed ? (ing.deckLocked > 0 ? `덱 보호(${ing.deckLocked}장)` : '★잠금 보호') : `여분 ${ing.totalSpare}/${ing.needed}`}</small>
                    </span>
                  </button>
                `;
              })
              .join('<span class="craft-op">+</span>');

            return `
              <div class="rpg-panel recipe-card el-${r.el} ${st.canCraft ? 'ready' : ''} ${focused ? 'focused' : ''}">
                <div class="rc-head">
                  <span class="rc-title">${pxElementIcon(r.el, 13)} <strong>${r.name}</strong></span>
                  <span class="rc-badge ${st.canCraft ? 'ok' : ''}">${st.canCraft ? '연성 가능' : st.reason}</span>
                </div>
                <div class="recipe-formula">
                  <div class="rf-ings">${ingChips}</div>
                  <span class="craft-arrow">➔</span>
                  <div class="rf-out" data-inspect-card="${st.outputCardId}" title="${outDef.name} (${GRADE_NAMES[r.outputGrade]}) 상세">
                    ${renderCardMiniHtml(st.outputCardId, { badge: `${st.outputOwned}/3 보유` })}
                  </div>
                </div>
                <div class="rc-foot">
                  <small class="rc-tag">${r.tagline}</small>
                  <button class="btn small gold rc-craft-btn" data-craft-recipe="${r.id}" ${st.canCraft ? '' : 'disabled'}>
                    ${pxIcon('gold', 11)} ${r.goldCost} G 연성
                  </button>
                </div>
              </div>
            `;
          })
          .join('')}</div>`
      : `<div class="rpg-panel craft-empty">조건에 맞는 특별 레시피가 없습니다. 필터를 변경해 보세요.</div>`;

    return `
      <div class="screen craft-screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 로비</button>
          <h2>연성 제단</h2>
          <span class="gold-pill">${pxIcon('gold', 13)} ${this.save.gold.toLocaleString()} G</span>
        </div>

        <div class="craft-mode-tabs tabs-3">
          <button class="craft-mode-tab ${this.craftTab === 'random' ? 'on' : ''}" data-craft-tab="random">
            <span>🎲 3장 랜덤 조합</span>
            <b>천장 ${pityCount}/${CRAFT_PITY_LIMIT}</b>
          </button>
          <button class="craft-mode-tab ${this.craftTab === 'sell' ? 'on' : ''}" data-craft-tab="sell">
            <span>${pxIcon('gold', 12)} 중복 판매</span>
            <b>${bulkPlan.totalCards > 0 ? `+${bulkPlan.totalGold}G` : '여분 정산'}</b>
          </button>
          <button class="craft-mode-tab ${this.craftTab === 'recipe' ? 'on' : ''}" data-craft-tab="recipe">
            <span>📜 특별 레시피</span>
            <b>${readyRecipesCount > 0 ? `${readyRecipesCount} 가능` : `${ARCANE_RECIPES.length}종`}</b>
          </button>
        </div>

        <div class="smart-filter-bar">
          <div class="smart-el-strip">
            <button class="el-tab ${this.elFilter === 'all' ? 'on' : ''}" data-el-filter="all">전체</button>
            ${ELEMENT_ORDER.map(
              el => `<button class="el-tab ${this.elFilter === el ? 'on' : ''}" data-el-filter="${el}">
                ${pxElementIcon(el, 11)}<span>${ELEMENTS[el].name}</span>
              </button>`
            ).join('')}
          </div>
          ${
            this.craftTab === 'recipe'
              ? `<div class="smart-actions">
                  <button class="smart-btn ${this.craftReadyOnly ? 'on' : ''}" data-act="toggleCraftReady"><span>가능만</span></button>
                </div>`
              : ''
          }
        </div>

        ${this.renderToastBanner()}
        ${this.craftTab === 'random' ? randomTabHtml : this.craftTab === 'sell' ? sellTabHtml : recipesHtml}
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
        <div class="hp-scene" style="--tall:url('./assets/scenes/${sceneEl}_tall.png');--wide:url('./assets/scenes/${sceneEl}_wide.png')" aria-hidden="true"></div>

        <section class="dk-mine" aria-label="모은 정도">
          <div class="hp-top">
            <button class="hp-link" data-nav="home">홈</button>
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

  /** Item 6B: Tactical Codex Guide — Visual Diagrams */
  private renderGuide(): string {
    return `
      <div class="screen guide-screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 로비</button>
          <h2>전술 코덱스 · 전투 규칙</h2>
        </div>

        <div class="landscape-2col codex-grid">
          <section class="rpg-panel codex-card">
            <div class="codex-head">
              <span class="codex-num">I</span>
              <div>
                <h3>2×3 전술 진형 &amp; 꾸미기</h3>
                <small>전열이 후열과 마스터를 호위하며, 모자·등 장식·발밑 문양의 능력이 전투에 반영됩니다</small>
              </div>
            </div>
            <div class="formation-diagram">
              <div class="fd-row-lbl">전열 (방패선)</div>
              <div class="fd-tiles">
                <div class="fd-tile front guard">${pxIcon('shield', 14)}<span>탱커 수호</span></div>
                <div class="fd-tile front guard">${pxIcon('sword', 14)}<span>전위 돌파</span></div>
                <div class="fd-tile front empty"><span>빈 슬롯</span></div>
              </div>
              <div class="fd-arrows" aria-hidden="true"><span>▲ 근접 차단</span><span>▲ 마스터 호위</span><span>△ 노출 주의</span></div>
              <div class="fd-row-lbl">후열 (사령선)</div>
              <div class="fd-tiles">
                <div class="fd-tile back">${pxIcon('ranged', 14)}<span>원거리 사수</span></div>
                <div class="fd-tile back master">${pxIcon('crown', 14)}<span>마스터</span></div>
                <div class="fd-tile back">${pxIcon('star', 14)}<span>지원 마도</span></div>
              </div>
            </div>
            <div class="codex-chips-note">
              <span><strong>덱 20~30장</strong> 전설·UR 각 1장 제한</span>
              <span><strong>덱 고갈(-1)</strong> 35턴 종료 시 HP% 판정승</span>
            </div>
          </section>

          <section class="rpg-panel codex-card">
            <div class="codex-head">
              <span class="codex-num">II</span>
              <div>
                <h3>제물 강림 &amp; 5단계 등급 체계</h3>
                <small>강력한 상위 생물은 필드의 아군을 제물로 바쳐 강림합니다</small>
              </div>
            </div>
            <div class="ascension-flow">
              <div class="af-step lv1">
                <span class="af-badge">Lv.1</span>
                <strong>일반 소환</strong>
                <small>소울만 소모해 빈 칸 배치</small>
              </div>
              <span class="af-arrow">▸</span>
              <div class="af-step lv2">
                <span class="af-badge">Lv.2</span>
                <strong>제물 1체</strong>
                <small>아군 1체 희생 후 정예 강림</small>
              </div>
              <span class="af-arrow">▸</span>
              <div class="af-step lv3">
                <span class="af-badge">Lv.3</span>
                <strong>제물 2체 · 보스</strong>
                <small>아군 2체(또는 Lv.2) 희생</small>
              </div>
            </div>
            <div class="grade-showcase-strip">
              ${GRADES.map(
                g => `<div class="gs-chip g${g}">
                  <span class="gs-gems">${'<i></i>'.repeat(g)}</span>
                  <strong>${GRADE_NAMES[g]}</strong>
                </div>`
              ).join('')}
            </div>
          </section>

          <section class="rpg-panel codex-card">
            <div class="codex-head">
              <span class="codex-num">III</span>
              <div>
                <h3>속성 상성 순환도 <span class="nw">(약점 1.5×)</span></h3>
                <small>유리한 속성으로 타격하면 피해량이 <span class="nw">1.5배로 증폭됩니다</span></small>
              </div>
            </div>
            <div class="element-cycle-box">
              <div class="ec-loop">
                <span class="ec-node el-fire">${pxElementIcon('fire', 14)} 화염</span>
                <em class="ec-arr">1.5× ▸</em>
                <span class="ec-node el-forest">${pxElementIcon('forest', 14)} 대지</span>
                <em class="ec-arr">1.5× ▸</em>
                <span class="ec-node el-water">${pxElementIcon('water', 14)} 냉기</span>
                <em class="ec-arr">1.5× ▸</em>
                <span class="ec-node el-fire">${pxElementIcon('fire', 14)} 화염</span>
              </div>
              <div class="ec-dual">
                <span class="ec-node el-light">${pxElementIcon('light', 14)} 성광</span>
                <em class="ec-arr dual">◂ 1.5× 상호 약점 ▸</em>
                <span class="ec-node el-dark">${pxElementIcon('dark', 14)} 어둠</span>
              </div>
            </div>
          </section>

          <section class="rpg-panel codex-card">
            <div class="codex-head">
              <span class="codex-num">IV</span>
              <div>
                <h3>전술 기동 · 지형 · 보스 2페이즈</h3>
                <small>매 턴 무료 기동과 성역별 지형 기믹·보스 각성을 파악하세요</small>
              </div>
            </div>
            <div class="tactical-4grid">
              <div class="t4-item">
                <span class="t4-ic">${pxIcon('move', 16)}</span>
                <div><strong>위치 교체 <span class="nw">(무료 1회)</span></strong><small>매 턴 아군 <span class="nw">이동·자리 스왑</span></small></div>
              </div>
              <div class="t4-item">
                <span class="t4-ic">${pxIcon('redraw', 16)}</span>
                <div><strong>패 교체 <span class="nw">(무료 1회)</span></strong><small>손패 1장을 <span class="nw">덱과 즉시 교환</span></small></div>
              </div>
              <div class="t4-item">
                <span class="t4-ic">${pxIcon('lock', 16)}</span>
                <div><strong>비공개 함정 <span class="nw">(최대 2)</span></strong><small>공격·소환·마법 <span class="nw">조건 자동 발동</span></small></div>
              </div>
              <div class="t4-item">
                <span class="t4-ic">${pxElementIcon('neutral', 16)}</span>
                <div><strong>성역 지형 &amp; 각성</strong><small>7지역 지형 효과 &amp; <span class="nw">보스 50% 각성</span></small></div>
              </div>
            </div>
          </section>
        </div>

        <section class="rpg-panel codex-card">
          <div class="codex-head">
            <span class="codex-num">V</span>
            <div>
              <h3>6대 종족 결속 시너지 <span class="nw">(동일 종족 2체 이상)</span></h3>
              <small>전장에 같은 종족 아군이 2체 이상 서 있으면 <span class="nw">결속 효과가 즉시 활성화됩니다</span></small>
            </div>
          </div>
          <div class="tribe-codex-grid">
            ${(Object.keys(TRIBES) as Tribe[])
              .map(
                tr => `
                <div class="tribe-codex-item" style="--tr-c:${TRIBES[tr].color}">
                  <div class="tci-badge">${TRIBES[tr].name}</div>
                  <div class="tci-desc">${TRIBES[tr].synergyDesc}</div>
                </div>`
              )
              .join('')}
          </div>
        </section>
      </div>
    `;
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
    const owned = (id: string) => getEquipDef(id).unlockGold === 0 || Boolean(this.save.unlockedEquip?.includes(id));
    const grade = slot === 'weapon' ? weaponGradeOf(this.save, shownId) : 1;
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

    const look = { ...trying, grade: weaponGradeOf(this.save, trying.weapon) };
    const pic = heroPicture(mid, look);
    const figure = pic
      ? `<img class="px-sprite" src="${pic.url}" alt="" draggable="false" style="--nh:${pic.height};translate:0 ${(pic.below * 100).toFixed(2)}%" />`
      : renderCharacterSpriteHtml(m.motif);

    const runeId = getEquipRuneId(this.save, shownId);
    const isWorn = worn[slot] === shownId;
    const nextGrade = (grade + 1) as Grade;
    const upCost = WEAPON_GRADE_COST[grade] ?? 0;
    const gold = this.save.gold;
    const price = (n: number) => `${pxIcon('gold', 15)} ${n}`;
    const main = !owned(shownId)
      ? `<button class="hp-go" data-unlock-equip="${shownId}" ${gold < def.unlockGold ? 'disabled' : ''}>${gold < def.unlockGold ? '골드가 부족해요' : '사서 쓰기'} <span>${price(def.unlockGold)}</span></button>`
      : !isWorn
        ? `<button class="hp-go" data-equip-item="${shownId}">쓰기</button>`
        : slot === 'weapon' && grade < 5
          ? `<button class="hp-go" data-upgrade-weapon="${shownId}" ${gold < upCost ? 'disabled' : ''}>${gold < upCost ? '골드가 부족해요' : `${GRADE_NAMES[nextGrade]}${/[귀설]$/.test(GRADE_NAMES[nextGrade]) ? '로' : '으로'} 강화`} <span>${price(upCost)}</span></button>`
          : `<button class="hp-go" disabled>쓰고 있어요</button>`;

    const gradeRow =
      slot === 'weapon'
        ? `<div class="gr-grade" style="--g:${rgb(grade)}">
            <p><b>${GRADE_NAMES[grade]}</b><span class="gr-pips" aria-hidden="true">${GRADES.map(g => `<i class="${g <= grade ? 'on' : ''}" style="--g:${rgb(g)}"></i>`).join('')}</span></p>
            <p>${grade < 5 ? `다음 <b style="color:${rgb(nextGrade)}">${GRADE_NAMES[nextGrade]}</b>: ${weaponGradeStep(def, nextGrade).text}` : '가장 높은 등급이에요'}</p>
          </div>`
        : '';

    const picker = this.equipRuneOpen
      ? `<div class="gr-runes" role="group" aria-label="각인 고르기">
          ${(Object.keys(EQUIP_CUSTOM_RUNES) as EquipCustomRuneId[])
            .map(
              id =>
                `<button class="${id === runeId ? 'on' : ''}" data-engrave-equip="${shownId}" data-engrave-rune="${id}" ${id === runeId || gold < ENGRAVE_GOLD_COST ? 'disabled' : ''}>${RUNE_TEXT[id]}</button>`
            )
            .join('')}
        </div>`
      : `<div class="gr-items" role="group" aria-label="${EQUIP_SLOT_LABELS[slot].name} 고르기">
          ${EQUIP_ITEMS.filter(it => it.slot === slot)
            .map(it => {
              const g = slot === 'weapon' ? weaponGradeOf(this.save, it.id) : 1;
              const art = gearPicture(mid, it.id, slot, g);
              const have = owned(it.id);
              return `<button class="el-${it.el} ${it.id === shownId ? 'on' : ''} ${have ? '' : 'is-unowned'}" ${g > 1 ? `style="--g:${rgb(g)}"` : ''} data-try-gear="${it.id}" aria-label="${it.name}${have ? '' : `, ${it.unlockGold}골드`}" aria-pressed="${it.id === shownId}">
                <span>${art ? `<img src="${art.url}" alt="" draggable="false" />` : pxElementIcon(it.el, 20)}</span>
                <small>${worn[slot] === it.id ? '사용 중' : have ? (g > 1 ? GRADE_NAMES[g] : '보유') : `${it.unlockGold}`}</small>
              </button>`;
            })
            .join('')}
        </div>`;

    return `
      <div class="modal-backdrop hero-pick gear-room el-${m.el}" role="dialog" aria-modal="true" aria-label="꾸미기">
        <div class="hp-scene" style="--tall:url('./assets/scenes/${m.el}_tall.png');--wide:url('./assets/scenes/${m.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top">
          <button class="hp-link" data-close-equip="1">닫기</button>
          <span class="gr-gold">${pxIcon('gold', 15)} ${gold.toLocaleString()}</span>
        </div>

        <div class="hp-figure">
          <i class="hp-light"></i>
          <i class="hp-shadow"></i>
          ${figure}
          <div class="gr-heroes" role="group" aria-label="주인공 고르기">
            ${(Object.keys(MASTERS) as MasterDef['id'][])
              .map(id => `<button class="hp-face el-${MASTERS[id].el} ${id === mid ? 'on' : ''}" data-eq-master="${id}" aria-label="${MASTERS[id].name}" aria-pressed="${id === mid}">${renderFaceHtml(MASTERS[id].motif, MASTERS[id].el)}</button>`)
              .join('')}
          </div>
          <dl class="gr-stats">
            ${stat('체력', m.hp, now.bonusHp, next.bonusHp)}
            ${stat('공격력', m.atk, now.bonusAtk, next.bonusAtk)}
          </dl>
        </div>

        <div class="hp-copy">
          <h2 class="gr-name">${def.name}</h2>
          <p class="gr-desc">${(slot === 'weapon' ? describeWeapon(gradeWeapon(def, grade)) : def.desc).replace(/마스터 최대 HP|최대 HP/g, '체력').replace(/마스터 공격력|마스터 직접 공격력/g, '공격력')}</p>
          ${gradeRow}
        </div>

        <div class="hp-dock">
          ${this.toastMsg ? `<p class="gr-toast" role="status">${this.toastMsg}</p>` : ''}
          <div class="gr-tabs" role="tablist">
            ${(['head', 'armor', 'weapon'] as const)
              .map(id => `<button role="tab" aria-selected="${id === slot}" class="${id === slot ? 'on' : ''}" data-eq-slot="${id}">${EQUIP_SLOT_LABELS[id].name}</button>`)
              .join('')}
          </div>
          ${picker}
          <div class="hm-go">
            ${main}
            <button class="hm-duel" data-toggle-runes="1" ${owned(shownId) ? '' : 'disabled'} aria-expanded="${this.equipRuneOpen}">${this.equipRuneOpen ? '목록 보기' : '각인'}<small>${this.equipRuneOpen ? `바꾸기 ${ENGRAVE_GOLD_COST}골드` : RUNE_TEXT[runeId]}</small></button>
          </div>
        </div>
      </div>
    `;
  }

  /** v3.0 Module 6: Missions & 7-Day Attendance Modal */
  private renderMissionModal(): string {
    if (!this.missionModalOpen) return '';
    if (syncMissionPeriods(this.save)) persistSave(this.save);
    const att = this.save.attendance ?? { daysClaimed: 0, lastClaimDate: '' };
    const canAtt = canClaimAttendanceToday(this.save);
    const totalCycleLen = ATTENDANCE_DAYS.length;
    const justCompletedCycle = att.daysClaimed > 0 && att.daysClaimed % totalCycleLen === 0 && !canAtt;
    const cycleDays = justCompletedCycle ? totalCycleLen : att.daysClaimed % totalCycleLen;
    const cycleNo = justCompletedCycle
      ? Math.floor((att.daysClaimed - 1) / totalCycleLen) + 1
      : Math.floor(att.daysClaimed / totalCycleLen) + 1;

    const claimedMissions = new Set(this.save.missions?.claimed ?? []);
    const readyMissions = MISSION_DEFS.filter(m => !claimedMissions.has(m.id) && m.progressOf(this.save) >= m.target);
    const claimableMissionCount = readyMissions.length;
    const claimableTotalGems = readyMissions.reduce((s, m) => s + m.rewardGems, 0);

    const day7Pool = ['d_demon', 'f_dragon', 'w_leviathan', 'g_treant', 'l_seraph'] as const;
    const pickedDay7Card = getCard(this.day7BossChoice);

    const attendanceHtml = `
      <div class="mission-head-actions">
        <small class="plat-note">📅 ${cycleNo}주차 연속 출석 진행 중 (${cycleDays}/${totalCycleLen}일 달성 · 매주 7일차 UR 보스 확정!)</small>
      </div>
      <div class="att-grid">
        ${ATTENDANCE_DAYS.map((d, idx) => {
          const isDone = idx < cycleDays;
          const isToday = idx === cycleDays && canAtt;
          const bonusCard = d.day === 7 ? pickedDay7Card : d.bonusCardId ? getCard(d.bonusCardId) : null;
          const rewardHtml =
            d.day === 7
              ? `<span class="adc-gems">${pxIcon('gem', 11)} +${d.gems ?? 300} 보석</span><strong class="adc-reward">+ UR 보스(희귀)</strong>`
              : d.gems
                ? `<strong class="adc-reward">${pxIcon('gem', 11)} +${d.gems} 보석</strong>`
                : d.gold
                  ? `<strong class="adc-reward">${pxIcon('gold', 11)} +${d.gold} G</strong>`
                  : `<strong class="adc-reward">${d.label}</strong>`;
          return `
            <div class="att-day-card ${isDone ? 'done' : ''} ${isToday ? 'today' : ''} ${d.day === 7 ? 'grand' : ''}">
              <span class="adc-day">DAY ${d.day}</span>
              ${rewardHtml}
              ${bonusCard ? `<small class="adc-sub">${bonusCard.name}</small>` : ''}
              <span class="adc-state">${isDone ? '✓ 수령 완료' : isToday ? '오늘 보상!' : '대기'}</span>
            </div>
          `;
        }).join('')}
      </div>
      ${
        cycleDays < totalCycleLen
          ? `<div class="att-day7-picker">
              <small class="adp-lbl">👑 ${cycleNo}주차 DAY 7 희망 UR 보스 선택:</small>
              <div class="adp-chips">
                ${day7Pool
                  .map(bid => {
                    const bc = getCard(bid);
                    return `<button class="chip ${this.day7BossChoice === bid ? 'on' : ''}" data-day7-boss="${bid}">${pxElementIcon(bc.el, 10)} ${bc.name}</button>`;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }
      <button class="btn gold att-claim-btn" data-act="claimAttendance" ${canAtt ? '' : 'disabled'}>
        ${canAtt ? `🎁 ${cycleNo}주차 DAY ${cycleDays + 1} 출석 보상 수령하기!` : '✓ 오늘 출석 보상을 이미 수령했습니다 (내일 다음 일차 해금)'}
      </button>
    `;

    const catLabels = { daily: '일일', weekly: '주간', achievement: '업적' } as const;
    const sortedMissions = MISSION_DEFS.slice().sort((a, b) => {
      const aDone = claimedMissions.has(a.id);
      const bDone = claimedMissions.has(b.id);
      const aReady = !aDone && a.progressOf(this.save) >= a.target;
      const bReady = !bDone && b.progressOf(this.save) >= b.target;
      if (aReady !== bReady) return aReady ? -1 : 1;
      if (aDone !== bDone) return aDone ? 1 : -1;
      return 0;
    });
    const missionsHtml = `
      ${
        claimableMissionCount > 0
          ? `<div class="mission-head-actions">
              <small class="plat-note">달성 완료된 미션 ${claimableMissionCount}건이 있습니다.</small>
              <button class="btn small gold" data-act="claimAllMissions">🎁 완료 보상 일괄 수령 (+${claimableTotalGems} 💎)</button>
            </div>`
          : ''
      }
      <div class="mission-list">
        ${sortedMissions.map(m => {
          const cur = m.progressOf(this.save);
          const done = claimedMissions.has(m.id);
          const ready = !done && cur >= m.target;
          const pct = Math.min(100, Math.round((cur / m.target) * 100));
          return `
            <div class="mission-row ${ready ? 'ready' : done ? 'done' : ''}">
              <div class="mr-info">
                <div class="mr-top">
                  <span class="mr-cat cat-${m.category}">${catLabels[m.category]}</span>
                  <strong>${m.title}</strong>
                  <span class="mr-prog">${Math.min(cur, m.target)}/${m.target}</span>
                </div>
                <small class="mr-desc">${m.desc}</small>
                <div class="mr-bar"><i style="width:${pct}%"></i></div>
              </div>
              <div class="mr-act">
                <span class="mr-rew">${pxIcon('gem', 11)} +${m.rewardGems}</span>
                ${
                  ready
                    ? `<button class="btn small gold" data-claim-mission="${m.id}">수령!</button>`
                    : done
                      ? `<span class="msc-done">✓ 완료</span>`
                      : `<span class="msc-wait">진행중</span>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    return `
      <div class="modal-backdrop" data-close-mission="1">
        <div class="rpg-panel mission-modal" data-modal-body="1">
          <div class="dc-header">
            <div class="dc-title">
              <div class="dc-badges">
                <span class="dc-pill rar-tag">CHRONICLE REWARDS</span>
                <span class="gem-pill">${pxIcon('gem', 11)} ${(this.save.gems ?? 0).toLocaleString()}</span>
              </div>
              <div class="dc-name">7일 출석부 &amp; 소환사 미션</div>
            </div>
            <button class="btn-icon" data-close-mission="1" aria-label="닫기">✕</button>
          </div>

          ${this.renderToastBanner()}

          <div class="craft-mode-tabs">
            <button class="craft-mode-tab ${this.missionSubTab === 'attendance' ? 'on' : ''}" data-mission-tab="attendance">
              <span>📅 7일 출석부</span>
              <b>${canAtt ? '수령 가능!' : `${cycleNo}주 ${cycleDays}/7일`}</b>
            </button>
            <button class="craft-mode-tab ${this.missionSubTab === 'missions' ? 'on' : ''}" data-mission-tab="missions">
              <span>🎯 미션 &amp; 업적</span>
              <b>${claimableMissionCount > 0 ? `${claimableMissionCount}건 완료!` : `${MISSION_DEFS.length}종`}</b>
            </button>
          </div>

          ${this.missionSubTab === 'attendance' ? attendanceHtml : missionsHtml}
        </div>
      </div>
    `;
  }

  /** v3.0 Module 6: Korean Game Industry Promotion Act Compliant Probability Disclosure Modal */
  private renderOddsModal(): string {
    if (!this.oddsModalOpen) return '';
    const spec = this.getCurrentGemBannerSpec();
    const disclosure = getGemSummonOddsDisclosure(spec);

    return `
      <div class="modal-backdrop" data-close-odds="1">
        <div class="rpg-panel odds-modal" data-modal-body="1">
          <div class="dc-header">
            <div class="dc-title">
              <div class="dc-badges">
                <span class="dc-pill rar-tag">PROBABILITY DISCLOSURE</span>
                <span class="dc-pill">법적 확률 정보 공개</span>
              </div>
              <div class="dc-name">${disclosure.bannerTitle}</div>
            </div>
            <button class="btn-icon" data-close-odds="1" aria-label="닫기">✕</button>
          </div>

          <div class="odds-summary-grid">
            <div class="odds-box">
              <strong>기본 레어도 확률 (1~9회차)</strong>
              <span>N 60.00% · R 30.00% · SR 8.50% · <b>UR 1.50%</b></span>
              <small>10회 연속 10번째 슬롯: <b>SR 85.00% · UR 15.00%</b></small>
            </div>
            <div class="odds-box">
              <strong>직접 홀로그램 포일 등급 확률</strong>
              <span>일반 70% · 고급 20% · 희귀 7% · 영웅 2.5% · <b>전설 0.5%</b></span>
              <small>10번째 확정 슬롯 포일: <b>희귀 70% · 영웅 25% · 전설 5%</b></small>
            </div>
          </div>

          <div class="grade-gains">✦ 천장 규칙: 59회 연속 UR 미출현 시 60번째 소환에서 태생 UR 카드가 100.0000% 확정 출현하며, UR 획득 즉시 카운터가 0으로 초기화됩니다.</div>

          <div class="odds-table-wrap">
            <table class="odds-table">
              <thead>
                <tr>
                  <th>카드명</th>
                  <th>속성</th>
                  <th>등급</th>
                  <th>기본 확률</th>
                  <th>10연 확정슬롯</th>
                </tr>
              </thead>
              <tbody>
                ${disclosure.rows
                  .map(
                    r => `<tr class="rar-row-${r.rarity}">
                      <td>${r.name}</td>
                      <td>${r.elName}</td>
                      <td><b>${r.rarity}</b></td>
                      <td>${r.normalPct}</td>
                      <td>${r.tenSlotPct}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <button class="btn gold" data-close-odds="1" style="width:100%">확률표 닫기</button>
        </div>
      </div>
    `;
  }

  private renderCraftRevealModal(): string {
    if (!this.craftReveal) return '';
    const { kicker, title, subtitle, cardId, newlyDiscovered } = this.craftReveal;
    const c = getCard(cardId);
    const g = gradeOf(c.id);
    const gains = gradeGains(getCard(baseId(c.id)), c);
    return `
      <div class="modal-backdrop hero-pick card-room is-reveal el-${c.el} g${g}" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="hp-scene" style="--tall:url('./assets/scenes/${c.el}_tall.png');--wide:url('./assets/scenes/${c.el}_wide.png')" aria-hidden="true"></div>
        <div class="hp-top"></div>
        <div class="hp-figure">
          <i class="hp-light"></i>
          ${renderCardMiniHtml(c.id)}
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

  public render() {
    setHeroLooks(this.save);
    if (this.screen === 'battle') return;

    let html = '';
    switch (this.screen) {
      case 'home': html = this.renderHome(); break;
      case 'stages': html = this.renderStages(); break;
      case 'skirmish': html = this.renderSkirmish(); break;
      case 'deck': html = this.renderDeck(); break;
      case 'craft': html = this.renderCraft(); break;
      case 'shop': html = this.renderShop(); break;
      case 'collection': html = this.renderCollection(); break;
      case 'guide': html = this.renderGuide(); break;
    }

    const old = this.root.querySelector<HTMLElement>('.screen');
    const stripSelectors = '.smart-el-strip, .filter-row, .dk-tray, .dk-grid, .rg-path, .summon-sub-strip, .road-pip-track';
    const kept =
      this.shownScreen === this.screen
        ? [
            old?.scrollTop ?? 0,
            old?.parentElement?.scrollTop ?? 0,
            window.scrollY,
            ...Array.from(this.root.querySelectorAll(stripSelectors), el =>
              el.matches('.dk-tray, .dk-grid, .rg-path') ? el.scrollTop : el.scrollLeft
            ),
          ]
        : null;
    this.shownScreen = this.screen;
    bgm.play('home');
    this.root.innerHTML = `
      ${html}
      ${this.renderWelcomeOnboardingModal()}
      ${this.briefingStageId ? this.renderStageBriefingModal() : ''}
      ${this.equipModalOpen ? this.renderEquipModal() : ''}
      ${this.missionModalOpen ? this.renderMissionModal() : ''}
      ${this.oddsModalOpen ? this.renderOddsModal() : ''}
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
        if (el.matches('.dk-tray, .dk-grid, .rg-path')) el.scrollTop = kept[3 + n] ?? 0;
        else el.scrollLeft = kept[3 + n] ?? 0;
      });
    }
    const pathKey = this.root.querySelector<HTMLElement>('.rg-path')?.dataset.pathKey ?? '';
    if (pathKey && this.pathShown !== pathKey) this.showNextStone();
    this.pathShown = pathKey;
    this.bindEvents();
    this.bindHoloTilt();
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
      cards,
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
        ? `픽업 성좌 소환 (${count}회)`
        : spec.kind === 'element' && spec.element
          ? `${ELEMENTS[spec.element].name} 성좌 소환 (${count}회)`
          : `만상의 성좌 소환 (${count}회)`;
    sfx.play('packShake');
    this.toastMsg = '';
    this.packReveal = {
      packId: `gem_${spec.kind}_${count}`,
      packName,
      packEl: spec.element,
      isRoyal: count === 10 || spec.kind === 'pickup',
      coverId,
      cards: res.cards,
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

  private playSpotlightSfx(cardId: string) {
    const c = getCard(cardId);
    const g = gradeOf(cardId);
    if (g === 5 || c.rarity === 'UR') sfx.play('revealMythic');
    else if (g === 4 || c.rarity === 'SR') sfx.play('summonSR');
    else if (g === 3) sfx.play('summonRare');
    else sfx.play('cardFlip');
  }

  private triggerPackSlash() {
    const pr = this.packReveal;
    if (!pr || pr.stage !== 'sealed' || pr.slashing) return;
    pr.slashing = true;
    sfx.play('packSlash');
    this.render();
    setTimeout(() => {
      if (!this.packReveal || this.packReveal !== pr) return;
      pr.stage = 'spotlight';
      pr.slashing = false;
      pr.spotIdx = 0;
      this.playSpotlightSfx(pr.cards[0]);
      this.render();
    }, 520);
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
          this.toastMsg = `🔒 ${lock.reason}`;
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
        if (room > 0 && deck.cards.length < MAX_DECK_SIZE) {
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

    this.root.querySelectorAll<HTMLElement>('[data-shop-tab]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.shopTab = btn.dataset.shopTab as 'gem' | 'gold';
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-gem-banner]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.gemBannerKind = btn.dataset.gemBanner as GemBannerKind;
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
      let downX: number | null = null;
      let slashed = false;
      pouch.onpointerdown = e => {
        downX = e.clientX;
        slashed = false;
        pouch.setPointerCapture?.(e.pointerId);
        pouch.style.setProperty('--slash-w', '12%');
        sfx.play('packShake');
      };
      pouch.onpointermove = e => {
        if (downX === null || slashed) return;
        const dx = Math.abs(e.clientX - downX);
        const pct = Math.min(100, Math.round(12 + (dx / 110) * 88));
        pouch.style.setProperty('--slash-w', `${pct}%`);
        if (dx >= 44) {
          slashed = true;
          downX = null;
          this.triggerPackSlash();
        }
      };
      pouch.onpointerup = () => {
        if (downX !== null && !slashed) {
          downX = null;
          this.triggerPackSlash();
        }
      };
      pouch.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.triggerPackSlash();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-pack]').forEach(el => {
      el.onclick = () => {
        this.packReveal = null;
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
        this.toastMsg = nowLocked ? '잠갔어요. 일괄 판매와 자동 조합에서 빠져요' : '잠금을 풀었어요';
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
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.missionModalOpen = false;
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
        this.equipRuneOpen = false;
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

    this.root.querySelectorAll<HTMLElement>('[data-unlock-equip]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const eqId = btn.dataset.unlockEquip!;
        const def = getEquipDef(eqId);
        if (this.save.gold < def.unlockGold) return;
        this.save.gold -= def.unlockGold;
        const set = new Set(this.save.unlockedEquip ?? []);
        set.add(def.id);
        this.save.unlockedEquip = Array.from(set);
        const mid = this.equipMasterId ?? getActiveDeck(this.save).masterId;
        if (!this.save.masterEquip) {
          this.save.masterEquip = {
            kain: getMasterEquippedIds(this.save, 'kain'),
            sera: getMasterEquippedIds(this.save, 'sera'),
            nox: getMasterEquippedIds(this.save, 'nox'),
          };
        }
        this.save.masterEquip[mid] = { ...getMasterEquippedIds(this.save, mid), [def.slot]: def.id };
        recordMissionStat(this.save, 'engraves', 1);
        this.equipTry = null;
        this.toastMsg = `${josa(def.name, '을', '를')} 샀어요`;
        sfx.play('summonSR');
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-try-gear]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.equipTry = btn.dataset.tryGear!;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-toggle-runes]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.equipRuneOpen = !this.equipRuneOpen;
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-upgrade-weapon]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.upgradeWeapon!;
        const res = upgradeWeapon(this.save, id);
        if (!res.ok) return;
        this.toastMsg = `${GRADE_NAMES[res.grade]} 등급이 됐어요: ${weaponGradeStep(getEquipDef(id), res.grade).text}`;
        sfx.play(res.grade >= 4 ? 'summonSR' : 'summonRare');
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-engrave-equip]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const eqId = btn.dataset.engraveEquip!;
        const runeId = btn.dataset.engraveRune as EquipCustomRuneId;
        if (getEquipRuneId(this.save, eqId) === runeId) return;
        if (this.save.gold < ENGRAVE_GOLD_COST) return;
        this.save.gold -= ENGRAVE_GOLD_COST;
        this.save.equipRunes = { ...(this.save.equipRunes ?? {}), [eqId]: runeId };
        recordMissionStat(this.save, 'engraves', 1);
        this.toastMsg = `각인을 바꿨어요: ${RUNE_TEXT[runeId]}`;
        sfx.play('summonRare');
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
        this.missionSubTab = btn.dataset.missionTab as 'attendance' | 'missions';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-mission]').forEach(btn => {
      btn.onclick = () => {
        const res = claimMissionReward(this.save, btn.dataset.claimMission!);
        if (!res.ok) return;
        sfx.play('victory');
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-craft-tab]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.craftTab = btn.dataset.craftTab as 'random' | 'sell' | 'recipe';
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-rc-pick]').forEach(el => {
      el.onclick = () => {
        const cid = el.dataset.rcPick!;
        if (this.randomCraftSlots.length >= 3) {
          this.toastMsg = '조합 슬롯 3칸이 모두 찼습니다. 슬롯의 카드를 탭해 교체해 주세요.';
          this.render();
          return;
        }
        const already = this.randomCraftSlots.filter(x => x === cid).length;
        if (already >= getUnlockedSpareCount(this.save, cid)) return;
        sfx.play('click');
        this.randomCraftSlots.push(cid);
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
        const res = sellSingleCardCopy(this.save, cid);
        if (!res.ok) {
          this.toastMsg = res.reason ?? '판매할 수 없습니다.';
        } else {
          sfx.play('click');
          this.toastMsg = `${pxIcon('gold', 12)} ${getCard(cid).name} (${GRADE_NAMES[gradeOf(cid)]}) 1장 판매 완료 (+${res.gainedGold} G)`;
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
          this.toastMsg = res.reason ?? '연성에 실패했습니다.';
          this.render();
          return;
        }
        const c = getCard(res.outputCardId);
        sfx.play('summonSR');
        this.toastMsg = '';
        this.craftReveal = {
          kicker: '특별 조합',
          title: !wasDiscovered ? '새 카드를 찾았어요' : '조합에 성공했어요',
          subtitle: `${c.name} (${GRADE_NAMES[gradeOf(c.id)]})`,
          cardId: res.outputCardId,
          newlyDiscovered: !wasDiscovered,
        };
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-ad]').forEach(btn => {
      btn.onclick = () => {
        if ((btn as HTMLButtonElement).disabled) return;
        const placement = btn.dataset.claimAd as RewardedAdPlacement;
        const res = claimRewardedAd(this.save, placement);
        if (!res.ok) {
          this.toastMsg = res.reason ?? '오늘 보급 한도를 모두 사용했습니다.';
          sfx.play('click');
          this.render();
          return;
        }
        if (placement === 'gems') {
          this.toastMsg = `💎 무료 보석 보급 완료! (+${res.rewardGems ?? 20} 💎 · 오늘 잔여 ${res.remaining ?? 0}회)`;
          sfx.play('victory');
        } else if (placement === 'freePull' && res.pulledCard) {
          const c = getCard(res.pulledCard);
          const g = gradeOf(c.id);
          sfx.play(g === 5 || c.rarity === 'UR' ? 'revealMythic' : g >= 3 ? 'summonSR' : 'summonRare');
          this.toastMsg = '';
          this.craftReveal = {
            kicker: '오늘의 무료 소환',
            title: c.name,
            subtitle: `${GRADE_NAMES[g]} 등급. 오늘 무료 소환이 ${res.remaining ?? 0}번 남았어요`,
            cardId: res.pulledCard,
            newlyDiscovered: Boolean(res.newCard),
          };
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
        if (act === 'toggleSound') {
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
          this.toastMsg = '⚡ 전체 메뉴 및 5대 속성 성역이 즉시 해금되었습니다!';
          this.render();
        } else if (act === 'skipOnboarding') {
          sfx.play('summonSR');
          skipOnboardingUnlockAll(this.save);
          this.worldViewMode = 'world';
          this.toastMsg = '⚡ 튜토리얼 스킵 완료! 모든 메뉴와 5대 속성 월드맵이 해금되었습니다.';
          this.render();
        } else if (act === 'goGemShop') {
          const gate = getFeatureUnlockStatus(this.save, 'shop');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `🔒 ${gate.reqText}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.navigate('shop');
          this.shopTab = 'gem';
          this.render();
        } else if (act === 'goGoldShop') {
          const gate = getFeatureUnlockStatus(this.save, 'shop');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `🔒 ${gate.reqText}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.navigate('shop');
          this.shopTab = 'gold';
          this.render();
        } else if (act === 'openEquipModal') {
          const gate = getFeatureUnlockStatus(this.save, 'equip');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `🔒 ${gate.reqText}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.toastMsg = '';
          this.equipMasterId = getActiveDeck(this.save).masterId;
          this.equipTry = null;
          this.equipRuneOpen = false;
          this.equipModalOpen = true;
          this.render();
        } else if (act === 'openMissionModal') {
          const gate = getFeatureUnlockStatus(this.save, 'missions');
          if (!gate.unlocked) {
            sfx.play('click');
            this.toastMsg = `🔒 ${gate.reqText}`;
            this.render();
            return;
          }
          sfx.play('click');
          this.missionSubTab = canClaimAttendanceToday(this.save) ? 'attendance' : 'missions';
          this.missionModalOpen = true;
          this.render();
        } else if (act === 'claimAttendance') {
          const res = claimAttendanceToday(this.save, { chosenBossBaseId: this.day7BossChoice });
          if (!res.ok || !res.reward) return;
          sfx.play('victory');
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
            this.toastMsg = '자동 투입할 여분 카드 3장이 부족합니다. (필터를 전체로 바꾸거나 카드를 소환해 보세요)';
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
          sfx.play(g === 5 ? 'revealMythic' : g >= 3 || res.upgradedGrade ? 'summonSR' : 'summonRare');
          this.craftReveal = {
            kicker: '3장 조합',
            title: unlockedNew ? '새 카드를 찾았어요' : res.upgradedGrade ? '등급이 올랐어요' : '조합했어요',
            subtitle: `${c.name} (${GRADE_NAMES[g]})`,
            cardId: res.outputCardId,
            newlyDiscovered: unlockedNew,
          };
          this.render();
        } else if (act === 'execBulkSell') {
          const res = executeBulkSellDuplicates(this.save);
          if (!res.ok) {
            this.toastMsg = res.reason ?? '일괄 판매할 카드가 없습니다.';
            sfx.play('click');
          } else {
            this.toastMsg = `${pxIcon('gold', 12)} 3장 초과 중복 카드 ${res.soldCards}장 안전 정산 완료! (+${res.gainedGold.toLocaleString()} G)`;
            sfx.play('victory');
          }
          this.render();
        } else if (act === 'claimAllMissions') {
          const res = claimAllReadyMissions(this.save);
          if (res.count <= 0) return;
          sfx.play('victory');
          this.toastMsg = `🎁 완료된 미션 ${res.count}건 일괄 수령 완료! (+${res.totalGems.toLocaleString()} 💎${res.totalGold > 0 ? ` · +${res.totalGold.toLocaleString()} G` : ''})`;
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
          this.confirmResetSave = false;
          this.exportedBackupCode = '';
          this.randomCraftSlots = [];
          this.craftFocusCard = null;
          this.day7BossChoice = 'd_demon';
          this.worldViewMode = 'region';
          this.selectedRegionId = 'reg_border';
          this.screen = 'home';
          this.toastMsg = '🔄 세이브 데이터가 초기화되었습니다. 새로운 소환사 여정을 시작하세요!';
          this.render();
        } else if (act === 'exportBackupCode') {
          this.exportedBackupCode = exportVerifiedBackupCode(this.save);
          navigator.clipboard?.writeText(this.exportedBackupCode).catch(() => {});
          this.toastMsg = '📋 무결성 체크섬 백업 코드가 생성되었습니다.';
          sfx.play('click');
          this.render();
        } else if (act === 'importBackupCode') {
          const inp = this.root.querySelector<HTMLInputElement>('#backup-code-input');
          const raw = inp?.value ?? '';
          const res = importVerifiedBackupCode(raw);
          if (!res.ok || !res.data) {
            this.toastMsg = `복원 실패: ${res.reason}`;
            sfx.play('click');
          } else {
            this.save = normalizeLoadedSave(res.data);
            sfx.enabled = this.save.soundOn;
            bgm.enabled = this.save.soundOn;
            this.worldViewMode = isOnboardingFullyUnlocked(this.save) ? 'world' : 'region';
            persistSave(this.save);
            this.toastMsg = '✓ 체크섬 무결성 검증 통과! 세이브 데이터가 복원되었습니다.';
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
            this.toastMsg = '이미 모든 편성 카드가 보유 최고 등급입니다.';
            sfx.play('click');
          }
          this.render();
        } else if (act === 'slashOpenPack') {
          this.triggerPackSlash();
        } else if (act === 'nextSpotCard') {
          const pr = this.packReveal;
          if (!pr || pr.stage !== 'spotlight') return;
          if (pr.spotIdx < pr.cards.length - 1) {
            pr.spotIdx++;
            this.playSpotlightSfx(pr.cards[pr.spotIdx]);
          } else {
            pr.stage = 'summary';
            sfx.play('pack');
          }
          this.render();
        } else if (act === 'skipToPackSummary') {
          const pr = this.packReveal;
          if (!pr) return;
          pr.stage = 'summary';
          pr.slashing = false;
          sfx.play('pack');
          this.render();
        } else if (act === 'toggleCraftReady') {
          sfx.play('click');
          this.craftReadyOnly = !this.craftReadyOnly;
          this.render();
        } else if (act === 'autoDeck') {
          sfx.play('summonRare');
          const deck = getActiveDeck(this.save);
          this.deckBefore = deck.cards.slice();
          this.pendingSwapCardId = null;
          this.toastMsg = '덱을 새로 채웠어요';
          deck.cards = buildAutoDeck(
            this.save.collection,
            this.elFilter === 'all' ? undefined : this.elFilter,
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
          });
        }
      };
    });
  }
}
