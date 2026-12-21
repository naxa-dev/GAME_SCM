import type { CardDef, ElementType, MasterDef, SkillId, Tribe } from '../types';
import { baseId, GRADES, gradeCard, gradeOf } from './grades';

export const TRIBES: Record<Tribe, { name: string; color: string; synergyDesc: string }> = {
  dragon: { name: '용족',   color: '#ff7a45', synergyDesc: '둘 이상이면 용족 모두 공격력 +1. 더 부르면 상대 주인공에게 2 피해' },
  knight: { name: '기사단', color: '#ffd562', synergyDesc: '둘 이상이면 기사단 모두 공격력 +1. 앞줄은 피해를 1 덜 받아요' },
  undead: { name: '언데드', color: '#c47dff', synergyDesc: '둘 이상이면, 내 생물이 쓰러질 때 나는 체력 +1, 상대는 1 피해(토큰 제외·턴당 2회)' },
  beast:  { name: '야수',   color: '#ff9654', synergyDesc: '둘 이상이면 야수 모두 공격력 +1. 새로 나온 야수는 바로 공격해요' },
  spirit: { name: '정령',   color: '#63e6a8', synergyDesc: '둘 이상이면 내 차례마다 정령 모두 체력 1 회복' },
  arcane: { name: '마도',   color: '#66ccff', synergyDesc: '둘 이상이면, 마법을 쓸 때 적 하나에게 2 피해 및 내 주인공 결계 +1' },
};

export const ELEMENTS: Record<ElementType, { name: string; icon: string; color: string; dark: string }> = {
  fire:    { name: '화염', icon: '火', color: '#ff6a3d', dark: '#6d1b14' },
  water:   { name: '냉기', icon: '氷', color: '#4ec0ff', dark: '#123e68' },
  forest:  { name: '대지', icon: '地', color: '#65d46e', dark: '#1a5228' },
  light:   { name: '성광', icon: '光', color: '#ffd562', dark: '#694d10' },
  dark:    { name: '어둠', icon: '闇', color: '#b36bff', dark: '#3e1663' },
  neutral: { name: '무속성', icon: '◈', color: '#c5bfd9', dark: '#3c374c' },
};

export const ELEMENT_ORDER: ElementType[] = ['fire', 'water', 'forest', 'light', 'dark', 'neutral'];

// 화염 > 대지 > 냉기 > 화염 / 성광 ↔ 어둠
export function elementMultiplier(src: ElementType, dst: ElementType): number {
  if (src === 'fire' && dst === 'forest') return 1.5;
  if (src === 'forest' && dst === 'water') return 1.5;
  if (src === 'water' && dst === 'fire') return 1.5;
  if (src === 'light' && dst === 'dark') return 1.5;
  if (src === 'dark' && dst === 'light') return 1.5;
  return 1;
}

export const SKILLS: Record<SkillId, { name: string; badge: string; desc: string }> = {
  chivalry:    { name: '기사도',   badge: '기사', desc: '앞줄에 있으면 받는 피해가 1 줄고, 바로 뒤의 내 편도 지켜 줘요.' },
  pierce:      { name: '관통',     badge: '관통', desc: '앞줄의 적을 쓰러뜨리고 남은 피해가 뒤로 이어져요.' },
  revive:      { name: '부활',     badge: '부활', desc: '처음 쓰러질 때 체력 2로 한 번 되살아나요.' },
  ranged:      { name: '원거리',   badge: '원거', desc: '뒷줄에서도, 앞줄에 막힌 적도 공격해요. 반격받지 않아요.' },
  flying:      { name: '비행',     badge: '비행', desc: '뒷줄에서도, 앞줄에 막힌 적도 공격해요. 반격은 받아요.' },
  swift:       { name: '속공',     badge: '속공', desc: '나온 차례에 바로 공격해요.' },
  taunt:       { name: '도발',     badge: '도발', desc: '적은 이 생물을 먼저 공격해야 해요.' },
  shield:      { name: '보호막',   badge: '막',   desc: '처음 받는 피해를 한 번 막아요.' },
  lifesteal:   { name: '흡혈',     badge: '흡혈', desc: '공격으로 준 피해만큼 내 주인공이 회복해요.' },
  poison:      { name: '맹독',     badge: '독',   desc: '맞은 적은 세 차례 동안 1 피해씩 받아요.' },
  regen:       { name: '재생',     badge: '재생', desc: '내 차례마다 체력을 2 회복해요.' },
  double:      { name: '연타',     badge: '연타', desc: '한 차례에 두 번 공격해요.' },
  thorns:      { name: '반사',     badge: '반사', desc: '공격받으면 2 피해를 되돌려줘요.' },
  rally:       { name: '지휘',     badge: '지휘', desc: '옆과 앞뒤에 있는 내 생물의 공격력이 1 올라요.' },
  burn:        { name: '화상',     badge: '화상', desc: '화상이 3중첩되면 즉시 염폭(같은 가로줄 인접 적 2 피해)이 터져요. 불탄 채 쓰러지면 주군도 1 피해.' },
  frostbite:   { name: '서리한기', badge: '한기', desc: '이 생물과 싸운 적은 한 차례 얼어서 쉬어요.' },
  growth:      { name: '성장',     badge: '성장', desc: '내 차례마다 공격력과 체력이 1씩 올라요 (세 번까지).' },
  artillery:   { name: '포격',     badge: '포격', desc: '뒷줄에서 바로 앞칸 내 편(포다리) 너머 같은 열 적을 반격 없이 +1 공격력으로 포격해요.' },
  flank:       { name: '기습',     badge: '기습', desc: '옆 세로줄을 공격할 때 공격력 +1, 앞줄 보호를 넘어 옆 열 뒷줄 생물을 바로 찔러요.' },
  charge:      { name: '돌격',     badge: '돌격', desc: '이번 차례에 자리를 옮겼다면 공격력 +1과 관통을 얻어요.' },
  root:        { name: '속박',     badge: '속박', desc: '적중당한 적은 다음 자기 차례가 끝날 때까지 스스로 자리를 옮길 수 없어요.' },
  deathrattle: { name: '유언',     badge: '유언', desc: '쓰러질 때뿐 아니라 상급 생물 소환의 제물로 바쳐질 때도 효과가 발동해요.' },
};

export const MASTERS: Record<MasterDef['id'], MasterDef> = {
  kain: {
    id: 'kain',
    name: '적염의 검사 카인',
    title: '불꽃의 결투자',
    el: 'fire',
    hp: 30,
    atk: 2,
    skillName: '선봉 화염참',
    skillCost: 2,
    skillDesc: '적 하나에게 화염 2 피해(카인이 앞줄이면 3). 생물을 쓰러뜨리면 카인이 한 번 더 공격해요.',
    styleBName: '염라 작열인',
    styleBCost: 2,
    styleBDesc: '적 생물 하나에게 화염 1 피해와 화상 2중첩 부여. 이로써 염폭이 터지면 소울 1 환급.',
    royalSwapDesc: '카인이 내 생물과 자리를 바꾸면 그 생물이 이번 차례 돌격(+1·관통)을 얻어요.',
    ultName: '홍염 일섬',
    ultDesc: '고른 적이 선 세로줄의 앞뒤 모두에게 화염 4 피해.',
    motif: 'master_kain',
  },
  sera: {
    id: 'sera',
    name: '성광의 사제 세라',
    title: '신전의 수호자',
    el: 'light',
    hp: 32,
    atk: 2,
    skillName: '성광의 축복',
    skillCost: 2,
    skillDesc: '내 생물 +1/+2와 보호막(인접 시 세라 2 회복). 세라를 고르면 3 회복·결계 2·인접 아군 보호막.',
    styleBName: '성좌의 심판',
    styleBCost: 2,
    styleBDesc: '내 생물 보호막 1개 방출 시 결계 +1·성광 5 피해(없으면 결계 +2·성광 4 피해)를 고른 열 최전방 적에 가함.',
    royalSwapDesc: '세라가 내 생물과 자리를 바꾸면 그 생물의 해로운 상태를 정화하고 체력 1 회복.',
    ultName: '성역의 기도',
    ultDesc: '세라가 6 회복하고, 내 생물 모두가 보호막과 체력 +1을 받아요.',
    motif: 'master_sera',
  },
  nox: {
    id: 'nox',
    name: '심연의 소환사 녹스',
    title: '제물의 지배자',
    el: 'dark',
    hp: 32,
    atk: 2,
    skillName: '영혼 소집',
    skillCost: 1,
    skillDesc: '빈 칸에 1/1 영혼 토큰 소환. 영혼을 제물로 바치면 새로 나온 생물이 영혼마다 +1/+1.',
    styleBName: '피의 갈취',
    styleBCost: 1,
    styleBDesc: '내 체력 2 지불(HP>2 필수): 적 생물 어둠 1 피해·공격력 1 이번 차례 강탈 & 다음 내 첫 마법 비용 -1.',
    royalSwapDesc: '녹스가 내 생물과 자리를 바꾸면 마주 보는 열 최전방 적 생물의 공격력 -1(1차례).',
    ultName: '망령 군단',
    ultDesc: '빈 칸 최대 세 곳에 영혼을 부르고, 부른 수만큼 상대 주인공에게 피해.',
    motif: 'master_nox',
  },
};

