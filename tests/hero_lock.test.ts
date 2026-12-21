import { describe, expect, it } from 'vitest';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';
import { isHeroOpen, openHeroes } from '../src/data/heroes';
import { dailyCandleFor } from '../src/data/daily';

describe('all three heroes are open from launch', () => {
  it('a new player can pick Kain, Sera and Nox, each leading their own starter deck', () => {
    const save = createDefaultSave();
    expect(openHeroes(save)).toEqual(['kain', 'sera', 'nox']);
    expect(save.decks.map(d => d.masterId)).toEqual(expect.arrayContaining(['kain', 'sera', 'nox']));
    expect(openHeroes(normalizeLoadedSave(JSON.parse(JSON.stringify(save))))).toEqual(['kain', 'sera', 'nox']);
  });

  it('a save from before the lock keeps all three heroes', () => {
    const old = JSON.parse(JSON.stringify(createDefaultSave()));
    delete old.heroesUnlocked;
    const save = normalizeLoadedSave(old);
    expect(openHeroes(save)).toEqual(['kain', 'sera', 'nox']);
  });

  it('a save made while only Kain was out now opens Sera and Nox too', () => {
    expect(isHeroOpen({ heroesUnlocked: [] }, 'sera')).toBe(true);
    expect(isHeroOpen({ heroesUnlocked: [] }, 'nox')).toBe(true);
  });

  it("today's candle hands the player every hero over a month", () => {
    const save = createDefaultSave();
    const seen = new Set<string>();
    for (let d = 1; d <= 28; d++) seen.add(dailyCandleFor(save, `2026-12-${String(d).padStart(2, '0')}`).hero);
    expect([...seen].sort()).toEqual(['kain', 'nox', 'sera']);
  });
});
