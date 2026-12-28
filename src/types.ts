export type ElementType = 'fire' | 'water' | 'forest' | 'light' | 'dark' | 'neutral';

export type CardType = 'creature' | 'spell' | 'trap' | 'land';

export type Rarity = 'N' | 'R' | 'SR' | 'UR';

export type Tribe = 'dragon' | 'knight' | 'undead' | 'beast' | 'spirit' | 'arcane';

export type SkillId =
  | 'chivalry'
  | 'pierce'
  | 'revive'
  | 'ranged'
  | 'flying'
  | 'swift'
  | 'taunt'
  | 'shield'
  | 'lifesteal'
  | 'poison'
  | 'regen'
  | 'double'
  | 'thorns'
  | 'rally'
  | 'burn'
  | 'frostbite'
  | 'growth'
  | 'artillery'
  | 'flank'
  | 'charge'
  | 'root'
  | 'deathrattle';

export type TargetKind =
  | 'none'
  | 'enemyCreature'
  | 'enemyAny'
  | 'allyCreature'
  | 'allyAny'
  | 'enemySlot'
  | 'enemyRow'
  | 'enemyCol';

export type TrapTrigger = 'onEnemyAttack' | 'onEnemySummon' | 'onEnemySpell' | 'onAllyDeath';

export type ArtMotif =
  | 'imp' | 'whelp_fire' | 'wolf' | 'knight' | 'mage' | 'dragon' | 'surt' | 'phoenix'
  | 'lancer_fire' | 'wisp_fire' | 'archer_fire' | 'wyvern_fire' | 'cerberus'
  | 'slime' | 'crab' | 'siren' | 'glacier' | 'glacier_cannon' | 'leviathan' | 'skadi'
  | 'lancer_aqua' | 'mage_frost' | 'wisp_water' | 'wyrm_water' | 'kraken'
  | 'sprout' | 'mushroom' | 'archer' | 'golem' | 'treant' | 'fenrir'
  | 'wolf_forest' | 'drake_forest' | 'mantis_forest' | 'paladin_forest' | 'panther_forest' | 'lindwurm'
  | 'wisp' | 'wisp_cherub' | 'paladin' | 'squire_light' | 'cleric' | 'griffin' | 'pegasus_light' | 'seraph' | 'sol'
  | 'lancer_light' | 'archer_light' | 'mage_light'
  | 'bat' | 'skeleton' | 'skeleton_pawn' | 'assassin' | 'vampire' | 'vampire_usurer' | 'reaper' | 'demon' | 'stag'
  | 'wolf_undead' | 'wisp_undead' | 'knight_undead' | 'imp_dark'
  | 'token' | 'mercenary' | 'vine_beast' | 'bone_soul'
  | 'lancer' | 'lancer_neutral' | 'beast' | 'valkyrie' | 'captain' | 'griffin_neutral' | 'golem_neutral' | 'archer_neutral'
  | 'fireball' | 'meteor' | 'icebolt' | 'blizzard' | 'vines' | 'bloom'
  | 'holyray' | 'blessing' | 'shadowbolt' | 'soulharvest' | 'scroll' | 'elixir'
  | 'trap_mirror' | 'trap_ice' | 'trap_flame' | 'trap_abyss' | 'trap_counter' | 'trap_revive' | 'trap_thorn' | 'trap_curse'
  | 'nova' | 'trap_ember' | 'trap_bark'
  | 'land_volcano' | 'land_glacier' | 'land_worldtree' | 'land_sanctuary' | 'land_graveyard'
  | 'master_kain' | 'master_sera' | 'master_nox' | 'master_roan' | 'master_erin' | 'master_chloe';

export type MasterStyle = 'A' | 'B';

