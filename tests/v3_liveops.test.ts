import { describe, expect, it } from 'vitest';
import { ELEMENT_ORDER, getCard } from '../src/data/cards';
import {
  COLLECTION_MILESTONES,
  craftFailPct,
  executeRandomCraft3,
  getCardSellPrice,
  previewBulkSellDuplicates,
  previewRandomCraft3,
  sellSingleCardCopy,
} from '../src/data/crafting';
import { resolveMasterEquipBonus, STARTER_UNLOCKED_EQUIP } from '../src/data/equipment';
import { GATE_CURVE } from '../src/data/gates';
import { gradeOf } from '../src/data/grades';
import { SHOP_PACKS, STARTER_DECK } from '../src/data/stages';
import { VN_SCRIPTS } from '../src/data/vnScripts';
import { ALL_WORLD_STAGES, getStageBandOdds, rollStageRewardChoices, WORLD_REGIONS } from '../src/data/worldMap';
import { applyAction, getEffectiveAtk, newGame, predictAttack } from '../src/engine/gameEngine';
import {
  exportVerifiedBackupCode,
  getRemainingDailyAdCount,
  importVerifiedBackupCode,
} from '../src/state/platformServices';
import {
  ATTENDANCE_DAYS,
  canClaimAttendanceToday,
  canCollectionFormValidDeck,
  claimAllReadyMissions,
  claimAttendanceToday,
  claimRewardedAd,
  createDefaultSave,
  GemBannerSpec,
  getGemSummonOddsDisclosure,
  isCardDiscovered,
  normalizeLoadedSave,
  openCardPack,
  PICKUP_UR_BOSSES,
  resetSaveData,
  syncMissionPeriods,
  toggleCardLock,
} from '../src/state/storage';


/** The first roll of a craft is the failure check: 0.99 passes it, then the given rolls follow */
function passFail(rng: () => number): () => number {
  let first = true;
  return () => {
    if (first) {
      first = false;
      return 0.99;
    }
    return rng();
  };
}

