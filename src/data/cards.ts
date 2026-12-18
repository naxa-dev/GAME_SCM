import type { CardDef, ElementType, MasterDef, SkillId, Tribe } from '../types';
import { baseId, GRADES, gradeCard, gradeOf } from './grades';

export const TRIBES: Record<Tribe, { name: string; color: string; synergyDesc: string }> = {
  dragon: { name: '용족',   color: '#ff7a45', synergyDesc: '용족 2체+: 모든 용족 ATK +1, 용족 추가 소환 시 적 마스터에게 브레스 2 피해' },
  knight: { name: '기사단', color: '#ffd562', synergyDesc: '기사단 2체+: 모든 기사단 ATK +1, 앞열 기사단 받는 전투 피해 추가 -1' },
  undead: { name: '언데드', color: '#c47dff', synergyDesc: '언데드 2체+: 아군 파괴 시 내 마스터 HP +1 & 적 마스터 1 피해' },
  beast:  { name: '야수',   color: '#ff9654', synergyDesc: '야수 2체+: 모든 야수 ATK +1, 새로 소환되는 야수에게 속공 부여' },
  spirit: { name: '정령',   color: '#63e6a8', synergyDesc: '정령 2체+: 내 턴 시작마다 모든 정령 HP +1 회복' },
  arcane: { name: '마도',   color: '#66ccff', synergyDesc: '마도 2체+: 마법 시전 시 무작위 적 1체에게 비전 2 피해' },
};

export const ELEMENTS: Record<ElementType, { name: string; icon: string; color: string; dark: string }> = {
  fire:    { name: '화염', icon: '🔥', color: '#ff6a3d', dark: '#6d1b14' },
  water:   { name: '냉기', icon: '❄️', color: '#4ec0ff', dark: '#123e68' },
  forest:  { name: '대지', icon: '🌿', color: '#65d46e', dark: '#1a5228' },
  light:   { name: '성광', icon: '✦',  color: '#ffd562', dark: '#694d10' },
  dark:    { name: '어둠', icon: '☾',  color: '#b36bff', dark: '#3e1663' },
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
  chivalry:  { name: '기사도', badge: '기사', desc: '앞열에서 받는 전투 피해 -1. 바로 뒷칸 아군/마스터가 받는 관통·마법 피해를 1 줄입니다.' },
  pierce:    { name: '관통',   badge: '관통', desc: '앞열 적을 쓰러뜨리고 남은 피해를 바로 뒷칸(생물 또는 마스터)에 전달합니다.' },
  revive:    { name: '부활',   badge: '부활', desc: '처음 파괴될 때 1회, 체력 2 상태로 같은 칸에 즉시 부활합니다.' },
  ranged:    { name: '원거리', badge: '원거', desc: '뒷열에서도 공격하고 앞열 보호를 무시합니다. 반격을 받지 않습니다.' },
  flying:    { name: '비행',   badge: '비행', desc: '뒷열에서도 공격하고 앞열 보호를 무시합니다. (반격은 받습니다)' },
  swift:     { name: '속공',   badge: '속공', desc: '소환 또는 제물 강림한 턴에 바로 공격할 수 있습니다.' },
  taunt:     { name: '도발',   badge: '도발', desc: '공격 가능한 적은 반드시 이 생물을 먼저 공격해야 합니다.' },
  shield:    { name: '보호막', badge: '막',   desc: '처음 받는 피해를 1회 완전히 막아냅니다.' },
  lifesteal: { name: '흡혈',   badge: '흡혈', desc: '공격으로 준 피해만큼 내 마스터의 체력을 회복합니다.' },
  poison:    { name: '맹독',   badge: '독',   desc: '피해를 준 생물을 3턴간 중독시켜 턴 시작마다 1 피해를 줍니다.' },
  regen:     { name: '재생',   badge: '재생', desc: '내 턴이 시작될 때 체력을 2 회복합니다.' },
  double:    { name: '연타',   badge: '연타', desc: '한 턴에 두 번 공격할 수 있습니다.' },
  thorns:    { name: '반사',     badge: '반사', desc: '공격받으면 공격자에게 2 피해를 돌려줍니다.' },
  rally:     { name: '지휘',     badge: '지휘', desc: '상하좌우로 인접한 아군 생물의 공격력을 +1 올립니다.' },
  burn:      { name: '화상',     badge: '화상', desc: '피해를 준 적 생물을 2턴간 불태워 턴 시작마다 1 피해를 주고, 화상 상태로 파괴 시 적 마스터에게 불똥 1 피해를 입힙니다.' },
  frostbite: { name: '서리한기', badge: '한기', desc: '이 생물을 공격하거나 파괴한 적 생물을 1턴간 빙결시킵니다.' },
  growth:    { name: '성장',     badge: '성장', desc: '내 턴이 시작될 때마다 공격력 +1, 체력 +1 성장합니다 (최대 3회).' },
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
    skillDesc: '적 생물 또는 적 마스터에게 화염 피해 2를 줍니다.',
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
    skillDesc: '아군 생물에게 체력 +2와 보호막을 주거나, 마스터 체력을 3 회복합니다.',
    motif: 'master_sera',
  },
  nox: {
    id: 'nox',
    name: '심연의 소환사 녹스',
    title: '제물의 지배자',
    el: 'dark',
    hp: 28,
    atk: 2,
    skillName: '영혼 소집',
    skillCost: 2,
    skillDesc: '내 빈 칸에 1/1 영혼 토큰(Lv.1)을 소환합니다. 제물 소환에 활용하세요.',
    motif: 'master_nox',
  },
};

