import type { MasterDef } from '../types';

/**
 * Full motion sheets: 8 x 4 cells (kain: 120 x 92, sera/nox & units: 160 x 96), all in the same order.
 * 0-7 stand, 8-12 raise, 13-15 step back, 16-19 strike, 20-23 hurt, 24-28 fall. battle.css plays them.
 * `heads` says how far the head went from the standing picture, so a hat can follow; null = no hat.
 */
export const MOVE_COLS = 8;
export const MOVE_ROWS = 4;

export const HERO_MOVES: Partial<Record<MasterDef['id'], { heads: ([number, number] | null)[] }>> = {
  kain: {
    heads: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [-1, -1], [-4, -3], [-4, -3], [-3, -3], [19, 2], [17, 0], [14, 0], [14, -1], [18, 2], [18, 3], [19, 3], [-8, -5], [-11, -6], [-14, -5], [-13, -5], [11, -4], [17, -1], [24, 10], null, null],
  },
  sera: {
    heads: [[0, 0], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [0, -1], [1, 1], [1, 0], [1, 0], [0, -1], [0, 0], [1, 0], [1, 0], [-1, 0], [6, 1], [3, 1], [3, 1], [3, 1], [-6, -2], [-10, -2], [-10, -2], [-6, -1], [2, 6], [-1, 9], [-4, 11], null, null],
  },
  nox: {
    heads: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [-1, -1], [-2, -1], [-2, -1], [1, 0], [5, 1], [3, 1], [2, 1], [4, 1], [5, 1], [6, 0], [6, 0], [1, 0], [-8, -3], [-11, -2], [-11, -3], [-1, -3], [-7, 0], [-14, 8], null, null],
  },
};
