import { EQUIP_ITEMS, equipLookTiers, getMasterEquippedIds, type EquipTier } from '../data/equipment';
import { HERO_MOVES, MOVE_COLS, MOVE_ROWS } from './moves';
import type { ElementType, EquipSlot, MasterDef, SaveData } from '../types';

/**
 * Dresses the three heroes. The body never changes; a hat goes on top, a back ornament behind it
 * and an emblem on the floor under it. In save data these are the slots head, armor and weapon.
 *
 * gear/<hero>.png: 96x96 cells, feet on row 86. Rows come in pairs, one pair per look tier (기본, 고급, 전설):
 * back ornaments by element (the body sits after them in the first row), then hats by element.
 * gear/floor.png: 80x28 cells, elements across, tiers down. An old one-tier atlas still works.
 */
type HeroId = MasterDef['id'];
export interface HeroLook {
  head: string;
  armor: string;
  weapon: string;
  headTier: EquipTier;
  armorTier: EquipTier;
  weaponTier: EquipTier;
}

const C = 96;
const FEET = 86;
const BODY_X = 46;
const FW = 80;
const FH = 28;
/** Rows of the picture that lie below the feet, so the emblem can spread out in front */
const BELOW = 10;
const COLS: ElementType[] = ['neutral', 'fire', 'water', 'forest', 'light', 'dark'];
const HEROES: HeroId[] = ['kain', 'sera', 'nox', 'roan', 'erin', 'chloe'];

const atlas = new Map<HeroId | 'floor' | `${HeroId}_moves` | `${HeroId}_win`, HTMLImageElement>();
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
/** progress: called with how much is in, 0..1, as each picture lands */
export async function loadHeroAtlases(progress?: (done: number) => void): Promise<void> {
  const moving = (Object.keys(HERO_MOVES) as HeroId[]).map(id => `${id}_moves` as const);
  const wins = HEROES.map(id => `${id}_win` as const);
  const ids = [...HEROES, 'floor' as const, ...moving, ...wins];
  let landed = 0;
  const step = (done: () => void) => {
    progress?.(++landed / ids.length);
    done();
  };
  const all = ids.map(
    id =>
      new Promise<void>(done => {
        const img = new Image();
        img.onload = () => {
          atlas.set(id, img);
          step(done);
        };
        img.onerror = () => step(done);
        img.src = `./assets/gear/${id}.png`;
      })
  );
  await Promise.race([Promise.all(all), new Promise(done => setTimeout(done, 3000))]);
}

const ready = (id: HeroId) => atlas.has(id) && atlas.has('floor');

/** The hero the player leads (the active deck's master): the one who wears the player's dress-up. */
let leading: string = 'roan';
export function leadingHero(): string {
  return leading;
}

