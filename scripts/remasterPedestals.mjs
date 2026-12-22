#!/usr/bin/env node
/**
 * PART B — STAGE PEDESTALS & TOWER OF TRIALS (704x64 = 8 cells of 88x64)
 *
 * Style:
 *   HD-2D dark fantasy pixel art, crisp pixels, ZERO anti-aliasing, ZERO blur,
 *   alpha strictly 0 or 255, limited palettes, rich top-left directional shading
 *   with deep shadows and worn, weathered surfaces.
 *
 * Outputs:
 *   1) Combined 704x64 master strip (8 cells x 88x64):
 *      - art/map/stage_pedestals_704x64.png
 *      - Artifact copy for direct inspection & user link
 *   2) Runtime & catalog individual sprites (1:1 synced):
 *      - Cells 1..7 (88x64 bottom-aligned): art_catalog/13_지도/지역_봉인석/stone_*.png & public/assets/map/stone_*.png
 *      - Cell 8 (40x56 tight crop from centered 88x64 cell): art_catalog/13_지도/시련의탑/tower.png & public/assets/ui/tower.png
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

const ARTIFACT_DIR = 'C:/Users/이승환/.gemini/antigravity/brain/015478b2-096c-4b49-9b3e-86c814e22cfd';
const SCRATCH_DIR = path.join(ARTIFACT_DIR, 'scratch');

const CELL_W = 88;
const CELL_H = 64;
const SHEET_W = CELL_W * 8; // 704
const SHEET_H = CELL_H;     // 64

function hex(h) {
  const s = h.replace('#', '');
  return [
    parseInt(s.slice(0, 2), 16),
    parseInt(s.slice(2, 4), 16),
    parseInt(s.slice(4, 6), 16),
  ];
}

function hash2d(x, y, seed = 0) {
  let n = ((x * 374761393) ^ (y * 668265263) ^ (seed * 1442695041)) >>> 0;
  n = ((n ^ (n >>> 13)) * 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) % 1000;
}

function setPx(png, x, y, rgb) {
  if (!rgb) return;
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= png.width || iy >= png.height) return;
  const i = (iy * png.width + ix) * 4;
  png.data[i] = rgb[0];
  png.data[i + 1] = rgb[1];
  png.data[i + 2] = rgb[2];
  png.data[i + 3] = 255;
}

function clearPx(png, x, y) {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= png.width || iy >= png.height) return;
  const i = (iy * png.width + ix) * 4;
  png.data[i] = 0;
  png.data[i + 1] = 0;
  png.data[i + 2] = 0;
  png.data[i + 3] = 0;
}

function getPx(png, x, y) {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= png.width || iy >= png.height) return [0, 0, 0, 0];
  const i = (iy * png.width + ix) * 4;
  return [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]];
}

function drawLine(png, x1, y1, x2, y2, fnOrColor) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
  if (steps === 0) {
    const c = typeof fnOrColor === 'function' ? fnOrColor(x1, y1, 0) : fnOrColor;
    setPx(png, x1, y1, c);
    return;
  }
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const px = Math.round(x1 + (x2 - x1) * t);
    const py = Math.round(y1 + (y2 - y1) * t);
    const c = typeof fnOrColor === 'function' ? fnOrColor(px, py, t, k) : fnOrColor;
    setPx(png, px, py, c);
  }
}

function distSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

// ============================================================================
// SHARED 3/4 ROUND STONE STAGE PEDESTAL GEOMETRY (84px wide, 48px stone body)
// Bottom-aligned to y = 63 inside 88x64 cell so all 7 pedestals form ONE unified set!
// ============================================================================
const GEOM = {
  cx: 43.5,
  cyTop: 31.5,
  rxTop: 40.8,   // Top surface width ~82px, outer body/foot flares to 84px (x = 2..85)
  ryTop: 14.4,   // y = 17..46
  sideH: 17,     // Front rim y=46 -> bottom base y=63 (total height y=17..63 = 47-48px)
  footH: 4,      // Slight 1px stepped lower footing ring for dark-fantasy architectural weight
};

/**
 * Deterministic chipped rim notches around the stone pedestal.
 * Slight per-seed variation in chip placement while keeping the exact same drum silhouette & thickness.
 */
function getRimChips(seed) {
  const baseAngles = [-2.55, -1.85, -0.95, -0.25, 0.42, 1.08, 1.78, 2.48];
  return baseAngles.map((a, idx) => {
    const jitter = ((hash2d(idx, seed, 77) % 30) - 15) * 0.01;
    const width = 0.065 + (hash2d(idx, seed, 91) % 3) * 0.015;
    return { angle: a + jitter, width, depth: (idx % 2 === 0) ? 1.5 : 1.1 };
  });
}

/**
 * Evaluates shared pedestal region at pixel (x, y) inside 88x64 cell.
 * Returns null if outside stone silhouette, or rich geometric descriptors:
 *   zone: 'outline' | 'top_inner' | 'top_rim' | 'side_lip_shd' | 'side_wall' | 'side_foot'
 */
function evalPedestalGeometry(x, y, chips) {
  const dx = x - GEOM.cx;
  if (Math.abs(dx) > 42.1) return null;

  // Angular chip indentation on the top ellipse rim
  const dyTop = y - GEOM.cyTop;
  const ang = Math.atan2(dyTop / GEOM.ryTop, dx / GEOM.rxTop);
  let chipIndent = 0;
  for (const c of chips) {
    let da = Math.abs(ang - c.angle);
    if (da > Math.PI) da = 2 * Math.PI - da;
    if (da < c.width) {
      chipIndent = Math.max(chipIndent, (1 - da / c.width) * c.depth);
    }
  }

  const effRxTop = GEOM.rxTop - chipIndent * 0.75;
  const effRyTop = GEOM.ryTop - chipIndent * 0.42;
  const dTop = Math.hypot(dx / effRxTop, dyTop / effRyTop);

  // Front & back y boundaries of the top ellipse at this x
  const nxBody = dx / (GEOM.rxTop + 0.7);
  const insideX = Math.abs(nxBody) <= 1.0;
  const arc = insideX ? Math.sqrt(Math.max(0, 1 - nxBody * nxBody)) : 0;
  const yRimFront = GEOM.cyTop + effRyTop * arc;

  // Lower base ellipse (flares +1.0px on lower 4px plinth foot -> exact 84px width: x = 2..85)
  const rxFoot = GEOM.rxTop + 1.25;
  const ryFoot = GEOM.ryTop + 0.35;
  const nxFoot = dx / rxFoot;
  if (Math.abs(nxFoot) > 1.0) return null;
  const arcFoot = Math.sqrt(Math.max(0, 1 - nxFoot * nxFoot));
  const yBotFront = (GEOM.cyTop + GEOM.sideH) + ryFoot * arcFoot;

  // 1) Top face (dTop <= 1.0)
  if (dTop <= 1.0) {
    // Back outer 1px outline along upper half of top ellipse
    const dBackOut = Math.hypot(dx / (effRxTop - 0.95), (dyTop + 0.65) / (effRyTop - 0.85));
    if (dyTop < 2.5 && dBackOut > 1.0) {
      return { zone: 'outline', dx, dyTop, dTop, nx: dx / GEOM.rxTop, chipIndent };
    }
    const isRim = dTop >= 0.845;
    return {
      zone: isRim ? 'top_rim' : 'top_inner',
      dx,
      dyTop,
      dTop,
      nx: dx / GEOM.rxTop,
      ny: dyTop / GEOM.ryTop,
      chipIndent,
    };
  }

  // 2) Vertical stone drum side face (between front arc of top ellipse and yBotFront)
  if (y >= GEOM.cyTop - 1 && y <= yBotFront) {
    // Left/right side wall width check (main drum is rxTop+0.5, bottom 4px foot flares to rxFoot)
    const distFromBot = yBotFront - y;
    const isFoot = distFromBot <= GEOM.footH;
    const maxRxAtY = isFoot ? rxFoot : GEOM.rxTop + 0.45;
    if (Math.abs(dx) > maxRxAtY) return null;

    // 1px crisp outer/bottom dark outline
    if (distFromBot < 1.05 || Math.abs(dx) > maxRxAtY - 1.02) {
      return { zone: 'outline', dx, dyTop, dTop, nx: dx / maxRxAtY, chipIndent };
    }

    const vDepth = y - yRimFront; // pixels below front chipped rim
    if (vDepth < 0) return null;

    return {
      zone: isFoot ? 'side_foot' : vDepth < 1.9 ? 'side_lip_shd' : 'side_wall',
      dx,
      dyTop,
      dTop,
      vDepth,
      distFromBot,
      sideHAtX: Math.max(1, yBotFront - yRimFront),
      nx: dx / maxRxAtY,
      chipIndent,
    };
  }

  return null;
}

