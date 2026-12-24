import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { grantEquip } from '../src/data/equipment';
import { ACH_GROUPS, achMetal, claimAllReadyMissions, createDefaultSave, MISSION_DEFS } from '../src/state/storage';

const ACH = MISSION_DEFS.filter(m => m.category === 'achievement');

describe('achievements (12/24)', () => {
  it('every one sits on a shelf that is shown, has its medal picture and starts unearned', () => {
    const fresh = createDefaultSave();
    expect(new Set(MISSION_DEFS.map(m => m.id)).size).toBe(MISSION_DEFS.length);
    for (const m of ACH) {
      expect(ACH_GROUPS.map(g => g[0]), m.id).toContain(m.group);
      expect(existsSync(`public/assets/ui/medal_${m.group}${achMetal(m)}.png`), m.id).toBe(true);
      expect(m.progressOf(fresh), m.id).toBeLessThan(m.target);
    }
  });

  it('gear, tower and candle records count toward theirs', () => {
    const save = createDefaultSave();
    const now = (id: string) => ACH.find(m => m.id === id)!.progressOf(save);
    for (const slot of ['head', 'armor', 'weapon']) grantEquip(save, 'kain', `eq_${slot}_fire`);
    expect(now('m_ach_gear9')).toBe(3);
    expect(now('m_ach_set3')).toBe(0);
    save.masterEquip!.kain = { head: 'eq_head_fire', armor: 'eq_armor_fire', weapon: 'eq_weapon_fire' };
    expect(now('m_ach_set3')).toBe(1);
    save.heroEquipTiers = { kain: { eq_head_fire: 3 } };
    expect(now('m_ach_gear_legend')).toBe(1);
    save.tower = { best: 25 };
    expect(now('m_ach_tower25')).toBe(25);
    save.hardClearedStages = ['forest_15', 'fire_15', 'forest_14'];
    expect(now('m_ach_hard5')).toBe(2);
  });

  it('collect all on one tab leaves the other tab alone, and pays each once', () => {
    const save = createDefaultSave();
    save.clearedStages = ['border_1', 'border_2', 'border_3', 'border_4', 'border_5'];
    grantEquip(save, 'kain', 'eq_head_fire');
    const gems = save.gems ?? 0;
    const missions = claimAllReadyMissions(save, new Date(), 'missions');
    expect(save.missions!.claimed).not.toContain('m_ach_gear1');
    const ach = claimAllReadyMissions(save, new Date(), 'achievements');
    expect(save.missions!.claimed).toContain('m_ach_gear1');
    expect(save.gems).toBe(gems + missions.totalGems + ach.totalGems);
    expect(claimAllReadyMissions(save, new Date(), 'achievements').count).toBe(0);
  });
});
