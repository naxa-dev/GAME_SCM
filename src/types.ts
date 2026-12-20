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
  | 'growth';

export type TargetKind = 'none' | 'enemyCreature' | 'enemyAny' | 'allyCreature' | 'allyAny';

export type TrapTrigger = 'onEnemyAttack' | 'onEnemySummon' | 'onEnemySpell' | 'onAllyDeath';

export type ArtMotif =
  | 'imp' | 'wolf' | 'knight' | 'mage' | 'dragon' | 'phoenix'
  | 'slime' | 'crab' | 'siren' | 'glacier' | 'leviathan'
  | 'sprout' | 'mushroom' | 'archer' | 'golem' | 'treant'
  | 'wisp' | 'paladin' | 'cleric' | 'griffin' | 'seraph'
  | 'bat' | 'skeleton' | 'assassin' | 'vampire' | 'reaper' | 'demon'
  | 'token' | 'mercenary'
  | 'lancer' | 'beast' | 'valkyrie' | 'captain'
  | 'fireball' | 'meteor' | 'icebolt' | 'blizzard' | 'vines' | 'bloom'
  | 'holyray' | 'blessing' | 'shadowbolt' | 'soulharvest' | 'scroll' | 'elixir'
  | 'trap_mirror' | 'trap_ice' | 'trap_flame' | 'trap_abyss' | 'trap_counter' | 'trap_revive' | 'trap_thorn' | 'trap_curse'
  | 'nova' | 'trap_ember' | 'trap_bark'
  | 'land_volcano' | 'land_glacier' | 'land_worldtree' | 'land_sanctuary' | 'land_graveyard'
  | 'master_kain' | 'master_sera' | 'master_nox';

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
    | 'tacticalRefresh';
  value: number;
  value2?: number;
  burnEnemyFront?: boolean;
  bonusGrantShield?: number;
  bonusSkeletonFromGrave?: boolean;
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
    | 'stealLife';
  tgt: TargetKind;
  value?: number;
  atk?: number;
  hp?: number;
  skill?: SkillId;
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
    | 'curseAttacker';
  value?: number;
}

export interface LandEffect {
  element: ElementType;
  allyAtkBonus?: number;
  allyHpBonus?: number;
  endTurnEnemyFrontDmg?: number;
  enemyAtkPenalty?: number;
  startTurnMasterHeal?: number;
  startTurnElemHeal?: number;
  onSummonShield?: boolean;
  onDeathManaAndBurn?: boolean;
}

export interface CardDef {
  id: string;
  name: string;
  el: ElementType;
  type: CardType;
  cost: number;
  rarity: Rarity;
  motif: ArtMotif;
  flavor: string;
  desc: string;
  // Creature fields
  tier?: 1 | 2 | 3;
  tribe?: Tribe;
  atk?: number;
  hp?: number;
  skills?: SkillId[];
  onSummon?: SummonEffect;
  tokenOnly?: boolean;
  // Spell / Trap / Land fields
  spellFx?: SpellEffect;
  trapFx?: TrapEffect;
  landFx?: LandEffect;
}

