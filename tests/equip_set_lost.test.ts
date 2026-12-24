import { describe, expect, it } from 'vitest';
import { EQUIP_SET_RESONANCES, lostSetLines, resolveMasterEquipBonus } from '../src/data/equipment';
import { createDefaultSave } from '../src/state/storage';

// The gear screen's "잃는 효과" line: only what really goes away (TODO 꾸미기 item, 2026-12-24)
describe('set change: lost lines', () => {
  const wear = (head: string, armor: string, weapon: string) => {
    const save = createDefaultSave();
    save.unlockedEquip = ['eq_head_iron', 'eq_armor_leather', 'eq_weapon_steel', 'eq_weapon_fire', 'eq_head_fire', 'eq_armor_fire'];
    save.masterEquip = { ...save.masterEquip!, roan: { head, armor, weapon } };
    return resolveMasterEquipBonus(save, 'roan');
  };

  it('3-set to the same 2-set loses only the 3-set line (the ward +2 line stays)', () => {
    const now = wear('eq_head_iron', 'eq_armor_leather', 'eq_weapon_steel');
    const next = wear('eq_head_iron', 'eq_armor_leather', 'eq_weapon_fire');
    expect(now.setCount).toBe(3);
    expect(next.setCount).toBe(2);
    const plain = EQUIP_SET_RESONANCES.neutral;
    expect(lostSetLines(now, next)).toEqual([plain.threeSetDesc]);
    expect(lostSetLines(now, next)).not.toContain(plain.twoSetDesc);
  });

  it('a set that goes away entirely loses all its lines; gaining a set loses nothing', () => {
    const two = wear('eq_head_iron', 'eq_armor_leather', 'eq_weapon_fire');
    const lost = lostSetLines(two, wear('eq_head_fire', 'eq_armor_leather', 'eq_weapon_fire'));
    expect(lost).toEqual([EQUIP_SET_RESONANCES.neutral.twoSetDesc]);
    expect(lostSetLines(two, wear('eq_head_iron', 'eq_armor_leather', 'eq_weapon_steel'))).toEqual([]);
  });
});
