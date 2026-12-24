import { describe, expect, it } from 'vitest';
import {
  EQUIP_ITEMS,
  findEquipDef,
  EQUIP_UP_PCT,
  equipTierOf,
  grantEquip,
  isEquipOwned,
  NO_GEAR,
  resolveMasterEquipBonus,
  sanitizeWornGear,
  PLAIN_EQUIP,
  tryUpgradeEquip,
} from '../src/data/equipment';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';

describe('gear room: release safeguards', () => {
  it('a new player starts with nothing worn and nothing owned: even the plain pieces are bought (12/24)', () => {
    const save = createDefaultSave();
    for (const eq of Object.values(save.masterEquip!)) expect(eq).toEqual({ head: NO_GEAR, armor: NO_GEAR, weapon: NO_GEAR });
    for (const it of EQUIP_ITEMS) expect(isEquipOwned(save, 'roan', it.id), it.id).toBe(false);
    for (const id of PLAIN_EQUIP) expect(findEquipDef(id)!.unlockGold).toBe(500);
  });

  it('empty slots add nothing: no numbers and no set effect', () => {
    const save = createDefaultSave();
    const bare = resolveMasterEquipBonus(save, 'roan');
    expect(bare.setBonusTitle).toBeUndefined();
    save.masterEquip!.roan = { head: 'eq_head_iron', armor: NO_GEAR, weapon: NO_GEAR };
    const hat = resolveMasterEquipBonus(save, 'roan');
    expect(hat.bonusHp - bare.bonusHp).toBe(4); // iron hat +4 health since 12/24 (it is bought now)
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
    raw.heroEquip = { roan: ['eq_gone'], kain: ['eq_weapon_dark'] };
    const back = normalizeLoadedSave(raw);
    expect(back.masterEquip!.roan).toEqual({ head: NO_GEAR, armor: NO_GEAR, weapon: NO_GEAR });
    expect(back.masterEquip!.kain).toEqual({ head: 'eq_head_iron', armor: 'eq_armor_leather', weapon: 'eq_weapon_steel' });
    expect(back.heroEquip!.roan).toEqual([]); // the dark sigil is Kain's, so Roan cannot wear it
  });

  it('a bought piece stays worn after loading', () => {
    const save = createDefaultSave();
    grantEquip(save, 'kain', 'eq_head_fire');
    save.masterEquip!.kain = { head: 'eq_head_fire', armor: NO_GEAR, weapon: NO_GEAR };
    const back = normalizeLoadedSave(JSON.parse(JSON.stringify(save)));
    expect(back.masterEquip!.kain?.head).toBe('eq_head_fire');
  });

  it('sanitizeWornGear keeps only owned pieces that fit their slot', () => {
    const owned = { heroEquip: { roan: ['eq_head_iron'] } };
    const bought = EQUIP_ITEMS.find(it => it.unlockGold > 0 && it.slot === 'armor')!;
    expect(sanitizeWornGear({ head: 'eq_head_iron', armor: bought.id, weapon: 42 }, owned, 'roan')).toEqual({ head: 'eq_head_iron', armor: NO_GEAR, weapon: NO_GEAR });
    expect(sanitizeWornGear(null, owned, 'roan')).toEqual({ head: NO_GEAR, armor: NO_GEAR, weapon: NO_GEAR });
  });

  it('a record from when the plain set was free keeps the plain pieces a hero wore or raised', () => {
    const raw = JSON.parse(JSON.stringify(createDefaultSave()));
    raw.heroEquip = { kain: ['eq_head_fire'] };
    raw.masterEquip.kain = { head: 'eq_head_fire', armor: 'eq_armor_leather', weapon: NO_GEAR };
    raw.heroEquipTiers = { roan: { eq_weapon_steel: 2 } };
    const back = normalizeLoadedSave(raw);
    expect(back.heroEquip!.kain).toEqual(['eq_head_fire', 'eq_armor_leather']);
    expect(back.masterEquip!.kain?.armor).toBe('eq_armor_leather');
    expect(equipTierOf(back, 'roan', 'eq_weapon_steel')).toBe(2);
    expect(isEquipOwned(back, 'sera', 'eq_armor_leather')).toBe(false);
  });

  it('every piece does something of its own, and says it', () => {
    const texts = EQUIP_ITEMS.map(it => it.desc);
    expect(new Set(texts).size).toBe(EQUIP_ITEMS.length);
    for (const it of EQUIP_ITEMS) expect(it.trait.length, it.id).toBeGreaterThan(1);
  });

  it('gear belongs to one hero: another hero buys and raises their own', () => {
    const save = createDefaultSave();
    save.gold = 100000;
    grantEquip(save, 'kain', 'eq_head_fire');
    expect(isEquipOwned(save, 'kain', 'eq_head_fire')).toBe(true);
    expect(isEquipOwned(save, 'roan', 'eq_head_fire')).toBe(false);
    expect(tryUpgradeEquip(save, 'roan', 'eq_head_fire', () => 0)).toBeNull();
    grantEquip(save, 'kain', 'eq_head_iron');
    expect(tryUpgradeEquip(save, 'kain', 'eq_head_iron', () => 0)).toEqual({ up: true, tier: 2 });
    expect(equipTierOf(save, 'roan', 'eq_head_iron')).toBe(1);
  });

  it('a try pays every time, follows the shown odds and never lowers the tier', () => {
    const save = createDefaultSave();
    grantEquip(save, 'roan', 'eq_head_iron');
    save.gold = 6000;
    const at = (pct: number) => () => pct / 100;
    expect(tryUpgradeEquip(save, 'roan', 'eq_head_iron', at(EQUIP_UP_PCT[2]))).toEqual({ up: false, tier: 1 });
    expect(save.gold).toBe(4500);
    expect(tryUpgradeEquip(save, 'roan', 'eq_head_iron', at(EQUIP_UP_PCT[2] - 1))).toEqual({ up: true, tier: 2 });
    expect(tryUpgradeEquip(save, 'roan', 'eq_head_iron', at(EQUIP_UP_PCT[3]))).toEqual({ up: false, tier: 2 });
    expect(save.gold).toBe(0);
    expect(tryUpgradeEquip(save, 'roan', 'eq_head_iron', at(0))).toBeNull(); // no gold left
  });

  it('a record from when gear was shared keeps it on every hero', () => {
    const raw = JSON.parse(JSON.stringify(createDefaultSave()));
    delete raw.heroEquip;
    raw.unlockedEquip = [...PLAIN_EQUIP, 'eq_head_fire'];
    raw.equipTiers = { eq_head_fire: 3 };
    raw.masterEquip.kain = { head: 'eq_head_fire', armor: NO_GEAR, weapon: NO_GEAR };
    const back = normalizeLoadedSave(raw);
    expect(back.masterEquip!.kain?.head).toBe('eq_head_fire');
    expect(isEquipOwned(back, 'nox', 'eq_head_fire')).toBe(true);
    expect(equipTierOf(back, 'nox', 'eq_head_fire')).toBe(3);
    expect('unlockedEquip' in back).toBe(false);
    expect(normalizeLoadedSave(JSON.parse(JSON.stringify(back)))).toEqual(back);
  });
});
