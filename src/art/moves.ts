import type { MasterDef } from '../types';

/**
 * Full motion sheets: 8 x 4 cells of 160 x 96 (all six heroes & units), all in the same order.
 * 0-7 stand, 8-12 raise, 13-15 step back, 16-19 strike, 20-23 hurt, 24-28 fall. battle.css plays them.
 * heads says how far the head went from the standing picture, so a hat can follow; null = no hat.
 */
export const MOVE_COLS = 8;
export const MOVE_ROWS = 4;

export const HERO_MOVES: Partial<Record<MasterDef['id'], { heads: ([number, number] | null)[] }>> = {
  kain: {
    heads: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [-1, -1], [-4, -3], [-4, -3], [-4, -5], [19, 2], [18, 0], [14, 0], [14, -1], [18, 2], [18, 3], [19, 3], [-8, -4], [-13, -5], [-14, -5], [-13, -5], [10, -2], [17, 2], [25, 11], null, null],
  },
  sera: {
    heads: [[0, 0], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [1, 1], [0, 0], [0, -1], [0, -1], [1, 0], [1, 0], [1, 0], [-1, 0], [5, 1], [4, 1], [3, 1], [3, 1], [-6, -1], [-10, -1], [-10, -1], [-6, -1], [2, 6], [-2, 10], [-5, 12], null, null],
  },
  nox: {
    heads: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [-1, -1], [-2, -1], [-2, -1], [1, 0], [5, 1], [3, 1], [2, 1], [4, 1], [5, 0], [6, 0], [6, 0], [1, 0], [-9, -2], [-12, -2], [-12, -2], [-2, -2], [-7, 4], [-13, 12], null, null],
  },
  roan: {
    heads: [[0, 0], [0, 0], [0, 0], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [0, 0], [0, -1], [-1, -1], [-1, -2], [0, -1], [-3, 1], [-5, 1], [-3, 1], [8, 1], [10, 1], [8, 1], [3, 1], [-6, -1], [-10, 0], [-11, 0], [-7, -1], [-9, 1], [-16, 7], [-18, 15], null, null],
  },
  erin: {
    heads: [[0, 0], [0, 0], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [-1, 1], [-1, 2], [-1, 1], [-1, -1], [0, 1], [4, 1], [2, 0], [0, 0], [-1, 1], [8, 2], [9, 2], [5, 1], [-5, -1], [-9, -2], [-11, -1], [-7, 0], [-3, 5], [-6, 10], [-12, 15], null, null],
  },
  chloe: {
    heads: [[0, 0], [0, 0], [0, -1], [0, -1], [0, -1], [0, -1], [0, 0], [0, 0], [0, 0], [0, -1], [0, -1], [0, -3], [0, -1], [4, 1], [2, 0], [0, 0], [5, 0], [7, 1], [6, 1], [4, 0], [-5, 0], [-11, 2], [-9, 2], [-4, 0], [-6, 5], [-11, 8], [-15, 13], null, null],
  },
};

/**
 * How far each creature stands from the middle of its tile in its own motion sheet, in art pixels, as drawn
 * (facing right; minus = towards its back). Heroes are drawn on the middle; creatures, rivals and giants are not,
 * so the battlefield moves them back by this much. Measured from the feet and the body of the first standing frame; a sword on the ground does not count
 * (tests/unit_feet.test.ts keeps it true to the pictures).
 */
export const STANDS_AT: Record<string, number> = {
  archer_fire: -16, archer_light: -18, archer: -17, archer_neutral: -19, assassin: -16, bat: -14, beast: -15,
  bone_soul: -16, captain: -20, cerberus: -14, cleric: -16, crab: -13, demon: -5, draco: -29,
  dragon: -15, drake_forest: -14, fenrir: -9, gawain: -26, glacier_cannon: -18, glacier: -15, golem: -14,
  golem_neutral: -16, griffin: -16, griffin_neutral: -21, imp_dark: -10, imp: -12, knight: -20, knight_undead: -18,
  kraken: -16, lancer_aqua: -21, lancer_fire: -18, lancer_light: -20, lancer: -18, lancer_neutral: -22, leon: -22,
  leviathan: -8, lindwurm: -14, mage_frost: -14, mage_light: -18, mage: -15, mantis_forest: -18, mercenary: -22,
  morgan: -22, mushroom: -16, paladin_forest: -20, paladin: -18, panther_forest: -12, pegasus_light: -18, phoenix: -14,
  reaper: -15, sellsword: -24, seraph: -6, siren: -13, skadi: -11, skeleton: -18, skeleton_pawn: -18,
  slime: -12, sol: -18, sprout: -14, squire_light: -14, surt: -13, token: -16, treant: -12,
  twins: -22, valkyrie: -17, vampire: -18, vampire_usurer: -18, vine_beast: -13, whelp_fire: -10, wisp_cherub: -14,
  warden: -2, wisp_fire: -12, wisp: -14, wisp_undead: -19, wisp_water: -16, wolf_forest: -13, wolf: -10, wolf_undead: -14,
  wyrm_water: -18, wyvern_fire: -12,
};
