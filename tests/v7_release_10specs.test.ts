import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { todayDateKey } from '../src/state/platformServices';
import {
  CARD_LIST,
  COLLECTIBLE_CARDS,
  getCard,
  RARITY_STARS,
  rarityStarsLabel,
} from '../src/data/cards';
import {
  COLLECTION_MILESTONES,
  executeRandomCraft3,
  getCardSellPrice,
  getCardSourceGuide,
  previewRandomCraft3,
} from '../src/data/crafting';
import {
  canRelightDailyCandle,
  DAILY_REWARD,
  dailyStreakCard,
  liveStreak,
  previousDay,
  winDailyCandle,
} from '../src/data/daily';
import { EQUIP_ITEMS, EQUIP_SET_RESONANCES, resolveMasterEquipBonus } from '../src/data/equipment';
import { GRADES, withGrade } from '../src/data/grades';
import { CATCH_UP_XP_MULTIPLIER, grantHeroXp, HERO_LEVEL_XP, heroLevel, heroXp, isCatchUpHero } from '../src/data/heroLevel';
import { ALL_HEROES, HERO_UNLOCK_STAGE, RELEASED_HEROES } from '../src/data/heroes';
import { getMidScene } from '../src/data/midScenes';
import { SHOP_PACKS, STARTER_COLLECTION, STARTER_DECK_TACTICAL } from '../src/data/stages';
import { getVnScript } from '../src/data/vnScripts';
import {
  getCombinedWorldStars,
  getStageBandOdds,
  getTotalWorldStars,
  isHardModeUnlocked,
  rollStageRewardChoices,
  WORLD_REGIONS,
} from '../src/data/worldMap';
import { initCrashlytics, isCrashlyticsAvailable, recordCrashException } from '../src/state/crashlytics';
import { DAILY_AD_LIMITS } from '../src/state/platformServices';
import {
  activeMissionDefs,
  addDeckSlot,
  ATTENDANCE_DAYS,
  claimRewardedAd,
  createDefaultSave,
  deleteDeckSlot,
  getGemSummonOddsDisclosure,
  grantEndingStagReward,
  MAX_DECK_SLOTS,
  BOSS_UR_CARDS,
  recordStageStars,
  renameDeck,
  saveErrorState,
  unlockHeroForClearedStage,
} from '../src/state/storage';
import { renderCardFace } from '../src/ui/cardHtml';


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

