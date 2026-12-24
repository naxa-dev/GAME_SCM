import type { CardDef, SkillId } from '../types';

/**
 * Every card exists in five grades. Grade 1 is the card exactly as written in cards.ts; each step up
 * is a little stronger. A graded card id is "<base id>~<grade>"; a plain id means grade 1, so decks,
 * enemy decks and old saves keep working untouched.
 */
export type Grade = 1 | 2 | 3 | 4 | 5;
export const GRADES: Grade[] = [1, 2, 3, 4, 5];
export const GRADE_NAMES: Record<Grade, string> = { 1: '일반', 2: '고급', 3: '희귀', 4: '영웅', 5: '전설' };

export function baseId(id: string): string {
  const i = id.indexOf('~');
  return i < 0 ? id : id.slice(0, i);
}

export function gradeOf(id: string): Grade {
  const i = id.indexOf('~');
  return i < 0 ? 1 : (Number(id.slice(i + 1)) as Grade);
}

export function withGrade(id: string, grade: Grade): string {
  return grade === 1 ? baseId(id) : `${baseId(id)}~${grade}`;
}

// index = grade - 1
const ATK_GAIN = [0, 0, 1, 1, 2];
const HP_GAIN = [0, 1, 1, 2, 2];
const ARRIVAL = [0, 0, 0, 1, 1];
/**
 * Balance stage 4: every grade step changes something on the card, and no 2-soul card turns into a 1-soul card
 * (that grade-3 cut made a fireball 4 damage for 1 soul and undid stage-1 cost fixes).
 * Spells and traps with a number: the number grows every step; a card costing 3 or more also costs 1 less at grade 4.
 */
const VALUE = [0, 1, 2, 3, 3];
const TRAP_VALUE = [0, 1, 2, 3, 4];
/** Spells with no number (draw, destroy, revive): heal for the own hero from grade 3 */
const FLAT_HEAL = [0, 0, 1, 2, 3];

/** Swaps only the primary scaled number in rules text without touching slot/turn/stack markers. */
function retell(desc: string, from: number, to: number): string {
  if (from === to) return desc;
  const after = new RegExp(`(^|[^+\\-\\d])${from}( 피해| 회복)`);
  if (after.test(desc)) return desc.replace(after, `$1${to}$2`);
  const before = new RegExp(
    `(피해 |공격력을 영구히 |공격력을 |공격력 -|공격력 \\+|공격력 |체력을 |체력 \\+|체력 |\\+)${from}(으로|로|을|를)?(?![\\d번중])`
  );
  return desc.replace(before, (_m, word: string, particle?: string) => {
    if (!particle) return `${word}${to}`;
    const numStr = String(to);
    if (particle === '으로' || particle === '로') {
      return `${word}${numStr}${/[1780]$/.test(numStr) ? '로' : '으로'}`;
    }
    if (particle === '을' || particle === '를') {
      return `${word}${numStr}${/[013678]$/.test(numStr) ? '을' : '를'}`;
    }
    return `${word}${numStr}${particle}`;
  });
}

function retellBuff(desc: string, atk0: number, hp0: number, atk1: number, hp1: number): string {
  if (atk0 === atk1 && hp0 === hp1) return desc;
  let out = desc;
  if (atk0 > 0 && hp0 > 0) {
    const pair = new RegExp(`\\+${atk0}/\\+${hp0}`);
    if (pair.test(out)) return out.replace(pair, `+${atk1}/+${hp1}`);
  }
  if (atk0 === 0 && hp0 > 0) {
    if (atk1 > 0 && out.includes(`체력 +${hp0}`)) {
      return out.replace(`체력 +${hp0}`, `+${atk1}/+${hp1}`);
    }
    if (hp1 !== hp0 && out.includes(`체력 +${hp0}`)) {
      return out.replace(`체력 +${hp0}`, `체력 +${hp1}`);
    }
  }
  if (hp0 === 0 && atk0 > 0) {
    if (hp1 > 0 && out.includes(`공격력 +${atk0}`)) {
      return out.replace(`공격력 +${atk0}`, `+${atk1}/+${hp1}`);
    }
    if (atk1 !== atk0 && out.includes(`공격력 +${atk0}`)) {
      return out.replace(`공격력 +${atk0}`, `공격력 +${atk1}`);
    }
  }
  if (atk0 > 0 && atk1 !== atk0) out = out.replace(`공격력 +${atk0}`, `공격력 +${atk1}`);
  if (hp0 > 0 && hp1 !== hp0) out = out.replace(`체력 +${hp0}`, `체력 +${hp1}`);
  return out;
}

