/**
 * Rival health in gates follows the player's hero (docs/BALANCE.md "주인공별 관문 보정").
 * Duels use the same hero numbers on both sides, so a hero strong against gate decks (Roan, Kain, Erin)
 * cannot be weakened without breaking duels; the gates adjust instead. Not used in free duels or the border (the tutorial).
 */
import type { MasterDef } from '../types';

export const HERO_GATE_HP: Record<MasterDef['id'], number> = {
  roan: 1.25,
  kain: 1.25,
  erin: 1.3,
  sera: 1,
  nox: 0.85,
  chloe: 0.85,
};

/** Black candle (and the tower, which plays like it): the hard AI widens the gap a little more. */
export const HERO_GATE_HP_HARD: Record<MasterDef['id'], number> = {
  roan: 1.4,
  kain: 1.25,
  // Erin's healing makes longer fights hers: more rival health did not lower her bosses (+50% left them at 65%)
  erin: 1.3,
  sera: 1,
  nox: 0.85,
  chloe: 0.85,
};

const factor = (hero: MasterDef['id'], hard: boolean) => (hard ? HERO_GATE_HP_HARD : HERO_GATE_HP)[hero] ?? 1;

/** The rival's health for this hero; normal-mode border gates keep their own (stageId 'border_n', hard = false). */
export function heroGateHp(hp: number, hero: MasterDef['id'], stageId?: string, hard = false): number {
  if (!hard && stageId?.startsWith('border_')) return hp;
  const k = factor(hero, hard);
  return k === 1 ? hp : Math.max(1, Math.round(hp * k));
}

/** A short line for the briefing when the hero changes the rival's health, or '' */
export function heroGateNote(hero: MasterDef['id'], heroName: string, stageId?: string, hard = false): string {
  if (!hard && stageId?.startsWith('border_')) return '';
  const k = factor(hero, hard);
  if (k === 1) return '';
  const pct = Math.round((k - 1) * 100);
  const last = heroName.charCodeAt(heroName.length - 1);
  const jong = last >= 0xac00 && last <= 0xd7a3 ? (last - 0xac00) % 28 : 0;
  // 으로 after a final consonant other than ㄹ (8), 로 otherwise
  return `${heroName}${jong !== 0 && jong !== 8 ? '으로' : '로'} 싸우면 상대 체력 ${pct > 0 ? '+' : ''}${pct}%`;
}
