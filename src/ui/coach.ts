import { getCard } from '../data/cards';
import { canSlotAttack, getAttackTargets, getCreaturePlayOptions, getMasterSkillTargets, getUltimateTargets, getValidMoves, isOccupied, legalActions, previewAttack } from '../engine/gameEngine';
import type { Action, GameState } from '../types';

/**
 * The pointing hand of the first battles (12/28). People skip stories and do not read a line of text, so the first turn is taught
 * by doing: a hand drags from the card to the tile, and the fight waits until a creature is out and a blow has been struck.
 */
export type CoachKey = 'summon' | 'attack' | 'end' | 'sac' | 'move' | 'ult' | 'skill';
export type CoachSpot = { hand: number } | { side: 0 | 1; slot: number } | { act: 'endTurn' | 'toggleUlt' | 'toggleSkill' };
export interface CoachStep {
  key: CoachKey;
  /** The fight waits for this one */
  forced: boolean;
  /** One spot is a tap, two are a drag from the first to the second */
  path: CoachSpot[];
  text: string;
}
export interface CoachView {
  done: Record<string, boolean>;
  /** Lessons the player has walked past this turn */
  passed: ReadonlySet<string>;
  /** Gate 1 makes the first two moves a must; moving and the hero skill wait for gate 2 */
  gate: number;
  /** The player has done nothing for a while: show any good move again */
  idle: boolean;
  /** What is picked right now */
  hand: number | null;
  unit: number | null;
  ultPicked: boolean;
  skillPicked: boolean;
}

/** A small creature that can be played now, and the front tile for it (the hero's own lane is kept open so the hero can strike too) */
function summonMove(st: GameState, picked: number | null): { hand: number; slot: number } | null {
  const me = st.p[0];
  const fits = me.hand
    .map((id, hand) => ({ id, hand }))
    .filter(({ id }) => getCard(id).type === 'creature' && (getCard(id).tier ?? 1) === 1)
    .map(({ id, hand }) => ({ hand, slots: legalSlots(st, hand, id) }))
    .filter(x => x.slots.length);
  const one = fits.find(x => x.hand === picked) ?? fits[0];
  if (!one) return null;
  const ahead = me.masterSlot - 3;
  const cost = (s: number) => (s >= 3 ? 10 : 0) + (s === ahead ? 5 : 0) + Math.abs(s - 1);
  return { hand: one.hand, slot: one.slots.slice().sort((a, b) => cost(a) - cost(b))[0] };
}

function legalSlots(st: GameState, hand: number, id: string): number[] {
  if (!legalActions(st, false).some(a => a.type === 'playCreature' && a.handIdx === hand)) return [];
  return getCreaturePlayOptions(st, 0, id).filter(o => !o.sacrifices.length).map(o => o.slot);
}

/** The best blow to show: one that kills, else one the attacker lives through; never one that only costs the attacker */
function attackMove(st: GameState, picked: number | null): { from: number; to: number } | null {
  const me = st.p[0];
  let best: { from: number; to: number; worth: number } | null = null;
  for (let from = 0; from < 6; from++) {
    if (!canSlotAttack(st, 0, from)) continue;
    const life = from === me.masterSlot ? me.hp : me.board[from]?.hp ?? 0;
    for (const to of getAttackTargets(st, 0, from)) {
      const hit = previewAttack(st, 0, from, to);
      const foe = to === st.p[1].masterSlot ? st.p[1].hp : st.p[1].board[to]?.hp ?? 0;
      const kills = !hit.shield && hit.dmg >= foe;
      if (hit.counter >= life && !kills) continue;
      const worth = (kills ? 20 : 0) + hit.dmg - hit.counter + (from === me.masterSlot ? 0 : 3) + (from === picked ? 50 : 0);
      if (!best || worth > best.worth) best = { from, to, worth };
    }
  }
  return best;
}

