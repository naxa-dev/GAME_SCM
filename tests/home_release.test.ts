import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getFeatureUnlockStatus, nextUnlockHint } from '../src/data/worldMap';
import { isTowerOpen } from '../src/data/tower';
import { canClaimAttendanceToday, createDefaultSave, hasClaimableMissionOrAttendance, normalizeLoadedSave } from '../src/state/storage';
import { getRemainingDailyAdCount, todayDateKey } from '../src/state/platformServices';

let writes = 0;
function stubStorage() {
  const data = new Map<string, string>();
  writes = 0;
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => {
      writes++;
      data.set(k, String(v));
    },
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

describe('home: what the next gate opens', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('the hint names exactly what the gate opens, step by step', () => {
    const save = createDefaultSave();
    const steps: [number, string, ('deck' | 'equip' | 'shop' | 'craft' | 'skirmish')[]][] = [
      [0, '2관문', ['deck', 'equip']],
      [2, '3관문', ['shop']],
      [3, '4관문', ['craft']],
      [4, '5관문', ['skirmish']],
    ];
    for (const [cleared, gate, opens] of steps) {
      save.clearedStages = Array.from({ length: cleared }, (_, i) => `border_${i + 1}`);
      expect(nextUnlockHint(save).startsWith(gate)).toBe(true);
      for (const f of opens) {
        expect(getFeatureUnlockStatus(save, f).unlocked).toBe(false);
        expect(getFeatureUnlockStatus(save, f).reqText).toContain(gate);
      }
      // One more gate and they open
      save.clearedStages.push(`border_${cleared + 1}`);
      if (cleared === 0) save.clearedStages.push('border_2');
      for (const f of opens) expect(getFeatureUnlockStatus(save, f).unlocked).toBe(true);
    }
    // The last step names the daily challenges too, which open with the same gate
    save.clearedStages = ['border_1', 'border_2', 'border_3', 'border_4'];
    expect(nextUnlockHint(save)).toContain('오늘의 촛불');
    expect(nextUnlockHint(save)).toContain('시련의 탑');
    expect(isTowerOpen(save)).toBe(false);
  });

  it('missions are always open', () => {
    expect(getFeatureUnlockStatus(createDefaultSave(), 'missions').unlocked).toBe(true);
  });
});

describe('home: drawing the dots never writes the save', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('the mission and attendance checks only read', () => {
    const save = createDefaultSave();
    writes = 0;
    expect(canClaimAttendanceToday(save)).toBe(true);
    expect(hasClaimableMissionOrAttendance(save)).toBe(true);
    expect(writes).toBe(0);
  });

  it('the store dot day is kept on load and a fresh day has ads left', () => {
    const save = createDefaultSave();
    const today = todayDateKey();
    const loaded = normalizeLoadedSave({ ...JSON.parse(JSON.stringify(save)), storeSeenDay: today });
    expect(loaded.storeSeenDay).toBe(today);
    expect(normalizeLoadedSave(JSON.parse(JSON.stringify(save))).storeSeenDay).toBeUndefined();
    expect(getRemainingDailyAdCount(save, 'gems')).toBeGreaterThan(0);
  });
});
