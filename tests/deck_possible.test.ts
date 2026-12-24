import { expect, test } from 'vitest';
import { COLLECTIBLE_CARDS } from '../src/data/cards';
import { GRADES, withGrade } from '../src/data/grades';
import { buildAutoDeck, canCollectionFormValidDeck, validateDeck } from '../src/state/storage';

test('counting gives the same answer as building the deck', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const seen = { true: 0, false: 0 };
  for (let i = 0; i < 3000; i++) {
    const lv1Share = rnd();
    const col: Record<string, number> = {};
    for (let k = Math.floor(rnd() * 30); k > 0; k--) {
      const lv1 = rnd() < lv1Share * 0.6;
      const pool = COLLECTIBLE_CARDS.filter(c => (c.type === 'creature' && (c.tier ?? 1) === 1) === lv1);
      const id = withGrade(pool[Math.floor(rnd() * pool.length)].id, GRADES[Math.floor(rnd() * GRADES.length)]);
      col[id] = Math.floor(rnd() * 5);
    }
    const ok = canCollectionFormValidDeck(col);
    expect(ok).toBe(validateDeck(buildAutoDeck(col), col).ok);
    seen[`${ok}`]++;
  }
  expect(Math.min(seen.true, seen.false)).toBeGreaterThan(100);
});
