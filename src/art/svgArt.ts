import { baseId } from '../data/grades';
import type { ArtMotif, CardDef, ElementType } from '../types';
import { heroFace, heroPicture, heroMoveSheet, heroMovesIsWide, heroSheet, isHero } from './heroLook';
import { STANDS_AT } from './moves';
import { SPRITE_HEIGHT } from './spriteSizes';

/** Every creature and master has its own sprite, drawn to docs/STYLE_GUIDE.md. */
const CHARACTER_FILES: Partial<Record<ArtMotif, string>> = {
  master_kain: 'kain', master_sera: 'sera', master_nox: 'nox',
  master_roan: 'roan', master_erin: 'erin', master_chloe: 'chloe',
  imp: 'imp', whelp_fire: 'whelp_fire', wolf: 'wolf', mage: 'mage', knight: 'knight', phoenix: 'phoenix', dragon: 'dragon', surt: 'surt',
  lancer_fire: 'lancer_fire', wisp_fire: 'wisp_fire', archer_fire: 'archer_fire', wyvern_fire: 'wyvern_fire', cerberus: 'cerberus',
  slime: 'slime', crab: 'crab', siren: 'siren', glacier: 'glacier', glacier_cannon: 'glacier_cannon', lancer: 'lancer', leviathan: 'leviathan', skadi: 'skadi',
  lancer_aqua: 'lancer_aqua', mage_frost: 'mage_frost', wisp_water: 'wisp_water', wyrm_water: 'wyrm_water', kraken: 'kraken',
  sprout: 'sprout', mushroom: 'mushroom', archer: 'archer', golem: 'golem', beast: 'beast', treant: 'treant', fenrir: 'fenrir',
  wolf_forest: 'wolf_forest', drake_forest: 'drake_forest', mantis_forest: 'mantis_forest', paladin_forest: 'paladin_forest', panther_forest: 'panther_forest', lindwurm: 'lindwurm',
  wisp: 'wisp', wisp_cherub: 'wisp_cherub', cleric: 'cleric', griffin: 'griffin', pegasus_light: 'pegasus_light', paladin: 'paladin', squire_light: 'squire_light', valkyrie: 'valkyrie', seraph: 'seraph', sol: 'sol',
  lancer_light: 'lancer_light', archer_light: 'archer_light', mage_light: 'mage_light',
  bat: 'bat', skeleton: 'skeleton', skeleton_pawn: 'skeleton_pawn', assassin: 'assassin', vampire: 'vampire', vampire_usurer: 'vampire_usurer', reaper: 'reaper', demon: 'demon', stag: 'stag',
  wolf_undead: 'wolf_undead', wisp_undead: 'wisp_undead', knight_undead: 'knight_undead', imp_dark: 'imp_dark',
  // The sellsword card wears red, so it never looks like Luke, the first rival, who keeps the grey cloak
  mercenary: 'sellsword', captain: 'captain', token: 'token', vine_beast: 'vine_beast', bone_soul: 'bone_soul',
  griffin_neutral: 'griffin_neutral', golem_neutral: 'golem_neutral', lancer_neutral: 'lancer_neutral', archer_neutral: 'archer_neutral',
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
  treant: ['', '_1', '_3'], fenrir: [''],
  stag: [''],
};

/** Unit motion sheets in public/assets/units/ (creatures + element variants + 9 rivals): 8 x 4 cells of 160 x 96. */
const MOVING_UNITS_160 = new Set<string>([
  'archer', 'archer_fire', 'archer_light', 'archer_neutral',
  'assassin', 'mantis_forest',
  'bat',
  'beast', 'cerberus', 'kraken', 'drake_forest',
  'cleric', 'crab',
  'glacier', 'glacier_cannon',
  'golem', 'lindwurm', 'golem_neutral',
  'griffin', 'wyvern_fire', 'wyrm_water', 'pegasus_light', 'griffin_neutral',
  'imp', 'whelp_fire', 'imp_dark',
  'knight', 'knight_undead',
  'lancer', 'lancer_fire', 'lancer_aqua', 'lancer_light', 'lancer_neutral',
  'mage', 'mage_frost', 'mage_light',
  'mercenary', 'mushroom',
  'paladin', 'paladin_forest', 'squire_light',
  'phoenix', 'reaper', 'sellsword',
  'siren', 'skeleton', 'skeleton_pawn', 'slime', 'sprout', 'token', 'bone_soul', 'vine_beast', 'valkyrie',
  'vampire', 'vampire_usurer',
  'wisp', 'wisp_fire', 'wisp_water', 'wisp_cherub', 'wisp_undead',
  'wolf', 'wolf_forest', 'panther_forest', 'wolf_undead',
  'captain', 'chloe', 'draco', 'erin', 'gawain', 'leon', 'morgan', 'roan', 'twins', 'warden',
]);

