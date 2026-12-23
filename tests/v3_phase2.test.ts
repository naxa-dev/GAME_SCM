import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { gradeOf } from '../src/data/grades';
import { STAGES, STARTER_DECK } from '../src/data/stages';
import { getVnScript, VN_SCRIPTS } from '../src/data/vnScripts';
import {
  ALL_WORLD_STAGES,
  ELEMENTAL_BOSS_STAGE_IDS,
  evaluateStageStars,
  getFeatureUnlockStatus,
  getRegionEarnedStars,
  getStageBandOdds,
  getWorldStage,
  isRegionUnlocked,
  rollStageRewardChoices,
  STAGE_REWARD_PITY_LIMIT,
  STAGE_REWARD_PITY_LIMIT_NORMAL,
  WORLD_REGIONS,
} from '../src/data/worldMap';
import { applyAction, getEffectiveAtk, newGame } from '../src/engine/gameEngine';
import {
  claimRegionStarChest,
  completePrologueMasterChoice,
  createDefaultSave,
  recordStageStars,
  skipOnboardingUnlockAll,
} from '../src/state/storage';

describe('v3.0 Phase 2 — 7-Region World Map, HD-2D VN Scripts, Terrain & Boss Phase 2, 3-Star & 3-Pick-1 Rewards, Onboarding/Skip', () => {
  it('defines 7 world regions with 85 playable stages while preserving legacy STAGES compatibility', () => {
    expect(STAGES.length).toBe(8);
    expect(WORLD_REGIONS.length).toBe(7);
    expect(ALL_WORLD_STAGES.length).toBe(85); // 5 + 15*5 + 5

    for (const reg of WORLD_REGIONS) {
      expect(reg.starChests.length).toBe(3);
      for (const st of reg.stages) {
        expect(st.deck.length).toBe(24);
        for (const cid of st.deck) {
          expect(getCard(cid)).toBeDefined();
        }
        if (st.preVnId) {
          expect(getVnScript(st.preVnId), `Missing preVnId ${st.preVnId}`).toBeDefined();
        }
        if (st.postVnId) {
          expect(getVnScript(st.postVnId), `Missing postVnId ${st.postVnId}`).toBeDefined();
        }
      }
    }
    expect(Object.keys(VN_SCRIPTS).length).toBeGreaterThanOrEqual(25);
    expect(getVnScript('prologue')?.lines.length).toBeGreaterThanOrEqual(4);
  });

  it('enforces Border Village gateway -> free-order 5 Elemental Regions -> Constellation finale unlock rules', () => {
    const save = createDefaultSave();
    expect(isRegionUnlocked(save, 'reg_border').unlocked).toBe(true);
    expect(isRegionUnlocked(save, 'reg_forest').unlocked).toBe(false);
    expect(isRegionUnlocked(save, 'reg_constellation').unlocked).toBe(false);

    // Clearing Border Village final exam unlocks ALL 5 elemental regions in free order
    save.clearedStages.push('border_1', 'border_2', 'border_3', 'border_4', 'border_5');
    for (const regId of ['reg_forest', 'reg_fire', 'reg_water', 'reg_light', 'reg_dark']) {
      expect(isRegionUnlocked(save, regId).unlocked).toBe(true);
    }
    expect(isRegionUnlocked(save, 'reg_constellation').unlocked).toBe(false);

    // Purifying all 5 elemental guardian bosses unlocks Constellation of Souls
    save.clearedStages.push(...ELEMENTAL_BOSS_STAGE_IDS);
    expect(isRegionUnlocked(save, 'reg_constellation').unlocked).toBe(true);
  });

  it('evaluates & cumulatively merges 3-star conditions and claims regional star reward chests', () => {
    const save = createDefaultSave();
    const st = getWorldStage('border_1')!; // star3: 10턴 이내 승리

    // Attempt 1: fast win (8 rounds) but low HP (8/30) -> [true, false, true]
    const run1 = evaluateStageStars(st, true, {
      roundsElapsed: 8,
      playerHp: 8,
      playerMaxHp: 30,
      playerSpellsCast: 1,
      playerAllyDeaths: 1,
      playerMasterSkillUsed: false,
      playerHighTierSummoned: false,
    });
    expect(run1).toEqual([true, false, true]);
    recordStageStars(save, st.id, run1);

    // Attempt 2: slow win (14 rounds) with high HP (24/30) -> [true, true, false]
    const run2 = evaluateStageStars(st, true, {
      roundsElapsed: 14,
      playerHp: 24,
      playerMaxHp: 30,
      playerSpellsCast: 0,
      playerAllyDeaths: 0,
      playerMasterSkillUsed: true,
      playerHighTierSummoned: true,
    });
    expect(run2).toEqual([true, true, false]);
    const merged = recordStageStars(save, st.id, run2);
    // Cumulative OR merge yields 3/3 stars!
    expect(merged).toEqual([true, true, true]);

    // Grant 3 stars on border_2 as well -> 6 stars in reg_border -> claim 5-star chest!
    recordStageStars(save, 'border_2', [true, true, true]);
    const regStars = getRegionEarnedStars(save, 'reg_border');
    expect(regStars.earned).toBe(6);

    const chest5 = WORLD_REGIONS[0].starChests[0];
    const gemsBefore = save.gems ?? 0;
    const claimed = claimRegionStarChest(save, chest5, regStars.earned);
    expect(claimed.ok).toBe(true);
    expect(save.gems).toBe(gemsBefore + chest5.rewardGems);
    expect(save.collection[chest5.rewardCardId]).toBeGreaterThanOrEqual(1);
  });

  // Balance stage 5: odds by lands beaten; the first-clear lift is one candidate at elite and boss gates;
  // normal-mode pity promises a 고급 card within 15 wins (the black candle keeps 희귀 within 10)
  it('rolls 3-Pick-1 stage loot choices with band odds, first-clear +1 grade bump, and the pity floor', () => {
    const save = createDefaultSave();
    const st1 = getWorldStage('forest_1')!;
    const st15 = getWorldStage('forest_15')!;
    expect(getStageBandOdds(st1)).toEqual([97, 3, 0, 0, 0]);
    expect(getStageBandOdds(st15)).toEqual([72, 25, 3, 0, 0]);

    // A first clear of an ordinary gate lifts nothing; of the guardian, the first candidate goes up one grade
    const firstLoot = rollStageRewardChoices(save, st1, true, () => 0.1);
    expect(firstLoot.choices.length).toBe(3);
    expect(new Set(firstLoot.choices).size).toBe(3);
    for (const cid of firstLoot.choices) expect(gradeOf(cid)).toBe(1);
    const bossFirst = rollStageRewardChoices(save, st15, true, () => 0.1);
    expect(gradeOf(bossFirst.choices[0])).toBe(2);

    save.stageRewardPity = STAGE_REWARD_PITY_LIMIT_NORMAL - 1;
    const pityLoot = rollStageRewardChoices(save, st1, false, () => 0.05);
    expect(pityLoot.pityTriggered).toBe(true);
    expect(pityLoot.choices.some(cid => gradeOf(cid) >= 2)).toBe(true);
    expect(save.stageRewardPity).toBe(0);
    expect(STAGE_REWARD_PITY_LIMIT).toBe(10);
  });

  it('applies Regional Terrain effects and triggers Boss 50% HP Phase 2 Awakening in gameEngine', () => {
    // 1. Water Terrain + Boss Stage test
    const deck0 = ['f_imp', 'f_fireball', ...STARTER_DECK.slice(0, 22)];
    const { state } = newGame({
      players: [
        { name: 'Kain', masterId: 'kain', deck: deck0, noShuffle: true },
        { name: 'Leviathan', masterId: 'sera', deck: STARTER_DECK, hp: 30, noShuffle: true },
      ],
      seed: 77,
      first: 0,
      terrain: 'water',
      isBossStage: true,
    });

    // Summoning first creature on Water terrain automatically grants Ice Shield!
    state.p[0].mana = 10;
    const sumEv = applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    expect(state.p[0].board[0]?.shield).toBe(true);
    expect(sumEv.some(e => e.kind === 'terrainFx' && e.terrain === 'water')).toBe(true);

    // Lower Boss HP to 17/30, then cast Fireball (3 dmg -> 14/30 <= 50%) -> triggers Boss Phase 2 Awakening!
    state.p[1].hp = 17;
    const bossAtkBefore = state.p[1].masterAtk;
    const p2Ev = applyAction(state, { type: 'playSpell', handIdx: 0, target: { side: 1, slot: 4 } });

    expect(state.bossPhase2Triggered).toBe(true);
    expect(p2Ev.some(e => e.kind === 'bossPhase2')).toBe(true);
    expect(state.p[1].masterAtk).toBe(bossAtkBefore + 1);
    // Anger is small now (one guard, no ward): the angry boss warns of a big blow every turn instead
    expect(state.p[1].equipWardLeft ?? 0).toBe(0);
    expect(state.p[1].board.filter(Boolean).length).toBeGreaterThanOrEqual(1);
    state.cur = 1;
    const warnEv = applyAction(state, { type: 'endTurn' });
    expect(warnEv.some(e => e.kind === 'bossIntent')).toBe(true);
    expect(state.bossIntent?.slots.length).toBeGreaterThan(0);

    // 2. Constellation Terrain (+1 mana per turn & +1 creature ATK)
    const { state: starSt } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: ['f_imp', ...STARTER_DECK.slice(0, 23)], noShuffle: true },
        { name: 'Stag', masterId: 'nox', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 88,
      first: 0,
      terrain: 'constellation',
    });
    expect(starSt.p[0].mana).toBe(2); // base 1 + constellation 1
    applyAction(starSt, { type: 'playCreature', handIdx: 0, slot: 0 });
    expect(getEffectiveAtk(starSt, 0, 0)).toBe(3); // f_imp base 2 + constellation 1
  });

  it('supports progressive onboarding feature unlocks and 1-tap full tutorial skip', () => {
    const save = createDefaultSave();
    completePrologueMasterChoice(save, 'roan', false);
    expect(save.activeDeckIdx).toBe(0);
    expect(save.chosenStarterMaster).toBe('roan');
    expect(getFeatureUnlockStatus(save, 'deck').unlocked).toBe(false);
    expect(getFeatureUnlockStatus(save, 'shop').unlocked).toBe(false);
    expect(getFeatureUnlockStatus(save, 'craft').unlocked).toBe(false);
    expect(getFeatureUnlockStatus(save, 'skirmish').unlocked).toBe(false);

    save.clearedStages.push('border_1', 'border_2');
    expect(getFeatureUnlockStatus(save, 'deck').unlocked).toBe(true);
    expect(getFeatureUnlockStatus(save, 'equip').unlocked).toBe(true);
    expect(getFeatureUnlockStatus(save, 'shop').unlocked).toBe(false);

    save.clearedStages.push('border_3');
    expect(getFeatureUnlockStatus(save, 'shop').unlocked).toBe(true);

    // Pressing 1-tap Skip immediately unlocks 100% of menus and 5 elemental regions!
    skipOnboardingUnlockAll(save);
    expect(getFeatureUnlockStatus(save, 'craft').unlocked).toBe(true);
    expect(getFeatureUnlockStatus(save, 'skirmish').unlocked).toBe(true);
    expect(getFeatureUnlockStatus(save, 'missions').unlocked).toBe(true);
    expect(isRegionUnlocked(save, 'reg_fire').unlocked).toBe(true);
  });
});
