import { describe, expect, it } from 'vitest';
import { createDefaultSave, normalizeLoadedSave } from '../src/state/storage';
import { isHeroOpen, openHeroes } from '../src/data/heroes';
import { dailyCandleFor } from '../src/data/daily';

describe('heroes come out one at a time', () => {
  it('a new player has only Kain, and every starter deck is led by Kain', () => {
    const save = createDefaultSave();
    expect(openHeroes(save)).toEqual(['kain']);
    expect(save.decks.every(d => d.masterId === 'kain')).toBe(true);
    expect(normalizeLoadedSave(JSON.parse(JSON.stringify(save))).heroesUnlocked).toEqual([]);
  });

  it('a save from before the lock keeps all three heroes', () => {
    const old = JSON.parse(JSON.stringify(createDefaultSave()));
    delete old.heroesUnlocked;
    const save = normalizeLoadedSave(old);
    expect(openHeroes(save)).toEqual(['kain', 'sera', 'nox']);
  });

  it('a hero given to the player opens', () => {
    expect(isHeroOpen({ heroesUnlocked: ['sera'] }, 'sera')).toBe(true);
    expect(isHeroOpen({ heroesUnlocked: ['sera'] }, 'nox')).toBe(false);
  });

  it("today's candle only hands the player an open hero", () => {
    const save = createDefaultSave();
    for (let d = 1; d <= 28; d++) expect(dailyCandleFor(save, `2026-12-${String(d).padStart(2, '0')}`).hero).toBe('kain');
  });
});
