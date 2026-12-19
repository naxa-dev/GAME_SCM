import type { CardDef } from '../types';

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
const ATK = [0, 0, 1, 1, 2];
const HP = [0, 1, 1, 2, 2];
const ARRIVAL = [0, 0, 0, 1, 1];
const VALUE = [0, 1, 1, 2, 2];
const CHEAPER = [0, 0, 1, 1, 2];
const CHEAPER_FLAT = [0, 1, 1, 2, 2];

/** Swaps the number in the rules text where it describes the changed value. */
function retell(desc: string, from: number, to: number): string {
  if (from === to) return desc;
  const after = new RegExp(`${from}( 피해| 회복)`);
  const before = new RegExp(`(피해 |체력을 |체력 |HP |\\+|-)${from}(으로|로|을|를)?`);
  if (after.test(desc)) return desc.replace(after, `${to}$1`);
  return desc.replace(before, (_m, word: string, particle?: string) => {
    if (!particle) return `${word}${to}`;
    const numStr = String(to);
    if (particle === '으로' || particle === '로') {
      return `${word}${numStr}${/[036]$/.test(numStr) ? '으로' : '로'}`;
    }
    return `${word}${numStr}${/[2459]$/.test(numStr) ? '를' : '을'}`;
  });
}

/** "+2/+3", "공격력 +2, 체력 +2", "ATK +2", "HP +2": rewrites an attack and health bonus. */
function retellBonus(desc: string, atk: number, hp: number): string {
  if (/\+\d\/\+\d/.test(desc)) return desc.replace(/\+\d\/\+\d/, `+${atk}/+${hp}`);
  if (/공격력 \+\d, 체력 \+\d/.test(desc)) return desc.replace(/공격력 \+\d, 체력 \+\d/, `공격력 +${atk}, 체력 +${hp}`);
  return desc.replace(/(공격력|체력) \+\d/, atk && hp ? `공격력 +${atk}, 체력 +${hp}` : atk ? `공격력 +${atk}` : `체력 +${hp}`);
}

export function gradeCard(base: CardDef, grade: Grade): CardDef {
  if (grade === 1) return base;
  const g = grade - 1;
  const c: CardDef = { ...base, id: withGrade(base.id, grade) };

  if (c.type === 'creature') {
    c.atk = base.atk! + ATK[g];
    c.hp = base.hp! + HP[g];
    const arrival = base.onSummon;
    const scales = arrival && ['dmgEnemyRandom', 'dmgEnemyMaster', 'healMaster', 'healAllies'].includes(arrival.kind);
    if (scales && ARRIVAL[g]) {
      c.onSummon = { ...arrival, value: arrival.value + ARRIVAL[g] };
      c.desc = retell(c.desc, arrival.value, c.onSummon.value);
    }
    if (grade === 5) {
      const skills = base.skills ?? [];
      const extra = !skills.includes('regen') ? 'regen' : !skills.includes('shield') ? 'shield' : 'chivalry';
      if (!skills.includes(extra)) c.skills = [...skills, extra];
    }
    return c;
  }

  if (c.type === 'land' && base.landFx) {
    const l = { ...base.landFx };
    if (grade >= 3) l.allyHpBonus = (l.allyHpBonus ?? 0) + 1;
    if (grade >= 5) l.allyAtkBonus = (l.allyAtkBonus ?? 0) + 1;
    c.landFx = l;
    c.desc = retellBonus(c.desc, l.allyAtkBonus ?? 0, l.allyHpBonus ?? 0);
    c.cost = Math.max(1, base.cost - (grade >= 4 ? 2 : 1));
    return c;
  }

  const flat =
    (base.spellFx && ['destroy', 'draw', 'reviveFromGrave'].includes(base.spellFx.kind)) ||
    (base.trapFx && base.trapFx.value === undefined);
  c.cost = Math.max(1, base.cost - (flat ? CHEAPER_FLAT : CHEAPER)[g]);
  if (flat) {
    if (base.spellFx?.kind === 'draw' && c.cost === base.cost && grade >= 4) {
      const nextDraw = (base.spellFx.value ?? 2) + 1;
      c.spellFx = { ...base.spellFx, value: nextDraw };
      c.desc = base.desc.replace(`${base.spellFx.value ?? 2}장`, `${nextDraw}장`);
    }
    return c;
  }
  if (base.spellFx) {
    const fx = { ...base.spellFx };
    if (fx.kind === 'buff') {
      fx.atk = (fx.atk ?? 0) + (grade >= 4 ? 1 : 0);
      fx.hp = (fx.hp ?? 0) + VALUE[g];
      c.desc = retellBonus(c.desc, fx.atk, fx.hp);
    } else if (fx.value !== undefined) {
      c.desc = retell(c.desc, fx.value, fx.value + VALUE[g]);
      fx.value += VALUE[g];
      // "어둠 속성에 5 피해" states the damage after the 1.5x weakness bonus
      c.desc = c.desc.replace(/(속성에 )\d+( 피해)/, `$1${Math.ceil(fx.value * 1.5)}$2`);
    }
    c.spellFx = fx;
  }
  if (base.trapFx?.value !== undefined) {
    c.trapFx = { ...base.trapFx, value: base.trapFx.value + VALUE[g] };
    c.desc = retell(c.desc, base.trapFx.value, c.trapFx!.value!);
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
  add('더하는 공격력', base.spellFx?.atk, graded.spellFx?.atk);
  add('더하는 체력', base.spellFx?.hp, graded.spellFx?.hp);
  add('더하는 공격력', base.landFx?.allyAtkBonus, graded.landFx?.allyAtkBonus);
  add('더하는 체력', base.landFx?.allyHpBonus, graded.landFx?.allyHpBonus);
  add('소울', base.cost, graded.cost);
  const gained = (graded.skills ?? []).filter(s => !(base.skills ?? []).includes(s));
  if (gained.length) {
    const names: Record<string, string> = { regen: '재생', shield: '보호막', chivalry: '기사도', burn: '화상', frostbite: '서리한기', growth: '성장' };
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