/** What the hand should point at now, or nothing. Every step is built from a move the rules allow, so it can never lock the fight. */
export function coachStep(st: GameState, v: CoachView): CoachStep | null {
  if (st.winner !== null || st.cur !== 0) return null;
  const { done } = v;
  const me = st.p[0];
  const wants = (k: CoachKey) => !done[k] && !v.passed.has(k);
  const mine = (slot: number): CoachSpot => ({ side: 0, slot });

  if (v.ultPicked) {
    if (done.ult) return null;
    const at = getUltimateTargets(st, 0)[0];
    return at && at.side === 1 ? { key: 'ult', forced: false, path: [at], text: '적을 누르세요' } : { key: 'ult', forced: false, path: [{ act: 'toggleUlt' }], text: '한 번 더 누르면 써요' };
  }
  if (v.skillPicked) return null;

  const summon = (forced: boolean): CoachStep | null => {
    const m = summonMove(st, v.hand);
    if (!m) return null;
    return m.hand === v.hand
      ? { key: 'summon', forced, path: [mine(m.slot)], text: '이 칸을 누르세요' }
      : { key: 'summon', forced, path: [{ hand: m.hand }, mine(m.slot)], text: '카드를 여기로 끌어요' };
  };
  const attack = (forced: boolean): CoachStep | null => {
    const m = attackMove(st, v.unit);
    if (!m) return null;
    const foe: CoachSpot = { side: 1, slot: m.to };
    return m.from === v.unit ? { key: 'attack', forced, path: [foe], text: '적을 누르세요' } : { key: 'attack', forced, path: [mine(m.from), foe], text: '적에게 끌면 공격!' };
  };

  if (!done.summon) {
    const s = summon(v.gate === 1);
    if (s) return s;
  }
  if (!done.attack) {
    const s = attack(v.gate === 1);
    if (s) return s;
  }
  if (wants('ult') && v.hand === null && v.unit === null && getUltimateTargets(st, 0).length && (me.board.some(Boolean) || me.masterId === 'kain' || me.masterId === 'nox'))
    return { key: 'ult', forced: false, path: [{ act: 'toggleUlt' }], text: '결전 기술이 다 찼어요!' };
  if (wants('sac') && v.unit === null) {
    const a = legalActions(st, false).find(x => x.type === 'playCreature' && x.sacrifices?.length === 1 && (getCard(me.hand[x.handIdx]).tier ?? 1) === 2 && (v.hand === null || v.hand === x.handIdx));
    if (a?.type === 'playCreature') {
      const to = mine(a.sacrifices![0]);
      return a.handIdx === v.hand
        ? { key: 'sac', forced: false, path: [to], text: '바칠 생물을 누르세요' }
        : { key: 'sac', forced: false, path: [{ hand: a.handIdx }, to], text: '내 생물을 바치면 더 강한 생물이 나와요' };
    }
  }
  if (v.gate >= 2 && wants('move') && v.hand === null) {
    const m = getValidMoves(st, 0).find(x => x.from !== me.masterSlot && isOccupied(st.p[0], x.from) && !isOccupied(st.p[0], x.to) && (v.unit === null || v.unit === x.from));
    if (m) return v.unit === m.from ? { key: 'move', forced: false, path: [mine(m.to)], text: '여기로 옮겨요' } : { key: 'move', forced: false, path: [mine(m.from)], text: '눌러서 자리를 옮길 수 있어요' };
  }
  const canPlay = legalActions(st, false).some(a => a.type !== 'endTurn' && a.type !== 'attack' && a.type !== 'masterSkill' && a.type !== 'masterUltimate');
  const canHit = [0, 1, 2, 3, 4, 5].some(s => canSlotAttack(st, 0, s));
  if (v.gate >= 2 && wants('skill') && !canPlay && v.hand === null && v.unit === null && me.board.some(Boolean) && getMasterSkillTargets(st, 0).length)
    return { key: 'skill', forced: false, path: [{ act: 'toggleSkill' }], text: '남은 소울로 주인공 기술!' };
  const free = v.hand === null && v.unit === null;
  if (free && !canPlay && !canHit && (wants('end') || v.idle)) return { key: 'end', forced: false, path: [{ act: 'endTurn' }], text: '다 했으면 끝내기' };
  if (v.idle) return summon(false) ?? attack(false) ?? (free ? { key: 'end', forced: false, path: [{ act: 'endTurn' }], text: '다 했으면 끝내기' } : null);
  return null;
}

