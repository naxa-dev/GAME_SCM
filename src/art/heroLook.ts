import { EQUIP_ITEMS, equipVisualGradeOf, getMasterEquippedIds } from '../data/equipment';
import type { Grade } from '../data/grades';
import { HERO_MOVES, MOVE_COLS, MOVE_ROWS } from './moves';
import type { ElementType, EquipSlot, MasterDef, SaveData } from '../types';

/**
 * Dresses the three heroes. The body never changes; a hat goes on top, a back ornament behind it
 * and an emblem on the floor under it. In save data these are the slots head, armor and weapon.
 *
 * gear/<hero>.png: 96x96 cells, feet on row 86. Row 0 = back ornaments by element, then the body.
 * Row 1 = hats by element. gear/floor.png: 80x28 cells, elements across, grades down.
 */
type HeroId = MasterDef['id'];
export interface HeroLook {
  head: string;
  armor: string;
  weapon: string;
  grade: Grade;
}

const C = 96;
const FEET = 86;
const BODY_X = 46;
const FW = 80;
const FH = 28;
/** Rows of the picture that lie below the feet, so the emblem can spread out in front */
const BELOW = 10;
const COLS: ElementType[] = ['neutral', 'fire', 'water', 'forest', 'light', 'dark'];
const HEROES: HeroId[] = ['kain', 'sera', 'nox'];

/** Same colours as the card grades. */
export const GRADE_RGB: Record<Grade, [number, number, number]> = {
  1: [150, 156, 182],
  2: [98, 207, 136],
  3: [85, 174, 248],
  4: [198, 120, 255],
  5: [255, 208, 84],
};

const atlas = new Map<HeroId | 'floor' | `${HeroId}_moves`, HTMLImageElement>();
const cache = new Map<string, HeroPicture>();
const looks = new Map<HeroId, HeroLook>();

export interface HeroPicture {
  url: string;
  height: number;
  /** Share of the height that lies below the feet */
  below: number;
}

export function isHero(id: string): id is HeroId {
  return (HEROES as string[]).includes(id);
}

/**
 * Loaded once before the first screen, so every picture can be built without waiting. Uses the load
 * event because decode() can hang while the page is hidden. A missing file leaves the standard picture.
 */
export async function loadHeroAtlases(): Promise<void> {
  const moving = (Object.keys(HERO_MOVES) as HeroId[]).map(id => `${id}_moves` as const);
  const all = [...HEROES, 'floor' as const, ...moving].map(
    id =>
      new Promise<void>(done => {
        const img = new Image();
        img.onload = () => {
          atlas.set(id, img);
          done();
        };
        img.onerror = () => done();
        img.src = `./assets/gear/${id}.png`;
      })
  );
  await Promise.race([Promise.all(all), new Promise(done => setTimeout(done, 3000))]);
}

const ready = (id: HeroId) => atlas.has(id) && atlas.has('floor');

export function setHeroLooks(save: SaveData): void {
  for (const id of HEROES) {
    const eq = getMasterEquippedIds(save, id);
    looks.set(id, { ...eq, grade: equipVisualGradeOf(save, id, eq) });
  }
}

const elementOf = new Map(EQUIP_ITEMS.map(it => [it.id, it.el]));
const col = (item: string) => COLS.indexOf(elementOf.get(item) ?? 'neutral');

function newCanvas(w: number, h: number): CanvasRenderingContext2D {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

const cell = (ctx: CanvasRenderingContext2D, id: HeroId, x: number, y: number) =>
  ctx.drawImage(atlas.get(id)!, x * C, y * C, C, C, 0, 0, C, C);

function drawFigure(id: HeroId, look: HeroLook, withBack: boolean): CanvasRenderingContext2D {
  const ctx = newCanvas(C, C);
  if (withBack) cell(ctx, id, col(look.armor), 0);
  cell(ctx, id, COLS.length, 0);
  cell(ctx, id, col(look.head), 1);
  return ctx;
}

function drawFloor(ctx: CanvasRenderingContext2D, look: HeroLook, x: number, feet: number): void {
  ctx.drawImage(atlas.get('floor')!, col(look.weapon) * FW, (look.grade - 1) * FH, FW, FH, x - FW / 2, feet - 18, FW, FH);
}

function bounds(ctx: CanvasRenderingContext2D): { x: number; y: number; w: number; h: number } {
  const { width, height } = ctx.canvas;
  const d = ctx.getImageData(0, 0, width, height).data;
  let [x0, y0, x1, y1] = [width, height, 0, 0];
  for (let i = 3; i < d.length; i += 4) {
    if (!d[i]) continue;
    const x = ((i - 3) / 4) % width;
    const y = Math.floor((i - 3) / 4 / width);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x + 1);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y + 1);
  }
  return x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : { x: 0, y: 0, w: width, h: height };
}

function crop(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, below = 0): HeroPicture {
  const out = newCanvas(w, h);
  out.drawImage(ctx.canvas, x, y, w, h, 0, 0, w, h);
  return { url: out.canvas.toDataURL(), height: h, below: below / h };
}

function cached(key: string, make: () => HeroPicture): HeroPicture {
  let hit = cache.get(key);
  if (!hit) {
    hit = make();
    cache.set(key, hit);
  }
  return hit;
}

