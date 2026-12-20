import type { CardDef, ElementType, MasterDef, SkillId, Tribe } from '../types';
import { baseId, GRADES, gradeCard, gradeOf } from './grades';

export const TRIBES: Record<Tribe, { name: string; color: string; synergyDesc: string }> = {
  dragon: { name: '용족',   color: '#ff7a45', synergyDesc: '둘 이상이면 용족 모두 공격력 +1. 더 부르면 상대 주인공에게 2 피해' },
  knight: { name: '기사단', color: '#ffd562', synergyDesc: '둘 이상이면 기사단 모두 공격력 +1. 앞줄은 피해를 1 덜 받아요' },
  undead: { name: '언데드', color: '#c47dff', synergyDesc: '둘 이상이면, 내 생물이 쓰러질 때 나는 체력 +1, 상대는 1 피해' },
  beast:  { name: '야수',   color: '#ff9654', synergyDesc: '둘 이상이면 야수 모두 공격력 +1. 새로 나온 야수는 바로 공격해요' },
  spirit: { name: '정령',   color: '#63e6a8', synergyDesc: '둘 이상이면 내 차례마다 정령 모두 체력 1 회복' },
  arcane: { name: '마도',   color: '#66ccff', synergyDesc: '둘 이상이면, 마법을 쓸 때 적 하나에게 2 피해' },
};

export const ELEMENTS: Record<ElementType, { name: string; icon: string; color: string; dark: string }> = {
  fire:    { name: '화염', icon: '火', color: '#ff6a3d', dark: '#6d1b14' },
  water:   { name: '냉기', icon: '氷', color: '#4ec0ff', dark: '#123e68' },
  forest:  { name: '대지', icon: '地', color: '#65d46e', dark: '#1a5228' },
  light:   { name: '성광', icon: '光',  color: '#ffd562', dark: '#694d10' },
  dark:    { name: '어둠', icon: '闇',  color: '#b36bff', dark: '#3e1663' },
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
  chivalry:  { name: '기사도', badge: '기사', desc: '앞줄에 있으면 받는 피해가 1 줄고, 바로 뒤의 내 편도 지켜 줘요.' },
  pierce:    { name: '관통',   badge: '관통', desc: '앞줄의 적을 쓰러뜨리고 남은 피해가 뒤로 이어져요.' },
  revive:    { name: '부활',   badge: '부활', desc: '처음 쓰러질 때 체력 2로 한 번 되살아나요.' },
  ranged:    { name: '원거리', badge: '원거', desc: '뒷줄에서도, 앞줄에 막힌 적도 공격해요. 반격받지 않아요.' },
  flying:    { name: '비행',   badge: '비행', desc: '뒷줄에서도, 앞줄에 막힌 적도 공격해요. 반격은 받아요.' },
  swift:     { name: '속공',   badge: '속공', desc: '나온 차례에 바로 공격해요.' },
  taunt:     { name: '도발',   badge: '도발', desc: '적은 이 생물을 먼저 공격해야 해요.' },
  shield:    { name: '보호막', badge: '막',   desc: '처음 받는 피해를 한 번 막아요.' },
  lifesteal: { name: '흡혈',   badge: '흡혈', desc: '공격으로 준 피해만큼 내 주인공이 회복해요.' },
  poison:    { name: '맹독',   badge: '독',   desc: '맞은 적은 세 차례 동안 1 피해씩 받아요.' },
  regen:     { name: '재생',   badge: '재생', desc: '내 차례마다 체력을 2 회복해요.' },
  double:    { name: '연타',   badge: '연타', desc: '한 차례에 두 번 공격해요.' },
  thorns:    { name: '반사',     badge: '반사', desc: '공격받으면 2 피해를 되돌려줘요.' },
  rally:     { name: '지휘',     badge: '지휘', desc: '옆과 앞뒤에 있는 내 생물의 공격력이 1 올라요.' },
  burn:      { name: '화상',     badge: '화상', desc: '맞은 적은 두 차례 동안 1 피해씩 받아요. 불탄 채 쓰러지면 상대 주인공도 1 피해.' },
  frostbite: { name: '서리한기', badge: '한기', desc: '이 생물을 때린 적은 한 차례 얼어서 쉬어요.' },
  growth:    { name: '성장',     badge: '성장', desc: '내 차례마다 공격력과 체력이 1씩 올라요 (세 번까지).' },
};

