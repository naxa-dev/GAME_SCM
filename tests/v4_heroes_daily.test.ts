import { describe, expect, it } from 'vitest';
import { dailyCandleFor, liveStreak, winDailyCandle } from '../src/data/daily';
import { STARTER_DECK } from '../src/data/stages';
import { applyAction, getUltimateTargets, isUltimateReady, legalActions, newGame } from '../src/engine/gameEngine';
import { activeMissionDefs, createDefaultSave, todaysDailyIds } from '../src/state/storage';
import type { MasterDef } from '../src/types';

function duel(hero: MasterDef['id'], foe: MasterDef['id'] = 'kain', boss = false) {
  const { state } = newGame({
    players: [
      { name: 'P0', masterId: hero, deck: STARTER_DECK, noShuffle: true },
      { name: 'P1', masterId: foe, deck: STARTER_DECK, noShuffle: true },
    ],
    seed: 7,
    first: 0,
    terrain: boss ? 'fire' : undefined,
    isBossStage: boss,
  });
  return state;
}

describe('v4 hero skills and ultimates', () => {
  it('ultimate unlocks only at half HP, once per battle', () => {
    const st = duel('sera');
    expect(isUltimateReady(st.p[0])).toBe(false);
    st.p[0].hp = Math.floor(st.p[0].maxHp / 2);
    expect(isUltimateReady(st.p[0])).toBe(true);
    expect(legalActions(st).some(a => a.type === 'masterUltimate')).toBe(true);
    const before = st.p[0].hp;
    const ev = applyAction(st, { type: 'masterUltimate', target: { side: 0, slot: st.p[0].masterSlot } });
    expect(ev.some(e => e.kind === 'masterUltimate')).toBe(true);
    expect(st.p[0].hp).toBe(before + 6);
    expect(st.p[0].ultUsed).toBe(true);
    expect(legalActions(st).some(a => a.type === 'masterUltimate')).toBe(false);
  });

  it('Nox ultimate calls souls and hits the rival hero for each one', () => {
    const st = duel('nox');
    st.p[0].hp = 5;
    const foeHp = st.p[1].hp;
    const empty = st.p[0].board.filter((c, i) => !c && i !== st.p[0].masterSlot).length;
    applyAction(st, { type: 'masterUltimate', target: { side: 0, slot: st.p[0].masterSlot } });
    const souls = st.p[0].board.filter(c => c?.cardId === 'tok_soul').length;
    expect(souls).toBe(Math.min(3, empty));
    expect(st.p[1].hp).toBe(foeHp - souls);
  });

  it('Kain ultimate burns a whole column', () => {
    const st = duel('kain', 'sera');
    st.p[0].hp = 4;
    const t = getUltimateTargets(st, 0).find(x => x && x.slot % 3 === st.p[1].masterSlot % 3)!;
    const foeHp = st.p[1].hp;
    applyAction(st, { type: 'masterUltimate', target: t });
    expect(st.p[1].hp).toBeLessThanOrEqual(foeHp - 4);
  });

  it('bosses do not get a hero ultimate, they warn before big blows instead', () => {
    const st = duel('kain', 'sera', true);
    st.p[1].hp = 1;
    expect(getUltimateTargets(st, 1)).toEqual([]);
    // Play several turns: a warning (bossIntent) must come before a strike (bossStrike)
    let sawIntent = false;
    let strikeBeforeIntent = false;
    for (let i = 0; i < 10 && st.winner === null; i++) {
      st.p[1].hp = Math.max(st.p[1].hp, 20);
      st.p[0].hp = Math.max(st.p[0].hp, 20);
      const ev = applyAction(st, { type: 'endTurn' });
      if (ev.some(e => e.kind === 'bossStrike') && !sawIntent) strikeBeforeIntent = true;
      if (ev.some(e => e.kind === 'bossIntent')) sawIntent = true;
    }
    expect(sawIntent).toBe(true);
    expect(strikeBeforeIntent).toBe(false);
  });
});

