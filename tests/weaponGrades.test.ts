import { describe, expect, it } from 'vitest';
import { EQUIP_ITEMS, gradeWeapon, resolveMasterEquipBonus, upgradeWeapon, WEAPON_GRADE_COST, weaponGradeStep } from '../src/data/equipment';
import type { Grade } from '../src/data/grades';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';

const weapons = EQUIP_ITEMS.filter(it => it.slot === 'weapon');

describe('weapon grades', () => {
  it('leaves a common weapon exactly as written', () => {
    for (const w of weapons) expect(gradeWeapon(w, 1)).toEqual(w);
  });

  it('adds something at every step of every weapon', () => {
    for (const w of weapons) {
      for (const g of [2, 3, 4, 5] as Grade[]) {
        expect(weaponGradeStep(w, g).text).not.toBe('');
        expect(gradeWeapon(w, g)).not.toEqual(gradeWeapon(w, (g - 1) as Grade));
      }
    }
  });

  it('spends gold, stops at legendary and reaches the hero in battle', () => {
    const save = createDefaultSave();
    const before = resolveMasterEquipBonus(save, 'kain');
    save.gold = WEAPON_GRADE_COST.reduce((a, b) => a + b, 0);
    for (const g of [2, 3, 4, 5]) expect(upgradeWeapon(save, 'eq_weapon_steel')).toMatchObject({ ok: true, grade: g });
    expect(save.gold).toBe(0);
    save.gold = 9999;
    expect(upgradeWeapon(save, 'eq_weapon_steel').ok).toBe(false);
    const after = resolveMasterEquipBonus(save, 'kain');
    expect(after.bonusAtk - before.bonusAtk).toBe(2);
    expect(after.bonusHp - before.bonusHp).toBe(8);
  });

  it('refuses without enough gold, without the weapon, or for other slots', () => {
    const save = createDefaultSave();
    save.gold = 79;
    expect(upgradeWeapon(save, 'eq_weapon_steel').ok).toBe(false);
    save.gold = 9999;
    expect(upgradeWeapon(save, 'eq_weapon_fire').ok).toBe(false);
    expect(upgradeWeapon(save, 'eq_head_iron').ok).toBe(false);
    expect(save.gold).toBe(9999);
  });

  it('survives saving and loading, and drops broken values', () => {
    const save = createDefaultSave();
    save.weaponGrades = { eq_weapon_steel: 3, eq_weapon_fire: 9 as Grade };
    expect(normalizeLoadedSave(JSON.parse(JSON.stringify(save))).weaponGrades).toEqual({ eq_weapon_steel: 3 });
  });
});
