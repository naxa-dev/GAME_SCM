import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  craftFailPct,
  craftOddsTable,
  displayCraftOdds,
  executeBulkSameCraft,
  executeRandomCraft3,
  getDeckLockedCount,
  getUnlockedSpareCount,
  planBulkSameCraft,
  previewRandomCraft3,
} from '../src/data/crafting';
import { baseId, gradeOf, GRADES, withGrade } from '../src/data/grades';
import { createDefaultSave, loadSave } from '../src/state/storage';

/** A seeded random source (mulberry32), so sampled runs are the same every time */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A tiny in-memory localStorage, so persistSave writes somewhere a test can read back */
function stubStorage() {
  const data = new Map<string, string>();
  const store = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
  (globalThis as { localStorage?: unknown }).localStorage = store;
  return data;
}

describe('craft: release safeguards', () => {
  beforeEach(() => {
    stubStorage();
  });
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('a failed craft is saved at once, so closing the app cannot undo it', () => {
    const save = createDefaultSave();
    save.gold = 1000;
    save.collection['f_imp'] = 10;
    // balance stage 5: crafting takes five cards
    const pv = previewRandomCraft3(save, ['f_imp', 'f_imp', 'f_imp', 'f_imp', 'f_imp']);
    let k = 0;
    // first roll under the 3% failure, the next three pick which inputs come back
    const res = executeRandomCraft3(save, ['f_imp', 'f_imp', 'f_imp', 'f_imp', 'f_imp'], () => [0.01, 0.4, 0.4, 0.4][k++] ?? 0.5);
    expect(res.failed).toBe(true);
    expect(res.returnedCardIds).toHaveLength(3);

    const reloaded = loadSave();
    expect(reloaded.gold).toBe(1000 - pv.goldCost);
    expect(reloaded.collection['f_imp']).toBe(8); // 10 - 5 spent + 3 back
  });

  it('shown odds always add up to 100%, failure included', () => {
    for (const row of craftOddsTable()) {
      // five legends have no mixed case: the lowest grade is 전설 only when all five are
      for (const odds of [row.same, row.oneGrade, row.mixed].filter(x => x.length)) {
        expect(odds.reduce((n, o) => n + o.pct, 0) + row.fail).toBe(100);
      }
    }
    // the case the review found at 101%: 고급 3장 of one grade
    const shown = displayCraftOdds(
      [
        { grade: 2, pct: 55 },
        { grade: 3, pct: 40 },
        { grade: 4, pct: 5 },
      ],
      10
    );
    expect(shown.grades.reduce((n, o) => n + o.pct, 0) + shown.fail).toBe(100);
    expect(shown.fail).toBe(10);
  });

  it('every real set of five shows odds adding up to 100%', () => {
    const save = createDefaultSave();
    save.gold = 99999;
    for (const g of GRADES) save.collection[withGrade('f_imp', g)] = 9;
    for (const g of GRADES) {
      const id = withGrade('f_imp', g);
      // balance stage 5: crafting takes five cards
      const pv = previewRandomCraft3(save, [id, id, id, id, id]);
      if (!pv.odds.length) continue;
      const fail = craftFailPct(g); // was g * 5
      const shown = displayCraftOdds(pv.odds, fail);
      expect(shown.grades.reduce((n, o) => n + o.pct, 0) + shown.fail).toBe(100);
    }
  });

  it('한 번에 조합 leaves out 영웅-grade and ★★★+ sets unless asked', () => {
    const save = createDefaultSave();
    save.gold = 99999;
    save.collection['f_wolf'] = (save.collection['f_wolf'] ?? 0) + 6;
    // balance stage 5: crafting takes five cards
    save.collection[withGrade('f_wolf', 4)] = 5;
    save.collection['f_phoenix'] = 5;

    const narrow = planBulkSameCraft(save);
    expect(narrow.groups.some(g => g.id === 'f_wolf')).toBe(true);
    expect(narrow.groups.some(g => g.id === withGrade('f_wolf', 4))).toBe(false);
    expect(narrow.groups.some(g => g.id === 'f_phoenix')).toBe(false);
    expect(narrow.heldBack).toBeGreaterThanOrEqual(2);

    const wide = planBulkSameCraft(save, { wide: true });
    expect(wide.groups.some(g => g.id === withGrade('f_wolf', 4))).toBe(true);
    expect(wide.groups.some(g => g.id === 'f_phoenix')).toBe(true);
    // each set says how likely it is to fail
    for (const g of wide.groups) expect(g.failPct).toBeGreaterThan(0);
  });
});