/**
 * Computes top-left directional lighting index (0 = deepest shadow .. N-1 = brightest highlight)
 */
function pickShade(palette, lightVal) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(lightVal * palette.length)));
  return palette[idx];
}

/**
 * Paints base stone pedestal using shared 3/4 geometry + custom material shader callbacks.
 */
function renderBasePedestal(cell, seed, opts) {
  const chips = getRimChips(seed);
  const { outlineColor, topShades, sideShades, dustColor, crackDark, crackHi } = opts;

  for (let y = 0; y < CELL_H; y++) {
    for (let x = 0; x < CELL_W; x++) {
      const g = evalPedestalGeometry(x, y, chips);
      if (!g) continue;

      if (g.zone === 'outline') {
        setPx(cell, x, y, outlineColor);
        continue;
      }

      const h = hash2d(x, y, seed);
      const grain = ((h % 11) - 5) * 0.018;

      if (g.zone === 'top_inner' || g.zone === 'top_rim') {
        // Soft top-left directional light across top surface
        let light = 0.62 - g.nx * 0.24 - g.ny * 0.18 + grain;

        if (g.zone === 'top_rim') {
          // Chipped beveled stone rim: bright sunlit top-left & front-left upper lip, shaded far-right rim
          const rimBoost = (-g.nx * 0.16 - g.ny * 0.10) + (g.ny > 0 && g.nx < 0.25 ? 0.11 : -0.04);
          light += rimBoost;
          if (g.chipIndent > 0.45) {
            // Chipped notch interior fracture shadow
            light -= 0.26;
          }
        }

        // Subtle recessed inner bevel shadow just inside the stone rim on top-left, highlight on bottom-right inner wall
        if (g.zone === 'top_inner' && g.dTop > 0.79 && g.dTop < 0.845) {
          light += (g.nx * 0.11 + g.ny * 0.11) - 0.05;
        }

        const color = opts.topPixel
          ? opts.topPixel(x, y, g, light, h)
          : pickShade(topShades, light);
        setPx(cell, x, y, color);
      } else {
        // Darker cylindrical side face (lit softly from top-left, plunging into deep shadow on right!)
        // Cylindrical normal illumination peaking around nx = -0.48
        const cyl = Math.max(0, 1 - Math.abs(g.nx + 0.48) * 1.05);
        let sLight = 0.20 + cyl * 0.54 - (g.vDepth / g.sideHAtX) * 0.12 + grain;

        if (g.zone === 'side_lip_shd') {
          // Crisp overhang shadow right under the chipped top rim
          sLight -= 0.26;
        } else if (g.zone === 'side_foot') {
          // Upper 1px ledge of lower plinth foot catches top-left light; bottom grounds dark
          if (g.distFromBot > GEOM.footH - 1.15) sLight += 0.16;
          else sLight -= 0.10;
        }

        // Subtle 1px cool ambient rim bounce near far-right dark edge for razor-sharp HD-2D readability
        if (g.nx > 0.82 && g.nx < 0.94 && g.zone === 'side_wall') {
          sLight = Math.max(sLight, 0.24);
        }

        // Vertical carved block joints on the drum wall
        const blockXs = [-29, -12, 7, 25];
        for (const bx of blockXs) {
          if (Math.abs(g.dx - bx) < 0.55 && g.zone !== 'side_foot') {
            sLight -= 0.25;
          } else if (Math.abs(g.dx - (bx + 1)) < 0.55 && g.zone === 'side_wall') {
            sLight += 0.09;
          }
        }

        // Dust / moss specks in the lower footing seam
        if (dustColor && Math.abs(g.distFromBot - GEOM.footH) < 0.8 && h % 3 === 0) {
          setPx(cell, x, y, dustColor);
          continue;
        }

        const color = opts.sidePixel
          ? opts.sidePixel(x, y, g, sLight, h)
          : pickShade(sideShades, sLight);
        setPx(cell, x, y, color);
      }
    }
  }

  // Etch shared weathered stone cracks (1px dark fracture + 1px subtle bevel lip; darker bevel on side wall!)
  if (opts.cracks && crackDark) {
    for (const chain of opts.cracks) {
      for (let i = 0; i < chain.length - 1; i++) {
        const [x1, y1] = chain[i], [x2, y2] = chain[i + 1];
        drawLine(cell, x1, y1, x2, y2, (px, py) => {
          const [, , , a] = getPx(cell, px, py);
          if (!a) return null;
          const hiCol = py >= 45 ? (opts.sideCrackHi ?? sideShades[Math.min(sideShades.length - 1, 3)]) : crackHi;
          if (hiCol) {
            const [rR, , , aR] = getPx(cell, px + 1, py);
            if (aR && rR > 18) setPx(cell, px + 1, py, hiCol);
          }
          return crackDark;
        });
      }
    }
  }
}

// ============================================================================
// CELL 1: BORDER VILLAGE — Worn Cobblestone with Dry Grass Tufts
// ============================================================================
function buildCell1Border() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const OUT = hex('#131217');
  const TOP = [
    hex('#3c383e'), hex('#524c51'), hex('#6b6366'),
    hex('#857c7b'), hex('#9e948e'), hex('#b8ad9f'), hex('#cec2b0'),
  ];
  const TOP_WARM = [
    hex('#3d352e'), hex('#574b40'), hex('#736353'),
    hex('#8f7c67'), hex('#ab957b'), hex('#c4ae91'),
  ];
  const SIDE = [
    hex('#1c1a21'), hex('#29262e'), hex('#38343d'),
    hex('#4c464f'), hex('#635b63'), hex('#7d7378'),
  ];
  const MORTAR_DARK = hex('#252124');
  const DUST = hex('#594e43');

  // Irregular Voronoi cobblestone centers in 3/4 foreshortened space
  const cobblePts = [];
  let id = 0;
  for (let gy = -14; gy <= 14; gy += 5) {
    for (let gx = -38; gx <= 38; gx += 10) {
      const jx = gx + ((hash2d(gx + 50, gy + 50, 11) % 5) - 2);
      const jy = gy + ((hash2d(gx + 50, gy + 50, 19) % 3) - 1);
      cobblePts.push({ x: GEOM.cx + jx, y: GEOM.cyTop + jy, id: id++ });
    }
  }

  renderBasePedestal(cell, 101, {
    outlineColor: OUT,
    topShades: TOP,
    sideShades: SIDE,
    dustColor: DUST,
    crackDark: MORTAR_DARK,
    crackHi: hex('#9e9388'),
    topPixel(x, y, g, light, h) {
      if (g.zone === 'top_rim') {
        // Segmented worn rim kerb stones
        const seg = Math.floor((Math.atan2(g.ny, g.nx) + Math.PI) * 5.1);
        const segEdge = Math.abs(((Math.atan2(g.ny, g.nx) + Math.PI) * 5.1) - Math.round((Math.atan2(g.ny, g.nx) + Math.PI) * 5.1));
        if (segEdge < 0.065) return MORTAR_DARK;
        return pickShade(seg % 3 === 0 ? TOP_WARM : TOP, light + 0.04);
      }
      // Find 2 nearest Voronoi cobble centers (foreshortened y*1.85 so cobbles are 3/4 ovals!)
      let d1 = 1e9, d2 = 1e9, near = cobblePts[0];
      for (const p of cobblePts) {
        const d = Math.hypot(x - p.x, (y - p.y) * 1.85);
        if (d < d1) { d2 = d1; d1 = d; near = p; }
        else if (d < d2) { d2 = d; }
      }
      // Mortar joint gap with occasional dusty soil speck (crisp 1px fitted cobble seams)
      if (d2 - d1 < 0.98) {
        return h % 4 === 0 ? DUST : MORTAR_DARK;
      }
      // Individual cobble bevel: sunlit top-left of each stone, shaded bottom-right
      const cobbleBevel = ((near.x - x) * 0.028 + (near.y - y) * 0.06);
      const warmStone = near.id % 3 === 1;
      const stoneVar = ((near.id * 17) % 5 - 2) * 0.04;
      return pickShade(warmStone ? TOP_WARM : TOP, light + cobbleBevel + stoneVar);
    },
    sidePixel(x, y, g, sLight, h) {
      // Two courses of weathered masonry blocks on side drum
      const midCourseY = g.sideHAtX * 0.48;
      if (Math.abs(g.vDepth - midCourseY) < 0.65 && g.zone === 'side_wall') {
        return h % 3 === 0 ? DUST : MORTAR_DARK;
      }
      const row = g.vDepth < midCourseY ? 0 : 1;
      const stagger = row === 0 ? 0 : 9;
      const joint = ((Math.round(g.dx + 48 + stagger)) % 15 === 0);
      if (joint && g.zone === 'side_wall') return MORTAR_DARK;
      return pickShade(SIDE, sLight);
    },
    cracks: [
      [[19, 43], [18, 49], [20, 56]],
      [[59, 44], [61, 51], [60, 58]],
    ],
    sideCrackHi: hex('#595259'),
  });

  // Dry grass tufts sprouting from worn cobble gaps & rim cracks (muted weathered straw/olive)
  const G_OUT = hex('#211d14');
  const G_SHD = hex('#4f4326');
  const G_MID = hex('#786638');
  const G_HI  = hex('#9e884d');
  const G_TIP = hex('#bda666');

  function paintGrassTuft(bx, by, blades) {
    setPx(cell, bx, by, G_OUT);
    for (const [dx, dy, col] of blades) {
      drawLine(cell, bx, by, bx + dx, by + dy, (px, py, t) =>
        t < 0.25 ? G_SHD : t < 0.72 ? col : G_TIP
      );
    }
  }

  // Back-left rim grass tuft
  paintGrassTuft(15, 22, [[-3, -4, G_MID], [-1, -6, G_HI], [1, -5, G_MID], [3, -3, G_SHD]]);
  // Back-right rim grass tuft
  paintGrassTuft(71, 23, [[-2, -4, G_MID], [0, -6, G_HI], [3, -4, G_MID]]);
  // Front-right mortar tuft
  paintGrassTuft(63, 39, [[-3, -3, G_MID], [-1, -5, G_HI], [2, -4, G_MID], [3, -2, G_SHD]]);
  // Base left small dry weeds
  paintGrassTuft(23, 59, [[-2, -3, G_SHD], [0, -4, G_MID], [2, -3, G_HI]]);

  return cell;
}