export interface SummonEffect {
  kind:
    | 'dmgEnemyRandom'
    | 'dmgEnemyMaster'
    | 'healMaster'
    | 'healAllies'
    | 'draw'
    | 'buffAllies'
    | 'freezeRandom'
    | 'gainMana'
    | 'summonToken'
    | 'summonSkeleton'
    | 'swapEnemyCol'
    | 'swapEnemyRows'
    | 'grantAllyShield'
    | 'tacticalRefresh'
    // 120-card spatial & archetype arrival effects
    | 'burnOppFront'
    | 'wingSwiftBurn'
    | 'dmgColFrontBurn'
    | 'dmgAdjColsBurn'
    | 'bahamutIgniteAll'
    | 'surtVanguardCommand'
    | 'pushOppFrontBack'
    | 'pikePushSide'
    | 'trapFreezeOpp'
    | 'sirenLureFreeze'
    | 'swapColDmgDraw'
    | 'krakenPullFront'
    | 'leviathanInvertDmg'
    | 'skadiFreezeCol'
    | 'poisonOppFront'
    | 'drakePreyRush'
    | 'golemHealRoot'
    | 'beastBuffPrey'
    | 'lindwurmRootGrow'
    | 'treantHealRootAll'
    | 'fenrirPoisonRoot'
    | 'clericCleanseFrontShield'
    | 'cherubDischargeRay'
    | 'paladinCastleShield'
    | 'pegasusWingSwift'
    | 'valkyrieShieldSurge'
    | 'seraphAegisJudgment'
    | 'solCrossPhalanx'
    | 'boneKnightSacMode'
    | 'reaperColHarvest'
    | 'stagReviveHalf'
    | 'batBloodSwift'
    | 'pactImpStealSwap'
    | 'vampireColSteal'
    | 'usurerStealMana'
    | 'demonBloodLord'
    | 'scoutDisarmDraw'
    | 'castleColShield'
    | 'cannonColBurn';
  value: number;
  value2?: number;
  scales?: boolean;
  burnEnemyFront?: boolean;
  bonusGrantShield?: number;
  bonusSkeletonFromGrave?: boolean;
}

export interface DeathEffect {
  kind:
    | 'cinderSplashBurn'
    | 'shroomColPoison'
    | 'spawnBoneSoul';
  value: number;
}

export interface SpellEffect {
  kind:
    | 'dmg'
    | 'freezeDmg'
    | 'damageAndStun'
    | 'rowDmg'
    | 'colDmg'
    | 'allEnemyDmg'
    | 'destroy'
    | 'healAll'
    | 'buff'
    | 'draw'
    | 'reviveFromGrave'
    | 'stealLife'
    // 120-card tactical spells
    | 'dmgBurn'
    | 'chargeAdvance'
    | 'rowDmgBurnChoice'
    | 'detonateBurnDraw'
    | 'iceboltShatter'
    | 'riptidePushHeal'
    | 'blizzardPushFreeze'
    | 'absoluteShatter'
    | 'bloomGrowHeal'
    | 'briarSeedMine'
    | 'quakeColRoot'
    | 'natureWrath'
    | 'formationCleanse'
    | 'holyRayPurge'
    | 'knightOathCol'
    | 'judgementShieldLaser'
    | 'sacDrawRequiem'
    | 'destroyUndeadDisc'
    | 'bloodDrain'
    | 'abyssContract';
  tgt: TargetKind;
  value?: number;
  atk?: number;
  hp?: number;
  skill?: SkillId;
  minCostFloor?: number;
  bonusHealMaster?: number;
}

export interface TrapEffect {
  trigger: TrapTrigger;
  kind:
    | 'reflectAttack'
    | 'freezeNegate'
    | 'damageAttacker'
    | 'damageSummoned'
    | 'weakenSummoned'
    | 'counterSpell'
    | 'reviveAlly'
    | 'vengeanceNova'
    | 'grantShield'
    | 'curseAttacker'
    // 120-card tactical traps
    | 'mineBurn'
    | 'caltropFrontBurn'
    | 'emberFrontScorch'
    | 'freezeNegatePull'
    | 'undertowFlipRow'
    | 'counterSpellFreeze'
    | 'thornPoisonRoot'
    | 'barkHardenRoot'
    | 'sporeBloomSpawn'
    | 'sanctuaryColShield'
    | 'miracleGrace'
    | 'mirrorShieldReflect'
    | 'graveHandRoot'
    | 'shackleAbsorbRoot'
    | 'abyssStealLife'
    | 'ambushPinSwap';
  value?: number;
}

