import { describe, expect, it } from 'vitest';
import { withoutLookalikes } from '../src/engine/setup';
import { WORLD_REGIONS } from '../src/data/worldMap';

describe('border gate 4 (12/26)', () => {
  it('the sergeant has his own picture but plays the deck he was balanced with', () => {
    const st = WORLD_REGIONS.flatMap(r => r.stages).find(s => s.id === 'border_4')!;
    expect(st.sprite).toBe('warden');
    expect(withoutLookalikes(st.deck, 'warden')).toEqual(withoutLookalikes(st.deck, 'knight'));
  });
});
