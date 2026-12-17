import type { ArtMotif, ElementType } from '../types';

interface SpriteSpec {
  file: string;
  filter?: string;
  scale?: number;
}

// Every creature & Master motif maps to a transparent AI-generated 16-bit pixel sprite!
const SPRITE_MAP: Partial<Record<ArtMotif, SpriteSpec>> = {
  master_kain: { file: 'kain', scale: 1.06 },
  master_sera: { file: 'sera', scale: 1.04 },
  master_nox:  { file: 'nox',  scale: 1.04 },

  imp:        { file: 'imp', scale: 0.92 },
  wolf:       { file: 'wolf', scale: 1.02 },
  mage:       { file: 'mage', scale: 1.0 },
  knight:     { file: 'knight', scale: 1.06 },
  phoenix:    { file: 'seraph', filter: 'hue-rotate(-26deg) saturate(1.55) brightness(1.06)', scale: 1.1 },
  dragon:     { file: 'dragon', scale: 1.22 },

  slime:      { file: 'slime', scale: 0.88 },
  crab:       { file: 'knight', filter: 'hue-rotate(195deg) saturate(1.25) brightness(1.05)', scale: 0.96 },
  siren:      { file: 'mage', filter: 'hue-rotate(190deg) saturate(1.15) brightness(1.05)', scale: 1.0 },
  glacier:    { file: 'treant', filter: 'hue-rotate(105deg) saturate(1.3) brightness(1.18)', scale: 1.12 },
  leviathan:  { file: 'leviathan', scale: 1.22 },

  sprout:     { file: 'slime', filter: 'hue-rotate(-75deg) saturate(1.25)', scale: 0.86 },
  mushroom:   { file: 'imp', filter: 'hue-rotate(95deg) saturate(1.15)', scale: 0.92 },
  archer:     { file: 'archer', scale: 1.02 },
  golem:      { file: 'treant', filter: 'saturate(0.55) brightness(0.95)', scale: 1.08 },
  treant:     { file: 'treant', scale: 1.22 },

  wisp:       { file: 'wisp', scale: 0.9 },
  cleric:     { file: 'sera', filter: 'hue-rotate(155deg) saturate(0.85) brightness(1.06)', scale: 0.96 },
  griffin:    { file: 'seraph', filter: 'hue-rotate(10deg) saturate(1.15)', scale: 1.06 },
  paladin:    { file: 'knight', filter: 'hue-rotate(28deg) brightness(1.12) saturate(1.08)', scale: 1.08 },
  seraph:     { file: 'seraph', scale: 1.22 },

  bat:        { file: 'imp', filter: 'hue-rotate(255deg) brightness(0.92)', scale: 0.9 },
  skeleton:   { file: 'skeleton', scale: 0.98 },
  assassin:   { file: 'mercenary', filter: 'hue-rotate(240deg) saturate(1.25) brightness(0.92)', scale: 1.0 },
  vampire:    { file: 'demon', filter: 'hue-rotate(30deg) brightness(0.98)', scale: 1.06 },
  reaper:     { file: 'skeleton', filter: 'hue-rotate(255deg) saturate(1.35) brightness(0.95)', scale: 1.1 },
  demon:      { file: 'demon', scale: 1.22 },

  mercenary:  { file: 'mercenary', scale: 1.0 },
  token:      { file: 'wisp', filter: 'hue-rotate(225deg) saturate(1.4)', scale: 0.85 },
};

const EL_PALETTE: Record<ElementType, { bg1: string; bg2: string; c1: string; c2: string; hi: string; dark: string }> = {
  fire:    { bg1: '#591a12', bg2: '#1a0709', c1: '#ff6a33', c2: '#b32817', hi: '#ffe580', dark: '#2b0b0c' },
  water:   { bg1: '#113a63', bg2: '#071426', c1: '#4ec4ff', c2: '#1b64a8', hi: '#def8ff', dark: '#081b33' },
  forest:  { bg1: '#184225', bg2: '#08170e', c1: '#62d46c', c2: '#237336', hi: '#e0ff9c', dark: '#0b2112' },
  light:   { bg1: '#544214', bg2: '#1a1407', c1: '#ffd966', c2: '#b58019', hi: '#fffbe0', dark: '#291e07' },
  dark:    { bg1: '#371754', bg2: '#10061c', c1: '#b56bff', c2: '#5c2191', hi: '#f2d9ff', dark: '#19082b' },
  neutral: { bg1: '#353245', bg2: '#13121c', c1: '#c8c2de', c2: '#6b6582', hi: '#f7f5ff', dark: '#1c1a26' },
};

