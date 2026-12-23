/**
 * Development only: http://localhost:5173/?boss=dragon opens a battle with that boss ready to act,
 * so its arrival, backdrop and attack can be checked without playing up to it.
 * Values: dragon, leviathan, treant, seraph, demon, stag. Never reads or writes the save.
 */
import { STAGES, STARTER_DECK } from '../data/stages';
import { applyAction, createCreature } from '../engine/gameEngine';
import { getCard, COLLECTIBLE_CARDS } from '../data/cards';
import { chooseAiAction } from '../ai/aiPlayer';
import type { Action, GameEvent, GameState } from '../types';
import { BattleController } from '../ui/battleView';

const BOSS_CARD: Record<string, string> = {
  dragon: 'f_dragon', surt: 'f_surt',
  leviathan: 'w_leviathan', skadi: 'w_skadi',
  treant: 'g_treant', fenrir: 'g_fenrir',
  seraph: 'l_seraph', sol: 'l_sol',
  demon: 'd_demon', stag: 'd_stag',
};

export function openShowcase(root: HTMLElement, boss: string) {
  root.classList.add('in-battle');
  const stage = STAGES[STAGES.length - 1];
  const isVfx = boss === 'vfx';
  const card = BOSS_CARD[boss];
  const battle = new BattleController(root, {
    playerName: '카인',
    playerMaster: 'kain',
    playerDeck: card ? [card, card, 'f_wolf', 'l_paladin', 'f_fireball', ...STARTER_DECK.slice(0, 19)] : STARTER_DECK,
    enemyName: (card || isVfx) ? '백은 성기사 레온' : stage.name,
    enemyMaster: stage.masterId,
    enemySprite: (card || isVfx) ? 'leon' : undefined,
    enemyDeck: stage.deck,
    enemyHp: 38,
    difficulty: 'normal',
    guardian: (card || isVfx) ? undefined : 'stag',
    onFinish: () => ({ rewardGold: 0, firstClearBonus: 0 }),
    onExit: () => location.assign('/'),
  });
  const game = battle as unknown as { state: GameState; render(): void; busy: boolean };
  // Lets layout checks in the browser fill the board directly
  (window as unknown as { __battle: unknown }).__battle = battle;
  exposeDev(battle);
  if (isVfx) {
    const st = game.state;
    const P = st.p[0];
    const E = st.p[1];
    st.cur = 0;
    game.busy = false;
    P.mana = P.maxMana = 9;
    P.hand = ['w_icebolt', 'g_briar_seed', 'l_pegasus', 'g_panther', 'n_cannon'];

    const mk = (side: 0 | 1, cid: string) => {
      const u = createCreature(st, cid, side);
      u.sick = false;
      u.atkLeft = 1;
      return u;
    };
    const pPal = mk(0, 'l_paladin');
    pPal.shield = true;
    P.board[0] = pPal;
    P.board[1] = mk(0, 'f_cerberus');
    P.board[2] = mk(0, 'g_archer');
    P.board[3] = mk(0, 'w_cannon');
    P.board[5] = mk(0, 'f_cannoneer');

    const eSkel = mk(1, 'd_skeleton');
    eSkel.frozen = true;
    eSkel.hp = eSkel.maxHp = 18;
    E.board[0] = eSkel;

    const eWyrm = mk(1, 'g_lindwurm');
    eWyrm.rooted = true;
    eWyrm.poison = 2;
    eWyrm.hp = eWyrm.maxHp = 24;
    E.board[1] = eWyrm;

    const eRaid = mk(1, 'n_raider');
    eRaid.burn = 2;
    eRaid.shield = true;
    eRaid.hp = eRaid.maxHp = 20;
    E.board[2] = eRaid;

    E.briarMines = [0, 0, 0, 2, 0, 0];
    game.render();
    return;
  }
  if (!card) return;
  const P = game.state.p[0];
  game.state.cur = 0;
  game.busy = false;
  P.mana = P.maxMana = 9;
  P.hand = [card, 'f_wolf', 'f_imp', 'l_paladin', 'f_fireball'];
  game.render();
}

/**
 * Development only: http://localhost:5173/?stage=fire_15&hero=sera opens that gate as the story would,
 * with a starter deck, as if every land before it were cleared. Never reads or writes the save.
 */
export async function openStage(root: HTMLElement, stageId: string, hero: string, hard = false) {
  const { getStageFor, WORLD_REGIONS } = await import('../data/worldMap');
  const { STARTER_DECK_FOREST, STARTER_DECK_FROST, STARTER_DECK_SPIRIT, STARTER_DECK_TACTICAL, STARTER_DECK_UNDEAD } = await import('../data/stages');
  const { withoutLookalikes } = await import('../engine/setup');
  const { resolveMasterEquipBonus } = await import('../data/equipment');
  const { setHeroLooks } = await import('../art/heroLook');
  setHeroLooks({ masterEquip: NATIVE_HERO_GEAR } as never);
  const validHeroes = ['kain', 'sera', 'nox', 'roan', 'erin', 'chloe'] as const;
  type HeroKey = (typeof validHeroes)[number];
  const id: HeroKey = (validHeroes as readonly string[]).includes(hero) ? (hero as HeroKey) : 'kain';
  const deckMap: Record<HeroKey, string[]> = {
    kain: STARTER_DECK,
    sera: STARTER_DECK_SPIRIT,
    nox: STARTER_DECK_UNDEAD,
    roan: STARTER_DECK_TACTICAL,
    erin: STARTER_DECK_FOREST,
    chloe: STARTER_DECK_FROST,
  };
  const deck = deckMap[id];
  const region = stageId.split('_')[0];
  const cleared = WORLD_REGIONS.flatMap(r => r.stages.map(s => s.id)).filter(s => !s.startsWith(region) || Number(s.split('_')[1]) < Number(stageId.split('_')[1]));
  const st = getStageFor({ clearedStages: cleared, hardClearedStages: cleared } as never, stageId, hard);
  if (!st) return;
  root.classList.add('in-battle');
  const names: Record<HeroKey, string> = {
    kain: '카인',
    sera: '세라',
    nox: '녹스',
    roan: '로안',
    erin: '에린',
    chloe: '클로에',
  };
  const battle = new BattleController(root, {
    playerName: names[id],
    playerMaster: id,
    playerDeck: deck,
    playerEquip: resolveMasterEquipBonus({} as never, id),
    enemyName: st.name,
    enemyMaster: st.masterId,
    enemyDeck: withoutLookalikes(st.deck, st.guardian || st.nodeKind === 'boss' ? undefined : st.sprite),
    enemyHp: st.hp,
    enemyManaBonus: st.manaBonus,
    difficulty: st.difficulty,
    stage: st,
    twist: st.twist,
    terrain: st.terrain,
    isBossStage: st.nodeKind === 'boss' || Boolean(st.guardian),
    guardian: st.guardian,
    enemySprite: st.sprite,
    onFinish: r => ({ rewardGold: 0, firstClearBonus: 0, rewardChoices: r.won ? [...new Set(st.deck)].slice(0, 3) : undefined }),
    onExit: () => location.assign('/'),
  });
  (window as unknown as { __battle: unknown }).__battle = battle;
  exposeDev(battle);
}

/**
 * Development only: the engine and a way to play one rival move as the rival's turn would show it,
 * so motion checks in the browser can stage any scene (window.__dev).
 */
