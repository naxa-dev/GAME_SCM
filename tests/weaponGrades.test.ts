import { describe, expect, it } from 'vitest';
import { EQUIP_ITEMS, EQUIP_SET_RESONANCES, equipVisualGradeOf, resolveMasterEquipBonus } from '../src/data/equipment';
import type { Grade } from '../src/data/grades';
import { HERO_LEVEL_XP } from '../src/data/heroLevel';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';

describe('horizontal tactical equipment & set resonance (replacing legacy weapon grade bloat)', () => {
  it('enforces uniform non-inflationary base stats across all 18 equipment pieces (+2 HP / +3 HP / +1 ATK)', () => {
    expect(EQUIP_ITEMS.length).toBe(18);
    for (const it of EQUIP_ITEMS) {
      if (it.slot === 'head') expect(it.bonusHp).toBe(2);
      if (it.slot === 'armor') expect(it.bonusHp).toBe(3);
      if (it.slot === 'weapon') expect(it.bonusAtk).toBe(1);
      if (it.el !== 'neutral') {
        expect(it.rarity).toBe('SR');
        const expectedGold = it.slot === 'head' ? 150 : it.slot === 'armor' ? 300 : 600;
        expect(it.unlockGold).toBe(expectedGold);
      } else {
        expect(it.unlockGold).toBe(0);
      }
    }
  });

  it('activates 2-Set and 3-Set Elemental Resonance as well as 3-Element Rainbow Strategist Resonance', () => {
    const save = createDefaultSave();

    // 1. 2-Set Water + 1 Fire -> Water 2-Set Resonance
    save.masterEquip!.kain = { head: 'eq_head_water', armor: 'eq_armor_water', weapon: 'eq_weapon_fire' };
    const twoSet = resolveMasterEquipBonus(save, 'kain');
    expect(twoSet.bonusHp).toBe(5);
    expect(twoSet.bonusAtk).toBe(1);
    expect(twoSet.setElement).toBe('water');
    expect(twoSet.setCount).toBe(2);
    expect(twoSet.firstDisplaceBonusDmg).toBe(1);
    expect(twoSet.firstShatterAdjFreeze).toBeUndefined();

    // 2. 3-Set Dark -> Dark 3-Set Resonance + Visual Floor Grade 4 (or 5 at Lv.10!)
    save.masterEquip!.nox = { head: 'eq_head_dark', armor: 'eq_armor_dark', weapon: 'eq_weapon_dark' };
    const threeSet = resolveMasterEquipBonus(save, 'nox');
    expect(threeSet.setElement).toBe('dark');
    expect(threeSet.setCount).toBe(3);
    expect(threeSet.ephemeralAtkBonus).toBe(1);
    expect(threeSet.firstReviveOrPactDraw).toBe(true);
    expect(equipVisualGradeOf(save, 'nox')).toBe(4);

    save.heroXp = { nox: HERO_LEVEL_XP[9] }; // Lv.10 Awakening
    expect(equipVisualGradeOf(save, 'nox')).toBe(5);

    // 3. 3 Distinct Elements -> Rainbow Strategist Set
    save.masterEquip!.sera = { head: 'eq_head_light', armor: 'eq_armor_forest', weapon: 'eq_weapon_water' };
    const rainbow = resolveMasterEquipBonus(save, 'sera');
    expect(rainbow.setElement).toBe('rainbow');
    expect(rainbow.setBonusTitle).toBe(EQUIP_SET_RESONANCES.rainbow.name);
    expect(rainbow.rainbowExtraRedraw).toBe(true);
    expect(rainbow.rainbowExtraMove).toBe(true);
  });

  it('preserves legacy weaponGrades silently on save normalization while dropping out-of-range values', () => {
    const save = createDefaultSave();
    save.weaponGrades = { eq_weapon_steel: 3, eq_weapon_fire: 9 as Grade };
    expect(normalizeLoadedSave(JSON.parse(JSON.stringify(save))).weaponGrades).toEqual({ eq_weapon_steel: 3 });
  });
});