export interface LandEffect {
  element: ElementType;
  alsoTribe?: Tribe;
  allyAtkBonus?: number;
  allyHpBonus?: number;
  minCostFloor?: number;
  // Fire lands
  endTurnEnemyFrontDmg?: number;
  endTurnFrontBurn?: number;
  igniteMasterDmg?: number;
  moveOrFrontTempAtk?: number;
  // Water lands
  enemyAtkPenalty?: number;
  frontOnlyPenalty?: boolean;
  startTurnMasterHeal?: number;
  startTurnElemHeal?: number;
  frozenVuln?: number;
  moveSwapEnemyCol?: boolean;
  forcedMoveDmg?: number;
  // Forest lands
  onSummonShield?: boolean;
  firstSummonGrow?: number;
  slot1StartHeal?: number;
  poisonHitBonus?: number;
  poisonDeathDrain?: number;
  // Light lands
  firstShieldPopDmg?: number;
  phalanxColEndDmg?: number;
  // Dark lands
  onDeathManaAndBurn?: boolean;
  selfHarmDrain?: number;
  slot1Lifesteal?: boolean;
}

export interface CardDef {
  id: string;
  name: string;
  el: ElementType;
  type: CardType;
  cost: number;
  rarity: Rarity;
  motif: ArtMotif;
  /** Fallback existing card art ID in public/assets/cards/<id>.png until custom SCM_ART file is added */
  artFallbackId?: string;
  flavor: string;
  desc: string;
  /** Compact 1-line summary shown on the card face; full `desc` is shown in the detail modal. */
  shortDesc?: string;
  // Creature fields
  tier?: 1 | 2 | 3;
  tribe?: Tribe;
  atk?: number;
  hp?: number;
  skills?: SkillId[];
  onSummon?: SummonEffect;
  onDeath?: DeathEffect;
  tokenOnly?: boolean;
  // Spell / Trap / Land fields
  spellFx?: SpellEffect;
  trapFx?: TrapEffect;
  landFx?: LandEffect;
}

export interface MasterDef {
  id: 'kain' | 'sera' | 'nox' | 'roan' | 'erin' | 'chloe';
  name: string;
  title: string;
  el: ElementType;
  hp: number;
  atk: number;
  skillName: string;
  skillCost: number;
  skillDesc: string;
  styleBName: string;
  styleBCost: number;
  styleBDesc: string;
  royalSwapDesc: string;
  /** Once-a-battle move, opened via tactical gauge (100pt) or half-health crisis */
  ultName: string;
  ultDesc: string;
  motif: ArtMotif;
}

export interface CreatureInstance {
  uid: number;
  cardId: string;
  el: ElementType;
  tier: 1 | 2 | 3;
  tribe?: Tribe;
  atk: number;
  hp: number;
  maxHp: number;
  skills: SkillId[];
  shield: boolean;
  revivedUsed: boolean;
  poison: number;
  burn: number;
  growthStacks: number;
  ephemeral?: boolean;
  frozen: boolean;
  stunned: boolean;
  rooted?: boolean;
  movedThisTurn?: boolean;
  summonedThisTurn?: boolean;
  reattackUsed?: boolean;
  tempAtk?: number;
  /** Attack lost during its owner's next turn (Nox's Royal Swap), applied when that turn starts */
  atkDownNext?: number;
  tempPierce?: boolean;
  tempDouble?: boolean;
  killGrowthCount?: number;
  vengeanceStacks?: number;
  sick: boolean;
  atkLeft: number;
}

export interface TrapInstance {
  uid: number;
  cardId: string;
}

export interface ActiveLand {
  cardId: string;
  owner: 0 | 1;
}

export type EquipSlot = 'head' | 'armor' | 'weapon';