function exposeDev(battle: BattleController) {
  type Ctl = {
    state: GameState;
    busy: boolean;
    preActionState: GameState | null;
    shatteredSlots: Set<number>;
    snaredSlots: Set<number>;
    pending: Set<unknown>;
    render(): void;
    stageBlow(a: Action, b: GameState, e: GameEvent[]): Promise<void>;
    playPreActionChoreography(a: Action, b: GameState, e: GameEvent[]): Promise<void>;
    holdDamage(e: GameEvent[]): void;
    hideArrivals(e: GameEvent[], b: GameState): void;
    handleEvents(e: GameEvent[]): Promise<void>;
    settleBlow(a: Action, b: GameState, e: GameEvent[]): Promise<void>;
    executePlayerAction(a: Action): Promise<void>;
  };
  const b = battle as unknown as Ctl;
  /** One move by the side whose turn it is, played with the rival turn's own staging */
  const enemyAct = async (action: Action) => {
    b.busy = true;
    const before = structuredClone(b.state);
    b.preActionState = before;
    b.shatteredSlots.clear();
    b.snaredSlots.clear();
    const events = applyAction(b.state, action, true);
    if (action.type !== 'endTurn') {
      await b.stageBlow(action, before, events);
      await b.playPreActionChoreography(action, before, events);
    }
    b.holdDamage(events);
    b.hideArrivals(events, before);
    b.render();
    const ending = events.filter(e => e.kind === 'win');
    await b.handleEvents(events.filter(e => e.kind !== 'win'));
    await b.settleBlow(action, before, events);
    await b.handleEvents(ending);
    b.preActionState = null;
    b.pending.clear();
    b.busy = false;
    b.render();
    return events;
  };
  (window as unknown as { __dev: unknown }).__dev = {
    applyAction,
    createCreature,
    chooseAiAction,
    getCard,
    cards: COLLECTIBLE_CARDS,
    enemyAct,
    playerAct: (a: Action) => b.executePlayerAction(a),
  };
}

const LEGACY_60_IDS = new Set<string>([
  'd_assassin', 'd_bat', 'd_demon', 'd_destroy', 'd_drain', 'd_land', 'd_reaper', 'd_skeleton', 'd_trap_abyss', 'd_trap_curse', 'd_vampire',
  'f_dragon', 'f_fireball', 'f_imp', 'f_knight', 'f_land', 'f_mage', 'f_meteor', 'f_phoenix', 'f_trap_ember', 'f_trap_mine', 'f_wolf',
  'g_archer', 'g_beast', 'g_bloom', 'g_golem', 'g_land', 'g_quake', 'g_shroom', 'g_sprout', 'g_trap_bark', 'g_trap_thorn', 'g_treant',
  'l_bless', 'l_cleric', 'l_griffin', 'l_land', 'l_paladin', 'l_ray', 'l_seraph', 'l_trap_mirror', 'l_trap_revive', 'l_valkyrie', 'l_wisp',
  'n_captain', 'n_elixir', 'n_merc', 'n_nova', 'n_scroll',
  'w_blizzard', 'w_crab', 'w_glacier', 'w_icebolt', 'w_knight', 'w_land', 'w_leviathan', 'w_siren', 'w_slime', 'w_trap_counter', 'w_trap_ice',
]);

interface MotionEntry {
  id: string;
  name: string;
  sub: string;
  group: 'hero' | 'boss' | 'creature' | 'rival';
  badge?: string;
  url: string;
  heroId?: 'kain' | 'sera' | 'nox' | 'roan' | 'erin' | 'chloe';
  flipDefault?: boolean;
}