function pickMythicSkill(base: CardDef): SkillId {
  const skills = base.skills ?? [];
  const candidatesByEl: Record<CardDef['el'], SkillId[]> = {
    fire: ['burn', 'charge', 'pierce', 'shield'],
    water: ['frostbite', 'regen', 'chivalry', 'shield'],
    forest: ['regen', 'thorns', 'pierce', 'growth'],
    light: ['shield', 'chivalry', 'rally', 'regen'],
    dark: base.tribe === 'undead' ? ['pierce', 'taunt', 'shield'] : ['lifesteal', 'pierce', 'shield'],
    neutral: ['charge', 'chivalry', 'pierce', 'shield'],
  };
  for (const sk of candidatesByEl[base.el]) {
    if (!skills.includes(sk)) return sk;
  }
  return !skills.includes('regen') ? 'regen' : !skills.includes('shield') ? 'shield' : 'chivalry';
}

const ARRIVAL_SCALES_KINDS = new Set([
  'dmgEnemyRandom',
  'dmgEnemyMaster',
  'healMaster',
  'healAllies',
  'dmgColFrontBurn',
  'dmgAdjColsBurn',
  'bahamutIgniteAll',
  'pikePushSide',
  'swapColDmgDraw',
  'krakenPullFront',
  'leviathanInvertDmg',
  'golemHealRoot',
  'treantHealRootAll',
  'cherubDischargeRay',
  'reaperColHarvest',
]);