export function setHeroLooks(save: SaveData): void {
  leading = save.decks?.[save.activeDeckIdx ?? 0]?.masterId ?? 'roan';
  for (const id of HEROES) {
    const eq = getMasterEquippedIds(save, id);
    looks.set(id, { ...eq, ...equipLookTiers(save, id, eq) });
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

/** Atlas row of the back ornament (part 0) or hat (part 1) at a tier; a one-tier atlas has only rows 0 and 1. */
const gearRow = (id: HeroId, tier: EquipTier, part: 0 | 1) => ((atlas.get(id)?.height ?? 0) >= C * 6 ? (tier - 1) * 2 : 0) + part;

/** floor.png row for a tier: three rows now, or rows 0 / 2 / 4 of the old five-row sheet. */
const floorRow = (tier: EquipTier) => ((atlas.get('floor')?.height ?? 0) >= FH * 5 ? (tier - 1) * 2 : tier - 1);

/** Cache key part for everything a look can change. */
const lookKey = (l: HeroLook) => `${l.head}:${l.armor}:${l.weapon}:${l.headTier}${l.armorTier}${l.weaponTier}`;

function drawFigure(id: HeroId, look: HeroLook, withBack: boolean): CanvasRenderingContext2D {
  const ctx = newCanvas(C, C);
  // An empty slot ('') draws nothing there: the bare body shows
  if (withBack && look.armor) cell(ctx, id, col(look.armor), gearRow(id, look.armorTier, 0));
  cell(ctx, id, COLS.length, 0);
  if (look.head) cell(ctx, id, col(look.head), gearRow(id, look.headTier, 1));
  return ctx;
}

function drawFloor(ctx: CanvasRenderingContext2D, look: HeroLook, x: number, feet: number): void {
  if (!look.weapon) return;
  ctx.drawImage(atlas.get('floor')!, col(look.weapon) * FW, floorRow(look.weaponTier) * FH, FW, FH, x - FW / 2, feet - 18, FW, FH);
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
  return cached(`body:${id}:${lookKey(look)}`, () => {
    const figure = drawFigure(id, look, true);
    const top = bounds(figure).y;
    const ctx = newCanvas(C, FEET + BELOW);
    drawFloor(ctx, look, BODY_X, FEET);
    ctx.drawImage(figure.canvas, 0, 0);
    return crop(ctx, 0, top, C, FEET + BELOW - top, BELOW);
  });
}

/** Body and hat only: portraits and story scenes, centered horizontally on BODY_X so wide lateral staves never push faces off-center. */
export function heroFace(id: HeroId, look = looks.get(id)): HeroPicture | null {
  if (!look || !ready(id)) return null;
  return cached(`face:${id}:${look.head}:${look.headTier}`, () => {
    const ctx = drawFigure(id, look, false);
    const b = bounds(ctx);
    const halfW = Math.max(12, Math.min(BODY_X, C - BODY_X, Math.max(BODY_X - b.x, b.x + b.w - BODY_X)));
    return crop(ctx, BODY_X - halfW, b.y, halfW * 2, b.h);
  });
}

/** Battle sheet: stand, wind up, strike. 120x92 each with the feet at (60, 84). The emblem stays still. */
export function heroSheet(id: HeroId, look = looks.get(id)): HeroPicture | null {
  if (!look || !ready(id)) return null;
  return cached(`sheet:${id}:${lookKey(look)}`, () => {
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

/** Whether this hero's motion sheet uses 160x96 wide cells (all six heroes now; 120x92 kept as a fallback). */
export function heroMovesIsWide(id: string): boolean {
  const sheet = isHero(id) ? atlas.get(`${id}_moves`) : undefined;
  return Boolean(sheet && Math.round(sheet.width / MOVE_COLS) === 160);
}

interface HeroGearPivot {
  wx: number;
  wy: number;
  hx: number;
  hy: number;
  fallDir: 1 | -1;
}

const HERO_PIVOTS: Record<HeroId, HeroGearPivot> = {
  kain:  { wx: 45.5, wy: 55, hx: 46.0, hy: 33, fallDir: 1 },
  sera:  { wx: 48.0, wy: 57, hx: 50.0, hy: 37, fallDir: -1 },
  nox:   { wx: 48.5, wy: 55, hx: 49.5, hy: 33, fallDir: -1 },
  roan:  { wx: 45.0, wy: 55, hx: 47.0, hy: 32, fallDir: -1 },
  erin:  { wx: 46.5, wy: 54, hx: 47.0, hy: 32, fallDir: -1 },
  chloe: { wx: 47.5, wy: 54, hx: 48.5, hy: 32, fallDir: -1 },
};

interface PartPose {
  spanX: number;
  scaleY: number;
  tipLift: number;
  angle: number;
  ox: number;
  oy: number;
}

function wingPoseForFrame(n: number, fallDir: 1 | -1): PartPose {
  if (n <= 7) {
    // Seamless 14-step ping-pong breathing flap (0..7..1)
    const phase = (1 - Math.cos((n / 7) * Math.PI)) / 2;
    return { spanX: 0.94 + phase * 0.10, scaleY: 1.01 - phase * 0.02, tipLift: 1.1 - phase * 2.5, angle: 0, ox: 0, oy: 0 };
  }
  if (n <= 12) {
    // Wind-up: wings coil back & lift slightly as the hero gathers power
    const t = (n - 7) / 5;
    return { spanX: 1 - 0.11 * t, scaleY: 1 + 0.02 * t, tipLift: -1.8 * t, angle: -0.07 * t, ox: Math.round(-t), oy: 0 };
  }
  if (n <= 15) {
    // Step back / recovery settle
    const t = (16 - n) / 4;
    return { spanX: 1 + 0.05 * t, scaleY: 1, tipLift: -0.8 * t, angle: 0.05 * t, ox: 0, oy: 0 };
  }
  if (n <= 19) {
    // Strike burst: wings flare wide open with forward momentum, then follow through
    const burst = [
      { spanX: 1.09, scaleY: 1.02, tipLift: -2.2, angle: 0.09, ox: 1, oy: -1 },
      { spanX: 1.12, scaleY: 1.02, tipLift: -2.5, angle: 0.11, ox: 1, oy: -1 },
      { spanX: 1.06, scaleY: 1.00, tipLift: -1.0, angle: 0.07, ox: 0, oy: 0 },
      { spanX: 1.01, scaleY: 1.00, tipLift: 0.0, angle: 0.03, ox: 0, oy: 0 },
    ];
    return burst[n - 16];
  }
  if (n <= 23) {
    // Hurt recoil: wings flinch inward from impact
    const hurt = [
      { spanX: 0.90, scaleY: 0.96, tipLift: 1.2, angle: -0.09, ox: -1, oy: 0 },
      { spanX: 0.85, scaleY: 0.94, tipLift: 1.8, angle: -0.13, ox: -1, oy: 1 },
      { spanX: 0.87, scaleY: 0.95, tipLift: 1.5, angle: -0.11, ox: -1, oy: 1 },
      { spanX: 0.93, scaleY: 0.98, tipLift: 0.6, angle: -0.05, ox: 0, oy: 0 },
    ];
    return hurt[n - 20];
  }
  if (n === 24) return { spanX: 0.88, scaleY: 0.88, tipLift: 1.0, angle: fallDir * 0.24, ox: 0, oy: 1 };
  if (n === 25) return { spanX: 0.76, scaleY: 0.72, tipLift: 1.6, angle: fallDir * 0.52, ox: fallDir, oy: 3 };
  return { spanX: 0.64, scaleY: 0.52, tipLift: 2.0, angle: fallDir * 0.85, ox: fallDir * 2, oy: 6 };
}

function hatAngleForFrame(n: number, fallDir: 1 | -1): number {
  if (n <= 7) return 0;
  if (n <= 12) return -0.05 * ((n - 7) / 5);
  if (n <= 15) return 0.04;
  if (n <= 19) return n <= 17 ? 0.08 : 0.05;
  if (n <= 23) return -0.10;
  if (n === 24) return fallDir * 0.22;
  if (n === 25) return fallDir * 0.50;
  return fallDir * 0.80;
}

/**
 * Inverse nearest-neighbor pixel transformer: rotates, scales, and arches a 96x96 pixel part
 * around (px, py) with ZERO anti-alias blur and ZERO pinhole gaps.
 */
function transformPixelPart(
  srcData: Uint8ClampedArray,
  px: number,
  py: number,
  pose: PartPose,
  scratchCtx: CanvasRenderingContext2D
): HTMLCanvasElement {
  const outImg = scratchCtx.createImageData(C, C);
  const dst = outImg.data;
  const cos = Math.cos(-pose.angle);
  const sin = Math.sin(-pose.angle);
  const invSpanX = 1 / Math.max(0.25, pose.spanX);
  const invScaleY = 1 / Math.max(0.25, pose.scaleY);

  for (let dy = 0; dy < C; dy++) {
    const vy = dy - py - pose.oy;
    for (let dx = 0; dx < C; dx++) {
      const vx = dx - px - pose.ox;
      const rx = vx * cos - vy * sin;
      const ry = vx * sin + vy * cos;
      const sx = Math.round(px + rx * invSpanX);
      if (sx < 0 || sx >= C) continue;
      const distRatio = Math.min(1.25, Math.abs(sx - px) / 28);
      const sy = Math.round(py + (ry - pose.tipLift * distRatio) * invScaleY);
      if (sy < 0 || sy >= C) continue;
      const si = (sy * C + sx) * 4;
      const sa = srcData[si + 3];
      if (!sa) continue;
      const di = (dy * C + dx) * 4;
      dst[di] = srcData[si];
      dst[di + 1] = srcData[si + 1];
      dst[di + 2] = srcData[si + 2];
      dst[di + 3] = sa;
    }
  }
  scratchCtx.putImageData(outImg, 0, 0);
  return scratchCtx.canvas;
}

/** The motion sheet goes into the battle's HTML on every redraw: a short blob address instead of ~100 KB of base64 text. */
const kept: HTMLImageElement[] = [];
function sheetUrl(canvas: HTMLCanvasElement): string {
  const data = canvas.toDataURL();
  if (typeof URL.createObjectURL !== 'function') return data;
  const bytes = Uint8Array.from(atob(data.slice(data.indexOf(',') + 1)), c => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
  // Loaded now and held, so it is ready when the figure first stands
  const img = new Image();
  img.src = url;
  kept.push(img);
  return url;
}

/** The motion sheet, dressed: wings breathe, flare and fold naturally; hats track and tilt with the head; the floor emblem pulses. */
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
  return cached(`moves:${id}:${cw}:${lookKey(look)}`, () => {
    const out = newCanvas(MOVE_COLS * cw, MOVE_ROWS * ch);
    const wingSrc = newCanvas(C, C);
    if (look.armor) cell(wingSrc, id, col(look.armor), gearRow(id, look.armorTier, 0));
    const wingData = wingSrc.getImageData(0, 0, C, C).data;

    const hatSrc = newCanvas(C, C);
    if (look.head) cell(hatSrc, id, col(look.head), gearRow(id, look.headTier, 1));
    const hatData = hatSrc.getImageData(0, 0, C, C).data;

    const xformCtx = newCanvas(C, C);
    const piv = HERO_PIVOTS[id];

    moves.heads.forEach((head, n) => {
      const left = (n % MOVE_COLS) * cw;
      const top = Math.floor(n / MOVE_COLS) * ch;
      out.save();
      out.beginPath();
      out.rect(left, top, cw, ch);
      out.clip();

      // Subtle breathing & strike resonance on floor summon circle
      const isStrike = n >= 16 && n <= 18;
      const idlePhase = n <= 7 ? (1 - Math.cos((n / 7) * Math.PI)) / 2 : 0.5;
      out.globalAlpha = isStrike ? 1 : 0.90 + idlePhase * 0.10;
      drawFloor(out, look, left + dx + BODY_X, top + floorFeet);
      if (isStrike) {
        out.save();
        out.globalCompositeOperation = 'lighter';
        out.globalAlpha = n === 17 ? 0.28 : 0.18;
        drawFloor(out, look, left + dx + BODY_X, top + floorFeet);
        out.restore();
      }
      out.globalAlpha = 1;

      if (head) {
        const wp = wingPoseForFrame(n, piv.fallDir);
        const wingLayer = transformPixelPart(wingData, piv.wx, piv.wy, wp, xformCtx);
        out.drawImage(wingLayer, left + dx + Math.round(head[0] * 0.82), top + dy + Math.round(head[1] * 0.88));
      }

      out.drawImage(sheet, left, top, cw, ch, left, top, cw, ch);

      if (head) {
        const hAng = hatAngleForFrame(n, piv.fallDir);
        const hatLayer = transformPixelPart(
          hatData,
          piv.hx,
          piv.hy,
          { spanX: 1, scaleY: 1, tipLift: 0, angle: hAng, ox: 0, oy: 0 },
          xformCtx
        );
        out.drawImage(hatLayer, left + dx + head[0], top + dy + head[1]);
      }
      out.restore();
    });
    return { url: sheetUrl(out.canvas), height: ch, below: 0 };
  });
}

const WIN_HEADS: Record<HeroId, [number, number][]> = {
  kain:  [[0, 0], [-1, -1], [-1, -1], [-1, -1]],
  sera:  [[0, -1], [0, -1], [0, -1], [0, -1]],
  nox:   [[-1, -1], [-2, -1], [-2, -1], [-2, -1]],
  roan:  [[0, -1], [-1, -2], [-1, -2], [-1, -2]],
  erin:  [[0, -1], [0, -1], [0, -1], [0, -1]],
  chloe: [[0, -1], [0, -3], [0, -3], [0, -3]],
};

/** 4-frame hero victory pose sheet (640x96 = 4 x 160x96), dressed with equipped wings, crown, and floor rune. */
export function heroWinSheet(id: HeroId, look = looks.get(id)): HeroPicture | null {
  const sheet = atlas.get(`${id}_win`);
  if (!look || !ready(id) || !sheet) return null;
  const cw = 160, ch = 96, dx = 31, dy = 2, floorFeet = 86;
  return cached(`win:${id}:${lookKey(look)}`, () => {
    const out = newCanvas(4 * cw, ch);
    const wingSrc = newCanvas(C, C);
    if (look.armor) cell(wingSrc, id, col(look.armor), gearRow(id, look.armorTier, 0));
    const wingData = wingSrc.getImageData(0, 0, C, C).data;

    const hatSrc = newCanvas(C, C);
    if (look.head) cell(hatSrc, id, col(look.head), gearRow(id, look.headTier, 1));
    const hatData = hatSrc.getImageData(0, 0, C, C).data;

    const xformCtx = newCanvas(C, C);
    const piv = HERO_PIVOTS[id];
    const wingPoses: PartPose[] = [
      { spanX: 1.00, scaleY: 1.00, tipLift: -0.8, angle: 0,     ox: 0, oy: 0 },
      { spanX: 1.08, scaleY: 1.02, tipLift: -2.0, angle: 0.02,  ox: 0, oy: -1 },
      { spanX: 1.11, scaleY: 1.02, tipLift: -2.5, angle: -0.03, ox: -1, oy: -1 },
      { spanX: 1.05, scaleY: 1.00, tipLift: -1.4, angle: 0.03,  ox: 0, oy: -1 },
    ];

    WIN_HEADS[id].forEach((head, f) => {
      const left = f * cw;
      out.save();
      out.beginPath();
      out.rect(left, 0, cw, ch);
      out.clip();

      drawFloor(out, look, left + dx + BODY_X, floorFeet);

      const wingLayer = transformPixelPart(wingData, piv.wx, piv.wy, wingPoses[f], xformCtx);
      out.drawImage(wingLayer, left + dx + Math.round(head[0] * 0.82), dy + Math.round(head[1] * 0.88));

      out.drawImage(sheet, left, 0, cw, ch, left, 0, cw, ch);

      const hatLayer = transformPixelPart(
        hatData,
        piv.hx,
        piv.hy,
        { spanX: 1, scaleY: 1, tipLift: 0, angle: f === 0 ? 0 : -0.03, ox: 0, oy: 0 },
        xformCtx
      );
      out.drawImage(hatLayer, left + dx + head[0], dy + head[1]);
      out.restore();
    });
    return { url: out.canvas.toDataURL(), height: ch, below: 0 };
  });
}

/** One piece on its own, for the list. */
export function gearPicture(id: HeroId, equipId: string, slot: EquipSlot, tier: EquipTier): HeroPicture | null {
  if (!ready(id)) return null;
  return cached(`gear:${id}:${equipId}:${tier}`, () => {
    const ctx = newCanvas(C, C);
    if (slot === 'weapon') ctx.drawImage(atlas.get('floor')!, col(equipId) * FW, floorRow(tier) * FH, FW, FH, 0, 0, FW, FH);
    // The traveler's cloak is worn as a cape, but shown whole, hood and clasp, in the free cells under the body
    else if (slot === 'armor' && col(equipId) === 0) cell(ctx, id, COLS.length, gearRow(id, tier, 1));
    else cell(ctx, id, col(equipId), gearRow(id, tier, slot === 'armor' ? 0 : 1));
    const b = bounds(ctx);
    return crop(ctx, b.x, b.y, b.w, b.h);
  });
}