const MOTION_ROSTER: MotionEntry[] = [
  // Protagonists (6)
  { id: 'kain', name: '적염의 검사 카인', sub: '주인공 · 160×96 32프레임 + 모자/날개 머리 추적', group: 'hero', url: './assets/gear/kain_moves.png', heroId: 'kain' },
  { id: 'sera', name: '성광의 사제 세라', sub: '주인공 · 160×96 32프레임 + 모자/날개 머리 추적', group: 'hero', badge: '신규 모션 연결', url: './assets/gear/sera_moves.png', heroId: 'sera' },
  { id: 'nox', name: '심연의 소환사 녹스', sub: '주인공 · 160×96 32프레임 + 모자/날개 머리 추적', group: 'hero', badge: '신규 모션 연결', url: './assets/gear/nox_moves.png', heroId: 'nox' },
  { id: 'roan', name: '잿빛 전술가 로안', sub: '주인공 · 160×96 32프레임 + 모자/날개 머리 추적', group: 'hero', badge: '신규 주인공', url: './assets/gear/roan_moves.png', heroId: 'roan' },
  { id: 'erin', name: '고대숲의 조련사 에린', sub: '주인공 · 160×96 32프레임 + 모자/날개 머리 추적', group: 'hero', badge: '신규 주인공', url: './assets/gear/erin_moves.png', heroId: 'erin' },
  { id: 'chloe', name: '만년설의 마도사 클로에', sub: '주인공 · 160×96 32프레임 + 모자/날개 머리 추적', group: 'hero', badge: '신규 주인공', url: './assets/gear/chloe_moves.png', heroId: 'chloe' },

  // UR Giant Bosses (11)
  { id: 'surt', name: '잿빛 전쟁군주 수르트', sub: '화염 신규 UR · 240×155 32프레임 전용 도트', group: 'boss', badge: '신규 전용 도트', url: './assets/units/surt_moves.png' },
  { id: 'skadi', name: '빙해의 여제 스카디', sub: '냉기 신규 UR · 240×155 32프레임 전용 도트', group: 'boss', badge: '신규 전용 도트', url: './assets/units/skadi_moves.png' },
  { id: 'fenrir', name: '태고의 포식수 펜리르', sub: '대지 신규 UR · 240×155 32프레임 전용 도트', group: 'boss', badge: '신규 전용 도트', url: './assets/units/fenrir_moves.png' },
  { id: 'sol', name: '태양성검 대단장 솔', sub: '성광 신규 UR · 240×155 32프레임 전용 도트', group: 'boss', badge: '신규 전용 도트', url: './assets/units/sol_moves.png' },
  { id: 'stag', name: '칠흑성좌의 신왕 (UR 카드/1페이즈)', sub: '어둠·언데드 UR · 276×192 32프레임 6익 성좌 패왕', group: 'boss', badge: '신규 UR 모션', url: './assets/units/stag_moves.png', flipDefault: true },
  { id: 'stag_true', name: '칠흑성좌의 일식신황 (2페이즈 각성)', sub: '최종보스 각성 진신 · 276×192 32프레임 개기일식 모션', group: 'boss', badge: '2페이즈 각성', url: './assets/battle/stag_true_moves.png' },
  { id: 'dragon', name: '염제 바하무트', sub: '화염 UR · 240×155 32프레임 (용암 균열 3단계)', group: 'boss', url: './assets/units/dragon_moves.png' },
  { id: 'leviathan', name: '심연룡 레비아탄', sub: '냉기 UR · 240×155 32프레임', group: 'boss', url: './assets/units/leviathan_moves.png' },
  { id: 'treant', name: '고대 세계수', sub: '대지 UR · 240×155 32프레임', group: 'boss', url: './assets/units/treant_moves.png' },
  { id: 'seraph', name: '대천사 미카엘', sub: '성광 UR · 240×155 32프레임', group: 'boss', url: './assets/units/seraph_moves.png' },
  { id: 'demon', name: '마왕 루시퍼', sub: '어둠·타락 UR · 240×155 32프레임', group: 'boss', url: './assets/units/demon_moves.png' },

  // Legacy & Core Creatures (27) — 8 Legacy Outliers Remade in Unified Dark-Fantasy Pixel Art!
  { id: 'phoenix', name: '불사조', sub: '화염 SR · 160×96', group: 'creature', url: './assets/units/phoenix_moves.png' },
  { id: 'knight', name: '화염 창기사', sub: '화염 R · 160×96', group: 'creature', url: './assets/units/knight_moves.png' },
  { id: 'mage', name: '홍련 마도사', sub: '화염 N · 160×96', group: 'creature', url: './assets/units/mage_moves.png' },
  { id: 'wolf', name: '화염 늑대', sub: '화염 N · 160×96', group: 'creature', url: './assets/units/wolf_moves.png' },
  { id: 'imp', name: '불꽃 임프', sub: '화염 N · 160×96 다크판타지 리메이크', group: 'creature', badge: '레거시 리메이크', url: './assets/units/imp_moves.png' },
  { id: 'glacier', name: '빙하 거인', sub: '냉기 SR · 160×96', group: 'creature', url: './assets/units/glacier_moves.png' },
  { id: 'siren', name: '심해의 세이렌', sub: '냉기 R · 160×96', group: 'creature', url: './assets/units/siren_moves.png' },
  { id: 'crab', name: '서리 갑각게', sub: '냉기 N · 160×96', group: 'creature', url: './assets/units/crab_moves.png' },
  { id: 'slime', name: '얼음 슬라임', sub: '냉기 N · 160×96', group: 'creature', url: './assets/units/slime_moves.png' },
  { id: 'beast', name: '야수의 군주', sub: '대지 SR · 160×96', group: 'creature', url: './assets/units/beast_moves.png' },
  { id: 'golem', name: '바위 수호자', sub: '대지 R · 160×96', group: 'creature', url: './assets/units/golem_moves.png' },
  { id: 'archer', name: '엘프 숲사수', sub: '대지 R · 160×96 다크판타지 리메이크', group: 'creature', badge: '레거시 리메이크', url: './assets/units/archer_moves.png' },
  { id: 'mushroom', name: '독포자 버섯', sub: '대지 N · 160×96 다크판타지 리메이크', group: 'creature', badge: '레거시 리메이크', url: './assets/units/mushroom_moves.png' },
  { id: 'sprout', name: '새싹 정령', sub: '대지 N · 160×96 다크판타지 리메이크', group: 'creature', badge: '레거시 리메이크', url: './assets/units/sprout_moves.png' },
  { id: 'valkyrie', name: '전장의 발키리', sub: '성광 SR · 160×96', group: 'creature', url: './assets/units/valkyrie_moves.png' },
  { id: 'paladin', name: '성기사 아서', sub: '성광 R · 160×96 다크판타지 리메이크', group: 'creature', badge: '레거시 리메이크', url: './assets/units/paladin_moves.png' },
  { id: 'griffin', name: '성광 그리핀', sub: '성광 R · 160×96', group: 'creature', url: './assets/units/griffin_moves.png' },
  { id: 'cleric', name: '신전의 수녀', sub: '성광 N · 160×96', group: 'creature', url: './assets/units/cleric_moves.png' },
  { id: 'wisp', name: '빛의 위습', sub: '성광 N · 160×96', group: 'creature', url: './assets/units/wisp_moves.png' },
  { id: 'reaper', name: '영혼 수확자', sub: '어둠·언데드 SR · 160×96', group: 'creature', url: './assets/units/reaper_moves.png' },
  { id: 'vampire', name: '진홍의 뱀파이어', sub: '어둠·타락 R · 160×96', group: 'creature', url: './assets/units/vampire_moves.png' },
  { id: 'assassin', name: '그림자 암살자', sub: '어둠·타락 R · 160×96', group: 'creature', url: './assets/units/assassin_moves.png' },
  { id: 'skeleton', name: '불사의 해골병', sub: '어둠·언데드 N · 160×96 다크판타지 리메이크', group: 'creature', badge: '레거시 리메이크', url: './assets/units/skeleton_moves.png' },
  { id: 'bat', name: '흡혈 박쥐', sub: '어둠·타락 N · 160×96 다크판타지 리메이크', group: 'creature', badge: '레거시 리메이크', url: './assets/units/bat_moves.png' },
  { id: 'sellsword', name: '떠돌이 용병', sub: '무속성 N · 160×96', group: 'creature', url: './assets/units/sellsword_moves.png' },
  { id: 'mercenary', name: '회색 망토 용병', sub: '관문/용병 · 160×96', group: 'creature', url: './assets/units/mercenary_moves.png' },
  { id: 'token', name: '영혼 토큰', sub: '언데드 토큰 · 160×96', group: 'creature', url: './assets/units/token_moves.png' },
  { id: 'bone_soul', name: '백골혼', sub: '언데드 유언 토큰 · 160×96 신규 전용 도트', group: 'creature', badge: '신규 토큰 도트', url: './assets/units/bone_soul_moves.png' },
  { id: 'vine_beast', name: '가시덩굴수', sub: '대지 포자 토큰 · 160×96 신규 전용 도트', group: 'creature', badge: '신규 토큰 도트', url: './assets/units/vine_beast_moves.png' },

  // 34 Dedicated Expansion Species & Elemental Creatures (19 Brand-New Hand-Authored Species + 15 Unified Class Variants)
  { id: 'whelp_fire', name: '화룡 새끼', sub: '화염 N · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/whelp_fire_moves.png' },
  { id: 'lancer_fire', name: '적염 창기병', sub: '화염 N · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/lancer_fire_moves.png' },
  { id: 'wisp_fire', name: '업화 불씨정령', sub: '화염 N · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/wisp_fire_moves.png' },
  { id: 'archer_fire', name: '염라 화포수', sub: '화염 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/archer_fire_moves.png' },
  { id: 'wyvern_fire', name: '적염 와이번', sub: '화염 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/wyvern_fire_moves.png' },
  { id: 'cerberus', name: '업화의 마수 케르베로스', sub: '화염 SR · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/cerberus_moves.png' },
  { id: 'lancer_aqua', name: '산호 해류창병', sub: '냉기 N · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/lancer_aqua_moves.png' },
  { id: 'mage_frost', name: '서리 봉인술사', sub: '냉기 N · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/mage_frost_moves.png' },
  { id: 'wisp_water', name: '소용돌이 운디네', sub: '냉기 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/wisp_water_moves.png' },
  { id: 'wyrm_water', name: '해류 비룡', sub: '냉기 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/wyrm_water_moves.png' },
  { id: 'glacier_cannon', name: '빙해 수룡포', sub: '냉기 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/glacier_cannon_moves.png' },
  { id: 'kraken', name: '해구 마수 크라켄', sub: '냉기 SR · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/kraken_moves.png' },
  { id: 'wolf_forest', name: '가시수풀 늑대', sub: '대지 N · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/wolf_forest_moves.png' },
  { id: 'drake_forest', name: '바위비늘 드레이크', sub: '대지 N · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/drake_forest_moves.png' },
  { id: 'mantis_forest', name: '비취낫 사마귀', sub: '대지 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/mantis_forest_moves.png' },
  { id: 'paladin_forest', name: '고목 수호기사', sub: '대지 R · 160×96 리메이크 기반', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/paladin_forest_moves.png' },
  { id: 'panther_forest', name: '독안개 흑표범', sub: '대지 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/panther_forest_moves.png' },
  { id: 'lindwurm', name: '고대 지룡 린드부름', sub: '대지 SR · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/lindwurm_moves.png' },
  { id: 'squire_light', name: '은빛 성좌 수습기사', sub: '성광 N · 160×96 리메이크 기반', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/squire_light_moves.png' },
  { id: 'wisp_cherub', name: '성광의 집행동자', sub: '성광 N · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/wisp_cherub_moves.png' },
  { id: 'lancer_light', name: '성좌궁 근위창병', sub: '성광 R · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/lancer_light_moves.png' },
  { id: 'archer_light', name: '백은 성좌포수', sub: '성광 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/archer_light_moves.png' },
  { id: 'pegasus_light', name: '천마 성창기병', sub: '성광 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/pegasus_light_moves.png' },
  { id: 'mage_light', name: '심판의 성좌 집정관', sub: '성광 SR · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/mage_light_moves.png' },
  { id: 'skeleton_pawn', name: '묘지의 백골졸병', sub: '어둠·언데드 N · 160×96 리메이크 기반', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/skeleton_pawn_moves.png' },
  { id: 'wolf_undead', name: '송장 사냥개', sub: '어둠·언데드 R · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/wolf_undead_moves.png' },
  { id: 'wisp_undead', name: '묘지기 초롱망령', sub: '어둠·언데드 R · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/wisp_undead_moves.png' },
  { id: 'knight_undead', name: '백골 처형기사', sub: '어둠·언데드 R · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/knight_undead_moves.png' },
  { id: 'imp_dark', name: '혈계약 악마사역마', sub: '어둠·타락 N · 160×96 리메이크 기반', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/imp_dark_moves.png' },
  { id: 'vampire_usurer', name: '영혼 고리대금업자', sub: '어둠·타락 SR · 160×96 속성 전용 도트', group: 'creature', badge: '속성 통일 리마스터', url: './assets/units/vampire_usurer_moves.png' },
  { id: 'griffin_neutral', name: '잿빛 사냥매', sub: '무속성 N · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/griffin_neutral_moves.png' },
  { id: 'golem_neutral', name: '성벽 가고일룡', sub: '무속성 N · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/golem_neutral_moves.png' },
  { id: 'lancer_neutral', name: '흑랑 유격기병', sub: '무속성 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/lancer_neutral_moves.png' },
  { id: 'archer_neutral', name: '마공학 공성포병', sub: '무속성 R · 160×96 신규 전용 도트', group: 'creature', badge: '신규 전용 도트', url: './assets/units/archer_neutral_moves.png' },

  // 9 Rivals (160x96)
  { id: 'twins', name: '성광과 심연의 쌍둥이', sub: '제7관문 라이벌 · 160×96', group: 'rival', url: './assets/units/twins_moves.png' },
  { id: 'draco', name: '용혈 폭군 드라코', sub: '제6관문 라이벌 · 160×96', group: 'rival', url: './assets/units/draco_moves.png' },
  { id: 'morgan', name: '사령 군주 모르간', sub: '제5관문 라이벌 · 160×96', group: 'rival', url: './assets/units/morgan_moves.png' },
  { id: 'chloe_rival', name: '빙결 마녀 클로에', sub: '제4관문 라이벌 · 160×96', group: 'rival', url: './assets/units/chloe_moves.png' },
  { id: 'leon', name: '백은 성기사 레온', sub: '제3관문 라이벌 · 160×96 백은 갑주 리메이크', group: 'rival', badge: '레거시 리메이크', url: './assets/units/leon_moves.png' },
  { id: 'erin_rival', name: '숲의 정찰자 에린', sub: '제2관문 라이벌 · 160×96', group: 'rival', badge: '신규 모션 연결', url: './assets/units/erin_moves.png' },
  { id: 'gawain', name: '노련한 수비대장 가웨인', sub: '국경 관문장 · 160×96', group: 'rival', badge: '신규 모션 연결', url: './assets/units/gawain_moves.png' },
  { id: 'lancer', name: '서리 창기병', sub: '냉기 라이벌/생물 · 160×96', group: 'rival', badge: '신규 모션 연결', url: './assets/units/lancer_moves.png' },
  { id: 'captain', name: '백전노장 대장', sub: '무속성 R / 관문장 · 160×96', group: 'rival', badge: '신규 모션 연결', url: './assets/units/captain_moves.png' },
];

type PoseKey = 'cycle' | 'idle' | 'attack' | 'hurt' | 'fall';

const POSE_SEQ: Record<PoseKey, { label: string; frames: number[]; fps: number }> = {
  cycle: {
    label: '전체 연속 (대기→예비→타격→복귀→피격→쓰러짐)',
    frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 17, 18, 19, 13, 14, 15, 0, 1, 20, 21, 22, 23, 0, 24, 25, 26, 27, 28, 28, 28],
    fps: 9,
  },
  idle: { label: '숨쉬기 대기 (0~7)', frames: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1], fps: 8 },
  attack: { label: '공격 (예비 8~12 → 타격 16~19 → 복귀 13~15)', frames: [0, 8, 9, 10, 11, 12, 16, 17, 18, 19, 19, 13, 14, 15, 0, 1], fps: 11 },
  hurt: { label: '피격 (20~23)', frames: [0, 20, 21, 22, 23, 21, 0, 1], fps: 8 },
  fall: { label: '쓰러짐 (24~28)', frames: [0, 24, 25, 26, 27, 28, 28, 28, 28], fps: 7 },
};

const GEAR_PRESETS: { label: string; head: string; armor: string; weapon: string; grade: 1 | 2 | 3 | 4 | 5 }[] = [
  { label: '기본 수련생 세트', head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel', grade: 1 },
  { label: '화염 용각 3세트', head: 'eq_head_fire', armor: 'eq_armor_fire', weapon: 'eq_weapon_fire', grade: 5 },
  { label: '냉기 빙결 3세트', head: 'eq_head_water', armor: 'eq_armor_water', weapon: 'eq_weapon_water', grade: 5 },
  { label: '대지 세계수 3세트', head: 'eq_head_forest', armor: 'eq_armor_forest', weapon: 'eq_weapon_forest', grade: 5 },
  { label: '성광 천상 3세트', head: 'eq_head_light', armor: 'eq_armor_light', weapon: 'eq_weapon_light', grade: 5 },
  { label: '어둠 심연 3세트', head: 'eq_head_dark', armor: 'eq_armor_dark', weapon: 'eq_weapon_dark', grade: 5 },
];

const NATIVE_HERO_GEAR: Record<NonNullable<MotionEntry['heroId']>, (typeof GEAR_PRESETS)[number]> = {
  kain: GEAR_PRESETS[1],  // fire
  sera: GEAR_PRESETS[4],  // light
  nox: GEAR_PRESETS[5],   // dark
  roan: GEAR_PRESETS[0],  // neutral
  erin: GEAR_PRESETS[3],  // forest
  chloe: GEAR_PRESETS[2], // water
};

/**
 * Development only: http://localhost:5173/?gallery=cards or ?gallery=motions
 * Interactive visual inspector for all 60 new cards (and full 120 codex) + all 46 8x4 pixel motion sheets.
 */
export async function openGallery(root: HTMLElement, initialTab = 'cards') {
  const { COLLECTIBLE_CARDS, ELEMENTS, getCard, SKILLS, TRIBES } = await import('../data/cards');
  const { factionOf } = await import('../art/factions');
  const { GRADE_NAMES, withGrade } = await import('../data/grades');
  const { renderCardDetailModalHtml, renderCardFace } = await import('../ui/cardHtml');
  const { heroMoveSheet, setHeroLooks } = await import('../art/heroLook');
  const { pxIcon } = await import('../art/pixelIcons');
  const { FACTIONS } = await import('../art/factions');

  let tab: 'cards' | 'motions' | 'icons' = initialTab === 'motions' ? 'motions' : initialTab === 'icons' ? 'icons' : 'cards';
  let testSoulMana = 6;
  let testShopPick: 'standard' | 'element' | 'pickup' | 'gold' = 'pickup';
  let scope: 'new60' | 'legacy60' | 'all120' = 'new60';
  let elFilter = 'all';
  let kwFilter = 'all';
  let grade: 1 | 2 | 3 | 4 | 5 = 1;
  let inspectCardId: string | null = null;

  let motionGroup: 'all' | 'hero' | 'boss' | 'creature' | 'rival' = 'all';
  let selectedMotionId = 'sera';
  let pose: PoseKey = 'cycle';
  let zoom = 3;
  let speed = 1;
  let showSheet = true;
  let customGearPresetIdx: number | null = null; // null = each hero wears their own native element's gear set

  const imgCache = new Map<string, HTMLImageElement>();
  const getImg = (url: string) => {
    let im = imgCache.get(url);
    if (!im) {
      im = new Image();
      im.src = url;
      imgCache.set(url, im);
    }
    return im;
  };

  const applyGearPreset = () => {
    if (customGearPresetIdx === null) {
      setHeroLooks({
        masterEquip: {
          kain: NATIVE_HERO_GEAR.kain,
          sera: NATIVE_HERO_GEAR.sera,
          nox: NATIVE_HERO_GEAR.nox,
          roan: NATIVE_HERO_GEAR.roan,
          erin: NATIVE_HERO_GEAR.erin,
          chloe: NATIVE_HERO_GEAR.chloe,
        },
      } as never);
      return;
    }
    const gp = GEAR_PRESETS[customGearPresetIdx];
    setHeroLooks({
      masterEquip: { kain: gp, sera: gp, nox: gp, roan: gp, erin: gp, chloe: gp },
    } as never);
  };
  applyGearPreset();

  let rafId = 0;

  const styleEl = document.createElement('style');
  styleEl.textContent = `
    #app:has(.dev-gal) { max-width: none; width: 100%; }
    .dev-gal { width: 100%; min-height: 100dvh; max-height: 100dvh; overflow-y: auto; background: radial-gradient(circle at 50% 0%, #1b1730 0%, #080912 65%); color: #f4efe4; font-family: Pretendard, sans-serif; padding: 16px 20px 48px; box-sizing: border-box; }
    .dev-gal * { box-sizing: border-box; }
    .dg-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 14px; border-bottom: 1px solid rgba(212,175,95,.28); margin-bottom: 14px; }
    .dg-title h1 { margin: 0; font: 700 22px/1.2 'Noto Serif KR', serif; color: #f5df9e; }
    .dg-title p { margin: 4px 0 0; font-size: 13px; color: #b9bfd3; }
    .dg-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
    .dg-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(212,175,95,.32); background: rgba(20,23,38,.85); color: #e2dcf0; font-size: 13px; font-weight: 700; cursor: pointer; }
    .dg-btn.on { background: linear-gradient(135deg, #f3dc99 0%, #c89d46 60%, #8f681e 100%); color: #191206; border-color: #ffe8a3; }
    .dg-bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 10px; }
    .dg-chip { padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(255,255,255,.14); background: rgba(16,18,30,.75); color: #cfd3e4; font-size: 12px; font-weight: 600; cursor: pointer; }
    .dg-chip.on { background: rgba(212,175,95,.24); border-color: #f3dc99; color: #fff4cf; }
    .dg-note { padding: 10px 14px; border-radius: 12px; background: rgba(24,28,46,.78); border: 1px solid rgba(212,175,95,.25); font-size: 12.5px; line-height: 1.5; color: #d8dcef; margin-bottom: 16px; }
    .dg-note b { color: #f7df9c; }
    .dg-cards { width: 100%; display: grid; grid-template-columns: repeat(auto-fill, minmax(144px, 1fr)); gap: 22px 14px; padding-top: 14px; }
    .dg-card-cell { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px 10px; border-radius: 14px; background: rgba(16,19,33,.72); border: 1px solid rgba(255,255,255,.08); cursor: pointer; transition: transform .14s, border-color .14s; }
    .dg-card-cell:hover { transform: translateY(-3px); border-color: rgba(243,220,153,.55); }
    .dg-card-cell .tcg { width: 118px; pointer-events: none; }
    .dg-meta { text-align: center; font-size: 11.5px; line-height: 1.35; color: #cfd4e6; width: 100%; }
    .dg-meta b { display: block; color: #fff; font-size: 12.5px; margin-bottom: 2px; }
    .dg-tag { display: inline-block; padding: 1px 6px; border-radius: 5px; font-size: 10.5px; font-weight: 700; margin: 2px 2px 0; }
    .dg-tag.is-new { background: rgba(102,204,255,.2); color: #8fe0ff; border: 1px solid rgba(102,204,255,.4); }
    .dg-tag.is-fb { background: rgba(255,186,92,.16); color: #ffd48a; border: 1px solid rgba(255,186,92,.35); }
    .dg-tag.is-own { background: rgba(101,212,110,.18); color: #9df0a4; border: 1px solid rgba(101,212,110,.38); }
    .dg-motion-layout { width: 100%; display: grid; grid-template-columns: minmax(300px, 440px) minmax(0, 1fr); gap: 18px; align-items: start; }
    @media (max-width: 860px) { .dg-motion-layout { grid-template-columns: 1fr; } }
    .dg-stage-card { position: sticky; top: 12px; padding: 16px; border-radius: 16px; background: rgba(15,18,32,.88); border: 1px solid rgba(212,175,95,.32); display: flex; flex-direction: column; gap: 12px; }
    .dg-canvas-box { position: relative; display: grid; place-items: center; min-height: 250px; padding: 12px; border-radius: 12px; background: radial-gradient(circle at 50% 68%, rgba(212,175,95,.22) 0%, rgba(10,12,22,.95) 68%); border: 1px solid rgba(255,255,255,.08); overflow: hidden; }
    .dg-canvas-box canvas { image-rendering: pixelated; max-width: 100%; height: auto; }
    .dg-frame-info { position: absolute; left: 10px; top: 8px; font: 700 11.5px/1.4 monospace; color: #f3dc99; background: rgba(0,0,0,.55); padding: 3px 8px; border-radius: 6px; }
    .dg-sheet-box { padding: 8px; border-radius: 10px; background: rgba(8,10,18,.9); border: 1px solid rgba(255,255,255,.08); overflow-x: auto; }
    .dg-sheet-box canvas { width: 100%; height: auto; image-rendering: pixelated; display: block; }
    .dg-unit-grid { width: 100%; min-width: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); gap: 10px; }
    .dg-unit-tile { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 8px; border-radius: 12px; background: rgba(16,19,33,.76); border: 1px solid rgba(255,255,255,.09); cursor: pointer; text-align: center; color: #e9e4f5; }
    .dg-unit-tile.on { border-color: #f3dc99; background: rgba(48,39,22,.62); box-shadow: 0 0 0 1px rgba(243,220,153,.4); }
    .dg-unit-tile canvas { image-rendering: pixelated; height: 84px; width: auto; max-width: 100%; }
    .dg-unit-tile b { font-size: 12.5px; color: #fff; }
    .dg-unit-tile small { font-size: 11px; color: #aeb5cb; line-height: 1.25; }
  `;
  document.head.appendChild(styleEl);

  const resolveEntryUrl = (entry: MotionEntry): string => {
    if (entry.heroId) {
      const sheet = heroMoveSheet(entry.heroId);
      if (sheet?.url) return sheet.url;
    }
    return entry.url;
  };

  const render = () => {
    cancelAnimationFrame(rafId);

    if (tab === 'cards') {
      const newUrSet = new Set(['f_surt', 'w_skadi', 'g_fenrir', 'l_sol', 'd_stag']);
      const list = COLLECTIBLE_CARDS.filter(c => {
        const isLegacy = LEGACY_60_IDS.has(c.id);
        if (scope === 'new60' && isLegacy) return false;
        if (scope === 'legacy60' && !isLegacy) return false;
        if (elFilter === 'undead' && factionOf(c) !== 'undead') return false;
        else if (elFilter === 'fallen' && factionOf(c) !== 'fallen') return false;
        else if (elFilter !== 'all' && elFilter !== 'undead' && elFilter !== 'fallen' && c.el !== elFilter) return false;

        if (kwFilter === 'new_ur') return newUrSet.has(c.id);
        if (kwFilter !== 'all') {
          const hasKw = Boolean(c.skills?.includes(kwFilter as never)) || c.desc.includes(SKILLS[kwFilter as keyof typeof SKILLS]?.name ?? '__');
          if (!hasKw) return false;
        }
        return true;
      });

      const fallbackCount = COLLECTIBLE_CARDS.filter(c => !LEGACY_60_IDS.has(c.id) && c.artFallbackId).length;

      root.innerHTML = `
        <div class="dev-gal">
          <header class="dg-head">
            <div class="dg-title">
              <h1>카드 로드: 촛불의 봉인 — 120종 카드 & ${MOTION_ROSTER.length}종 도트 모션 쇼케이스</h1>
              <p>신규 60종 카드 기획·밸런스·공간 키워드와 32프레임 도트 모션 시트 실시간 확인 페이지</p>
            </div>
            <div class="dg-tabs">
              <button class="dg-btn on" data-tab="cards">🃏 카드 쇼케이스 (${list.length}장)</button>
              <button class="dg-btn" data-tab="motions">🎞️ 도트 모션 플레이어 (${MOTION_ROSTER.length}종)</button>
              <button class="dg-btn" data-tab="icons">💎 12_아이콘 & 모션 (57+5종)</button>
              <button class="dg-btn" data-go-home="1">← 게임 로비로</button>
            </div>
          </header>

          <div class="dg-note">
            <b>120종 전 카드 도트 통일화 완료 안내:</b>
            기존 60종 원본 PNG는 1픽셀도 수정하지 않고 보존(<code>기존 디자인은 x</code>)하면서,
            신규 UR 보스 4종(<code>수르트·스카디·펜리르·솔</code>)은 기존 6대 UR 보스와 동일한 6.5~7등신 다크 판타지 비율·24색 팔레트·<code>~1:1</code> 구도·실제 쓰러짐 모션으로 통일했고,
            나머지 신규 카드 전원에 전용 속성 팔레트 도트·32프레임 모션 시트 및 전용 <code>144×180</code> 배경 일러스트(잔여 임시 폴백 <b>${fallbackCount}종</b>)를 완비했습니다.
          </div>

          <div class="dg-bar">
            ${([
              ['new60', '✨ 신규 추가 60종'],
              ['legacy60', '기존 리밸런싱 60종'],
              ['all120', '전체 도감 120종'],
            ] as const).map(([k, label]) => `<button class="dg-chip ${scope === k ? 'on' : ''}" data-scope="${k}">${label}</button>`).join('')}
            <span style="margin-left:8px;color:#8e96b0;font-size:12px">| 등급 미리보기:</span>
            ${([1, 2, 3, 4, 5] as const).map(g => `<button class="dg-chip ${grade === g ? 'on' : ''}" data-grade="${g}">${g}등급 (${GRADE_NAMES[g]})</button>`).join('')}
          </div>

          <div class="dg-bar">
            ${([
              ['all', '전체 속성'],
              ['fire', '🔥 화염'],
              ['water', '❄️ 냉기'],
              ['forest', '🌿 대지'],
              ['light', '✦ 성광'],
              ['undead', '💀 어둠·언데드(11)'],
              ['fallen', '🩸 어둠·타락(11)'],
              ['neutral', '◈ 무속성(10)'],
            ] as const).map(([k, label]) => `<button class="dg-chip ${elFilter === k ? 'on' : ''}" data-el="${k}">${label}</button>`).join('')}
          </div>

          <div class="dg-bar">
            ${([
              ['all', '전체 키워드'],
              ['artillery', '🎯 포격 (장기 포다리)'],
              ['flank', '🗡️ 기습 (옆 열 뒷줄)'],
              ['charge', '🐎 돌격 (이동 관통)'],
              ['root', '🌿 속박 (이동 봉쇄)'],
              ['deathrattle', '🕯️ 유언 (파괴·제물)'],
              ['new_ur', '👑 신규 UR 보스 5종'],
            ] as const).map(([k, label]) => `<button class="dg-chip ${kwFilter === k ? 'on' : ''}" data-kw="${k}">${label}</button>`).join('')}
          </div>

          <div class="dg-cards">
            ${list.map(c => {
              const graded = getCard(withGrade(c.id, grade));
              const isNew = !LEGACY_60_IDS.has(c.id);
              const fbName = c.artFallbackId && c.artFallbackId !== c.id ? getCard(c.artFallbackId).name : null;
              const kindLabel = c.type === 'creature' ? `Lv.${c.tier ?? 1} · ${TRIBES[c.tribe!].name}` : c.type === 'spell' ? '마법' : c.type === 'trap' ? '함정' : '랜드';
              const artTag = c.id === 'd_stag'
                ? `<span class="dg-tag is-own">성좌신왕 전용 보스 도트</span>`
                : fbName
                  ? `<span class="dg-tag is-fb">임시 아트 공유: ${fbName}</span>`
                  : `<span class="dg-tag is-own">전용 도트 원화</span>`;
              return `
                <div class="dg-card-cell" data-card-inspect="${graded.id}">
                  ${renderCardFace(graded)}
                  <div class="dg-meta">
                    <b>${c.name}</b>
                    <span>${ELEMENTS[c.el].name} · ${c.rarity} · ${kindLabel}</span><br/>
                    ${isNew ? '<span class="dg-tag is-new">신규 카드</span>' : ''}
                    ${artTag}
                  </div>
                </div>`;
            }).join('')}
          </div>
          ${inspectCardId ? renderCardDetailModalHtml(inspectCardId) : ''}
        </div>
      `;
    } else if (tab === 'icons') {
      const uiMenuIcons = [
        ['bell', '성소 알림 종 (26×28)', './assets/ui/bell.png', 26, 28],
        ['daily_candle', '오늘의 촛불 (9×16)', './assets/ui/daily_candle.png', 9, 16],
        ['gem_off', '소울젬 비활성 (18×18)', './assets/ui/gem_off.png', 18, 18],
        ['gem_on', '소울젬 점등 (18×18)', './assets/ui/gem_on.png', 18, 18],
        ['menu_star', '일반 소환 성좌 (28×28)', './assets/ui/menu_star.png', 28, 28],
        ['menu_elem', '6속성 아케인 휠 (28×28)', './assets/ui/menu_elem.png', 28, 28],
        ['menu_boss', '보스 픽업 고룡 (28×28)', './assets/ui/menu_boss.png', 28, 28],
        ['menu_deck', '골드 카드팩 덱 (28×28)', './assets/ui/menu_deck.png', 28, 28],
      ] as const;
      const factionIds = ['inferno', 'abyss', 'grove', 'heaven', 'undead', 'fallen', 'none'] as const;
      const skillIconIds = [
        'fire', 'water', 'forest', 'light', 'dark', 'neutral',
        'sword', 'heart', 'mana', 'manaEmpty', 'card', 'gold', 'gem',
        'helm', 'armor', 'crown', 'skull', 'shield', 'lock', 'scroll', 'move', 'redraw', 'turnEnd', 'star',
        'taunt', 'thorns', 'chivalry', 'revive', 'ranged', 'flying', 'swift', 'double', 'pierce',
        'poison', 'regen', 'lifesteal', 'rally', 'burn', 'frostbite', 'growth', 'freeze', 'sleep',
        'artillery', 'flank', 'charge', 'root', 'deathrattle',
      ] as const;

      root.innerHTML = `
        <div class="dev-gal">
          <header class="dg-head">
            <div class="dg-title">
              <h1>12_아이콘 HD-2D 리마스터 & 라이브 마이크로 모션 검수관 (57종 PNG + 5종 전술 도트)</h1>
              <p>1px 흑요석 먹선 · 좌상단 5~7단 셀 셰이딩 · 실전 UI 크기(1×) & 확대(3×) 및 실시간 모션 테스트베드</p>
            </div>
            <div class="dg-tabs">
              <button class="dg-btn" data-tab="cards">🃏 카드 쇼케이스 (120장)</button>
              <button class="dg-btn" data-tab="motions">🎞️ 도트 모션 플레이어 (${MOTION_ROSTER.length}종)</button>
              <button class="dg-btn on" data-tab="icons">💎 12_아이콘 & 모션 (57+5종)</button>
              <button class="dg-btn" data-go-home="1">← 게임 로비로</button>
            </div>
          </header>

          <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;margin-bottom:22px">
            <div style="padding:14px;border-radius:14px;background:rgba(16,19,34,.85);border:1px solid rgba(212,175,95,.3)">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <b style="color:#f5df9e;font-size:13.5px">① 전투 소울젬 파동 & 점등 트랜지션</b>
                <div style="display:flex;gap:6px">
                  <button class="dg-chip" data-soul-delta="-1">-1 소모</button>
                  <button class="dg-chip on" data-soul-delta="1">+1 충전</button>
                </div>
              </div>
              <div class="bt-soul" style="padding:8px 10px;border-radius:10px;background:#090b14">
                <p>${pxIcon('mana', 15)} 소울 <b>${testSoulMana}</b> / 10</p>
                <span>${Array.from({ length: 10 }, (_, i) => `<i class="${i < testSoulMana ? 'on' : ''}"></i>`).join('')}</span>
              </div>
            </div>

            <div style="padding:14px;border-radius:14px;background:rgba(16,19,34,.85);border:1px solid rgba(212,175,95,.3)">
              <b style="display:block;color:#f5df9e;font-size:13.5px;margin-bottom:10px">② 성소 촛불 비대칭 불꽃 일렁임 & 지갑 보석</b>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;border-radius:10px;background:#090b14">
                <div class="daily-room"><div class="dc-pips" style="margin:0"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on is-gift"></i><i></i></div></div>
                <div class="hm-wallet" style="margin:0">
                  <button type="button">${pxIcon('gem', 15)}<span>1,250</span></button>
                  <button type="button">${pxIcon('gold', 15)}<span>4,800</span></button>
                </div>
              </div>
            </div>

            <div style="padding:14px;border-radius:14px;background:rgba(16,19,34,.85);border:1px solid rgba(212,175,95,.3)">
              <b style="display:block;color:#f5df9e;font-size:13.5px;margin-bottom:10px">③ 소환소 4대 성유물 탭 부유 & 호버</b>
              <div class="sm-tiles">
                ${([
                  ['standard', '일반', 'star'],
                  ['element', '속성', 'elem'],
                  ['pickup', '보스', 'boss'],
                  ['gold', '카드팩', 'deck'],
                ] as const).map(([id, label, art]) => `
                  <button type="button" class="${testShopPick === id ? 'on' : ''}" data-test-shop="${id}">
                    <span><img src="./assets/ui/menu_${art}.png" alt="" draggable="false" /></span>${label}
                  </button>
                `).join('')}
              </div>
            </div>

            <div style="padding:14px;border-radius:14px;background:rgba(16,19,34,.85);border:1px solid rgba(212,175,95,.3)">
              <b style="display:block;color:#f5df9e;font-size:13.5px;margin-bottom:10px">④ 전장 오버헤드 상태이상 호흡 & 7대 진영 메달</b>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px;border-radius:10px;background:#090b14;margin-bottom:8px">
                <span class="oh-fx" style="gap:8px">
                  ${pxIcon('burn', 15)}
                  ${pxIcon('poison', 15)}
                  ${pxIcon('freeze', 15)}
                  ${pxIcon('frostbite', 15)}
                  ${pxIcon('shield', 15)}
                  ${pxIcon('revive', 15)}
                  ${pxIcon('sleep', 15)}
                  ${pxIcon('taunt', 15)}
                </span>
              </div>
              <div style="display:flex;gap:8px;align-items:center">
                ${factionIds.map(f => `<span class="tcg" style="display:inline-block"><span class="tcg-fac" style="width:24px;height:24px" title="${FACTIONS[f].name}"><img src="./assets/ui/fac_${f}.png" alt="${f}" /></span></span>`).join('')}
              </div>
            </div>
          </section>

          <h2 style="margin:0 0 10px;font:700 16px/1.3 'Noto Serif KR',serif;color:#ffe49c">1. 소울젬 & 메뉴 아이콘 (8종) + 진영·종족 문장 (7종)</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:10px;margin-bottom:22px">
            ${uiMenuIcons.map(([id, desc, url, w, h]) => `
              <div style="padding:10px;border-radius:12px;background:rgba(16,19,32,.86);border:1px solid rgba(212,175,95,.22);display:grid;justify-items:center;gap:6px">
                <div style="display:flex;align-items:end;gap:10px;min-height:72px">
                  <img src="${url}" width="${w * (w <= 18 ? 3 : 2)}" height="${h * (w <= 18 ? 3 : 2)}" style="image-rendering:pixelated" alt="${id}" />
                  <img src="${url}" width="${w}" height="${h}" style="image-rendering:pixelated;opacity:.92" alt="${id} 1x" />
                </div>
                <b style="font-size:12px;color:#fff2c6">${id}.png</b>
                <small style="font-size:11px;color:#9da5be;text-align:center">${desc}</small>
              </div>
            `).join('')}
            ${factionIds.map(f => `
              <div style="padding:10px;border-radius:12px;background:rgba(16,19,32,.86);border:1px solid rgba(212,175,95,.22);display:grid;justify-items:center;gap:6px">
                <div style="display:flex;align-items:end;gap:10px;min-height:72px">
                  <img src="./assets/ui/fac_${f}.png" width="57" height="57" style="image-rendering:pixelated" alt="fac_${f}" />
                  <span class="tcg-fac" style="width:22px;height:22px"><img src="./assets/ui/fac_${f}.png" alt="fac_${f} card" /></span>
                </div>
                <b style="font-size:12px;color:#fff2c6">fac_${f}.png</b>
                <small style="font-size:11px;color:#9da5be">${FACTIONS[f].name} 진영 (57×57)</small>
              </div>
            `).join('')}
          </div>

          <h2 style="margin:0 0 10px;font:700 16px/1.3 'Noto Serif KR',serif;color:#ffe49c">2. 스킬 · 스탯 · 속성 도트 아이콘 (42종 PNG + 5종 전술 키워드 = 47종 20×20 통일)</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px">
            ${skillIconIds.map(id => `
              <div style="padding:9px 6px;border-radius:10px;background:rgba(16,19,32,.86);border:1px solid rgba(255,255,255,.1);display:grid;justify-items:center;gap:5px">
                <div style="display:flex;align-items:end;gap:8px;height:44px">
                  ${pxIcon(id, 32)}
                  ${pxIcon(id, 15)}
                </div>
                <b style="font-size:11.5px;color:#efe9d8">${id}</b>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      const visibleUnits = MOTION_ROSTER.filter(m => motionGroup === 'all' || m.group === motionGroup);
      const active = MOTION_ROSTER.find(m => m.id === selectedMotionId) ?? visibleUnits[0] ?? MOTION_ROSTER[0];

      root.innerHTML = `
        <div class="dev-gal">
          <header class="dg-head">
            <div class="dg-title">
              <h1>실시간 도트 모션 플레이어 (8×4 = 32프레임 시트 ${MOTION_ROSTER.length}종)</h1>
              <p>대기(0~7) · 공격 예비(8~12) · 복귀(13~15) · 타격(16~19) · 피격(20~23) · 쓰러짐(24~28) 전 프레임 실시간 구동</p>
            </div>
            <div class="dg-tabs">
              <button class="dg-btn" data-tab="cards">🃏 카드 쇼케이스 (120장)</button>
              <button class="dg-btn on" data-tab="motions">🎞️ 도트 모션 플레이어 (${MOTION_ROSTER.length}종)</button>
              <button class="dg-btn" data-tab="icons">💎 12_아이콘 & 모션 (57+5종)</button>
              <button class="dg-btn" data-go-home="1">← 게임 로비로</button>
            </div>
          </header>

          <div class="dg-bar">
            ${([
              ['all', `전체 (${MOTION_ROSTER.length}종)`],
              ['hero', '👑 주인공 6인 (로안·에린·클로에 합류)'],
              ['boss', '🐉 UR 대형 보스 11종 (신규 UR 4종·성좌신왕·일식신황 포함)'],
              ['creature', '⚔️ 생물 도트 시트 (160×96)'],
              ['rival', '🛡️ 관문 라이벌 9인 (160×96)'],
            ] as const).map(([k, label]) => `<button class="dg-chip ${motionGroup === k ? 'on' : ''}" data-mgroup="${k}">${label}</button>`).join('')}
          </div>

          <div class="dg-bar">
            ${(Object.keys(POSE_SEQ) as PoseKey[]).map(pk => `<button class="dg-chip ${pose === pk ? 'on' : ''}" data-pose-pick="${pk}">${POSE_SEQ[pk].label}</button>`).join('')}
          </div>

          <div class="dg-bar">
            <span style="font-size:12px;color:#aeb5cb">확대 배율:</span>
            ${[2, 3, 4].map(z => `<button class="dg-chip ${zoom === z ? 'on' : ''}" data-zoom="${z}">${z}x 픽셀</button>`).join('')}
            <span style="margin-left:8px;font-size:12px;color:#aeb5cb">재생 속도:</span>
            ${([
              [0.5, '0.5x 슬로우(프레임 확인)'],
              [1, '1x 실전 속도'],
            ] as const).map(([s, label]) => `<button class="dg-chip ${speed === s ? 'on' : ''}" data-speed="${s}">${label}</button>`).join('')}
            <button class="dg-chip ${showSheet ? 'on' : ''}" data-toggle-sheet="1">8×4 원본 시트 보기</button>
            ${active.heroId ? `<button class="dg-chip on" data-cycle-gear="1">장비 외형 변경: ${customGearPresetIdx === null ? `고유 속성 (${NATIVE_HERO_GEAR[active.heroId].label})` : GEAR_PRESETS[customGearPresetIdx].label}</button>` : ''}
          </div>

          <div class="dg-motion-layout">
            <div class="dg-stage-card">
              <div>
                <h2 style="margin:0;font:700 19px/1.25 'Noto Serif KR',serif;color:#ffe6a3">${active.name}</h2>
                <p style="margin:3px 0 0;font-size:12.5px;color:#b9bfd3">${active.sub}</p>
              </div>
              <div class="dg-canvas-box">
                <span class="dg-frame-info" id="dg-frame-readout">Frame 0</span>
                <canvas id="dg-main-canvas"></canvas>
              </div>
              ${showSheet ? `
                <div>
                  <div style="font-size:11.5px;color:#b9bfd3;margin-bottom:4px">원본 8×4 도트 시트 (금색 테두리 = 현재 재생 중인 프레임 셀)</div>
                  <div class="dg-sheet-box"><canvas id="dg-sheet-canvas"></canvas></div>
                </div>
              ` : ''}
            </div>

            <div class="dg-unit-grid">
              ${visibleUnits.map(u => `
                <button class="dg-unit-tile ${u.id === active.id ? 'on' : ''}" data-pick-motion="${u.id}">
                  <canvas data-mini-canvas="${u.id}"></canvas>
                  <b>${u.name}</b>
                  <small>${u.sub}</small>
                  ${u.badge ? `<span class="dg-tag is-new">${u.badge}</span>` : ''}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      const mainCanvas = root.querySelector<HTMLCanvasElement>('#dg-main-canvas');
      const sheetCanvas = root.querySelector<HTMLCanvasElement>('#dg-sheet-canvas');
      const readout = root.querySelector<HTMLElement>('#dg-frame-readout');
      const miniCanvases = Array.from(root.querySelectorAll<HTMLCanvasElement>('[data-mini-canvas]')).map(cv => {
        const entry = MOTION_ROSTER.find(m => m.id === cv.dataset.miniCanvas)!;
        return { cv, entry };
      });

      const poseLabelOf = (cell: number) =>
        cell <= 7 ? '숨쉬기(Idle)' : cell <= 12 ? '공격 예비(Wind-up)' : cell <= 15 ? '복귀(Recover)' : cell <= 19 ? '타격!(Strike)' : cell <= 23 ? '피격(Hurt)' : '쓰러짐(Fall)';

      const startTime = performance.now();
      const tick = (now: number) => {
        const seq = POSE_SEQ[pose];
        const idx = Math.floor(((now - startTime) / 1000) * seq.fps * speed) % seq.frames.length;
        const cell = seq.frames[idx];
        const col = cell % 8;
        const row = Math.floor(cell / 8);

        const activeImg = getImg(resolveEntryUrl(active));
        if (mainCanvas && activeImg.complete && activeImg.naturalWidth > 0) {
          const cw = Math.floor(activeImg.naturalWidth / 8);
          const ch = Math.floor(activeImg.naturalHeight / 4);
          const effZoom = cw > 200 ? Math.max(1, zoom - 1) : zoom;
          if (mainCanvas.width !== cw * effZoom || mainCanvas.height !== ch * effZoom) {
            mainCanvas.width = cw * effZoom;
            mainCanvas.height = ch * effZoom;
          }
          const ctx = mainCanvas.getContext('2d')!;
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
          ctx.save();
          if (active.flipDefault) {
            ctx.translate(mainCanvas.width, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(activeImg, col * cw, row * ch, cw, ch, 0, 0, mainCanvas.width, mainCanvas.height);
          ctx.restore();
          if (readout) {
            readout.textContent = `Cell #${cell} (행 ${row + 1}, 열 ${col + 1}) · ${poseLabelOf(cell)} · ${cw}×${ch}px`;
          }

          if (sheetCanvas) {
            if (sheetCanvas.width !== activeImg.naturalWidth || sheetCanvas.height !== activeImg.naturalHeight) {
              sheetCanvas.width = activeImg.naturalWidth;
              sheetCanvas.height = activeImg.naturalHeight;
            }
            const sctx = sheetCanvas.getContext('2d')!;
            sctx.imageSmoothingEnabled = false;
            sctx.clearRect(0, 0, sheetCanvas.width, sheetCanvas.height);
            sctx.drawImage(activeImg, 0, 0);
            sctx.strokeStyle = '#ffd562';
            sctx.lineWidth = Math.max(2, Math.round(cw / 45));
            sctx.strokeRect(col * cw + 1, row * ch + 1, cw - 2, ch - 2);
          }
        }

        for (const { cv, entry } of miniCanvases) {
          const im = getImg(resolveEntryUrl(entry));
          if (!im.complete || im.naturalWidth === 0) continue;
          const cw = Math.floor(im.naturalWidth / 8);
          const ch = Math.floor(im.naturalHeight / 4);
          if (cv.width !== cw || cv.height !== ch) {
            cv.width = cw;
            cv.height = ch;
          }
          const mctx = cv.getContext('2d')!;
          mctx.imageSmoothingEnabled = false;
          mctx.clearRect(0, 0, cw, ch);
          mctx.save();
          if (entry.flipDefault) {
            mctx.translate(cw, 0);
            mctx.scale(-1, 1);
          }
          mctx.drawImage(im, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
          mctx.restore();
        }

        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    // Bind events
    root.querySelectorAll<HTMLElement>('[data-tab]').forEach(b => {
      b.onclick = () => { tab = b.dataset.tab as 'cards' | 'motions' | 'icons'; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-soul-delta]').forEach(b => {
      b.onclick = () => {
        testSoulMana = Math.max(0, Math.min(10, testSoulMana + Number(b.dataset.soulDelta)));
        render();
      };
    });
    root.querySelectorAll<HTMLElement>('[data-test-shop]').forEach(b => {
      b.onclick = () => {
        testShopPick = b.dataset.testShop as typeof testShopPick;
        render();
      };
    });
    root.querySelectorAll<HTMLElement>('[data-go-home]').forEach(b => {
      b.onclick = () => { cancelAnimationFrame(rafId); location.assign('/'); };
    });
    root.querySelectorAll<HTMLElement>('[data-scope]').forEach(b => {
      b.onclick = () => { scope = b.dataset.scope as typeof scope; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-grade]').forEach(b => {
      b.onclick = () => { grade = Number(b.dataset.grade) as typeof grade; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-el]').forEach(b => {
      b.onclick = () => { elFilter = b.dataset.el!; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-kw]').forEach(b => {
      b.onclick = () => { kwFilter = b.dataset.kw!; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-card-inspect]').forEach(b => {
      b.onclick = () => { inspectCardId = b.dataset.cardInspect!; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-close-modal]').forEach(b => {
      b.onclick = e => {
        if (b.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        inspectCardId = null;
        render();
      };
    });
    root.querySelectorAll<HTMLElement>('[data-mgroup]').forEach(b => {
      b.onclick = () => {
        motionGroup = b.dataset.mgroup as typeof motionGroup;
        const first = MOTION_ROSTER.find(m => motionGroup === 'all' || m.group === motionGroup);
        if (first && !MOTION_ROSTER.some(m => m.id === selectedMotionId && (motionGroup === 'all' || m.group === motionGroup))) {
          selectedMotionId = first.id;
        }
        render();
      };
    });
    root.querySelectorAll<HTMLElement>('[data-pick-motion]').forEach(b => {
      b.onclick = () => { selectedMotionId = b.dataset.pickMotion!; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-pose-pick]').forEach(b => {
      b.onclick = () => { pose = b.dataset.posePick as PoseKey; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-zoom]').forEach(b => {
      b.onclick = () => { zoom = Number(b.dataset.zoom); render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-speed]').forEach(b => {
      b.onclick = () => { speed = Number(b.dataset.speed); render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-toggle-sheet]').forEach(b => {
      b.onclick = () => { showSheet = !showSheet; render(); };
    });
    root.querySelectorAll<HTMLElement>('[data-cycle-gear]').forEach(b => {
      b.onclick = () => {
        if (customGearPresetIdx === null) customGearPresetIdx = 0;
        else if (customGearPresetIdx + 1 >= GEAR_PRESETS.length) customGearPresetIdx = null;
        else customGearPresetIdx++;
        applyGearPreset();
        imgCache.clear();
        render();
      };
    });
  };

  render();
}