export const MASTERS: Record<MasterDef['id'], MasterDef> = {
  kain: {
    id: 'kain',
    name: '적염의 검사 카인',
    title: '불꽃의 결투자',
    el: 'fire',
    hp: 30,
    atk: 2,
    skillName: '화염참',
    skillCost: 2,
    skillDesc: '적 하나에게 화염 2 피해. 카인이 앞줄에 서 있으면 3 피해. 생물을 쓰러뜨리면 카인이 한 번 더 공격할 수 있어요. 카인 차례에 적 생물이 쓰러질 때마다 불씨가 하나 쌓여요(최대 3). 불씨는 화염참 피해에 더해지고, 아무도 못 쓰러뜨린 차례가 끝나면 하나 꺼져요.',
    skillShort: '적 하나에게 화염 피해. 적을 쓰러뜨릴수록 불씨가 쌓여 더 세져요.',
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
    atk: 1,
    skillName: '성광의 축복',
    skillCost: 2,
    skillDesc: '내 생물에게 공격 +1, 체력 +2와 보호막. 세라 바로 옆이나 앞뒤의 생물이면 세라도 2 회복. 세라를 고르면 3 회복하고 곁의 생물 모두에게 보호막. 내 쪽 보호막이 깨질 때마다 빛이 하나 모여요(최대 3). 성광의 축복을 쓰면 빛이 터져서, 빛 하나마다 체력이나 회복이 1 더 늘고 상대 주인공에게 1 피해.',
    skillShort: '내 생물을 강하게 하고 보호막을 줘요. 보호막이 깨질수록 빛이 모여 더 세져요.',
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
    skillDesc: '빈 칸에 영혼을 불러요. 영혼을 제물로 바치면 새로 나온 생물이 영혼 하나마다 공격력과 체력 +1. 내 생물이 쓰러지거나 되살아날 때마다 혼불이 하나 남아요(최대 3). 혼불 하나마다 불러낸 영혼의 공격력과 체력이 1 더 높아요.',
    skillShort: '빈 칸에 영혼을 불러요. 내 생물이 쓰러질수록 혼불이 쌓여 더 센 영혼이 나와요.',
    ultName: '망령 군단',
    ultDesc: '빈 칸 최대 세 곳에 영혼을 부르고, 부른 수만큼 상대 주인공에게 피해.',
    motif: 'master_nox',
  },
};

