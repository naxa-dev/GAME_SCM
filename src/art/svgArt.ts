import { baseId } from '../data/grades';
import type { ArtMotif, CardDef, ElementType } from '../types';
import { heroFace, heroPicture, heroMoveSheet, heroMovesIsWide, heroSheet, isHero } from './heroLook';
import { SPRITE_HEIGHT } from './spriteSizes';

/** Every creature and master has its own sprite, drawn to docs/STYLE_GUIDE.md. */
const CHARACTER_FILES: Partial<Record<ArtMotif, string>> = {
  master_kain: 'kain', master_sera: 'sera', master_nox: 'nox',
  imp: 'imp', wolf: 'wolf', mage: 'mage', knight: 'knight', phoenix: 'phoenix', dragon: 'dragon', surt: 'surt',
  slime: 'slime', crab: 'crab', siren: 'siren', glacier: 'glacier', lancer: 'lancer', leviathan: 'leviathan', skadi: 'skadi',
  sprout: 'sprout', mushroom: 'mushroom', archer: 'archer', golem: 'golem', beast: 'beast', treant: 'treant', fenrir: 'fenrir',
  wisp: 'wisp', cleric: 'cleric', griffin: 'griffin', paladin: 'paladin', valkyrie: 'valkyrie', seraph: 'seraph', sol: 'sol',
  bat: 'bat', skeleton: 'skeleton', assassin: 'assassin', vampire: 'vampire', reaper: 'reaper', demon: 'demon', stag: 'stag',
  // The sellsword card wears red, so it never looks like Luke, the first rival, who keeps the grey cloak
  mercenary: 'sellsword', captain: 'captain', token: 'token',
};

/** All ten UR boss motifs: giant sprites, own backdrop, entrance and attack. */
export const BOSS_MOTIFS: Partial<Record<ArtMotif, string>> = {
  dragon: 'b_dragon', surt: 'b_dragon',
  leviathan: 'b_leviathan', skadi: 'b_leviathan',
  treant: 'b_treant', fenrir: 'b_treant',
  seraph: 'b_seraph', sol: 'b_seraph',
  demon: 'b_demon', stag: 'b_stag',
};

/** Bosses with a full motion sheet (same order as src/art/moves.ts, 240x155 cells or stag 276x192), one per look. */
const MOVING_BOSSES: Record<string, string[]> = {
  dragon: ['', '_2', '_3'], surt: [''],
  leviathan: [''], skadi: [''],
  seraph: [''], sol: [''],
  demon: [''],
  treant: ['', '_3'], fenrir: [''],
  stag: [''],
};

/** 36 unit motion sheets in public/assets/units/ (27 creatures + 9 rivals): 8 x 4 cells of 160 x 96. */
const MOVING_UNITS_160 = new Set<string>([
  'archer', 'assassin', 'bat', 'beast', 'cleric', 'crab', 'glacier', 'golem', 'griffin',
  'imp', 'knight', 'mage', 'mercenary', 'mushroom', 'paladin', 'phoenix', 'reaper', 'sellsword',
  'siren', 'skeleton', 'slime', 'sprout', 'token', 'valkyrie', 'vampire', 'wisp', 'wolf',
  'captain', 'chloe', 'draco', 'erin', 'gawain', 'lancer', 'leon', 'morgan', 'twins',
]);

/** Existing card art files in public/assets/cards/ (60 legacy cards + tok_soul) so new cards never 404. */
const EXISTING_CARD_PNGS = new Set<string>([
  'd_assassin', 'd_bat', 'd_demon', 'd_destroy', 'd_drain', 'd_land', 'd_reaper', 'd_skeleton', 'd_trap_abyss', 'd_trap_curse', 'd_vampire',
  'f_dragon', 'f_fireball', 'f_imp', 'f_knight', 'f_land', 'f_mage', 'f_meteor', 'f_phoenix', 'f_surt', 'f_trap_ember', 'f_trap_mine', 'f_wolf',
  'g_archer', 'g_beast', 'g_bloom', 'g_fenrir', 'g_golem', 'g_land', 'g_quake', 'g_shroom', 'g_sprout', 'g_trap_bark', 'g_trap_thorn', 'g_treant',
  'l_bless', 'l_cleric', 'l_griffin', 'l_land', 'l_paladin', 'l_ray', 'l_seraph', 'l_sol', 'l_trap_mirror', 'l_trap_revive', 'l_valkyrie', 'l_wisp',
  'n_captain', 'n_elixir', 'n_merc', 'n_nova', 'n_scroll', 'tok_soul',
  'w_blizzard', 'w_crab', 'w_glacier', 'w_icebolt', 'w_knight', 'w_land', 'w_leviathan', 'w_siren', 'w_skadi', 'w_slime', 'w_trap_counter', 'w_trap_ice',
]);

/** Whether this creature has drawn frames for falling down */
export function hasFall(motif: ArtMotif): boolean {
  const key = CHARACTER_FILES[motif] ?? '';
  return key in MOVING_BOSSES || MOVING_UNITS_160.has(key);
}