// Crisp 16x16 pixel grid art for spells, traps, and lands
const PIXEL_GRIDS: Record<string, string[]> = {
  spell_atk: [
    '................',
    '.......HH.......',
    '......H11H......',
    '.....H1HH1H.....',
    '....21HHHH12....',
    '...211HHHH112...',
    '..2111HHHH1112..',
    '.H111HH..HH111H.',
    '.H111HH..HH111H.',
    '..2111HHHH1112..',
    '...211HHHH112...',
    '....21HHHH12....',
    '.....H1111H.....',
    '......2222......',
    '.......22.......',
    '................',
  ],
  spell_support: [
    '................',
    '......HHHH......',
    '.....H1111H.....',
    '......2112......',
    '.....211112.....',
    '....211HH112....',
    '...211HHHH112...',
    '...21HH11HH12...',
    '...211HHHH112...',
    '...2111HH1112...',
    '....21111112....',
    '....22111122....',
    '.....222222.....',
    '......DDDD......',
    '................',
    '................',
  ],
  trap_rune: [
    '.......HH.......',
    '......H11H......',
    '.....H1221H.....',
    '....H12HH21H....',
    '...H12H11H21H...',
    '..H12H1HH1H21H..',
    '.H12H1H..H1H21H.',
    'H12H1H.HH.H1H21H',
    'H12H1H.HH.H1H21H',
    '.H12H1H..H1H21H.',
    '..H12H1HH1H21H..',
    '...H12H11H21H...',
    '....H12HH21H....',
    '.....H1221H.....',
    '......H11H......',
    '.......HH.......',
  ],
  land_volcano: [
    '......11..H.....',
    '.....1HH1..1....',
    '......1111......',
    '......HHHH......',
    '.....2HHHH2.....',
    '....221HH122....',
    '....22211222....',
    '...D22211222D...',
    '...DD221222DD...',
    '..DDD222222DDD..',
    '..DDDD2222DDDD..',
    '.DDDDDD22DDDDDD.',
    '.DDDDDDDDDDDDDD.',
    '22DDDDDDDDDDDD22',
    '1122DDDDDDDD2211',
    'HH112222222211HH',
  ],
  land_glacier: [
    '..H..........H..',
    '.........H......',
    '.......HH.......',
    '......H11H......',
    '.....H1112H.....',
    '...H.H1122H.....',
    '..H1H111222H....',
    '.H1111122222H...',
    '.H11121222222H..',
    'H1122222222222H.',
    'H12222222222222H',
    '2222222222222222',
    '2222DDDD2222DDDD',
    'DDDDDDDDDDDDDDDD',
    '1111222211112222',
    'HHHH1111HHHH1111',
  ],
  land_worldtree: [
    '.....111111.....',
    '...111H11H111...',
    '..11H111111H11..',
    '.111111H1111111.',
    '.211H111111H112.',
    '.22111111111122.',
    '..222111111222..',
    '...2222222222...',
    '......DDDD......',
    '......D22D......',
    '......D22D......',
    '.....DD22DD.....',
    '....DDD22DDD....',
    '..22DDDDDDDD22..',
    '.11222DDDD22211.',
    '2222222222222222',
  ],
  land_sanctuary: [
    '.......HH.......',
    '......H11H......',
    '....HH1111HH....',
    '..HH11111111HH..',
    '.H111111111111H.',
    '.22222222222222.',
    '..HH..HH..HH.HH.',
    '..H1..H1..H1.H1.',
    '..H1..H1..H1.H1.',
    '..H1..H1..H1.H1.',
    '..H1..H1..H1.H1.',
    '..H1..H1..H1.H1.',
    '.22222222222222.',
    '1111111111111111',
    '2222222222222222',
    'DDDDDDDDDDDDDDDD',
  ],
  land_graveyard: [
    '...........HH...',
    '..........HHHH..',
    '..........HHHH..',
    '...........HH...',
    '...2222.........',
    '..211112........',
    '..21HH12...222..',
    '..211112..21112.',
    '..21HH12..21H12.',
    '..211112..21112.',
    '..222222..22222.',
    '.D222222DD22222D',
    'DDDDDDDDDDDDDDDD',
    '22DDDD2222DDDD22',
    'DDDDDDDDDDDDDDDD',
    '11DDDD1111DDDD11',
  ],
};

