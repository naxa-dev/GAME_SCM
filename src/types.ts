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
  | 'rally';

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
  kind: 'dmgEnemyRandom' | 'dmgEnemyMaster' | 'healMaster' | 'healAllies' | 'draw' | 'buffAllies' | 'freezeRandom' | 'gainMana' | 'summonToken';
  value: number;
  value2?: number;
}

export interface SpellEffect {
  kind:
    | 'dmg'
    | 'freezeDmg'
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
  mana: number;
  maxMana: number;
  turns: number;
  manaBonus: number;
  moveUsed: boolean;
  skillUsed: boolean;
  redrawUsed: boolean;
  landShieldUsed: boolean;
  handSize: number;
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
}

export type Action =
  | { type: 'playCreature'; handIdx: number; slot: number; sacrifices?: number[] }
  | { type: 'playSpell'; handIdx: number; target?: { side: 0 | 1; slot: number } | null }
  | { type: 'setTrap'; handIdx: number }
  | { type: 'playLand'; handIdx: number }
  | { type: 'attack'; from: number; to: number } // from can be creature slot OR masterSlot
  | { type: 'move'; from: number; to: number }   // swap any two slots on own board (including masterSlot!)
  | { type: 'redraw'; handIdx: number }          // once per turn: cycle 1 hand card to bottom of deck & draw 1
  | { type: 'masterSkill'; target?: { side: 0 | 1; slot: number } | null }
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
  | { kind: 'death'; side: 0 | 1; slot: number; cardId: string }
  | { kind: 'collapse'; side: 0 | 1; amount: number }
  | { kind: 'win'; winner: -1 | 0 | 1 };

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

export interface SaveData {
  gold: number;
  collection: Record<string, number>;
  decks: { name: string; masterId: MasterDef['id']; cards: string[] }[];
  activeDeckIdx: number;
  clearedStages: string[];
  wins: number;
  losses: number;
  soundOn: boolean;
  tutorialSeen: boolean;
}
