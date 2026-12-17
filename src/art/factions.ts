import { baseId } from '../data/grades';
import type { CardDef } from '../types';

/**
 * Visual factions (docs/STYLE_GUIDE.md, section 9). They decide frame, emblem, hit effect and
 * backdrop only. Rules keep using element and tribe.
 */
export type Faction = 'undead' | 'inferno' | 'abyss' | 'grove' | 'heaven' | 'fallen' | 'none';

export const FACTIONS: Record<Faction, { name: string; creed: string }> = {
  undead: { name: '언데드', creed: '되살린다' },
  inferno: { name: '염라', creed: '태운다' },
  abyss: { name: '심해', creed: '밀어낸다' },
  grove: { name: '고대숲', creed: '자란다' },
  heaven: { name: '천상', creed: '지킨다' },
  fallen: { name: '타락', creed: '빼앗는다' },
  none: { name: '떠돌이', creed: '어디에도 속하지 않는다' },
};

/** Dark cards belong to two factions; the dead are listed, the rest made a pact. */
const DEAD = new Set(['d_bat', 'd_skeleton', 'd_vampire', 'd_reaper', 'd_destroy', 'd_land', 'tok_soul']);

export function factionOf(card: Pick<CardDef, 'id' | 'el'>): Faction {
  switch (card.el) {
    case 'fire': return 'inferno';
    case 'water': return 'abyss';
    case 'forest': return 'grove';
    case 'light': return 'heaven';
    case 'dark': return DEAD.has(baseId(card.id)) ? 'undead' : 'fallen';
    default: return 'none';
  }
}