// ============================================================================
// CELL 2: FOREST — Mossy Tree-Stump Stone with Roots and Tiny Mushrooms
// ============================================================================
function buildCell2Forest() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const OUT = hex('#111512');
  // Petrified ancient tree-stump stone (earthy grey-brown stone, NOT bright orange cartoon wood!)
  const STUMP_TOP = [
    hex('#36332d'), hex('#4c483f'), hex('#635e52'),
    hex('#7d7667'), hex('#968e7c'), hex('#afa692'), hex('#c7beaa'),
  ];
  const BARK_SIDE = [
    hex('#1a1b17'), hex('#282922'), hex('#3a3a2f'),
    hex('#4f4e3f'), hex('#666451'), hex('#7f7c66'),
  ];
  // Deep woodland moss cushions
  const MOSS = [
    hex('#18291b'), hex('#264229'), hex('#396138'),
    hex('#528247'), hex('#6fa358'), hex('#8ec26b'),
  ];
  // Gnarled roots hugging the lower drum & footing
  const ROOT = [
    hex('#1f1712'), hex('#33251c'), hex('#4a3628'),
    hex('#664b38'), hex('#826149'),
  ];

  renderBasePedestal(cell, 202, {
    outlineColor: OUT,
    topShades: STUMP_TOP,
    sideShades: BARK_SIDE,
    dustColor: MOSS[1],
    crackDark: hex('#26231e'),
    crackHi: hex('#9e9582'),
    topPixel(x, y, g, light, h) {
      // Lush moss blankets clinging along back-left rim, right rim, and front-left edge
      const ang = Math.atan2(g.ny, g.nx);
      const mossWave =
        (g.dTop > 0.72 && ang < -0.55 && ang > -2.75) ||
        (g.dTop > 0.76 && ang > 0.15 && ang < 1.35) ||
        (g.dTop > 0.85 && (h % 5 < 3));
      if (mossWave) {
        const mLight = light + ((h % 7) - 3) * 0.04;
        return pickShade(MOSS, mLight);
      }

      // Concentric petrified tree-stump growth rings around natural slightly off-center pith
      const pxPith = (x - (GEOM.cx - 1.5)) / GEOM.rxTop;
      const pyPith = (y - (GEOM.cyTop + 0.5)) / GEOM.ryTop;
      const rPith = Math.hypot(pxPith, pyPith);
      const angP = Math.atan2(pyPith, pxPith);
      const ringWave = rPith * 11.5 + Math.sin(angP * 4) * 0.28 + Math.cos(angP * 2) * 0.18;
      const ringFrac = Math.abs(ringWave - Math.round(ringWave));
      let adj = light;
      if (rPith < 0.08) adj -= 0.18; // dark petrified heartwood core
      else if (ringFrac < 0.22) adj -= 0.16; // crisp concentric growth ring
      else if (ringFrac > 0.42) adj += 0.06;

      return pickShade(STUMP_TOP, adj);
    },
    sidePixel(x, y, g, sLight) {
      // Draped moss hanging 2..6px over the chipped rim down the fluted bark-stone wall
      const mossDrip = 2.4 + Math.sin(g.dx * 0.32) * 2.1 + Math.cos(g.dx * 0.75) * 1.4;
      if (g.vDepth <= mossDrip && (g.dx < -3 || g.dx > 7)) {
        if (Math.abs(g.vDepth - mossDrip) < 0.75) return MOSS[0];
        return pickShade(MOSS, sLight + 0.18);
      }

      // Fluted vertical petrified bark ridges across the side drum
      const flute = Math.sin(g.dx * 0.85 + (g.vDepth * 0.08));
      const adj = sLight + flute * 0.14;
      if (flute < -0.76) return BARK_SIDE[0];
      return pickShade(BARK_SIDE, adj);
    },
    // Short organic heartwood splits near outer rings (not straight pie spokes!)
    cracks: [
      [[30, 27], [24, 25], [19, 25]],
      [[54, 33], [60, 35], [64, 37]],
      [[41, 37], [40, 42]],
    ],
    sideCrackHi: BARK_SIDE[3],
  });

  // Sculpt chunky gnarled woody roots twisting around the lower bark-stone drum & footing (inside shared silhouette!)
  const rootPaths = [
    [[12, 44], [10, 49], [7, 54], [4, 57]],
    [[25, 47], [23, 52], [19, 57], [14, 60]],
    [[38, 49], [40, 55], [44, 60], [48, 62]],
    [[55, 48], [58, 53], [63, 58], [68, 60]],
    [[71, 44], [74, 49], [78, 54], [81, 57]],
  ];
  for (const chain of rootPaths) {
    for (let i = 0; i < chain.length - 1; i++) {
      const [x1, y1] = chain[i], [x2, y2] = chain[i + 1];
      drawLine(cell, x1, y1, x2, y2, (px, py) => {
        const [, , , a] = getPx(cell, px, py);
        if (!a) return null;
        const nx = (px - GEOM.cx) / 42;
        const baseIdx = nx < -0.1 ? 3 : nx < 0.35 ? 2 : 1;
        if (getPx(cell, px - 1, py)[3]) setPx(cell, px - 1, py, ROOT[Math.min(4, baseIdx + 1)]);
        if (getPx(cell, px - 2, py)[3] && py >= 53) setPx(cell, px - 2, py, ROOT[baseIdx]);
        if (getPx(cell, px + 1, py)[3]) setPx(cell, px + 1, py, ROOT[0]);
        return ROOT[baseIdx];
      });
    }
  }

  // Tiny dark-fantasy forest mushrooms (warm russet-amber caps + cream stalks + 1px cap highlight)
  const M_OUT = hex('#1c1210');
  const M_SHD = hex('#6e251c');
  const M_CAP = hex('#ab432b');
  const M_HI  = hex('#e07b4f');
  const M_DOT = hex('#ebd9bd');
  const M_STM = hex('#c7bba2');

  function paintMushroom(mx, my, big = true) {
    if (big) {
      // Stalk
      setPx(cell, mx, my, M_STM);
      setPx(cell, mx + 1, my, hex('#8f846f'));
      setPx(cell, mx, my - 1, M_STM);
      // 4px cap
      setPx(cell, mx - 1, my - 2, M_HI);
      setPx(cell, mx,     my - 2, M_CAP);
      setPx(cell, mx + 1, my - 2, M_CAP);
      setPx(cell, mx + 2, my - 2, M_SHD);
      setPx(cell, mx - 1, my - 3, M_OUT);
      setPx(cell, mx,     my - 3, M_DOT);
      setPx(cell, mx + 1, my - 3, M_CAP);
      setPx(cell, mx + 2, my - 3, M_OUT);
    } else {
      setPx(cell, mx, my, M_STM);
      setPx(cell, mx - 1, my - 1, M_HI);
      setPx(cell, mx,     my - 1, M_CAP);
      setPx(cell, mx + 1, my - 1, M_SHD);
      setPx(cell, mx,     my - 2, M_HI);
    }
  }

  // Cluster 1: Back-left mossy rim
  paintMushroom(18, 21, true);
  paintMushroom(22, 22, false);
  // Cluster 2: Front-right mossy rim
  paintMushroom(68, 38, true);
  paintMushroom(65, 40, false);
  // Tiny base root mushroom
  paintMushroom(26, 58, false);

  return cell;
}