export function gradeCard(base: CardDef, grade: Grade): CardDef {
  if (grade === 1) return base;
  const g = grade - 1;
  const c: CardDef = { ...base, id: withGrade(base.id, grade) };

  if (c.type === 'creature') {
    c.atk = (base.atk ?? 0) + ATK_GAIN[g];
    c.hp = (base.hp ?? 0) + HP_GAIN[g];
    const arrival = base.onSummon;
    if (arrival && arrival.scales !== false && ARRIVAL_SCALES_KINDS.has(arrival.kind) && ARRIVAL[g]) {
      c.onSummon = { ...arrival, value: arrival.value + ARRIVAL[g] };
      c.desc = retell(c.desc, arrival.value, c.onSummon.value);
      if (c.shortDesc) c.shortDesc = retell(c.shortDesc, arrival.value, c.onSummon.value);
    }
    if (grade === 5) {
      const skills = base.skills ?? [];
      const extra = pickMythicSkill(base);
      if (!skills.includes(extra)) c.skills = [...skills, extra];
    }
    return c;
  }

  if (c.type === 'land' && base.landFx) {
    const a0 = base.landFx.allyAtkBonus ?? 0;
    const h0 = base.landFx.allyHpBonus ?? 0;
    // Balance stage 4: +1 health at grades 2 and 4; grade 3 costs one less, or +1 health where the cost cannot drop;
    // +1 attack at grade 5 (grade 4 changed nothing before, and 망자의 묘지 was the same at grades 2-4)
    const l = { ...base.landFx };
    const floor = base.landFx.minCostFloor ?? 1;
    c.cost = Math.max(floor, base.cost - (grade >= 3 ? 1 : 0));
    const hpUp = (grade >= 2 ? 1 : 0) + (grade >= 4 ? 1 : 0) + (grade >= 3 && c.cost === base.cost ? 1 : 0);
    l.allyHpBonus = (l.allyHpBonus ?? 0) + hpUp;
    if (grade >= 5) l.allyAtkBonus = (l.allyAtkBonus ?? 0) + 1;
    c.landFx = l;
    const a1 = c.landFx.allyAtkBonus ?? 0;
    const h1 = c.landFx.allyHpBonus ?? 0;
    c.desc = retellBuff(c.desc, a0, h0, a1, h1);
    if (c.shortDesc) c.shortDesc = retellBuff(c.shortDesc, a0, h0, a1, h1);
    return c;
  }

  const flatSpellKinds = new Set([
    'destroy',
    'destroyUndeadDisc',
    'draw',
    'sacDrawRequiem',
    'reviveFromGrave',
    'abyssContract',
  ]);
  const flat =
    (base.spellFx !== undefined && flatSpellKinds.has(base.spellFx.kind)) ||
    (base.trapFx !== undefined && base.trapFx.value === undefined);

  const minFloor = base.spellFx?.minCostFloor ?? 1;

  if (flat) {
    // Cost −1 at grade 2 for cards costing 3 or more; a 2-soul card keeps its cost and the step gives what later ones give
    c.cost = Math.max(minFloor, base.cost - (grade >= 2 && base.cost >= 3 ? 1 : 0));
    const early = grade >= 2 && c.cost === base.cost ? 1 : 0;
    if (base.spellFx) {
      // No 3-card draw ever: higher grades heal the own hero instead
      const bonusHeal = FLAT_HEAL[g] + early;
      if (bonusHeal > 0) {
        c.spellFx = { ...base.spellFx, bonusHealMaster: bonusHeal };
        c.desc = `${c.desc} (내 주인공 체력 ${bonusHeal} 회복)`;
        if (c.shortDesc) c.shortDesc = `${c.shortDesc}·체력 ${bonusHeal} 회복`;
      }
    } else if (base.trapFx) {
      // Traps with no number (얼음·포자·거울) get one the engine reads (balance stage 4: it was shown but unused)
      const v = Math.max(0, g - 1) + early;
      if (v > 0) {
        c.trapFx = { ...base.trapFx, value: v };
        const more: Record<string, string> = {
          freezeNegatePull: `공격자에게 냉기 ${v} 피해`,
          freezeNegate: `공격자에게 냉기 ${v} 피해`,
          mirrorShieldReflect: `되돌리는 피해 +${v}`,
          sporeBloomSpawn: `가시덩굴수 +${v}/+${v}`,
        };
        const line = more[base.trapFx.kind];
        if (line) {
          c.desc = `${c.desc} (${line})`;
          if (c.shortDesc) c.shortDesc = `${c.shortDesc}·${line}`;
        }
      }
    }
    return c;
  }

  // Cards costing 3 or more cost one less from grade 4; cheaper ones keep their cost
  c.cost = Math.max(minFloor, base.cost - (grade >= 4 && base.cost >= 3 ? 1 : 0));

  if (base.spellFx) {
    const fx = { ...base.spellFx };
    if (
      fx.kind === 'buff' ||
      fx.kind === 'chargeAdvance' ||
      fx.kind === 'bloomGrowHeal' ||
      fx.kind === 'knightOathCol' ||
      fx.kind === 'formationCleanse'
    ) {
      const a0 = fx.atk ?? 0;
      const h0 = fx.hp ?? 0;
      fx.atk = a0 + (a0 ? (grade >= 4 ? 1 : 0) : 0);
      fx.hp = h0 + (h0 ? VALUE[g] : 0);
      c.desc = retellBuff(c.desc, a0, h0, fx.atk, fx.hp);
      if (c.shortDesc) c.shortDesc = retellBuff(c.shortDesc, a0, h0, fx.atk, fx.hp);
    } else if (fx.value !== undefined) {
      fx.value += VALUE[g];
      c.desc = retell(c.desc, base.spellFx.value!, fx.value);
      if (c.shortDesc) c.shortDesc = retell(c.shortDesc, base.spellFx.value!, fx.value);
      if (fx.kind === 'holyRayPurge') {
        const vsDark = Math.ceil(fx.value * 1.5);
        c.desc = c.desc.replace(/(어둠[^0-9]*?)\d+( 피해)/, `$1${vsDark}$2`);
        if (c.shortDesc) c.shortDesc = c.shortDesc.replace(/(어둠[^0-9]*?)\d+( 피해)/, `$1${vsDark}$2`);
      }
    }
    if (grade === 5 && fx.bonusHealMaster === undefined) {
      fx.bonusHealMaster = 1;
    }
    c.spellFx = fx;
  }
  if (base.trapFx && base.trapFx.value !== undefined) {
    const fromVal = base.trapFx.value;
    const toVal = fromVal + TRAP_VALUE[g];
    c.trapFx = { ...base.trapFx, value: toVal };
    c.desc = retell(c.desc, fromVal, toVal);
    if (c.shortDesc) c.shortDesc = retell(c.shortDesc, fromVal, toVal);
    if (base.trapFx.kind === 'barkHardenRoot') {
      c.desc = c.desc.replace(`체력 +${fromVal}`, `체력 +${toVal}`);
      if (c.shortDesc) c.shortDesc = c.shortDesc.replace(`체력 +${fromVal}`, `체력 +${toVal}`);
    }
  }
  return c;
}

