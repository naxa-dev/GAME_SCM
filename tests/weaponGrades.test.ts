import { describe, expect, it } from 'vitest';
import { EQUIP_ITEMS, EQUIP_SET_RESONANCES, EQUIP_TIER_PRICE, equipTierOf, nextEquipTierPrice, resolveMasterEquipBonus } from '../src/data/equipment';
import { HERO_LEVEL_XP } from '../src/data/heroLevel';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';

describe('horizontal tactical equipment & set resonance (replacing legacy weapon grade bloat)', () => {
  // Balance stage 4: base stats differ by piece (a strong effect comes with less health), so the check is that every
  // piece says what it gives: "체력 +N" (or -N, 12/24) opens its text exactly when it changes health by N, and sigils
  // keep their +1 attack. The caps are the plain pieces': hat 4, back 6 since 12/24, when each piece got one clear strength
  it('keeps every piece honest about its base stats, within the slot budgets', () => {
    expect(EQUIP_ITEMS.length).toBe(18);
    for (const it of EQUIP_ITEMS) {
      const said = it.desc.match(/^체력 ([+-]\d+)/);
      expect(said ? Number(said[1]) : 0, it.id).toBe(it.bonusHp ?? 0);
      if (it.slot === 'head') expect(it.bonusHp ?? 0).toBeLessThanOrEqual(4);
      if (it.slot === 'armor') expect(it.bonusHp ?? 0).toBeLessThanOrEqual(6);
      expect(/공격력 \+1 ·/.test(it.desc), it.id).toBe(it.bonusAtk === 1);
      if (it.el !== 'neutral') {
        expect(it.rarity).toBe('SR');
        expect(it.unlockGold).toBe(EQUIP_TIER_PRICE[1]);
      } else {
        expect(it.unlockGold).toBe(500);
      }
    }
  });

  it('activates 2-Set and 3-Set Elemental Resonance as well as 3-Element Rainbow Strategist Resonance', () => {
    const save = createDefaultSave();

    // 1. 2-Set Water + 1 Fire -> Water 2-Set Resonance
    save.masterEquip!.kain = { head: 'eq_head_water', armor: 'eq_armor_water', weapon: 'eq_weapon_fire' };
    const twoSet = resolveMasterEquipBonus(save, 'kain');
    expect(twoSet.bonusHp).toBe(-2); // water hat 0, water back 0, fire sigil -2 (12/24)
    expect(twoSet.bonusAtk).toBe(1);
    expect(twoSet.setElement).toBe('water');
    expect(twoSet.setCount).toBe(2);
    expect(twoSet.firstDisplaceBonusDmg).toBe(1);
    expect(twoSet.firstShatterAdjFreeze).toBeUndefined();

    // 2. 3-Set Dark -> Dark 3-Set Resonance; the floor circle follows the emblem's bought tier, not the set
    save.masterEquip!.nox = { head: 'eq_head_dark', armor: 'eq_armor_dark', weapon: 'eq_weapon_dark' };
    const threeSet = resolveMasterEquipBonus(save, 'nox');
    expect(threeSet.setElement).toBe('dark');
    expect(threeSet.setCount).toBe(3);
    expect(threeSet.ephemeralAtkBonus).toBe(1);
    expect(threeSet.firstReviveOrPactDraw).toBe(true);
    expect(equipTierOf(save, 'nox', 'eq_weapon_dark')).toBe(1);
    save.heroXp = { nox: HERO_LEVEL_XP[9] }; // Lv.10 does not change looks
    expect(equipTierOf(save, 'nox', 'eq_weapon_dark')).toBe(1);
    expect(nextEquipTierPrice(save, 'nox', 'eq_weapon_dark')).toBe(1500);
    save.heroEquipTiers = { nox: { eq_weapon_dark: 2 } };
    expect(equipTierOf(save, 'nox', 'eq_weapon_dark')).toBe(2);
    expect(nextEquipTierPrice(save, 'nox', 'eq_weapon_dark')).toBe(3000);
    save.heroEquipTiers = { nox: { eq_weapon_dark: 3 } };
    expect(equipTierOf(save, 'nox', 'eq_weapon_dark')).toBe(3);
    expect(nextEquipTierPrice(save, 'nox', 'eq_weapon_dark')).toBeNull();

    // 3. 3 Distinct Elements -> Rainbow Strategist Set
    save.masterEquip!.sera = { head: 'eq_head_light', armor: 'eq_armor_forest', weapon: 'eq_weapon_water' };
    const rainbow = resolveMasterEquipBonus(save, 'sera');
    expect(rainbow.setElement).toBe('rainbow');
    expect(rainbow.setBonusTitle).toBe(EQUIP_SET_RESONANCES.rainbow.name);
    expect(rainbow.rainbowExtraRedraw).toBe(true);
    expect(rainbow.rainbowExtraMove).toBe(true);
  });

  it('a look tier changes only the looks: the numbers stay the same', () => {
    const save = createDefaultSave();
    save.masterEquip!.nox = { head: 'eq_head_dark', armor: 'eq_armor_dark', weapon: 'eq_weapon_dark' };
    const before = resolveMasterEquipBonus(save, 'nox');
    save.heroEquipTiers = { nox: { eq_weapon_dark: 3, eq_head_dark: 3, eq_armor_dark: 2 } };
    expect(resolveMasterEquipBonus(save, 'nox')).toEqual(before);
  });

  it('drops the old weapon grade data on load', () => {
    const save = createDefaultSave() as ReturnType<typeof createDefaultSave> & { weaponGrades?: unknown };
    save.weaponGrades = { eq_weapon_steel: 3 };
    expect('weaponGrades' in normalizeLoadedSave(JSON.parse(JSON.stringify(save)))).toBe(false);
  });
});
