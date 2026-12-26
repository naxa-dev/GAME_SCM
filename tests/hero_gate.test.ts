import { describe, expect, it } from 'vitest';
import { heroGateHp, heroGateNote, HERO_GATE_HP, HERO_GATE_HP_HARD } from '../src/data/heroGate';

describe('hero gate health (docs/BALANCE.md 주인공별 관문 보정)', () => {
  it('scales the rival by the hero, rounded', () => {
    expect(heroGateHp(40, 'roan', 'fire_3')).toBe(50);
    expect(heroGateHp(40, 'chloe', 'fire_3')).toBe(34);
    expect(heroGateHp(40, 'sera', 'fire_3')).toBe(40);
    expect(heroGateHp(40, 'roan', 'fire_3', true)).toBe(56);
  });

  it('leaves the normal-mode border (the tutorial) alone, but not the black candle border', () => {
    expect(heroGateHp(20, 'roan', 'border_3')).toBe(20);
    expect(heroGateHp(20, 'roan', 'border_3', true)).toBe(28);
    expect(heroGateNote('roan', '로안', 'border_3')).toBe('');
  });

  it('names the change with the right particle', () => {
    expect(heroGateNote('roan', '로안', 'fire_3')).toBe('로안으로 싸우면 상대 체력 +25%');
    expect(heroGateNote('chloe', '클로에', 'fire_3')).toBe('클로에로 싸우면 상대 체력 -15%');
    expect(heroGateNote('sera', '세라', 'fire_3')).toBe('');
  });

  it('every hero has a factor in both tables', () => {
    for (const h of ['roan', 'kain', 'sera', 'nox', 'erin', 'chloe'] as const) {
      expect(HERO_GATE_HP[h]).toBeGreaterThan(0);
      expect(HERO_GATE_HP_HARD[h]).toBeGreaterThan(0);
    }
  });
});
