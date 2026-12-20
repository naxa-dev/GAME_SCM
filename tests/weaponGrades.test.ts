import { describe, expect, it } from 'vitest';
import {
  EQUIP_ITEMS,
  equipGains,
  gradeOffers,
  GOLD_PER_MISSING_WIN,
  ownsEquip,
  recordEquipWin,
  resolveMasterEquipBonus,
  setBonusOf,
  STARTER_UNLOCKED_EQUIP,
  upgradeEquip,
  WINS_TO_GRADE,
} from '../src/data/equipment';
import { equipSourceText } from '../src/data/gearSources';
import type { Grade } from '../src/data/grades';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';

describe('gear growth', () => {
  it('every piece is won somewhere, none is bought', () => {
    for (const it of EQUIP_ITEMS) expect(equipSourceText(it.id)).not.toBe('');
    expect(EQUIP_ITEMS.some(it => 'unlockGold' in it)).toBe(false);
  });

  it('offers one gain at grades 2 and 3 and two at grades 4 and 5', () => {
    for (const it of EQUIP_ITEMS)
      for (const g of [2, 3, 4, 5] as Grade[]) expect(gradeOffers(it, g)).toHaveLength(g >= 4 ? 2 : 1);
  });

  it('grows with wins, for free once the wins are there', () => {
    const save = createDefaultSave();
    save.gold = 0;
    expect(upgradeEquip(save, 'eq_head_iron').ok).toBe(false);
    for (let i = 0; i < WINS_TO_GRADE[1]; i++) recordEquipWin(save, 'kain');
    expect(upgradeEquip(save, 'eq_head_iron')).toMatchObject({ ok: true, grade: 2, gold: 0 });
  });

  it('gold pays for the wins still missing', () => {
    const save = createDefaultSave();
    recordEquipWin(save, 'kain');
    save.gold = (WINS_TO_GRADE[1] - 1) * GOLD_PER_MISSING_WIN;
    expect(upgradeEquip(save, 'eq_weapon_steel').ok).toBe(true);
    expect(save.gold).toBe(0);
  });

  it('keeps the gain picked at grade 4 and 5 and it reaches the hero', () => {
    const save = createDefaultSave();
    save.gold = 99999;
    for (const g of [2, 3, 4, 5]) expect(upgradeEquip(save, 'eq_armor_leather', 1).grade).toBe(g);
    const texts = equipGains(save, EQUIP_ITEMS.find(i => i.id === 'eq_armor_leather')!).map(g => g.text);
    expect(texts).toContain('첫 차례 소울 +1');
    expect(texts).toContain('처음 받는 피해 3 막기');
    const b = resolveMasterEquipBonus(save, 'kain');
    expect(b.firstTurnMana).toBeGreaterThanOrEqual(1);
  });

  it('refuses gear the player has not won', () => {
    const save = createDefaultSave();
    save.gold = 99999;
    expect(ownsEquip(save, 'eq_weapon_fire')).toBe(false);
    expect(upgradeEquip(save, 'eq_weapon_fire').ok).toBe(false);
  });

  it('gives a set bonus for three pieces of one land', () => {
    const save = createDefaultSave();
    expect(setBonusOf(save, 'kain')).toBeNull();
    save.unlockedEquip = [...STARTER_UNLOCKED_EQUIP, 'eq_head_fire', 'eq_armor_fire', 'eq_weapon_fire'];
    save.masterEquip!.kain = { head: 'eq_head_fire', armor: 'eq_armor_fire', weapon: 'eq_weapon_fire' };
    const before = resolveMasterEquipBonus({ ...save, masterEquip: { ...save.masterEquip!, kain: { ...save.masterEquip!.kain, head: 'eq_head_iron' } } }, 'kain');
    expect(setBonusOf(save, 'kain')?.el).toBe('fire');
    expect(resolveMasterEquipBonus(save, 'kain').bonusAtk).toBeGreaterThan(before.bonusAtk);
  });

  it('old saves keep grades and get gear they already earned by stars', () => {
    const save = createDefaultSave();
    save.weaponGrades = { eq_weapon_steel: 3, eq_weapon_fire: 9 as Grade };
    save.stageStars = { border_5: [true, true, true] };
    const back = normalizeLoadedSave(JSON.parse(JSON.stringify(save)));
    expect(back.weaponGrades).toEqual({ eq_weapon_steel: 3 });
    expect(back.unlockedEquip).toContain('eq_armor_fire');
  });
});

import { isHeroOpen, sealProgress } from '../src/data/heroes';
import { unsealHeroes } from '../src/state/storage';

describe('hero seals', () => {
  it('frees Sera when the light guardian falls, with her deck', () => {
    const save = createDefaultSave();
    expect(isHeroOpen(save, 'sera')).toBe(false);
    save.clearedStages = ['light_1', 'light_2'];
    expect(sealProgress(save, 'sera')).toBe(2);
    expect(unsealHeroes(save)).toEqual([]);
    save.clearedStages.push('light_15');
    expect(unsealHeroes(save)).toEqual(['sera']);
    expect(isHeroOpen(save, 'sera')).toBe(true);
    expect(isHeroOpen(save, 'nox')).toBe(false);
    expect(save.decks[1].masterId).toBe('sera');
    expect(unsealHeroes(save)).toEqual([]);
  });
});
