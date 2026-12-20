import { baseId } from '../data/grades';
import type { ArtMotif, CardDef, ElementType } from '../types';
import { heroFace, heroPicture, heroMoveSheet, heroSheet, isHero } from './heroLook';
import { SPRITE_HEIGHT } from './spriteSizes';

/** Every creature and master has its own sprite, drawn to docs/STYLE_GUIDE.md. */
const CHARACTER_FILES: Partial<Record<ArtMotif, string>> = {
  master_kain: 'kain', master_sera: 'sera', master_nox: 'nox',
  imp: 'imp', wolf: 'wolf', mage: 'mage', knight: 'knight', phoenix: 'phoenix', dragon: 'dragon',
  slime: 'slime', crab: 'crab', siren: 'siren', glacier: 'glacier', lancer: 'lancer', leviathan: 'leviathan',
  sprout: 'sprout', mushroom: 'mushroom', archer: 'archer', golem: 'golem', beast: 'beast', treant: 'treant',
  wisp: 'wisp', cleric: 'cleric', griffin: 'griffin', paladin: 'paladin', valkyrie: 'valkyrie', seraph: 'seraph',
  bat: 'bat', skeleton: 'skeleton', assassin: 'assassin', vampire: 'vampire', reaper: 'reaper', demon: 'demon',
  // The sellsword card wears red, so it never looks like Luke, the first rival, who keeps the grey cloak
  mercenary: 'sellsword', captain: 'captain', token: 'token',
};

/** The five UR creatures: giant sprites, own backdrop, entrance and attack. */
const BOSS_MOTIFS: Partial<Record<ArtMotif, string>> = {
  dragon: 'b_dragon', leviathan: 'b_leviathan', treant: 'b_treant', seraph: 'b_seraph', demon: 'b_demon',
};

/** Bosses with a full motion sheet (same order as src/art/moves.ts, cells of 240x155), one per look. */
const MOVING_BOSSES: Record<string, string[]> = {
  dragon: ['', '_2', '_3'], leviathan: [''], seraph: [''], demon: [''], treant: ['', '_3'],
};

/**
 * Rivals and creatures with a full motion sheet (same order, cells of 160x96, feet at 78,88).
 * Lancer and captain are both rivals and cards.
 */
const MOVING_RIVALS = new Set([
  'leon', 'erin', 'chloe', 'gawain', 'morgan', 'draco', 'twins', 'captain', 'lancer',
  'imp', 'wolf', 'mage', 'knight', 'phoenix', 'sprout', 'mushroom', 'archer', 'golem', 'beast', 'slime', 'crab', 'siren', 'glacier',
  'wisp', 'cleric', 'griffin', 'paladin', 'valkyrie', 'bat', 'skeleton', 'assassin', 'vampire', 'reaper', 'mercenary', 'sellsword', 'token',
]);

/** Whether this creature has drawn frames for falling down */
export function hasFall(motif: ArtMotif): boolean {
  const file = CHARACTER_FILES[motif] ?? '';
  return file in MOVING_BOSSES || MOVING_RIVALS.has(file);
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
 * Battlefield figure. Normal units use a 120x92 art-pixel frame with feet at (60, 84),
 * bosses 184x150 with feet at (92, 142). Sheets hold three frames: stand, wind up, strike.
 * rivalColors: recoloured outfit for a rival who plays the same master as you.
 * look: how a boss has changed during the fight (see bossLook).
 */
export function renderFieldUnitHtml(motif: ArtMotif, facingLeft: boolean, opts?: { rivalColors?: boolean; look?: string; sprite?: string; ownHero?: boolean }): string {
  const file = `${opts?.sprite ?? CHARACTER_FILES[motif] ?? 'kain'}${opts?.rivalColors ? '_alt' : ''}${opts?.look ?? ''}`;
  const cls = `field-unit${facingLeft ? ' flip' : ''}${BOSS_MOTIFS[motif] ? ` boss boss-${motif}` : ''}`;
  // A boss standing in as the rival master has a hero motif, so mark it here or its wide cells get squeezed
  if (MOVING_BOSSES[opts?.sprite ?? CHARACTER_FILES[motif] ?? ''])
    return `<div class="${cls.includes(' boss') ? cls : `${cls} boss`} moves" data-pose="idle" style="background-image:url('./assets/units/${file}_moves.png')"></div><div class="unit-hit"></div>`;
  if (MOVING_RIVALS.has(file))
    return `<div class="${cls} wide moves" data-pose="idle" style="background-image:url('./assets/units/${file}_moves.png')"></div><div class="unit-hit"></div>`;
  const moving = opts?.ownHero && isHero(file) ? heroMoveSheet(file) : null;
  const own = moving ?? (opts?.ownHero && isHero(file) ? heroSheet(file) : null);
  return `<div class="${cls}${moving ? ' moves' : ''}" data-pose="idle" style="background-image:url('${own?.url ?? `./assets/units/${file}.png`}')"></div><div class="unit-hit"></div>`;
}

/** Visual growth only: Bahamut's lava cracks widen as he is hurt, the World Tree fills out each turn. */
export function bossLook(motif: ArtMotif, hpRatio: number, turnsStanding: number): string {
  if (motif === 'dragon') return hpRatio > 0.67 ? '' : hpRatio > 0.34 ? '_2' : '_3';
  if (motif === 'treant') return turnsStanding < 4 ? '' : '_3';
  return '';
}

/** Full card stage backdrop picture. */
export function cardImage(card: Pick<CardDef, 'id'>): string {
  return `./assets/cards/${baseId(card.id)}.png`;
}

/** Crisp standalone transparent pixel sprite for frame-breaking card pop-outs (uses giant boss sprite for UR bosses). */
export function creaturePopoutImage(motif: ArtMotif): string {
  if (BOSS_MOTIFS[motif]) return `./assets/boss/${motif}.png`;
  const file = CHARACTER_FILES[motif] ?? 'kain';
  return `./assets/sprites/${file}.png`;
}