// ============================================================================
// CELL 3: WATER/ICE — Dark Blue-Grey Stone with Frosted Top, Edge Ice Crust & Small Icicles
// (Strictly NOT a bright flat ice disc!)
// ============================================================================
function buildCell3Water() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const OUT = hex('#0c101a');
  // Deep weathered dark blue-grey slate stone (reads clearly as DARK STONE, never a bright flat ice disc!)
  const STONE_TOP = [
    hex('#1e2838'), hex('#2a374d'), hex('#384963'),
    hex('#485d7a'), hex('#5a7394'), hex('#6f8bad'),
  ];
  const STONE_SIDE = [
    hex('#101724'), hex('#192333'), hex('#243147'),
    hex('#31425c'), hex('#405573'), hex('#526a8c'),
  ];
  // Soft frost dusting on top vs bright crystalline ice crust strictly on the outer edge & icicles
  const FROST_DUST = [
    hex('#496280'), hex('#5f7d9e'), hex('#7899bd'), hex('#96b8db'),
  ];
  const ICE_EDGE = [
    hex('#6894bd'), hex('#8fbbe0'), hex('#badcf5'), hex('#e6f6ff'),
  ];
  const ICE_SHD = hex('#345273');
  const ICE_MID = hex('#6390b8');
  const ICE_HI  = hex('#a6d1f0');
  const ICE_SPC = hex('#eef9ff');

  renderBasePedestal(cell, 303, {
    outlineColor: OUT,
    topShades: STONE_TOP,
    sideShades: STONE_SIDE,
    dustColor: FROST_DUST[1],
    crackDark: hex('#141d2b'),
    crackHi: FROST_DUST[2],
    sideCrackHi: STONE_SIDE[4],
    topPixel(x, y, g, light, h) {
      // Thick crystalline ice crust clinging unevenly along the outer chipped stone rim!
      const ang = Math.atan2(g.ny, g.nx);
      const rimIceDepth = 0.83 - Math.sin(ang * 4 + 0.6) * 0.055;
      if (g.dTop >= rimIceDepth) {
        if (g.chipIndent > 0.42) return STONE_SIDE[2]; // Chipped stone breaks through the ice crust!
        return pickShade(ICE_EDGE, light + 0.08);
      }
      if (Math.abs(g.dTop - rimIceDepth) < 0.035) {
        return STONE_TOP[1]; // crisp shadow edge under the rim ice crust
      }

      // Predominantly dark blue-grey weathered stone top, dusted with organic 2D frost rime patches (zero parallel stripes!)
      const rimePatch =
        Math.sin(x * 0.21 + y * 0.37) * 0.15 +
        Math.cos(x * 0.29 - y * 0.46) * 0.15 +
        Math.sin((x - y) * 0.52) * 0.07 +
        (0.37 - g.nx * 0.17 - g.ny * 0.12);
      if (rimePatch > 0.44 || (rimePatch > 0.30 && h % 3 === 0)) {
        return pickShade(FROST_DUST, light + (rimePatch > 0.53 ? 0.08 : 0));
      }
      return pickShade(STONE_TOP, light);
    },
    sidePixel(x, y, g, sLight, h) {
      // Jagged ice crust gripping ONLY the upper 1.5..3.2px edge of the dark blue-grey stone drum!
      const crustH = 1.6 + ((Math.sin(g.dx * 0.45) + 1) * 0.85);
      if (g.vDepth <= crustH && g.chipIndent < 0.5) {
        if (Math.abs(g.vDepth - crustH) < 0.7) return ICE_SHD;
        return g.nx < 0.2 ? ICE_HI : ICE_MID;
      }
      if (g.zone === 'side_foot' && g.distFromBot > GEOM.footH - 1.1 && h % 2 === 0) {
        return FROST_DUST[1];
      }
      return pickShade(STONE_SIDE, sLight);
    },
    cracks: [
      [[23, 25], [30, 29], [36, 28]],
      [[51, 31], [58, 35], [63, 39]],
      [[34, 46], [33, 53], [35, 59]],
    ],
  });

  // Small sharp hanging icicles dripping from the front edge ice crust over the dark blue-grey stone wall
  const icicles = [
    { x: 11, y: 40, len: 6 },
    { x: 20, y: 44, len: 8 },
    { x: 23, y: 44, len: 4 },
    { x: 36, y: 46, len: 7 },
    { x: 48, y: 46, len: 9 },
    { x: 51, y: 46, len: 5 },
    { x: 63, y: 44, len: 7 },
    { x: 74, y: 40, len: 6 },
  ];
  for (const ic of icicles) {
    for (let dy = 0; dy < ic.len; dy++) {
      const py = ic.y + dy;
      const t = dy / ic.len;
      // Dark stone shadow right behind icicle tip
      setPx(cell, ic.x + 1, py, dy < ic.len - 2 ? ICE_SHD : OUT);
      if (t < 0.45) {
        setPx(cell, ic.x - 1, py, ICE_SPC);
        setPx(cell, ic.x,     py, ICE_HI);
      } else if (t < 0.82) {
        setPx(cell, ic.x,     py, ICE_HI);
      } else {
        setPx(cell, ic.x,     py, ICE_SPC);
      }
    }
  }

  return cell;
}

// ============================================================================
// CELL 4: FIRE — Black Basalt with Glowing Lava Cracks
// ============================================================================
function buildCell4Fire() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const OUT = hex('#09080c');
  // Rich scorched black/charcoal basalt with top-left facet shading (not flat grey!)
  const BASALT_TOP = [
    hex('#17151c'), hex('#221f29'), hex('#2f2b38'),
    hex('#3e394a'), hex('#4f495c'), hex('#635c70'),
  ];
  const BASALT_SIDE = [
    hex('#0f0d13'), hex('#17141d'), hex('#221e2a'),
    hex('#2f2a38'), hex('#3f384a'), hex('#50485c'),
  ];
  const ASH_DUST = hex('#4a3c38');

  // Branching magma fissure network across top face and spilling down the basalt drum wall
  const TOP_LAVA_SEGS = [
    [16, 23, 31, 28],
    [31, 28, 44, 31],
    [44, 31, 58, 25],
    [58, 25, 72, 27],
    [31, 28, 23, 39],
    [44, 31, 49, 41],
    [49, 41, 46, 46], // spills over front-center rim!
    [23, 39, 25, 44], // spills over front-left rim!
    [44, 31, 66, 38],
    [66, 38, 68, 42], // spills over front-right rim!
  ];
  const SIDE_LAVA_SEGS = [
    [25, 44, 23, 52],
    [23, 52, 25, 60],
    [46, 46, 48, 54],
    [48, 54, 46, 62],
    [68, 42, 70, 50],
    [70, 50, 68, 57],
  ];

  // Secondary thin hairline ember cracks branching off main fissures
  const EMBER_HAIRLINES = [
    [31, 28, 36, 21],
    [58, 25, 63, 21],
    [49, 41, 38, 43],
    [23, 39, 13, 36],
  ];

  const LAVA_CORE = hex('#fff2b2');
  const LAVA_GOLD = hex('#ffcb52');
  const LAVA_ORG  = hex('#eb6221');
  const LAVA_RED  = hex('#962317');
  const LAVA_LIP  = hex('#541816');

  renderBasePedestal(cell, 404, {
    outlineColor: OUT,
    topShades: BASALT_TOP,
    sideShades: BASALT_SIDE,
    dustColor: ASH_DUST,
    topPixel(x, y, g, light, h) {
      // Rough volcanic basalt angular facets
      const facet = ((Math.floor((x + y * 0.7) / 6) * 13 + Math.floor((y * 1.6 - x * 0.4) / 5) * 7) % 5 - 2) * 0.045;
      let dLava = 999;
      for (const [x1, y1, x2, y2] of TOP_LAVA_SEGS) {
        dLava = Math.min(dLava, distSeg(x, y, x1, y1, x2, y2));
      }
      let dHair = 999;
      for (const [x1, y1, x2, y2] of EMBER_HAIRLINES) {
        dHair = Math.min(dHair, distSeg(x, y, x1, y1, x2, y2));
      }
      if (dLava < 0.72) {
        const nearHub = Math.hypot(x - 44, y - 31) < 5 || Math.hypot(x - 31, y - 28) < 4;
        return nearHub ? LAVA_CORE : (h % 3 === 0 ? LAVA_GOLD : LAVA_ORG);
      }
      if (dLava < 1.45) {
        return dLava < 1.05 ? LAVA_RED : LAVA_LIP;
      }
      if (dHair < 0.65) {
        return h % 2 === 0 ? LAVA_ORG : LAVA_RED;
      }
      if ((dLava < 2.2 || dHair < 1.25) && h % 2 === 0) {
        return hex('#5e322b');
      }
      if (h % 29 === 0 && g.zone === 'top_inner') return ASH_DUST;
      return pickShade(BASALT_TOP, light + facet);
    },
    sidePixel(x, y, g, sLight, h) {
      let dLava = 999;
      for (const [x1, y1, x2, y2] of SIDE_LAVA_SEGS) {
        dLava = Math.min(dLava, distSeg(x, y, x1, y1, x2, y2));
      }
      if (dLava < 0.68) return g.vDepth < 6 ? LAVA_GOLD : LAVA_ORG;
      if (dLava < 1.42) return dLava < 1.05 ? LAVA_RED : LAVA_LIP;
      // Columnar basalt vertical ribs
      const colRib = ((Math.round(g.dx + 44)) % 8 === 0) ? -0.14 : 0;
      return pickShade(BASALT_SIDE, sLight + colRib);
    },
  });

  return cell;
}