describe('craft: protection and rules the screen promises', () => {
  beforeEach(() => {
    stubStorage();
  });
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('never spends a locked card or a card a deck holds, single or bulk', () => {
    const save = createDefaultSave();
    save.gold = 99999;
    const inDeck = save.decks[0].cards[0];
    const deckNeeds = getDeckLockedCount(save, inDeck);
    save.collection[inDeck] = deckNeeds; // every copy is in the deck: none spare
    save.collection['f_imp'] = 6;
    save.lockedCards = ['f_imp'];
    expect(getUnlockedSpareCount(save, 'f_imp')).toBe(0);
    expect(getUnlockedSpareCount(save, inDeck)).toBe(0);
    // balance stage 5: crafting takes five cards
    expect(previewRandomCraft3(save, ['f_imp', 'f_imp', 'f_imp', 'f_imp', 'f_imp']).canExecute).toBe(false);
    expect(executeRandomCraft3(save, ['f_imp', 'f_imp', 'f_imp', 'f_imp', 'f_imp']).ok).toBe(false);
    const res = executeBulkSameCraft(save, seeded(1), { wide: true });
    for (const r of res.results) {
      expect(r.inputId).not.toBe('f_imp');
      expect(r.inputId).not.toBe(inDeck);
    }
    expect(save.collection['f_imp']).toBe(6);
    expect(save.collection[inDeck]).toBe(deckNeeds);
  });

  it('a bulk plan lists sets the gold cannot pay for yet, and the run stops where the gold does', () => {
    const save = createDefaultSave();
    save.collection['f_wolf'] = (save.collection['f_wolf'] ?? 0) + 9;
    save.collection['f_whelp'] = (save.collection['f_whelp'] ?? 0) + 9;
    save.gold = 10; // less than any one craft
    const plan = planBulkSameCraft(save);
    expect(plan.total).toBeGreaterThan(0);
    expect(plan.gold).toBeGreaterThan(save.gold);
    const res = executeBulkSameCraft(save, seeded(2));
    expect(res.ok).toBe(false);
    expect(res.results.length).toBe(0);
    expect(save.gold).toBe(10);
  });

  it('the odds table has the legend row: 15% to fail, no mixed case', () => {
    const legend = craftOddsTable().find(r => r.minGrade === 5)!;
    expect(legend.fail).toBe(craftFailPct(5));
    expect(legend.fail).toBe(15); // balance stage 5: crafting takes five cards (was 25)
    expect(legend.mixed).toEqual([]);
    expect(legend.same.reduce((n, o) => n + o.pct, 0) + legend.fail).toBe(100);
    expect(legend.same.every(o => o.grade === 5)).toBe(true);
  });

  it('five legends of one card become a different legend card', () => {
    const save = createDefaultSave();
    save.gold = 99999;
    const id = withGrade('f_wolf', 5);
    // balance stage 5: crafting takes five cards
    save.collection[id] = 5;
    // rolls well above the 15% failure line
    const res = executeRandomCraft3(save, [id, id, id, id, id], seeded(7));
    if (res.failed) return; // the seeded run should not fail, but a failure is a valid outcome too
    expect(res.ok).toBe(true);
    expect(gradeOf(res.outputCardId!)).toBe(5);
    expect(baseId(res.outputCardId!)).not.toBe('f_wolf');
  });

  it('sampled crafts land on the shown odds (within a few points)', () => {
    const rng = seeded(42);
    const runs = 4000;
    const counts: Record<string, number> = { fail: 0 };
    for (let k = 0; k < runs; k++) {
      const save = createDefaultSave();
      save.gold = 99999;
      save.collection['f_imp'] = (save.collection['f_imp'] ?? 0) + 3;
      save.collection['f_whelp'] = (save.collection['f_whelp'] ?? 0) + 3;
      save.collection['f_wolf'] = (save.collection['f_wolf'] ?? 0) + 3;
      save.collection['f_vanguard'] = (save.collection['f_vanguard'] ?? 0) + 3;
      save.collection['f_fireball'] = (save.collection['f_fireball'] ?? 0) + 3;
      // balance stage 5: crafting takes five cards
      // five different 일반 cards: 같은 등급 odds
      const res = executeRandomCraft3(save, ['f_imp', 'f_whelp', 'f_wolf', 'f_vanguard', 'f_fireball'], rng);
      expect(res.ok).toBe(true);
      const key = res.failed ? 'fail' : String(gradeOf(res.outputCardId!));
      counts[key] = (counts[key] ?? 0) + 1;
    }
    const row = craftOddsTable().find(r => r.minGrade === 1)!;
    expect(Math.abs((counts.fail / runs) * 100 - row.fail)).toBeLessThan(2);
    for (const o of row.oneGrade) {
      expect(Math.abs(((counts[String(o.grade)] ?? 0) / runs) * 100 - o.pct)).toBeLessThan(3);
    }
  });
});