describe('v4 daily candle and rotating missions', () => {
  it('same day gives the same fight; streak grows on back-to-back days and breaks after a gap', () => {
    const save = createDefaultSave();
    const a = dailyCandleFor(save, '2026-12-19');
    const b = dailyCandleFor(save, '2026-12-19');
    expect(a.stage.id).toBe(b.stage.id);
    expect(a.hero).toBe(b.hero);

    const gems = save.gems ?? 0;
    expect(winDailyCandle(save, '2026-12-19', 'kain')?.streak).toBe(1);
    expect(winDailyCandle(save, '2026-12-19', 'kain')).toBeNull();
    expect(save.gems).toBe(gems + 80);
    winDailyCandle(save, '2026-12-20', 'sera');
    const third = winDailyCandle(save, '2026-12-21', 'nox');
    expect(third?.streak).toBe(3);
    expect(third?.cardId).toBeTruthy();
    expect(liveStreak(save, '2026-12-22')).toBe(3);
    expect(liveStreak(save, '2026-12-24')).toBe(0);
  });

  it('three daily missions change from day to day', () => {
    const seen = new Set<string>();
    for (let d = 1; d <= 14; d++) {
      const ids = todaysDailyIds(new Date(2026, 11, d));
      expect(ids.length).toBe(3);
      expect(new Set(ids).size).toBe(3);
      seen.add(ids.join(','));
    }
    expect(seen.size).toBeGreaterThan(7);
    expect(activeMissionDefs(new Date(2026, 11, 3)).filter(m => m.category === "daily").length).toBe(3);
  });
});

describe('v4 rivals never field their own lookalike', () => {
  it('every gate deck, after the swap, holds no creature drawn like the rival', async () => {
    const { WORLD_REGIONS } = await import('../src/data/worldMap');
    const { withoutLookalikes } = await import('../src/engine/setup');
    const { getCard } = await import('../src/data/cards');
    for (const st of WORLD_REGIONS.flatMap(r => r.stages)) {
      if (!st.sprite || st.guardian) continue;
      const deck = withoutLookalikes(st.deck, st.sprite);
      for (const id of deck) expect(getCard(id).motif, `${st.id} ${id}`).not.toBe(st.sprite);
    }
  });
});

describe('v4 long goals: hero levels and the trial tower', () => {
  it('hero levels rise with wins and add health and perks', async () => {
    const { grantHeroXp, heroLevel } = await import('../src/data/heroLevel');
    const { resolveMasterEquipBonus } = await import('../src/data/equipment');
    const save = createDefaultSave();
    const base = resolveMasterEquipBonus(save, 'kain');
    expect(heroLevel(save, 'kain')).toBe(1);
    for (let i = 0; i < 9; i++) grantHeroXp(save, 'kain', true, false);
    expect(heroLevel(save, 'kain')).toBe(4);
    const now = resolveMasterEquipBonus(save, 'kain');
    expect(now.bonusHp).toBe(base.bonusHp + 3);
    expect(now.skillPowerBonus).toBe(base.skillPowerBonus + 1);
    expect(heroLevel(save, 'sera')).toBe(1);
    const { perkToPick, setHeroPerk } = await import('../src/data/heroLevel');
    expect(perkToPick(save, 'kain')).toBe(0);
    setHeroPerk(save, 'kain', 0, 1);
    expect(perkToPick(save, 'kain')).toBe(-1);
    const picked = resolveMasterEquipBonus(save, 'kain');
    expect(picked.skillPowerBonus).toBe(base.skillPowerBonus);
    expect(picked.bonusHp).toBe(base.bonusHp + 7);
    setHeroPerk(save, 'kain', 1, 1);
    expect(save.heroPerks?.kain?.[1] ?? null).toBe(null);
  });

  it('tower floors grow stronger, every fifth is a guardian, rewards come once', async () => {
    const { towerFloor, clearTowerFloor, nextTowerFloor } = await import('../src/data/tower');
    expect(towerFloor(5).isGuardian).toBe(true);
    expect(towerFloor(4).isGuardian).toBe(false);
    expect(towerFloor(30).stage.hp).toBeGreaterThan(towerFloor(1).stage.hp);
    const save = createDefaultSave();
    const gems = save.gems ?? 0;
    expect(clearTowerFloor(save, 1)?.gems).toBeGreaterThan(0);
    expect(clearTowerFloor(save, 1)).toBeNull();
    expect(save.gems).toBeGreaterThan(gems);
    expect(nextTowerFloor(save)).toBe(2);
  });

  it('a seven-day candle streak gives a heroic card', () => {
    const save = createDefaultSave();
    let last = null as ReturnType<typeof winDailyCandle>;
    for (let d = 1; d <= 7; d++) last = winDailyCandle(save, `2026-12-0${d}`, 'nox');
    expect(last?.streak).toBe(7);
    expect(last?.cardId?.endsWith('~4')).toBe(true);
  });
});