// ============================================================================
// CELL 5: LIGHT — Aged Cream Marble with Faded Gold Sun Inlay & Gold Rim, Slightly Cracked
// (Strictly NOT pure white, NO protruding step block!)
// ============================================================================
function buildCell5Light() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const OUT = hex('#1a1612');
  // Aged warm cream/travertine marble (peaks at warm antique ivory #dfd3ba, NEVER pure white!)
  const MARBLE_TOP = [
    hex('#6e614f'), hex('#877863'), hex('#9f8f78'),
    hex('#b5a58d'), hex('#cabaa1'), hex('#dbccb3'), hex('#e6d9c1'),
  ];
  const MARBLE_SIDE = [
    hex('#2b241d'), hex('#3d342a'), hex('#524639'),
    hex('#695b4b'), hex('#82725e'), hex('#9c8a74'),
  ];
  // Faded antique gold rim & sun inlay
  const GOLD = [
    hex('#4a3719'), hex('#6b5126'), hex('#8f6e36'),
    hex('#b38d4b'), hex('#cfa963'), hex('#e3c381'),
  ];
  const DUST = hex('#635949');

  renderBasePedestal(cell, 505, {
    outlineColor: OUT,
    topShades: MARBLE_TOP,
    sideShades: MARBLE_SIDE,
    dustColor: DUST,
    crackDark: hex('#3d3429'),
    crackHi: hex('#dbccb3'),
    sideCrackHi: hex('#7a6b57'),
    topPixel(x, y, g, light, h) {
      // Aged gold rim around the outer bevel (interrupted/tarnished where chipped or cracked!)
      if (g.zone === 'top_rim') {
        if (g.chipIndent > 0.35 || h % 11 === 0) {
          return pickShade(MARBLE_TOP, light - 0.08);
        }
        return pickShade(GOLD, light + 0.04);
      }

      // Subtle diagonal travertine marble veins
      const vein = Math.sin((x * 0.21 + y * 0.52) + Math.sin(x * 0.14) * 1.4);
      const mLight = light + (vein > 0.84 ? -0.11 : vein < -0.88 ? 0.06 : 0);

      // Faded antique gold 8-pointed sacred sun inlay foreshortened cleanly in 3/4 perspective
      const sx = g.dx / 25.0;
      const sy = g.dyTop / 8.8;
      const sr = Math.hypot(sx, sy);
      const sang = Math.atan2(sy, sx);

      // Central solar disc + halo ring + 8 crisp tapered cardinal/diagonal rays
      const ray8 = Math.cos(sang * 8);
      const isCardinal = Math.cos(sang * 4) > 0.0;
      const rayMax = isCardinal ? 0.98 : 0.78;
      const taper = 0.22 + (sr - 0.42) * 1.05;
      const inSunDisc = sr <= 0.27;
      const inSunRing = sr >= 0.35 && sr <= 0.43;
      const inSunRay  = sr > 0.43 && sr <= rayMax && ray8 > taper;

      if ((inSunDisc || inSunRing || inSunRay) && h % 8 !== 0) {
        const gShade = 0.44 - g.nx * 0.18 - g.ny * 0.12 + (inSunDisc && sr < 0.15 ? 0.16 : 0);
        return pickShade(GOLD, gShade);
      }

      return pickShade(MARBLE_TOP, mLight);
    },
    sidePixel(x, y, g, sLight, h) {
      // Aged gold lower rim fillet (top 1.4px right under the rim lip on unchipped sections)
      if (g.vDepth < 1.3 && g.chipIndent < 0.35 && h % 6 !== 0) {
        return pickShade(GOLD, sLight * 0.85);
      }
      const vein = Math.sin(x * 0.25 + y * 0.42);
      return pickShade(MARBLE_SIDE, sLight + (vein > 0.85 ? -0.10 : 0));
    },
    cracks: [
      [[17, 25], [27, 29], [34, 28]],
      [[54, 33], [62, 38], [66, 43], [65, 52]],
      [[35, 44], [38, 46], [37, 55], [39, 61]],
    ],
  });

  return cell;
}