export interface MasterDef {
  id: 'kain' | 'sera' | 'nox';
  name: string;
  title: string;
  el: ElementType;
  hp: number;
  atk: number;
  skillName: string;
  skillCost: number;
  skillDesc: string;
  /** One short line for the first screen; the full text lives in the details and the battle */
  skillShort?: string;
  /** Once-a-battle move, opened after losing half of the hero's health */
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


export interface MasterEquipBonus {
  bonusHp: number;
  bonusAtk: number;
  firstTurnMana: number;
  skillCostDiscount: number;
  skillPowerBonus: number;
  masterWard: number; // absorbs first N damage to Master
  armorDamageReduct: number; // reduces combat damage taken by Master (min 1)
  thornsReflect: number; // reflects N damage when Master is attacked in melee
  turnRegen: number; // heals Master +N HP at start of turn (up to 4 turns)
  firstAllyDeathHeal: number;
  firstSummonShield: boolean;
  onMasterHitBurn: number;
  onMasterHitFreeze: boolean;
  onMasterHitPoison: number;
  onMasterHitLifesteal: number;
  // Visual equipment IDs for rendering on field/diorama
  headId?: string;
  armorId?: string;
  weaponId?: string;
  weaponGrade?: 1 | 2 | 3 | 4 | 5;
}

export interface PlayerState {
  name: string;
  masterId: MasterDef['id'];
  el: ElementType;
  hp: number;
  maxHp: number;
  masterAtk: number;
  masterSlot: number; // 0..5 (default 4 = back center)
  masterAtkLeft: number;
  deck: string[];
  hand: string[];
  grave: string[];
  board: (CreatureInstance | null)[]; // length 6; masterSlot is always null here
  traps: TrapInstance[]; // max 2
  /** Times this player had to draw from an empty deck; each hurts one more than the last */
  mana: number;
  maxMana: number;
  turns: number;
  manaBonus: number;
  moveUsed: boolean;
  skillUsed: boolean;
  /** The player's hero marks, up to 3, spent by the next hero skill: Kain's embers (a rival felled on his turn), Sera's light (a shield broken on her side), Nox's soul flames (one of his creatures falling) */
  embers?: number;
  /** A rival creature fell on this player's turn, so the embers keep glowing */
  emberKill?: boolean;
  /** The once-a-battle move has been spent */
  ultUsed?: boolean;
  /** Charge toward the once-a-battle move: hits taken count fully, hits on the rival hero count half */
  ultCharge?: number;
  /** The player's hero already held on at 1 health once this battle */
  heldOn?: boolean;
  redrawUsed: boolean;
  landShieldUsed: boolean;
  handSize: number;
  equip?: MasterEquipBonus;
  equipWardLeft?: number;
  equipRegenTicks?: number;
  equipDeathHealUsed?: boolean;
  equipFirstSummonShieldUsed?: boolean;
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
  /** The boss's warned blow: lands at the start of its next turn */
  bossIntent?: { kind: BossMove; slots: number[]; text: string; dmg?: number } | null;
  /** Health the boss may still win back this turn */
  bossHealLeft?: number;
  /** Boss turns taken, for the rhythm of its warned blows */
  bossTurns?: number;
  /** Non-boss rival with one warned blow of its own (early gates) */
  rivalBlow?: RivalBlow | null;
  terrainWaterUsed?: [boolean, boolean];
  terrainDarkTicks?: number;
  landDeathTicks?: number;
}

export type BossMove = 'charge' | 'roots' | 'breath' | 'tide' | 'judgement' | 'harvest' | 'volley';
/** A warned blow an ordinary rival uses now and then: a small taste of what the guardians do */
export interface RivalBlow { kind: BossMove; dmg: number }

export type Action =
  | { type: 'playCreature'; handIdx: number; slot: number; sacrifices?: number[] }
  | { type: 'playSpell'; handIdx: number; target?: { side: 0 | 1; slot: number } | null }
  | { type: 'setTrap'; handIdx: number }
  | { type: 'playLand'; handIdx: number }
  | { type: 'attack'; from: number; to: number } // from can be creature slot OR masterSlot
  | { type: 'move'; from: number; to: number }   // swap any two slots on own board (including masterSlot!)
  | { type: 'redraw'; handIdx: number }          // once per turn: cycle 1 hand card to bottom of deck & draw 1
  | { type: 'masterSkill'; target?: { side: 0 | 1; slot: number } | null }
  /** Once a battle, after the hero has lost half their health */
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
  | { kind: 'terrainFx'; terrain: TerrainId; text: string }
  | { kind: 'bossPhase2'; bossName: string; text: string }
  | { kind: 'masterUltimate'; side: 0 | 1; masterId: MasterDef['id']; target?: { side: 0 | 1; slot: number } | null }
  /** A boss shows where its next big blow will land (slots on the player's side) */
  | { kind: 'bossIntent'; name: string; text: string; slots: number[] }
  /** The warned blow lands */
  | { kind: 'bossStrike'; name: string; text: string; slots: number[] }
  | { kind: 'win'; winner: -1 | 0 | 1 };

export type TerrainId = 'border' | 'forest' | 'fire' | 'water' | 'light' | 'dark' | 'constellation';

export type Star3Rule =
  | { kind: 'maxRounds'; turns: number; label: string }
  | { kind: 'maxAllyDeaths'; count: number; label: string }
  | { kind: 'noSpells'; label: string }
  | { kind: 'useMasterSkill'; label: string }
  | { kind: 'summonHighTier'; label: string }
  | { kind: 'felled'; count: number; label: string };

export interface BattleTelemetry {
  roundsElapsed: number;
  playerHp: number;
  playerMaxHp: number;
  playerSpellsCast: number;
  playerAllyDeaths: number;
  playerMasterSkillUsed: boolean;
  playerHighTierSummoned: boolean;
  /** Rival creatures that fell (tokens not counted) */
  playerFoesFelled?: number;
  /** Counted for daily missions */
  playerSkillUses?: number;
  playerUltUsed?: boolean;
  playerSacSummons?: number;
  playerMaster?: 'kain' | 'sera' | 'nox';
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
  /** Visual only: the Candle Stag King stands behind this rival. */
  guardian?: 'stag';
  /** Visual only: sprite of this rival on the board and in portraits. */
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

export interface SaveData {
  gold: number;
  gems?: number;
  freeTenPullAvailable?: boolean;
  pityUrCount?: number;
  craftPityCount?: number;
  collection: Record<string, number>;
  discoveredCards?: string[];
  lockedCards?: string[];
  decks: { name: string; masterId: MasterDef['id']; cards: string[] }[];
  activeDeckIdx: number;
  clearedStages: string[];
  claimedMilestones?: string[];
  masterEquip?: Record<MasterDef['id'], { head: string; armor: string; weapon: string }>;
  unlockedEquip?: string[];
  weaponGrades?: Record<string, 1 | 2 | 3 | 4 | 5>;
  /** Battles won with each gear piece worn */
  equipWins?: Record<string, number>;
  /** Gain kept at grade 4 and grade 5 of each piece: 0 or 1 */
  equipPicks?: Record<string, number[]>;
  missions?: { stats: Record<string, number>; claimed: string[] };
  attendance?: { daysClaimed: number; lastClaimDate: string };
  dailyAds?: { date: string; gems: number; freePull: number };
  /** Paid products already handed over (store ids). One-time ones are never granted twice */
  purchases?: string[];
  saveChecksum?: string;
  wins: number;
  losses: number;
  soundOn: boolean;
  /** Music and effects levels, 0..1 */
  musicVol?: number;
  sfxVol?: number;
  tutorialSeen: boolean;
  onboardingSkipped?: boolean;
  chosenStarterMaster?: MasterDef['id'];
  /** Heroes opened beyond the released ones; missing on saves made before heroes were locked (all open) */
  heroesUnlocked?: MasterDef['id'][];
  stageStars?: Record<string, [boolean, boolean, boolean]>;
  regionStarClaims?: string[];
  stageRewardPity?: number;
  seenVnScripts?: string[];
  /** Won but not yet chosen reward cards: handed over at the next start if the app was closed */
  pendingLoot?: string[];
  vibrateOff?: boolean;
  /** A boss's closing scene still to be shown */
  pendingVn?: string;
  /** Day of the last free duel that paid a card */
  duelCardDay?: string;
  /** Today's Candle: the daily fight's streak */
  dailyCandle?: { lastWonDay: string; streak: number; best: number; total: number };
  /** Experience each hero has earned; levels come from it */
  heroXp?: Partial<Record<'kain' | 'sera' | 'nox', number>>;
  /** Which of the two level gifts each hero took, by marked level (null: not picked yet) */
  heroPerks?: Partial<Record<'kain' | 'sera' | 'nox', (0 | 1 | null)[]>>;
  /** Trial Tower: the highest floor cleared */
  tower?: { best: number };
  /** Title chosen to show under the hero's name on the home screen */
  title?: string;
  /** Titles earned from region star chests */
  titles?: string[];
}