export const CARD_LIST: CardDef[] = [
  // ===================== 🔥 화염 (11장) =====================
  {
    id: 'f_imp', name: '불꽃 임프', el: 'fire', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'arcane',
    atk: 2, hp: 2, skills: ['burn'], motif: 'imp',
    desc: '때린 적을 불태워요.',
    flavor: '작은 불씨라도 방심하면 전장을 태운다.',
  },
  {
    id: 'f_wolf', name: '적염 늑대', el: 'fire', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 3, hp: 2, skills: ['swift'], motif: 'wolf',
    desc: '나온 차례에 바로 공격해요.',
    flavor: '불길이 번지는 속도로 적진을 파고든다.',
  },
  {
    id: 'f_mage', name: '화염 술사', el: 'fire', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged', 'burn'], motif: 'mage',
    desc: '뒷줄에서 안전하게 쏘고, 맞은 적을 불태워요.',
    flavor: '앞열 뒤에 숨어 적의 진형을 무너뜨린다.',
  },
  {
    id: 'f_knight', name: '홍련의 기사', el: 'fire', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 5, hp: 5, skills: ['pierce', 'chivalry'], motif: 'knight',
    onSummon: { kind: 'dmgEnemyRandom', value: 2 },
    desc: '나올 때 적 하나에게 2 피해. 앞줄을 뚫고 뒤까지 때려요.',
    flavor: '동료의 의지를 이어받아 불타는 창을 내리꽂는다.',
  },
  {
    id: 'f_phoenix', name: '불사조 이그니스', el: 'fire', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'dragon',
    atk: 4, hp: 4, skills: ['flying', 'revive', 'burn'], motif: 'phoenix',
    desc: '날아서 공격해요. 쓰러져도 한 번 되살아나요.',
    flavor: '잿더미는 끝이 아니라 두 번째 날갯짓이다.',
  },
  {
    id: 'f_dragon', name: '염제 바하무트', el: 'fire', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'dragon',
    atk: 8, hp: 7, skills: ['flying', 'pierce', 'swift', 'burn'], motif: 'dragon',
    onSummon: { kind: 'dmgEnemyMaster', value: 3, burnEnemyFront: true },
    desc: '나올 때 상대 주인공에게 3 피해를 주고 앞줄의 적을 불태워요. 바로 공격해요.',
    flavor: '하늘이 붉게 갈라지며 고대의 용왕이 강림한다.',
  },
  {
    id: 'f_fireball', name: '파이어 볼', el: 'fire', type: 'spell', cost: 2, rarity: 'N',
    motif: 'fireball', spellFx: { kind: 'dmg', tgt: 'enemyAny', value: 3 },
    desc: '적 생물이나 상대 주인공에게 화염 3 피해.',
    flavor: '가장 고전적이고 확실한 화염 마법.',
  },
  {
    id: 'f_meteor', name: '화염 폭풍', el: 'fire', type: 'spell', cost: 4, rarity: 'R',
    motif: 'meteor', spellFx: { kind: 'rowDmg', tgt: 'none', value: 3 },
    desc: '앞줄의 모든 적에게 화염 3 피해.',
    flavor: '적의 방벽을 한순간에 불바다로 만든다.',
  },
  {
    id: 'f_trap_mine', name: '작열의 지뢰', el: 'fire', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_flame', trapFx: { trigger: 'onEnemyAttack', kind: 'damageAttacker', value: 4 },
    desc: '적이 공격하면 터져요. 공격한 적에게 4 피해.',
    flavor: '발을 디딘 순간, 숨겨둔 화약진이 폭발한다.',
  },
  {
    id: 'f_trap_ember', name: '복수의 불꽃', el: 'fire', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_ember', trapFx: { trigger: 'onAllyDeath', kind: 'vengeanceNova', value: 2 },
    desc: '내 생물이 쓰러지면 터져요. 모든 적과 상대 주인공에게 2 피해.',
    flavor: '쓰러진 아군의 마지막 불꽃이 적진을 덮친다.',
  },
  {
    id: 'f_land', name: '작열의 화산', el: 'fire', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_volcano',
    landFx: { element: 'fire', allyAtkBonus: 2, allyHpBonus: 1, endTurnEnemyFrontDmg: 1 },
    desc: '내 화염 생물의 공격력 +2, 체력 +1. 차례가 끝날 때 적 앞줄에서 화염이 아닌 생물은 1 피해.',
    flavor: '용암이 끓어오르는 화산 지대. 불꽃이 춤춘다.',
  },

  // ===================== ❄️ 냉기/물 (11장) =====================
  {
    id: 'w_slime', name: '물방울 슬라임', el: 'water', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 3, skills: ['frostbite'], motif: 'slime',
    desc: '이 생물을 때린 적은 한 차례 얼어요.',
    flavor: '말랑해 보이지만 닿는 순간 칼날이 얼어붙는다.',
  },
  {
    id: 'w_crab', name: '빙갑 방패게', el: 'water', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 1, hp: 4, skills: ['taunt', 'chivalry'], motif: 'crab',
    desc: '적이 이 생물을 먼저 때려야 해요. 앞줄에서 뒤를 지켜요.',
    flavor: '얼음 등딱지는 어떤 창검도 튕겨낸다.',
  },
  {
    id: 'w_siren', name: '서리 세이렌', el: 'water', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged'], motif: 'siren',
    onSummon: { kind: 'freezeRandom', value: 1 },
    desc: '나올 때 적 하나를 얼려요. 뒷줄에서도 공격해요.',
    flavor: '얼어붙은 노랫소리가 적의 발을 묶는다.',
  },
  {
    id: 'w_glacier', name: '빙하 골렘', el: 'water', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'spirit',
    atk: 4, hp: 7, skills: ['taunt', 'shield', 'frostbite'], motif: 'glacier',
    desc: '적이 이 생물을 먼저 때려야 해요. 때린 적은 얼어요.',
    flavor: '만년설이 뭉쳐 걸어 다니는 성벽이 되었다.',
  },
  {
    id: 'w_knight', name: '해일 창기사', el: 'water', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'knight',
    atk: 5, hp: 5, skills: ['chivalry', 'regen'], motif: 'lancer',
    onSummon: { kind: 'swapEnemyCol', value: 1 },
    desc: '나올 때 마주 보는 적의 앞뒤 자리를 바꾸고 카드를 한 장 뽑아요.',
    flavor: '거센 파도가 적의 방패선과 후방을 단숨에 뒤바꾼다.',
  },
  {
    id: 'w_leviathan', name: '심연룡 레비아탄', el: 'water', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'dragon',
    atk: 6, hp: 9, skills: ['taunt', 'regen', 'shield'], motif: 'leviathan',
    onSummon: { kind: 'swapEnemyRows', value: 2 },
    desc: '나올 때 적의 앞줄과 뒷줄을 모두 바꾸고 적 둘을 얼려요.',
    flavor: '심해의 신이 해일을 일으키면 숨어 있던 주군마저 전열로 끌려 나온다.',
  },
  {
    id: 'w_icebolt', name: '아이스 랜스', el: 'water', type: 'spell', cost: 2, rarity: 'N',
    motif: 'icebolt', spellFx: { kind: 'freezeDmg', tgt: 'enemyCreature', value: 2 },
    desc: '적 생물 하나에게 냉기 2 피해를 주고 한 차례 얼려요.',
    flavor: '날카로운 얼음 창이 심장을 얼린다.',
  },
  {
    id: 'w_blizzard', name: '치유의 해일', el: 'water', type: 'spell', cost: 3, rarity: 'R',
    motif: 'blizzard', spellFx: { kind: 'healAll', tgt: 'none', value: 3 },
    desc: '내 주인공과 내 생물 모두 체력 3 회복.',
    flavor: '푸른 물결이 전장의 상처를 씻어낸다.',
  },
  {
    id: 'w_trap_ice', name: '빙결의 덫', el: 'water', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_ice', trapFx: { trigger: 'onEnemyAttack', kind: 'freezeNegate' },
    desc: '적이 공격하면 막아 내고 그 적을 얼려요.',
    flavor: '공격이 닿기 직전, 시간과 함께 얼어붙는다.',
  },
  {
    id: 'w_trap_counter', name: '마법 무효화', el: 'water', type: 'trap', cost: 2, rarity: 'SR',
    motif: 'trap_counter', trapFx: { trigger: 'onEnemySpell', kind: 'counterSpell', value: 2 },
    desc: '적이 마법을 쓰면 없던 일로 하고 상대 주인공에게 2 피해.',
    flavor: '소마4 최고의 심리전 — 주문을 완벽히 되받아친다.',
  },
  {
    id: 'w_land', name: '영원의 빙원', el: 'water', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_glacier',
    landFx: { element: 'water', allyHpBonus: 2, enemyAtkPenalty: 1, startTurnElemHeal: 1 },
    desc: '내 냉기 생물의 체력 +2, 차례마다 조금씩 회복해요. 적 생물은 공격력이 1 줄어요.',
    flavor: '살을 에는 냉기가 적의 칼날을 무디게 만든다.',
  },

  // ===================== 🌿 대지/숲 (11장) =====================
  {
    id: 'g_sprout', name: '새싹 정령', el: 'forest', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 2, skills: ['regen', 'growth'], motif: 'sprout',
    desc: '내 차례마다 공격력과 체력이 1씩 자라요 (세 번까지).',
    flavor: '지켜낼수록 거대한 숲의 수호령으로 자라난다.',
  },
  {
    id: 'g_shroom', name: '독포자 버섯', el: 'forest', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 2, hp: 3, skills: ['poison'], motif: 'mushroom',
    desc: '싸운 적을 중독시켜요.',
    flavor: '화려한 갓 아래 치명적인 포자가 숨어 있다.',
  },
  {
    id: 'g_archer', name: '엘프 숲사수', el: 'forest', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged', 'poison'], motif: 'archer',
    desc: '뒷줄에서 안전하게 쏘고, 맞은 적을 중독시켜요.',
    flavor: '나뭇잎 사이에서 소리 없이 화살이 날아든다.',
  },
  {
    id: 'g_golem', name: '바위 수호자', el: 'forest', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'spirit',
    atk: 4, hp: 6, skills: ['taunt', 'thorns'], motif: 'golem',
    onSummon: { kind: 'healMaster', value: 2 },
    desc: '나올 때 내 주인공 체력 2 회복. 적이 이 생물을 먼저 때려야 해요.',
    flavor: '이끼 낀 거석은 천 년 동안 숲을 지켜왔다.',
  },
  {
    id: 'g_beast', name: '야수의 군주', el: 'forest', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'beast',
    atk: 5, hp: 5, skills: ['rally', 'pierce'], motif: 'beast',
    onSummon: { kind: 'buffAllies', value: 1, value2: 1 },
    desc: '나올 때 내 생물 모두 공격력과 체력이 1씩 올라요.',
    flavor: '포효 한 번에 숲의 모든 짐승이 용맹해진다.',
  },
  {
    id: 'g_treant', name: '고대 세계수', el: 'forest', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'spirit',
    atk: 6, hp: 10, skills: ['taunt', 'regen', 'thorns', 'growth'], motif: 'treant',
    onSummon: { kind: 'healAllies', value: 3 },
    desc: '나올 때 내 생물과 주인공 체력 3 회복. 내 차례마다 자라요.',
    flavor: '뿌리는 대지를 꿰뚫고 가지는 매 턴 하늘을 향해 자라난다.',
  },
  {
    id: 'g_bloom', name: '대지의 축복', el: 'forest', type: 'spell', cost: 2, rarity: 'N',
    motif: 'bloom', spellFx: { kind: 'buff', tgt: 'allyCreature', atk: 2, hp: 2 },
    desc: '내 생물 하나의 공격력 +2, 체력 +2.',
    flavor: '생명력이 넘쳐흐르며 근육과 껍질이 단단해진다.',
  },
  {
    id: 'g_quake', name: '대지 균열', el: 'forest', type: 'spell', cost: 3, rarity: 'R',
    motif: 'vines', spellFx: { kind: 'damageAndStun', tgt: 'enemyAny', value: 3 },
    desc: '적 하나에게 3 피해. 생물이면 한 차례 쉬게 해요.',
    flavor: '앞열과 뒷열을 한꺼번에 갈라버리는 지진.',
  },
  {
    id: 'g_trap_thorn', name: '가시 덩굴 덫', el: 'forest', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_thorn', trapFx: { trigger: 'onEnemySummon', kind: 'damageSummoned', value: 3 },
    desc: '적이 생물을 부르면 터져요. 그 생물에게 3 피해.',
    flavor: '전장에 발을 내딛자마자 가시 덩굴이 휘감는다.',
  },
  {
    id: 'g_trap_bark', name: '수호의 껍질', el: 'forest', type: 'trap', cost: 1, rarity: 'R',
    motif: 'trap_bark', trapFx: { trigger: 'onEnemyAttack', kind: 'grantShield', value: 2 },
    desc: '적이 공격하면, 맞을 내 생물에게 보호막과 체력 +2. 주인공이 맞으면 조금 회복해요.',
    flavor: '위기의 순간 단단한 나무껍질이 몸을 감싼다.',
  },
  {
    id: 'g_land', name: '고대의 세계수림', el: 'forest', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_worldtree',
    landFx: { element: 'forest', allyAtkBonus: 1, allyHpBonus: 2, onSummonShield: true },
    desc: '내 대지 생물의 공격력 +1, 체력 +2. 차례마다 처음 부르는 내 생물은 보호막을 받아요.',
    flavor: '축복받은 숲에서는 모든 생명이 수호를 받는다.',
  },

  // ===================== ✦ 성광/빛 (11장) =====================
  {
    id: 'l_wisp', name: '빛의 위습', el: 'light', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 2, skills: ['shield'], motif: 'wisp',
    desc: '처음 받는 피해를 막아 줘요. 제물로 쓰기 좋아요.',
    flavor: '작은 빛방울이지만 끈질기게 자리를 지킨다.',
  },
  {
    id: 'l_cleric', name: '신전의 수녀', el: 'light', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'arcane',
    atk: 1, hp: 3, skills: ['rally'], motif: 'cleric',
    onSummon: { kind: 'healMaster', value: 2 },
    desc: '나올 때 내 주인공 체력 2 회복. 옆에 있는 내 생물은 공격력 +1.',
    flavor: '기도의 빛이 동료들의 검끝에 깃든다.',
  },
  {
    id: 'l_griffin', name: '성광 그리핀', el: 'light', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'beast',
    atk: 3, hp: 3, skills: ['flying'], motif: 'griffin',
    onSummon: { kind: 'grantAllyShield', value: 1 },
    desc: '나올 때 다른 내 생물 하나에게 보호막을 줘요. 날아서 공격해요.',
    flavor: '황금 날개가 아군에게 빛의 장막을 드리운다.',
  },
  {
    id: 'l_paladin', name: '성기사 아서', el: 'light', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 4, hp: 6, skills: ['chivalry', 'shield'], motif: 'paladin',
    onSummon: { kind: 'grantAllyShield', value: 1 },
    desc: '나올 때 다른 내 생물 하나에게 보호막을 줘요. 앞줄에서 뒤를 지켜요.',
    flavor: '방패가 부서져도 내 뒤의 주군과 전우는 다치지 않는다.',
  },
  {
    id: 'l_valkyrie', name: '전장의 발키리', el: 'light', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'knight',
    atk: 4, hp: 6, skills: ['double', 'chivalry'], motif: 'valkyrie',
    onSummon: { kind: 'healAllies', value: 2 },
    desc: '나올 때 내 생물과 주인공 체력 2 회복. 한 차례에 두 번 공격해요.',
    flavor: '성스러운 쌍검이 어둠을 두 번 가른다.',
  },
  {
    id: 'l_seraph', name: '대천사 미카엘', el: 'light', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'arcane',
    atk: 7, hp: 8, skills: ['flying', 'shield', 'revive'], motif: 'seraph',
    onSummon: { kind: 'healMaster', value: 5, bonusGrantShield: 2 },
    desc: '나올 때 내 주인공 체력 5 회복, 내 생물 둘에게 보호막. 쓰러져도 한 번 되살아나요.',
    flavor: '여섯 날개가 펼쳐지면 절망의 전장에 기적이 내린다.',
  },
  {
    id: 'l_ray', name: '심판의 섬광', el: 'light', type: 'spell', cost: 2, rarity: 'N',
    motif: 'holyray', spellFx: { kind: 'dmg', tgt: 'enemyCreature', value: 3 },
    desc: '적 생물 하나에게 성광 3 피해 (어둠 속성에 5 피해).',
    flavor: '하늘에서 떨어지는 순백의 심판.',
  },
  {
    id: 'l_bless', name: '기사단의 서약', el: 'light', type: 'spell', cost: 3, rarity: 'R',
    motif: 'blessing', spellFx: { kind: 'buff', tgt: 'allyCreature', atk: 2, hp: 3, skill: 'chivalry' },
    desc: '내 생물 하나의 공격력 +2, 체력 +3. 기사도도 얻어요.',
    flavor: '성스러운 서약이 평범한 병사를 기사로 만든다.',
  },
  {
    id: 'l_trap_mirror', name: '성광의 거울', el: 'light', type: 'trap', cost: 2, rarity: 'SR',
    motif: 'trap_mirror', trapFx: { trigger: 'onEnemyAttack', kind: 'reflectAttack' },
    desc: '적이 공격하면 막아 내고, 그 공격력만큼 되돌려줘요.',
    flavor: '가장 강력한 일격일수록 치명적인 부메랑이 된다.',
  },
  {
    id: 'l_trap_revive', name: '기적의 환생', el: 'light', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_revive', trapFx: { trigger: 'onAllyDeath', kind: 'reviveAlly', value: 4 },
    desc: '내 생물이 쓰러지면 체력 4로 바로 되살려요.',
    flavor: '아직 쓰러질 때가 아니다. 빛이 너를 부른다.',
  },
  {
    id: 'l_land', name: '성스러운 신전', el: 'light', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_sanctuary',
    landFx: { element: 'light', allyAtkBonus: 1, allyHpBonus: 2, startTurnMasterHeal: 2 },
    desc: '내 성광 생물의 공격력 +1, 체력 +2. 내 차례마다 내 주인공 체력이 2씩 회복돼요.',
    flavor: '종소리가 울려 퍼지는 신전. 성스러운 빛이 감돈다.',
  },

  // ===================== ☾ 어둠 (11장) =====================
  {
    id: 'd_bat', name: '흡혈 박쥐', el: 'dark', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 2, hp: 1, skills: ['flying', 'lifesteal'], motif: 'bat',
    desc: '날아서 공격하고, 준 피해만큼 내 주인공을 회복해요.',
    flavor: '어둠 속에서 조용히 생명력을 빨아들인다.',
  },
  {
    id: 'd_skeleton', name: '불사의 해골병', el: 'dark', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 2, hp: 2, skills: ['revive'], motif: 'skeleton',
    desc: '쓰러져도 한 번 되살아나요. 제물로 쓰기 좋아요.',
    flavor: '부서진 뼈가 다시 맞물리며 일어선다.',
  },
  {
    id: 'd_assassin', name: '그림자 암살자', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 3, hp: 2, skills: ['swift', 'poison'], motif: 'assassin',
    desc: '나온 차례에 바로 공격하고, 맞은 적을 중독시켜요.',
    flavor: '비명을 지르기 전에 이미 칼날은 지나갔다.',
  },
  {
    id: 'd_vampire', name: '진홍의 뱀파이어', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'undead',
    atk: 4, hp: 4, skills: ['lifesteal', 'flying'], motif: 'vampire',
    onSummon: { kind: 'summonSkeleton', value: 1 },
    desc: '나올 때 해골병 하나를 불러요. 날아서 공격하고 내 주인공을 회복해요.',
    flavor: '붉은 달 아래 밤의 귀족이 해골 시종을 일으켜 세운다.',
  },
  {
    id: 'd_reaper', name: '영혼 수확자', el: 'dark', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'undead',
    atk: 5, hp: 4, skills: ['pierce', 'revive'], motif: 'reaper',
    onSummon: { kind: 'dmgEnemyRandom', value: 2, bonusSkeletonFromGrave: true },
    desc: '나올 때 적 하나에게 2 피해를 주고 해골병을 되살려요.',
    flavor: '낫이 스치는 곳마다 영혼이 거두어지고 백골이 다시 일어선다.',
  },
  {
    id: 'd_demon', name: '마왕 루시퍼', el: 'dark', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'undead',
    atk: 8, hp: 7, skills: ['double', 'lifesteal'], motif: 'demon',
    onSummon: { kind: 'summonSkeleton', value: 2 },
    desc: '나올 때 해골병을 둘까지 불러요. 한 차례에 두 번 공격하고 내 주인공을 회복해요.',
    flavor: '심연의 군주가 발을 딛자 불멸의 백골 군단이 일제히 깨어난다.',
  },
  {
    id: 'd_drain', name: '영혼 흡수', el: 'dark', type: 'spell', cost: 2, rarity: 'N',
    motif: 'shadowbolt', spellFx: { kind: 'stealLife', tgt: 'enemyAny', value: 2 },
    desc: '적에게 어둠 2 피해. 준 만큼 내 주인공을 회복해요.',
    flavor: '적의 생명을 빼앗아 나의 힘으로 삼는다.',
  },
  {
    id: 'd_destroy', name: '사신의 선고', el: 'dark', type: 'spell', cost: 5, rarity: 'SR',
    motif: 'soulharvest', spellFx: { kind: 'destroy', tgt: 'enemyCreature' },
    desc: '적 생물 하나를 바로 쓰러뜨려요.',
    flavor: '이름이 장부에 적힌 순간, 운명은 끝난다.',
  },
  {
    id: 'd_trap_curse', name: '저주의 족쇄', el: 'dark', type: 'trap', cost: 1, rarity: 'N',
    motif: 'trap_curse', trapFx: { trigger: 'onEnemySummon', kind: 'weakenSummoned', value: 2 },
    desc: '적이 생물을 부르면, 그 생물의 공격력 -2. 한 차례 얼려요.',
    flavor: '힘을 펼치기도 전에 검은 사슬이 발목을 잡는다.',
  },
  {
    id: 'd_trap_abyss', name: '심연의 저주', el: 'dark', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_abyss', trapFx: { trigger: 'onEnemyAttack', kind: 'curseAttacker', value: 2 },
    desc: '적이 공격하면, 그 적의 공격력 -2. 중독도 시켜요.',
    flavor: '어둠을 베려 한 칼날이 오히려 저주에 물든다.',
  },
  {
    id: 'd_land', name: '망자의 묘지', el: 'dark', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_graveyard',
    landFx: { element: 'dark', allyAtkBonus: 1, onDeathManaAndBurn: true },
    desc: '내 어둠 생물의 공격력 +1. 내 생물이 쓰러지면 소울을 하나 얻고 상대 주인공은 1 피해.',
    flavor: '죽음조차 에너지가 되는 금단의 묘지.',
  },

  // ===================== ◈ 중립 전략 카드 (5장) =====================
  {
    id: 'n_merc', name: '떠돌이 용병', el: 'neutral', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'knight',
    atk: 2, hp: 2, skills: [], motif: 'mercenary',
    onSummon: { kind: 'tacticalRefresh', value: 1 },
    desc: '나올 때 자리를 한 번 더 옮길 수 있고, 내 주인공 체력 1 회복.',
    flavor: '동전 몇 닢이면 빈틈없는 기동으로 전열을 재정비한다.',
  },
  {
    id: 'n_captain', name: '백전노장 대장', el: 'neutral', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 4, hp: 5, skills: ['rally', 'chivalry'], motif: 'captain',
    onSummon: { kind: 'buffAllies', value: 1, value2: 0 },
    desc: '나올 때 다른 내 생물 모두 공격력 +1. 옆에 있으면 더 강해져요.',
    flavor: '수백 번의 진형 싸움에서 살아남은 노장의 호령.',
  },
  {
    id: 'n_scroll', name: '고대의 두루마리', el: 'neutral', type: 'spell', cost: 1, rarity: 'N',
    motif: 'scroll', spellFx: { kind: 'draw', tgt: 'none', value: 2 },
    desc: '덱에서 카드 2장을 뽑아요.',
    flavor: '지식은 전장에서 가장 날카로운 무기다.',
  },
  {
    id: 'n_elixir', name: '영혼의 영약', el: 'neutral', type: 'spell', cost: 3, rarity: 'R',
    motif: 'elixir', spellFx: { kind: 'reviveFromGrave', tgt: 'none', value: 1 },
    desc: '쓰러진 내 생물 중 가장 강한 하나를 다시 불러요.',
    flavor: '쓰러진 에이스를 전장으로 다시 불러낸다.',
  },
  {
    id: 'n_nova', name: '종말의 파동', el: 'neutral', type: 'spell', cost: 5, rarity: 'SR',
    motif: 'nova', spellFx: { kind: 'allEnemyDmg', tgt: 'none', value: 3 },
    desc: '모든 적 생물에게 3 피해.',
    flavor: '전장을 휩쓰는 순수한 마력의 폭풍.',
  },

  // ===================== 토큰 (수집 불가) =====================
  {
    id: 'tok_soul', name: '영혼 토큰', el: 'dark', type: 'creature', cost: 0, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 1, hp: 1, skills: [], motif: 'token', tokenOnly: true,
    desc: '제물로 바치면 새로 나온 생물이 공격력과 체력 +1.',
    flavor: '잠시 형상을 빌린 떠도는 영혼.',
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