// ============================================================================
// CELL 6: DARK — Grey Grave-Stone with Faint Violet Runes and Scattered Bones
// ============================================================================
function buildCell6Dark() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const OUT = hex('#0d0e14');
  // Weathered cold crypt / grave-stone grey granite
  const GRAVE_TOP = [
    hex('#232633'), hex('#323646'), hex('#43485c'),
    hex('#575d73'), hex('#6d748c'), hex('#858ca3'),
  ];
  const GRAVE_SIDE = [
    hex('#14161f'), hex('#1e212e'), hex('#2b2f40'),
    hex('#3a3f54'), hex('#4c526b'), hex('#606782'),
  ];
  const LICHEN_DUST = hex('#3d423b');

  // Faint spectral violet runes (restrained dark-fantasy glow, never neon plastic!)
  const RUNE_DEEP = hex('#32224a');
  const RUNE_DIM  = hex('#53377a');
  const RUNE_MID  = hex('#7b52ab');
  const RUNE_GLOW = hex('#a87cd9');
  const RUNE_CORE = hex('#cdb0f2');

  renderBasePedestal(cell, 606, {
    outlineColor: OUT,
    topShades: GRAVE_TOP,
    sideShades: GRAVE_SIDE,
    dustColor: LICHEN_DUST,
    crackDark: hex('#161822'),
    crackHi: hex('#787f96'),
    sideCrackHi: GRAVE_SIDE[3],
    topPixel(x, y, g, light, h) {
      // Subtle weathered ritual ring groove carved into the grave-stone top slab
      if (Math.abs(g.dTop - 0.68) < 0.028 || Math.abs(g.dTop - 0.40) < 0.026) {
        return h % 4 === 0 ? RUNE_DEEP : hex('#272b3a');
      }
      if (h % 31 === 0 && g.zone === 'top_inner') return LICHEN_DUST;
      return pickShade(GRAVE_TOP, light);
    },
    sidePixel(x, y, g, sLight) {
      return pickShade(GRAVE_SIDE, sLight);
    },
    cracks: [
      [[14, 34], [23, 36], [28, 44], [27, 54]],
      [[64, 24], [57, 29], [61, 34]],
      [[54, 46], [55, 53], [53, 60]],
    ],
  });

  // Etch 6 faint violet necromantic runes around the sunken ritual ring (between dTop 0.45..0.65)
  const runeGlyphs = [
    { ox: 23, oy: 28, pts: [[0,0],[1,-2],[2,0],[1,1],[1,2],[0,1],[2,1]] },
    { ox: 34, oy: 22, pts: [[0,-1],[1,-1],[2,-1],[1,0],[1,1],[0,2],[2,2]] },
    { ox: 51, oy: 22, pts: [[0,-1],[0,0],[0,1],[1,0],[2,-1],[2,1],[1,2]] },
    { ox: 62, oy: 29, pts: [[0,0],[1,-1],[2,0],[1,0],[1,1],[0,2]] },
    { ox: 50, oy: 38, pts: [[0,-1],[2,-1],[1,0],[1,1],[0,1],[2,2]] },
    { ox: 33, oy: 38, pts: [[0,0],[1,-1],[1,0],[1,1],[2,0],[1,2]] },
  ];
  for (const rg of runeGlyphs) {
    // Soft violet recessed halo first
    for (const [dx, dy] of rg.pts) {
      for (const [nx, ny] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const px = rg.ox + dx + nx, py = rg.oy + dy + ny;
        const [, , , a] = getPx(cell, px, py);
        if (a) setPx(cell, px, py, RUNE_DEEP);
      }
    }
    // Faint glowing violet glyph strokes
    for (let i = 0; i < rg.pts.length; i++) {
      const [dx, dy] = rg.pts[i];
      setPx(cell, rg.ox + dx, rg.oy + dy, i === 1 ? RUNE_CORE : i % 2 === 0 ? RUNE_GLOW : RUNE_MID);
    }
  }

  // Two faint carved violet runes on the darker front side face blocks
  const sideRunes = [
    { ox: 34, oy: 51, pts: [[0,0],[1,0],[1,1],[1,2],[1,3],[0,2],[2,1]] },
    { ox: 58, oy: 50, pts: [[0,0],[1,1],[0,2],[1,3],[2,0],[2,2]] },
  ];
  for (const sr of sideRunes) {
    for (const [dx, dy] of sr.pts) {
      setPx(cell, sr.ox + dx + 1, sr.oy + dy, RUNE_DEEP);
      setPx(cell, sr.ox + dx, sr.oy + dy, dy === 1 ? RUNE_MID : RUNE_DIM);
    }
  }

  // Scattered weathered bones (1 crisp mini skull + 3 distinct bone fragments with 1px dark grounding shadow)
  const B_SHD = hex('#14151f');
  const B_DRK = hex('#696052');
  const B_MID = hex('#9e927f');
  const B_HI  = hex('#cfc4af');
  const B_SPC = hex('#ebe2cf');

  // Weathered half-skull resting near back-left rim (x=15..21, y=19..24)
  const skull = [
    '.KVVHK.',
    'KVHHMMK',
    'KESHSEK',
    '.KMDMK.',
    '..KKK..',
  ];
  const SK_MAP = { K: B_SHD, S: B_DRK, M: B_MID, H: B_HI, V: B_SPC, D: B_DRK, E: OUT };
  for (let dy = 0; dy < skull.length; dy++) {
    for (let dx = 0; dx < skull[dy].length; dx++) {
      const ch = skull[dy][dx];
      if (ch === '.') continue;
      setPx(cell, 15 + dx, 19 + dy, SK_MAP[ch]);
    }
  }

  // Distinct femur bone with knobby ends near front-right rim (x=59..68, y=35..40)
  const femur = [
    '.....KVK.',
    '....KVHMK',
    '..KVVHHK.',
    '.KVHMMK..',
    'KVHMK....',
    '.KKK.....',
  ];
  for (let dy = 0; dy < femur.length; dy++) {
    for (let dx = 0; dx < femur[dy].length; dx++) {
      const ch = femur[dy][dx];
      if (ch === '.') continue;
      setPx(cell, 59 + dx, 35 + dy, SK_MAP[ch]);
    }
  }

  // Small scattered rib/bone shards on front-left & back-right
  setPx(cell, 19, 39, B_SHD); setPx(cell, 20, 39, B_SPC); setPx(cell, 21, 39, B_HI);
  setPx(cell, 22, 40, B_MID); setPx(cell, 23, 40, B_DRK); setPx(cell, 21, 40, B_SHD); setPx(cell, 22, 41, B_SHD);
  setPx(cell, 65, 22, B_SPC); setPx(cell, 66, 22, B_HI);  setPx(cell, 67, 23, B_MID); setPx(cell, 66, 23, B_SHD);

  return cell;
}

// ============================================================================
// CELL 7: CONSTELLATION — Deep Navy Stone with a Glowing Star-Map Pattern
// ============================================================================
function buildCell7Star() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const OUT = hex('#070912');
  // Deep midnight-navy astral stone (weathered stone shading, NOT flat royal blue!)
  const NAVY_TOP = [
    hex('#10172b'), hex('#18223d'), hex('#223052'),
    hex('#2e406b'), hex('#3d5285'), hex('#4f679e'),
  ];
  const NAVY_SIDE = [
    hex('#0a0e1c'), hex('#10162b'), hex('#17203d'),
    hex('#202c52'), hex('#2b3b69'), hex('#394c82'),
  ];
  const STAR_DUST = hex('#3b486b');
  const BRASS_DIM = hex('#5c4c2e');
  const BRASS_MID = hex('#8f7647');
  const BRASS_HI  = hex('#bfa167');

  renderBasePedestal(cell, 707, {
    outlineColor: OUT,
    topShades: NAVY_TOP,
    sideShades: NAVY_SIDE,
    dustColor: STAR_DUST,
    crackDark: hex('#0b1021'),
    crackHi: hex('#4f679e'),
    sideCrackHi: NAVY_SIDE[4],
    topPixel(x, y, g, light, h) {
      // Engraved outer celestial astrolabe ring (dTop ~ 0.77) with weathered brass degree ticks
      if (Math.abs(g.dTop - 0.77) < 0.032) {
        const ang = Math.atan2(g.ny, g.nx);
        const tick = Math.abs(Math.sin(ang * 8)) > 0.92;
        return tick ? BRASS_HI : (h % 3 === 0 ? NAVY_TOP[1] : BRASS_DIM);
      }
      // Subtle inner celestial equator arc
      if (Math.abs(g.dTop - 0.45) < 0.025 && (x + y) % 2 === 0) {
        return hex('#2c4375');
      }
      // Tiny distant background starlight specks embedded in the navy stone
      if (h % 47 === 0 && g.zone === 'top_inner') {
        return hex('#5678b5');
      }
      return pickShade(NAVY_TOP, light);
    },
    sidePixel(x, y, g, sLight) {
      // Carved recessed vertical astral panels on the deep navy side wall
      const panel = Math.abs(((g.dx + 45) % 16) - 8) < 4.5 && g.vDepth > 3.2 && g.distFromBot > 5.2;
      return pickShade(NAVY_SIDE, sLight + (panel ? -0.09 : 0.03));
    },
    cracks: [
      [[15, 29], [21, 32], [19, 38]],
      [[68, 35], [64, 41], [65, 50]],
      [[30, 46], [29, 54], [31, 61]],
    ],
  });

  // Glowing Constellation Star-Map Pattern across the 3/4 top face
  const LINE_AURA = hex('#234278');
  const LINE_GLOW = hex('#4b82c9');
  const LINE_BRI  = hex('#7cb9f2');
  const STAR_HALO = hex('#63a4e6');
  const STAR_CYAN = hex('#bce6ff');
  const STAR_CORE = hex('#fff6cf');

  const STARS = [
    { x: 20, y: 31, major: false },
    { x: 28, y: 24, major: true  },
    { x: 40, y: 27, major: false },
    { x: 49, y: 22, major: false },
    { x: 61, y: 26, major: true  },
    { x: 68, y: 32, major: false },
    { x: 54, y: 36, major: false },
    { x: 42, y: 38, major: true  },
    { x: 31, y: 35, major: false },
  ];

  const LINKS = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
    [4, 6], [6, 7], [7, 2], [7, 8], [8, 0],
  ];

  // 1) Soft etched star-map line aura + crisp 1px glowing constellation lines
  for (const [a, b] of LINKS) {
    const s1 = STARS[a], s2 = STARS[b];
    drawLine(cell, s1.x, s1.y, s2.x, s2.y, (px, py, t, k) => {
      // Subtle 1px dark-azure etched glow on vertical neighbor
      const [rU, , , aU] = getPx(cell, px, py + 1);
      if (aU && rU < 65) setPx(cell, px, py + 1, LINE_AURA);
      return k % 2 === 0 ? LINE_BRI : LINE_GLOW;
    });
  }

  // 2) Luminous star nodes (major 4-point cross stars + minor glowing star pips)
  for (const st of STARS) {
    if (st.major) {
      setPx(cell, st.x - 1, st.y, STAR_CYAN);
      setPx(cell, st.x + 1, st.y, STAR_CYAN);
      setPx(cell, st.x, st.y - 1, STAR_CYAN);
      setPx(cell, st.x, st.y + 1, STAR_CYAN);
      setPx(cell, st.x - 2, st.y, STAR_HALO);
      setPx(cell, st.x + 2, st.y, STAR_HALO);
      setPx(cell, st.x, st.y, STAR_CORE);
    } else {
      setPx(cell, st.x - 1, st.y, STAR_HALO);
      setPx(cell, st.x + 1, st.y, STAR_HALO);
      setPx(cell, st.x, st.y, STAR_CYAN);
    }
  }

  // Subtle brass compass cardinal pips on the outer astrolabe ring
  for (const [px, py] of [[43, 20], [44, 42], [13, 31], [74, 31]]) {
    setPx(cell, px, py, BRASS_HI);
    setPx(cell, px + 1, py, BRASS_MID);
  }

  return cell;
}

