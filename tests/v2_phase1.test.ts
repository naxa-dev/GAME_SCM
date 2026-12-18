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
  it('ensures zero vanilla creatures across all 60 collectible cards', () => {
    expect(COLLECTIBLE_CARDS.length).toBe(60);
    for (const c of COLLECTIBLE_CARDS) {
      if (c.type === 'creature') {
        const hasAbility = Boolean((c.skills && c.skills.length > 0) || c.onSummon);
        expect(hasAbility, `${c.id} (${c.name}) should have a unique skill or onSummon`).toBe(true);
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
    // g_shroom took 3 fire damage (5 -> 2 HP) and gained burn: 2!
    expect(state.p[1].board[0]?.hp).toBe(2);
    expect(state.p[1].board[0]?.burn).toBe(2);

    // Give g_shroom 1 HP so P1's start-of-turn burn tick kills it and triggers 1 ember splash to P1 Master!
    state.p[1].board[0]!.hp = 1;
    applyAction(state, { type: 'endTurn' });

    expect(state.p[1].board[0]).toBeNull();
    expect(state.p[1].hp).toBe(p1MasterBefore - 1);
  });

  it('resolves Undead summonSkeleton on Vampire & Lucifer with innate revive and clean grave', () => {
    const deck0 = ['d_bat', 'd_vampire', 'd_demon', ...STARTER_DECK.slice(0, 21)];
    const { state } = newGame({
      players: [
        { name: 'Nox', masterId: 'nox', deck: deck0, noShuffle: true },
        { name: 'Sera', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 22,
      first: 0,
    });
    state.p[0].mana = 10;

    // Summon d_bat at slot 0, then sacrifice it for d_vampire -> spawns 1 d_skeleton!
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [0] });
    expect(state.p[0].board[0]?.cardId).toBe('d_vampire');
    const skSlot = state.p[0].board.findIndex(u => u?.cardId === 'd_skeleton');
    expect(skSlot).toBeGreaterThanOrEqual(0);
    expect(state.p[0].board[skSlot]?.ephemeral).toBe(true);

    // Sacrifice Lv.2 d_vampire to summon Lv.3 d_demon (Lucifer) -> spawns 2 MORE d_skeletons!
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [0] });
    expect(state.p[0].board[0]?.cardId).toBe('d_demon');
    const totalSkeletons = state.p[0].board.filter(u => u?.cardId === 'd_skeleton').length;
    expect(totalSkeletons).toBe(3);
  });

  it('resolves Water Poseidon swapEnemyCol / swapEnemyRows & frostbite while keeping masterSlot board null', () => {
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

    // P0 summons two w_slimes (frostbite) at slots 0 and 1
    state.p[0].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    applyAction(state, { type: 'endTurn' });

    // P1 summons f_mage at slot 3 (back col 0) and swift d_assassin (3/2) at slot 1 (front col 1, guarding P1 Master at slot 4!)
    state.p[1].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 3 }); // f_mage at back col 0
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 }); // d_assassin at front col 1
    // d_assassin (3/2) attacks and destroys w_slime at slot 0 (1/3) -> takes 1 counter (1 HP left) & frostbite freezes d_assassin!
    applyAction(state, { type: 'attack', from: 1, to: 0 });
    expect(state.p[0].board[0]).toBeNull();
    expect(state.p[1].board[1]?.hp).toBe(1);
    expect(state.p[1].board[1]?.frozen).toBe(true);
    applyAction(state, { type: 'endTurn' });

    // P0 turn: sacrifice surviving w_slime at slot 1 to summon w_knight (swapEnemyCol on col 1!)
    // Before swap: P1 has d_assassin at slot 1 (front) and Master at slot 4 (back)!
    state.p[0].mana = 10;
    const handBefore = state.p[0].hand.length;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1, sacrifices: [1] });
    // w_knight costs 1 hand card and draws 1 -> hand count stays handBefore!
    expect(state.p[0].hand.length).toBe(handBefore);
    // P1 Master was pulled from back slot 4 into FRONT slot 1, and d_assassin pushed to back slot 4!
    expect(state.p[1].masterSlot).toBe(1);
    expect(state.p[1].board[state.p[1].masterSlot]).toBeNull();
    expect(state.p[1].board[4]?.cardId).toBe('d_assassin');

    // Now sacrifice Lv.2 w_knight at slot 1 to summon Lv.3 w_leviathan (swapEnemyRows across ALL 3 columns!)
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1, sacrifices: [1] });
    // Col 0 swapped: P1's f_mage moved from back slot 3 to front slot 0!
    // Col 1 swapped back: P1's Master moved from slot 1 to slot 4, d_assassin back to slot 1!
    expect(state.p[1].board[0]?.cardId).toBe('f_mage');
    expect(state.p[1].board[3]).toBeNull();
    expect(state.p[1].masterSlot).toBe(4);
    expect(state.p[1].board[state.p[1].masterSlot]).toBeNull();
    expect(isOccupied(state.p[1], 4)).toBe(true);
    expect(getAttackTargets(state, 0, 1)).not.toHaveLength(0);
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
    expect(sprout.maxHp).toBe(5);
  });

  it('crafts Arcane Recipes and ascends card grades safely without ever invalidating saved decks', () => {
    const save = createDefaultSave();
    save.gold = 1000;

    // 1. Deck protection blocks recipe when all owned copies of f_mage are locked in Deck 1
    const phoenixRecipe = ARCANE_RECIPES.find(r => r.id === 'rec_phoenix')!;
    expect(getRecipeStatus(save, phoenixRecipe).canCraft).toBe(false);

    // Grant 1 spare f_mage -> now rec_phoenix (f_imp spare 1 + f_mage spare 1 + 60G -> f_phoenix~3) succeeds!
    save.collection['f_mage'] = (save.collection['f_mage'] ?? 0) + 1;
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
