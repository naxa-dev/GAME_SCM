/**
 * Today's Candle: one fight a day that is the same for everyone on that date.
 * The rival comes from a land the player has already reached, the hero is chosen for them,
 * and the day of the week sets the rule. Winning keeps a streak of days alive.
 */
import { openHeroes } from './heroes';
import { COLLECTIBLE_CARDS, MASTERS } from './cards';
import type { GateTwist } from './gates';
import { withGrade } from './grades';
import { getStageFor, isOnboardingFullyUnlocked, WORLD_REGIONS, type WorldStageDef } from './worldMap';
import { todayDateKey } from '../state/platformServices';
import type { MasterDef, SaveData } from '../types';

export interface DailyCandle {
  day: string;
  hero: MasterDef['id'];
  stage: WorldStageDef;
  ruleName: string;
  twist: GateTwist;
}

/** Sunday first, as Date.getDay() counts */
const WEEK_RULES: { name: string; twist: GateTwist }[] = [
  { name: '쉬어 가는 날', twist: { kind: 'ally', cardId: 'n_merc', text: '떠돌이 용병이 함께 싸워 줘요' } },
  { name: '함정의 날', twist: { kind: 'trap', cardId: 'f_trap_mine', text: '상대가 함정 하나를 미리 놓았어요' } },
  { name: '파수꾼의 날', twist: { kind: 'guard', cardId: 'n_merc', text: '상대의 생물 하나가 먼저 나와 있어요' } },
  { name: '넘치는 소울의 날', twist: { kind: 'rich', text: '둘 다 차례마다 소울을 하나 더 받아요' } },
  { name: '두둑한 손의 날', twist: { kind: 'hand', text: '둘 다 카드를 한 장 더 들고 싸워요' } },
  { name: '거인의 날', twist: { kind: 'giant', cardId: 'n_captain', text: '큰 생물이 먼저 나와 있어요. 대신 상대 체력이 낮아요' } },
  { name: '번개 승부의 날', twist: { kind: 'quick', text: '짧은 승부! 둘 다 체력이 낮아요' } },
];