// ============================================================================
// CELL 8: TOWER OF TRIALS ICON (NOT A PEDESTAL!)
// A tall, soaring Gothic dark stone spire tower with a glowing candle-gold window
// and a small flag on top, exact 40x56 bounding box centered inside 88x64 (x = 24..63, y = 4..59).
// ============================================================================
function buildCell8Tower() {
  const cell = new PNG({ width: CELL_W, height: CELL_H });
  const CX = 43.5;

  const OUT = hex('#0b0d15');
  const STONE = [
    hex('#161925'), hex('#222738'), hex('#31384f'),
    hex('#444d69'), hex('#5a6585'), hex('#7481a3'),
  ];
  const ROOF = [
    hex('#111522'), hex('#1b2136'), hex('#28314d'),
    hex('#394669'), hex('#4f5f87'), hex('#6b7ea8'),
  ];
  const ROCK = [
    hex('#13141d'), hex('#20222e'), hex('#323545'), hex('#474b5e'),
  ];

  const WIN_CORE = hex('#fff9d6');
  const WIN_GOLD = hex('#ffd25e');
  const WIN_AMB  = hex('#e08a26');
  const WIN_DEEP = hex('#8c4215');
  const BOUNCE_1 = hex('#73563c');
  const BOUNCE_2 = hex('#4d403c');

  const IRON_DRK = hex('#242836');
  const IRON_HI  = hex('#8590ad');
  const FLAG_DRK = hex('#5e1922');
  const FLAG_MID = hex('#9e2b34');
  const FLAG_HI  = hex('#d4504a');
  const FLAG_GLD = hex('#ebC571');

  // 1) Tall Needle-Pointed Gothic Dark-Slate Spire Roof (y = 9..25, 17px tall slender spire!)
  for (let y = 9; y <= 25; y++) {
    const t = (y - 9) / 16; // 0..1
    // Slender concave Gothic needle spire flaring cleanly to 18px wide eaves at y=25
    const halfW = 0.6 + Math.pow(t, 1.38) * 8.4;
    const xL = Math.round(CX - halfW);
    const xR = Math.round(CX + halfW);
    for (let x = xL; x <= xR; x++) {
      if (x === xL || x === xR || (y === 25 && (x <= xL + 1 || x >= xR - 1))) {
        setPx(cell, x, y, OUT);
        continue;
      }
      const nx = (x - CX) / Math.max(1, halfW);
      const shingle = ((y % 3 === 0) && ((x + y) % 2 === 0)) ? -0.14 : 0;
      const light = 0.64 - nx * 0.44 + shingle;
      setPx(cell, x, y, pickShade(ROOF, light));
    }
  }

  // Flanking slender Gothic corner pinnacle spirelets at the eaves (x = 34 & x = 53, y = 21..26)
  for (const [px, side] of [[34, -1], [53, 1]]) {
    setPx(cell, px, 21, OUT);
    setPx(cell, px, 22, side < 0 ? STONE[5] : STONE[3]);
    setPx(cell, px, 23, side < 0 ? STONE[4] : STONE[2]);
    setPx(cell, px, 24, side < 0 ? STONE[4] : STONE[1]);
    setPx(cell, px + side, 23, OUT);
    setPx(cell, px + side, 24, OUT);
  }

  // 2) Top Iron Spire Finial & Small Fluttering Swallowtail Flag (y = 4..9, flag x = 44..53)
  for (let y = 4; y <= 9; y++) {
    setPx(cell, 43, y, y === 4 ? FLAG_GLD : (y % 2 === 0 ? IRON_HI : IRON_DRK));
  }
  const flagRows = [
    'GHHMMM....',
    'GHMMMMDD..',
    '.GMMDDDDK.',
    '..GDD..DK.',
  ];
  const FL_MAP = { G: FLAG_GLD, H: FLAG_HI, M: FLAG_MID, D: FLAG_DRK, K: OUT };
  for (let dy = 0; dy < flagRows.length; dy++) {
    for (let dx = 0; dx < flagRows[dy].length; dx++) {
      const ch = flagRows[dy][dx];
      if (ch === '.') continue;
      setPx(cell, 44 + dx, 5 + dy, FL_MAP[ch]);
    }
  }

  // 3) Crenellated Battlement Gallery & Overhanging Corbels (y = 26..29, slender 20px width -> x = 34..53)
  for (let y = 26; y <= 29; y++) {
    const halfW = y <= 27 ? 9.5 : 8.5;
    const xL = Math.round(CX - halfW);
    const xR = Math.round(CX + halfW);
    for (let x = xL; x <= xR; x++) {
      const rel = x - xL;
      if (y === 26 && (rel === 4 || rel === 9 || rel === 10 || rel === 15)) {
        setPx(cell, x, y, OUT);
        continue;
      }
      if (x === xL || x === xR) {
        setPx(cell, x, y, OUT);
        continue;
      }
      const nx = (x - CX) / halfW;
      let light = 0.56 - nx * 0.36;
      if (y === 26) light += 0.13;
      if (y === 28) light -= 0.25;
      if (y === 29 && rel % 3 === 1) light += 0.10;
      setPx(cell, x, y, pickShade(STONE, light));
    }
  }

  // 4) Tall Slender Dark Stone Tower Shaft + Lower Gothic Buttress Spurs (y = 30..53)
  for (let y = 30; y <= 53; y++) {
    const t = (y - 30) / 23;
    // Soaring slender shaft: 16px wide at top (halfW 7.5) -> 20px wide at base (halfW 9.5)
    const halfW = 7.5 + t * 2.0;
    // Slender Gothic buttresses only flare out in the lower third (y >= 42 & y >= 48)
    const buttress1 = y >= 42 ? 2.0 : 0;
    const buttress2 = y >= 48 ? 2.5 : 0;
    const totalHalfW = halfW + buttress1 + buttress2;

    const xL = Math.round(CX - totalHalfW);
    const xR = Math.round(CX + totalHalfW);
    const mainXL = Math.round(CX - halfW);
    const mainXR = Math.round(CX + halfW);

    const course = Math.floor((y - 30) / 4);
    const isMortarH = ((y - 30) % 4 === 0);

    for (let x = xL; x <= xR; x++) {
      if (x === xL || x === xR) {
        setPx(cell, x, y, OUT);
        continue;
      }
      const inButtressL = x < mainXL;
      const inButtressR = x > mainXR;
      const nx = (x - CX) / totalHalfW;
      const h = hash2d(x, y, 808);

      let light = 0.55 - nx * 0.38 + ((h % 5 - 2) * 0.02);

      if ((y === 42 && (x < mainXL || x > mainXR)) || (y === 48 && (x <= xL + 3 || x >= xR - 3))) {
        light += 0.16;
      }
      if (x === mainXL || x === mainXR) {
        light -= 0.20;
      }
      if (inButtressR) light -= 0.08;
      if (inButtressL) light += 0.06;

      const stagger = (course % 2) * 3;
      const isMortarV = !inButtressL && !inButtressR && ((x + stagger) % 5 === 0);
      if (isMortarH || isMortarV) {
        light -= 0.18;
      }

      setPx(cell, x, y, pickShade(STONE, light));
    }
  }

  // 5) Dramatic Craggy Dark-Stone Cliff Foundation & Steps (y = 54..59, flares to exact 40px width: x = 24..63!)
  for (let y = 54; y <= 59; y++) {
    const halfW = y === 54 ? 15.0 : y === 55 ? 17.0 : y === 56 ? 18.5 : 19.5; // y=57..59 -> x = 24..63 (40px!)
    const xL = Math.max(24, Math.round(CX - halfW));
    const xR = Math.min(63, Math.round(CX + halfW));
    for (let x = xL; x <= xR; x++) {
      if (y === 59 || x === xL || x === xR) {
        setPx(cell, x, y, OUT);
        continue;
      }
      const nx = (x - CX) / 20;
      let light = 0.50 - nx * 0.36;
      if (y === 54 || y === 57) light += 0.12;
      if (Math.abs(x - CX) <= 3.0) {
        light = (y % 2 === 0) ? 0.58 : 0.28;
      }
      setPx(cell, x, y, pickShade(y >= 56 && Math.abs(x - CX) > 8 ? ROCK : STONE, light));
    }
  }

  // Dark recessed iron-bound entrance portal at tower base (x = 41..46, y = 48..54)
  for (let y = 48; y <= 54; y++) {
    for (let x = 41; x <= 46; x++) {
      const dx = Math.abs(x - 43.5);
      if (y === 48 && dx > 1.6) continue;
      if (x === 41 || x === 46 || y === 48) {
        setPx(cell, x, y, STONE[1]);
      } else {
        setPx(cell, x, y, y === 51 ? STONE[2] : OUT);
      }
    }
  }

  // 6) GLOWING CANDLE-GOLD GOTHIC ARCHED WINDOW (x = 41..46, y = 32..39) + warm stone bounce!
  for (let y = 31; y <= 41; y++) {
    for (let x = 39; x <= 48; x++) {
      const d = Math.hypot((x - 43.5) / 4.3, (y - 36.0) / 4.8);
      if (d >= 0.70 && d <= 1.15) {
        const [, , , a] = getPx(cell, x, y);
        if (a) setPx(cell, x, y, d < 0.92 ? BOUNCE_1 : BOUNCE_2);
      }
    }
  }
  for (let y = 32; y <= 39; y++) {
    for (let x = 41; x <= 46; x++) {
      const dx = Math.abs(x - 43.5);
      if (y === 32 && dx > 1.6) continue;
      if (y === 33 && dx > 2.6) continue;
      if (x === 41 || x === 46) {
        setPx(cell, x, y, WIN_DEEP);
        continue;
      }
      if (y === 39) {
        setPx(cell, x, y, WIN_GOLD);
      } else if (y >= 35 && y <= 37 && (x === 43 || x === 44)) {
        setPx(cell, x, y, WIN_CORE);
      } else if (y >= 34 && y <= 38) {
        setPx(cell, x, y, WIN_GOLD);
      } else {
        setPx(cell, x, y, WIN_AMB);
      }
    }
  }
  for (let x = 40; x <= 47; x++) {
    setPx(cell, x, 40, x <= 45 ? hex('#a68050') : BOUNCE_1);
  }

  // Secondary tiny spiral-staircase glowing slit window (x=39, y=43..45)
  setPx(cell, 39, 43, OUT);
  setPx(cell, 39, 44, WIN_GOLD);
  setPx(cell, 39, 45, OUT);

  // Weathered diagonal masonry cracks
  drawLine(cell, 47, 31, 49, 36, OUT);
  drawLine(cell, 36, 46, 34, 51, OUT);

  return cell;
}

