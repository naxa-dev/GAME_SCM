import { describe, expect, it } from 'vitest';
import { chooseAiAction } from '../src/ai/aiPlayer';
import { STARTER_DECK } from '../src/data/stages';
import { applyAction, getRoundNo, newGame, RULES } from '../src/engine/gameEngine';

describe('v3.0 Round 2 — Round-Aligned Overheat/Judgment, Overheat Death Guard, Constellation Log, Boss Phase 2 AI', () => {
  it('triggers overheat at actual UI Round 28 (turnNo >= 55) and fair judgment after both sides finish Round 35 (turnNo >= 70)', () => {
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
        { name: 'P1', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 2026,
      first: 0,
    });

    // The round before overheat: ending P0's turn reaches P1's half of that round -> MUST NOT trigger overheat yet!
    state.turnNo = (RULES.overheatTurn - 1) * 2 - 1;
    state.cur = 0;
    const p1HpRound27 = state.p[1].hp;
    const ev27 = applyAction(state, { type: 'endTurn' });
    expect(getRoundNo(state.turnNo)).toBe(RULES.overheatTurn - 1);
    expect(ev27.some(e => e.kind === 'collapse')).toBe(false);
    expect(state.p[1].hp).toBe(p1HpRound27);

    // Ending turn from 54 reaches turnNo 55 (Round 28 P0) -> MUST trigger Overheat (-1 HP)!
    const p0HpBeforeOverheat = state.p[0].hp;
    const ev28a = applyAction(state, { type: 'endTurn' });
    expect(state.turnNo).toBe(RULES.overheatTurn * 2 - 1);
    expect(getRoundNo(state.turnNo)).toBe(RULES.overheatTurn);
    expect(ev28a.some(e => e.kind === 'collapse' && e.side === 0 && e.amount === 1)).toBe(true);
    expect(state.p[0].hp).toBe(p0HpBeforeOverheat - 1);

    // Ending turn from 55 reaches turnNo 56 (Round 28 P1) -> P1 also takes Overheat (-1 HP)!
    const p1HpBeforeOverheat = state.p[1].hp;
    const ev28b = applyAction(state, { type: 'endTurn' });
    expect(state.turnNo).toBe(RULES.overheatTurn * 2);
    expect(getRoundNo(state.turnNo)).toBe(RULES.overheatTurn);
    expect(ev28b.some(e => e.kind === 'collapse' && e.side === 1 && e.amount === 1)).toBe(true);
    expect(state.p[1].hp).toBe(p1HpBeforeOverheat - 1);

    // At turnNo 69 (Round 35 P0), ending turn does NOT prematurely finish the match -> gives P1 their 35th turn!
    state.turnNo = 69;
    state.cur = 0;
    state.p[0].hp = 24;
    state.p[0].maxHp = 30; // 80%
    state.p[1].hp = 16;
    state.p[1].maxHp = 32; // 50%
    applyAction(state, { type: 'endTurn' });
    expect(state.turnNo).toBe(70);
    expect(state.cur).toBe(1);
    expect(state.winner).toBeNull();

    // After P1 finishes Round 35 (turnNo 70), ending turn resolves winner by HP% ratio
    const evEnd = applyAction(state, { type: 'endTurn' });
    expect(state.winner).toBe(0);
    expect(evEnd.some(e => e.kind === 'win' && e.winner === 0)).toBe(true);
  });

  it('prevents 0-HP Master from being revived by startTurnMasterHeal Land after fatal first-round Overheat', () => {
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
        { name: 'P1', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 303,
      first: 0,
    });

    // Give P1 Sanctuary land (startTurnMasterHeal: 2) and 1 HP right before Round 28 Overheat starts!
    state.land = { cardId: 'l_land', owner: 1 };
    state.p[1].hp = 1;
    state.turnNo = RULES.overheatTurn * 2 - 1;
    state.cur = 0;

    const evs = applyAction(state, { type: 'endTurn' });
    expect(evs.some(e => e.kind === 'collapse' && e.side === 1)).toBe(true);
    expect(evs.some(e => e.kind === 'heal' && e.side === 1)).toBe(false);
    expect(state.p[1].hp).toBe(0);
    expect(state.winner).toBe(0);
  });

  it('emits terrainFx guidance event on Turn 1 for constellation terrain', () => {
    const { state, events } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
        { name: 'Stag', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 404,
      first: 0,
      terrain: 'constellation',
    });
    expect(state.p[0].mana).toBe(2);
    expect(events.some(e => e.kind === 'terrainFx' && e.terrain === 'constellation')).toBe(true);
  });

  it('enhances Boss Phase 2 AI aggression (Master Skill priority & direct Master/ace focus) and formats Phase 2 ATK banner', () => {
    const bossDeck = ['f_dragon', 'f_knight', 'f_fireball', 'f_imp', ...STARTER_DECK.slice(0, 20)];
    const { state } = newGame({
      players: [
        { name: 'Player', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
        { name: 'Boss', masterId: 'kain', deck: bossDeck, hp: 30, noShuffle: true },
      ],
      seed: 505,
      first: 0,
      terrain: 'fire',
      isBossStage: true,
    });

    // Trigger Boss Phase 2 via Fireball when boss HP drops <= 50%
    state.p[0].hand[0] = 'f_fireball';
    state.p[0].mana = 5;
    state.p[1].hp = 17;
    const phase2Evs = applyAction(state, { type: 'playSpell', handIdx: 0, target: { side: 1, slot: 4 } });
    const p2Banner = phase2Evs.find(e => e.kind === 'bossPhase2');
    expect(state.bossPhase2Triggered).toBe(true);
    expect(p2Banner?.kind === 'bossPhase2' && p2Banner.text).toContain('공격력 +1');

    // Now on Boss turn in Phase 2, AI has mana for Kain's Master Skill (cost 2) and clear direct board
    state.cur = 1;
    state.p[1].mana = 2;
    state.p[1].hand = [];
    state.p[1].board = [null, null, null, null, null, null];
    state.p[1].skillUsed = false;
    state.p[1].ultUsed = true; // the once-a-battle move is checked on its own; here only the skill is weighed
    state.p[1].masterAtkLeft = 0; // force choosing between masterSkill vs endTurn/move
    state.p[0].board = [null, null, null, null, null, null];

    const chosenEasy = chooseAiAction(state, 'easy', () => 0.1);
    expect(chosenEasy.type).toBe('masterSkill');

    const chosenHard = chooseAiAction(state, 'hard', () => 0.5);
    expect(chosenHard.type).toBe('masterSkill');
  });
});
