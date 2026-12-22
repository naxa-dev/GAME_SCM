#!/usr/bin/env node
/**
 * PART A — WORLD MAP FIX (384x367, Round 2 Masterpiece Polish):
 * Transforms 100% of the yellow desert sand & mountains around the top-right white cathedral
 * into an authentic HD-2D dark-fantasy Holy Highland:
 *   - Seamless organic border transition (zero leftover yellow/ochre sand patches, zero straight polygon cuts!)
 *   - Rich weathered pale white-grey rocky highlands with deep slate crags & snow-dusted peaks
 *   - Grounded dark-fantasy plateau values with soft cream holy light bathing the cathedral & shrines
 *   - 3/4 isometric small marble ruins, broken pillars & gold-roofed shrines matching the cathedral's self-colored pixel art style (never cartoonish black-outlined stickers!)
 *   - Delicate diagonal wispy pixel clouds drifting naturally between the peaks
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CATALOG_WORLD = path.join(ROOT_DIR, 'art_catalog', '13_지도', '세계지도_지역', 'world.png');
const PUBLIC_WORLD = path.join(ROOT_DIR, 'public', 'assets', 'map', 'world.png');
const BACKUP_WORLD = 'C:/Users/이승환/.gemini/antigravity/brain/015478b2-096c-4b49-9b3e-86c814e22cfd/scratch/world_original_backup.png';

const PAL = {
  // Deep fissures & weathered cliff shadows (grounded HD-2D dark fantasy)
  FISSURE:    [0x1c, 0x1e, 0x29],
  CLIFF_DEEP: [0x2b, 0x2e, 0x3d],
  CLIFF_DARK: [0x3d, 0x41, 0x54],
  CLIFF_SHD:  [0x53, 0x58, 0x6e],
  ROCK_SHD:   [0x6c, 0x71, 0x87],
  ROCK_MID:   [0x87, 0x8b, 0x9e],
  ROCK_LT:    [0xa4, 0xa7, 0xb6],
  ROCK_PALE:  [0xc0, 0xc1, 0xca],

  // Snow-dusted upper ridges & peaks (distinct warm-pale snow vs NW blue-ice region)
  SNOW_SHD:   [0xb8, 0xc2, 0xd4],
  SNOW_MID:   [0xd9, 0xde, 0xe8],
  SNOW_HI:    [0xf2, 0xf1, 0xec],

  // Weathered limestone highland plateau & soft cream holy light
  PLAT_DEEP:  [0x59, 0x59, 0x66],
  PLAT_SHD:   [0x72, 0x71, 0x7d],
  PLAT_MID:   [0x8d, 0x8b, 0x94],
  PLAT_LT:    [0xa8, 0xa5, 0xa8],
  PLAT_PALE:  [0xc2, 0xbd, 0xb8],
  CREAM_MID:  [0xd6, 0xcf, 0xc0],
  CREAM_HI:   [0xe8, 0xe0, 0xcc],

  // Highland alpine moss & scrub
  ALP_DARK:   [0x28, 0x33, 0x2f],
  ALP_MID:    [0x3f, 0x4f, 0x46],
  ALP_LT:     [0x5a, 0x6b, 0x5e],

  // 3/4 Isometric Marble Ruins & Gold-Roofed Shrines (matching White Cathedral's self-colored slate outlines!)
  CAT_LINE:   [0x3a, 0x41, 0x52], // Self-colored architectural dark slate line (matches cathedral!)
  MARB_DEEP:  [0x5c, 0x67, 0x7d],
  MARB_SHD:   [0x83, 0x92, 0xa8],
  MARB_MID:   [0xb4, 0xc0, 0xd1],
  MARB_HI:    [0xe4, 0xe8, 0xf0],
  PLINTH_SHD: [0x59, 0x52, 0x5c],
  PLINTH_MID: [0x78, 0x6f, 0x7a],

  GOLD_LINE:  [0x4f, 0x39, 0x16],
  GOLD_SHD:   [0x8c, 0x66, 0x22],
  GOLD_MID:   [0xc4, 0x96, 0x3a],
  GOLD_HI:    [0xe8, 0xc2, 0x66],
  GOLD_SPEC:  [0xf7, 0xe6, 0xad],

  // Wispy drifting mountain clouds
  CLD_EDGE:   [0x9c, 0xa0, 0xb2],
  CLD_SHD:    [0xbc, 0xbe, 0xca],
  CLD_MID:    [0xd9, 0xd8, 0xd6],
  CLD_HI:     [0xef, 0xec, 0xe1],
};

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function hash2d(x, y) {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) % 1000;
}

function setRgb(png, x, y, rgb) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const i = (y * png.width + x) * 4;
  if (png.data[i + 3] === 0) return;
  png.data[i] = rgb[0];
  png.data[i + 1] = rgb[1];
  png.data[i + 2] = rgb[2];
}

function getRgba(png, x, y) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return [0, 0, 0, 0];
  const i = (y * png.width + x) * 4;
  return [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]];
}

function main() {
  const src = PNG.sync.read(fs.readFileSync(BACKUP_WORLD));
  const out = PNG.sync.read(fs.readFileSync(BACKUP_WORLD));
  const W = src.width, H = src.height;

  // 1) Broad Top-Right Quadrant Envelope that covers 100% of the yellow desert sand & brown sand mountains
  //    (including the NW foothill at x=176..204, y=14..48; neighboring green grass inside is preserved by isGreen!)
  const REGION_ENVELOPE = [
    [174, 2],
    [368, 2],
    [368, 148],
    [315, 152],
    [275, 168],
    [244, 169],
    [232, 154],
    [242, 141],
    [224, 127],
    [196, 125],
    [195, 48],
    [174, 48],
  ];

  const protectMask = new Uint8Array(W * H);

  // 2) Exact White Cathedral & Plinth Protection Mask!
  //    Only cool blue-white/slate cathedral stone and cool lavender-grey plinth tiles (b >= g - 2) are protected.
  const CATH_SPIRE_POLY = [
    [276, 51], [283, 66], [297, 67], [301, 59], [305, 76], [305, 95],
    [277, 109], [251, 93], [252, 71], [256, 61], [264, 70], [272, 56],
  ];
  const CATH_PLINTH_POLY = [
    [276, 79], [306, 95], [276, 113], [244, 93],
  ];

  for (let y = 50; y <= 114; y++) {
    for (let x = 243; x <= 307; x++) {
      const [r, g, b, a] = getRgba(src, x, y);
      if (!a) continue;
      if (pointInPoly(x, y, CATH_SPIRE_POLY) && b >= r - 5) {
        protectMask[y * W + x] = 1;
      }
      if (pointInPoly(x, y, CATH_PLINTH_POLY) && b >= g - 2 && b >= r - 15) {
        protectMask[y * W + x] = 1;
      }
    }
  }
  const catSeed = Uint8Array.from(protectMask);
  for (let y = 51; y <= 113; y++) {
    for (let x = 244; x <= 306; x++) {
      if (catSeed[y * W + x]) continue;
      const [r, g, b, a] = getRgba(src, x, y);
      if (!a) continue;
      const lum = 0.3 * r + 0.59 * g + 0.11 * b;
      const adj = catSeed[(y - 1) * W + x] + catSeed[(y + 1) * W + x] + catSeed[y * W + (x - 1)] + catSeed[y * W + (x + 1)];
      if (adj >= 2 && lum < 72 && b >= g - 6 && pointInPoly(x, y, CATH_PLINTH_POLY)) {
        protectMask[y * W + x] = 1;
      } else if (adj >= 3) {
        protectMask[y * W + x] = 1;
      }
    }
  }

  // 3) Exact Road Protection Mask (preserves road cobbles & dark curb, while stripping yellow desert sand halo!)
  const NORTH_ROAD_SEGS = [
    [197, 134, 196, 95],
    [196, 95,  196, 56],
    [196, 56,  192, 41],
  ];
  const CATH_ROAD_SEGS = [
    [234, 153, 253, 141],
    [253, 141, 270, 129],
    [270, 129, 275, 122],
    [275, 122, 270, 114],
    [270, 114, 274, 109],
  ];

  for (let y = 36; y <= 164; y++) {
    for (let x = 184; x <= 286; x++) {
      let dNorth = 999, dCath = 999;
      for (const [x1, y1, x2, y2] of NORTH_ROAD_SEGS) dNorth = Math.min(dNorth, distToSegment(x, y, x1, y1, x2, y2));
      for (const [x1, y1, x2, y2] of CATH_ROAD_SEGS)  dCath  = Math.min(dCath,  distToSegment(x, y, x1, y1, x2, y2));
      // Everything on or left of North Road centerline (for y >= 42) is outside the top-right highland
      if (y >= 42 && x <= 195) {
        protectMask[y * W + x] = 1;
        continue;
      }
      const dRoad = Math.min(dNorth, dCath);
      if (dRoad <= 3.6) {
        protectMask[y * W + x] = 1;
      } else if (dRoad <= 5.3) {
        // Only protect actual neutral-tan road cobble or dark road curb, NOT high-saturation yellow desert sand!
        const [r, g, b] = getRgba(src, x, y);
        const isYellowDesertSand = (r - b >= 40 && g - b >= 20);
        if (!isYellowDesertSand) {
          protectMask[y * W + x] = 1;
        }
      }
    }
  }

  // 4) Protect Central Fortress Town (roofs, walls, towers), Ocean Water, and Volcano Black Basalt
  const TOWN_ROOF_POLY = [
    [170, 124], [220, 124], [228, 130], [243, 141], [234, 155], [230, 175], [170, 175],
  ];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const [r, g, b, a] = getRgba(src, x, y);
      if (!a) { protectMask[y * W + x] = 1; continue; }
      if (b > r + 10 && b >= g) { protectMask[y * W + x] = 1; continue; } // Ocean water
      if (pointInPoly(x, y, TOWN_ROOF_POLY)) { protectMask[y * W + x] = 1; continue; }
      // Volcano basalt & lava (y >= 150)
      if (y >= 150 && (r < 58 && g < 52 && b < 58 || (r > 130 && g < 75 && b < 45))) {
        protectMask[y * W + x] = 1;
      }
    }
  }

  // Mountain Peak definitions (covering NW shoulder, North Summit, Central Ridge behind Cathedral, East Crag)
  const PEAKS = [
    { x: 222, y: 20, rx: 46, ry: 36, snowY: 36 },
    { x: 256, y: 44, rx: 40, ry: 34, snowY: 57 },
    { x: 286, y: 58, rx: 40, ry: 36, snowY: 70 },
    { x: 317, y: 98, rx: 30, ry: 30, snowY: 106 },
  ];

  function getMountainElevation(x, y) {
    let best = 0;
    for (const p of PEAKS) {
      const d = Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry);
      const w = Math.max(0, 1 - d * 0.84);
      if (w > best) best = w;
    }
    // Flatten plateau basin in front/west/south of cathedral
    const basin = Math.hypot((x - 246) / 40, (y - 114) / 30);
    if (basin < 0.92 && y > 82 && x < 292) {
      best *= 0.22;
    }
    return best;
  }

  function getSnowLevel(x, y, lum) {
    for (const p of PEAKS) {
      const d = Math.hypot((x - p.x) / (p.rx * 0.74), (y - p.y) / (p.ry * 0.70));
      if (d < 0.58 && y <= p.snowY + 5 && lum >= 96) return 2;
      if (d < 0.88 && y <= p.snowY + 12 && lum >= 112) return 1;
    }
    return 0;
  }

  // 5) Convert ALL desert sand & brown desert mountain pixels inside REGION_ENVELOPE
  const editedMask = new Uint8Array(W * H);

  for (let y = 2; y <= 170; y++) {
    for (let x = 174; x <= 366; x++) {
      const idx = y * W + x;
      if (protectMask[idx]) continue;
      if (!pointInPoly(x, y, REGION_ENVELOPE)) continue;

      const [r, g, b, a] = getRgba(src, x, y);
      if (!a) continue;

      // Neighboring green grass & trees: preserve outer green borders exactly!
      const isGreen = g >= r - 2 && g > b + 6;
      if (isGreen) {
        // Cool-harmonize only small isolated bushes deep inside the rocky highland plateau
        const deepInside = x >= 206 && x <= 306 && y >= 42 && y <= 144 && !(x >= 288 && y >= 132);
        if (deepInside) {
          const lumG = 0.3 * r + 0.59 * g + 0.11 * b;
          setRgb(out, x, y, lumG > 78 ? PAL.ALP_LT : lumG > 54 ? PAL.ALP_MID : PAL.ALP_DARK);
          editedMask[idx] = 1;
        }
        continue;
      }

      // Any warm sand, ochre cliff, or dark brown mountain shadow (`r >= g && r > b + 6` or dark crag outline)
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const isWarmOrShadow = (r > b + 6 && r >= g - 2) || lum < 64;
      if (!isWarmOrShadow) continue;

      editedMask[idx] = 1;
      const elev = getMountainElevation(x, y);
      const h = hash2d(x, y);
      // Crisp stepped rock stratification (diagonal/horizontal crag shelves, zero blur!)
      const strata = ((x + y * 2) % 6 === 0) ? -9 : ((x * 2 - y * 3) % 11 === 0) ? 8 : (h % 7 === 0 ? -5 : 0);
      const adjLum = lum + strata;

      if (lum < 34) {
        setRgb(out, x, y, PAL.FISSURE);
        continue;
      }
      if (lum < 54) {
        setRgb(out, x, y, elev > 0.18 ? PAL.CLIFF_DEEP : PAL.CLIFF_DARK);
        continue;
      }

      const snow = getSnowLevel(x, y, adjLum);
      if (snow === 2) {
        setRgb(out, x, y, adjLum > 136 ? PAL.SNOW_HI : adjLum > 112 ? PAL.SNOW_MID : PAL.SNOW_SHD);
      } else if (snow === 1 && (h % 3 !== 0 || adjLum > 128)) {
        setRgb(out, x, y, adjLum > 130 ? PAL.SNOW_HI : PAL.SNOW_MID);
      } else if (elev >= 0.22) {
        // Pale white-grey rocky mountain highlands & deep slate shadow faces!
        if (adjLum > 140) setRgb(out, x, y, PAL.SNOW_MID);
        else if (adjLum > 122) setRgb(out, x, y, PAL.ROCK_PALE);
        else if (adjLum > 105) setRgb(out, x, y, PAL.ROCK_LT);
        else if (adjLum > 88)  setRgb(out, x, y, PAL.ROCK_MID);
        else if (adjLum > 72)  setRgb(out, x, y, PAL.ROCK_SHD);
        else if (adjLum > 58)  setRgb(out, x, y, PAL.CLIFF_SHD);
        else setRgb(out, x, y, PAL.CLIFF_DARK);
      } else {
        // Grounded weathered pale-grey limestone plateau + soft cream holy light near the Cathedral!
        const distCat = Math.hypot((x - 274) / 1.15, y - 92);
        const holyBeam = distCat < 34 ? 14 : distCat < 52 ? 7 : 0;
        // Stepped plateau terrace ledges every ~14px so ground has rich 3D highland relief (not a flat bright sheet!)
        const terraceStep = ((x + y * 2) % 17 < 2) ? -12 : 0;
        const pLum = adjLum + holyBeam + terraceStep;

        if (h % 39 === 0 && distCat > 32) {
          setRgb(out, x, y, h % 2 === 0 ? PAL.ALP_MID : PAL.PLAT_DEEP); // Weathered moss/crack speck
        } else if (pLum > 146) {
          setRgb(out, x, y, PAL.CREAM_HI);
        } else if (pLum > 130) {
          setRgb(out, x, y, PAL.CREAM_MID);
        } else if (pLum > 115) {
          setRgb(out, x, y, PAL.PLAT_PALE);
        } else if (pLum > 98) {
          setRgb(out, x, y, PAL.PLAT_LT);
        } else if (pLum > 82) {
          setRgb(out, x, y, PAL.PLAT_MID);
        } else if (pLum > 66) {
          setRgb(out, x, y, PAL.PLAT_SHD);
        } else {
          setRgb(out, x, y, PAL.PLAT_DEEP);
        }
      }
    }
  }

  // Enhance organic crag ledges using underlying slope transitions (zero artificial ruler-straight lines!)
  for (let y = 14; y <= 126; y++) {
    for (let x = 184; x <= 346; x++) {
      const idx = y * W + x;
      if (protectMask[idx] || !editedMask[idx]) continue;
      if (getMountainElevation(x, y) < 0.30) continue;
      const [rL, gL, bL] = getRgba(src, x - 1, y);
      const [rR, gR, bR] = getRgba(src, x + 1, y);
      const lumL = 0.3 * rL + 0.59 * gL + 0.11 * bL;
      const lumR = 0.3 * rR + 0.59 * gR + 0.11 * bR;
      if (lumL - lumR > 26 && hash2d(x, y) % 3 === 0) {
        setRgb(out, x, y, y < 66 ? PAL.SNOW_HI : PAL.ROCK_PALE);
        if (!protectMask[idx + 1] && editedMask[idx + 1]) {
          setRgb(out, x + 1, y, PAL.CLIFF_SHD);
        }
      }
    }
  }

  // Helper to stamp architectural mini-sprites seamlessly (self-colored dark slate lines matching the White Cathedral!)
  function stampIso(ox, oy, palMap, rows) {
    for (let dy = 0; dy < rows.length; dy++) {
      const r = rows[dy];
      for (let dx = 0; dx < r.length; dx++) {
        const ch = r[dx];
        if (ch === '.') continue;
        const px = ox + dx, py = oy + dy;
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        if (protectMask[py * W + px]) continue;
        setRgb(out, px, py, palMap[ch]);
      }
    }
  }

  function paintSoftCreamPatch(cx, cy, rx, ry) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1) continue;
        const px = cx + dx, py = cy + dy;
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        if (protectMask[py * W + px] || !editedMask[py * W + px]) continue;
        setRgb(out, px, py, d < 0.55 ? PAL.CREAM_HI : PAL.CREAM_MID);
      }
    }
  }

  // 6) Small 3/4 Isometric Marble Ruins & Broken Pillars (self-colored slate & plinth tones matching the Cathedral!)
  const ISO_RUIN = {
    L: PAL.CAT_LINE,   // Soft architectural slate dark
    W: PAL.MARB_HI,    // Sunlit left marble face
    M: PAL.MARB_MID,   // Mid marble face
    D: PAL.MARB_SHD,   // Shaded right marble face
    E: PAL.MARB_DEEP,  // Deep marble shadow
    P: PAL.PLINTH_MID, // Lavender-grey terrace stone (matches cathedral base!)
    S: PAL.PLINTH_SHD, // Cast ground shadow
    G: PAL.ALP_MID,    // Tiny moss accent
  };

  // Ruin 1 (x=216, y=94): Isometric diamond marble plinth with two broken pillars & fallen column drum
  stampIso(216, 94, ISO_RUIN, [
    '...LL.......',
    '..LWML......',
    '..LWDL..LL..',
    '..LWML.LWML.',
    '..LWDL.LWDL.',
    '.PLWDLPLWDLP',
    'PWWWWMMMDDPS',
    '.SPPPPPPSSS.',
    '....LWWMDL..',
    '.....SSSS...',
  ]);

  // Ruin 2 (x=223, y=113): Weathered isometric broken marble arch & paving slabs
  stampIso(223, 113, ISO_RUIN, [
    '..LLLLLL...',
    '.LWWWMMDL..',
    '.LWLLLEMDL.',
    '.LWL...LWDL',
    '.LWL...LWDL',
    'PLWDL..LWDL',
    '.SSSL..LSSS',
  ]);

  // Ruin 3 (x=281, y=126): Broken colonnade steps & tumbled pillar east of cathedral road
  stampIso(281, 126, ISO_RUIN, [
    '....LL.....',
    '...LWML....',
    '.LL.WDL....',
    'LWMLWDL....',
    'PWWMMMDDP..',
    '.SPPPPSSSS.',
  ]);

  // Ruin 4 (x=209, y=73): Lonely broken marble milestone pillar along upper highland trail
  stampIso(209, 73, ISO_RUIN, [
    '..LL...',
    '.LWML..',
    '.LWDL..',
    '.LWDL..',
    'PWMMDP.',
    '.SSSS..',
  ]);

  // 7) 3 Isometric Gold-Roofed Pilgrimage Shrines (matching the Cathedral's delicate spire & stonework scale!)
  const ISO_SHRINE = {
    K: PAL.GOLD_LINE,
    V: PAL.GOLD_SPEC,
    Y: PAL.GOLD_HI,
    G: PAL.GOLD_MID,
    A: PAL.GOLD_SHD,
    L: PAL.CAT_LINE,
    W: PAL.MARB_HI,
    M: PAL.MARB_MID,
    D: PAL.MARB_SHD,
    E: PAL.MARB_DEEP,
    P: PAL.PLINTH_MID,
    S: PAL.PLINTH_SHD,
  };

  const SHRINE_ISO_MAIN = [
    '.....V.....',
    '....KYK....',
    '....VYG....',
    '...KVYGK...',
    '..KVYYGAK..',
    '.KVYYGGGAK.',
    '..KLLLLLK..',
    '..LWWMDDL..',
    '..LWELDDL..',
    '.PLWWMDDLP.',
    '..SPPPPSS..',
  ];

  const SHRINE_ISO_CHAPEL = [
    '....V.....',
    '...KYK....',
    '..KVYGK...',
    '.KVYYGAK..',
    '..KLLLLK..',
    '..LWMDDL..',
    '..LWEDDL..',
    '.PLWMDDLP.',
    '..SPPPSS..',
  ];

  // Shrine A: Pilgrimage Gold Wayshrine overlooking the road turn (x=242, y=108)
  paintSoftCreamPatch(247, 117, 7, 4);
  stampIso(242, 108, ISO_SHRINE, SHRINE_ISO_MAIN);

  // Shrine B: Upper Cliff Gold-Roofed Shrine NW of the Cathedral (x=232, y=65)
  paintSoftCreamPatch(236, 73, 6, 3);
  stampIso(232, 65, ISO_SHRINE, SHRINE_ISO_CHAPEL);

  // Shrine C: SE Cliff Overlook Gold-Roofed Shrine (x=294, y=110)
  paintSoftCreamPatch(298, 118, 6, 3);
  stampIso(294, 110, ISO_SHRINE, SHRINE_ISO_CHAPEL);

  // 8) Delicate Organic Wispy Clouds Drifting Naturally Between the Mountain Peaks
  const CLD = {
    H: PAL.CLD_HI,
    M: PAL.CLD_MID,
    S: PAL.CLD_SHD,
    E: PAL.CLD_EDGE,
  };

  // Cloud 1: Thin mountain mist drifting gently across the high pass between Peak 1 & Peak 2 (x=207, y=30)
  stampIso(207, 30, CLD, [
    '..............HHH.................',
    '..........HHHHMMMHHH..............',
    '.....HHHHMMMMMMSSMMMHHHH.HHH......',
    '..HHHMMMMSSSSSE..ESSMMMMHMMMH.....',
    '...ESSSSE...........ESSSSSSSE.....',
  ]);

  // Cloud 2: Wispy cloud veil curling behind the Cathedral's eastern ridge (x=287, y=52)
  stampIso(287, 52, CLD, [
    '...........HHHH...................',
    '.......HHHHMMMMHHH................',
    '...HHHHMMMMSSSSMMMHHHH............',
    '..HMMSSSSSE....ESSSMMMHHH.........',
    '...ESSE............ESSSSE.........',
  ]);

  // Cloud 3: Light valley mist drifting past the East Peak saddle (x=300, y=83)
  stampIso(300, 83, CLD, [
    '.........HHH......................',
    '.....HHHHMMMHHHH..................',
    '..HHHMMMMSSSSMMMHHHH..............',
    '..ESSSSSE....ESSSMMMH.............',
    '.................ESSE.............',
  ]);

  // 9) Strict Invariant Audit
  let changedPixels = 0;
  let illegalChanges = 0;
  let semiAlpha = 0;
  let remainingYellowSand = 0;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const a = out.data[i + 3];
      if (a !== 0 && a !== 255) semiAlpha++;
      const same =
        out.data[i] === src.data[i] &&
        out.data[i + 1] === src.data[i + 1] &&
        out.data[i + 2] === src.data[i + 2] &&
        a === src.data[i + 3];
      if (!same) {
        changedPixels++;
        if (x < 174 || y > 170 || protectMask[y * W + x]) {
          illegalChanges++;
        }
      } else if (a > 0 && !protectMask[y * W + x] && pointInPoly(x, y, REGION_ENVELOPE)) {
        const r = out.data[i], g = out.data[i + 1], b = out.data[i + 2];
        if (r > 130 && r > b + 35 && g > b + 15) remainingYellowSand++;
      }
    }
  }

  const buf = PNG.sync.write(out);
  fs.writeFileSync(CATALOG_WORLD, buf);
  fs.writeFileSync(PUBLIC_WORLD, buf);
  console.log(`[remasterWorldMap R2] ${W}x${H}, changed=${changedPixels}, illegal=${illegalChanges}, remainingSand=${remainingYellowSand}, semiAlpha=${semiAlpha}`);
  if (illegalChanges !== 0 || semiAlpha !== 0) throw new Error('Invariant check failed!');
}

main();