/** Legacy rune ID kept optional for backward-compatible save loading */
export type EquipCustomRuneId = 'rune_hp' | 'rune_atk' | 'rune_mana' | 'rune_regen' | 'rune_vamp';

export interface MasterEquipBonus {
  bonusHp: number;
  bonusAtk: number;
  firstTurnMana: number;
  skillCostDiscount: number;
  skillPowerBonus: number;
  masterWard: number;
  armorDamageReduct: number;
  thornsReflect: number;
  turnRegen: number;
  firstAllyDeathHeal: number;
  firstSummonShield: boolean;
  firstSummonAtk?: number;
  fifthTurnMana?: number;
  onMasterHitBurn: number;
  onMasterHitFreeze: boolean;
  onMasterHitPoison: number;
  onMasterHitLifesteal: number;
  // Horizontal tactical passives & 2/3-set resonances
  royalSwapUnlocked?: boolean;
  skillHitBurn?: number;
  moveMasterAtkBonus?: number;
  firstIgniteBonusDmg?: number;
  firstIgniteRefreshSkill?: boolean;
  allFirstHitReduct?: boolean;
  meleeFreezeEvery2Turns?: boolean;
  firstDisplaceBonusDmg?: number;
  firstShatterAdjFreeze?: boolean;
  firstBeastSpiritHp?: number;
  firstSacBonusGrow?: boolean;
  rootedPreyPierce?: boolean;
  firstShieldBonusHp?: number;
  masterAttackHealNeighbor?: number;
  aegisBonusDmg?: number;
  wardBreakFrontShield?: boolean;
  firstDeathGainMana?: boolean;
  firstPactMitigate?: number;
  ephemeralAtkBonus?: number;
  firstReviveOrPactDraw?: boolean;
  rainbowExtraRedraw?: boolean;
  rainbowExtraMove?: boolean;
  setElement?: ElementType | 'rainbow' | null;
  setCount?: number;
  setBonusTitle?: string;
  setBonusDesc?: string;
  // Visual equipment IDs & derived floor emblem glow tier (1..5)
  headId?: string;
  armorId?: string;
  weaponId?: string;
}

export interface PlayerState {
  name: string;
  masterId: MasterDef['id'];
  masterStyle?: MasterStyle;
  el: ElementType;
  hp: number;
  maxHp: number;
  masterAtk: number;
  masterSlot: number; // 0..5 (default 4 = back center)
  masterAtkLeft: number;
  masterRooted?: boolean;
  masterMovedThisTurn?: boolean;
  deck: string[];
  hand: string[];
  grave: string[];
  board: (CreatureInstance | null)[]; // length 6; masterSlot is always null here
  briarMines?: number[]; // length 6; remaining turns of briar spore trap on empty slots
  traps: TrapInstance[]; // max 2
  deckOuts?: number;
  mana: number;
  maxMana: number;
  nextTurnManaPenalty?: number;
  turns: number;
  manaBonus: number;
  moveUsed: boolean;
  skillUsed: boolean;
  ultUsed?: boolean;
  ultCharge?: number;
  heldOn?: boolean;
  redrawUsed: boolean;
  landShieldUsed: boolean;
  handSize: number;
  // Per-turn / per-battle tactical counters & safety caps
  selfDamagedThisTurn?: boolean;
  soulStolenThisTurn?: boolean;
  undineProcsThisTurn?: number;
  trenchProcsThisTurn?: number;
  trenchMoveSwappedThisTurn?: boolean;
  archonProcsThisTurn?: number;
  igniteProcsBySlot?: number[];
  igniteMasterProcsThisTurn?: number;
  arenaBuffProcsThisTurn?: number;
  graveManaUsedThisTurn?: boolean;
  graveBurnProcsThisTurn?: number;
  lanternProcsThisTurn?: number;
  undeadSynergyProcsThisTurn?: number;
  pactDrainUsedThisTurn?: boolean;
  surtMoveUsedThisTurn?: boolean;
  firstShieldPopUsedThisTurn?: boolean;
  firstForestSummonUsedThisTurn?: boolean;
  nextSpellDiscount?: number;
  tempMasterAtk?: number;
  nextTurnMasterAtk?: number;
  leviathanHeroInvertUsed?: boolean;
  crabSkillUsed?: boolean;
  equip?: MasterEquipBonus;
  equipWardLeft?: number;
  equipRegenTicks?: number;
  equipDeathHealUsed?: boolean;
  equipFirstSummonShieldUsed?: boolean;
  equipFirstSummonAtkUsed?: boolean;
  equipFirstHitReductUsedThisTurn?: boolean;
  equipFreezeCooldown?: number;
  equipIgniteBonusUsed?: boolean;
  equipIgniteRefreshUsed?: boolean;
  equipDisplaceBonusUsed?: boolean;
  equipShatterFreezeUsed?: boolean;
  equipBeastSpiritUsed?: boolean;
  equipSacGrowUsed?: boolean;
  equipShieldBonusHpUsed?: boolean;
  equipWardBreakShieldUsed?: boolean;
  equipDeathManaUsed?: boolean;
  equipPactMitigateUsed?: boolean;
  equipRevivePactDrawUsed?: boolean;
  equipRainbowMoveUsed?: boolean;
  equipRainbowRedrawUsed?: boolean;
}

