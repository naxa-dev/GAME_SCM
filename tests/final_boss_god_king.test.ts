import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { STARTER_DECK } from '../src/data/stages';
import { getStageFor } from '../src/data/worldMap';
import { applyAction, BOSS_MOVE_TEXT, newGame } from '../src/engine/gameEngine';
import { createDefaultSave } from '../src/state/storage';

describe('Final Boss — 칠흑성좌의 신왕 & 일식신황 (Skills, UR Card & Runtime Assets)', () => {
  it('verifies all Final Boss sprites, _lv candle masks, card backdrop, arena scenes, and exclusive FX PNGs exist in public/assets', () => {
    const requiredAssets = [
      'public/assets/sprites/stag.png',
      'public/assets/sprites/stag_face.png',
      'public/assets/boss/stag.png',
      'public/assets/units/stag.png',
      'public/assets/units/stag_moves.png',
      'public/assets/battle/stag_idle.png',
      'public/assets/battle/stag_idle_lv.png',
      'public/assets/battle/stag_atk.png',
      'public/assets/battle/stag_atk_lv.png',
      'public/assets/battle/stag_hurt.png',
      'public/assets/battle/stag_hurt_lv.png',
      'public/assets/battle/stag_rage.png',
      'public/assets/battle/stag_rage_lv.png',
      'public/assets/battle/stag_fall.png',
      'public/assets/battle/stag_fall_lv.png',
      'public/assets/battle/stag_true_moves.png',
      'public/assets/battle/stag_true_moves_lv.png',
      'public/assets/cards/d_stag.png',
      'public/assets/scenes/b_stag_wide.png',
      'public/assets/scenes/b_stag_tall.png',
      'public/assets/fx/eclipse_slash.png',
      'public/assets/fx/star_pillar.png',
      'public/assets/fx/eclipse_seal.png',
      'public/assets/fx/soul_blast.png',
      'public/assets/fx/soul_puff.png',
      'public/assets/ui/foe_candle.png',
    ];
    for (const rel of requiredAssets) {
      expect(existsSync(resolve(process.cwd(), rel)), `Missing runtime asset: ${rel}`).toBe(true);
    }
  });

  it('upgrades collectible UR d_stag (칠흑성좌의 신왕) with shield, opposite-column eclipse pierce wave, grave guard revival & turn-start master heal', () => {
    const stagDef = getCard('d_stag');
    expect(stagDef.name).toBe('칠흑성좌의 신왕');
    expect(stagDef.atk).toBe(6);
    expect(stagDef.hp).toBe(8);
    expect(stagDef.skills).toEqual(['ranged', 'pierce', 'rally']);

    const deck0 = ['d_bone_pawn', 'd_reaper', 'd_stag', ...STARTER_DECK.slice(0, 21)];
    const deck1 = ['n_merc', 'n_scout', ...STARTER_DECK.slice(0, 22)];
    const { state } = newGame({
      players: [
        { name: 'Roan', masterId: 'roan', deck: deck0, noShuffle: true },
        { name: 'Foe', masterId: 'kain', deck: deck1, noShuffle: true },
      ],
      seed: 77,
      first: 1,
    });

    // Enemy places two creatures in column 0 (front slot 0 & back slot 3)
    state.p[1].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 3 });
    const foeFrontHpBefore = state.p[1].board[0]!.hp;
    const foeBackHpBefore = state.p[1].board[3]!.hp;
    applyAction(state, { type: 'endTurn' });

    // Player summons d_bone_pawn -> sacrifices for d_reaper -> sacrifices for d_stag in front slot 0!
    state.p[0].hp = 15;
    state.p[0].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1, sacrifices: [1] });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [1] });

    expect(state.p[0].board[0]?.cardId).toBe('d_stag');
    expect(state.p[0].board[0]?.shield).toBe(true);
    // Opposite column enemy creatures took 2 eclipse wave damage!
    expect(( state.p[1].board[0]?.hp ?? 0 )).toBeLessThan(foeFrontHpBefore);
    expect(( state.p[1].board[3]?.hp ?? 0 )).toBeLessThan(foeBackHpBefore);
    // Reanimated an ephemeral taunt undead/creature guard from grave!
    expect(state.p[0].board.some((u, idx) => idx !== 0 && u !== null && u.ephemeral)).toBe(true);

    // Next player turn start: d_stag heals summoner by +1 HP!
    applyAction(state, { type: 'endTurn' });
    applyAction(state, { type: 'endTurn' });
    expect(state.p[0].hp).toBeGreaterThanOrEqual(16);
  });

  it('executes Final Boss constellation Phase 2 awakening (일식신황) and all 3 signature telegraphed skills (eclipseCleave, astralSeal, eclipseApocalypse)', () => {
    const save = createDefaultSave();
    save.clearedStages.push('star_5');
    const normFinal = getStageFor(save, 'star_5', false)!;
    const hardFinal = getStageFor(save, 'star_5', true)!;
    expect(normFinal.name).toBe('칠흑성좌의 신왕');
    expect(hardFinal.name).toBe('칠흑성좌의 일식신황');
    expect(hardFinal.hp).toBeGreaterThan(normFinal.hp);

    const { state } = newGame({
      players: [
        { name: 'Roan', masterId: 'roan', deck: STARTER_DECK.slice(), hp: 30, noShuffle: true },
        { name: normFinal.name, masterId: 'nox', deck: STARTER_DECK.slice(), hp: 40, noShuffle: true },
      ],
      seed: 101,
      first: 0,
      terrain: 'constellation',
      isBossStage: true,
    });

    // Place two shielded player units in front row (slots 0 and 1)
    state.p[0].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    state.p[0].board[0]!.shield = true;
    state.p[0].board[0]!.hp = 6;
    state.p[0].board[0]!.maxHp = 6;
    state.p[0].board[1]!.hp = 6;
    state.p[0].board[1]!.maxHp = 6;

    // Trigger Phase 2 awakening by dropping boss to <= 50% HP and striking via endTurn / bossTurnEnd
    state.p[1].hp = 21;
    // Deal 2 damage to boss master slot via spell/attack or direct Phase 2 threshold check:
    state.p[0].board[0]!.sick = false;
    state.p[0].board[0]!.atkLeft = 1;
    state.p[0].board[0]!.skills.push('ranged');
    const hitEvs = applyAction(state, { type: 'attack', from: 0, to: state.p[1].masterSlot });
    expect(state.bossPhase2Triggered).toBe(true);
    expect(hitEvs.some(e => e.kind === 'bossPhase2')).toBe(true);
    expect(state.p[1].equipWardLeft).toBeGreaterThanOrEqual(4);

    // 1) Queue and fire `eclipseCleave` -> shatters shield in Phase 2 and cleaves the whole row!
    state.bossIntent = { kind: 'eclipseCleave', slots: [0, 1, 2], text: BOSS_MOVE_TEXT.eclipseCleave.warn, dmg: 4 };
    const evCleave = applyAction(state, { type: 'endTurn' });
    expect(evCleave.some(e => e.kind === 'bossStrike' && e.move === 'eclipseCleave')).toBe(true);
    expect(state.p[0].board[0]?.shield).toBe(false);
    expect(state.p[0].board[0]?.hp).toBe(2);

    // 2) Queue and fire `astralSeal` on boss's next turn start -> burns surviving units (balance: no freeze, see BALANCE.md)
    applyAction(state, { type: 'endTurn' }); // back to player turn
    state.p[0].board[0]!.hp = 6;
    state.p[0].board[1]!.hp = 6;
    state.bossIntent = { kind: 'astralSeal', slots: [0, 1], text: BOSS_MOVE_TEXT.astralSeal.warn, dmg: 3 };
    const evSeal = applyAction(state, { type: 'endTurn' });
    expect(evSeal.some(e => e.kind === 'bossStrike' && e.move === 'astralSeal')).toBe(true);
    expect(state.p[0].board[0]?.frozen).toBeFalsy();
    expect(state.p[0].board[0]?.burn).toBeGreaterThanOrEqual(1);

    // 3) Queue and fire `eclipseApocalypse` -> damages column and drains HP to boss (balance: no extra ward, see BALANCE.md)
    applyAction(state, { type: 'endTurn' });
    const wardBefore = state.p[1].equipWardLeft ?? 0;
    state.p[1].hp = 14;
    state.bossIntent = { kind: 'eclipseApocalypse', slots: [1, 4], text: BOSS_MOVE_TEXT.eclipseApocalypse.warn, dmg: 5 };
    const evApoc = applyAction(state, { type: 'endTurn' });
    expect(evApoc.some(e => e.kind === 'bossStrike' && e.move === 'eclipseApocalypse')).toBe(true);
    expect(state.p[1].equipWardLeft ?? 0).toBeLessThanOrEqual(wardBefore);
    expect(state.p[1].hp).toBeGreaterThan(14);
  });
});