export const CARD_LIST: CardDef[] = [
  // ===================== 🔥 화염 (11장) =====================
  {
    id: 'f_imp', name: '불꽃 임프', el: 'fire', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'arcane',
    atk: 2, hp: 2, skills: ['burn'], motif: 'imp',
    desc: '화상: 공격한 적을 불태워 지속 피해와 파괴 시 불똥 폭발을 일으킵니다.',
    flavor: '작은 불씨라도 방심하면 전장을 태운다.',
  },
  {
    id: 'f_wolf', name: '적염 늑대', el: 'fire', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 3, hp: 2, skills: ['swift'], motif: 'wolf',
    desc: '속공: 소환한 턴에 즉시 돌격합니다.',
    flavor: '불길이 번지는 속도로 적진을 파고든다.',
  },
  {
    id: 'f_mage', name: '화염 술사', el: 'fire', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged', 'burn'], motif: 'mage',
    desc: '원거리·화상: 뒷열에서 반격 없이 적 생물을 불태웁니다.',
    flavor: '앞열 뒤에 숨어 적의 진형을 무너뜨린다.',
  },
  {
    id: 'f_knight', name: '홍련의 기사', el: 'fire', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 5, hp: 5, skills: ['pierce', 'chivalry'], motif: 'knight',
    onSummon: { kind: 'dmgEnemyRandom', value: 2 },
    desc: '제물1(Lv.2) · 강림: 무작위 적 1체에게 2 피해. 관통·기사도.',
    flavor: '동료의 의지를 이어받아 불타는 창을 내리꽂는다.',
  },
  {
    id: 'f_phoenix', name: '불사조 이그니스', el: 'fire', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'dragon',
    atk: 4, hp: 4, skills: ['flying', 'revive', 'burn'], motif: 'phoenix',
    desc: '제물1(Lv.2) · 비행·부활·화상: 재에서 되살아나 적진을 불태웁니다.',
    flavor: '잿더미는 끝이 아니라 두 번째 날갯짓이다.',
  },
  {
    id: 'f_dragon', name: '염제 바하무트', el: 'fire', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'dragon',
    atk: 8, hp: 7, skills: ['flying', 'pierce', 'swift', 'burn'], motif: 'dragon',
    onSummon: { kind: 'dmgEnemyMaster', value: 3, burnEnemyFront: true },
    desc: '제물2(Lv.3) · 강림: 적 마스터에게 3 피해 & 적 전열 화상. 비행·관통·속공·화상.',
    flavor: '하늘이 붉게 갈라지며 고대의 용왕이 강림한다.',
  },
  {
    id: 'f_fireball', name: '파이어 볼', el: 'fire', type: 'spell', cost: 2, rarity: 'N',
    motif: 'fireball', spellFx: { kind: 'dmg', tgt: 'enemyAny', value: 3 },
    desc: '적 생물 또는 적 마스터에게 화염 피해 3.',
    flavor: '가장 고전적이고 확실한 화염 마법.',
  },
  {
    id: 'f_meteor', name: '화염 폭풍', el: 'fire', type: 'spell', cost: 4, rarity: 'R',
    motif: 'meteor', spellFx: { kind: 'rowDmg', tgt: 'none', value: 3 },
    desc: '적 앞열 모든 생물에게 화염 피해 3.',
    flavor: '적의 방벽을 한순간에 불바다로 만든다.',
  },
  {
    id: 'f_trap_mine', name: '작열의 지뢰', el: 'fire', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_flame', trapFx: { trigger: 'onEnemyAttack', kind: 'damageAttacker', value: 4 },
    desc: '함정(적 공격 시): 공격한 적 생물에게 4 피해를 줍니다.',
    flavor: '발을 디딘 순간, 숨겨둔 화약진이 폭발한다.',
  },
  {
    id: 'f_trap_ember', name: '복수의 불꽃', el: 'fire', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_ember', trapFx: { trigger: 'onAllyDeath', kind: 'vengeanceNova', value: 2 },
    desc: '함정(아군 파괴 시): 모든 적 생물과 적 마스터에게 2 피해.',
    flavor: '쓰러진 아군의 마지막 불꽃이 적진을 덮친다.',
  },
  {
    id: 'f_land', name: '작열의 화산', el: 'fire', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_volcano',
    landFx: { element: 'fire', allyAtkBonus: 2, allyHpBonus: 1, endTurnEnemyFrontDmg: 1 },
    desc: '랜드: 내 화염 생물 +2/+1 · 턴 종료 시 적 앞열 비화염 1 피해.',
    flavor: '용암이 끓어오르는 화산 지대. 불꽃이 춤춘다.',
  },

  // ===================== ❄️ 냉기/물 (11장) =====================
  {
    id: 'w_slime', name: '물방울 슬라임', el: 'water', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 3, skills: ['frostbite'], motif: 'slime',
    desc: '서리한기: 이 생물을 공격하거나 파괴한 적 생물을 1턴간 빙결시킵니다.',
    flavor: '말랑해 보이지만 닿는 순간 칼날이 얼어붙는다.',
  },
  {
    id: 'w_crab', name: '빙갑 방패게', el: 'water', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 1, hp: 4, skills: ['taunt', 'chivalry'], motif: 'crab',
    desc: '도발·기사도: 앞열에서 아군과 마스터를 든든히 지킵니다.',
    flavor: '얼음 등딱지는 어떤 창검도 튕겨낸다.',
  },
  {
    id: 'w_siren', name: '서리 세이렌', el: 'water', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged'], motif: 'siren',
    onSummon: { kind: 'freezeRandom', value: 1 },
    desc: '소환 시 무작위 적 생물 1체를 빙결. 원거리.',
    flavor: '얼어붙은 노랫소리가 적의 발을 묶는다.',
  },
  {
    id: 'w_glacier', name: '빙하 골렘', el: 'water', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'spirit',
    atk: 4, hp: 7, skills: ['taunt', 'shield', 'frostbite'], motif: 'glacier',
    desc: '제물1(Lv.2) · 도발·보호막·서리한기: 공격한 적을 얼리는 철벽 요새.',
    flavor: '만년설이 뭉쳐 걸어 다니는 성벽이 되었다.',
  },
  {
    id: 'w_knight', name: '해일 창기사', el: 'water', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'knight',
    atk: 5, hp: 5, skills: ['chivalry', 'regen'], motif: 'lancer',
    onSummon: { kind: 'swapEnemyCol', value: 1 },
    desc: '제물1(Lv.2) · 강림: 같은 세로줄 적 앞·뒤 위치를 뒤집고 1장 드로우. 기사도·재생.',
    flavor: '거센 파도가 적의 방패선과 후방을 단숨에 뒤바꾼다.',
  },
  {
    id: 'w_leviathan', name: '심연룡 레비아탄', el: 'water', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'dragon',
    atk: 6, hp: 9, skills: ['taunt', 'regen', 'shield'], motif: 'leviathan',
    onSummon: { kind: 'swapEnemyRows', value: 2 },
    desc: '제물2(Lv.3) · 강림: 해일로 적 전열·후열 전체를 맞바꾸고 적 2체 빙결. 도발·재생·보호막.',
    flavor: '심해의 신이 해일을 일으키면 숨어 있던 주군마저 전열로 끌려 나온다.',
  },
  {
    id: 'w_icebolt', name: '아이스 랜스', el: 'water', type: 'spell', cost: 2, rarity: 'N',
    motif: 'icebolt', spellFx: { kind: 'freezeDmg', tgt: 'enemyCreature', value: 2 },
    desc: '적 생물 1체에게 냉기 피해 2 및 다음 턴 빙결.',
    flavor: '날카로운 얼음 창이 심장을 얼린다.',
  },
  {
    id: 'w_blizzard', name: '치유의 해일', el: 'water', type: 'spell', cost: 3, rarity: 'R',
    motif: 'blizzard', spellFx: { kind: 'healAll', tgt: 'none', value: 3 },
    desc: '내 마스터와 모든 아군 생물의 체력을 3 회복합니다.',
    flavor: '푸른 물결이 전장의 상처를 씻어낸다.',
  },
  {
    id: 'w_trap_ice', name: '빙결의 덫', el: 'water', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_ice', trapFx: { trigger: 'onEnemyAttack', kind: 'freezeNegate' },
    desc: '함정(적 공격 시): 공격을 완전히 무효화하고 공격자를 빙결합니다.',
    flavor: '공격이 닿기 직전, 시간과 함께 얼어붙는다.',
  },
  {
    id: 'w_trap_counter', name: '마법 무효화', el: 'water', type: 'trap', cost: 2, rarity: 'SR',
    motif: 'trap_counter', trapFx: { trigger: 'onEnemySpell', kind: 'counterSpell', value: 2 },
    desc: '함정(적 마법 사용 시): 적 마법을 무효화하고 적 마스터에게 2 피해.',
    flavor: '소마4 최고의 심리전 — 주문을 완벽히 되받아친다.',
  },
  {
    id: 'w_land', name: '영원의 빙원', el: 'water', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_glacier',
    landFx: { element: 'water', allyHpBonus: 2, enemyAtkPenalty: 1, startTurnElemHeal: 1 },
    desc: '랜드: 냉기 생물 HP +2, 매 턴 1 회복. 적 생물 공격력 -1(최소 1).',
    flavor: '살을 에는 냉기가 적의 칼날을 무디게 만든다.',
  },

  // ===================== 🌿 대지/숲 (11장) =====================
  {
    id: 'g_sprout', name: '새싹 정령', el: 'forest', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 2, skills: ['regen', 'growth'], motif: 'sprout',
    desc: '성장·재생: 내 턴 시작마다 +1/+1 자라나며(최대 3회) 체력을 회복합니다.',
    flavor: '지켜낼수록 거대한 숲의 수호령으로 자라난다.',
  },
  {
    id: 'g_shroom', name: '독포자 버섯', el: 'forest', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'beast',
    atk: 2, hp: 3, skills: ['poison'], motif: 'mushroom',
    desc: '맹독: 전투한 적을 3턴간 중독시킵니다.',
    flavor: '화려한 갓 아래 치명적인 포자가 숨어 있다.',
  },
  {
    id: 'g_archer', name: '엘프 숲사수', el: 'forest', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 2, hp: 4, skills: ['ranged', 'poison'], motif: 'archer',
    desc: '원거리·맹독: 안전하게 뒷열에서 독화살을 쏩니다.',
    flavor: '나뭇잎 사이에서 소리 없이 화살이 날아든다.',
  },
  {
    id: 'g_golem', name: '바위 수호자', el: 'forest', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'spirit',
    atk: 4, hp: 6, skills: ['taunt', 'thorns'], motif: 'golem',
    onSummon: { kind: 'healMaster', value: 2 },
    desc: '제물1(Lv.2) · 강림: 마스터 체력 2 회복. 도발·반사.',
    flavor: '이끼 낀 거석은 천 년 동안 숲을 지켜왔다.',
  },
  {
    id: 'g_beast', name: '야수의 군주', el: 'forest', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'beast',
    atk: 5, hp: 5, skills: ['rally', 'pierce'], motif: 'beast',
    onSummon: { kind: 'buffAllies', value: 1, value2: 1 },
    desc: '제물1(Lv.2) · 강림: 아군 생물 전원 +1/+1. 지휘·관통.',
    flavor: '포효 한 번에 숲의 모든 짐승이 용맹해진다.',
  },
  {
    id: 'g_treant', name: '고대 세계수', el: 'forest', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'spirit',
    atk: 6, hp: 10, skills: ['taunt', 'regen', 'thorns', 'growth'], motif: 'treant',
    onSummon: { kind: 'healAllies', value: 3 },
    desc: '제물2(Lv.3) · 강림: 아군 전체 HP 3 회복. 도발·재생·반사·성장.',
    flavor: '뿌리는 대지를 꿰뚫고 가지는 매 턴 하늘을 향해 자라난다.',
  },
  {
    id: 'g_bloom', name: '대지의 축복', el: 'forest', type: 'spell', cost: 2, rarity: 'N',
    motif: 'bloom', spellFx: { kind: 'buff', tgt: 'allyCreature', atk: 2, hp: 2 },
    desc: '아군 생물 1체에게 공격력 +2, 체력 +2 부여.',
    flavor: '생명력이 넘쳐흐르며 근육과 껍질이 단단해진다.',
  },
  {
    id: 'g_quake', name: '대지 균열', el: 'forest', type: 'spell', cost: 3, rarity: 'R',
    motif: 'vines', spellFx: { kind: 'damageAndStun', tgt: 'enemyAny', value: 3 },
    desc: '적 하나에게 3 피해를 주고, 생물이면 기절시킵니다.',
    flavor: '앞열과 뒷열을 한꺼번에 갈라버리는 지진.',
  },
  {
    id: 'g_trap_thorn', name: '가시 덩굴 덫', el: 'forest', type: 'trap', cost: 2, rarity: 'N',
    motif: 'trap_thorn', trapFx: { trigger: 'onEnemySummon', kind: 'damageSummoned', value: 3 },
    desc: '함정(적 생물 소환 시): 소환된 적 생물에게 3 피해를 줍니다.',
    flavor: '전장에 발을 내딛자마자 가시 덩굴이 휘감는다.',
  },
  {
    id: 'g_trap_bark', name: '수호의 껍질', el: 'forest', type: 'trap', cost: 1, rarity: 'R',
    motif: 'trap_bark', trapFx: { trigger: 'onEnemyAttack', kind: 'grantShield', value: 2 },
    desc: '함정(적 공격 시): 공격 대상 아군에게 보호막과 HP +2 부여.',
    flavor: '위기의 순간 단단한 나무껍질이 몸을 감싼다.',
  },
  {
    id: 'g_land', name: '고대의 세계수림', el: 'forest', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_worldtree',
    landFx: { element: 'forest', allyAtkBonus: 1, allyHpBonus: 2, onSummonShield: true },
    desc: '랜드: 대지 생물 +1/+2. 매 턴 첫 아군 생물 소환 시 보호막 부여.',
    flavor: '축복받은 숲에서는 모든 생명이 수호를 받는다.',
  },

  // ===================== ✦ 성광/빛 (11장) =====================
  {
    id: 'l_wisp', name: '빛의 위습', el: 'light', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'spirit',
    atk: 1, hp: 2, skills: ['shield'], motif: 'wisp',
    desc: '보호막: 1회 피해를 막아 제물 유지력이 뛰어납니다.',
    flavor: '작은 빛방울이지만 끈질기게 자리를 지킨다.',
  },
  {
    id: 'l_cleric', name: '신전의 수녀', el: 'light', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'arcane',
    atk: 1, hp: 3, skills: ['rally'], motif: 'cleric',
    onSummon: { kind: 'healMaster', value: 2 },
    desc: '소환 시 마스터 HP +2. 지휘(인접 아군 ATK +1).',
    flavor: '기도의 빛이 동료들의 검끝에 깃든다.',
  },
  {
    id: 'l_griffin', name: '성광 그리핀', el: 'light', type: 'creature', cost: 3, rarity: 'R', tier: 1, tribe: 'beast',
    atk: 3, hp: 3, skills: ['flying'], motif: 'griffin',
    onSummon: { kind: 'grantAllyShield', value: 1 },
    desc: '소환 시 다른 아군 생물 1체에게 보호막 수여. 비행.',
    flavor: '황금 날개가 아군에게 빛의 장막을 드리운다.',
  },
  {
    id: 'l_paladin', name: '성기사 아서', el: 'light', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 4, hp: 6, skills: ['chivalry', 'shield'], motif: 'paladin',
    onSummon: { kind: 'grantAllyShield', value: 1 },
    desc: '제물1(Lv.2) · 강림: 다른 아군 1체에게 보호막 수여. 기사도·보호막.',
    flavor: '방패가 부서져도 내 뒤의 주군과 전우는 다치지 않는다.',
  },
  {
    id: 'l_valkyrie', name: '전장의 발키리', el: 'light', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'knight',
    atk: 4, hp: 6, skills: ['double', 'chivalry'], motif: 'valkyrie',
    onSummon: { kind: 'healAllies', value: 2 },
    desc: '제물1(Lv.2) · 강림: 아군 전체 HP 2 회복. 연타·기사도.',
    flavor: '성스러운 쌍검이 어둠을 두 번 가른다.',
  },
  {
    id: 'l_seraph', name: '대천사 미카엘', el: 'light', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'arcane',
    atk: 7, hp: 8, skills: ['flying', 'shield', 'revive'], motif: 'seraph',
    onSummon: { kind: 'healMaster', value: 5, bonusGrantShield: 2 },
    desc: '제물2(Lv.3) · 강림: 마스터 HP 5 회복 & 아군 2체 보호막 수여. 비행·보호막·부활.',
    flavor: '여섯 날개가 펼쳐지면 절망의 전장에 기적이 내린다.',
  },
  {
    id: 'l_ray', name: '심판의 섬광', el: 'light', type: 'spell', cost: 2, rarity: 'N',
    motif: 'holyray', spellFx: { kind: 'dmg', tgt: 'enemyCreature', value: 3 },
    desc: '적 생물 1체에게 성광 피해 3 (어둠 속성에 5 피해!).',
    flavor: '하늘에서 떨어지는 순백의 심판.',
  },
  {
    id: 'l_bless', name: '기사단의 서약', el: 'light', type: 'spell', cost: 3, rarity: 'R',
    motif: 'blessing', spellFx: { kind: 'buff', tgt: 'allyCreature', atk: 2, hp: 3, skill: 'chivalry' },
    desc: '아군 생물 1체에게 +2/+3과 기사도 스킬 부여.',
    flavor: '성스러운 서약이 평범한 병사를 기사로 만든다.',
  },
  {
    id: 'l_trap_mirror', name: '성광의 거울', el: 'light', type: 'trap', cost: 2, rarity: 'SR',
    motif: 'trap_mirror', trapFx: { trigger: 'onEnemyAttack', kind: 'reflectAttack' },
    desc: '함정(적 공격 시): 공격을 무효화하고 공격력만큼 공격자에게 반사!',
    flavor: '가장 강력한 일격일수록 치명적인 부메랑이 된다.',
  },
  {
    id: 'l_trap_revive', name: '기적의 환생', el: 'light', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_revive', trapFx: { trigger: 'onAllyDeath', kind: 'reviveAlly', value: 4 },
    desc: '함정(아군 파괴 시): 파괴된 아군 생물을 체력 4로 즉시 부활!',
    flavor: '아직 쓰러질 때가 아니다. 빛이 너를 부른다.',
  },
  {
    id: 'l_land', name: '성스러운 신전', el: 'light', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_sanctuary',
    landFx: { element: 'light', allyAtkBonus: 1, allyHpBonus: 2, startTurnMasterHeal: 2 },
    desc: '랜드: 성광 생물 +1/+2. 소유자 턴 시작마다 마스터 HP +2 회복.',
    flavor: '종소리가 울려 퍼지는 신전. 성스러운 빛이 감돈다.',
  },

  // ===================== ☾ 어둠 (11장) =====================
  {
    id: 'd_bat', name: '흡혈 박쥐', el: 'dark', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 2, hp: 1, skills: ['flying', 'lifesteal'], motif: 'bat',
    desc: '비행·흡혈: 앞열을 넘어 적을 물어 마스터를 회복합니다.',
    flavor: '어둠 속에서 조용히 생명력을 빨아들인다.',
  },
  {
    id: 'd_skeleton', name: '불사의 해골병', el: 'dark', type: 'creature', cost: 2, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 2, hp: 2, skills: ['revive'], motif: 'skeleton',
    desc: '부활: 한 번 죽어도 되살아나 제물 소환의 완벽한 발판이 됩니다.',
    flavor: '부서진 뼈가 다시 맞물리며 일어선다.',
  },
  {
    id: 'd_assassin', name: '그림자 암살자', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 1, tribe: 'arcane',
    atk: 3, hp: 2, skills: ['swift', 'poison'], motif: 'assassin',
    desc: '속공·맹독: 기습 공격으로 적의 핵심 탱커에 독을 심습니다.',
    flavor: '비명을 지르기 전에 이미 칼날은 지나갔다.',
  },
  {
    id: 'd_vampire', name: '진홍의 뱀파이어', el: 'dark', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'undead',
    atk: 4, hp: 4, skills: ['lifesteal', 'flying'], motif: 'vampire',
    onSummon: { kind: 'summonSkeleton', value: 1 },
    desc: '제물1(Lv.2) · 강림: 내 빈 칸에 불사의 해골병 1체 소생. 비행·흡혈.',
    flavor: '붉은 달 아래 밤의 귀족이 해골 시종을 일으켜 세운다.',
  },
  {
    id: 'd_reaper', name: '영혼 수확자', el: 'dark', type: 'creature', cost: 3, rarity: 'SR', tier: 2, tribe: 'undead',
    atk: 5, hp: 4, skills: ['pierce', 'revive'], motif: 'reaper',
    onSummon: { kind: 'dmgEnemyRandom', value: 2, bonusSkeletonFromGrave: true },
    desc: '제물1(Lv.2) · 강림: 무작위 적 1체에게 2 피해 & 묘지 해골병 소생. 관통·부활.',
    flavor: '낫이 스치는 곳마다 영혼이 거두어지고 백골이 다시 일어선다.',
  },
  {
    id: 'd_demon', name: '마왕 루시퍼', el: 'dark', type: 'creature', cost: 4, rarity: 'UR', tier: 3, tribe: 'undead',
    atk: 8, hp: 7, skills: ['double', 'lifesteal'], motif: 'demon',
    onSummon: { kind: 'summonSkeleton', value: 2 },
    desc: '제물2(Lv.3) · 강림: 내 빈 칸에 불사의 해골병 최대 2체 소생! 연타·흡혈.',
    flavor: '심연의 군주가 발을 딛자 불멸의 백골 군단이 일제히 깨어난다.',
  },
  {
    id: 'd_drain', name: '영혼 흡수', el: 'dark', type: 'spell', cost: 2, rarity: 'N',
    motif: 'shadowbolt', spellFx: { kind: 'stealLife', tgt: 'enemyAny', value: 2 },
    desc: '적에게 어둠 피해 2를 주고, 내 마스터 체력을 2 회복합니다.',
    flavor: '적의 생명을 빼앗아 나의 힘으로 삼는다.',
  },
  {
    id: 'd_destroy', name: '사신의 선고', el: 'dark', type: 'spell', cost: 5, rarity: 'SR',
    motif: 'soulharvest', spellFx: { kind: 'destroy', tgt: 'enemyCreature' },
    desc: '적 생물 1체를 체력과 무관하게 즉시 파괴합니다.',
    flavor: '이름이 장부에 적힌 순간, 운명은 끝난다.',
  },
  {
    id: 'd_trap_curse', name: '저주의 족쇄', el: 'dark', type: 'trap', cost: 1, rarity: 'N',
    motif: 'trap_curse', trapFx: { trigger: 'onEnemySummon', kind: 'weakenSummoned', value: 2 },
    desc: '함정(적 생물 소환 시): 소환된 적 생물 ATK -2 및 빙결.',
    flavor: '힘을 펼치기도 전에 검은 사슬이 발목을 잡는다.',
  },
  {
    id: 'd_trap_abyss', name: '심연의 저주', el: 'dark', type: 'trap', cost: 2, rarity: 'R',
    motif: 'trap_abyss', trapFx: { trigger: 'onEnemyAttack', kind: 'curseAttacker', value: 2 },
    desc: '함정(적 공격 시): 공격자의 ATK -2 영구 감소 및 맹독 부여.',
    flavor: '어둠을 베려 한 칼날이 오히려 저주에 물든다.',
  },
  {
    id: 'd_land', name: '망자의 묘지', el: 'dark', type: 'land', cost: 2, rarity: 'R',
    motif: 'land_graveyard',
    landFx: { element: 'dark', allyAtkBonus: 1, onDeathManaAndBurn: true },
    desc: '랜드: 내 어둠 생물 ATK +1 · 내 생물 사망 시 소울+1 및 적 마스터 1 피해.',
    flavor: '죽음조차 에너지가 되는 금단의 묘지.',
  },

  // ===================== ◈ 중립 전략 카드 (5장) =====================
  {
    id: 'n_merc', name: '떠돌이 용병', el: 'neutral', type: 'creature', cost: 1, rarity: 'N', tier: 1, tribe: 'knight',
    atk: 2, hp: 2, skills: [], motif: 'mercenary',
    onSummon: { kind: 'tacticalRefresh', value: 1 },
    desc: '출격: 이번 턴 무료 위치 교체를 재충전하고 마스터 HP +1 보급.',
    flavor: '동전 몇 닢이면 빈틈없는 기동으로 전열을 재정비한다.',
  },
  {
    id: 'n_captain', name: '백전노장 대장', el: 'neutral', type: 'creature', cost: 2, rarity: 'R', tier: 2, tribe: 'knight',
    atk: 4, hp: 5, skills: ['rally', 'chivalry'], motif: 'captain',
    onSummon: { kind: 'buffAllies', value: 1, value2: 0 },
    desc: '제물1(Lv.2) · 강림: 다른 모든 아군 ATK +1 격려. 지휘·기사도.',
    flavor: '수백 번의 진형 싸움에서 살아남은 노장의 호령.',
  },
  {
    id: 'n_scroll', name: '고대의 두루마리', el: 'neutral', type: 'spell', cost: 1, rarity: 'N',
    motif: 'scroll', spellFx: { kind: 'draw', tgt: 'none', value: 2 },
    desc: '덱에서 카드 2장을 뽑습니다.',
    flavor: '지식은 전장에서 가장 날카로운 무기다.',
  },
  {
    id: 'n_elixir', name: '영혼의 영약', el: 'neutral', type: 'spell', cost: 3, rarity: 'R',
    motif: 'elixir', spellFx: { kind: 'reviveFromGrave', tgt: 'none', value: 1 },
    desc: '무덤에서 가장 강한 아군 생물 1체를 내 빈 칸에 소환합니다.',
    flavor: '쓰러진 에이스를 전장으로 다시 불러낸다.',
  },
  {
    id: 'n_nova', name: '종말의 파동', el: 'neutral', type: 'spell', cost: 5, rarity: 'SR',
    motif: 'nova', spellFx: { kind: 'allEnemyDmg', tgt: 'none', value: 3 },
    desc: '모든 적 생물에게 3 피해를 줍니다.',
    flavor: '전장을 휩쓰는 순수한 마력의 폭풍.',
  },

  // ===================== 토큰 (수집 불가) =====================
  {
    id: 'tok_soul', name: '영혼 토큰', el: 'dark', type: 'creature', cost: 0, rarity: 'N', tier: 1, tribe: 'undead',
    atk: 1, hp: 1, skills: [], motif: 'token', tokenOnly: true,
    desc: '제물 소환에 사용할 수 있는 소환 토큰입니다.',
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