export interface GameState {
  p: [PlayerState, PlayerState];
  cur: 0 | 1;
  first: 0 | 1;
  turnNo: number;
  winner: -1 | 0 | 1 | null;
  rng: number;
  uid: number;
  land: ActiveLand | null;
  secondFirstMana: number;
  terrain?: TerrainId;
  isBossStage?: boolean;
  bossPhase2Triggered?: boolean;
  /** An ordinary rival that also warns of one blow, every other turn (the first land's gates 2-5) */
  warnMove?: BossMove;
  bossIntent?: { kind: BossMove; slots: number[]; text: string; dmg?: number } | null;
  bossHealLeft?: number;
  bossTurns?: number;
  terrainWaterUsed?: [boolean, boolean];
  terrainDarkTicks?: number;
  landDeathTicks?: number;
}

export type BossMove =
  | 'charge'
  | 'roots'
  | 'breath'
  | 'tide'
  | 'judgement'
  | 'harvest'
  | 'eclipseCleave'
  | 'astralSeal'
  | 'eclipseApocalypse';

export type Action =
  | { type: 'playCreature'; handIdx: number; slot: number; sacrifices?: number[] }
  | { type: 'playSpell'; handIdx: number; target?: { side: 0 | 1; slot: number } | null }
  | { type: 'setTrap'; handIdx: number }
  | { type: 'playLand'; handIdx: number }
  | { type: 'attack'; from: number; to: number }
  | { type: 'move'; from: number; to: number }
  | { type: 'redraw'; handIdx: number }
  | { type: 'masterSkill'; target?: { side: 0 | 1; slot: number } | null }
  | { type: 'masterUltimate'; target?: { side: 0 | 1; slot: number } | null }
  | { type: 'endTurn' };