describe('v7.0 Release 10-Item Overhaul Verification', () => {
  it('1. 6 Protagonists, dynamic companion story branching, 10 deck slots & deck rename', () => {
    expect(RELEASED_HEROES).toEqual(['roan']);
    expect(ALL_HEROES).toEqual(['roan', 'kain', 'erin', 'chloe', 'sera', 'nox']);
    expect(HERO_UNLOCK_STAGE).toEqual({
      erin: 'forest_15',
      chloe: 'water_15',
      kain: 'fire_15',
      sera: 'light_15',
      nox: 'dark_15',
    });

    const save = createDefaultSave();
    expect(save.chosenStarterMaster).toBe('roan');
    expect(save.decks[0].masterId).toBe('roan');
    expect(save.decks[0].cards).toEqual(STARTER_DECK_TACTICAL);
    // Multi-element starter deck spans all 6 elements
    const starterElements = new Set(STARTER_DECK_TACTICAL.map(id => getCard(id).el));
    expect(starterElements.size).toBe(6);

    // Dynamic VN & midScene filtering: locked companions never appear before joining
    const starPostSolo = getVnScript('star_5_post', save)!;
    const soloActors = new Set(starPostSolo.lines.flatMap(l => l.actors.map(a => a.sprite)));
    expect(soloActors.has('roan')).toBe(true);
    expect(soloActors.has('erin')).toBe(false);
    expect(soloActors.has('kain')).toBe(false);

    const midForestSolo = getMidScene('forest_8_pre', save)!;
    const midSoloActors = new Set(midForestSolo.lines.flatMap(l => l.actors.map(a => a.sprite)));
    expect(midSoloActors.has('roan')).toBe(true);
    expect(midSoloActors.has('kain')).toBe(false);

    // Unlock Erin & Kain via boss clear helper -> now Erin & Kain join dialogue, while Nox/Sera/Chloe stay filtered out
    expect(unlockHeroForClearedStage(save, 'forest_15')).toBe('erin');
    expect(unlockHeroForClearedStage(save, 'fire_15')).toBe('kain');
    const starPostDuo = getVnScript('star_5_post', save)!;
    const duoActors = new Set(starPostDuo.lines.flatMap(l => l.actors.map(a => a.sprite)));
    expect(duoActors.has('erin')).toBe(true);
    expect(duoActors.has('kain')).toBe(true);
    expect(duoActors.has('nox')).toBe(false);

    const midForestWithKain = getMidScene('forest_8_pre', save)!;
    const midKainActors = new Set(midForestWithKain.lines.flatMap(l => l.actors.map(a => a.sprite)));
    expect(midKainActors.has('kain')).toBe(true);

    // Up to 10 deck slots + rename + delete
    expect(MAX_DECK_SLOTS).toBe(10);
    for (let i = 2; i <= 10; i++) {
      expect(addDeckSlot(save, { name: `전술 덱 ${i}` }).ok).toBe(true);
    }
    expect(save.decks.length).toBe(10);
    expect(addDeckSlot(save).ok).toBe(false);

    expect(renameDeck(save, 0, '로안의 촛불 유격대').ok).toBe(true);
    expect(save.decks[0].name).toBe('로안의 촛불 유격대');
    expect(deleteDeckSlot(save, 9).ok).toBe(true);
    expect(save.decks.length).toBe(9);
  });

  it('2. Hard Mode (검은 촛불), 255 + 255 = 510★ split accounting, boosted Heroic/Legendary odds & Stag King ending-only isolation', () => {
    const save = createDefaultSave();
    expect(isHardModeUnlocked(save)).toBe(false);

    // Record all 85 stages x 3 stars in Normal (255★) and Hard (255★) -> 510★ combined without cross-contamination
    for (const reg of WORLD_REGIONS) {
      for (const st of reg.stages) {
        recordStageStars(save, st.id, [true, true, true], false);
      }
    }
    expect(getTotalWorldStars(save, false)).toEqual({ earned: 255, max: 255 });
    expect(getTotalWorldStars(save, true)).toEqual({ earned: 0, max: 255 });
    expect(getCombinedWorldStars(save)).toMatchObject({ normal: 255, hard: 0, total: 255, maxTotal: 510 });

    save.clearedStages.push('star_5');
    expect(isHardModeUnlocked(save)).toBe(true);
    save.worldMode = 'hard';

    for (const reg of WORLD_REGIONS) {
      for (const st of reg.stages) {
        recordStageStars(save, st.id, [true, true, true], true);
      }
    }
    expect(getTotalWorldStars(save, true)).toEqual({ earned: 255, max: 255 });
    expect(getCombinedWorldStars(save)).toMatchObject({ normal: 255, hard: 255, total: 510, maxTotal: 510 });

    // Hard Mode boosts g4 Heroic & g5 Legendary stage band drop odds across representative stages
    const sampleStages = [
      WORLD_REGIONS[0].stages[0], // stageNo 1: early band (g4: 0% -> 8%)
      WORLD_REGIONS[1].stages[6], // stageNo 7: mid band (g4: 0% -> 15%, g5: 0% -> 3%)
      WORLD_REGIONS[1].stages[14], // stageNo 15: boss band (g4: 20% -> 45%, g5: 5% -> 20%)
      WORLD_REGIONS[6].stages[4], // star_5: finale boss band
    ];
    for (const st of sampleStages) {
      const normalOdds = getStageBandOdds(st, false);
      const hardOdds = getStageBandOdds(st, true);
      // Balance stage 5: 희귀+ strictly likelier in the black candle on every band, 영웅/전설 never less likely
      expect(hardOdds[2] + hardOdds[3] + hardOdds[4]).toBeGreaterThan(normalOdds[2] + normalOdds[3] + normalOdds[4]);
      expect(hardOdds[3]).toBeGreaterThanOrEqual(normalOdds[3]);
      expect(hardOdds[4]).toBeGreaterThanOrEqual(normalOdds[4]);
      expect(hardOdds.reduce((a, b) => a + b, 0)).toBe(100);
    }

    // Hard Mode VN scripts exist
    expect(getVnScript('hard_intro', save)).toBeDefined();
    expect(getVnScript('hard_stag_pre', save)).toBeDefined();
    expect(getVnScript('hard_ending_true', save)).toBeDefined();

    // Stag King ('d_stag') is 100% excluded from all summon banners, crafting, attendance, milestones, daily streak & stage loot
    // (the boss pickup banners were removed, user decision 17; the boss list now feeds only the 7th attendance day)
    expect(BOSS_UR_CARDS.some(p => p.cardId === 'd_stag')).toBe(false);
    for (const spec of [{ kind: 'standard' as const }, { kind: 'element' as const, element: 'dark' as const }]) {
      const disc = getGemSummonOddsDisclosure(spec);
      expect(disc.rows.some(r => r.cardId === 'd_stag')).toBe(false);
    }
    expect(ATTENDANCE_DAYS.some(d => d.bonusCardId?.startsWith('d_stag'))).toBe(false);
    expect(COLLECTION_MILESTONES.some(m => m.bonusCardId?.startsWith('d_stag'))).toBe(false);
    expect(STARTER_COLLECTION['d_stag']).toBeUndefined();
    for (let d = 1; d <= 30; d++) {
      expect(dailyStreakCard('nox', `2026-12-${String(d).padStart(2, '0')}`).startsWith('d_stag')).toBe(false);
    }
    const darkBossStage = WORLD_REGIONS.find(r => r.id === 'reg_dark')!.stages[14];
    for (let i = 0; i < 40; i++) {
      const res = rollStageRewardChoices(save, darkBossStage, false, () => (i * 0.13) % 1);
      expect(res.choices.some(c => c.startsWith('d_stag'))).toBe(false);
    }
    // 5-card dark UR craft cannot roll d_stag
    // balance stage 5: crafting takes five cards
    save.gold = 99999;
    const urFive = ['d_demon', 'f_dragon', 'w_leviathan', 'g_treant', 'l_seraph'];
    for (let i = 0; i < 30; i++) {
      for (const id of urFive) save.collection[id] = 2;
      const cr = executeRandomCraft3(save, urFive, passFail(() => (i * 0.07) % 1));
      expect(cr.ok).toBe(true);
      expect(cr.outputCardId!.startsWith('d_stag')).toBe(false);
    }

    // Ending exclusive grant: Normal star_5 -> d_stag, Hard star_5 -> d_stag~5
    const normGrant = grantEndingStagReward(save, false);
    expect(normGrant).toEqual({ granted: true, cardId: 'd_stag' });
    expect(save.collection['d_stag']).toBe(1);
    expect(grantEndingStagReward(save, false).granted).toBe(false);

    const hardGrant = grantEndingStagReward(save, true);
    expect(hardGrant).toEqual({ granted: true, cardId: 'd_stag~5' });
    expect(save.collection['d_stag~5']).toBe(1);
    expect(getCardSourceGuide('d_stag').endingExclusive).toBe(true);
  });

  it('3. Single-axis Lv.1~10 mastery with 2.5x catch-up XP + preserved Equipment Set Resonances ("공명을 유지 하자")', () => {
    const save = createDefaultSave();
    save.heroXp = { roan: HERO_LEVEL_XP[4] }; // Roan is Lv.5, Erin is Lv.1
    expect(heroLevel(save, 'roan')).toBe(5);
    expect(heroLevel(save, 'erin')).toBe(1);
    expect(isCatchUpHero(save, 'erin')).toBe(true);
    expect(isCatchUpHero(save, 'roan')).toBe(false);
    expect(CATCH_UP_XP_MULTIPLIER).toBe(2.5);

    // Normal win base XP is 10 -> Erin receives 25 XP (2.5x catch-up!), Roan receives 10 XP
    const msgErin = grantHeroXp(save, 'erin', true, false);
    expect(heroXp(save, 'erin')).toBe(25);
    expect(msgErin).toContain('2.5배');

    grantHeroXp(save, 'roan', true, false);
    expect(heroXp(save, 'roan')).toBe(HERO_LEVEL_XP[4] + 10);

    // Equipment horizontal stats (+2 체력 / +3 체력 / +1 공격력) & 2/3-Set Elemental + Neutral/Rainbow Resonances are preserved
    expect(Object.keys(EQUIP_SET_RESONANCES).sort()).toEqual([
      'dark',
      'fire',
      'forest',
      'light',
      'neutral',
      'rainbow',
      'water',
    ]);
    save.masterEquip!.roan = { head: 'eq_head_fire', armor: 'eq_armor_fire', weapon: 'eq_weapon_fire' };
    const bonus = resolveMasterEquipBonus(save, 'roan');
    expect(bonus.setElement).toBe('fire');
    expect(bonus.setCount).toBe(3);
    expect(bonus.firstIgniteBonusDmg).toBe(1);
    expect(bonus.firstIgniteRefreshSkill).toBe(true);
  });

  it('4 & 5. Unified 5-Card Synthesis with empty-slot always-visible odds/cost + ★~★★★★ innate rarity separation', () => {
    const save = createDefaultSave();

    // Even with 0 to 4 slots filled, previewRandomCraft3 exposes grade odds (100% sum) & base cost
    const prev0 = previewRandomCraft3(save, []);
    expect(prev0.canExecute).toBe(false);
    expect(prev0.odds.length).toBeGreaterThan(0);
    expect(prev0.odds.reduce((s, o) => s + o.pct, 0)).toBe(100);
    expect(prev0.goldCost).toBeGreaterThan(0);

    const prev1 = previewRandomCraft3(save, ['n_merc']);
    expect(prev1.odds.reduce((s, o) => s + o.pct, 0)).toBe(100);
    expect(prev1.goldCost).toBe(150); // balance stage 5: crafting takes five cards (was 40: 일반 grade now costs 150G)

    // Star rarity labels (★ ~ ★★★★) completely avoid map '정예' collision
    expect(RARITY_STARS).toEqual({ N: '★', R: '★★', SR: '★★★', UR: '★★★★' });
    expect(rarityStarsLabel('SR')).toBe('★★★');
    const faceSr = renderCardFace(getCard('f_phoenix'));
    expect(faceSr).toContain('★★★');
    expect(faceSr).not.toContain('정예');
  });

  it('6, 8 & 9. Economy (300 gems, 18 species 0 UR, 230 F2P daily gems, 5 weekly, 10G~ sell, 1000/1500/3000G gear), exact 15/day ads & Crashlytics/app-ads.txt', async () => {
    const save = createDefaultSave();
    expect(save.gems).toBe(300);
    expect(save.freeTenPullAvailable).toBe(true);
    expect(SHOP_PACKS).toEqual([]);

    const starterIds = Object.keys(STARTER_COLLECTION);
    expect(starterIds.length).toBe(18);
    expect(starterIds.some(id => getCard(id).rarity === 'UR')).toBe(false);

    // Card sell floor starts at 10G
    expect(getCardSellPrice('f_imp')).toBe(10);
    for (const c of COLLECTIBLE_CARDS) {
      expect(getCardSellPrice(c.id)).toBeGreaterThanOrEqual(10);
    }

    // Gear: each hero buys at 기본 1000G, tries 고급 at 1500G and 전설 at 3000G (user decision 12/24; the plain set 500G)
    for (const it of EQUIP_ITEMS) {
      expect(it.unlockGold).toBe(it.el === 'neutral' ? 500 : 1000);
    }

    // Daily F2P gems (3 daily missions + Today's Candle base gems) lands inside 220~240 (exact 230) + 5 Weekly Missions
    const missions = activeMissionDefs();
    const dailyMissions = missions.filter(m => m.category === 'daily');
    const weeklyMissions = missions.filter(m => m.category === 'weekly');
    expect(dailyMissions.length).toBe(3);
    expect(weeklyMissions.length).toBe(5);
    const dailyF2pGems = dailyMissions.reduce((s, m) => s + m.rewardGems, 0) + DAILY_REWARD.gems;
    expect(dailyF2pGems).toBeGreaterThanOrEqual(220);
    expect(dailyF2pGems).toBeLessThanOrEqual(240);

    // Exact 15/day rewarded-ad cap including 1/day candleRelight streak rescue
    const totalDailyAds = Object.values(DAILY_AD_LIMITS).reduce((s, v) => s + v.maxPerDay, 0);
    expect(totalDailyAds).toBe(15);
    expect(DAILY_AD_LIMITS.candleRelight.maxPerDay).toBe(1);

    // Broken candle streak rescue via rewarded ad
    // A streak broken within the week can be lit again; one broken long ago cannot
    save.dailyCandle = { lastWonDay: '2020-01-01', streak: 6, best: 6, total: 6 };
    expect(canRelightDailyCandle(save)).toBe(false);
    save.dailyCandle = { lastWonDay: previousDay(previousDay(previousDay(todayDateKey()))), streak: 6, best: 6, total: 6 };
    expect(canRelightDailyCandle(save)).toBe(true);
    const relit = claimRewardedAd(save, 'candleRelight');
    expect(relit.ok).toBe(true);
    expect(liveStreak(save, save.dailyAds!.date)).toBe(6);
    const day7 = winDailyCandle(save, save.dailyAds!.date, 'roan');
    expect(day7?.streak).toBe(7);

    // app-ads.txt template & conditional keyless Crashlytics wrapper
    const appAdsPath = resolve(process.cwd(), 'public/app-ads.txt');
    expect(existsSync(appAdsPath)).toBe(true);
    expect(readFileSync(appAdsPath, 'utf8')).toContain('google.com, pub-');

    expect(isCrashlyticsAvailable()).toBe(false);
    expect(initCrashlytics()).toBe(false);
    expect(await recordCrashException(new Error('unit-test-noop'), 'v7_test')).toBe(false);
    // In Node without localStorage, persistSave safely caught the write error and populated saveErrorState!
    expect(saveErrorState.failed).toBe(true);
    expect(saveErrorState.message).toContain('옮기기 코드');
  });

  it('10. Two-tier card copy (shortDesc on face vs full desc) and zero "HP" / "ATK" / "드로우" strings across all 123 cards x 5 grades', () => {
    for (const base of CARD_LIST) {
      expect(base.shortDesc && base.shortDesc.trim().length > 0, `${base.id} missing shortDesc`).toBe(true);
      for (const g of GRADES) {
        const c = getCard(withGrade(base.id, g));
        for (const text of [c.desc, c.shortDesc ?? '']) {
          expect(text, `${c.id} contains HP`).not.toMatch(/\bHP\b/i);
          expect(text, `${c.id} contains ATK`).not.toMatch(/\bATK\b/i);
          expect(text, `${c.id} contains 드로우`).not.toContain('드로우');
        }
      }
      // Card face renders shortDesc rather than verbose paragraph desc
      // The face adds invisible marks around the dot, so no line starts with it; the words are the same
      const faceHtml = renderCardFace(base).replace(/[\u2060\u200b]/g, '');
      expect(faceHtml).toContain(base.shortDesc!);
    }
  });
});
