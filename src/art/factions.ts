import { baseId } from '../data/grades';
import type { CardDef } from '../types';

/**
 * Visual factions (docs/STYLE_GUIDE.md, section 9). They decide frame, emblem, hit effect and
 * backdrop only. Rules keep using element and tribe.
 */
export type Faction = 'undead' | 'inferno' | 'abyss' | 'grove' | 'heaven' | 'fallen' | 'none';

export const FACTIONS: Record<Faction, { name: string; creed: string }> = {
  undead: { name: '언데드', creed: '되살린다' },
  inferno: { name: '불꽃', creed: '태운다' },
  abyss: { name: '심해', creed: '밀어낸다' },
  grove: { name: '고대숲', creed: '자란다' },
  heaven: { name: '천상', creed: '지킨다' },
  fallen: { name: '타락', creed: '빼앗는다' },
  none: { name: '떠돌이', creed: '어디에도 속하지 않는다' },
};

/** Exact 11 Undead Dark cards (+ 2 Undead tokens); the remaining 11 Dark cards belong to Fallen. */
const DEAD = new Set([
  'd_bone_pawn',
  'd_skeleton',
  'd_grave_hound',
  'd_lantern_wraith',
  'd_bone_knight',
  'd_reaper',
  'd_stag',
  'd_soul_offering',
  'd_destroy',
  'd_trap_grave',
  'd_land',
  'tok_soul',
  'tok_bone_soul',
]);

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