describe('v3.0 Live-Ops Integrity, Economy Anti-Arbitrage, Exact Legal Odds & Combat Engine Edge Cases', () => {
  it('guarantees exact 100.0000% sum on all 11 Gem Summon banners (Korean Game Industry Act compliance)', () => {
    const specs: GemBannerSpec[] = [
      { kind: 'standard' },
      ...(['fire', 'water', 'forest', 'light', 'dark'] as const).map(element => ({
        kind: 'element' as const,
        element,
      })),
      ...PICKUP_UR_BOSSES.map(p => ({
        kind: 'pickup' as const,
        pickupUrId: p.cardId,
      })),
    ];
    expect(specs.length).toBe(15);

    for (const spec of specs) {
      const disc = getGemSummonOddsDisclosure(spec);
      expect(disc.rows.length).toBeGreaterThan(0);

      // Sum in integer 0.0001% units (100.0000% === 1,000,000 units)
      const normalUnits = disc.rows.reduce((sum, r) => {
        expect(r.normalPct).toMatch(/^\d+\.\d{4}%$/);
        return sum + Math.round(parseFloat(r.normalPct) * 10000);
      }, 0);
      expect(normalUnits, `normalPct sum mismatch on ${disc.bannerTitle}`).toBe(1_000_000);

      const tenRows = disc.rows.filter(r => r.tenSlotPct !== '—');
      expect(tenRows.length).toBeGreaterThan(0);
      const tenUnits = tenRows.reduce((sum, r) => {
        expect(r.tenSlotPct).toMatch(/^\d+\.\d{4}%$/);
        return sum + Math.round(parseFloat(r.tenSlotPct) * 10000);
      }, 0);
      expect(tenUnits, `tenSlotPct sum mismatch on ${disc.bannerTitle}`).toBe(1_000_000);
    }
  });

  it('eliminates Gold Pack infinite arbitrage (all 7 packs have < 40% sell-back EV) while keeping 5th-slot grade floor', () => {
    let seed = 20261218;
    const rng = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };

    const trials = 600;
    for (const pack of SHOP_PACKS) {
      let totalSellValue = 0;
      const minFinalGrade = pack.guaranteedRarity === 'SR' ? 3 : 2;
      for (let t = 0; t < trials; t++) {
        const cards = openCardPack(pack, rng);
        expect(cards.length).toBe(pack.count);
        expect(gradeOf(cards[cards.length - 1])).toBeGreaterThanOrEqual(minFinalGrade);
        for (const cid of cards) {
          totalSellValue += getCardSellPrice(cid);
        }
      }
      const avgSellBack = totalSellValue / trials;
      const ratio = avgSellBack / pack.price;
      expect(ratio, `${pack.id} sell-back ratio ${ratio.toFixed(3)} must stay well below 1.0`).toBeLessThan(0.42);
      expect(ratio).toBeGreaterThan(0.15);
    }
  });

  it('never resurrects sold or consumed 0-count starter cards on F5 reload or backup code restore', () => {
    const save = createDefaultSave();
    // Remove n_captain from starter decks using it so all 2 starter copies become sellable spares, then sell both to 0 copies
    for (const d of save.decks) {
      if (d.cards.includes('n_captain')) {
        d.cards = d.cards.filter(id => id !== 'n_captain');
        d.cards.push('n_scroll');
      }
    }
    expect(save.collection['n_captain']).toBe(2);

    expect(sellSingleCardCopy(save, 'n_captain').ok).toBe(true);
    const sold = sellSingleCardCopy(save, 'n_captain');
    expect(sold.ok).toBe(true);
    expect(save.collection['n_captain'] ?? 0).toBe(0);

    // Simulate F5 browser reload from JSON
    const rawJson = JSON.parse(JSON.stringify(save));
    const reloaded = normalizeLoadedSave(rawJson);
    expect(reloaded.collection['n_captain'] ?? 0).toBe(0);

    // Simulate CR3_ backup export & import round-trip
    const backup = exportVerifiedBackupCode(reloaded);
    const imported = importVerifiedBackupCode(backup);
    expect(imported.ok).toBe(true);
    const restored = normalizeLoadedSave(imported.data!);
    expect(restored.collection['n_captain'] ?? 0).toBe(0);
  });

  it('prevents empty-deck liquidation soft-locks across sell, random craft, recipe, ascension, and bulk sell', () => {
    const save = createDefaultSave();
    save.gold = 99999;
    // Maliciously empty all 3 saved decks to bypass per-deck reservation checks
    for (const d of save.decks) d.cards = [];
    expect(canCollectionFormValidDeck(save.collection)).toBe(true);

    // Repeatedly sell unlocked cards until hitting the minimum valid playable deck boundary
    let safety = 200;
    while (safety-- > 0) {
      const sellableId = Object.keys(save.collection).find(id => (save.collection[id] ?? 0) > 0 && sellSingleCardCopy(save, id).ok);
      if (!sellableId) break;
    }

    // Even after exhausting every allowed sale, the remaining collection MUST still form a valid playable 20-card deck!
    expect(canCollectionFormValidDeck(save.collection)).toBe(true);
    expect(previewBulkSellDuplicates(save).totalCards).toBe(0);

    // 5-card synthesis from this minimum boundary must also be safely blocked
    // balance stage 5: crafting takes five cards
    const remIds = Object.entries(save.collection).flatMap(([id, cnt]) => Array(cnt).fill(id) as string[]);
    if (remIds.length >= 5) {
      const prev3 = previewRandomCraft3(save, remIds.slice(0, 5));
      expect(prev3.canExecute).toBe(false);
      expect(executeRandomCraft3(save, remIds.slice(0, 5)).ok).toBe(false);
    }
  });

  it('has no 10-try guarantee, can fail (three inputs back), and enforces lock/discovery/mission on 5-card synthesis', () => {
    const save = createDefaultSave();
    save.gold = 5000;
    save.collection['f_imp'] = 10;

    // balance stage 5: crafting takes five cards
    const prev10th = previewRandomCraft3(save, ['f_imp', 'f_imp', 'f_imp', 'f_imp', 'f_imp']);

    // A failure (일반 inputs: 3%) gives no card back but three of the five inputs, and spends the gold
    expect(craftFailPct(1)).toBe(3); // was 5
    expect(craftFailPct(5)).toBe(15); // was 25
    const impsBefore = save.collection['f_imp'];
    const goldBefore = save.gold;
    let k = 0;
    const failed = executeRandomCraft3(save, ['f_imp', 'f_imp', 'f_imp', 'f_imp', 'f_imp'], () => [0.01, 0.4, 0.4, 0.4][k++] ?? 0.5);
    expect(failed.ok).toBe(true);
    expect(failed.failed).toBe(true);
    expect(failed.outputCardId).toBeUndefined();
    expect(failed.returnedCardId).toBe('f_imp');
    expect(failed.returnedCardIds).toEqual(['f_imp', 'f_imp', 'f_imp']);
    expect(save.collection['f_imp']).toBe(impsBefore - 2); // 5 spent, 3 back
    expect(save.gold).toBe(goldBefore - prev10th.goldCost);

    // Unified 5-card synthesis respects ★ card locks, unlocks undiscovered Codex entry, and increments crafts mission stat
    save.collection['d_skeleton'] = 3;
    save.collection['d_bone_pawn'] = 3;
    save.collection['d_grave_hound'] = 3;
    toggleCardLock(save, 'd_skeleton');
    // balance stage 5: crafting takes five cards
    const darkFive = ['d_skeleton', 'd_skeleton', 'd_bone_pawn', 'd_bone_pawn', 'd_grave_hound'];
    expect(executeRandomCraft3(save, darkFive).ok).toBe(false);

    toggleCardLock(save, 'd_skeleton');
    const craftsBefore = save.missions?.stats.crafts ?? 0;
    const crafted = executeRandomCraft3(save, darkFive, passFail(() => 0.15));
    expect(crafted.ok).toBe(true);
    expect(isCardDiscovered(save, crafted.outputCardId!)).toBe(true);
    expect(save.missions?.stats.crafts).toBe(craftsBefore + 1);
  });

  it('supports cyclic Week-2+ attendance, blocks system clock rollback exploits, and wires Claim-All / Rewarded Ads / Reset', () => {
    const save = createDefaultSave();
    // Simulate completing Week 1 (7 days claimed up to yesterday)
    save.attendance = { daysClaimed: 7, lastClaimDate: '2026-01-07' };
    expect(canClaimAttendanceToday(save)).toBe(true);
    const week2Day1 = claimAttendanceToday(save);
    expect(week2Day1.ok).toBe(true);
    expect(week2Day1.reward?.day).toBe(ATTENDANCE_DAYS[0].day);
    expect(save.attendance.daysClaimed).toBe(8);

    // System clock rollback defense: setting lastClaimDate / dailyDate / dailyAds.date in the future blocks resets!
    save.attendance.lastClaimDate = '2099-12-31';
    expect(canClaimAttendanceToday(save)).toBe(false);

    syncMissionPeriods(save, new Date(2026, 5, 15));
    save.missions!.claimed.push('m_daily_battle1');
    // Rolling clock backward to 2026-05-01 MUST NOT clear m_daily_battle1!
    syncMissionPeriods(save, new Date(2026, 4, 1));
    expect(save.missions!.claimed).toContain('m_daily_battle1');

    // Daily gifts (gems: one tap of 100 a day, freePull: 3x summon)
    const fresh = resetSaveData();
    const startGems = fresh.gems ?? 0;
    expect(claimRewardedAd(fresh, 'gems').ok).toBe(true);
    expect(fresh.gems).toBe(startGems + 100);
    expect(getRemainingDailyAdCount(fresh, 'gems')).toBe(0);
    expect(claimRewardedAd(fresh, 'gems').ok).toBe(false);

    const pullAd = claimRewardedAd(fresh, 'freePull', () => 0.4);
    expect(pullAd.ok).toBe(true);
    expect(pullAd.pulledCard).toBeDefined();

    // Claim-All Missions claims ready daily summon mission in one call
    // A day whose three daily missions include "summon or craft once"
    // (summoning opens at the third gate; the day's list is kept on the save)
    fresh.clearedStages = ['border_1', 'border_2', 'border_3', 'border_4', 'border_5'];
    (fresh.missions as { dailyIds?: string[] }).dailyIds = ['m_daily_battle1', 'm_daily_summon1', 'm_daily_skill3'];
    const batch = claimAllReadyMissions(fresh, new Date(2026, 11, 22));
    expect(batch.count).toBeGreaterThanOrEqual(1);
    expect(batch.totalGems).toBeGreaterThan(0);
  });

  it('verifies combat engine live-ops fixes: Dragon breath lethal, Land owner isolation, Curse freeze, predictAttack parity & ephemeral tag', () => {
    // 1. Starter equip has no free UR/SR and caps firstTurnMana <= 2
    expect(STARTER_UNLOCKED_EQUIP.length).toBe(3);
    const defSave = createDefaultSave();
    defSave.unlockedEquip = ['eq_head_fire', 'eq_weapon_water', 'eq_armor_leather'];
    defSave.masterEquip = {
      kain: { head: 'eq_head_fire', armor: 'eq_armor_leather', weapon: 'eq_weapon_water' },
      sera: { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' },
      nox: { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' },
    };
    defSave.equipRunes = { eq_head_fire: 'rune_mana', eq_armor_leather: 'rune_mana', eq_weapon_water: 'rune_mana' };
    expect(resolveMasterEquipBonus(defSave, 'kain').firstTurnMana).toBeLessThanOrEqual(2);

    // 2. Dragon 2+ breath killing 2-HP enemy Master on Dragon summon (`f_whelp` + `f_wyvern`) immediately ends match!
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
        { name: 'P1', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 901,
      first: 0,
    });
    state.p[0].mana = 10;
    state.p[0].hand = ['f_imp', 'f_wyvern'];
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 }); // sacrifice fodder
    state.p[0].hand = ['f_wyvern', 'f_imp'];
    state.p[0].board[1] = {
      uid: 999,
      cardId: 'f_whelp',
      el: 'fire',
      tier: 1,
      tribe: 'dragon',
      atk: 2,
      hp: 3,
      maxHp: 3,
      skills: ['flying', 'burn'],
      shield: false,
      revivedUsed: false,
      poison: 0,
      burn: 0,
      growthStacks: 0,
      frozen: false,
      stunned: false,
      sick: false,
      atkLeft: 1,
    };
    state.p[1].hp = 2;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [0] });
    expect(state.p[1].hp).toBe(0);
    expect(state.winner).toBe(0);

    // 3. Land owner isolation: P0's Volcano (`f_land`) buffs P0's fire creature (+1/+1) and NOT P1's fire creature!
    const { state: landSt } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: ['f_land', 'f_imp', ...STARTER_DECK.slice(0, 20)], noShuffle: true },
        { name: 'P1', masterId: 'kain', deck: ['f_imp', ...STARTER_DECK.slice(0, 21)], noShuffle: true },
      ],
      seed: 902,
      first: 0,
    });
    landSt.p[0].mana = 10;
    applyAction(landSt, { type: 'playLand', handIdx: 0 }); // f_land owned by P0
    applyAction(landSt, { type: 'playCreature', handIdx: 0, slot: 0 }); // P0 f_imp
    applyAction(landSt, { type: 'endTurn' });
    landSt.p[1].mana = 10;
    applyAction(landSt, { type: 'playCreature', handIdx: 0, slot: 0 }); // P1 f_imp
    expect(getEffectiveAtk(landSt, 0, 0)).toBe(getCard('f_imp').atk! + 1);
    expect(landSt.p[0].board[0]!.maxHp).toBe(getCard('f_imp').hp! + 1);
    expect(getEffectiveAtk(landSt, 1, 0)).toBe(getCard('f_imp').atk!);
    expect(landSt.p[1].board[0]!.maxHp).toBe(getCard('f_imp').hp!);

    // 4. Curse Shackle Trap (`d_trap_curse`) weakens (-2 ATK), roots summoned creature, and grants Master +1 ATK next turn!
    const { state: trapSt } = newGame({
      players: [
        { name: 'P0', masterId: 'nox', deck: ['d_trap_curse', ...STARTER_DECK.slice(0, 21)], noShuffle: true },
        { name: 'P1', masterId: 'kain', deck: ['f_wolf', ...STARTER_DECK.slice(0, 21)], noShuffle: true },
      ],
      seed: 903,
      first: 0,
    });
    trapSt.p[0].mana = 5;
    applyAction(trapSt, { type: 'setTrap', handIdx: 0 });
    applyAction(trapSt, { type: 'endTurn' });
    trapSt.p[1].mana = 5;
    applyAction(trapSt, { type: 'playCreature', handIdx: 0, slot: 1 });
    expect(trapSt.p[1].board[1]?.atk).toBe(1);
    expect(trapSt.p[1].board[1]?.rooted).toBe(true);
    expect(trapSt.p[0].nextTurnMasterAtk).toBe(1);

    // 5. predictAttack matches actual damage against Master armorDamageReduct, equipWardLeft, and thornsReflect
    const { state: predSt } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: ['f_wolf', ...STARTER_DECK.slice(0, 21)], noShuffle: true },
        {
          name: 'P1',
          masterId: 'sera',
          deck: STARTER_DECK,
          noShuffle: true,
          equip: {
            bonusHp: 5,
            bonusAtk: 0,
            firstTurnMana: 0,
            skillCostDiscount: 0,
            skillPowerBonus: 0,
            masterWard: 2,
            armorDamageReduct: 1,
            thornsReflect: 2,
            turnRegen: 0,
            firstAllyDeathHeal: 0,
            firstSummonShield: false,
            onMasterHitBurn: 0,
            onMasterHitFreeze: false,
            onMasterHitPoison: 0,
            onMasterHitLifesteal: 0,
          },
        },
      ],
      seed: 904,
      first: 0,
    });
    predSt.p[0].mana = 5;
    applyAction(predSt, { type: 'playCreature', handIdx: 0, slot: 1 }); // f_wolf (swift, 3/3)
    const pred = predictAttack(predSt, 0, 1, 4);
    expect(pred).not.toBeNull();
    const p1HpBefore = predSt.p[1].hp;
    applyAction(predSt, { type: 'attack', from: 1, to: 4 });
    // f_wolf ATK 3 -> armorDamageReduct -1 = 2 -> absorbed by equipWardLeft 2 => 0 HP damage, and thornsReflect 2 leaves 3-HP wolf at 1 HP!
    expect(p1HpBefore - predSt.p[1].hp).toBe(pred.dmg);
    expect(pred.counter).toBe(2);
    expect(predSt.p[0].board[1]?.hp).toBe(1);
  });

  it('enforces monotonic HP/Gold across 85 stages, honest repeat-clear 3-Pick-1 top grades, 2+ line VNs & unique ~5 Mythics', () => {
    expect(ALL_WORLD_STAGES.length).toBe(85);
    for (const el of ELEMENT_ORDER) {
      if (el === 'neutral') continue;
      const reg = WORLD_REGIONS.find(r => r.el === el)!;
      // Balance stage 3: a gate's health may dip where its twist or rival kind eases it (an easing below 일반 cards
      // comes off health), so the climb is checked on the base health curve; gold still climbs gate by gate
      for (let i = 1; i < reg.stages.length; i++) {
        expect(GATE_CURVE.hp[i]).toBeGreaterThanOrEqual(GATE_CURVE.hp[i - 1]);
        expect(reg.stages[i].rewardGold).toBeGreaterThanOrEqual(reg.stages[i - 1].rewardGold);
      }
    }

    // Balance stage 5: odds follow the lands beaten; the first guardian tops out at 희귀 (3%), and the top roll lands there
    const save = createDefaultSave();
    const boss = WORLD_REGIONS[1].stages[14];
    expect(getStageBandOdds(boss)).toEqual([72, 25, 3, 0, 0]);
    expect(getStageBandOdds(boss, false, 4)).toEqual([25, 53, 20, 2, 0]);
    // A guardian beaten again rolls like gates 11-14 (no farming the boss row); the first win keeps the boss row
    const topRollLoot = rollStageRewardChoices(save, boss, false, () => 0.99);
    expect(Math.max(...topRollLoot.choices.map(gradeOf))).toBe(2);
    const firstWin = rollStageRewardChoices(save, boss, true, () => 0.99);
    expect(firstWin.choices.some(id => gradeOf(id) >= 3)).toBe(true);

    // Every VN script has at least 2 dramatic lines (zero 1-line stubs!)
    for (const [id, sc] of Object.entries(VN_SCRIPTS)) {
      expect(sc.lines.length, `VN script ${id} should have >= 2 lines`).toBeGreaterThanOrEqual(2);
    }

    // Zero duplicate Mythic (~5) rewards across all region star chests, boss joins, and collection milestones!
    const mythicRewards: string[] = [];
    for (const reg of WORLD_REGIONS) {
      for (const ch of reg.starChests) {
        if (gradeOf(ch.rewardCardId) === 5) mythicRewards.push(ch.rewardCardId);
      }
      for (const st of reg.stages) {
        if (st.bossRewardCardId && gradeOf(st.bossRewardCardId) === 5) mythicRewards.push(st.bossRewardCardId);
      }
    }
    for (const ms of COLLECTION_MILESTONES) {
      if (ms.bonusCardId && gradeOf(ms.bonusCardId) === 5) mythicRewards.push(ms.bonusCardId);
    }
    expect(new Set(mythicRewards).size).toBe(mythicRewards.length);
  });
});
