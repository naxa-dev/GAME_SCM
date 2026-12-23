import { describe, expect, it } from 'vitest';
import { chooseAiAction } from '../src/ai/aiPlayer';
import { COLLECTIBLE_CARDS, getCard } from '../src/data/cards';
import { DECK_SIZE, STAGES, STARTER_DECK } from '../src/data/stages';
import {
  applyAction,
  canSlotAttack,
  getAttackTargets,
  getCreaturePlayOptions,
  getEffectiveAtk,
  newGame,
} from '../src/engine/gameEngine';

describe('Soul Card Chronicle Engine', () => {
  it('has 120 collectible cards and valid 24-card decks for all stages', () => {
    expect(COLLECTIBLE_CARDS.length).toBe(120);
    expect(STARTER_DECK.length).toBe(DECK_SIZE);
    for (const st of STAGES) {
      expect(st.deck.length).toBe(DECK_SIZE);
      for (const id of st.deck) expect(getCard(id)).toBeDefined();
    }
  });

  // Balance stage 3 user decision: a Lv.3 (boss) needs sacrifices worth 3 — three Lv.1, or a Lv.2 (counts 2) and one more
  it('supports Lv.2 (1 sacrifice) and Lv.3 (3 sacrifices, a Lv.2 counting 2) summons', () => {
    const deck0 = ['f_imp', 'f_imp', 'f_knight', 'f_dragon', 'f_wolf', ...STARTER_DECK.slice(0, 19)];
    const { state } = newGame({
      players: [
        { name: 'P1', masterId: 'kain', deck: deck0, noShuffle: true },
        { name: 'P2', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 42,
      first: 0,
    });
    // Without souls to spare, a Lv.2 knight needs a creature on board
    state.p[0].mana = getCard('f_knight').cost + 1;
    expect(getCreaturePlayOptions(state, 0, 'f_knight').length).toBe(0);
    state.p[0].mana = 10;

    // Summon two Lv.1 imps at slot 0 and 1
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    expect(state.p[0].board[0]?.cardId).toBe('f_imp');
    expect(state.p[0].board[1]?.cardId).toBe('f_imp');

    // Now Lv.2 knight can sacrifice slot 0 or slot 1
    const lv2Opts = getCreaturePlayOptions(state, 0, 'f_knight').filter(o => o.sacrifices.length > 0);
    expect(lv2Opts.length).toBe(2);

    // Sacrifice slot 0 to summon f_knight
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [0] });
    expect(state.p[0].board[0]?.cardId).toBe('f_knight');
    expect(state.p[0].grave).toContain('f_imp');

    // Lv.3 dragon: the Lv.2 knight alone is no longer enough; the knight (2) with the imp (1) is
    const lv3Opts = getCreaturePlayOptions(state, 0, 'f_dragon');
    expect(lv3Opts.find(o => o.sacrifices.length === 1)).toBeUndefined();
    const knightAndImp = lv3Opts.find(o => o.sacrifices.length === 2 && o.sacrifices.includes(0) && o.sacrifices.includes(1));
    expect(knightAndImp).toBeDefined();

    applyAction(state, { type: 'playCreature', handIdx: 0, slot: knightAndImp!.slot, sacrifices: knightAndImp!.sacrifices });
    expect(state.p[0].board[knightAndImp!.slot]?.cardId).toBe('f_dragon');
    expect(state.p[0].board.filter(Boolean).length).toBe(1);
  });

  it('supports position swap (including swapping Master) and front-row protection', () => {
    const deck0 = ['f_imp', 'f_wolf', ...STARTER_DECK.slice(0, 22)];
    const { state } = newGame({
      players: [
        { name: 'P1', masterId: 'kain', deck: deck0, noShuffle: true },
        { name: 'P2', masterId: 'sera', deck: deck0, noShuffle: true },
      ],
      seed: 10,
      first: 0,
    });
    state.p[0].mana = 10;
    // Summon imp directly in front of Master (masterSlot = 4 -> front = 1)
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    // Master cannot attack while front slot 1 is blocked
    expect(canSlotAttack(state, 0, 4)).toBe(false);

    // Swap Master (4) with front slot (1)
    applyAction(state, { type: 'move', from: 4, to: 1 });
    expect(state.p[0].masterSlot).toBe(1);
    expect(state.p[0].board[4]?.cardId).toBe('f_imp');
    expect(state.p[0].board[1]).toBeNull();
    // Now Master is in front row and CAN attack!
    expect(canSlotAttack(state, 0, 1)).toBe(true);
    expect(getAttackTargets(state, 0, 1)).toContain(4); // enemy master at slot 4
  });

  it('triggers Traps (Mirror Reflect & Counter Spell) and Land overwrite correctly', () => {
    const deck0 = ['f_wolf', 'f_fireball', 'f_land', ...STARTER_DECK.slice(0, 21)];
    const deck1 = ['l_trap_mirror', 'w_trap_counter', 'w_land', ...STARTER_DECK.slice(0, 21)];
    const { state } = newGame({
      players: [
        { name: 'P1', masterId: 'kain', deck: deck0, noShuffle: true },
        { name: 'P2', masterId: 'sera', deck: deck1, noShuffle: true },
      ],
      seed: 7,
      first: 1,
    });
    state.p[1].mana = 10;
    // P2 sets Mirror Trap & Counter Spell Trap, and plays Water Land
    applyAction(state, { type: 'setTrap', handIdx: 0 });
    applyAction(state, { type: 'setTrap', handIdx: 0 });
    applyAction(state, { type: 'playLand', handIdx: 0 });
    expect(state.p[1].traps.length).toBe(2);
    expect(state.land?.cardId).toBe('w_land');

    // End P2 turn -> P1 turn
    applyAction(state, { type: 'endTurn' });
    state.p[0].mana = 10;

    // P1 summons Swift Wolf (3/2) and attacks P2 Master -> Mirror Trap triggers & reflects 3 dmg!
    // Sera's start HP is a balance number (stage 1: 32 → 30), so compare with what she started at
    const p2Hp = state.p[1].hp;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    const evAtk = applyAction(state, { type: 'attack', from: 0, to: 4 });
    expect(evAtk.some(e => e.kind === 'triggerTrap' && e.cardId === 'l_trap_mirror')).toBe(true);
    expect(state.p[0].board[0]).toBeNull(); // Wolf died from reflected damage!
    expect(state.p[1].hp).toBe(p2Hp); // P2 Master untouched

    // P1 casts Fireball -> Counter Spell triggers!
    const p1HpBefore = state.p[0].hp;
    const evSpell = applyAction(state, { type: 'playSpell', handIdx: 0, target: { side: 1, slot: 4 } });
    expect(evSpell.some(e => e.kind === 'triggerTrap' && e.cardId === 'w_trap_counter')).toBe(true);
    expect(state.p[1].hp).toBe(p2Hp); // Fireball countered
    expect(state.p[0].hp).toBe(p1HpBefore - 2); // P1 took 2 counter damage

    // P1 overwrites Water Land with Fire Land -> Fire creatures get +1 ATK / +1 HP
    applyAction(state, { type: 'playLand', handIdx: 0 });
    expect(state.land?.cardId).toBe('f_land');
    state.p[0].hand.push('f_imp');
    applyAction(state, { type: 'playCreature', handIdx: state.p[0].hand.length - 1, slot: 0 });
    expect(getEffectiveAtk(state, 0, 0)).toBe(3); // base 2 + fire land 1
  });

  it('activates Tribe synergies (Knight ATK+1, Beast Swift, Arcane spell bolt)', () => {
    const deck0 = ['n_merc', 'n_merc', 'f_imp', 'f_mage', 'f_fireball', ...STARTER_DECK.slice(0, 19)];
    const { state } = newGame({
      players: [
        { name: 'P1', masterId: 'kain', deck: deck0, noShuffle: true },
        { name: 'P2', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 99,
      first: 0,
    });
    state.p[0].mana = 10;
    // Summon two Knights (n_merc, base ATK 2) -> Knight synergy grants +1 ATK to both!
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    expect(getEffectiveAtk(state, 0, 0)).toBe(2);
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    expect(getEffectiveAtk(state, 0, 0)).toBe(3);
    expect(getEffectiveAtk(state, 0, 1)).toBe(3);

    // Summon two Arcane units (f_imp + f_mage) and cast Fireball -> Arcane synergy fires extra 2 dmg!
    const p2HpBefore = state.p[1].hp;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 2 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 3 });
    const ev = applyAction(state, { type: 'playSpell', handIdx: 0, target: { side: 1, slot: 4 } });
    expect(ev.some(e => e.kind === 'tribeSynergy' && e.tribe === 'arcane')).toBe(true);
    expect(state.p[1].hp).toBe(p2HpBefore - 5); // 3 fireball + 2 arcane synergy
  });

  it('completes full AI vs AI matches cleanly without hangs or errors', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const stageA = STAGES[seed];
      const stageB = STAGES[seed + 2];
      const { state } = newGame({
        players: [
          { name: stageA.name, masterId: stageA.masterId, deck: stageA.deck },
          { name: stageB.name, masterId: stageB.masterId, deck: stageB.deck },
        ],
        seed: seed * 101,
        first: (seed % 2) as 0 | 1,
      });

      let steps = 0;
      while (state.winner === null && steps < 400) {
        const diff = state.cur === 0 ? 'normal' : 'hard';
        const action = chooseAiAction(state, diff, () => 0.5);
        applyAction(state, action, true);
        steps++;
      }
      expect(state.winner).not.toBeNull();
      expect(steps).toBeLessThan(400);
    }
  });
});
