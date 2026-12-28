import { readdirSync, readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { STANDS_AT } from '../src/art/moves';
import { renderFieldUnitHtml } from '../src/art/svgArt';

const DIR = 'public/assets/units/';
const HEROES = ['kain', 'sera', 'nox', 'roan', 'erin', 'chloe'];

/** Middle of the feet and of the lower body in the first standing frame, from the point the cell is hung on */
function standsAt(name: string): [number, number] {
  const png = PNG.sync.read(readFileSync(`${DIR}${name}_moves.png`));
  const cw = png.width / 8;
  const ch = png.height / 4;
  const on = (x: number, y: number) => png.data[(y * png.width + x) * 4 + 3] > 90;
  let top = ch;
  let bottom = 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (on(x, y)) { top = Math.min(top, y); bottom = Math.max(bottom, y + 1); }
  const h = bottom - top;
  const feet: number[] = [];
  let sum = 0;
  let n = 0;
  for (let y = top + Math.floor(h * 0.35); y < bottom; y++) {
    for (let x = 0; x < cw; x++) {
      if (!on(x, y)) continue;
      sum += x;
      n++;
      if (y >= bottom - Math.max(6, Math.floor(h * 0.12))) feet.push(x);
    }
  }
  const mid = (Math.min(...feet) + Math.max(...feet)) / 2;
  const hung = cw === 160 ? 78 : cw / 2;
  return [mid - hung, sum / n - hung];
}

describe('creatures stand in their ring (12/25)', () => {
  const names = readdirSync(DIR)
    .filter(f => f.endsWith('_moves.png'))
    .map(f => f.replace('_moves.png', ''))
    .filter(n => !HEROES.includes(n.replace('_alt', '')) && n !== 'stag' && !/_[1-3]$/.test(n));

  it('every creature, rival and giant has its place written down', () => {
    expect(Object.keys(STANDS_AT).sort()).toEqual([...names].sort());
  });

  it('and the place matches the picture', () => {
    // Between the feet and the body: a sword resting on the ground pulls the feet's middle to one side
    const off = names.filter(n => {
      const at = standsAt(n);
      return STANDS_AT[n] < Math.min(...at) - 2 || STANDS_AT[n] > Math.max(...at) + 2;
    });
    expect(off).toEqual([]);
  }, 20_000);

  it('turns the other way when the figure is turned', () => {
    expect(renderFieldUnitHtml('wolf', false)).toContain('--stand:10;');
    expect(renderFieldUnitHtml('wolf', true)).toContain('--stand:-10;');
  });
});