/** Small, stable hash so a date always gives the same fight */
function hashDay(day: string): number {
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) {
    h ^= day.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function dailyCandleFor(save: SaveData, day: string): DailyCandle {
  const h = hashDay(day);
  const open = isOnboardingFullyUnlocked(save);
  const reached = WORLD_REGIONS.filter(r => r.id === 'reg_border' || (open && r.id !== 'reg_constellation'));
  const pool = reached
    .flatMap(r => r.stages)
    // Balance stage 3: no gate past 12 (the land's last rivals with a twist made a few days walls)
    .filter(s => s.nodeKind !== 'boss' && (open ? s.stageNo <= 12 : s.stageNo <= 4));
  const base = pool[h % pool.length];
  const stage = getStageFor(save, base.id, false) ?? base;
  const [y, m, d] = day.split('-').map(Number);
  const weekday = new Date(y, (m ?? 1) - 1, d ?? 1).getDay();
  const rule = WEEK_RULES[weekday];
  const twist: GateTwist =
    rule.twist.kind === 'trap' && stage.deck.length
      ? { ...rule.twist, cardId: stage.deck.find(id => id.includes('_trap')) ?? 'f_trap_mine' }
      : rule.twist;
  const heroes = openHeroes(save);
  return { day, hero: heroes[(h >>> 8) % heroes.length], stage, ruleName: rule.name, twist };
}

export const DAILY_REWARD = { gems: 80, gold: 150 };

/** Gems for a win that makes this streak day: 80 on the first day, 10 more each day up to 140 */
export function dailyGems(streakAfterWin: number): number {
  return DAILY_REWARD.gems + 10 * Math.min(6, Math.max(0, streakAfterWin - 1));
}

export function nextDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(y, m - 1, d + 1);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

/** Every third day in a row also gives a 고급 (grade 2) creature of the day's hero's element, every seventh a 희귀 one (balance stage 5: was 희귀/영웅) */
export function dailyStreakCard(hero: MasterDef['id'], day: string, grade: 2 | 3 = 2): string {
  const el = MASTERS[hero].el;
  const pool = COLLECTIBLE_CARDS.filter(c => c.el === el && c.type === 'creature' && c.rarity !== 'UR' && c.id !== 'd_stag');
  return withGrade(pool[hashDay(day + hero) % pool.length].id, grade);
}

export interface DailyCandleSave {
  /** Last day the candle was lit (won) */
  lastWonDay: string;
  streak: number;
  best: number;
  total: number;
}

export function previousDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(y, m - 1, d - 1);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

/** The streak as it stands today: it breaks once a whole day passes without a win */
export function liveStreak(save: SaveData, today: string): number {
  const c = save.dailyCandle;
  if (!c) return 0;
  return c.lastWonDay === today || c.lastWonDay === previousDay(today) ? c.streak : 0;
}

/** Today's candle is lit (a clock set back before the last win counts as lit too: nothing more to win yet) */
export function candleLitToday(save: SaveData, today: string): boolean {
  const last = save.dailyCandle?.lastWonDay ?? '';
  return last !== '' && last >= today;
}

/** How many missed days a relight can still cover */
export const RELIGHT_DAYS = 7;

/** The day a candle win counts for: a fight begun before midnight and won just after still lights its own day */
export function candleWinDay(startedDay: string, now: string): string {
  return now === startedDay || now === nextDay(startedDay) ? startedDay : now;
}

/** True when a prior daily candle streak (>= 1) broke due to missing 1+ days and can be rescued via rewarded ad. */
export function canRelightDailyCandle(save: SaveData, today: string = todayDateKey()): boolean {
  const c = save.dailyCandle;
  if (!c || c.streak <= 0 || !c.lastWonDay) return false;
  // Only a streak broken within the last week can be lit again
  let limit = previousDay(today);
  for (let i = 0; i < RELIGHT_DAYS; i++) limit = previousDay(limit);
  return c.lastWonDay < previousDay(today) && c.lastWonDay >= limit;
}

/** Restores a broken daily candle streak so winning today's candle continues the streak seamlessly. */
export function relightDailyCandle(save: SaveData, today: string = todayDateKey()): boolean {
  if (!canRelightDailyCandle(save, today)) return false;
  save.dailyCandle!.lastWonDay = previousDay(today);
  return true;
}

/** Records today's win once. Returns the rewards given, or null when today was already won. */
export function winDailyCandle(
  save: SaveData,
  today: string,
  hero: MasterDef['id']
): { gems: number; gold: number; cardId?: string; streak: number } | null {
  const c: DailyCandleSave = save.dailyCandle ?? { lastWonDay: '', streak: 0, best: 0, total: 0 };
  // Same day, or a clock turned back past the last win: nothing more to give
  if (c.lastWonDay && today <= c.lastWonDay) return null;
  c.streak = c.lastWonDay === previousDay(today) ? c.streak + 1 : 1;
  c.best = Math.max(c.best, c.streak);
  c.total += 1;
  c.lastWonDay = today;
  save.dailyCandle = c;
  const gems = dailyGems(c.streak);
  save.gems = (save.gems ?? 0) + gems;
  save.gold += DAILY_REWARD.gold;
  // Every third day an uncommon (g2) card; every seventh day a rare (g3) one instead
  const cardId =
    c.streak % 7 === 0
      ? dailyStreakCard(hero, today, 3)
      : c.streak % 3 === 0
        ? dailyStreakCard(hero, today)
        : undefined;
  return { gems, gold: DAILY_REWARD.gold, cardId, streak: c.streak };
}

/** What winning on the next day in the streak would add, in a few words */
export function nextStreakGift(streakAfterWin: number): string {
  if (streakAfterWin % 7 === 0) return '희귀 카드';
  if (streakAfterWin % 3 === 0) return '고급 카드';
  const toRare = 3 - (streakAfterWin % 3);
  const toHero = 7 - (streakAfterWin % 7);
  return toHero <= toRare ? `${streakAfterWin + toHero}일째에 희귀 카드` : `${streakAfterWin + toRare}일째에 고급 카드`;
}