export type GameEvent =
  | { kind: 'turnStart'; side: 0 | 1; turnNo: number }
  | { kind: 'draw'; side: 0 | 1; count: number }
  | { kind: 'reshuffle'; side: 0 | 1 }
  | { kind: 'summon'; side: 0 | 1; slot: number; cardId: string; sacrificed: number[] }
  | { kind: 'castSpell'; side: 0 | 1; cardId: string; target?: { side: 0 | 1; slot: number } | null; countered?: boolean }
  | { kind: 'setTrap'; side: 0 | 1 }
  | { kind: 'triggerTrap'; side: 0 | 1; cardId: string; text: string }
  | { kind: 'landChange'; side: 0 | 1; cardId: string }
  | { kind: 'tribeSynergy'; side: 0 | 1; tribe: Tribe; text: string }
  | { kind: 'move'; side: 0 | 1; from: number; to: number }
  | { kind: 'redraw'; side: 0 | 1; oldCardId: string }
  | { kind: 'attack'; side: 0 | 1; from: number; to: number; isMaster: boolean; ranged?: boolean }
  | { kind: 'masterSkill'; side: 0 | 1; masterId: MasterDef['id']; target?: { side: 0 | 1; slot: number } | null }
  | { kind: 'dmg'; side: 0 | 1; slot: number; amount: number; superEff?: boolean; targetName?: string }
  | { kind: 'heal'; side: 0 | 1; slot: number; amount: number }
  | { kind: 'shieldBlock'; side: 0 | 1; slot: number }
  | { kind: 'freeze'; side: 0 | 1; slot: number }
  | { kind: 'buff'; side: 0 | 1; slot: number; text?: string }
  | { kind: 'revive'; side: 0 | 1; slot: number; cardId: string }
  | { kind: 'death'; side: 0 | 1; slot: number; cardId: string; ephemeral?: boolean }
  | { kind: 'collapse'; side: 0 | 1; amount: number }
  | { kind: 'deckOut'; side: 0 | 1; amount: number }
  | { kind: 'terrainFx'; terrain: TerrainId; text: string }
  | { kind: 'bossPhase2'; bossName: string; text: string }
  | { kind: 'masterUltimate'; side: 0 | 1; masterId: MasterDef['id']; target?: { side: 0 | 1; slot: number } | null }
  | { kind: 'bossIntent'; name: string; text: string; slots: number[] }
  | { kind: 'bossStrike'; name: string; text: string; slots: number[]; move?: BossMove }
  | { kind: 'win'; winner: -1 | 0 | 1 };

export type TerrainId = 'border' | 'forest' | 'fire' | 'water' | 'light' | 'dark' | 'constellation';

export type Star3Rule =
  | { kind: 'maxRounds'; turns: number; label: string }
  | { kind: 'maxAllyDeaths'; count: number; label: string }
  | { kind: 'noSpells'; label: string }
  | { kind: 'useMasterSkill'; label: string }
  | { kind: 'summonHighTier'; label: string };

export interface BattleTelemetry {
  roundsElapsed: number;
  playerHp: number;
  playerMaxHp: number;
  playerSpellsCast: number;
  playerAllyDeaths: number;
  playerMasterSkillUsed: boolean;
  playerHighTierSummoned: boolean;
  playerSkillUses?: number;
  playerUltUsed?: boolean;
  playerSacSummons?: number;
  playerMaster?: MasterDef['id'];
}

export interface StageDef {
  id: string;
  chapter: number;
  name: string;
  title: string;
  masterId: MasterDef['id'];
  el: ElementType;
  hp: number;
  difficulty: 'easy' | 'normal' | 'hard';
  manaBonus: number;
  quote: string;
  guardian?: 'stag';
  sprite?: string;
  archetype: string;
  rewardGold: number;
  firstClearGold: number;
  deck: string[];
}

export interface StoryEpisodeDef {
  id: string;
  epNo: number;
  title: string;
  subtitle: string;
  bossName: string;
  el: ElementType;
  dialoguePreview: { speaker: string; line: string }[];
  rewardPreview: string;
}

export interface StoryChapterDef {
  id: string;
  chapterNo: number;
  roman: string;
  title: string;
  kicker: string;
  status: 'coming_soon' | 'unlocked' | 'locked';
  bannerElement: ElementType;
  featuredMotif: ArtMotif;
  synopsis: string;
  loreParagraphs: string[];
  episodes: StoryEpisodeDef[];
}

export type RewardedAdPlacement = 'gems' | 'freePull' | 'doubleReward' | 'revive' | 'speedBoost' | 'candleRelight';

export type VnTextSpeed = 'normal' | 'fast' | 'instant';