export const CARD_LIST: CardDef[] = [
  // =====================================================================
  // 🔥 1. 화염 (fire · 진영 불꽃/염라 — 22장: N8 / R8 / SR4 / UR2)
  // =====================================================================
  {
    id: 'f_imp', name: '불꽃 임프', el: 'fire', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'arcane',
    atk: 2, hp: 3, skills: ['burn'], motif: 'imp',
    onSummon: { kind: 'burnOppFront', value: 1, scales: false },
    desc: '[출격] 맞은편 앞줄 적에게 화상 1. 공격 시 화상 1.',
    flavor: '작은 불씨라도 방심하면 전장을 태운다.',
  },
  {
    id: 'f_whelp', name: '화산 새끼용', el: 'fire', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'dragon',
    atk: 2, hp: 3, skills: ['flying', 'burn'], motif: 'imp', artFallbackId: 'f_imp',
    desc: '다른 내 용족(손패 포함)이 있으면 공격력 +1.',
    flavor: '어설픈 날갯짓 끝에도 용왕의 불씨가 매캐하게 맺혀 있다.',
  },
  {
    id: 'f_wolf', name: '적염 늑대', el: 'fire', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 3, hp: 3, skills: ['swift'], motif: 'wolf',
    onSummon: { kind: 'wingSwiftBurn', value: 1, scales: false },
    desc: '[출격] 좌·우 끝 열에 부르면 이번 차례 +1 공격력·화상 1.',
    flavor: '불길이 번지는 속도로 적진을 파고든다.',
  },
  {
    id: 'f_vanguard', name: '적염 창기병', el: 'fire', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'knight',
    atk: 2, hp: 3, skills: ['charge'], motif: 'lancer', artFallbackId: 'f_knight',
    desc: '앞줄에 서 있으면 공격력 +1. 자리 이동 시 +1·관통.',
    flavor: '한 걸음 내디딜 때마다 달궈진 창끝이 적진을 꿰뚫는다.',
  },
  {
    id: 'f_cinder', name: '잿불 정령', el: 'fire', type: 'creature', cost: 1, rarity: 'R', tier: 1, tribe: 'spirit',
    atk: 1, hp: 2, skills: ['burn', 'deathrattle'], motif: 'wisp', artFallbackId: 'f_imp',
    onDeath: { kind: 'cinderSplashBurn', value: 1 },
    desc: '[유언] 맞은편 칸과 그 좌우 적 생물에게 화상 1.',
    flavor: '꺼진 듯 보여도 밟는 순간 옆 칸까지 불길이 번진다.',
  },
  {
    id: 'f_cannoneer', name: '염라 화포수', el: 'fire', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['artillery', 'burn'], motif: 'archer', artFallbackId: 'f_mage',
    desc: '뒷줄 포다리 포격(+1) 시 대상에게 화상 총 2 부여.',
    flavor: '아군 등 뒤를 포다리 삼아 화선 너머로 불벼락을 쏜다.',
  },
  {
    id: 'f_mage', name: '화염 술사', el: 'fire', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged', 'burn'], motif: 'mage',
    desc: '화상 상태인 적 공격 시 +1 피해 및 화상 1 추가.',
    flavor: '뒷줄에서 조용히 전열을 잿더미로 만든다.',
  },
  {
    id: 'f_knight', name: '홍련의 기사', el: 'fire', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 4, hp: 5, skills: ['pierce', 'chivalry', 'charge'], motif: 'knight',
    onSummon: { kind: 'dmgColFrontBurn', value: 2 },
    desc: '[출격] 맞은편 열 최전방 적에게 2 피해와 화상 1.',
    flavor: '적의 방패째 꿰뚫는 적염 기사단의 선봉.',
  },
  {
    id: 'f_wyvern', name: '적염 와이번', el: 'fire', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'dragon',
    atk: 4, hp: 5, skills: ['flying', 'burn'], motif: 'griffin', artFallbackId: 'f_phoenix',
    onSummon: { kind: 'dmgAdjColsBurn', value: 2 },
    desc: '[출격] 맞은편 칸의 좌·우 옆 열 적 생물에게 2 피해·화상 1.',
    flavor: '정면을 비워 둔 채 대각선 날갯짓으로 전열을 태운다.',
  },
  {
    id: 'f_phoenix', name: '불사조 이그니스', el: 'fire', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'spirit',
    atk: 4, hp: 5, skills: ['flying', 'revive', 'burn'], motif: 'phoenix',
    desc: '처음 쓰러질 때 HP 3 부활 + 맞은편 십자 적 1 피해·화상 1.',
    flavor: '재 속에서 다시 태어날 때마다 불길은 더 거세진다.',
  },
  {
    id: 'f_cerberus', name: '업화의 마수 케르베로스', el: 'fire', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'beast',
    atk: 4, hp: 5, skills: ['swift', 'burn'], motif: 'beast', artFallbackId: 'f_wolf',
    desc: '아군 사망 시 영구 +1 공격력(최대2). 앞줄로 이동 시 연타.',
    flavor: '사슬이 풀려 앞열로 뛰어들면 세 개의 아가리가 동시에 울부짖는다.',
  },
  {
    id: 'f_dragon', name: '염제 바하무트', el: 'fire', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'dragon',
    atk: 8, hp: 7, skills: ['flying', 'pierce', 'burn'], motif: 'dragon',
    onSummon: { kind: 'bahamutIgniteAll', value: 3 },
    desc: '[출격] 적 주인공 3 피해·적 전원 화상 1 후 3중첩 즉시 염폭!',
    flavor: '하늘을 가리는 날개 아래 모든 대지가 용암으로 끓는다.',
  },
  {
    id: 'f_surt', name: '잿빛 전쟁군주 수르트', el: 'fire', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'knight',
    atk: 6, hp: 7, skills: ['swift', 'pierce', 'chivalry'], motif: 'demon', artFallbackId: 'f_dragon',
    onSummon: { kind: 'surtVanguardCommand', value: 2, scales: false },
    desc: '[출격] 앞줄 이동 충전·전열 아군 +2. [이동] 맞은편 열 2 피해(주인공 1, 턴1).',
    flavor: '레바테인이 전열을 가르면 아군의 칼날마저 잿빛 화염을 머금는다.',
  },
  {
    id: 'f_fireball', name: '파이어 볼', el: 'fire', type: 'spell', cost: 2, rarity: 'N',
    motif: 'fireball', spellFx: { kind: 'dmgBurn', tgt: 'enemyAny', value: 3 },
    desc: '적 하나에게 화염 3 피해. 생물이면 화상 1.',
    flavor: '가장 단순하지만 가장 확실한 파괴의 불꽃.',
  },
  {
    id: 'f_charge_cmd', name: '홍련의 돌격령', el: 'fire', type: 'spell', cost: 2, rarity: 'N',
    motif: 'blessing', artFallbackId: 'f_fireball',
    spellFx: { kind: 'chargeAdvance', tgt: 'allyCreature', atk: 2, hp: 2, skill: 'pierce' },
    desc: '내 생물 +2/+2·관통. 뒷줄이면 빈 앞줄 전진·돌격 발동.',
    flavor: '깃발이 앞으로 꽂히면 후방의 병사조차 망설임 없이 창을 겨눈다.',
  },
  {
    id: 'f_meteor', name: '화염 폭풍', el: 'fire', type: 'spell', cost: 4, rarity: 'R',
    motif: 'meteor', spellFx: { kind: 'rowDmgBurnChoice', tgt: 'enemyRow', value: 3 },
    desc: '선택한 적 가로줄 생물 모두 3 피해·화상 1(주인공 1).',
    flavor: '불타는 유성이 전열과 후열을 가리지 않고 덮친다.',
  },
  {
    id: 'f_detonate', name: '염라의 기폭인', el: 'fire', type: 'spell', cost: 2, rarity: 'SR',
    motif: 'nova', artFallbackId: 'f_meteor',
    spellFx: { kind: 'detonateBurnDraw', tgt: 'enemyCreature', value: 2 },
    desc: '적 생물 2 피해·화상 2. 염폭 발동 시 1드로우 및 대상 소멸.',
    flavor: '세 겹으로 새긴 불꽃 낙인은 결국 장렬한 염폭으로 완성된다.',
  },
  {
    id: 'f_trap_mine', name: '작열의 지뢰', el: 'fire', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_flame', trapFx: { trigger: 'onEnemyAttack', kind: 'mineBurn', value: 4 },
    desc: '공격한 적 생물에게 화염 4 피해와 화상 1.',
    flavor: '섣부른 돌격은 발밑의 화약고만 깨울 뿐이다.',
  },
  {
    id: 'f_trap_caltrop', name: '홍염 마름쇠 진', el: 'fire', type: 'trap', cost: 1, rarity: 'N',
    motif: 'trap_flame', artFallbackId: 'f_trap_mine',
    trapFx: { trigger: 'onEnemySummon', kind: 'caltropFrontBurn', value: 2 },
    desc: '소환된 적 2 피해·화상 1(앞줄 소환이면 화상 2).',
    flavor: '앞줄을 밟는 자에겐 백열의 가시가 두 배의 고통을 선사한다.',
  },
  {
    id: 'f_trap_ember', name: '복수의 불꽃', el: 'fire', type: 'trap', cost: 2, rarity: 'SR',
    motif: 'trap_ember', trapFx: { trigger: 'onAllyDeath', kind: 'emberFrontScorch', value: 2 },
    desc: '적 전체와 적 주인공 2 피해. 앞줄 아군 사망 시 적 전원 화상 1.',
    flavor: '쓰러진 전사의 마지막 불꽃이 적진을 집어삼킨다.',
  },
  {
    id: 'f_land', name: '작열의 화산', el: 'fire', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_volcano',
    landFx: { element: 'fire', allyAtkBonus: 1, allyHpBonus: 1, endTurnFrontBurn: 1, igniteMasterDmg: 1 },
    desc: '화염 +1/+1. 턴 끝 적 앞줄 1체 화상 1. 염폭 시 적 주인공 1 피해(턴2).',
    flavor: '대지 자체가 타오르며 매 순간 화염의 힘을 부추긴다.',
  },
  {
    id: 'f_land_arena', name: '적염의 연병장', el: 'fire', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_volcano', artFallbackId: 'f_land',
    landFx: { element: 'fire', allyAtkBonus: 1, allyHpBonus: 1, moveOrFrontTempAtk: 1 },
    desc: '화염 +1/+1. 자리 이동 또는 앞줄 소환 시 그 아군 이번 턴 +1 공격력(턴2).',
    flavor: '발을 구를수록 달아오르는 투기장 위에선 휴식조차 허락되지 않는다.',
  },

  // =====================================================================
  // ❄️ 2. 냉기 (water · 진영 심해/빙해 — 22장: N8 / R8 / SR4 / UR2)
  // =====================================================================
  {
    id: 'w_slime', name: '물방울 슬라임', el: 'water', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 3, skills: ['frostbite'], motif: 'slime',
    onSummon: { kind: 'pushOppFrontBack', value: 1, scales: false },
    desc: '[출격] 맞은편 앞줄 적 생물의 뒷칸이 비었으면 뒤로 밀어냄.',
    flavor: '말랑해 보이지만 닿는 순간 칼끝이 얼어붙는다.',
  },
  {
    id: 'w_crab', name: '빙갑 방패게', el: 'water', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 1, hp: 4, skills: ['taunt', 'chivalry'], motif: 'crab',
    desc: '같은 가로줄 옆 칸으로 이동 시 HP 2 회복·이번 턴 피해 -1(판당1).',
    flavor: '두꺼운 얼음 등껍질로 아군 앞을 묵묵히 가로막는다.',
  },
  {
    id: 'w_pikeman', name: '심해 산호 창병', el: 'water', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'knight',
    atk: 2, hp: 3, skills: ['chivalry'], motif: 'lancer', artFallbackId: 'w_knight',
    onSummon: { kind: 'pikePushSide', value: 2 },
    desc: '[출격] 앞줄 소환 시 맞은편 앞줄 적 2 피해 및 옆 빈 칸 밀치기.',
    flavor: '삼지창이 횡으로 훑고 지나가면 굳건하던 진형도 옆으로 밀려난다.',
  },
  {
    id: 'w_acolyte', name: '서리 봉인술사', el: 'water', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'arcane',
    atk: 1, hp: 3, skills: [], motif: 'mage', artFallbackId: 'w_siren',
    onSummon: { kind: 'trapFreezeOpp', value: 1, scales: false },
    desc: '[출격] 내 함정이 깔려 있으면 맞은편 적 생물 빙결. 빙결 적 타격 +2.',
    flavor: '얼어붙은 표적일수록 육각 빙룬이 파고들 틈은 더욱 선명해진다.',
  },
  {
    id: 'w_siren', name: '서리 세이렌', el: 'water', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged'], motif: 'siren',
    onSummon: { kind: 'sirenLureFreeze', value: 1, scales: false },
    desc: '[출격] 인접 열 최강 적 생물을 이 세로줄 빈 칸으로 유인 후 빙결.',
    flavor: '차가운 노랫소리에 이끌린 자는 다시 돌아가지 못한다.',
  },
  {
    id: 'w_undine', name: '소용돌이 운디네', el: 'water', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'spirit',
    atk: 3, hp: 4, skills: [], motif: 'wisp', artFallbackId: 'w_slime',
    desc: '내 차례 적 생물 강제 이동 시(턴2) 그 적 1 피해·다음 턴 ATK -1.',
    flavor: '예상치 못한 물살에 떠밀린 적은 뼛속까지 식어가는 한기를 느낀다.',
  },
  {
    id: 'w_wyrm', name: '해류 비룡', el: 'water', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'dragon',
    atk: 3, hp: 3, skills: ['flying'], motif: 'griffin', artFallbackId: 'w_siren',
    desc: '적 뒷줄 생물 공격 시 1턴 빙결 및 내 빈 뒷칸으로 자동 선회 후퇴.',
    flavor: '후방을 찌르고 파도 속으로 물러나는 냉혹한 심해의 암살자.',
  },
  {
    id: 'w_glacier', name: '빙하 골렘', el: 'water', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'spirit',
    atk: 3, hp: 6, skills: ['taunt', 'shield', 'frostbite'], motif: 'glacier',
    desc: '이미 얼어붙은 적 공격 시 쇄빙으로 2배 피해(빙결 해제).',
    flavor: '만년설이 뭉쳐 태어난 움직이는 성벽.',
  },
  {
    id: 'w_cannon', name: '빙해 수룡포', el: 'water', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'dragon',
    atk: 3, hp: 5, skills: ['artillery'], motif: 'glacier', artFallbackId: 'w_glacier',
    desc: '뒷줄 포다리 포격(+1, 총 4 피해) 적중 시 적 생물 1턴 빙결.',
    flavor: '단단한 아군 등 뒤에서 포문이 열리면 전장은 순식간에 얼어붙는다.',
  },
  {
    id: 'w_knight', name: '해일 창기사', el: 'water', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'knight',
    atk: 5, hp: 5, skills: ['chivalry', 'regen'], motif: 'lancer',
    onSummon: { kind: 'swapColDmgDraw', value: 2 },
    desc: '[출격] 맞은편 열 적 생물 앞뒤 교환·2 피해(주인공 제외) 후 1드로우.',
    flavor: '파도를 가르는 창격 한 번에 적의 전열과 후열이 뒤집힌다.',
  },
  {
    id: 'w_kraken', name: '해구 마수 크라켄', el: 'water', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'beast',
    atk: 4, hp: 6, skills: ['pierce'], motif: 'beast', artFallbackId: 'w_crab',
    onSummon: { kind: 'krakenPullFront', value: 2 },
    desc: '[출격] 맞은편(없으면 최강) 적 뒷줄 생물을 앞칸 견인·2 피해·속박.',
    flavor: '후방에 숨어도 소용없다. 심연의 촉수는 기어이 너를 전열로 끌어낸다.',
  },
  {
    id: 'w_leviathan', name: '심연룡 레비아탄', el: 'water', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'dragon',
    atk: 6, hp: 9, skills: ['taunt', 'regen', 'shield'], motif: 'leviathan',
    onSummon: { kind: 'leviathanInvertDmg', value: 2 },
    desc: '[출격] 적 전후열 전체 역전(판당1 주인공 포함)·이동 생물 2 피해. 타격 적 앞뒤 교환.',
    flavor: '심해가 갈라지며 거대한 해일이 전장 전체를 집어삼킨다.',
  },
  {
    id: 'w_skadi', name: '빙해의 여제 스카디', el: 'water', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'arcane',
    atk: 7, hp: 8, skills: ['ranged', 'frostbite'], motif: 'leviathan', artFallbackId: 'w_leviathan',
    onSummon: { kind: 'skadiFreezeCol', value: 1, scales: false },
    desc: '[출격] 이 세로줄 적 생물 모두 빙결. 빙결 적 타격 시 쇄빙 +3딜·십자 2 파편.',
    flavor: '여제의 빙창이 얼음을 깨뜨릴 때, 사방으로 튀는 파편조차 자비가 없다.',
  },
  {
    id: 'w_icebolt', name: '아이스 랜스', el: 'water', type: 'spell', cost: 2, rarity: 'N',
    motif: 'icebolt', spellFx: { kind: 'iceboltShatter', tgt: 'enemyCreature', value: 2 },
    desc: '적 생물 2 피해·빙결. 이미 빙결이면 쇄빙 +2 피해·뒷칸 2 피해(해제).',
    flavor: '심장을 꿰뚫는 날카로운 고드름 창.',
  },
  {
    id: 'w_riptide', name: '역류의 파도', el: 'water', type: 'spell', cost: 1, rarity: 'N',
    motif: 'icebolt', artFallbackId: 'w_icebolt',
    spellFx: { kind: 'riptidePushHeal', tgt: 'enemyCreature', value: 2 },
    desc: '적 생물 2 피해·인접 빈 칸 밀치기 + 자리 이동 재충전(이동 시 후열 +2HP).',
    flavor: '밀려난 적의 빈틈을 타고 우리 편 진형이 한 걸음 더 유기적으로 움직인다.',
  },
  {
    id: 'w_blizzard', name: '빙해의 폭풍설', el: 'water', type: 'spell', cost: 3, rarity: 'R',
    motif: 'blizzard', spellFx: { kind: 'blizzardPushFreeze', tgt: 'none', value: 2 },
    desc: '적 앞줄 생물 모두 2 피해·빈 뒷칸 후퇴(뒷칸 막혀 못 밀리면 1턴 빙결).',
    flavor: '퇴로가 막힌 전열 위로 극야의 눈보라가 쏟아진다.',
  },
  {
    id: 'w_shatter', name: '절대영도 쇄빙', el: 'water', type: 'spell', cost: 4, rarity: 'SR',
    motif: 'nova', artFallbackId: 'w_blizzard',
    spellFx: { kind: 'absoluteShatter', tgt: 'enemyCreature', value: 3 },
    desc: '적 생물 3 피해·빙결. 이미 빙결이면 2배 피해(일반 즉사)·십자 인접 적 2 피해.',
    flavor: '얼어붙은 심장은 충격 한 번에 유리처럼 산산이 부서진다.',
  },
  {
    id: 'w_trap_ice', name: '빙결의 덫', el: 'water', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_ice', trapFx: { trigger: 'onEnemyAttack', kind: 'freezeNegatePull' },
    desc: '적 공격 무효화 + 공격 생물 1턴 빙결(뒷줄 공격수면 빈 앞칸 견인).',
    flavor: '한 발 내딛는 순간 차가운 얼음 감옥이 솟아오른다.',
  },
  {
    id: 'w_trap_undertow', name: '심해의 소용돌이', el: 'water', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_ice', artFallbackId: 'w_trap_ice',
    trapFx: { trigger: 'onEnemySummon', kind: 'undertowFlipRow', value: 2 },
    desc: '소환된 적 생물 2 피해 + 반대 줄(앞↔뒤) 빈 칸으로 강제 표류.',
    flavor: '앞열에 서려던 자는 해류에 휩쓸려 낯선 뒷줄로 표류하고 만다.',
  },
  {
    id: 'w_trap_counter', name: '마법 무효화', el: 'water', type: 'trap', cost: 3, rarity: 'SR',
    motif: 'trap_counter', trapFx: { trigger: 'onEnemySpell', kind: 'counterSpellFreeze', value: 2 },
    desc: '적 마법 무효화 + 적 주인공 2 피해 + 최강 적 생물 1턴 빙결.',
    flavor: '영창이 끝나기도 전에 주문의 마력이 역류하여 얼어붙는다.',
  },
  {
    id: 'w_land', name: '영원의 빙원', el: 'water', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_glacier',
    landFx: { element: 'water', allyHpBonus: 2, enemyAtkPenalty: 1, frontOnlyPenalty: true, startTurnElemHeal: 1, frozenVuln: 1 },
    desc: '냉기 HP +2·턴 시작 1 회복. 적 앞줄 생물 ATK -1(최소1), 빙결 적 피격 +1.',
    flavor: '끝없는 설원 위에서는 적의 칼날마저 무뎌진다.',
  },
  {
    id: 'w_land_trench', name: '심해의 해구', el: 'water', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_glacier', artFallbackId: 'w_land',
    landFx: { element: 'water', allyAtkBonus: 1, allyHpBonus: 2, moveSwapEnemyCol: true, forcedMoveDmg: 1 },
    desc: '냉기 +1/+2. 첫 자리 이동 도착 열 적 생물 앞뒤 교환. 강제 이동 1 피해(턴2).',
    flavor: '아군이 진형을 바꾸는 몸짓조차 해구 너머 적진엔 거대한 해일이 된다.',
  },

  // =====================================================================
  // 🌿 3. 대지 (forest · 진영 고대숲 — 22장: N8 / R8 / SR4 / UR2)
  // =====================================================================
  {
    id: 'g_sprout', name: '새싹 정령', el: 'forest', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 3, skills: ['regen', 'growth'], motif: 'sprout',
    desc: '제물로 바치면 이 생물이 쌓은 성장 중첩(+1~+3)을 그대로 물려줌.',
    flavor: '작은 싹이지만 시간을 주면 숲의 거인이 된다.',
  },
  {
    id: 'g_shroom', name: '독포자 버섯', el: 'forest', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 2, hp: 4, skills: ['poison', 'deathrattle'], motif: 'mushroom',
    onSummon: { kind: 'poisonOppFront', value: 1, scales: false },
    onDeath: { kind: 'shroomColPoison', value: 3 },
    desc: '[출격] 정면 적 맹독. [유언] 맞은편 세로줄 앞·뒤 적 생물 모두 맹독.',
    flavor: '건드리는 순간 보랏빛 포자가 전열과 후열을 함께 뒤덮는다.',
  },
  {
    id: 'g_wolf', name: '가시수풀 늑대', el: 'forest', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 2, hp: 3, skills: [], motif: 'wolf', artFallbackId: 'g_beast',
    desc: '중독·속박된 적 공격 시 +1 피해. 공격 처치 시 +1/+1 성장(최대2).',
    flavor: '독에 절어 비틀거리는 사냥감의 냄새를 숲늑대는 놓치지 않는다.',
  },
  {
    id: 'g_drake', name: '바위비늘 드레이크', el: 'forest', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'dragon',
    atk: 3, hp: 4, skills: ['pierce'], motif: 'golem', artFallbackId: 'g_golem',
    onSummon: { kind: 'drakePreyRush', value: 1, scales: false },
    desc: '[출격] 맞은편 앞칸 적이 속박·중독 상태면 즉시 속공 및 이번 턴 +1 공격력.',
    flavor: '뿌리에 발이 묶인 먹잇감을 향해 바위비늘 지룡이 거침없이 돌진한다.',
  },
  {
    id: 'g_archer', name: '엘프 숲사수', el: 'forest', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged', 'poison'], motif: 'archer',
    desc: '이미 중독되었거나 속박된 적 공격 시 피해 +2.',
    flavor: '나뭇잎 그림자 사이로 비전 독화살 한 발이 날아든다.',
  },
  {
    id: 'g_mantis', name: '비취낫 사마귀', el: 'forest', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'beast',
    atk: 3, hp: 3, skills: ['poison', 'flank'], motif: 'assassin', artFallbackId: 'g_archer',
    desc: '앞줄에서 옆 열 뒷줄 생물 기습(+1). 중독 적 공격 시 선제(처치 시 무반격).',
    flavor: '대각선 잎새 너머에서 번뜩이는 비취 낫은 반격할 틈조차 주지 않는다.',
  },
  {
    id: 'g_warden', name: '세계수 파수기사', el: 'forest', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'knight',
    atk: 2, hp: 4, skills: ['chivalry', 'growth'], motif: 'paladin', artFallbackId: 'g_golem',
    desc: '내 차례 시작 시 좌·우 옆 칸 내 생물의 체력 1 회복.',
    flavor: '고목 방패를 맞댄 양옆 전우에겐 숲의 수액이 조용히 스며든다.',
  },
  {
    id: 'g_golem', name: '바위 수호자', el: 'forest', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'spirit',
    atk: 4, hp: 6, skills: ['taunt', 'thorns'], motif: 'golem',
    onSummon: { kind: 'golemHealRoot', value: 2 },
    desc: '[출격] 내 주인공 2 회복 + 맞은편 최전방 적 생물 1턴 속박.',
    flavor: '거대한 바위 주먹과 뿌리가 숲의 경계를 침범한 자를 붙잡는다.',
  },
  {
    id: 'g_panther', name: '독안개 흑표범', el: 'forest', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'beast',
    atk: 4, hp: 5, skills: ['swift', 'poison'], motif: 'wolf', artFallbackId: 'g_beast',
    desc: '소환 첫 차례 적 앞줄 보호 무시 뒷줄 생물 타격 가능. 중독 적 처치 시 +1/+1·2회복.',
    flavor: '형광 포자가 피어오른 밤, 앞줄 수비벽은 검은 송곳니를 막지 못한다.',
  },
  {
    id: 'g_beast', name: '야수의 군주', el: 'forest', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'beast',
    atk: 5, hp: 5, skills: ['rally', 'pierce'], motif: 'beast',
    onSummon: { kind: 'beastBuffPrey', value: 1, value2: 1, scales: false },
    desc: '[출격] 다른 내 생물 모두 +1/+1. 내 야수가 중독·속박 적 공격 시 +1.',
    flavor: '포효 한 번에 잠들었던 숲의 포식자들이 일제히 깨어난다.',
  },
  {
    id: 'g_lindwurm', name: '고대 지룡 린드부름', el: 'forest', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'dragon',
    atk: 5, hp: 6, skills: ['pierce', 'growth'], motif: 'golem', artFallbackId: 'g_golem',
    onSummon: { kind: 'lindwurmRootGrow', value: 1, scales: false },
    desc: '[출격] 맞은편과 좌우 적 앞줄 생물 속박 + 다른 내 성장 생물 즉시 +1/+1.',
    flavor: '지룡이 땅을 울리면 적의 발목엔 덩굴이 감기고 숲의 새싹은 한 뼘 자란다.',
  },
  {
    id: 'g_treant', name: '고대 세계수', el: 'forest', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'spirit',
    atk: 6, hp: 9, skills: ['taunt', 'regen', 'thorns', 'growth'], motif: 'treant',
    onSummon: { kind: 'treantHealRootAll', value: 3 },
    desc: '[출격] 아군 전원 3 회복·적 앞줄 전원 속박. [매턴] 정면 속박·인접 아군 +1HP.',
    flavor: '천 년을 버틴 세계수의 뿌리가 전장 전체를 감싸 안는다.',
  },
  {
    id: 'g_fenrir', name: '태고의 포식수 펜리르', el: 'forest', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'beast',
    atk: 6, hp: 7, skills: ['swift', 'pierce', 'poison'], motif: 'treant', artFallbackId: 'g_treant',
    onSummon: { kind: 'fenrirPoisonRoot', value: 1, scales: false },
    desc: '[출격] 적 앞줄 전원 독·최약 적 속박. 상태 적 +1딜·처치 시 생물 대상 1회 재공격.',
    flavor: '사슬을 끊은 포식수에게 중독된 적은 다음 사냥으로 이어지는 먹이일 뿐이다.',
  },
  {
    id: 'g_bloom', name: '대지의 축복', el: 'forest', type: 'spell', cost: 2, rarity: 'N',
    motif: 'bloom', spellFx: { kind: 'bloomGrowHeal', tgt: 'allyCreature', atk: 2, hp: 2 },
    desc: '내 생물 +2/+2. 성장 보유 시 즉시 성장 +1 촉진 및 좌우 아군 1 회복.',
    flavor: '대지의 생명력이 상처를 메우고 근육을 키운다.',
  },
  {
    id: 'g_briar_seed', name: '가시포자 파종', el: 'forest', type: 'spell', cost: 1, rarity: 'N',
    motif: 'vines', artFallbackId: 'g_quake',
    spellFx: { kind: 'briarSeedMine', tgt: 'enemySlot', value: 2 },
    desc: '적 칸 선택: 생물 2 피해·맹독 / 빈 칸 2턴 지뢰(진입·소환 시 3 피해·맹독·속박).',
    flavor: '비어 있던 땅마저 적이 발을 들이는 순간 독가시 덩굴의 아가리가 된다.',
  },
  {
    id: 'g_quake', name: '대지 균열', el: 'forest', type: 'spell', cost: 2, rarity: 'R',
    motif: 'vines', spellFx: { kind: 'quakeColRoot', tgt: 'enemyCol', value: 2 },
    desc: '선택한 적 세로줄 앞·뒤 모두 2 피해·속박(이미 속박된 적 생물 +2 피해).',
    flavor: '갈라진 대지의 틈새가 전열과 후열을 한꺼번에 집어삼킨다.',
  },
  {
    id: 'g_nature_wrath', name: '만개하는 포자 폭풍', el: 'forest', type: 'spell', cost: 3, rarity: 'SR',
    motif: 'bloom', artFallbackId: 'g_bloom',
    spellFx: { kind: 'natureWrath', tgt: 'none', value: 2 },
    desc: '모든 적 생물 2 피해(속박 +1, 중독 +1). 처치 발생 시 내 야수·정령 +1/+1.',
    flavor: '숲의 심판을 버텨낸 덩굴과 독의 희생자는 다음 세대의 자양분이 된다.',
  },
  {
    id: 'g_trap_thorn', name: '가시 덩굴 덫', el: 'forest', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_thorn', trapFx: { trigger: 'onEnemySummon', kind: 'thornPoisonRoot', value: 2 },
    desc: '소환된 적 생물에게 2 피해 + 맹독 + 1턴 속박.',
    flavor: '전장에 발을 들이자마자 독가시 덩굴이 발목을 휘감는다.',
  },
  {
    id: 'g_trap_bark', name: '수호의 껍질', el: 'forest', type: 'trap', cost: 1, rarity: 'R',
    motif: 'trap_bark', trapFx: { trigger: 'onEnemyAttack', kind: 'barkHardenRoot', value: 3 },
    desc: '피격 아군 영구 체력 +3·반사 부여(주인공 3 회복·2 반격) & 공격자 1턴 속박.',
    flavor: '단단한 나무껍질이 치명상을 튕겨내고 공격자의 발을 묶는다.',
  },
  {
    id: 'g_trap_spore', name: '기생 포자 만개', el: 'forest', type: 'trap', cost: 2, rarity: 'SR',
    motif: 'trap_thorn', artFallbackId: 'g_trap_thorn',
    trapFx: { trigger: 'onAllyDeath', kind: 'sporeBloomSpawn' },
    desc: '맞은편 열·인접 적 독·속박 + 쓰러진 칸에 2/2 속공·독 가시덩굴수(성장 계승) 소환.',
    flavor: '쓰러진 전우의 갑옷 틈에서 독을 품은 가시 야수가 새로 피어난다.',
  },
  {
    id: 'g_land_mire', name: '약육강식의 포자림', el: 'forest', type: 'land', cost: 2, rarity: 'N',
    motif: 'land_worldtree', artFallbackId: 'g_land',
    landFx: { element: 'forest', alsoTribe: 'beast', allyAtkBonus: 1, allyHpBonus: 1, poisonHitBonus: 1, poisonDeathDrain: 1 },
    desc: '대지·야수 +1/+1. 중독 적 공격 +1딜, 중독 적 사망 시 적 주인공 1 피해·나 1 회복.',
    flavor: '독이 퍼져 쓰러지는 생명 하나마다 포자림의 주인은 더욱 기름지게 숨 쉰다.',
  },
  {
    id: 'g_land', name: '고대의 세계수림', el: 'forest', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_worldtree',
    landFx: { element: 'forest', allyAtkBonus: 1, allyHpBonus: 2, firstSummonGrow: 1, slot1StartHeal: 1 },
    desc: '대지 +1/+2. 매 턴 첫 소환 대지 생물 +1/+1(성장 촉진), 앞줄 중앙(1번 칸) 1 회복.',
    flavor: '신성한 숲의 숨결이 아군의 생명력을 끝없이 불어넣는다.',
  },

  // =====================================================================
  // ✦ 4. 성광 (light · 진영 천상 — 22장: N8 / R8 / SR4 / UR2)
  // =====================================================================
  {
    id: 'l_wisp', name: '빛의 위습', el: 'light', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 2, skills: ['shield'], motif: 'wisp',
    desc: '보호막 파쇄 시 공격자에 2 피해. 성광 제물 시 보호막 계승.',
    flavor: '작고 여린 빛이지만 깨뜨린 자에겐 천벌이 내린다.',
  },
  {
    id: 'l_squire', name: '백은 방패 시종', el: 'light', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'knight',
    atk: 1, hp: 3, skills: ['chivalry'], motif: 'paladin', artFallbackId: 'l_paladin',
    desc: '앞줄 중앙(1번 칸)에 서 있는 동안 공격력 +1.',
    flavor: '정중앙 선봉에 선 소년의 작은 방패가 성당의 초석이 된다.',
  },
  {
    id: 'l_cleric', name: '신전의 수녀', el: 'light', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 3, skills: ['rally'], motif: 'cleric',
    onSummon: { kind: 'clericCleanseFrontShield', value: 2 },
    desc: '[출격] 내 주인공 2 회복. 앞칸 아군 해로운 상태 정화 및 보호막.',
    flavor: '조용한 기도가 전열의 상처와 저주를 함께 씻어 낸다.',
  },
  {
    id: 'l_cherub', name: '성광의 집행동자', el: 'light', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 2, hp: 3, skills: ['shield'], motif: 'wisp', artFallbackId: 'l_wisp',
    onSummon: { kind: 'cherubDischargeRay', value: 3 },
    desc: '[출격] 다른 아군 보호막 1개 방출→맞은편 열 최전방 적 3 피해.',
    flavor: '수호의 장막은 곧 심판의 탄환. 아군의 빛을 쏘아 죄를 묻는다.',
  },
  {
    id: 'l_guard', name: '성좌궁 근위창병', el: 'light', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'knight',
    atk: 2, hp: 3, skills: ['shield'], motif: 'lancer', artFallbackId: 'l_paladin',
    desc: '내 주인공 십자 인접 칸에 서면 공격력 +1·주인공 전투 피해 -1.',
    flavor: '주군 곁 반 걸음을 지키는 백은의 할버드는 왕명보다 무겁다.',
  },
  {
    id: 'l_griffin', name: '성광 그리핀', el: 'light', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'beast',
    atk: 3, hp: 3, skills: ['flying', 'flank'], motif: 'griffin',
    onSummon: { kind: 'grantAllyShield', value: 1, scales: false },
    desc: '[출격] 보호막 없는 내 생물 1체에 보호막. 옆 열 뒷줄 생물 기습(+1).',
    flavor: '황금 날개가 스치는 곳마다 수호의 빛이 내려앉는다.',
  },
  {
    id: 'l_cannon', name: '백은 성좌포수', el: 'light', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'knight',
    atk: 3, hp: 4, skills: ['artillery'], motif: 'archer', artFallbackId: 'l_paladin',
    desc: '뒷줄에서 앞칸 포다리 너머로 반격 없이 포격(+1, 총 4 피해).',
    flavor: '전열의 기사가 길을 열면 뒷줄 성좌포의 빛줄기가 내리꽂힌다.',
  },
  {
    id: 'l_paladin', name: '성기사 아서', el: 'light', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 3, hp: 6, skills: ['chivalry', 'shield'], motif: 'paladin',
    onSummon: { kind: 'paladinCastleShield', value: 1, scales: false },
    desc: '[출격] 같은 세로줄 반대 행 내 편과 자동 교대 + 대상 보호막(결계 2).',
    flavor: '위험에 처한 동료를 등 뒤로 물리고 스스로 방패벽이 된다.',
  },
  {
    id: 'l_pegasus', name: '천마 성창기병', el: 'light', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'beast',
    atk: 3, hp: 4, skills: ['flying', 'pierce', 'flank'], motif: 'griffin', artFallbackId: 'l_griffin',
    onSummon: { kind: 'pegasusWingSwift', value: 1, scales: false },
    desc: '[출격] 앞줄 양 끝(0·2번 칸)에 부르면 즉시 속공. 옆 열 기습(+1).',
    flavor: '양 날개 끝에서 솟구친 순백의 기사는 대각선 후방까지 꿰뚫는다.',
  },
  {
    id: 'l_valkyrie', name: '전장의 발키리', el: 'light', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'knight',
    atk: 4, hp: 5, skills: ['double', 'chivalry'], motif: 'valkyrie',
    onSummon: { kind: 'valkyrieShieldSurge', value: 1, scales: false },
    desc: '[출격] 다른 아군 1체 보호막 + 내 보호막당 이번 턴 +1 공격력(최대2).',
    flavor: '빛의 방패들이 공명할 때 발키리의 쌍창이 두 번 번뜩인다.',
  },
  {
    id: 'l_archon', name: '심판의 성좌 집정관', el: 'light', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'spirit',
    atk: 3, hp: 6, skills: ['shield', 'artillery'], motif: 'mage', artFallbackId: 'l_cleric',
    desc: '내 보호막 파쇄·방출 시(턴3) 적 생물 2 피해(생물 없으면 주인공 1).',
    flavor: '빛의 장막에 흠집을 낸 대가는 언제나 성좌의 칼날로 돌아간다.',
  },
  {
    id: 'l_seraph', name: '대천사 미카엘', el: 'light', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'spirit',
    atk: 7, hp: 8, skills: ['flying', 'shield'], motif: 'seraph',
    onSummon: { kind: 'seraphAegisJudgment', value: 2, scales: false },
    desc: '[출격] 아군 전원 보호막(기보유 아군당 2 피해, 최대3). 막 파쇄 시 2 반격·이번 턴 +1.',
    flavor: '여섯 날개가 펼쳐지는 순간 수호는 곧 천벌의 심판이 된다.',
  },
  {
    id: 'l_sol', name: '태양성검 대단장 솔', el: 'light', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'knight',
    atk: 7, hp: 7, skills: ['chivalry', 'pierce'], motif: 'seraph', artFallbackId: 'l_seraph',
    onSummon: { kind: 'solCrossPhalanx', value: 1, scales: false },
    desc: '[출격] 십자 아군 보호막·지휘 +1. 십자 인접 생물 2체↑ 시 기사·포수 +1·본인 속공.',
    flavor: '기사들이 사방으로 결집한 순간, 대단장의 태양성검이 승기를 굳힌다.',
  },
  {
    id: 'l_formation', name: '백은의 십자진', el: 'light', type: 'spell', cost: 1, rarity: 'N',
    motif: 'blessing', artFallbackId: 'l_bless',
    spellFx: { kind: 'formationCleanse', tgt: 'allyCreature', atk: 1, hp: 1 },
    desc: '자리 이동 재충전 + 내 생물 상태 정화·보호막(인접 아군 있으면 +1/+1).',
    flavor: '진형을 가다듬고 빛의 방패를 맞댈 때 기사단의 진가가 드러난다.',
  },
  {
    id: 'l_ray', name: '심판의 섬광', el: 'light', type: 'spell', cost: 2, rarity: 'N',
    motif: 'holyray', spellFx: { kind: 'holyRayPurge', tgt: 'enemyAny', value: 3 },
    desc: '적 하나 성광 3 피해(어둠 속성에 5 피해). 처치 시 소멸·상대 무덤 생물 1장 정화.',
    flavor: '어둠을 꿰뚫고 망자의 잔재까지 정화하는 순백의 빛줄기.',
  },
  {
    id: 'l_bless', name: '기사단의 서약', el: 'light', type: 'spell', cost: 3, rarity: 'R',
    motif: 'blessing', spellFx: { kind: 'knightOathCol', tgt: 'allyCreature', atk: 2, hp: 3, skill: 'chivalry' },
    desc: '내 생물 +2/+3·기사도 부여. 같은 세로줄 다른 내 생물에게도 +1 공격력·보호막.',
    flavor: '전열과 후열이 한 줄로 맹세할 때 방진은 결코 무너지지 않는다.',
  },
  {
    id: 'l_judgement', name: '천벌의 성광포', el: 'light', type: 'spell', cost: 4, rarity: 'SR',
    motif: 'holyray', artFallbackId: 'l_ray',
    spellFx: { kind: 'judgementShieldLaser', tgt: 'enemyCol', value: 3 },
    desc: '선택한 적 세로줄 앞·뒤 3 피해 + 내 보호막 최대 2개 방출(개당 +2, 주인공 최대5).',
    flavor: '모든 성광 방패를 한 점으로 모으면 하늘을 가르는 심판의 기둥이 선다.',
  },
  {
    id: 'l_trap_sanctuary', name: '성역의 결계진', el: 'light', type: 'trap', cost: 1, rarity: 'N',
    motif: 'trap_mirror', artFallbackId: 'l_trap_mirror',
    trapFx: { trigger: 'onEnemySummon', kind: 'sanctuaryColShield', value: 2 },
    desc: '맞은편 열 내 생물 보호막(주인공 결계 2) + 앞줄 소환 적이면 성광 2 피해.',
    flavor: '침입자의 기척이 느껴진 열에 어김없이 은빛 결계의 종소리가 울린다.',
  },
  {
    id: 'l_trap_revive', name: '기적의 은총', el: 'light', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_revive', trapFx: { trigger: 'onAllyDeath', kind: 'miracleGrace', value: 3 },
    desc: '치명타 입은 내 생물이 쓰러지지 않고 HP 1 생존·보호막 + 공격자에 성광 3 피해.',
    flavor: '쓰러지기 직전 내려앉은 은총이 위기를 심판의 역습으로 바꾼다.',
  },
  {
    id: 'l_trap_mirror', name: '성광의 거울', el: 'light', type: 'trap', cost: 2, rarity: 'SR',
    motif: 'trap_mirror', trapFx: { trigger: 'onEnemyAttack', kind: 'mirrorShieldReflect' },
    desc: '적 공격 무효화 + 공격자 공격력 그대로 성광 반사 + 지켜 낸 생물 보호막.',
    flavor: '거만한 일격일수록 거울에 비친 심판은 더욱 가혹하다.',
  },
  {
    id: 'l_land_citadel', name: '백은 성벽 연병장', el: 'light', type: 'land', cost: 2, rarity: 'N',
    motif: 'land_sanctuary', artFallbackId: 'l_land',
    landFx: { element: 'light', allyHpBonus: 2, phalanxColEndDmg: 1 },
    desc: '성광 HP +2. 내 턴 끝 앞·뒷줄 직렬 방진 열마다 최전방 적 1 피해(최대2).',
    flavor: '앞뒤로 맞물린 방진 세로줄마다 백은 성벽의 발리스타가 불을 뿜는다.',
  },
  {
    id: 'l_land', name: '성스러운 신전', el: 'light', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_sanctuary',
    landFx: { element: 'light', allyAtkBonus: 1, allyHpBonus: 2, startTurnMasterHeal: 1, firstShieldPopDmg: 2 },
    desc: '성광 +1/+2. 내 턴 주인공 1 회복 & 매 차례 첫 아군 보호막 파쇄 시 공격자 2 피해.',
    flavor: '성소의 빛 아래에서는 부서진 방패 조각조차 심판의 칼날이 된다.',
  },

  // =====================================================================
  // ☾ 5-A. 어둠 · 언데드 (dark · 진영 언데드 — 11장: N4 / R4 / SR2 / UR1)
  // =====================================================================
  {
    id: 'd_bone_pawn', name: '묘지 해골졸병', el: 'dark', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 1, hp: 2, skills: ['deathrattle'], motif: 'token', artFallbackId: 'd_skeleton',
    onDeath: { kind: 'spawnBoneSoul', value: 1 },
    desc: '[유언] 내 빈 앞줄(없으면 뒷줄)에 1/1 백골혼(소멸) 생성.',
    flavor: '부서진 뼈마저 다음 강림을 기다리는 영혼의 그릇이 된다.',
  },
  {
    id: 'd_skeleton', name: '불사의 해골병', el: 'dark', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 2, hp: 2, skills: ['revive'], motif: 'skeleton',
    desc: '처음 사망 시 HP 2 부활. 제물로 바칠 때 내 무덤 3장↑ 시 1드로우.',
    flavor: '부서져도 다시 맞춰 일어서는 끝없는 백골 보병.',
  },
  {
    id: 'd_grave_hound', name: '송장 사냥개', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'undead',
    atk: 2, hp: 3, skills: ['swift'], motif: 'wolf', artFallbackId: 'd_skeleton',
    desc: '내 무덤 언데드 2장당 +1 공격력(최대2). 정면 앞칸 비었으면 뒷줄 +1딜.',
    flavor: '무덤이 깊어질수록 푸른 혼불을 문 사냥개의 울음은 거칠어진다.',
  },
  {
    id: 'd_lantern_wraith', name: '묘지기 초롱망령', el: 'dark', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'undead',
    atk: 2, hp: 4, skills: ['ranged'], motif: 'wisp', artFallbackId: 'd_reaper',
    desc: '뒷줄에서 바로 앞칸 아군 사망·제물 시(턴1) 적 주인공 1 피해·나 1 회복.',
    flavor: '앞줄의 불빛이 꺼질 때마다 망령의 초롱이 적의 생명을 데려간다.',
  },
  {
    id: 'd_bone_knight', name: '백골 처형기사', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'undead',
    atk: 4, hp: 4, skills: ['pierce'], motif: 'knight', artFallbackId: 'd_skeleton',
    onSummon: { kind: 'boneKnightSacMode', value: 1, scales: false },
    desc: '앞줄 제물 시 도발·보호막 획득. 뒷줄 제물 시 빈 앞줄 도약·속공·이번 턴 +1.',
    flavor: '앞선 병사를 바치면 방패가 되고, 뒤엣것을 바치면 단숨에 도약한다.',
  },
  {
    id: 'd_reaper', name: '영혼 수확자', el: 'dark', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'undead',
    atk: 4, hp: 4, skills: ['pierce', 'revive'], motif: 'reaper',
    onSummon: { kind: 'reaperColHarvest', value: 2 },
    desc: '[출격] 맞은편 세로줄 앞·뒤 적 모두 2 피해. 무덤 언데드 2장↑ 시 2/2 소멸해골 소생.',
    flavor: '거대한 낫이 한 번 스치면 한 줄의 영혼이 통째로 베인다.',
  },
  {
    id: 'd_stag', name: '촛불 사슴왕', el: 'dark', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'undead',
    atk: 5, hp: 8, skills: ['ranged', 'rally'], motif: 'stag', artFallbackId: 'd_reaper',
    onSummon: { kind: 'stagReviveHalf', value: 1, scales: false },
    desc: '[출격/매턴] 무덤 최강 Lv.1~2 반쪽 소멸소생(도발, 필드 최대1). 뒷줄 출격 보호막.',
    flavor: '백골 뿔 위 타오르는 촛불마다 쓰러진 망자들의 영혼이 다시 눈을 뜬다.',
  },
  {
    id: 'd_soul_offering', name: '망자의 진혼곡', el: 'dark', type: 'spell', cost: 2, rarity: 'N',
    motif: 'scroll', artFallbackId: 'd_land',
    spellFx: { kind: 'sacDrawRequiem', tgt: 'allyCreature', value: 2 },
    desc: '내 생물 1체 파괴(유언 발동) 후 2드로우. 앞줄이었으면 맞은편 적 생물 2 피해.',
    flavor: '기꺼이 바쳐진 시신 한 구는 두 장의 기억과 한 줄기 혼불이 된다.',
  },
  {
    id: 'd_destroy', name: '사신의 선고', el: 'dark', type: 'spell', cost: 5, rarity: 'SR',
    motif: 'soulharvest',
    spellFx: { kind: 'destroyUndeadDisc', tgt: 'enemyCreature', minCostFloor: 2 },
    desc: '적 생물 1체 즉사. 무덤 언데드 4장↑ 시 비용 -1(최소2)·앞줄 처형 시 1/1 백골혼.',
    flavor: '그 어떤 갑옷도 사신의 손가락 끝을 피할 수는 없다.',
  },
  {
    id: 'd_trap_grave', name: '묘혈의 손아귀', el: 'dark', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_revive', artFallbackId: 'd_land',
    trapFx: { trigger: 'onAllyDeath', kind: 'graveHandRoot', value: 2 },
    desc: '쓰러진 내 칸에 2/2 소멸해골 즉시 소생 + 공격한 적 2 피해 및 1턴 속박.',
    flavor: '쓰러진 자리의 흙이 패이며 백골의 손이 침략자의 발목을 쥔다.',
  },
  {
    id: 'd_land', name: '망자의 묘지', el: 'dark', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_graveyard',
    landFx: { element: 'dark', allyAtkBonus: 1, onDeathManaAndBurn: true, minCostFloor: 2 },
    desc: '어둠 ATK +1. 아군 사망·제물 시 소울 +1(턴1) 및 비토큰 사망·제물 시 적 주인공 1 피해(턴1).',
    flavor: '죽음이 끝이 아닌 땅에서 희생은 곧 새로운 마력이 된다.',
  },

  // =====================================================================
  // 🩸 5-B. 어둠 · 타락 (dark · 진영 타락 — 11장: N4 / R4 / SR2 / UR1)
  // =====================================================================
  {
    id: 'd_bat', name: '흡혈 박쥐', el: 'dark', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 2, hp: 2, skills: ['flying', 'lifesteal'], motif: 'bat',
    onSummon: { kind: 'batBloodSwift', value: 1, scales: false },
    desc: '[출격] 이번 차례 내 주인공 체력을 지불했다면 이번 턴 +1 공격력·속공.',
    flavor: '어둠을 틈타 피 냄새가 진동하는 전장으로 날아든다.',
  },
  {
    id: 'd_pact_imp', name: '혈계약 그림자마', el: 'dark', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'arcane',
    atk: 2, hp: 3, skills: [], motif: 'imp', artFallbackId: 'd_bat',
    onSummon: { kind: 'pactImpStealSwap', value: 1, scales: false },
    desc: '[출격] HP 1 지불: 맞은편 적 ATK 1 이번 턴 강탈·반대 행 아군과 자동 교대.',
    flavor: '손바닥을 벤 핏방울 하나로 적의 날카로운 이빨을 잠시 내 것으로 삼는다.',
  },
  {
    id: 'd_assassin', name: '그림자 암살자', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 3, hp: 2, skills: ['swift', 'poison', 'flank'], motif: 'assassin',
    desc: '앞줄에서 옆 열 뒷줄 생물 기습(+1). 뒷줄 생물 공격 시 반격 무시.',
    flavor: '전열의 방패 뒤가 안전하다고 믿는 순간 그림자가 목을 벤다.',
  },
  {
    id: 'd_vampire', name: '진홍의 뱀파이어', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'arcane',
    atk: 4, hp: 4, skills: ['flying', 'lifesteal'], motif: 'vampire',
    onSummon: { kind: 'vampireColSteal', value: 1, scales: false },
    desc: '[출격] 맞은편 열 적 생물 모두 ATK 1 영구 강탈(최대2). 뒷줄 제물 시 HP 2 지불 속공.',
    flavor: '적의 기력을 송두리째 빨아들여 영원한 젊음을 누린다.',
  },
  {
    id: 'd_soul_usurer', name: '심연의 영혼징수관', el: 'dark', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'arcane',
    atk: 4, hp: 5, skills: ['lifesteal', 'shield'], motif: 'vampire', artFallbackId: 'd_vampire',
    onSummon: { kind: 'usurerStealMana', value: 1, scales: false },
    desc: '[출격] HP 2 지불: 적 다음 턴 소울 -1 강탈(전역 턴1). 적 마법마다 HP 1 흡수.',
    flavor: '영혼 저울이 기울면 상대의 다음 차례마저 내 손아귀로 굴러든다.',
  },
  {
    id: 'd_demon', name: '마왕 루시퍼', el: 'dark', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'arcane',
    atk: 6, hp: 7, skills: ['pierce', 'double', 'lifesteal'], motif: 'demon',
    onSummon: { kind: 'demonBloodLord', value: 1, scales: false },
    desc: '[출격] HP 3 지불: 적 다음 턴 소울 -1 강탈(전역 턴1) + 적 생물 ATK 1씩 강탈(최대2).',
    flavor: '피의 서약 앞에 무릎 꿇은 자들의 마력과 무력을 한 손에 거머쥔다.',
  },
  {
    id: 'd_drain', name: '영혼 흡수', el: 'dark', type: 'spell', cost: 2, rarity: 'N',
    motif: 'shadowbolt', spellFx: { kind: 'bloodDrain', tgt: 'enemyAny', value: 2 },
    desc: '적 하나 2 피해·흡혈 회복. 이번 턴 자해했거나 내 HP 절반 이하 시 +1 피해·회복.',
    flavor: '적의 생명력을 뽑아내어 상처 입은 계약자의 피를 채운다.',
  },
  {
    id: 'd_abyss_contract', name: '피의 찬탈', el: 'dark', type: 'spell', cost: 3, rarity: 'SR',
    motif: 'shadowbolt', artFallbackId: 'd_drain',
    spellFx: { kind: 'abyssContract', tgt: 'enemyCreature' },
    desc: 'HP 2 지불: 적 생물 ATK 절반(올림) 강탈→최약 아군 이전 + 그 열 적 앞뒤 교환.',
    flavor: '붉은 인장이 찍히는 순간, 힘의 절반도 전열의 순서도 뒤집힌다.',
  },
  {
    id: 'd_trap_curse', name: '저주의 족쇄', el: 'dark', type: 'trap', cost: 1, rarity: 'N',
    motif: 'trap_curse', trapFx: { trigger: 'onEnemySummon', kind: 'shackleAbsorbRoot', value: 2 },
    desc: '소환된 적 ATK -2 약화·1턴 속박 + 다음 내 차례 내 주인공 ATK +1 흡수.',
    flavor: '발목을 휘감는 검은 사슬이 침입자의 힘을 주인에게 바친다.',
  },
  {
    id: 'd_trap_abyss', name: '심연의 저주', el: 'dark', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_abyss', trapFx: { trigger: 'onEnemyAttack', kind: 'abyssStealLife', value: 2 },
    desc: '공격한 적 생물 ATK -2 영구 강탈 + 적 주인공에게서 체력 2 흡수.',
    flavor: '공격하려는 의지조차 심연의 아가리 속 먹잇감이 된다.',
  },
  {
    id: 'd_land_pact', name: '핏빛 계약단', el: 'dark', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_graveyard', artFallbackId: 'd_land',
    landFx: { element: 'dark', allyAtkBonus: 1, allyHpBonus: 1, selfHarmDrain: 1, slot1Lifesteal: true },
    desc: '어둠 +1/+1. 내 차례 자해 시(턴1) 적 주인공 HP 1 흡수. 앞줄 중앙(1번 칸) 흡혈.',
    flavor: '스스로 피를 흘릴 용기가 있는 자에게만 심연의 성배는 흡혈을 허락한다.',
  },

  // =====================================================================
  // ◈ 6. 무속성 (neutral · 진영 떠돌이 — 10장: N4 / R3 / SR3 / UR0)
  // =====================================================================
  {
    id: 'n_merc', name: '떠돌이 용병', el: 'neutral', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'knight',
    atk: 2, hp: 2, skills: ['charge'], motif: 'mercenary',
    onSummon: { kind: 'tacticalRefresh', value: 1, scales: false },
    desc: '[출격] 자리 이동 1회 재충전 및 내 주인공 1 회복.',
    flavor: '동전 몇 닢이면 가장 위험한 칸에도 기꺼이 발을 디딘다.',
  },
  {
    id: 'n_scout', name: '잿빛 사냥매', el: 'neutral', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 3, hp: 3, skills: ['root'], motif: 'griffin', artFallbackId: 'l_griffin',
    onSummon: { kind: 'scoutDisarmDraw', value: 1, scales: false },
    desc: '[출격] 상대 함정 1개 제거(없으면 상대 랜드 철거). 제거 시 1드로우.',
    flavor: '매의 눈 앞에서는 덤불 밑 매복도 거짓된 성소도 오래 숨지 못한다.',
  },
  {
    id: 'n_shifter', name: '성벽 가고일룡', el: 'neutral', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'dragon',
    atk: 3, hp: 4, skills: ['charge'], motif: 'golem', artFallbackId: 'g_golem',
    onSummon: { kind: 'castleColShield', value: 1, scales: false },
    desc: '[출격] 같은 열 반대 행 내 편과 자동 교대·보호막(없으면 이동 충전).',
    flavor: '주군과 전우의 등 뒤로 미끄러지듯 교대해 거대한 석룡 방패를 세운다.',
  },
  {
    id: 'n_captain', name: '백전노장 대장', el: 'neutral', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 4, hp: 5, skills: ['rally', 'chivalry'], motif: 'captain',
    onSummon: { kind: 'buffAllies', value: 1, value2: 0, scales: false },
    desc: '[출격] 다른 내 생물 모두 공격력 +1.',
    flavor: '수많은 전장을 넘긴 노장의 고함 한마디가 전열을 강철로 묶는다.',
  },
  {
    id: 'n_raider', name: '흑랑 유격기병', el: 'neutral', type: 'creature', cost: 2, rarity: 'SR', tier: 2, tribe: 'beast',
    atk: 4, hp: 5, skills: ['swift', 'flank'], motif: 'lancer', artFallbackId: 'n_merc',
    onSummon: { kind: 'tacticalRefresh', value: 0, scales: false },
    desc: '[출격] 자리 이동 1회 재충전. 옆 세로줄 뒷줄 생물 기습(+1).',
    flavor: '돈값만 치르면 검은 늑대를 몰아 어느 세로줄 뒷덜미든 찌른다.',
  },
  {
    id: 'n_cannon', name: '마공학 공성포병', el: 'neutral', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'arcane',
    atk: 4, hp: 5, skills: ['artillery'], motif: 'archer', artFallbackId: 'n_captain',
    onSummon: { kind: 'cannonColBurn', value: 1, scales: false },
    desc: '[출격] 이 열 적 생물 화상 1. 포격(+1) 적중 시 상태이상 1개 폭발 +2딜.',
    flavor: '포신의 화약과 마력이 맞물리면 아군 등 너머 적진마저 일거에 폭발한다.',
  },
  {
    id: 'n_scroll', name: '고대의 두루마리', el: 'neutral', type: 'spell', cost: 2, rarity: 'N',
    motif: 'scroll', spellFx: { kind: 'draw', tgt: 'none', value: 2 },
    desc: '카드 2장 뽑기 + 이번 차례 카드 바꾸기 1회 재충전.',
    flavor: '지식은 전장에서 가장 날카로운 무기다.',
  },
  {
    id: 'n_elixir', name: '영혼의 영약', el: 'neutral', type: 'spell', cost: 3, rarity: 'R',
    motif: 'elixir', spellFx: { kind: 'reviveFromGrave', tgt: 'none', value: 1 },
    desc: '내 무덤 최강 생물 1체 소생(출격 미발동)·이동 충전 + 적 무덤 최강 1장 소멸.',
    flavor: '아군의 혼은 깨우고 적의 잔류 사념은 영원히 흩어버린다.',
  },
  {
    id: 'n_nova', name: '종말의 파동', el: 'neutral', type: 'spell', cost: 5, rarity: 'SR',
    motif: 'nova', spellFx: { kind: 'allEnemyDmg', tgt: 'none', value: 3 },
    desc: '모든 적 생물 3 피해 + 살아남은 적 앞줄 생물 모두 1턴 속박.',
    flavor: '전장을 휩쓰는 순수한 마력의 폭풍이 도주할 길마저 잠근다.',
  },
  {
    id: 'n_trap_ambush', name: '강철 마름쇠 진', el: 'neutral', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_thorn', artFallbackId: 'g_trap_thorn',
    trapFx: { trigger: 'onEnemyAttack', kind: 'ambushPinSwap', value: 3 },
    desc: '공격한 적 3 피해·1턴 속박 + 그 세로줄 적 생물 앞뒤 자리 강제 교환.',
    flavor: '날카로운 철조가 발을 묶는 동안 대열을 잃은 적진은 앞뒤가 뒤엉킨다.',
  },

  // =====================================================================
  // 토큰 (수집 불가 · tokenOnly: true)
  // =====================================================================
  {
    id: 'tok_soul', name: '영혼 토큰', el: 'dark', type: 'creature', cost: 0, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 1, hp: 1, skills: [], motif: 'token', tokenOnly: true,
    desc: '제물로 바치면 새로 나온 생물이 공격력과 체력 +1.',
    flavor: '잠시 형상을 빌린 떠도는 영혼.',
  },
  {
    id: 'tok_bone_soul', name: '백골혼', el: 'dark', type: 'creature', cost: 0, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 1, hp: 1, skills: [], motif: 'token', artFallbackId: 'tok_soul', tokenOnly: true,
    desc: '[소멸] 부서진 뼈에서 잠시 피어난 언데드 영혼.',
    flavor: '한 줌 뼛가루조차 제물로 쓰이기 전까진 사라지지 않는다.',
  },
  {
    id: 'tok_vine_beast', name: '가시덩굴수', el: 'forest', type: 'creature', cost: 0, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 2, hp: 2, skills: ['swift', 'poison'], motif: 'sprout', artFallbackId: 'g_sprout', tokenOnly: true,
    desc: '[소멸] 포자에서 피어난 가시 야수.',
    flavor: '쓰러진 자리에서 돋아난 덩굴이 즉시 먹잇감을 문다.',
  },
];

export const CARD_MAP: Record<string, CardDef> = Object.fromEntries(CARD_LIST.map(c => [c.id, c]));

export const COLLECTIBLE_CARDS: CardDef[] = CARD_LIST.filter(c => !c.tokenOnly);

const GRADED = new Map<string, CardDef>();

/** Looks up a card; "id~3" returns its grade 3 version. */
export function getCard(id: string): CardDef {
  const c = CARD_MAP[baseId(id)];
  const grade = gradeOf(id);
  if (!c || !GRADES.includes(grade)) throw new Error(`Unknown card id: ${id}`);
  if (grade === 1) return c;
  let graded = GRADED.get(id);
  if (!graded) GRADED.set(id, (graded = gradeCard(c, grade)));
  return graded;
}