/** While a must-do step waits, only moves that would leave it undone are held back */
export function coachBlocks(step: CoachStep | null, action: Action): boolean {
  if (!step?.forced) return false;
  if (action.type === 'playCreature' || action.type === 'attack') return false;
  return step.key === 'summon' || action.type === 'endTurn';
}

const HAND = ['....##......', '...#oo#.....', '...#oo#.....', '...#oo#.....', '...#oo###...', '...#oo#oo##.', '.###oo#oo#o#', '#oo#ooooooo#', '#oooooooooo#', '.#ooooooooo#', '.#ooooooooo#', '..#ooooooo#.', '..#ooooooo#.', '..#########.'];
export const HAND_SVG = `<svg viewBox="0 0 12 14" width="48" height="56" shape-rendering="crispEdges" aria-hidden="true">${HAND.map((row, y) => [...row].map((c, x) => (c === '.' ? '' : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c === '#' ? '#1a1426' : '#fff4dc'}"/>`)).join('')).join('')}</svg>`;

type Box = { x: number; y: number; w: number; h: number };
/** Draws the hand, its words and (for a must-do step) the dark with holes over the two spots. Takes no taps itself. */
export class CoachLayer {
  private el: HTMLElement;
  private shown = '';
  constructor(host: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'bt-coach';
    host.appendChild(this.el);
  }

  show(step: CoachStep | null, at: (s: CoachSpot) => (Box & { px: number; py: number }) | null, size: { w: number; h: number }) {
    const spots = step ? step.path.map(at) : [];
    if (!step || spots.some(s => !s)) return this.hide();
    const [a, b] = spots as (Box & { px: number; py: number })[];
    const end = b ?? a;
    const sig = JSON.stringify([step.key, step.text, step.forced, spots.map(s => [Math.round(s!.px / 3), Math.round(s!.py / 3)]), size.w, size.h]);
    if (sig === this.shown) return;
    this.shown = sig;
    const hole = (r: Box) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}z`;
    const dark = step.forced ? `<svg class="co-dark" width="${size.w}" height="${size.h}" aria-hidden="true"><path fill-rule="evenodd" d="M0 0H${size.w}V${size.h}H0z${[a, b].filter(Boolean).map(hole).join('')}"/></svg>` : '';
    const rings = [a, b].filter(Boolean).map(r => `<i class="co-ring" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></i>`).join('');
    // The words stand above the last spot, or under it when there is no room, and stay whole on the screen
    const up = end.y > 150;
    this.el.innerHTML = `${dark}${rings}<b class="co-say" role="status">${step.text}</b><span class="co-hand ${b ? 'is-drag' : 'is-tap'}" style="--ax:${a.px}px;--ay:${a.py}px;--bx:${end.px}px;--by:${end.py}px">${HAND_SVG}</span>`;
    const say = this.el.querySelector<HTMLElement>('.co-say')!;
    const half = say.offsetWidth / 2 + 8;
    say.style.left = `${Math.min(size.w - half, Math.max(half, end.x + end.w / 2))}px`;
    say.style.top = up ? `${end.y - say.offsetHeight - 10}px` : `${end.y + end.h + 58}px`;
  }

  hide() {
    if (!this.shown) return;
    this.shown = '';
    this.el.innerHTML = '';
  }

  /** The player tried something else first: the hand jumps, so the eye finds it */
  nudge() {
    this.el.classList.remove('is-nudge');
    void this.el.offsetWidth;
    this.el.classList.add('is-nudge');
  }
}
