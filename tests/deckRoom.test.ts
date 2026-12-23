import { describe, expect, it } from 'vitest';
import { deckRoomFor } from '../src/state/storage';

describe('room for another copy in a deck', () => {
  it('never offers more than the player owns', () => {
    expect(deckRoomFor([], { f_imp: 2 }, 'f_imp')).toBe(2);
    expect(deckRoomFor(['f_imp', 'f_imp'], { f_imp: 2 }, 'f_imp')).toBe(0);
    expect(deckRoomFor([], {}, 'f_imp')).toBe(0);
  });

  it('counts every grade of a card towards the limit of three', () => {
    expect(deckRoomFor(['f_imp', 'f_imp~2'], { f_imp: 9, 'f_imp~3': 9 }, 'f_imp~3')).toBe(1);
  });

  // Balance stage 2 user decision: legends and boss cards follow the plain 3-copy rule (was 1 each)
  it('allows three copies of a legend and of a boss card, like any card', () => {
    expect(deckRoomFor([], { 'f_imp~5': 3 }, 'f_imp~5')).toBe(3);
    expect(deckRoomFor(['f_imp~5'], { 'f_imp~5': 3 }, 'f_imp~5')).toBe(2);
    expect(deckRoomFor(['f_imp~5', 'f_imp~5', 'f_imp'], { 'f_imp~5': 3 }, 'f_imp~5')).toBe(0);
    expect(deckRoomFor([], { f_dragon: 3 }, 'f_dragon')).toBe(3);
  });
});
