import { describe, expect, it } from 'vitest';
import {
  EQUIP_ITEMS,
  findEquipDef,
  isEquipOwned,
  NO_GEAR,
  resolveMasterEquipBonus,
  sanitizeWornGear,
  STARTER_UNLOCKED_EQUIP,
} from '../src/data/equipment';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';

describe('gear room: release safeguards', () => {
  it('a new player starts with nothing worn, but owns the three free starter pieces', () => {
    const save = createDefaultSave();
    for (const eq of Object.values(save.masterEquip!)) expect(eq).toEqual({ head: NO_GEAR, armor: NO_GEAR, weapon: NO_GEAR });
    for (const id of STARTER_UNLOCKED_EQUIP) expect(isEquipOwned(save, id)).toBe(true);
  });

  it('empty slots add nothing: no numbers and no set effect', () => {
    const save = createDefaultSave();
    const bare = resolveMasterEquipBonus(save, 'roan');
    expect(bare.setBonusTitle).toBeUndefined();
    save.masterEquip!.roan = { head: 'eq_head_iron', armor: NO_GEAR, weapon: NO_GEAR };
    const hat = resolveMasterEquipBonus(save, 'roan');
    expect(hat.bonusHp - bare.bonusHp).toBe(3); // iron hat +3 health since balance stage 4
    expect(hat.setBonusTitle).toBeUndefined();
  });

  it('an empty slot is never read as the first piece in the list', () => {
    expect(findEquipDef(NO_GEAR)).toBeUndefined();
    expect(findEquipDef('eq_missing')).toBeUndefined();
  });

  it('loading drops worn pieces that do not exist, sit in the wrong slot or were never bought', () => {
    const save = createDefaultSave();
    const raw = JSON.parse(JSON.stringify(save));
    raw.masterEquip.roan = { head: 'eq_armor_fire', armor: 'eq_nothing', weapon: 'eq_weapon_dark' };
    raw.masterEquip.kain = { head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' };
    raw.unlockedEquip = [...STARTER_UNLOCKED_EQUIP, 'eq_gone'];
    const back = normalizeLoadedSave(raw);
    expect(back.masterEquip!.roan).toEqual({ head: NO_GEAR, armor: NO_GEAR, weapon: NO_GEAR });
    expect(back.masterEquip!.kain).toEqual({ head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' });
    expect(back.unlockedEquip).not.toContain('eq_gone');
  });

  it('a bought piece stays worn after loading', () => {
    const save = createDefaultSave();
    save.unlockedEquip = [...(save.unlockedEquip ?? []), 'eq_head_fire'];
    save.masterEquip!.kain = { head: 'eq_head_fire', armor: NO_GEAR, weapon: NO_GEAR };
    const back = normalizeLoadedSave(JSON.parse(JSON.stringify(save)));
    expect(back.masterEquip!.kain?.head).toBe('eq_head_fire');
  });

  it('sanitizeWornGear keeps only owned pieces that fit their slot', () => {
    const owned = { unlockedEquip: [...STARTER_UNLOCKED_EQUIP] };
    const bought = EQUIP_ITEMS.find(it => it.unlockGold > 0 && it.slot === 'armor')!;
    expect(sanitizeWornGear({ head: 'eq_head_iron', armor: bought.id, weapon: 42 }, owned)).toEqual({ head: 'eq_head_iron', armor: NO_GEAR, weapon: NO_GEAR });
    expect(sanitizeWornGear(null, owned)).toEqual({ head: NO_GEAR, armor: NO_GEAR, weapon: NO_GEAR });
  });
});