export interface SaveData {
  gold: number;
  gems?: number;
  freeTenPullAvailable?: boolean;
  pityUrCount?: number;
  /** The summon kind last used, so the summon screen opens on it (the boss 'pickup' kind was removed: old records open on 상시) */
  lastGemBanner?: { kind: 'standard' | 'element'; el?: ElementType };
  packPitySr?: Record<string, number>;
  collection: Record<string, number>;
  discoveredCards?: string[];
  /** Cards the codex has already shown as found; a found card missing here wears a NEW mark. Unset until the first codex visit */
  codexSeen?: string[];
  lockedCards?: string[];
  decks: { name: string; masterId: MasterDef['id']; style?: MasterStyle; cards: string[] }[];
  masterStyles?: Partial<Record<MasterDef['id'], MasterStyle>>;
  activeDeckIdx: number;
  clearedStages: string[];
  claimedMilestones?: string[];
  masterEquip?: Partial<Record<MasterDef['id'], { head: string; armor: string; weapon: string }>>;
  /** Pieces each hero bought or won */
  heroEquip?: Partial<Record<MasterDef['id'], string[]>>;
  /** Look tier per hero and piece (고급 2, 전설 3); missing means 기본. */
  heroEquipTiers?: Partial<Record<MasterDef['id'], Record<string, 2 | 3>>>;
  /** Legacy fields preserved silently on old saves */
  equipRunes?: Record<string, EquipCustomRuneId>;
  missions?: { stats: Record<string, number>; claimed: string[] };
  attendance?: { daysClaimed: number; lastClaimDate: string };
  dailyAds?: {
    date: string;
    gems: number;
    freePull: number;
    doubleReward: number;
    revive: number;
    speedBoost: number;
    candleRelight?: number;
  };
  /** Battle double speed is open until this time (ms since epoch), earned by watching an ad */
  speedBoostUntil?: number;
  saveChecksum?: string;
  wins: number;
  losses: number;
  soundOn: boolean;
  musicVol?: number;
  sfxVol?: number;
  tutorialSeen: boolean;
  onboardingSkipped?: boolean;
  chosenStarterMaster?: MasterDef['id'];
  heroesUnlocked?: MasterDef['id'][];
  stageStars?: Record<string, [boolean, boolean, boolean]>;
  /** Region of the last gate started, per mode: 이어하기 and the map's first pick follow it */
  lastRegion?: { normal?: string; hard?: string };
  regionStarClaims?: string[];
  /** Hard Mode ('검은 촛불') progression & separate 255★ star tracking (255 + 255 = 510★) */
  worldMode?: 'normal' | 'hard';
  hardClearedStages?: string[];
  hardStageStars?: Record<string, [boolean, boolean, boolean]>;
  hardRegionStarClaims?: string[];
  stageRewardPity?: number;
  /** The black candle's own pity count (balance stage 5) */
  stageRewardPityHard?: number;
  seenVnScripts?: string[];
  pendingLoot?: string[];
  vibrateOff?: boolean;
  pendingVn?: string;
  duelCardDay?: string;
  /** Gold summons used today (balance stage 5: a gold-only common summon with a daily limit) */
  goldSummon?: { day: string; count: number };
  /** Free-duel wins paid today (balance stage 5: daily reward cap) */
  skirmishRewards?: { day: string; count: number };
  /** Day (YYYY-MM-DD) the store was last opened: its home dot shows once a day, not all day */
  storeSeenDay?: string;
  dailyCandle?: { lastWonDay: string; streak: number; best: number; total: number };
  heroXp?: Partial<Record<MasterDef['id'], number>>;
  tower?: { best: number };
  title?: string;
  titles?: string[];
  /** User preferences & release flags */
  vnSpeed?: VnTextSpeed;
  defaultBattleSpeed?: 1 | 2;
  /** Settings: also play hand cards by tapping the card, then a tile (dragging always works) */
  tapToPlace?: boolean;
  ratingPromptHandled?: boolean;
  /** First-craft gift (user decision 16): 'given' once the five 떠돌이 용병 were handed over and the sure craft
   *  is still to come; 'used' after that craft, or when the record had already crafted (no gift). Once per record. */
  firstCraftGift?: 'given' | 'used';
}
