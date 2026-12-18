import { pxElementIcon, pxIcon } from '../art/pixelIcons';
import { cardImage, creaturePopoutImage, renderCharacterSpriteHtml, renderFaceHtml } from '../art/svgArt';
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
  ENGRAVE_GOLD_COST,
  EQUIP_CUSTOM_RUNES,
  EQUIP_ITEMS,
  EQUIP_SLOT_LABELS,
  getEquipDef,
  getEquipRuneId,
  getMasterEquippedIds,
  renderEquipPixelSvg,
  renderMasterEquipVisualHtml,
  resolveMasterEquipBonus,
} from '../data/equipment';
import { baseId, GRADE_NAMES, gradeGains, gradeOf, GRADES, withGrade } from '../data/grades';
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
  validateDeck,
} from '../state/storage';
import type { CardType, ElementType, EquipCustomRuneId, EquipSlot, MasterDef, SaveData, StageDef, Tribe } from '../types';
import { BattleController } from './battleView';
import {
  renderCardDetailModalHtml,
  renderCardFace,
  renderCardMiniHtml,
  renderMysteryCardHtml,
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

const HERO_EMBERS_HTML = [
  { x: 12, d: 0.0, t: 5.4, s: 2.5 },
  { x: 21, d: 1.4, t: 6.2, s: 2.0 },
  { x: 32, d: 0.6, t: 4.8, s: 3.0 },
  { x: 43, d: 2.2, t: 5.8, s: 2.0 },
  { x: 51, d: 0.9, t: 6.5, s: 2.5 },
  { x: 61, d: 1.9, t: 5.1, s: 3.0 },
  { x: 70, d: 0.3, t: 6.0, s: 2.0 },
  { x: 79, d: 2.6, t: 5.3, s: 2.5 },
  { x: 88, d: 1.1, t: 6.4, s: 2.0 },
  { x: 27, d: 3.1, t: 5.6, s: 2.2 },
  { x: 66, d: 3.4, t: 5.9, s: 2.4 },
]
  .map(p => `<i style="--ex:${p.x}%;--ed:${p.d}s;--et:${p.t}s;--es:${p.s}px"></i>`)
  .join('');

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
  private deckMasterOpen = false;
  private deckFilterOpen = false;
  private deckStatsOpen = false;
  private deckInOnly = false;
  private pendingSwapCardId: string | null = null;
  private colFilterOpen = false;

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

  // v3.0 Missions & 7-Day Attendance Modal
  private missionModalOpen = false;
  private missionSubTab: 'attendance' | 'missions' = 'attendance';
  private day7BossChoice = 'd_demon';

  // v3.0 Phase 2: 7-Region World Map, Stage Briefing & Onboarding
  private worldViewMode: 'world' | 'region' = 'world';
  private selectedRegionId = 'reg_border';
  private briefingStageId: string | null = null;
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
    this.deckMasterOpen = false;
    this.deckFilterOpen = false;
    this.deckStatsOpen = false;
    this.deckInOnly = false;
    this.pendingSwapCardId = null;
    this.colFilterOpen = false;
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
    const masterEq = resolveMasterEquipBonus(this.save, deck.masterId);
    const discoveredCount = COLLECTIBLE_CARDS.filter(c => isCardDiscovered(this.save, c.id)).length;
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

    const regionStepPips = WORLD_REGIONS.map(r => {
      const done = r.stages.every(s => this.save.clearedStages.includes(s.id));
      const cur = r.id === activeRegion.id && !done;
      return `<i class="${done ? 'done' : cur ? 'current' : ''}"></i>`;
    }).join('');

    // Onboarding next-step banner for early guided stage progression
    let onboardingBannerHtml = '';
    if (!fullyUnlocked) {
      const borderCleared = WORLD_REGIONS[0].stages.filter(s => this.save.clearedStages.includes(s.id)).length;
      const stepHint =
        borderCleared < 2
          ? `국경 마을 ${borderCleared}/5 진행 중 · 2관문 돌파 시 [덱 편성 & 마스터 무장] 해금`
          : borderCleared === 2
            ? `3관문 돌파 시 [소환 성소 & 첫 10회 무료 소환] 해금!`
            : borderCleared === 3
              ? `4관문 돌파 시 [3장 랜덤 조합] 해금!`
              : `5관문 보스 돌파 시 [5대 속성 월드맵 & 자유 대전] 완전 해금!`;
      onboardingBannerHtml = `
        <div class="lobby-onboard-banner">
          <span class="lob-text">🧭 ${stepHint}</span>
          <button class="lob-skip-btn" data-act="skipOnboarding">⚡ 튜토리얼 건너뛰기</button>
        </div>
      `;
    }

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
      <div class="screen home-screen">
        <!-- 1. Floating Top HUD (Dual Currency: Gems + Gold) -->
        <header class="lobby-topbar">
          <button class="lobby-master-badge" data-nav="deck" title="출전 마스터 및 덱 편성">
            ${renderFaceHtml(m.motif, m.el)}
            <span class="lmb-info">
              <span class="lmb-top">
                <strong class="lmb-name">${m.name}</strong>
              </span>
              <span class="lmb-sub">${deck.name}(${deck.cards.length}장) · 도감 ${discoveredCount}/${COLLECTIBLE_CARDS.length}</span>
            </span>
          </button>

          <div class="lobby-hud-right">
            <button class="gem-capsule" data-act="goGemShop" title="보유 보석 · 성좌 소환소 이동">
              ${pxIcon('gem', 12)}
              <span>${gems.toLocaleString()}</span>
            </button>
            <button class="gold-capsule" data-act="goGoldShop" title="보유 골드 · 부스터 상점 이동">
              ${pxIcon('gold', 12)}
              <span>${this.save.gold.toLocaleString()} G</span>
            </button>
            <button
              class="lobby-sound-btn ${this.save.soundOn ? 'on' : 'off'}"
              data-act="toggleSound"
              aria-label="${this.save.soundOn ? '사운드 끄기' : '사운드 켜기'}"
              title="${this.save.soundOn ? '사운드 켜짐' : '사운드 꺼짐'}"
            >
              ${this.save.soundOn ? LOBBY_ICONS.soundOn : LOBBY_ICONS.soundOff}
            </button>
          </div>
        </header>

        <div class="home-layout">
          <!-- 2. Full-Bleed HD-2D Hero Stage + Live Master Equipment Overlay + Floating Quick Pills -->
          <section class="home-left-col" aria-label="메인 히어로 무대">
            <div class="diorama-quick-hud">
              <button class="dio-hud-pill ${!equipUnlocked ? 'is-gated' : ''}" data-act="openEquipModal" title="마스터 3부위 장비 장착 및 스탯 각인">
                ${pxIcon(equipUnlocked ? 'helm' : 'lock', 13)}
                <span>마스터 무장</span>
              </button>
              <button class="dio-hud-pill ${hasMissionDot ? 'has-dot' : ''} ${!missionUnlocked ? 'is-gated' : ''}" data-act="openMissionModal" title="7일 출석부 및 일일·주간 미션">
                ${pxIcon(missionUnlocked ? 'star' : 'lock', 13)}
                <span>미션 · 출석</span>
                ${hasMissionDot ? '<i class="dock-dot"></i>' : ''}
              </button>
            </div>

            <div class="home-diorama" style="background-image:url('./assets/scenes/${m.el === 'light' ? 'light' : m.el === 'dark' ? 'dark' : 'neutral'}_wide.png')">
              <div class="diorama-ambient"></div>
              <div class="hero-arcane-halo" aria-hidden="true">
                <div class="hah-ring outer"></div>
                <div class="hah-ring inner"></div>
              </div>
              <div class="diorama-vignette"></div>
              <div class="hero-embers" aria-hidden="true">${HERO_EMBERS_HTML}</div>

              <div class="diorama-actors">
                <div class="dio-actor side-l el-${leftCard.el}">
                  <div class="dio-pad"></div>
                  ${renderCharacterSpriteHtml(leftCard.motif)}
                </div>
                <div class="dio-actor center-m el-${m.el}" data-act="openEquipModal" role="button" tabindex="0" title="마스터 장비 커스텀 열기">
                  <div class="dio-pad master"></div>
                  <div class="master-sprite-equip-wrap">
                    ${renderCharacterSpriteHtml(m.motif)}
                    ${renderMasterEquipVisualHtml(masterEq, 'diorama')}
                  </div>
                </div>
                <div class="dio-actor side-r el-${rightCard.el}">
                  <div class="dio-pad"></div>
                  ${renderCharacterSpriteHtml(rightCard.motif, true)}
                </div>
              </div>
            </div>

            <div class="hero-emblem">
              <div class="emblem-ornament" aria-hidden="true"><span></span><i>❖</i><span></span></div>
              <h1 class="home-title">카드 로드</h1>
              <div class="home-title-sub">CARD ROAD</div>
            </div>
          </section>

          <!-- 3. Unified Campaign (7-Region World Map) + Skirmish Launch Stack -->
          <section class="home-right-col" aria-label="전투 출격 메뉴">
            <div class="battle-launch-stack">
              ${onboardingBannerHtml}
              ${this.renderToastBanner()}

              <button class="battle-card-primary" data-nav="stages">
                <span class="bcp-shimmer" aria-hidden="true"></span>
                <div class="bcp-head">
                  <span class="bcp-kicker">STORY CAMPAIGN · ${allWorldCleared ? '7대 성역 완전 정화' : `${activeRegion.name} (${nextWorldStage.stageNo}관문)`}</span>
                  <span class="bcp-prog-num">★ ${totalStars.earned} / ${totalStars.max}${hasWorldChestDot ? ' 🎁' : ''}</span>
                </div>
                <div class="bcp-main">
                  <div class="bcp-copy">
                    <strong class="bcp-title">스토리 모드 · 카드 로드</strong>
                    <span class="bcp-desc">7지역 성좌 월드맵과 다섯 수호자 정화 여정 · <span class="nw">3택 1 전리품 &amp; UR 보스 영입</span></span>
                  </div>
                  <div class="bcp-cta">
                    <span>월드맵</span>
                    ${LOBBY_ICONS.chevron}
                  </div>
                </div>
                <div class="bcp-steps" aria-hidden="true">${regionStepPips}</div>
              </button>

              <button class="battle-card-secondary ${!skirmishUnlocked ? 'is-gated' : ''}" data-nav="skirmish">
                <span class="bcs-icon">${pxIcon(skirmishUnlocked ? 'sword' : 'lock', 18)}</span>
                <span class="bcs-copy">
                  <span class="bcs-top">
                    <strong class="bcs-title">자유 대전</strong>
                    <em class="bcs-tag">${skirmishUnlocked ? 'CUSTOM DUEL' : '국경 5관문 후 해금'}</em>
                  </span>
                  <small class="bcs-desc">원하는 라이벌 아키타입 &amp; AI 난이도 선택 1:1 전술 대결</small>
                </span>
                <span class="bcs-arrow">${LOBBY_ICONS.chevron}</span>
              </button>
            </div>
          </section>
        </div>

        <!-- 4. Fixed 5-Column Bottom Glass Navigation Dock -->
        <nav class="lobby-bottom-dock dock-5col" aria-label="하단 로비 메뉴">
          <button class="dock-tab ${!deckUnlocked ? 'is-gated' : ''}" data-nav="deck">
            <span class="dock-ic">${LOBBY_ICONS.deck}</span>
            <span class="dock-lbl">${deckUnlocked ? '덱 편성' : '🔒 덱 편성'}</span>
          </button>
          <button class="dock-tab ${!craftUnlocked ? 'is-gated' : ''}" data-nav="craft">
            <span class="dock-ic">${LOBBY_ICONS.craft}${hasCraftDot ? '<i class="dock-dot"></i>' : ''}</span>
            <span class="dock-lbl">${craftUnlocked ? '카드 조합' : '🔒 카드 조합'}</span>
          </button>
          <button class="dock-tab ${!shopUnlocked ? 'is-gated' : ''}" data-nav="shop">
            <span class="dock-ic">${LOBBY_ICONS.shop}${canSummon ? '<i class="dock-dot"></i>' : ''}</span>
            <span class="dock-lbl">${shopUnlocked ? '소환 성소' : '🔒 소환 성소'}</span>
          </button>
          <button class="dock-tab" data-nav="collection">
            <span class="dock-ic">${LOBBY_ICONS.collection}${hasMilestoneDot ? '<i class="dock-dot"></i>' : ''}</span>
            <span class="dock-lbl">카드 도감</span>
          </button>
          <button class="dock-tab" data-nav="guide">
            <span class="dock-ic">${LOBBY_ICONS.guide}</span>
            <span class="dock-lbl">전투 규칙</span>
          </button>
        </nav>
      </div>
    `;
  }

  /** v3.0 Phase 2 Module 1: 7-Region Fantasy World Map & Region Winding Road Stage Nodes */
  private renderStages(): string {
    const totalStars = getTotalWorldStars(this.save);
    const fullyUnlocked = isOnboardingFullyUnlocked(this.save);
    const stagesOnboardBanner = !fullyUnlocked
      ? `
        <div class="lobby-onboard-banner">
          <span class="lob-text">🧭 국경 마을 진행에 따라 메뉴가 순차 해금됩니다 (언제든 전체 즉시 해금 가능)</span>
          <button class="lob-skip-btn" data-act="skipOnboarding">⚡ 튜토리얼 건너뛰기</button>
        </div>
      `
      : '';

    // ---- VIEW A: 7-REGION CONSTELLATION WORLD MAP ----
    if (this.worldViewMode === 'world') {
      const roadLinesSvg = WORLD_REGIONS.flatMap(src =>
        src.connections.map(dstId => {
          const dst = getWorldRegion(dstId);
          const unlocked = isRegionUnlocked(this.save, src.id).unlocked && isRegionUnlocked(this.save, dst.id).unlocked;
          return `<line x1="${src.mapX}" y1="${src.mapY}" x2="${dst.mapX}" y2="${dst.mapY}" class="${unlocked ? 'open' : 'sealed'}" />`;
        })
      ).join('');

      const mapPinsHtml = WORLD_REGIONS.map(reg => {
        const lock = isRegionUnlocked(this.save, reg.id);
        const stars = getRegionEarnedStars(this.save, reg.id);
        const clearedCnt = reg.stages.filter(s => this.save.clearedStages.includes(s.id)).length;
        const allCleared = clearedCnt >= reg.stages.length;
        const hasChest = hasClaimableRegionStarChest(this.save, reg.id);
        return `
          <button
            class="wcm-pin el-${reg.el} ${!lock.unlocked ? 'locked' : allCleared ? 'cleared' : 'active'}"
            style="left:${reg.mapX}%;top:${reg.mapY}%"
            data-enter-region="${reg.id}"
            title="${lock.unlocked ? `${reg.name} 입장` : lock.reason}"
          >
            <span class="wp-badge">${!lock.unlocked ? '🔒' : allCleared ? '🚩' : `${clearedCnt}/${reg.stages.length}`}</span>
            <strong class="wp-name">${reg.name}</strong>
            <small class="wp-stars">★ ${stars.earned}/${stars.max}${hasChest ? ' 🎁' : ''}</small>
          </button>
        `;
      }).join('');

      const regionCardsHtml = WORLD_REGIONS.map(reg => {
        const lock = isRegionUnlocked(this.save, reg.id);
        const stars = getRegionEarnedStars(this.save, reg.id);
        const clearedCnt = reg.stages.filter(s => this.save.clearedStages.includes(s.id)).length;
        const allCleared = clearedCnt >= reg.stages.length;
        const tDef = TERRAIN_DEFS[reg.terrain];
        const hasChest = hasClaimableRegionStarChest(this.save, reg.id);
        return `
          <div class="rpg-panel world-reg-card el-${reg.el} ${reg.id === 'reg_constellation' ? 'is-finale' : ''} ${!lock.unlocked ? 'locked' : allCleared ? 'cleared' : 'open'}">
            ${renderFaceHtml('master_kain', reg.el, reg.bossSprite)}
            <div class="wrc-body">
              <div class="wrc-top">
                <strong>${reg.name}</strong>
                <span class="gate-pill ${allCleared ? 'clear' : lock.unlocked ? 'next' : 'sealed'}">
                  ${allCleared ? '✓ 정화 완료' : lock.unlocked ? `${clearedCnt}/${reg.stages.length} 관문` : '🔒 봉인'}
                </span>
                <span class="wrc-star-pill">★ ${stars.earned}/${stars.max}${hasChest ? ' 🎁' : ''}</span>
              </div>
              <small class="wrc-sub">${reg.subtitle}</small>
              <div class="wrc-terrain">
                ${pxElementIcon(tDef.el, 11)} <b>지형 · ${tDef.name}</b>: ${tDef.shortDesc}
              </div>
              ${!lock.unlocked && lock.reason ? `<small class="wrc-lock-note">${lock.reason}</small>` : ''}
            </div>
            <div class="wrc-actions">
              ${reg.id === 'reg_border' ? `<button class="btn small ghost" data-play-vn="prologue" title="오프닝 프롤로그 다시보기">📖 서막</button>` : ''}
              <button class="btn small ${lock.unlocked ? 'gold' : 'ghost'}" data-enter-region="${reg.id}">
                ${lock.unlocked ? '입장 ▸' : '잠김'}
              </button>
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="screen stages-screen worldmap-screen">
          <div class="topbar">
            <button class="btn small ghost" data-nav="home">← 로비</button>
            <h2>성좌 월드맵</h2>
            <span class="gold-pill">★ ${totalStars.earned}/${totalStars.max}</span>
          </div>

          ${stagesOnboardBanner}
          ${this.renderToastBanner()}

          <!-- Interactive 7-Region Constellation Continent Map -->
          <div class="world-constellation-map">
            <div class="wcm-glow" aria-hidden="true"></div>
            <svg class="wcm-roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              ${roadLinesSvg}
            </svg>
            ${mapPinsHtml}
          </div>

          <div class="sec-label">7대 성역 상세 &amp; 자유 진입 (국경 돌파 후 5대 속성 자유 선택)</div>
          <div class="landscape-2col world-reg-grid">
            ${regionCardsHtml}
          </div>
        </div>
      `;
    }

    // ---- VIEW B: REGION INTERNAL ROAD NODE MAP & CUMULATIVE STAR REWARD TRACK ----
    const reg = getWorldRegion(this.selectedRegionId);
    const regStars = getRegionEarnedStars(this.save, reg.id);
    const tDef = TERRAIN_DEFS[reg.terrain];
    const claimedChests = new Set(this.save.regionStarClaims ?? []);
    const nextTargetStage = reg.stages.find(
      s => !this.save.clearedStages.includes(s.id) && isWorldStageUnlocked(this.save, s.id)
    );

    const chestsHtml = reg.starChests
      .map(ch => {
        const isClaimed = claimedChests.has(ch.id);
        const canClaim = !isClaimed && regStars.earned >= ch.reqStars;
        const c = getCard(ch.rewardCardId);
        const g = gradeOf(ch.rewardCardId);
        return `
          <div class="ms-chest reg-star-chest ${canClaim ? 'ready' : isClaimed ? 'claimed' : 'locked'}">
            <div class="msc-top">
              <span class="msc-req">★ <strong>${ch.reqStars} 달성</strong></span>
              <span class="msc-prog">${Math.min(regStars.earned, ch.reqStars)}/${ch.reqStars}</span>
            </div>
            <div class="msc-reward">
              <span class="nw">${pxIcon('gem', 10)} +${ch.rewardGems}</span>
              <span class="msc-card">+ ${c.name}(${GRADE_NAMES[g]})</span>
              ${ch.titleBadge ? `<span class="msc-title">칭호「${ch.titleBadge}」</span>` : ''}
            </div>
            ${
              canClaim
                ? `<button class="btn small gold msc-btn" data-claim-reg-chest="${ch.id}">보상 수령!</button>`
                : isClaimed
                  ? `<span class="msc-done">✓ 수령 완료</span>`
                  : `<span class="msc-wait">+${ch.rewardGold}G 포함</span>`
            }
          </div>
        `;
      })
      .join('');

    const roadTrackPips = reg.stages
      .map(st => {
        const isCleared = this.save.clearedStages.includes(st.id);
        const isUnlocked = isWorldStageUnlocked(this.save, st.id);
        const isNext = nextTargetStage?.id === st.id;
        const stars = getStageStarArray(this.save, st.id);
        const starCnt = Number(stars[0]) + Number(stars[1]) + Number(stars[2]);
        const icon = !isUnlocked
          ? '🔒'
          : st.nodeKind === 'boss'
            ? '💀'
            : st.nodeKind === 'elite'
              ? '👑'
              : st.stageNo;
        return `
          <button
            class="road-pip-node ${isCleared ? 'done' : ''} ${isNext ? 'active' : ''} ${!isUnlocked ? 'locked' : ''} kind-${st.nodeKind}"
            data-open-briefing="${st.id}"
            ${!isUnlocked ? 'disabled' : ''}
            title="${isUnlocked ? `${st.stageNo}관문 · ${st.name}` : `${st.stageNo}관문 · ${st.name} (잠김)`}"
          >
            <span>${icon}</span>
            ${isCleared ? `<small>${'★'.repeat(starCnt)}</small>` : !isUnlocked ? `<small>${st.stageNo}</small>` : ''}
          </button>
        `;
      })
      .join('');

    const stageCardsHtml = reg.stages
      .map(st => {
        const isCleared = this.save.clearedStages.includes(st.id);
        const isUnlocked = isWorldStageUnlocked(this.save, st.id);
        const isNext = nextTargetStage?.id === st.id;
        const stars = getStageStarArray(this.save, st.id);
        const starIcons = stars.map(ok => (ok ? '★' : '☆')).join('');
        const kindTag =
          st.nodeKind === 'boss'
            ? '<span class="gate-pill boss-pill">💀 최종 보스</span>'
            : st.nodeKind === 'elite'
              ? '<span class="gate-pill elite-pill">👑 엘리트</span>'
              : '';

        return `
          <div class="rpg-panel stage-card road-stage-card el-${st.el} ${isCleared ? 'cleared' : ''} ${isNext ? 'next-target' : ''} ${!isUnlocked ? 'locked' : ''} ${st.nodeKind === 'boss' ? 'boss' : ''}">
            <div class="gate-node ${isCleared ? 'done' : isNext ? 'active' : 'sealed'}">
              <span class="gn-roman">${st.nodeKind === 'boss' ? '💀' : st.nodeKind === 'elite' ? '👑' : st.stageNo}</span>
            </div>
            ${renderFaceHtml(MASTERS[st.masterId].motif, st.el, st.guardian ? 'stag' : st.sprite)}
            <div class="stage-info">
              <div class="stage-title-row">
                <span class="stage-title">제${st.stageNo}관문</span>
                ${kindTag}
                ${
                  isNext
                    ? '<span class="gate-pill next">NEXT</span>'
                    : isCleared
                      ? `<span class="gate-pill clear">🚩 ${starIcons}</span>`
                      : '<span class="gate-pill sealed">🔒 잠김</span>'
                }
              </div>
              <div class="stage-name">${stageMark(st, 14)} ${st.name}</div>
              <div class="stage-meta">
                <span>${st.archetype}</span>
                <span class="nw stage-stat-pill">HP ${st.hp}</span>
              </div>
              <div class="stage-meta stage-reward">
                <span>★3: ${st.star3Rule.label}</span>
              </div>
            </div>
            ${
              isUnlocked
                ? `<button class="btn small ${isNext ? 'gold' : 'ghost'} stage-cta-btn" data-open-briefing="${st.id}">
                    ${isNext ? '브리핑 ▸' : '상세·재도전'}
                  </button>`
                : `<button class="stage-seal-badge" disabled aria-label="잠긴 관문">
                    ${pxIcon('lock', 13)}
                    <span>봉인</span>
                  </button>`
            }
          </div>
        `;
      })
      .join('');

    return `
      <div class="screen stages-screen region-road-screen">
        <div class="topbar">
          <button class="btn small ghost" data-act="backToWorldMap">← 월드맵</button>
          <h2>${reg.name}</h2>
          <span class="gold-pill">★ ${regStars.earned}/${regStars.max}</span>
        </div>

        ${stagesOnboardBanner}

        <div class="campaign-road-banner el-${reg.el}">
          <div class="cr-head">
            <div>
              <span class="cr-kicker">TERRAIN · 지형 효과: ${tDef.name}</span>
              <strong class="cr-sub">${tDef.fullDesc}</strong>
            </div>
          </div>
          <div class="road-pip-track">${roadTrackPips}</div>
        </div>

        <div class="reg-chest-grid" aria-label="지역 누적 별 달성 보상">
          ${chestsHtml}
        </div>

        ${this.renderToastBanner()}
        <div class="landscape-2col stages-grid">${stageCardsHtml}</div>
      </div>
    `;
  }

  /** Pre-Battle Stage Briefing Modal (Enemy Archetype, Terrain, Band Odds, 3-Star Checklist, Story Replay, Launch) */
  private renderStageBriefingModal(): string {
    if (!this.briefingStageId) return '';
    const st = getWorldStage(this.briefingStageId);
    if (!st) return '';
    const isUnlocked = isWorldStageUnlocked(this.save, st.id);
    if (!isUnlocked) return '';

    const isCleared = this.save.clearedStages.includes(st.id);
    const stars = getStageStarArray(this.save, st.id);
    const tDef = TERRAIN_DEFS[st.terrain];
    const bandOdds = getStageBandOdds(st);
    const deck = getActiveDeck(this.save);
    const deckOk = validateDeck(deck.cards, this.save.collection).ok;

    const oddsChips = GRADES.map((g, i) => ({ grade: g, pct: bandOdds[i] }))
      .filter(o => o.pct > 0)
      .map(o => `<span class="rc3-odd-pill g${o.grade}">${GRADE_NAMES[o.grade]} <b>${o.pct}%</b></span>`)
      .join('');

    return `
      <div class="modal-backdrop" data-close-briefing="1">
        <div class="rpg-panel briefing-modal el-${st.el}" data-modal-body="1">
          <div class="dc-header">
            <div class="dc-title">
              <div class="dc-badges">
                <span class="dc-pill rar-tag">${st.nodeKind === 'boss' ? '💀 BOSS SHOWDOWN' : st.nodeKind === 'elite' ? '👑 ELITE GATE' : `GATE ${st.stageNo}`}</span>
                <span class="dc-pill">${st.title}</span>
              </div>
              <div class="dc-name">${st.name}</div>
            </div>
            <button class="btn-icon" data-close-briefing="1" aria-label="닫기">✕</button>
          </div>

          <div class="brief-foe-box">
            ${renderFaceHtml(MASTERS[st.masterId].motif, st.el, st.guardian ? 'stag' : st.sprite)}
            <div class="bfb-info">
              <strong>${st.archetype} · 적 마스터 HP ${st.hp}${st.manaBonus > 0 ? ` · 마나+${st.manaBonus}` : ''}</strong>
              <small>"${st.quote}"</small>
            </div>
          </div>

          <div class="brief-terrain-box">
            <strong>${pxElementIcon(tDef.el, 12)} 지역 지형 효과 — ${tDef.name}</strong>
            <span>${tDef.fullDesc}</span>
            ${st.nodeKind === 'boss' ? `<em class="brief-phase2-warn">⚡ 보스 2페이즈 경고: 보스 체력 50% 이하 도달 시 오염된 봉인이 폭주(공격력 +1 · 보호 결계 · 호위 정예 즉시 소환)합니다!</em>` : ''}
          </div>

          <div class="brief-stars-box">
            <div class="sec-label">별 3개 달성 조건 (누적 합산 기록)</div>
            <div class="bsb-row ${stars[0] ? 'done' : ''}"><span>${stars[0] ? '★' : '☆'}</span><strong>스테이지 승리</strong></div>
            <div class="bsb-row ${stars[1] ? 'done' : ''}"><span>${stars[1] ? '★' : '☆'}</span><strong>내 마스터 남은 체력 50% 이상으로 승리</strong></div>
            <div class="bsb-row ${stars[2] ? 'done' : ''}"><span>${stars[2] ? '★' : '☆'}</span><strong>${st.star3Rule.label}</strong></div>
          </div>

          <div class="brief-loot-box">
            <div class="dcs-head">
              <strong>🎁 클리어 보상 &amp; 3택 1 전리품 확률</strong>
              <span class="dcs-stamp">희귀+ 천장 ${this.save.stageRewardPity ?? 0}/${STAGE_REWARD_PITY_LIMIT}</span>
            </div>
            <div class="rc3-odds-row" style="justify-content:flex-start">${oddsChips}</div>
            <small class="plat-note">
              ${!isCleared
                ? `✦ 첫 클리어 특전: 골드 +${st.rewardGold + st.firstClearGold}G 및 3택 1 카드 전원 +1등급 상향 보장!`
                : `반복 클리어 보상: +${Math.max(25, Math.round(st.rewardGold * 0.6))}G · 지역 속성 80% 집중 3택 1 카드 제공`}
            </small>
            ${
              st.bossRewardCardId && !isCleared
                ? `<div class="grade-gains">👑 보스 첫 정화 확정 합류: <b>${getCard(st.bossRewardCardId).name}</b>${st.bossRewardEquipId ? ` + 무장 [${getEquipDef(st.bossRewardEquipId).name}]` : ''}${st.bossRewardGems ? ` + ${st.bossRewardGems} 💎` : ''}</div>`
                : ''
            }
          </div>

          <div class="brief-story-btns">
            ${st.preVnId ? `<button class="btn small ghost" data-play-vn="${st.preVnId}">📖 전투 전 스토리 보기</button>` : ''}
            ${st.postVnId && isCleared ? `<button class="btn small ghost" data-play-vn="${st.postVnId}">📖 정화 후 스토리 보기</button>` : ''}
            ${getFeatureUnlockStatus(this.save, 'deck').unlocked ? `<button class="btn small ghost" data-nav="deck">🃏 덱 교체 (${deck.name})</button>` : ''}
          </div>

          <button class="btn gold brief-launch-btn" data-launch-world-stage="${st.id}" ${deckOk ? '' : 'disabled'}>
            ⚔ 출격 개시 (${deck.name} · ${deck.cards.length}장)
          </button>
        </div>
      </div>
    `;
  }

  /** v3.0 Phase 2 Module 5: Welcome Prologue & Starter Master Selection Modal (with Instant Full Skip!) */
  private renderWelcomeOnboardingModal(): string {
    if (!this.shouldShowWelcomeOnboarding()) return '';
    const picked = this.pendingStarterMaster;

    const starterSpecs: { id: MasterDef['id']; shortTag: string; deckTheme: string; styleTag: string }[] = [
      { id: 'kain', shortTag: '화염 속공', deckTheme: '적염 용기사단 (24장)', styleTag: '화염 속공 · 제물 돌파' },
      { id: 'sera', shortTag: '성광 수호', deckTheme: '성광 정령수호 (24장)', styleTag: '성광 보호막 · 회복 운영' },
      { id: 'nox', shortTag: '어둠 불사', deckTheme: '심연 언데드 (24장)', styleTag: '어둠 불사 · 묘지 역전' },
    ];
    const selSpec = starterSpecs.find(s => s.id === picked) ?? starterSpecs[0];
    const selM = MASTERS[selSpec.id];
    const selShortName = selM.name.split(' ').pop() ?? selM.name;

    return `
      <div class="modal-backdrop">
        <div class="rpg-panel welcome-onboard-modal" data-modal-body="1">
          <div class="wom-top">
            <div class="wom-head-copy">
              <span class="spb-kicker">WELCOME TO CARD ROAD · 여정의 시작</span>
              <h2 class="wom-title">운명의 주역 소환사를 선택하세요</h2>
            </div>
            <button class="btn small gold wom-skip-top" data-act="skipWithStarterMaster">
              ⚡ 튜토리얼 건너뛰기
            </button>
          </div>

          <div class="wom-intro-row">
            <p class="wom-desc">
              세 소환사 중 첫 여정을 이끌 주인공을 선택하세요. (나머지 두 마스터와 덱도 언제든 자유 교체 가능!)
            </p>
            <button class="btn small ghost wom-prologue-btn" data-play-vn="prologue">
              📖 서막 스토리 보기
            </button>
          </div>

          <div class="wom-masters-grid" role="tablist" aria-label="주역 소환사 선택">
            ${starterSpecs
              .map(sp => {
                const m = MASTERS[sp.id];
                const isOn = picked === sp.id;
                return `
                  <button class="wom-master-card el-${m.el} ${isOn ? 'on' : ''}" data-pick-starter="${sp.id}" role="tab" aria-selected="${isOn}">
                    ${renderFaceHtml(m.motif, m.el)}
                    <strong>${m.name.split(' ').pop()}</strong>
                    <span class="wmc-tag">${pxElementIcon(m.el, 10)} ${sp.shortTag}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="wom-selected-detail el-${selM.el}">
            <div class="wsd-sprite">
              <div class="dio-pad master"></div>
              ${renderCharacterSpriteHtml(selM.motif)}
            </div>
            <div class="wsd-info">
              <div class="wsd-head">
                <strong>${selM.name}</strong>
                <span class="wmc-tag">${selSpec.styleTag}</span>
              </div>
              <small class="wmc-deck">🃏 시작 덱: <b>${selSpec.deckTheme}</b> · 기본 HP ${selM.hp} / ATK ${selM.atk}</small>
              <small class="wmc-skill">${pxIcon('star', 10)} <b>${selM.skillName}</b> (소울 ${selM.skillCost}): ${selM.skillDesc}</small>
            </div>
          </div>

          <div class="wom-cta-row">
            <button class="btn gold" data-act="confirmStarterMaster">
              ⚔ ${selShortName}(으)로 스토리 시작 (단계별 가이드)
            </button>
          </div>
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
                  <div class="vs-sprite-box master-sprite-equip-wrap">
                    ${renderCharacterSpriteHtml(myMaster.motif)}
                    ${renderMasterEquipVisualHtml(myEq, 'diorama')}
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
    const perCard: Record<string, number> = {};
    const perMythic: Record<string, number> = {};
    const tribeCounts: Record<string, number> = {};
    let lv1 = 0, lv2 = 0, lv3 = 0, spells = 0, traps = 0, lands = 0;
    for (const id of deck.cards) {
      inDeck[id] = (inDeck[id] ?? 0) + 1;
      const b = baseId(id);
      perCard[b] = (perCard[b] ?? 0) + 1;
      if (gradeOf(id) === 5) perMythic[b] = (perMythic[b] ?? 0) + 1;
      const c = getCard(id);
      if (c.type === 'creature') {
        if (c.tier === 3) lv3++;
        else if (c.tier === 2) lv2++;
        else lv1++;
        if (c.tribe) tribeCounts[c.tribe] = (tribeCounts[c.tribe] ?? 0) + 1;
      } else if (c.type === 'spell') spells++;
      else if (c.type === 'trap') traps++;
      else lands++;
    }
    const tribeSummaryHtml = Object.entries(tribeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([t, n]) => {
        const tr = TRIBES[t as keyof typeof TRIBES];
        return `<span class="curve-pill" style="border-color:${tr.color}">${tr.name} <strong>${n}</strong></span>`;
      })
      .join('');

    const activeFilterCount = (this.typeFilter !== 'all' ? 1 : 0) + (this.tribeFilter !== 'all' ? 1 : 0);

    const ownedCards = COLLECTIBLE_CARDS.flatMap(c => [...GRADES].reverse().map(g => getCard(withGrade(c.id, g))));
    const filtered = ownedCards.filter(c => {
      if ((this.save.collection[c.id] ?? 0) === 0) return false;
      if (this.deckInOnly && (inDeck[c.id] ?? 0) === 0) return false;
      if (this.elFilter !== 'all' && c.el !== this.elFilter) return false;
      if (this.typeFilter !== 'all' && c.type !== this.typeFilter) return false;
      if (this.tribeFilter !== 'all' && c.tribe !== this.tribeFilter) return false;
      return true;
    });

    const groupedDeck = Object.entries(inDeck)
      .map(([id, count]) => ({ id, count, card: getCard(id), grade: gradeOf(id) }))
      .sort((a, b) => a.card.cost - b.card.cost || (a.card.tier ?? 1) - (b.card.tier ?? 1) || a.card.name.localeCompare(b.card.name, 'ko'));

    const swapInDef = this.pendingSwapCardId ? getCard(this.pendingSwapCardId) : null;
    const swapInGrade = this.pendingSwapCardId ? gradeOf(this.pendingSwapCardId) : 1;
    const canSwapOutEntry = (outId: string): boolean => {
      if (!this.pendingSwapCardId) return false;
      return canReplaceDeckCardWith(deck.cards, outId, this.pendingSwapCardId);
    };

    const hasGradeUpgrades = upgradeDeckToBestGrades(deck.cards, this.save.collection).upgradedCount > 0;

    const curveSummaryBlock = `
      <div class="deck-curve-panel">
        <div class="curve-bar">
          <span class="curve-pill">Lv.1 <strong>${lv1}</strong></span>
          <span class="curve-pill">Lv.2 <strong>${lv2}</strong></span>
          <span class="curve-pill">Lv.3 <strong>${lv3}</strong></span>
          <span class="curve-pill">마법 <strong>${spells}</strong></span>
          <span class="curve-pill">함정 <strong>${traps}</strong></span>
          <span class="curve-pill">랜드 <strong>${lands}</strong></span>
          ${tribeSummaryHtml}
        </div>
      </div>
    `;

    const masterPickerHtml = `
      <div class="master-sheet-body">
        <div class="master-pick-grid">
          ${(Object.keys(MASTERS) as MasterDef['id'][])
            .map(mid => {
              const m = MASTERS[mid];
              const eq = resolveMasterEquipBonus(this.save, mid);
              return `
                <button class="master-pick ${deck.masterId === mid ? 'on' : ''}" data-pick-master="${mid}">
                  ${renderFaceHtml(m.motif, m.el)}
                  <strong class="mp-name">${m.name.split(' ').pop()}</strong>
                  <span class="mp-hp">HP ${m.hp + eq.bonusHp} · ATK ${m.atk + eq.bonusAtk}</span>
                  <small class="mp-skill">${m.skillName}</small>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="master-skill-note">
          ${pxIcon('star', 12)} <strong>${activeMaster.skillName}</strong> (소울 ${effSkillCost}): ${activeMaster.skillDesc}
        </div>
      </div>
    `;

    return `
      <div class="screen deck-screen ${this.pendingSwapCardId ? 'is-swapping' : ''}">
        <div class="topbar deck-topbar">
          <button class="btn small ghost" data-nav="home">← 로비</button>
          <div class="deck-title-group">
            <h2>덱 편성</h2>
            <span class="deck-status-pill ${check.ok ? 'ok' : 'warn'}" title="${check.ok ? `출전 가능 (${MIN_DECK_SIZE}~${MAX_DECK_SIZE}장 가변 덱)` : check.reason}">
              ${deck.cards.length}/${MIN_DECK_SIZE}~${MAX_DECK_SIZE} ${check.ok ? '✓' : '!'}
            </span>
          </div>
          <div class="deck-top-actions">
            <button class="btn small ${hasGradeUpgrades ? 'gold' : 'ghost'}" data-act="upgradeDeckGrades" title="보유 중인 더 높은 등급 카드로 일괄 교체 (전설 1장 제한 자동 준수)">✦ 최고등급</button>
            <button class="btn small gold" data-act="autoDeck">자동 완성</button>
          </div>
        </div>

        ${!check.ok ? `<div class="deck-warn-banner">${check.reason}</div>` : ''}
        ${
          swapInDef
            ? `<div class="quick-swap-banner">
                <span>⇄ <strong>${swapInDef.name}${swapInGrade >= 2 ? ` (${GRADE_NAMES[swapInGrade]})` : ''}</strong> 투입 대기 — 내 덱에서 교체할 카드를 탭하세요</span>
                <button class="qsb-cancel" data-act="cancelQuickSwap">취소 ✕</button>
              </div>`
            : this.toastMsg
              ? this.renderToastBanner()
              : ''
        }

        <div class="deck-workspace">
          <aside class="deck-sidebar">
            <div class="deck-slot-tabs">
              ${this.save.decks
                .map(
                  (d, i) => `
                  <button class="deck-slot-tab ${i === this.save.activeDeckIdx ? 'on' : ''}" data-deck-slot="${i}">
                    <span>${d.name}</span>
                    <b>${d.cards.length}</b>
                  </button>`
                )
                .join('')}
            </div>

            <div class="master-compact-wrap ${this.deckMasterOpen ? 'open' : ''}">
              <div class="master-bar-row">
                <button class="master-compact-bar" data-act="toggleDeckMaster" aria-expanded="${this.deckMasterOpen}">
                  ${renderFaceHtml(activeMaster.motif, activeMaster.el)}
                  <span class="mcb-info">
                    <strong>${activeMaster.name}</strong>
                    <small>HP ${activeMaster.hp + masterEq.bonusHp} · ATK ${activeMaster.atk + masterEq.bonusAtk} · ${activeMaster.skillName}(${effSkillCost})</small>
                  </span>
                  <span class="mcb-toggle">${this.deckMasterOpen ? '닫기 ▴' : '변경 ▾'}</span>
                </button>
                <button class="master-armory-btn" data-act="openEquipModal" title="마스터 3부위 장비 장착 및 스탯 각인">
                  ${pxIcon('helm', 13)}
                  <span>무장</span>
                </button>
              </div>
              <div class="master-collapsible ${this.deckMasterOpen ? 'show-mobile' : ''}">
                ${masterPickerHtml}
              </div>
            </div>

            <div class="mobile-deck-strip-wrap">
              <div class="mds-label">내 덱 <b>${deck.cards.length}</b></div>
              <div class="mobile-deck-strip">
                ${
                  groupedDeck.length
                    ? groupedDeck
                        .map(
                          e => `
                          <button
                            class="mds-chip el-${e.card.el} g${e.grade} ${canSwapOutEntry(e.id) ? 'swap-cand' : ''}"
                            data-deck-tray-tap="${e.id}"
                            title="${this.pendingSwapCardId ? `${e.card.name} 빼고 ${swapInDef?.name} 투입` : `${e.card.name} 1장 해제`}"
                          >
                            <span class="mds-cost">${e.card.cost}</span>
                            <span class="mds-name">${e.card.name}</span>
                            ${e.grade >= 2 ? `<em class="mds-g">${GRADE_NAMES[e.grade][0]}</em>` : ''}
                            <b>×${e.count}</b>
                          </button>`
                        )
                        .join('')
                    : `<span class="mds-empty">아래 카드를 탭해 덱(20~30장)에 등록하세요</span>`
                }
              </div>
            </div>

            <div class="pc-only-curve">
              <div class="sec-label">덱 구성 &amp; 시너지 분포 (20~30장 · 전설/UR 각 1장 제한)</div>
              ${curveSummaryBlock}
            </div>

            <div class="pc-deck-list-wrap">
              <div class="pdl-head">
                <span class="sec-label">현재 편성 (${deck.cards.length} / ${MIN_DECK_SIZE}~${MAX_DECK_SIZE}장)</span>
                <small>${this.pendingSwapCardId ? '교체할 카드 클릭' : '클릭 시 -1 해제'}</small>
              </div>
              <div class="pc-deck-list">
                ${groupedDeck
                  .map(
                    e => `
                    <div class="pdl-row el-${e.card.el} g${e.grade} ${canSwapOutEntry(e.id) ? 'swap-cand' : ''}" data-deck-tray-tap="${e.id}">
                      <span class="pdl-cost">${e.card.cost}</span>
                      <span class="pdl-name">${e.card.name}</span>
                      ${e.grade >= 2 ? `<em class="pdl-grade">${GRADE_NAMES[e.grade]}</em>` : ''}
                      <b class="pdl-qty">×${e.count}</b>
                      <button class="pdl-info" data-inspect-card="${e.id}" aria-label="${e.card.name} 상세">${LOBBY_ICONS.info}</button>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>
          </aside>

          <div class="deck-main">
            <div class="smart-filter-bar">
              <div class="smart-el-strip">
                <button class="el-tab ${this.elFilter === 'all' ? 'on' : ''}" data-el-filter="all">전체</button>
                ${ELEMENT_ORDER.map(
                  el => `<button class="el-tab ${this.elFilter === el ? 'on' : ''}" data-el-filter="${el}" title="${ELEMENTS[el].name}">
                    ${pxElementIcon(el, 11)}<span>${ELEMENTS[el].name}</span>
                  </button>`
                ).join('')}
              </div>
              <div class="smart-actions">
                <button class="smart-btn ${this.deckInOnly ? 'on' : ''}" data-act="toggleDeckInOnly">
                  <span>편성중</span>
                </button>
                <button class="smart-btn ${this.deckFilterOpen || activeFilterCount > 0 ? 'on' : ''}" data-act="toggleDeckFilter">
                  ${LOBBY_ICONS.filter}
                  <span>필터</span>
                  ${activeFilterCount > 0 ? `<b>${activeFilterCount}</b>` : ''}
                </button>
                <button class="smart-btn mobile-curve-btn ${this.deckStatsOpen ? 'on' : ''}" data-act="toggleDeckStats" aria-label="덱 구성 분포">
                  ${LOBBY_ICONS.chart}
                </button>
              </div>
            </div>

            ${
              this.deckFilterOpen
                ? `<div class="smart-drawer">
                    <div class="filter-row">
                      ${(['all', 'creature', 'spell', 'trap', 'land'] as const)
                        .map(
                          tp => `<button class="chip ${this.typeFilter === tp ? 'on' : ''}" data-type-filter="${tp}">
                            ${tp === 'all' ? '모든 종류' : tp === 'creature' ? '생물' : tp === 'spell' ? '마법' : tp === 'trap' ? '함정' : '랜드'}
                          </button>`
                        )
                        .join('')}
                    </div>
                    <div class="filter-row">
                      <button class="chip ${this.tribeFilter === 'all' ? 'on' : ''}" data-tribe-filter="all">모든 종족</button>
                      ${(Object.keys(TRIBES) as Tribe[])
                        .map(
                          tr => `<button class="chip ${this.tribeFilter === tr ? 'on' : ''}" data-tribe-filter="${tr}">${TRIBES[tr].name}</button>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }

            ${this.deckStatsOpen ? `<div class="smart-drawer mobile-only-drawer">${curveSummaryBlock}</div>` : ''}

            <div class="card-grid deck-card-grid">
              ${filtered
                .map(c => {
                  const owned = this.save.collection[c.id] ?? 0;
                  const used = inDeck[c.id] ?? 0;
                  const b = baseId(c.id);
                  const g = gradeOf(c.id);
                  const speciesCap = c.rarity === 'UR' ? MAX_UR_PER_CARD : MAX_COPIES;
                  const gradeCap = g === 5 ? MAX_MYTHIC_PER_CARD : speciesCap;
                  const maxAllowed = Math.min(owned, gradeCap);
                  const canAddRules =
                    used < owned &&
                    (perCard[b] ?? 0) < speciesCap &&
                    (g < 5 || (perMythic[b] ?? 0) < MAX_MYTHIC_PER_CARD);
                  const canAddDirect = canAddRules && deck.cards.length < MAX_DECK_SIZE;
                  const canQuickSwapIn =
                    !canAddDirect &&
                    used < owned &&
                    deck.cards.some(outId => canReplaceDeckCardWith(deck.cards, outId, c.id));
                  const isSwapPending = this.pendingSwapCardId === c.id;
                  const isSwapTarget = used > 0 && canSwapOutEntry(c.id);
                  return `
                    <div class="deck-cell ${used > 0 ? 'in-deck' : ''} ${!canAddDirect && !canQuickSwapIn && used === 0 ? 'maxed' : ''} ${isSwapPending ? 'swap-picked' : ''} ${isSwapTarget ? 'swap-cand-cell' : ''}" data-deck-add="${c.id}">
                      ${renderCardMiniHtml(c.id, { playable: used > 0 || canAddDirect || canQuickSwapIn, slots: { used, max: maxAllowed } })}
                      <button class="card-info-pin" data-inspect-card="${c.id}" aria-label="${c.name} 상세 정보" title="카드 상세">${LOBBY_ICONS.info}</button>
                      ${
                        used > 0
                          ? `<button class="card-rem-pin" data-deck-rem="${c.id}" aria-label="${c.name} 1장 제외" title="${isSwapTarget ? '교체 제외' : '1장 빼기'}">${isSwapTarget ? '⇄' : '−'}</button>`
                          : ''
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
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

  /** v3.0 Module 4: Card Codex with Undiscovered `?` Mystery Sealed Cards + Milestones */
  private renderCollection(): string {
    const prog = getCollectionProgress(this.save);
    const totalCards = COLLECTIBLE_CARDS.length;
    const discoveredTotal = COLLECTIBLE_CARDS.filter(c => isCardDiscovered(this.save, c.id)).length;
    const pct = Math.round((discoveredTotal / totalCards) * 100);
    const activeFilterCount = (this.typeFilter !== 'all' ? 1 : 0) + (this.tribeFilter !== 'all' ? 1 : 0);
    const claimedSet = new Set(this.save.claimedMilestones ?? []);

    const milestonesHtml = COLLECTION_MILESTONES.map(ms => {
      const curVal = getMilestoneProgressValue(ms, prog);
      const isClaimed = claimedSet.has(ms.id);
      const canClaim = !isClaimed && curVal >= ms.target;
      const bonusCard = ms.bonusCardId ? getCard(ms.bonusCardId) : null;
      const bonusGrade = ms.bonusCardId ? GRADE_NAMES[gradeOf(ms.bonusCardId)] : '';
      return `
        <div class="ms-chest ${canClaim ? 'ready' : isClaimed ? 'claimed' : 'locked'}">
          <div class="msc-top">
            <span class="msc-req">${LOBBY_ICONS.chest} <strong>${ms.reqLabel}</strong></span>
            <span class="msc-prog">${Math.min(curVal, ms.target)}/${ms.target}</span>
          </div>
          <div class="msc-reward">
            <span class="nw">${pxIcon('gold', 10)} +${ms.rewardGold}G</span>
            ${bonusCard ? `<span class="nw msc-card">+ ${bonusCard.name}(${bonusGrade})</span>` : ''}
          </div>
          ${
            canClaim
              ? `<button class="btn small gold msc-btn" data-claim-ms="${ms.id}">보상 수령!</button>`
              : isClaimed
                ? `<span class="msc-done">✓ 수령 완료</span>`
                : `<span class="msc-wait">${ms.title}</span>`
          }
        </div>
      `;
    }).join('');

    const filtered = COLLECTIBLE_CARDS.filter(c => {
      if (this.elFilter !== 'all' && c.el !== this.elFilter) return false;
      if (this.typeFilter !== 'all' && c.type !== this.typeFilter) return false;
      if (this.tribeFilter !== 'all' && c.tribe !== this.tribeFilter) return false;
      return true;
    });

    return `
      <div class="screen collection-screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 로비</button>
          <h2>카드 도감</h2>
          <span class="gold-pill">${pxIcon('gold', 12)} ${this.save.gold.toLocaleString()} G</span>
          <span class="codex-pct-pill">발견 ${discoveredTotal}/${totalCards} · ${pct}%</span>
        </div>

        <div class="codex-mastery-bar">
          <div class="cmb-track"><i style="width:${pct}%"></i></div>
        </div>

        ${this.renderToastBanner()}

        <div class="milestone-grid" aria-label="도감 수집 마일스톤 보상">
          ${milestonesHtml}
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
          <div class="smart-actions">
            <button class="smart-btn ${this.colFilterOpen || activeFilterCount > 0 ? 'on' : ''}" data-act="toggleColFilter">
              ${LOBBY_ICONS.filter}
              <span>종류·종족</span>
              ${activeFilterCount > 0 ? `<b>${activeFilterCount}</b>` : ''}
            </button>
          </div>
        </div>

        ${
          this.colFilterOpen
            ? `<div class="smart-drawer">
                <div class="filter-row">
                  ${(['all', 'creature', 'spell', 'trap', 'land'] as const)
                    .map(
                      tp => `<button class="chip ${this.typeFilter === tp ? 'on' : ''}" data-type-filter="${tp}">
                        ${tp === 'all' ? '모든 종류' : tp === 'creature' ? '생물' : tp === 'spell' ? '마법' : tp === 'trap' ? '함정' : '랜드'}
                      </button>`
                    )
                    .join('')}
                </div>
                <div class="filter-row">
                  <button class="chip ${this.tribeFilter === 'all' ? 'on' : ''}" data-tribe-filter="all">모든 종족</button>
                  ${(Object.keys(TRIBES) as Tribe[])
                    .map(
                      tr => `<button class="chip ${this.tribeFilter === tr ? 'on' : ''}" data-tribe-filter="${tr}">${TRIBES[tr].name}</button>`
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }

        <div class="card-grid">
          ${filtered
            .map(c => {
              const codexNo = CODEX_NO_MAP.get(c.id) ?? 1;
              if (!isCardDiscovered(this.save, c.id)) {
                return `
                  <div class="codex-cell is-mystery" data-inspect-mystery="${c.id}" data-codex-no="${codexNo}">
                    ${renderMysteryCardHtml(c, codexNo)}
                  </div>
                `;
              }
              const best = [...GRADES].reverse().map(g => withGrade(c.id, g)).find(id => (this.save.collection[id] ?? 0) > 0);
              const total = GRADES.reduce((n, g) => n + (this.save.collection[withGrade(c.id, g)] ?? 0), 0);
              const anyLocked = GRADES.some(g => isCardLocked(this.save, withGrade(c.id, g)));
              return `
                <div class="codex-cell" data-inspect-card="${best ?? c.id}">
                  ${renderCardMiniHtml(best ?? c.id, { playable: total > 0, badge: total > 0 ? `${total}장` : '기록됨' })}
                  ${anyLocked ? '<span class="card-lock-pin" title="잠금 보호 중">★</span>' : ''}
                </div>
              `;
            })
            .join('')}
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
                <h3>2×3 전술 진형 &amp; 마스터 무장</h3>
                <small>전열이 후열과 마스터를 호위하며, 마스터 3부위 장비가 전투에 반영됩니다</small>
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
                <div class="fd-tile back master">${pxIcon('crown', 14)}<span>무장 마스터</span></div>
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

  /** v3.0 Module 3: Master 3-Slot Equipment Customization & Stat Rune Engraving Studio Modal */
  private renderEquipModal(): string {
    if (!this.equipModalOpen) return '';
    const deck = getActiveDeck(this.save);
    const mid = this.equipMasterId ?? deck.masterId;
    const m = MASTERS[mid];
    const eqIds = getMasterEquippedIds(this.save, mid);
    const bonus = resolveMasterEquipBonus(this.save, mid);
    const unlocked = new Set(this.save.unlockedEquip ?? []);

    const activeEquipId = eqIds[this.equipSlotTab];
    const activeEquipDef = getEquipDef(activeEquipId);
    const activeRuneId = getEquipRuneId(this.save, activeEquipId);

    const passives: string[] = [];
    if (bonus.firstTurnMana > 0) passives.push(`첫턴 마나 +${bonus.firstTurnMana}`);
    if (bonus.skillCostDiscount > 0) passives.push(`스킬 소울 -${bonus.skillCostDiscount}`);
    if (bonus.skillPowerBonus > 0) passives.push(`스킬 위력 +${bonus.skillPowerBonus}`);
    if (bonus.masterWard > 0) passives.push(`전투 시작 빙벽 ${bonus.masterWard}`);
    if (bonus.armorDamageReduct > 0) passives.push(`피격 감소 -${bonus.armorDamageReduct}`);
    if (bonus.thornsReflect > 0) passives.push(`근접 반사 ${bonus.thornsReflect}`);
    if (bonus.turnRegen > 0) passives.push(`턴당 재생 +${bonus.turnRegen}`);
    if (bonus.onMasterHitLifesteal > 0) passives.push(`공격 흡혈 +${bonus.onMasterHitLifesteal}`);
    if (bonus.onMasterHitBurn > 0) passives.push(`공격 화상(${bonus.onMasterHitBurn}턴)`);
    if (bonus.onMasterHitFreeze) passives.push(`공격 빙결`);
    if (bonus.onMasterHitPoison > 0) passives.push(`공격 맹독(${bonus.onMasterHitPoison}턴)`);
    if (bonus.firstSummonShield) passives.push(`첫 소환 보호막`);
    if (bonus.firstAllyDeathHeal > 0) passives.push(`첫 전사 회복 +${bonus.firstAllyDeathHeal}`);

    const slotItems = EQUIP_ITEMS.filter(it => it.slot === this.equipSlotTab);

    return `
      <div class="modal-backdrop" data-close-equip="1">
        <div class="rpg-panel equip-studio-modal el-${m.el}" data-modal-body="1">
          <div class="dc-header">
            <div class="dc-title">
              <div class="dc-badges">
                <span class="dc-pill rar-tag">MASTER ARMORY</span>
                <span class="gold-pill">${pxIcon('gold', 11)} ${this.save.gold.toLocaleString()} G</span>
              </div>
              <div class="dc-name">마스터 무장 &amp; 스탯 각인 공방</div>
            </div>
            <button class="btn-icon" data-close-equip="1" aria-label="닫기">✕</button>
          </div>

          ${this.renderToastBanner()}

          <div class="eqs-master-tabs">
            ${(Object.keys(MASTERS) as MasterDef['id'][])
              .map(
                id => `<button class="chip ${mid === id ? 'on' : ''}" data-eq-master="${id}">
                  ${pxElementIcon(MASTERS[id].el, 11)} ${MASTERS[id].name}
                </button>`
              )
              .join('')}
          </div>

          <div class="eqs-showcase">
            <div class="eqs-stage el-${m.el}">
              <div class="dio-pad master"></div>
              <div class="master-sprite-equip-wrap is-studio">
                ${renderCharacterSpriteHtml(m.motif)}
                ${renderMasterEquipVisualHtml(bonus, 'studio')}
              </div>
            </div>
            <div class="eqs-telemetry">
              <div class="eqs-stat-row">
                <span class="eqs-stat"><strong>HP ${m.hp + bonus.bonusHp}</strong><small>(기본 ${m.hp} +${bonus.bonusHp})</small></span>
                <span class="eqs-stat"><strong>ATK ${m.atk + bonus.bonusAtk}</strong><small>(기본 ${m.atk} +${bonus.bonusAtk})</small></span>
              </div>
              <div class="eqs-skill-line">
                ${pxIcon('star', 11)} <b>${m.skillName}</b> · 소울 ${Math.max(1, m.skillCost - bonus.skillCostDiscount)}
              </div>
              <div class="eqs-passive-chips">
                ${passives.length > 0 ? passives.map(p => `<span>✦ ${p}</span>`).join('') : '<span>기본 무장 활성 중</span>'}
              </div>
            </div>
          </div>

          <div class="eqs-slot-tabs">
            ${(['head', 'armor', 'weapon'] as const)
              .map(slot => {
                const eqDef = getEquipDef(eqIds[slot]);
                const rune = EQUIP_CUSTOM_RUNES[getEquipRuneId(this.save, eqDef.id)];
                const iconName = slot === 'head' ? 'helm' : slot === 'armor' ? 'armor' : 'sword';
                return `
                  <button class="eqs-slot-tab ${this.equipSlotTab === slot ? 'on' : ''}" data-eq-slot="${slot}">
                    <span class="est-top">${pxIcon(iconName, 13)} <strong>${EQUIP_SLOT_LABELS[slot].name}</strong></span>
                    <small class="est-item">${eqDef.name}</small>
                    <em class="est-rune" style="color:${rune.color}">${rune.shortLabel}</em>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="eqs-rune-box">
            <div class="erb-head">
              <span>🔨 <b>${activeEquipDef.name}</b> 커스텀 스탯 각인</span>
              ${
                this.save.gold < ENGRAVE_GOLD_COST
                  ? `<small class="erb-lack">골드 부족 (${pxIcon('gold', 10)} ${ENGRAVE_GOLD_COST} G 필요)</small>`
                  : `<small>변경 비용 ${pxIcon('gold', 10)} ${ENGRAVE_GOLD_COST} G</small>`
              }
            </div>
            <div class="erb-runes">
              ${(Object.keys(EQUIP_CUSTOM_RUNES) as EquipCustomRuneId[])
                .map(rid => {
                  const r = EQUIP_CUSTOM_RUNES[rid];
                  const isCur = activeRuneId === rid;
                  return `
                    <button
                      class="erb-rune-btn ${isCur ? 'on' : ''}"
                      style="--rc:${r.color}"
                      data-engrave-equip="${activeEquipId}"
                      data-engrave-rune="${rid}"
                      ${isCur || this.save.gold < ENGRAVE_GOLD_COST ? 'disabled' : ''}
                      title="${r.desc}"
                    >
                      <strong>${r.shortLabel}</strong>
                      <small>${isCur ? '✓ 각인중' : r.name}</small>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="eqs-items-grid">
            ${slotItems
              .map(it => {
                const isEquipped = activeEquipId === it.id;
                const isOwned = unlocked.has(it.id) || it.unlockGold === 0;
                const rune = EQUIP_CUSTOM_RUNES[getEquipRuneId(this.save, it.id)];
                return `
                  <div class="eqs-item-card el-${it.el} ${isEquipped ? 'equipped' : ''} ${!isOwned ? 'locked' : ''}">
                    <div class="eic-icon">${renderEquipPixelSvg(it.id, 28)}</div>
                    <div class="eic-body">
                      <div class="eic-top">
                        ${pxElementIcon(it.el, 11)}
                        <strong>${it.name}</strong>
                        <span class="eic-rar rar-${it.rarity}">${it.rarity}</span>
                      </div>
                      <small class="eic-desc">${it.desc}</small>
                      <span class="eic-rune" style="color:${rune.color}">각인: ${rune.name} (${rune.shortLabel})</span>
                    </div>
                    ${
                      isEquipped
                        ? `<span class="eic-eq-badge">✓ 장착중</span>`
                        : isOwned
                          ? `<button class="btn small ghost" data-equip-item="${it.id}">장착</button>`
                          : `<button class="btn small gold" data-unlock-equip="${it.id}" ${this.save.gold < it.unlockGold ? 'disabled' : ''}>
                              ${pxIcon('gold', 10)} ${it.unlockGold}G 해금
                            </button>`
                    }
                  </div>
                `;
              })
              .join('')}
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
    const c = getCard(this.craftReveal.cardId);
    const g = gradeOf(c.id);
    const gains = gradeGains(getCard(baseId(c.id)), c);
    return `
      <div class="modal-backdrop" data-close-craft-reveal="1">
        <div class="rpg-panel craft-reveal-modal el-${c.el} g${g}" data-modal-body="1">
          <div class="crm-kicker">${this.craftReveal.kicker ?? 'ARCANE SYNTHESIS · 비전 연성 완료'}</div>
          <h2 class="crm-title">${this.craftReveal.title}</h2>
          <div class="crm-sub">${this.craftReveal.subtitle}</div>
          <div class="crm-stage">
            <div class="crm-halo" aria-hidden="true"></div>
            <div class="crm-card">${renderCardMiniHtml(c.id, { badge: this.craftReveal.newlyDiscovered ? '🔓 봉인 해제!' : `${GRADE_NAMES[g]} 획득` })}</div>
          </div>
          ${gains.length ? `<div class="grade-gains">✦ ${gains.join(' · ')}</div>` : ''}
          <div class="crm-btns">
            <button class="btn ghost" data-inspect-card="${c.id}">상세 정보</button>
            <button class="btn gold" data-close-craft-reveal="1">확인</button>
          </div>
        </div>
      </div>
    `;
  }

  public render() {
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
    const stripSelectors = '.smart-el-strip, .filter-row, .mobile-deck-strip, .pc-deck-list, .deck-card-grid, .summon-sub-strip, .road-pip-track';
    const kept =
      this.shownScreen === this.screen
        ? [
            old?.scrollTop ?? 0,
            old?.parentElement?.scrollTop ?? 0,
            window.scrollY,
            ...Array.from(this.root.querySelectorAll(stripSelectors), el =>
              el.classList.contains('pc-deck-list') || el.classList.contains('deck-card-grid') ? el.scrollTop : el.scrollLeft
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
        if (el.classList.contains('pc-deck-list') || el.classList.contains('deck-card-grid')) el.scrollTop = kept[3 + n] ?? 0;
        else el.scrollLeft = kept[3 + n] ?? 0;
      });
    }
    this.bindEvents();
    this.bindHoloTilt();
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

    if (this.pendingSwapCardId) {
      const inId = this.pendingSwapCardId;
      if (!canReplaceDeckCardWith(deck.cards, outId, inId)) {
        this.toastMsg = `${getCard(inId).name}: 동일 카드(최대 3장) 또는 전설·UR(최대 1장) 편성 제한을 확인해 주세요.`;
        this.render();
        return;
      }
      deck.cards[idx] = inId;
      this.pendingSwapCardId = null;
      this.toastMsg = `⇄ ${getCard(outId).name} ➔ ${getCard(inId).name} 교체 완료`;
      sfx.play('move');
      persistSave(this.save);
      this.render();
      return;
    }

    sfx.play('click');
    deck.cards.splice(idx, 1);
    this.toastMsg = '';
    persistSave(this.save);
    this.render();
  }

  private bindHoloTilt() {
    const targets = this.root.querySelectorAll<HTMLElement>(
      '.dc-art .tcg:not(.tcg-mystery), .spotlight-card-wrap .tcg, .crm-card .tcg, .pack-reveal-grid .tcg, .card-grid .tcg:not(.tcg-mystery)'
    );
    targets.forEach(card => {
      const isShowcase = Boolean(card.closest('.dc-art, .spotlight-card-wrap, .crm-card, .pack-reveal-grid'));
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

    this.root.querySelectorAll<HTMLElement>('[data-open-briefing]').forEach(btn => {
      btn.onclick = () => {
        const stId = btn.dataset.openBriefing!;
        if (!isWorldStageUnlocked(this.save, stId)) {
          sfx.play('click');
          this.toastMsg = '🔒 이전 관문을 먼저 돌파해야 도전할 수 있습니다.';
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
          kicker: `${reg.name} · ★ ${chest.reqStars} 달성 보상`,
          title: chest.titleBadge ? `칭호「${chest.titleBadge}」획득!` : '지역 별 달성 상자 개봉!',
          subtitle: `+${chest.rewardGems} 💎 · +${chest.rewardGold} G · ${c.name} [${GRADE_NAMES[gradeOf(c.id)]}]`,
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
        this.deckMasterOpen = false;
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
        const c = getCard(id);
        const g = gradeOf(id);
        const b = baseId(id);
        const deck = getActiveDeck(this.save);
        const owned = this.save.collection[id] ?? 0;
        const used = deck.cards.filter(x => x === id).length;
        const copies = deck.cards.filter(x => baseId(x) === b).length;
        const mythics = deck.cards.filter(x => baseId(x) === b && gradeOf(x) === 5).length;
        const speciesCap = c.rarity === 'UR' ? MAX_UR_PER_CARD : MAX_COPIES;

        if (this.pendingSwapCardId && this.pendingSwapCardId !== id && used > 0) {
          if (canReplaceDeckCardWith(deck.cards, id, this.pendingSwapCardId)) {
            this.tryRemoveOrQuickSwapDeckCard(id);
            return;
          }
        }

        const canAddRules = used < owned && copies < speciesCap && (g < 5 || mythics < MAX_MYTHIC_PER_CARD);
        if (deck.cards.length < MAX_DECK_SIZE && canAddRules) {
          sfx.play('click');
          deck.cards.push(id);
          this.pendingSwapCardId = null;
          this.toastMsg = '';
          persistSave(this.save);
          this.render();
          return;
        }

        const canSwapIn = used < owned && deck.cards.some(outId => canReplaceDeckCardWith(deck.cards, outId, id));
        if (canSwapIn) {
          sfx.play('click');
          this.pendingSwapCardId = this.pendingSwapCardId === id ? null : id;
          this.toastMsg = '';
          this.render();
        }
      };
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
        this.toastMsg = `${getCard(cid).name} (${GRADE_NAMES[gradeOf(cid)]}): ${nowLocked ? '★ 잠금 보호 설정' : '잠금 보호 해제'}`;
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
        this.toastMsg = '';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-eq-slot]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.equipSlotTab = btn.dataset.eqSlot as EquipSlot;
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
        this.toastMsg = `✦ [${def.name}] 장착 완료!`;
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
        this.toastMsg = `✦ [${def.name}] 해금 및 장착 완료! (-${def.unlockGold} G)`;
        sfx.play('summonSR');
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
        const rDef = EQUIP_CUSTOM_RUNES[runeId];
        this.toastMsg = `✦ [${getEquipDef(eqId).name}] ${rDef.name}(${rDef.shortLabel}) 각인 완료! (-${ENGRAVE_GOLD_COST} G)`;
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
          kicker: 'ARCANE SYNTHESIS · 특별 레시피 연성',
          title: !wasDiscovered ? '🔓 미발견 도감 봉인 해제!' : '특별 레시피 연성 성공!',
          subtitle: `${c.name} (${GRADE_NAMES[gradeOf(c.id)]} 등급) 획득`,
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
            kicker: 'DAILY FREE SUMMON · 무료 성좌 단차 소환',
            title: `${c.name} [${GRADE_NAMES[g]}] 강림!`,
            subtitle: `오늘 무료 소환 잔여 ${res.remaining ?? 0}회`,
            cardId: res.pulledCard,
            newlyDiscovered: Boolean(res.newCard),
          };
        }
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-claim-ms]').forEach(btn => {
      btn.onclick = () => {
        const res = claimCollectionMilestone(this.save, btn.dataset.claimMs!);
        if (!res.ok) return;
        sfx.play('victory');
        if (res.bonusCardId) {
          const c = getCard(res.bonusCardId);
          this.craftReveal = {
            kicker: 'COLLECTION MILESTONE · 수집 달성 보상',
            title: '도감 마일스톤 보상 획득!',
            subtitle: `+${res.rewardGold} G & ${c.name} (${GRADE_NAMES[gradeOf(c.id)]})`,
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
              kicker: `7-DAY ATTENDANCE · DAY ${res.reward.day} 보상`,
              title: '출석 체크 카드 보상 획득!',
              subtitle: `${c.name} (${GRADE_NAMES[gradeOf(c.id)]})${res.reward.gems ? ` & +${res.reward.gems} 💎` : ''}`,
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
            kicker: res.upgradedGrade ? 'GRADE UP · 등급 상승 대성공!' : 'RANDOM SYNTHESIS · 3장 랜덤 연성',
            title: unlockedNew ? '🔓 미발견 도감 봉인 해제!' : `${GRADE_NAMES[g]} 등급 연성 완료!`,
            subtitle: `${c.name} [${GRADE_NAMES[g]}] 획득`,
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
        } else if (act === 'toggleDeckMaster') {
          sfx.play('click');
          this.deckMasterOpen = !this.deckMasterOpen;
          this.render();
        } else if (act === 'toggleDeckFilter') {
          sfx.play('click');
          this.deckFilterOpen = !this.deckFilterOpen;
          this.render();
        } else if (act === 'toggleDeckStats') {
          sfx.play('click');
          this.deckStatsOpen = !this.deckStatsOpen;
          this.render();
        } else if (act === 'toggleDeckInOnly') {
          sfx.play('click');
          this.deckInOnly = !this.deckInOnly;
          this.render();
        } else if (act === 'cancelQuickSwap') {
          sfx.play('click');
          this.pendingSwapCardId = null;
          this.render();
        } else if (act === 'upgradeDeckGrades') {
          const deck = getActiveDeck(this.save);
          const { cards, upgradedCount } = upgradeDeckToBestGrades(deck.cards, this.save.collection);
          if (upgradedCount > 0) {
            deck.cards = cards;
            this.pendingSwapCardId = null;
            this.toastMsg = `✦ 편성 카드 ${upgradedCount}장을 보유 최고 등급으로 업그레이드했습니다!`;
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
        } else if (act === 'toggleColFilter') {
          sfx.play('click');
          this.colFilterOpen = !this.colFilterOpen;
          this.render();
        } else if (act === 'toggleCraftReady') {
          sfx.play('click');
          this.craftReadyOnly = !this.craftReadyOnly;
          this.render();
        } else if (act === 'autoDeck') {
          sfx.play('summonRare');
          const deck = getActiveDeck(this.save);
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