// ============================================================================
// PACK 704x64 SHEET, EXPORT RUNTIME PNGs, AND AUDIT INVARIANTS
// ============================================================================
function blit(dst, src, ox, oy) {
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const si = (y * src.width + x) * 4;
      const di = ((oy + y) * dst.width + (ox + x)) * 4;
      dst.data[di]     = src.data[si];
      dst.data[di + 1] = src.data[si + 1];
      dst.data[di + 2] = src.data[si + 2];
      dst.data[di + 3] = src.data[si + 3];
    }
  }
}

function cropPng(src, x0, y0, w, h) {
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((y0 + y) * src.width + (x0 + x)) * 4;
      const di = (y * w + x) * 4;
      out.data[di]     = src.data[si];
      out.data[di + 1] = src.data[si + 1];
      out.data[di + 2] = src.data[si + 2];
      out.data[di + 3] = src.data[si + 3];
    }
  }
  return out;
}

function measureBounds(png) {
  let minX = png.width, minY = png.height, maxX = -1, maxY = -1, semi = 0;
  const colors = new Set();
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const i = (y * png.width + x) * 4;
      const a = png.data[i + 3];
      if (a !== 0 && a !== 255) semi++;
      if (a > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        colors.add((png.data[i] << 16) | (png.data[i + 1] << 8) | png.data[i + 2]);
      }
    }
  }
  return {
    bboxW: maxX >= minX ? maxX - minX + 1 : 0,
    bboxH: maxY >= minY ? maxY - minY + 1 : 0,
    minX, maxX, minY, maxY,
    colors: colors.size,
    semi,
  };
}

function main() {
  const cells = [
    { name: 'stone_border', png: buildCell1Border() },
    { name: 'stone_forest', png: buildCell2Forest() },
    { name: 'stone_water',  png: buildCell3Water()  },
    { name: 'stone_fire',   png: buildCell4Fire()   },
    { name: 'stone_light',  png: buildCell5Light()  },
    { name: 'stone_dark',   png: buildCell6Dark()   },
    { name: 'stone_star',   png: buildCell7Star()   },
    { name: 'tower',        png: buildCell8Tower()  },
  ];

  // 1) Assemble 704x64 master strip
  const master = new PNG({ width: SHEET_W, height: SHEET_H });
  cells.forEach((c, idx) => {
    blit(master, c.png, idx * CELL_W, 0);
    const b = measureBounds(c.png);
    console.log(
      `[Cell ${idx + 1}: ${c.name.padEnd(12)}] bbox=${b.bboxW}x${b.bboxH} (x:${b.minX}..${b.maxX}, y:${b.minY}..${b.maxY}), colors=${b.colors}, semiAlpha=${b.semi}`
    );
    if (b.semi !== 0) throw new Error(`Semi-transparent pixel detected in ${c.name}!`);
  });

  const masterBuf = PNG.sync.write(master);
  const artMapDir = path.join(ROOT_DIR, 'art', 'map');
  fs.mkdirSync(artMapDir, { recursive: true });
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const masterProjectPath = path.join(artMapDir, 'stage_pedestals_704x64.png');
  const masterArtifactPath = path.join(ARTIFACT_DIR, 'stage_pedestals_704x64.png');
  fs.writeFileSync(masterProjectPath, masterBuf);
  fs.writeFileSync(masterArtifactPath, masterBuf);

  // 2) Write Cells 1..7 directly to art_catalog/13_지도/지역_봉인석/ & public/assets/map/
  for (let i = 0; i < 7; i++) {
    const { name, png } = cells[i];
    const buf = PNG.sync.write(png);
    const catPath = path.join(ROOT_DIR, 'art_catalog', '13_지도', '지역_봉인석', `${name}.png`);
    const pubPath = path.join(ROOT_DIR, 'public', 'assets', 'map', `${name}.png`);
    fs.writeFileSync(catPath, buf);
    fs.writeFileSync(pubPath, buf);
  }

  // 3) Write Cell 8 (tight 40x56 crop of centered Tower of Trials icon) to art_catalog/13_지도/시련의탑/tower.png & public/assets/ui/tower.png
  const towerCell = cells[7].png;
  const tb = measureBounds(towerCell);
  const towerTight = cropPng(towerCell, tb.minX, tb.minY, tb.bboxW, tb.bboxH);
  const towerBuf = PNG.sync.write(towerTight);
  const catTower = path.join(ROOT_DIR, 'art_catalog', '13_지도', '시련의탑', 'tower.png');
  const pubTower = path.join(ROOT_DIR, 'public', 'assets', 'ui', 'tower.png');
  fs.writeFileSync(catTower, towerBuf);
  fs.writeFileSync(pubTower, towerBuf);
  console.log(`[Standalone tower.png] ${towerTight.width}x${towerTight.height}`);

  // 4) Render 3x zoomed contact sheet (with subtle cell grid lines on dark backdrop) for strict visual QA
  const scale = 3;
  const preview = new PNG({ width: SHEET_W * scale, height: SHEET_H * scale });
  for (let y = 0; y < SHEET_H; y++) {
    for (let x = 0; x < SHEET_W; x++) {
      const si = (y * SHEET_W + x) * 4;
      const a = master.data[si + 3];
      const isCellBorder = (x % CELL_W === 0 && x > 0);
      const bgR = isCellBorder ? 0x24 : 0x11;
      const bgG = isCellBorder ? 0x28 : 0x13;
      const bgB = isCellBorder ? 0x38 : 0x1c;
      const r = a ? master.data[si]     : bgR;
      const g = a ? master.data[si + 1] : bgG;
      const b = a ? master.data[si + 2] : bgB;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const di = (((y * scale + dy) * preview.width) + (x * scale + dx)) * 4;
          preview.data[di] = r;
          preview.data[di + 1] = g;
          preview.data[di + 2] = b;
          preview.data[di + 3] = 255;
        }
      }
    }
  }
  fs.writeFileSync(path.join(SCRATCH_DIR, 'pedestals_after_r2.png'), PNG.sync.write(preview));
  console.log(`[Master 704x64] Saved to ${masterProjectPath}`);
}

main();