function renderPixelGridSvg(gridKey: string, el: ElementType): string {
  const p = EL_PALETTE[el];
  const grid = PIXEL_GRIDS[gridKey] ?? PIXEL_GRIDS.spell_atk;
  const rects: string[] = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const fill = ch === 'H' ? p.hi : ch === '1' ? p.c1 : ch === '2' ? p.c2 : p.dark;
      rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`);
    }
  }
  return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    <rect width="16" height="16" fill="${p.bg2}"/>
    <rect x="1" y="1" width="14" height="14" fill="${p.bg1}" opacity="0.72"/>
    <rect x="2" y="2" width="12" height="12" fill="${p.bg2}" opacity="0.35"/>
    ${rects.join('')}
  </svg>`;
}

export function hasCharacterSprite(motif: ArtMotif): boolean {
  return Boolean(SPRITE_MAP[motif]);
}

/**
 * Yu-Gi-Oh style transparent full-body pixel character sprite for the battlefield!
 */
export function renderCharacterSpriteHtml(motif: ArtMotif, el: ElementType, opts?: { facingDown?: boolean; tier?: 1 | 2 | 3 }): string {
  const spec = SPRITE_MAP[motif];
  if (!spec) {
    return `<div class="px-sprite-svg">${renderCardArtSvg(motif, el)}</div>`;
  }
  const tierScale = opts?.tier === 3 ? 1.12 : opts?.tier === 2 ? 1.04 : 0.96;
  const scale = (spec.scale ?? 1) * tierScale;
  const flip = opts?.facingDown ? -1 : 1;
  const styleParts: string[] = [`--sp-scale:${scale.toFixed(2)}`, `--sp-flip:${flip}`];
  if (spec.filter) styleParts.push(`filter:${spec.filter}`);
  return `<img class="px-sprite" src="./assets/sprites/${spec.file}.png" alt="${motif}" draggable="false" style="${styleParts.join(';')}" />`;
}

/**
 * Pixel art framed inside Hand cards, Collection, Shop, and Card Detail modal.
 */
export function renderCardArtSvg(motif: ArtMotif, el: ElementType): string {
  const spec = SPRITE_MAP[motif];
  if (spec) {
    const p = EL_PALETTE[el];
    const filterStyle = spec.filter ? `filter:${spec.filter};` : '';
    return `
      <div class="card-px-scene" style="background:radial-gradient(circle at 50% 42%, ${p.bg1} 0%, ${p.bg2} 85%);">
        <div class="card-px-grid"></div>
        <img class="card-px-img" src="./assets/sprites/${spec.file}.png" alt="${motif}" draggable="false" style="${filterStyle}" />
      </div>
    `;
  }

  // Spells, Traps, Lands -> crisp 16x16 pixel art SVG
  if (motif === 'land_volcano') return renderPixelGridSvg('land_volcano', el);
  if (motif === 'land_glacier') return renderPixelGridSvg('land_glacier', el);
  if (motif === 'land_worldtree') return renderPixelGridSvg('land_worldtree', el);
  if (motif === 'land_sanctuary') return renderPixelGridSvg('land_sanctuary', el);
  if (motif === 'land_graveyard') return renderPixelGridSvg('land_graveyard', el);
  if (motif.startsWith('trap_')) return renderPixelGridSvg('trap_rune', el);
  if (['vines', 'bloom', 'blessing', 'soulharvest', 'scroll', 'elixir'].includes(motif)) {
    return renderPixelGridSvg('spell_support', el);
  }
  return renderPixelGridSvg('spell_atk', el);
}