/** The standing figure. Always the same width, so the body stays put when something changes. */
export function heroPicture(id: HeroId, look = looks.get(id)): HeroPicture | null {
  if (!look || !ready(id)) return null;
  return cached(`body:${id}:${look.head}:${look.armor}:${look.weapon}:${look.grade}`, () => {
    const figure = drawFigure(id, look, true);
    const top = bounds(figure).y;
    const ctx = newCanvas(C, FEET + BELOW);
    drawFloor(ctx, look, BODY_X, FEET);
    ctx.drawImage(figure.canvas, 0, 0);
    return crop(ctx, 0, top, C, FEET + BELOW - top, BELOW);
  });
}

/** Body and hat only: portraits and story scenes. */
export function heroFace(id: HeroId, look = looks.get(id)): HeroPicture | null {
  if (!look || !ready(id)) return null;
  return cached(`face:${id}:${look.head}`, () => {
    const ctx = drawFigure(id, look, false);
    const b = bounds(ctx);
    return crop(ctx, b.x, b.y, b.w, b.h);
  });
}

/** Battle sheet: stand, wind up, strike. 120x92 each with the feet at (60, 84). The emblem stays still. */
export function heroSheet(id: HeroId, look = looks.get(id)): HeroPicture | null {
  if (!look || !ready(id)) return null;
  return cached(`sheet:${id}:${look.head}:${look.armor}:${look.weapon}:${look.grade}`, () => {
    const figure = drawFigure(id, look, true).canvas;
    const out = newCanvas(360, 92);
    const pose = (frame: number, shift: number, lean: number, squash: number) => {
      out.save();
      out.beginPath();
      out.rect(frame * 120, 0, 120, 92);
      out.clip();
      drawFloor(out, look, frame * 120 + 13 + BODY_X, 82);
      for (let y = 0; y < FEET; y++) {
        const up = FEET - 1 - y;
        const dy = 83 - Math.round(up * squash);
        if (dy < 0) continue;
        out.drawImage(figure, 0, y, C, 1, frame * 120 + 13 + shift + Math.round((lean * up) / 54), dy, C, 1);
      }
      out.restore();
    };
    pose(0, 0, 0, 1);
    pose(1, -3, -3, 0.96);
    pose(2, 5, 5, 1);
    return { url: out.canvas.toDataURL(), height: 92, below: 0 };
  });
}

/** Does this hero have a full motion sheet? */
export const heroMoves = (id: string): boolean => isHero(id) && atlas.has(`${id}_moves`);

/** Whether this hero's motion sheet uses 160x96 wide cells (sera, nox) instead of 120x92 (kain). */
export function heroMovesIsWide(id: string): boolean {
  const sheet = isHero(id) ? atlas.get(`${id}_moves`) : undefined;
  return Boolean(sheet && Math.round(sheet.width / MOVE_COLS) === 160);
}

/** The motion sheet, dressed: the back ornament follows the body, the hat the head, the emblem stays on the floor. */
export function heroMoveSheet(id: HeroId, look = looks.get(id)): HeroPicture | null {
  const sheet = atlas.get(`${id}_moves`);
  const moves = HERO_MOVES[id];
  if (!look || !ready(id) || !sheet || !moves) return null;
  const cw = Math.round(sheet.width / MOVE_COLS) || 120;
  const ch = Math.round(sheet.height / MOVE_ROWS) || 92;
  const wide = cw === 160;
  const dx = wide ? 31 : 13;
  const dy = wide ? 2 : -2;
  const floorFeet = wide ? 86 : 82;
  return cached(`moves:${id}:${cw}:${look.head}:${look.armor}:${look.weapon}:${look.grade}`, () => {
    const out = newCanvas(MOVE_COLS * cw, MOVE_ROWS * ch);
    const part = (x: number, y: number, left: number, top: number) => out.drawImage(atlas.get(id)!, x * C, y * C, C, C, left, top, C, C);
    moves.heads.forEach((head, n) => {
      const left = (n % MOVE_COLS) * cw;
      const top = Math.floor(n / MOVE_COLS) * ch;
      out.save();
      out.beginPath();
      out.rect(left, top, cw, ch);
      out.clip();
      drawFloor(out, look, left + dx + BODY_X, top + floorFeet);
      if (head) part(col(look.armor), 0, left + dx + Math.round(head[0] * 0.8), top + dy + Math.round(head[1] * 0.9));
      out.drawImage(sheet, left, top, cw, ch, left, top, cw, ch);
      if (head) part(col(look.head), 1, left + dx + head[0], top + dy + head[1]);
      out.restore();
    });
    return { url: out.canvas.toDataURL(), height: ch, below: 0 };
  });
}

/** One piece on its own, for the list. */
export function gearPicture(id: HeroId, equipId: string, slot: EquipSlot, grade: Grade): HeroPicture | null {
  if (!ready(id)) return null;
  return cached(`gear:${id}:${equipId}:${grade}`, () => {
    const ctx = newCanvas(C, C);
    if (slot === 'weapon') ctx.drawImage(atlas.get('floor')!, col(equipId) * FW, (grade - 1) * FH, FW, FH, 0, 0, FW, FH);
    else cell(ctx, id, col(equipId), slot === 'armor' ? 0 : 1);
    const b = bounds(ctx);
    return crop(ctx, b.x, b.y, b.w, b.h);
  });
}