export function preloadBossMoves() {
  for (const [name, looks] of Object.entries(MOVING_BOSSES))
    for (const look of looks) new Image().src = `./assets/units/${name}${look}_moves.png`;
}

export function bossScene(motif: ArtMotif): string | null {
  return BOSS_MOTIFS[motif] ?? null;
}

/** Trimmed picture for the home screen and cut-ins. Sprites face right. Heroes wear their gear unless `plain`. */
export function renderCharacterSpriteHtml(motif: ArtMotif, facingLeft = false, plain = false): string {
  const file = CHARACTER_FILES[motif] ?? 'kain';
  const hero = isHero(file) && !plain ? heroPicture(file) : null;
  if (hero) {
    return `<img class="px-sprite" src="${hero.url}" alt="" draggable="false" style="--nh:${hero.height};translate:0 ${(hero.below * 100).toFixed(2)}%;--sp-flip:${facingLeft ? -1 : 1}" />`;
  }
  return `<img class="px-sprite" src="./assets/sprites/${file}.png" alt="" draggable="false" style="--nh:${SPRITE_HEIGHT[file] ?? 50};--sp-flip:${facingLeft ? -1 : 1}" />`;
}

/** Square portrait: head and shoulders. */
export function renderFaceHtml(motif: ArtMotif, el: ElementType, sprite?: string, plain = false): string {
  const file = sprite ?? CHARACTER_FILES[motif] ?? 'kain';
  const hero = !sprite && !plain && isHero(file) ? heroFace(file) : null;
  return `<div class="face el-${el} face-${file}"><img src="${hero?.url ?? `./assets/sprites/${file === 'stag' ? 'stag_face' : file}.png`}" alt="" draggable="false" /></div>`;
}

/**
 * Battlefield figure. Normal static sheets use a 120x92 frame, 160x96 units use .moves-160,
 * bosses 184x150 (moving bosses 240x155, stag 276x192 facing left).
 * rivalColors: recoloured outfit for a rival who plays the same master as you.
 * look: how a boss has changed during the fight (see bossLook).
 */
export function renderFieldUnitHtml(motif: ArtMotif, facingLeft: boolean, opts?: { rivalColors?: boolean; look?: string; sprite?: string; ownHero?: boolean }): string {
  const baseKey = opts?.sprite ?? CHARACTER_FILES[motif] ?? 'kain';
  const file = `${baseKey}${opts?.rivalColors ? '_alt' : ''}${opts?.look ?? ''}`;
  const isStagUnit = baseKey === 'stag';
  // stag_moves.png is drawn facing left; all other units face right
  const needsFlip = isStagUnit ? !facingLeft : facingLeft;
  const bossCls = BOSS_MOTIFS[motif] ? ` boss boss-${motif}` : isStagUnit ? ' boss boss-stag' : '';
  const cls = `field-unit${needsFlip ? ' flip' : ''}${bossCls}`;
  if (baseKey in MOVING_BOSSES)
    return `<div class="${cls} moves" data-pose="idle" style="background-image:url('./assets/units/${file}_moves.png')"></div><div class="unit-hit"></div>`;
  if (!opts?.rivalColors && MOVING_UNITS_160.has(baseKey))
    return `<div class="${cls} moves moves-160" data-pose="idle" style="background-image:url('./assets/units/${file}_moves.png')"></div><div class="unit-hit"></div>`;
  const moving = opts?.ownHero && isHero(file) ? heroMoveSheet(file) : null;
  const wideHero = Boolean(moving && heroMovesIsWide(file));
  const own = moving ?? (opts?.ownHero && isHero(file) ? heroSheet(file) : null);
  return `<div class="${cls}${moving ? ` moves${wideHero ? ' moves-160' : ''}` : ''}" data-pose="idle" style="background-image:url('${own?.url ?? `./assets/units/${file}.png`}')"></div><div class="unit-hit"></div>`;
}

/** Visual growth only: Bahamut's lava cracks widen as he is hurt, the World Tree fills out each turn. */
export function bossLook(motif: ArtMotif, hpRatio: number, turnsStanding: number): string {
  if (motif === 'dragon') return hpRatio > 0.67 ? '' : hpRatio > 0.34 ? '_2' : '_3';
  if (motif === 'treant') return turnsStanding < 4 ? '' : '_3';
  return '';
}

/** Full card stage backdrop picture, falling back cleanly when a new card has no dedicated PNG yet. */
export function cardImage(card: Pick<CardDef, 'id' | 'artFallbackId'>): string {
  const b = baseId(card.id);
  const fb = card.artFallbackId && EXISTING_CARD_PNGS.has(card.artFallbackId) ? card.artFallbackId : 'n_merc';
  return `./assets/cards/${EXISTING_CARD_PNGS.has(b) ? b : fb}.png`;
}

/** Crisp standalone transparent pixel sprite for frame-breaking card pop-outs (uses giant boss sprite for UR bosses). */
export function creaturePopoutImage(motif: ArtMotif): string {
  if (BOSS_MOTIFS[motif]) return `./assets/boss/${motif}.png`;
  const file = CHARACTER_FILES[motif] ?? 'kain';
  return `./assets/sprites/${file}.png`;
}
