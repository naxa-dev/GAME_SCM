import { describe, expect, it } from 'vitest';
import {
  autoPickRandomCraft3,
  CRAFT_PITY_LIMIT,
  executeBulkSellDuplicates,
  executeRandomCraft3,
  previewBulkSellDuplicates,
  previewRandomCraft3,
} from '../src/data/crafting';
import {
  resolveMasterEquipBonus,
} from '../src/data/equipment';
import { gradeOf } from '../src/data/grades';
import { STARTER_DECK } from '../src/data/stages';
import { applyAction, getEffectiveMasterSkillCost, newGame, RULES } from '../src/engine/gameEngine';
import {
  exportVerifiedBackupCode,
  importVerifiedBackupCode,
  verifySaveChecksum,
} from '../src/state/platformServices';
import {
  claimAttendanceToday,
  claimMissionReward,
  createDefaultSave,
  executeGemSummon,
  getGemSummonOddsDisclosure,
  grantCardsToSave,
  isCardDiscovered,
  toggleCardLock,
  upgradeDeckToBestGrades,
  UR_PITY_LIMIT,
  validateDeck,
} from '../src/state/storage';
import { renderMysteryCardHtml } from '../src/ui/cardHtml';
import { getCard } from '../src/data/cards';

describe('v3.0 Phase 1 — Variable Deck, Deck-Out & Turn 35 Judgment, Master 3-Slot Equip, ? Mystery Seal, 3-Card Random Craft & Sell, Gem Sanctum', () => {
  it('validates variable 20~30 card decks, max 1 Mythic (g5) per species, and max 1 innate UR per species', () => {
    const save = createDefaultSave();
    // 20-card slim deck is valid
    const slim20 = STARTER_DECK.slice(0, 20);
    expect(validateDeck(slim20, save.collection).ok).toBe(true);

    // 19-card deck is rejected
    expect(validateDeck(STARTER_DECK.slice(0, 19), save.collection).ok).toBe(false);

    // Grant extra cards not in STARTER_DECK to build a valid 30-card thick deck
    const extra = ['w_slime', 'w_slime', 'g_sprout', 'g_sprout', 'd_bat', 'd_bat'];
    for (const id of extra) save.collection[id] = Math.max(3, save.collection[id] ?? 0);
    const thick30 = [...STARTER_DECK, ...extra];
    expect(thick30.length).toBe(30);
    expect(validateDeck(thick30, save.collection).ok).toBe(true);
    expect(validateDeck([...thick30, 'w_slime'], save.collection).ok).toBe(false);

    // Multiple g5 Mythics of DIFFERENT species are allowed, but 2 g5 of the SAME species are rejected!
    save.collection['f_wolf~5'] = 2;
    save.collection['f_imp~5'] = 1;
    const twoDiffMythics = ['f_wolf~5', 'f_imp~5', ...STARTER_DECK.slice(4, 22)];
    expect(validateDeck(twoDiffMythics, save.collection).ok).toBe(true);

    const twoSameMythics = ['f_wolf~5', 'f_wolf~5', ...STARTER_DECK.slice(4, 22)];
    const sameMythicCheck = validateDeck(twoSameMythics, save.collection);
    expect(sameMythicCheck.ok).toBe(false);
    expect(sameMythicCheck.reason).toContain('전설');

    // upgradeDeckToBestGrades never puts more than 1 g5 of the same species
    const upgraded = upgradeDeckToBestGrades(STARTER_DECK.slice(), save.collection);
    expect(upgraded.cards.filter(id => id === 'f_wolf~5').length).toBe(1);
    expect(validateDeck(upgraded.cards, save.collection).ok).toBe(true);

    // Innate UR boss cannot exceed 1 copy per species
    save.collection['f_dragon'] = 2;
    const twoSameUr = ['f_dragon', 'f_dragon', ...STARTER_DECK.slice(0, 18)];
    const urCheck = validateDeck(twoSameUr, save.collection);
    expect(urCheck.ok).toBe(false);
    expect(urCheck.reason).toContain('보스');
  });

  it('inflicts -1 Master HP on empty-deck draw without grave reshuffle and resolves Turn 35 by HP% ratio', () => {
    expect(RULES.maxTurns).toBe(35);
    expect(RULES.overheatTurn).toBe(14);

    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
        { name: 'P1', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 101,
      first: 0,
    });

    // Empty P1's deck and leave 4 cards in hand while putting cards in P1's graveyard -> must NOT reshuffle grave!
    state.p[1].deck = [];
    state.p[1].hand = state.p[1].hand.slice(0, 4);
    state.p[1].grave = ['f_imp', 'f_wolf', 'f_knight'];
    // The opening hand covers a player's first turn; the coming turn is P1's second, which draws
    state.p[1].turns = 1;
    const p1HpBefore = state.p[1].hp;

    const evs = applyAction(state, { type: 'endTurn' });
    expect(evs.some(e => e.kind === 'deckOut' && e.side === 1 && e.amount === 1)).toBe(true);
    expect(state.p[1].deck.length).toBe(0);
    expect(state.p[1].grave.length).toBe(3);
    expect(state.p[1].hp).toBe(p1HpBefore - 1);

    // Jump to end of Round 35 (70 half-turns) and verify HP% ratio judgment win (e.g. 20/30 = 66.7% beats 16/32 = 50.0%)
    state.turnNo = RULES.maxTurns * 2;
    state.cur = 1;
    state.p[0].hp = 20;
    state.p[0].maxHp = 30;
    state.p[1].hp = 16;
    state.p[1].maxHp = 32;
    applyAction(state, { type: 'endTurn' });
    expect(state.winner).toBe(0);
  });

  it('applies Master 3-slot equipment and custom stat runes into combat', () => {
    const save = createDefaultSave();
    save.masterEquip = {
      kain: { head: 'eq_head_light', armor: 'eq_armor_fire', weapon: 'eq_weapon_fire' },
      sera: { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' },
      nox: { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' },
    };
    save.equipRunes = {
      eq_head_light: 'rune_mana', // +1 firstTurnMana
      eq_armor_fire: 'rune_hp',   // +3 HP
      eq_weapon_fire: 'rune_vamp', // +1 lifesteal on master hit
    };

    const bonus = resolveMasterEquipBonus(save, 'kain');
    // eq_head_light (+3 HP, skillCostDiscount 1) + eq_armor_fire (+5 HP, thorns 1) + eq_weapon_fire (+2 ATK, burn 2) + runes (+3 HP, +1 firstTurnMana, +1 lifesteal)
    expect(bonus.bonusHp).toBe(11);
    expect(bonus.bonusAtk).toBe(2);
    expect(bonus.firstTurnMana).toBe(1);
    expect(bonus.skillCostDiscount).toBe(1);
    expect(bonus.onMasterHitBurn).toBe(2);
    expect(bonus.onMasterHitLifesteal).toBe(1);

    const { state } = newGame({
      players: [
        { name: 'Kain', masterId: 'kain', deck: STARTER_DECK, equip: bonus, noShuffle: true },
        { name: 'Sera', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 55,
      first: 0,
    });

    // Base Kain HP 30 + 11 = 41; Base Kain ATK 2 + 2 = 4; First player turn 1 base mana 1 + rune 1 = 2; Skill cost 2 - 1 = 1
    expect(state.p[0].maxHp).toBe(41);
    expect(state.p[0].masterAtk).toBe(4);
    expect(state.p[0].mana).toBe(2);
    expect(getEffectiveMasterSkillCost(state.p[0])).toBe(1);
  });

  it('seals undiscovered cards as `?` in Codex without leaking name/stats and unlocks upon first acquisition', () => {
    const save = createDefaultSave();
    // Lucifer (`d_demon`) is not in STARTER_COLLECTION
    expect(isCardDiscovered(save, 'd_demon')).toBe(false);

    const lucifer = getCard('d_demon');
    const mysteryHtml = renderMysteryCardHtml(lucifer, 59);
    expect(mysteryHtml).toContain('tcg-mystery');
    expect(mysteryHtml).toContain('???');
    expect(mysteryHtml).toContain('미발견');
    expect(mysteryHtml).not.toContain(lucifer.name);

    const granted = grantCardsToSave(save, ['d_demon~3']);
    expect(granted.newlyDiscovered).toContain('d_demon');
    expect(isCardDiscovered(save, 'd_demon')).toBe(true);
  });

  it('executes 3-card random synthesis (55/40/5%, 10-try pity, same-card lock, same-element lock) & safe bulk sell', () => {
    const save = createDefaultSave();
    save.gold = 2000;
    // Give 6 spare copies of f_wolf~1 (Deck 1 uses 2 copies, so 8 total -> 6 spare)
    save.collection['f_wolf'] = 8;

    // 3x exact same card -> activates Same-Grade (55/40/5%) AND Same-Card lock (f_wolf)!
    const prevSame = previewRandomCraft3(save, ['f_wolf', 'f_wolf', 'f_wolf']);
    expect(prevSame.canExecute).toBe(true);
    expect(prevSame.fixedBaseId).toBe('f_wolf');
    // Same card x3 always climbs at least one grade
    expect(prevSame.odds).toEqual([
      { grade: 2, pct: 95 },
      { grade: 3, pct: 5 },
    ]);

    // Roll 0.98 (98%) -> hits +2 grade jump (g3 Rare) of the locked species `f_wolf`!
    const resJump = executeRandomCraft3(save, ['f_wolf', 'f_wolf', 'f_wolf'], () => 0.98);
    expect(resJump.ok).toBe(true);
    expect(resJump.outputCardId).toBe('f_wolf~3');
    expect(save.craftPityCount).toBe(0);

    // 10-try pity guarantee: when craftPityCount === 10, same-grade synthesis guarantees 100% G+1!
    save.craftPityCount = CRAFT_PITY_LIMIT;
    const prevPity = previewRandomCraft3(save, ['f_wolf', 'f_wolf', 'f_wolf']);
    expect(prevPity.pityGuaranteed).toBe(true);
    expect(prevPity.odds).toEqual([{ grade: 2, pct: 100 }]);
    const resPity = executeRandomCraft3(save, ['f_wolf', 'f_wolf', 'f_wolf'], () => 0.01);
    expect(resPity.outputCardId).toBe('f_wolf~2');
    expect(save.craftPityCount).toBe(0);

    // Mixed trio never returns one of its own inputs
    save.collection['n_merc'] = 6;
    save.collection['f_imp'] = 6;
    save.collection['w_slime'] = 6;
    for (let i = 0; i < 6; i++) {
      const r = executeRandomCraft3(save, ['n_merc', 'f_imp', 'w_slime'], () => (i + 0.5) / 6);
      if (!r.ok) break;
      expect(['n_merc', 'f_imp', 'w_slime']).not.toContain(r.outputCardId!.split('~')[0]);
      save.collection['n_merc'] = 6; save.collection['f_imp'] = 6; save.collection['w_slime'] = 6;
    }

    // Auto-pick selects 3 valid unlocked spares without breaking any saved deck
    save.collection['n_merc'] = 6;
    const autoPicks = autoPickRandomCraft3(save);
    expect(autoPicks.length).toBe(3);

    // Bulk Sell: keeps top 3 copies per species, never sells deck cards, never sells g5 Mythics, never sells ★locked cards
    save.collection['f_imp~5'] = 4; // Mythic g5 -> must NEVER be bulk-sold!
    save.collection['w_slime'] = 6; // Lock w_slime -> must NEVER be bulk-sold!
    toggleCardLock(save, 'w_slime');

    const plan = previewBulkSellDuplicates(save);
    expect(plan.items.some(i => gradeOf(i.cardId) === 5)).toBe(false);
    expect(plan.items.some(i => i.cardId === 'w_slime')).toBe(false);
    expect(plan.totalCards).toBeGreaterThan(0);

    const goldBefore = save.gold;
    const sold = executeBulkSellDuplicates(save);
    expect(sold.ok).toBe(true);
    expect(save.gold).toBe(goldBefore + plan.totalGold);
    expect(save.collection['f_imp~5']).toBe(4);
    expect(save.collection['w_slime']).toBe(6);
    for (const d of save.decks) {
      expect(validateDeck(d.cards, save.collection).ok).toBe(true);
    }
  });

  it('runs Gem Summon (first 10-pull free, 10th-slot SR+ & Rare+ foil, 60 UR pity, legal odds) + missions & checksum backup', () => {
    const save = createDefaultSave();
    expect(save.gems).toBe(1200);
    expect(save.freeTenPullAvailable).toBe(true);

    // First 10-pull uses free ticket (0 gems spent) and 10th slot guarantees SR/UR + grade >= 3!
    const pull10 = executeGemSummon(save, { kind: 'standard' }, 10, { rng: () => 0.5 });
    expect(pull10.ok).toBe(true);
    expect(pull10.usedFreeTen).toBe(true);
    expect(save.gems).toBe(1200);
    expect(save.freeTenPullAvailable).toBe(false);
    expect(pull10.cards?.length).toBe(10);
    const tenthCard = pull10.cards![9];
    expect(['SR', 'UR']).toContain(getCard(tenthCard).rarity);
    expect(gradeOf(tenthCard)).toBeGreaterThanOrEqual(3);

    // 60-pull UR Pity: at pity 59, next single pull guarantees UR and resets pity to 0!
    save.pityUrCount = UR_PITY_LIMIT - 1;
    const pityPull = executeGemSummon(save, { kind: 'pickup', pickupUrId: 'f_dragon' }, 1, { rng: () => 0.2 });
    expect(pityPull.ok).toBe(true);
    expect(pityPull.pityTriggered).toBe(true);
    expect(getCard(pityPull.cards![0]).id.startsWith('f_dragon')).toBe(true);
    expect(save.pityUrCount).toBe(0);

    // Legal probability disclosure sums cleanly to ~100%
    const odds = getGemSummonOddsDisclosure({ kind: 'pickup', pickupUrId: 'f_dragon' });
    const sumNormal = odds.rows.reduce((s, r) => s + parseFloat(r.normalPct), 0);
    expect(sumNormal).toBeCloseTo(100, 1);

    // Attendance & Mission reward claims grant Gems
    const gemsBefore = save.gems!;
    const att = claimAttendanceToday(save);
    expect(att.ok).toBe(true);
    const mis = claimMissionReward(save, 'm_daily_summon1');
    expect(mis.ok).toBe(true);
    expect(save.gems).toBeGreaterThan(gemsBefore);

    // Save checksum integrity & encrypted backup round-trip + tamper detection
    expect(verifySaveChecksum(save).valid).toBe(true);
    const code = exportVerifiedBackupCode(save);
    expect(code.startsWith('CR3_')).toBe(true);
    expect(importVerifiedBackupCode(code).ok).toBe(true);
    const tampered = `${code.slice(0, -4)}AAAA`;
    expect(importVerifiedBackupCode(tampered).ok).toBe(false);
  });
});
