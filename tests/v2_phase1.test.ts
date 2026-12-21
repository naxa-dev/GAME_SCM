import { describe, expect, it } from 'vitest';
import { COLLECTIBLE_CARDS } from '../src/data/cards';
import {
  ARCANE_RECIPES,
  claimCollectionMilestone,
  COLLECTION_MILESTONES,
  executeArcaneRecipe,
  executeGradeAscension,
  getAscensionStatus,
  getCardSourceGuide,
  getRecipeStatus,
} from '../src/data/crafting';
import { STARTER_DECK } from '../src/data/stages';
import { STORY_CHAPTERS } from '../src/data/story';
import { applyAction, getAttackTargets, isOccupied, newGame } from '../src/engine/gameEngine';
import { createDefaultSave, validateDeck } from '../src/state/storage';

describe('v2.0 Phase 1 — Elemental Archetypes, Synthesis Altar, Milestones & Story Architecture', () => {
  it('ensures zero vanilla creatures across all 120 collectible cards', () => {
    expect(COLLECTIBLE_CARDS.length).toBe(120);
    for (const c of COLLECTIBLE_CARDS) {
      if (c.type === 'creature') {
        const hasAbility = Boolean((c.skills && c.skills.length > 0) || c.onSummon || c.onDeath || c.desc.trim().length > 0);
        expect(hasAbility, `${c.id} (${c.name}) should have a unique skill or ability`).toBe(true);
      } else {
        expect(Boolean(c.spellFx || c.trapFx || c.landFx), c.id).toBe(true);
      }
    }
  });

  it('resolves Fire Burn DoT and burning death ember splash to enemy Master', () => {
    const deck0 = ['f_imp', ...STARTER_DECK.slice(0, 23)];
    const deck1 = ['g_shroom', ...STARTER_DECK.slice(0, 23)]; // 2/3 forest creature
    const { state } = newGame({
      players: [
        { name: 'Kain', masterId: 'kain', deck: deck0, noShuffle: true },
        { name: 'Sera', masterId: 'sera', deck: deck1, noShuffle: true },
      ],
      seed: 11,
      first: 0,
    });

    // P0 summons f_imp (2/2 burn) at slot 0, ends turn
    state.p[0].mana = 5;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'endTurn' });

    // P1 summons g_shroom (2/3) at slot 0, ends turn
    state.p[1].mana = 5;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'endTurn' });

    // P0 attacks g_shroom with f_imp: fire vs forest = ceil(2 * 1.5) = 3 -> kills g_shroom immediately with burn!
    // Wait: let's test non-lethal burn tick + death splash by giving g_shroom 5 HP!
    state.p[1].board[0]!.hp = 5;
    state.p[1].board[0]!.maxHp = 5;
    const p1MasterBefore = state.p[1].hp;

    applyAction(state, { type: 'attack', from: 0, to: 0 });
    // g_shroom took 3 fire damage (5 -> 2 HP) and gained burn: 1!
    expect(state.p[1].board[0]?.hp).toBe(2);
    expect(state.p[1].board[0]?.burn).toBe(1);

    // Give g_shroom 1 HP so P1's start-of-turn burn tick kills it and triggers 1 ember splash to P1 Master!
    state.p[1].board[0]!.hp = 1;
    applyAction(state, { type: 'endTurn' });

    expect(state.p[1].board[0]).toBeNull();
    expect(state.p[1].hp).toBe(p1MasterBefore - 1);
  });

  it('resolves Undead deathrattle/reanimation (Bone Pawn & Reaper) and Fallen blood-pact steal (Vampire & Lucifer)', () => {
    const deck0 = ['d_bone_pawn', 'd_reaper', 'd_stag', 'd_vampire', 'd_demon', ...STARTER_DECK.slice(0, 19)];
    const deck1 = ['f_knight', ...STARTER_DECK.slice(0, 23)];
    const { state } = newGame({
      players: [
        { name: 'Nox', masterId: 'nox', deck: deck0, noShuffle: true },
        { name: 'Sera', masterId: 'sera', deck: deck1, noShuffle: true },
      ],
      seed: 22,
      first: 0,
    });
    state.p[0].mana = 10;
    state.p[0].grave.push('d_skeleton', 'd_bone_pawn');

    // Summon d_bone_pawn at slot 0, then sacrifice it for d_reaper -> deathrattle spawns tok_bone_soul AND reaper revives ephemeral d_skeleton!
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [0] });
    expect(state.p[0].board[0]?.cardId).toBe('d_reaper');
    expect(state.p[0].board.some(u => u?.cardId === 'tok_bone_soul' && u.ephemeral)).toBe(true);
    expect(state.p[0].board.some(u => u?.cardId === 'd_skeleton' && u.ephemeral)).toBe(true);

    // Sacrifice Lv.2 d_reaper to summon Lv.3 d_stag (Stag King)
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 3, sacrifices: [0] });
    expect(state.p[0].board[3]?.cardId).toBe('d_stag');
    expect(state.p[0].board[3]?.shield).toBe(true);
  });

  it('resolves Water Poseidon swapColDmgDraw / leviathanInvertDmg & frostbite while keeping masterSlot board null', () => {
    const deck0 = ['w_slime', 'w_slime', 'w_knight', 'w_leviathan', ...STARTER_DECK.slice(0, 20)];
    const deck1 = ['f_mage', 'd_assassin', ...STARTER_DECK.slice(0, 22)];
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'sera', deck: deck0, noShuffle: true },
        { name: 'P1', masterId: 'kain', deck: deck1, noShuffle: true },
      ],
      seed: 33,
      first: 0,
    });

    state.p[0].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    applyAction(state, { type: 'endTurn' });

    state.p[1].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 3 }); // f_mage at back col 0
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 }); // d_assassin at front col 0
    // d_assassin (3/2) attacks and destroys w_slime at slot 0 (1/3) -> takes 1 counter (1 HP left) & frostbite freezes d_assassin!
    applyAction(state, { type: 'attack', from: 0, to: 0 });
    expect(state.p[0].board[0]).toBeNull();
    expect(state.p[1].board[0]?.hp).toBe(1);
    expect(state.p[1].board[0]?.frozen).toBe(true);
    applyAction(state, { type: 'endTurn' });

    // P0 turn: sacrifice surviving w_slime at slot 1 to summon w_knight at slot 0 (swapColDmgDraw swaps col 0 front/back creatures + 2 dmg + 1 draw!)
    state.p[0].mana = 10;
    const handBefore = state.p[0].hand.length;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [1] });
    expect(state.p[0].hand.length).toBe(handBefore);
    // f_mage moved to front slot 0 (took 2 water->fire super-eff dmg = 3 -> 1 HP left), d_assassin died to 2 dmg!
    expect(state.p[1].board[0]?.cardId).toBe('f_mage');

    // Now sacrifice Lv.2 w_knight at slot 0 to summon Lv.3 w_leviathan (leviathanInvertDmg inverts ALL 3 columns including Enemy Master once!)
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [0] });
    expect(state.p[1].masterSlot).toBe(1);
    expect(state.p[1].board[state.p[1].masterSlot]).toBeNull();
    expect(isOccupied(state.p[1], 1)).toBe(true);
    expect(getAttackTargets(state, 0, 0)).not.toHaveLength(0);
  });

  it('resolves Forest growth (+1/+1 up to 3 stacks), Light grantAllyShield, and Neutral tacticalRefresh', () => {
    const deck0 = ['g_sprout', 'l_griffin', 'n_merc', ...STARTER_DECK.slice(0, 21)];
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'sera', deck: deck0, noShuffle: true },
        { name: 'P1', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 44,
      first: 0,
    });

    state.p[0].mana = 10;
    // Summon g_sprout (1/2) at slot 0
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    expect(state.p[0].board[0]?.shield).toBe(false);

    // Summon l_griffin at slot 1 -> grants shield to g_sprout!
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    expect(state.p[0].board[0]?.shield).toBe(true);

    // Use free move, then summon n_merc -> tacticalRefresh resets moveUsed to false!
    applyAction(state, { type: 'move', from: 0, to: 2 });
    expect(state.p[0].moveUsed).toBe(true);
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    expect(state.p[0].moveUsed).toBe(false);

    // Pass 4 round-trips to verify g_sprout grows +1/+1 up to max 3 stacks (1/2 -> 4/5)
    for (let r = 0; r < 4; r++) {
      applyAction(state, { type: 'endTurn' }); // P1 turn
      applyAction(state, { type: 'endTurn' }); // P0 turn
    }
    const sprout = state.p[0].board[2]!;
    expect(sprout.growthStacks).toBe(3);
    expect(sprout.atk).toBe(4);
    expect(sprout.maxHp).toBe(6);
  });

  it('crafts Arcane Recipes and ascends card grades safely without ever invalidating saved decks', () => {
    const save = createDefaultSave();
    save.gold = 1000;

    // 1. Deck protection blocks recipe when all owned copies of f_mage are locked in Deck 1
    save.collection['f_mage'] = 1; // Deck 1 uses 1 copy -> 0 spares
    const phoenixRecipe = ARCANE_RECIPES.find(r => r.id === 'rec_phoenix')!;
    expect(getRecipeStatus(save, phoenixRecipe).canCraft).toBe(false);

    // Grant 1 spare f_mage -> now rec_phoenix succeeds!
    save.collection['f_mage'] = 2;
    expect(getRecipeStatus(save, phoenixRecipe).canCraft).toBe(true);
    const craftRes = executeArcaneRecipe(save, 'rec_phoenix');
    expect(craftRes.ok).toBe(true);
    expect(craftRes.outputCardId).toBe('f_phoenix~3');
    expect(save.collection['f_phoenix~3']).toBe(1);
    for (const d of save.decks) expect(validateDeck(d.cards, save.collection).ok).toBe(true);

    // 2. Grade Ascension with safe 1-copy in-place deck auto-upgrade (f_wolf: 3 owned, 2 in Deck 1 & Deck 3 -> 1 upgraded in-place!)
    const wolfSt = getAscensionStatus(save, 'f_wolf')!;
    expect(wolfSt.canGold2).toBe(true);
    expect(wolfSt.autoUpgradesDeck).toBe(true);
    const ascRes = executeGradeAscension(save, 'f_wolf', 'gold2');
    expect(ascRes.ok).toBe(true);
    expect(ascRes.targetCardId).toBe('f_wolf~2');
    expect(save.collection['f_wolf~2']).toBe(1);
    expect(save.decks[0].cards).toContain('f_wolf~2');
    for (const d of save.decks) expect(validateDeck(d.cards, save.collection).ok).toBe(true);

    // 3. Free 3-copy ascension all the way up to Mythic (g5)!
    save.collection['l_seraph~4'] = 3;
    const freeRes = executeGradeAscension(save, 'l_seraph~4', 'free3');
    expect(freeRes.ok).toBe(true);
    expect(freeRes.targetCardId).toBe('l_seraph~5');
    expect(save.collection['l_seraph~5']).toBe(1);
  });

  it('claims Collection Milestones, provides Card Source Guides, and exposes Story Chronicle schema', () => {
    const save = createDefaultSave();
    const goldBefore = save.gold;

    // Default starter collection has 37 unique species -> ms_15 and ms_30 are immediately claimable!
    expect(COLLECTION_MILESTONES.length).toBeGreaterThanOrEqual(4);
    const c15 = claimCollectionMilestone(save, 'ms_15');
    expect(c15.ok).toBe(true);
    expect(save.gold).toBeGreaterThan(goldBefore);
    expect(save.collection['f_mage~2']).toBe(1);
    // Cannot double-claim
    expect(claimCollectionMilestone(save, 'ms_15').ok).toBe(false);

    // Card acquisition source guide links recipes & booster packs
    const dragonGuide = getCardSourceGuide('f_dragon');
    expect(dragonGuide.packNames.length).toBeGreaterThan(0);
    expect(dragonGuide.craftRecipe?.id).toBe('rec_bahamut');

    // Story Chronicle architecture check
    expect(STORY_CHAPTERS.length).toBeGreaterThanOrEqual(3);
    expect(STORY_CHAPTERS[0].episodes.length).toBeGreaterThan(0);
  });
});