/** Plain list of what this grade adds over grade 1, for the card detail. */
export function gradeGains(base: CardDef, graded: CardDef): string[] {
  const out: string[] = [];
  const add = (label: string, a = 0, b = 0) => {
    if (a !== b) out.push(`${label} ${b > a ? '+' : ''}${b - a}`);
  };
  add('공격력', base.atk, graded.atk);
  add('체력', base.hp, graded.hp);
  add('나올 때 효과', base.onSummon?.value, graded.onSummon?.value);
  add('효과', base.spellFx?.value ?? base.trapFx?.value, graded.spellFx?.value ?? graded.trapFx?.value);
  add('주인공 회복', base.spellFx?.bonusHealMaster, graded.spellFx?.bonusHealMaster);
  add('더하는 공격력', base.spellFx?.atk, graded.spellFx?.atk);
  add('더하는 체력', base.spellFx?.hp, graded.spellFx?.hp);
  add('더하는 공격력', base.landFx?.allyAtkBonus, graded.landFx?.allyAtkBonus);
  add('더하는 체력', base.landFx?.allyHpBonus, graded.landFx?.allyHpBonus);
  // A cheaper card reads as a gain in words, not as a minus sign
  if ((graded.cost ?? 0) < (base.cost ?? 0)) out.push(`내는 소울 ${base.cost - graded.cost} 줄어듦`);
  else add('내는 소울', base.cost, graded.cost);
  const gained = (graded.skills ?? []).filter(s => !(base.skills ?? []).includes(s));
  if (gained.length) {
    const names: Record<string, string> = {
      regen: '재생',
      shield: '보호막',
      chivalry: '기사도',
      burn: '화상',
      frostbite: '서리한기',
      growth: '성장',
      pierce: '관통',
      thorns: '반사',
      rally: '지휘',
      lifesteal: '흡혈',
      taunt: '도발',
      charge: '돌격',
      artillery: '포격',
      flank: '기습',
      root: '속박',
      deathrattle: '유언',
    };
    out.push(`새 능력: ${gained.map(s => names[s] ?? s).join(', ')}`);
  }
  return out;
}

/** Odds of each grade when a pack is opened. */
export const PACK_ODDS: Record<'basic' | 'royal', number[]> = {
  basic: [0.66, 0.22, 0.08, 0.03, 0.01],
  royal: [0.4, 0.32, 0.17, 0.08, 0.03],
};

export function rollGrade(odds: number[], rng: () => number, atLeast: Grade = 1): Grade {
  let roll = rng();
  for (const g of GRADES) {
    roll -= odds[g - 1];
    if (roll < 0) return Math.max(g, atLeast) as Grade;
  }
  return 5;
}
