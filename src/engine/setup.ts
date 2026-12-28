/** Things that happen before the first turn: gate twists and changing the opening hand. */
import { createCreature, shuffle } from './gameEngine';
import { COLLECTIBLE_CARDS, getCard } from '../data/cards';
import { gradeOf, withGrade } from '../data/grades';
import type { GateTwist } from '../data/gates';
import type { GameState } from '../types';

/** The rival's health once the gate's rule is applied: the briefing shows this number, the fight starts with it */
export function twistHealth(hp: number, twist?: GateTwist): number {
  if (twist?.kind === 'quick') return Math.round(hp * 0.62);
  if (twist?.kind === 'giant') return Math.max(10, hp - 18);
  return hp;
}

export function applyTwist(st: GameState, twist?: GateTwist) {
  if (!twist) return;
  if (twist.kind === 'trap') st.p[1].traps.push({ uid: st.uid++, cardId: twist.cardId });
  else if (twist.kind === 'rich') {
    for (const p of st.p) p.manaBonus += 1;
    const now = st.p[st.cur];
    now.maxMana += 1;
    now.mana += 1;
  } else if (twist.kind === 'quick') {
    for (const p of st.p) p.hp = p.maxHp = twistHealth(p.maxHp, twist);
  } else if (twist.kind === 'hand') {
    for (const p of st.p) {
      p.handSize += 1;
      const card = p.deck.shift();
      if (card) p.hand.push(card);
    }
  } else {
    const side = twist.kind === 'ally' ? 0 : 1;
    const c = createCreature(st, twist.cardId, side);
    if (side === 0) {
      c.sick = false;
      c.atkLeft = 1;
    }
    st.p[side].board[1] = c;
    if (twist.kind === 'giant') st.p[1].hp = st.p[1].maxHp = twistHealth(st.p[1].maxHp, twist);
  }
}

/** Puts the chosen cards back, shuffles and draws as many again. Once, before anyone has moved. */
export function changeOpeningHand(st: GameState, side: 0 | 1, picks: number[]) {
  const P = st.p[side];
  const back = picks.map(i => P.hand[i]).filter(Boolean);
  if (!back.length) return;
  P.hand = P.hand.filter((_, i) => !picks.includes(i));
  // Draw first, then return, so the same cards do not come straight back
  P.hand.push(...P.deck.splice(0, back.length));
  P.deck.push(...back);
  shuffle(st, P.deck);
}

/**
 * A rival never brings a creature that looks exactly like themselves: such cards are swapped for another
 * creature of the same element and level (same grade), so the rival hero is always the one of a kind on the board.
 */
export function withoutLookalikes(deck: string[], heroSprite: string | undefined): string[] {
  if (!heroSprite) return deck;
  // The border sergeant got his own picture (12/26); his deck keeps the swap it was balanced with
  if (heroSprite === 'warden') heroSprite = 'knight';
  return deck.map(id => {
    const def = getCard(id);
    if (def.type !== 'creature' || def.motif !== heroSprite) return id;
    const fits = (c: (typeof COLLECTIBLE_CARDS)[number]) =>
      c.type === 'creature' && c.motif !== heroSprite && (c.tier ?? 1) === (def.tier ?? 1) && c.rarity !== 'UR';
    // Same element first (same star and cost before others); then the same cost from any element; then any creature of the same level
    // Same star and cost first, so the swap keeps the deck's shape and the star curve (balance stage 3)
    const tiers = [
      COLLECTIBLE_CARDS.filter(c => fits(c) && c.el === def.el && c.rarity === def.rarity && c.cost === def.cost),
      COLLECTIBLE_CARDS.filter(c => fits(c) && c.el === def.el && c.rarity === def.rarity),
      COLLECTIBLE_CARDS.filter(c => fits(c) && c.el === def.el),
      COLLECTIBLE_CARDS.filter(c => fits(c) && c.cost === def.cost),
      COLLECTIBLE_CARDS.filter(fits),
      COLLECTIBLE_CARDS.filter(c => c.type === 'creature' && c.motif !== heroSprite && (c.tier ?? 1) === (def.tier ?? 1)),
    ];
    const pool = tiers.find(t => t.length > 0) ?? [];
    const alt = pool.length ? pool[(def.cost + id.length) % pool.length] : null;
    return alt ? withGrade(alt.id, gradeOf(id)) : id;
  });
}