/** Dedicated card art files in public/assets/cards/ (all 120 collectible cards + 3 tokens). */
const EXISTING_CARD_PNGS = new Set<string>([
  'd_abyss_contract', 'd_assassin', 'd_bat', 'd_bone_knight', 'd_bone_pawn', 'd_demon', 'd_destroy', 'd_drain',
  'd_grave_hound', 'd_land', 'd_land_pact', 'd_lantern_wraith', 'd_pact_imp', 'd_reaper', 'd_skeleton',
  'd_soul_offering', 'd_soul_usurer', 'd_stag', 'd_trap_abyss', 'd_trap_curse', 'd_trap_grave', 'd_vampire',
  'f_cannoneer', 'f_cerberus', 'f_charge_cmd', 'f_cinder', 'f_detonate', 'f_dragon', 'f_fireball', 'f_imp',
  'f_knight', 'f_land', 'f_land_arena', 'f_mage', 'f_meteor', 'f_phoenix', 'f_surt', 'f_trap_caltrop',
  'f_trap_ember', 'f_trap_mine', 'f_vanguard', 'f_whelp', 'f_wolf', 'f_wyvern',
  'g_archer', 'g_beast', 'g_bloom', 'g_briar_seed', 'g_drake', 'g_fenrir', 'g_golem', 'g_land', 'g_land_mire',
  'g_lindwurm', 'g_mantis', 'g_nature_wrath', 'g_panther', 'g_quake', 'g_shroom', 'g_sprout', 'g_trap_bark',
  'g_trap_spore', 'g_trap_thorn', 'g_treant', 'g_warden', 'g_wolf',
  'l_archon', 'l_bless', 'l_cannon', 'l_cherub', 'l_cleric', 'l_formation', 'l_griffin', 'l_guard',
  'l_judgement', 'l_land', 'l_land_citadel', 'l_paladin', 'l_pegasus', 'l_ray', 'l_seraph', 'l_sol',
  'l_squire', 'l_trap_mirror', 'l_trap_revive', 'l_trap_sanctuary', 'l_valkyrie', 'l_wisp',
  'n_cannon', 'n_captain', 'n_elixir', 'n_merc', 'n_nova', 'n_raider', 'n_scroll', 'n_scout', 'n_shifter', 'n_trap_ambush',
  'tok_bone_soul', 'tok_soul', 'tok_vine_beast',
  'w_acolyte', 'w_blizzard', 'w_cannon', 'w_crab', 'w_glacier', 'w_icebolt', 'w_knight', 'w_kraken',
  'w_land', 'w_land_trench', 'w_leviathan', 'w_pikeman', 'w_riptide', 'w_shatter', 'w_siren', 'w_skadi',
  'w_slime', 'w_trap_counter', 'w_trap_ice', 'w_trap_undertow', 'w_undine', 'w_wyrm',
]);

/** Whether this creature has drawn frames for falling down */
export function hasFall(motif: ArtMotif): boolean {
  const key = CHARACTER_FILES[motif] ?? '';
  return key in MOVING_BOSSES || MOVING_UNITS_160.has(key);
}

export function preloadBossMoves() {
  for (const [name, looks] of Object.entries(MOVING_BOSSES))
    for (const look of looks) new Image().src = `./assets/units/${name}${look}_moves.png`;
  new Image().src = './assets/units/dragon_atk_down.png';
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
  // Puts the drawn feet on the middle of the tile (the ring), whichever way the figure faces
  const stand = `--stand:${-(STANDS_AT[baseKey] ?? 0) * (needsFlip ? -1 : 1)};`;
  if (baseKey in MOVING_BOSSES)
    return `<div class="${cls} moves" data-pose="idle" style="${stand}background-image:url('./assets/units/${file}_moves.png')"></div><div class="unit-hit"></div>`;
  const moving = opts?.ownHero && isHero(file) ? heroMoveSheet(file) : null;
  const wideHero = Boolean(moving && heroMovesIsWide(file));
  const own = moving ?? (opts?.ownHero && isHero(file) ? heroSheet(file) : null);
  if (own)
    return `<div class="${cls}${moving ? ` moves${wideHero ? ' moves-160' : ''}` : ''}" data-pose="idle" style="background-image:url('${own.url}')"></div><div class="unit-hit"></div>`;
  if (opts?.rivalColors && isHero(baseKey))
    return `<div class="${cls} moves moves-160" data-pose="idle" style="background-image:url('./assets/units/${file}_moves.png')"></div><div class="unit-hit"></div>`;
  if (!opts?.rivalColors && MOVING_UNITS_160.has(baseKey))
    return `<div class="${cls} moves moves-160" data-pose="idle" style="${stand}background-image:url('./assets/units/${file}_moves.png')"></div><div class="unit-hit"></div>`;
  return `<div class="${cls}" data-pose="idle" style="background-image:url('./assets/units/${file}.png')"></div><div class="unit-hit"></div>`;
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
