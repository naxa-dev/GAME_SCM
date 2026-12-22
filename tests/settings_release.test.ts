import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { exportVerifiedBackupCode, importVerifiedBackupCode, MAX_BACKUP_CODE_LENGTH } from '../src/state/platformServices';
import { createDefaultSave, dropBeforeImport, keepBeforeImport, normalizeLoadedSave, persistSave, recordBeforeImport, resetSave } from '../src/state/storage';

let data: Map<string, string>;
function stubStorage() {
  data = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

describe('settings: moving a record', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('a code made here comes back the same, through line breaks and a lower-case prefix', () => {
    const save = createDefaultSave();
    save.gems = 1234;
    const code = exportVerifiedBackupCode(save);
    const back = importVerifiedBackupCode(code);
    expect(back.ok).toBe(true);
    expect(normalizeLoadedSave(back.data!).gems).toBe(1234);
    expect(importVerifiedBackupCode(code.replace(/(.{60})/g, '$1\n')).ok).toBe(true);
    expect(importVerifiedBackupCode(`cr3_${code.slice(4)}`).ok).toBe(true);
  });

  it('a broken code says what went wrong, in plain words', () => {
    const code = exportVerifiedBackupCode(createDefaultSave());
    expect(importVerifiedBackupCode('').reason).toContain('붙여 넣어');
    expect(importVerifiedBackupCode(code.slice(4)).reason).toContain('CR3_');
    expect(importVerifiedBackupCode(code.slice(0, Math.floor(code.length / 2))).reason).toMatch(/잘린|바뀌었|망가/);
    const flipped = code.slice(0, 40) + (code[40] === 'A' ? 'B' : 'A') + code.slice(41);
    expect(importVerifiedBackupCode(flipped).ok).toBe(false);
    expect(importVerifiedBackupCode(`CR3_${'A'.repeat(MAX_BACKUP_CODE_LENGTH)}`).reason).toContain('이 게임의 옮기기 코드가 아니에요');
    // No developer words reach the screen
    for (const bad of ['', code.slice(4), flipped, `CR3_${'@'.repeat(10)}`]) expect(importVerifiedBackupCode(bad).reason).not.toMatch(/체크섬|무결성|접두사/);
  });

  it('pity counters from a code are whole, never negative', () => {
    const save = createDefaultSave();
    const loaded = normalizeLoadedSave({ ...JSON.parse(JSON.stringify(save)), pityUrCount: -5, stageRewardPity: 2.7 });
    expect(loaded.pityUrCount).toBe(0);
    expect(loaded.stageRewardPity).toBe(2);
  });

  it('the record replaced by an import is kept once and can be brought back', () => {
    const before = createDefaultSave();
    before.gems = 777;
    keepBeforeImport(before);
    expect(recordBeforeImport()?.gems).toBe(777);
    dropBeforeImport();
    expect(recordBeforeImport()).toBeNull();
  });
});

describe('settings: starting over', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('wipes every game key, the last good copy too, so the old record never comes back', () => {
    const old = createDefaultSave();
    old.gems = 123456;
    persistSave(old);
    persistSave(old);
    data.set('soul_card_chronicle_save_v1_broken', 'x');
    data.set('card_road_loss_run', '{"id":"border_1","n":3}');
    data.set('card_road_deck_hint_seen', '1');
    data.set('other_app_key', 'keep me');
    const fresh = resetSave();
    expect(fresh.gems).not.toBe(123456);
    const gameKeys = [...data.keys()].filter(k => k !== 'other_app_key');
    expect(gameKeys.every(k => k === 'soul_card_chronicle_save_v1' || k === 'soul_card_chronicle_save_v1_good')).toBe(true);
    expect(JSON.parse(data.get('soul_card_chronicle_save_v1')!).gems).toBe(fresh.gems);
    if (data.has('soul_card_chronicle_save_v1_good')) expect(JSON.parse(data.get('soul_card_chronicle_save_v1_good')!).gems).toBe(fresh.gems);
    expect(data.get('other_app_key')).toBe('keep me');
  });
});
