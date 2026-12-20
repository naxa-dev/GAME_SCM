import type { MasterDef } from '../types';

/**
 * Full motion sheets: 8 x 4 cells of 120 x 92 art pixels, feet at (60, 84), all in the same order.
 * 0-7 stand, 8-12 raise, 13-15 step back, 16-19 strike, 20-23 hurt, 24-28 fall. battle.css plays them.
 * `heads` says how far the head went from the standing picture, so a hat can follow; null = no hat.
 */
export const MOVE_COLS = 8;
export const MOVE_ROWS = 4;

export const HERO_MOVES: Partial<Record<MasterDef['id'], { heads: ([number, number] | null)[] }>> = {
  kain: {
    heads: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [-1, -1], [-4, -3], [-4, -3], [-3, -3], [19, 2], [17, 0], [14, 0], [14, -1], [18, 2], [18, 3], [19, 3], [-8, -5], [-11, -6], [-14, -5], [-13, -5], [11, -4], [17, -1], [24, 10], null, null],
  },
};
