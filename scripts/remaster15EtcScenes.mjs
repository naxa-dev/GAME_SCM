import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const SCRATCH = 'C:/Users/이승환/.gemini/antigravity/brain/f845f688-197a-4534-8f39-0dbca4f03f77/scratch';
const SCENE_DIR = path.resolve('art_catalog/15_etc/전장_및_로비시설_배경');
const ORIG_BACKUP_DIR = path.join(SCRATCH, 'orig_scenes');

const clamp = (v, lo = 0, hi = 255) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function seededRand(seedStr) {
  let s = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    s ^= seedStr.charCodeAt(i);
    s = Math.imul(s, 16777619);
  }
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Authentic 4x4 Bayer matrix for seamless pixel-art lighting transitions (zero hard banding rings!)
const BAYER4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

function quantizeBayer4(r, g, b, x, y, step = 5, ditherAmp = 2.4) {
  const bVal = (BAYER4[y & 3][x & 3] / 15 - 0.5) * ditherAmp;
  return [
    clamp(Math.round((r + bVal) / step) * step),
    clamp(Math.round((g + bVal) / step) * step),
    clamp(Math.round((b + bVal) / step) * step),
  ];
}

function computeLocalLuma(png) {
  const { width: W, height: H, data } = png;
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    lum[i] = data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
  }
  const blur = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0, cnt = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= H) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= W) continue;
          sum += lum[ny * W + nx];
          cnt++;
        }
      }
      blur[y * W + x] = sum / cnt;
    }
  }
  return { lum, blur };
}

/** Float RGB buffer for artifact-free additive lighting before final pixel-art Bayer quantization */
function createFloatBuf(W, H) {
  return new Float32Array(W * H * 3);
}

function addSoftLightPool(fbuf, W, H, cx, cy, rx, ry, rgb, strength = 1.0) {
  const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(W - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(H - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d2 = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d2 >= 1) continue;
      const fall = (1 - d2) ** 2.2 * strength;
      const i = (y * W + x) * 3;
      fbuf[i] += rgb[0] * fall;
      fbuf[i + 1] += rgb[1] * fall;
      fbuf[i + 2] += rgb[2] * fall;
    }
  }
}

function addSoftGodRays(fbuf, W, H, beams, rgb, slope = 0.56) {
  for (let y = 0; y < H; y++) {
    const vFade = (1 - (y / H) * 0.78) ** 1.25;
    for (let x = 0; x < W; x++) {
      const proj = x - y * slope;
      let acc = 0;
      for (const [center, halfW, str] of beams) {
        const d = Math.abs(proj - center) / halfW;
        if (d < 1) {
          const w = (0.5 + 0.5 * Math.cos(d * Math.PI)) ** 1.6;
          acc = Math.max(acc, w * str);
        }
      }
      if (acc > 0.002) {
        const i = (y * W + x) * 3;
        const f = acc * vFade;
        fbuf[i] += rgb[0] * f;
        fbuf[i + 1] += rgb[1] * f;
        fbuf[i + 2] += rgb[2] * f;
      }
    }
  }
}

function setRgb(png, x, y, r, g, b) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const k = (y * png.width + x) * 4;
  png.data[k] = clamp(Math.round(r));
  png.data[k + 1] = clamp(Math.round(g));
  png.data[k + 2] = clamp(Math.round(b));
  png.data[k + 3] = 255;
}

function stampTinySoulCandle(png, fbuf, W, H, x, y) {
  // Subtle natural ambient glow around the candle (no target rings!)
  addSoftLightPool(fbuf, W, H, x, y, 16, 12, [28, 108, 102], 0.55);
  // 4px pixel-art candle & cyan soul-flame stamped AFTER quantization
  return (outPng) => {
    setRgb(outPng, x, y + 3, 18, 20, 34);
    setRgb(outPng, x, y + 2, 118, 134, 148);
    setRgb(outPng, x, y + 1, 162, 182, 192);
    setRgb(outPng, x, y, 224, 255, 248);
    setRgb(outPng, x, y - 1, 92, 238, 218);
  };
}

function stampMotes(png, count, rand, regionFn, palette) {
  let placed = 0, tries = 0;
  while (placed < count && tries < count * 14) {
    tries++;
    const x = 5 + Math.floor(rand() * (png.width - 10));
    const y = 5 + Math.floor(rand() * (png.height - 10));
    if (!regionFn(x, y)) continue;
    const c = palette[placed % palette.length];
    const isCross = (placed % 6 === 0);
    setRgb(png, x, y, c.core[0], c.core[1], c.core[2]);
    if (isCross) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const k = ((y + dy) * png.width + (x + dx)) * 4;
        png.data[k] = clamp(Math.round(png.data[k] * 0.55 + c.arm[0] * 0.45));
        png.data[k + 1] = clamp(Math.round(png.data[k + 1] * 0.55 + c.arm[1] * 0.45));
        png.data[k + 2] = clamp(Math.round(png.data[k + 2] * 0.55 + c.arm[2] * 0.45));
      }
    }
    placed++;
  }
}

function remasterSceneV2(fileName) {
  const src = PNG.sync.read(fs.readFileSync(path.join(ORIG_BACKUP_DIR, fileName)));
  const W = src.width, H = src.height;
  const fbuf = createFloatBuf(W, H);
  const isTall = fileName.endsWith('_tall.png');
  const key = fileName.replace(/_(tall|wide)\.png$/, '');
  const rand = seededRand(fileName);
  const { lum, blur } = computeLocalLuma(src);
  const postStamps = [];

  // 1. CONTINUOUS ARTIFACT-FREE HD-2D COLOR GRADING (ZERO hard per-pixel branches!)
  for (let y = 0; y < H; y++) {
    const ny = y / (H - 1);
    for (let x = 0; x < W; x++) {
      const nx = x / (W - 1);
      const idx = y * W + x;
      const k = idx * 4;
      const sr = src.data[k], sg = src.data[k + 1], sb = src.data[k + 2];
      const L = lum[idx];
      // Preserve crisp pixel-art micro-contrast (mortar lines, stone cracks, wood grain)
      const detail = clamp((L - blur[idx]) * 0.45, -14, 14);

      const ex = (nx - 0.5) * 2, ey = (ny - 0.5) * 2;
      const rDist = Math.sqrt(ex * ex + ey * ey);
      const vig = clamp(1 - Math.max(0, rDist - 0.76) * 0.28, 0.74, 1.0);

      let r = sr, g = sg, b = sb;

      if (key === 'light') {
        // Continuous twilight cathedral transformation:
        // Low-saturation bright marble smoothly shifts into dignified twilight slate-indigo (#262b46 ~ #687096),
        // while saturated golden trim & warm sunbeams smoothly retain rich champagne-gold warmth!
        const goldWeight = smoothstep(32, 66, (sr - sb)) * smoothstep(85, 160, sg);
        const sunWeight = smoothstep(182, 240, L) * smoothstep(10, 34, sr - sb);

        const t = clamp(L / 255, 0, 1) ** 1.16;
        // Cool twilight cathedral marble base (grounded mid-darks L~42..98, zero noisy speckles!)
        const slateR = lerp(20, 96, t) + sunWeight * 58;
        const slateG = lerp(23, 100, t) + sunWeight * 48;
        const slateB = lerp(40, 130, t) + sunWeight * 20;

        // Warm antique champagne gold target
        const goldR = lerp(46, 244, t);
        const goldG = lerp(35, 206, t);
        const goldB = lerp(22, 118, t);

        r = lerp(slateR, goldR, goldWeight * 0.78) + detail;
        g = lerp(slateG, goldG, goldWeight * 0.78) + detail;
        b = lerp(slateB, goldB, goldWeight * 0.78) + detail;
      } else if (key === 'water') {
        // Smooth Abyssal Frost transformation: pulls pale bright ice floor (L~190) down into rich deep ocean-glacial blue
        // (#12253e -> #4686b8), smoothly brightening only the brightest crystal crests & fountain spray!
        const t = clamp(L / 255, 0, 1);
        const curve = t ** 1.48; // Smoothly compresses bright midtones into rich dark-fantasy blues!
        const spec = smoothstep(0.82, 0.98, t); // Smooth highlight lift on fountain water & ice tips

        // Preserve original hue variation subtly blended with rich abyssal sapphire-cyan curve
        r = lerp(10, 82, curve) + spec * 115 + (sr - L) * 0.35 + detail;
        g = lerp(24, 152, curve) + spec * 88 + (sg - L) * 0.45 + detail;
        b = lerp(44, 206, curve) + spec * 48 + (sb - L) * 0.45 + detail;
      } else if (key === 'dark') {
        // Dehaze muddy grey fog while keeping graveyard stone/path details clearly legible (like b_stag L~38..92)!
        const t = clamp((L - 40) / 160, 0, 1) ** 0.96;
        const candleWarmth = smoothstep(16, 42, sr - sb) * smoothstep(95, 160, L);
        const horizonMist = smoothstep(0.38, 0.0, ny) * 0.26;

        const baseR = lerp(17, 102, t) + horizonMist * 32 + (sr - L) * 0.42;
        const baseG = lerp(18, 100, t) + horizonMist * 24 + (sg - L) * 0.42;
        const baseB = lerp(31, 134, t) + horizonMist * 54 + (sb - L) * 0.42;

        // Smoothly shift any warm graveyard candle spots toward Soul-Cyan (#6ce8d6)
        r = lerp(baseR, 148, candleWarmth) + detail * 1.45;
        g = lerp(baseG, 244, candleWarmth) + detail * 1.45;
        b = lerp(baseB, 232, candleWarmth) + detail * 1.45;
      } else if (key === 'fire') {
        // Clean, readable obsidian-basalt courtyard (L~26..86, zero random red noise dots!)
        // while smoothly amplifying real magma glow in the outer lava channels!
        const lavaWeight = smoothstep(18, 58, sr - sg) * smoothstep(35, 90, sr - sb);
        const t = clamp((L - 18) / 195, 0, 1) ** 1.14;

        const basaltR = lerp(20, 96, t) + (sr - L) * 0.45;
        const basaltG = lerp(18, 82, t) + (sg - L) * 0.45;
        const basaltB = lerp(26, 92, t) + (sb - L) * 0.45;

        const magmaR = clamp(sr * 1.24 + 22);
        const magmaG = clamp(sg * 1.12 + 6);
        const magmaB = clamp(sb * 0.85);

        r = lerp(basaltR, magmaR, lavaWeight) + detail;
        g = lerp(basaltG, magmaG, lavaWeight) + detail;
        b = lerp(basaltB, magmaB, lavaWeight) + detail;
      } else if (key === 'forest') {
        // Continuous lush dark-grove grading: enriches foliage moss greens and grounds dry dirt without harsh splits
        const greenBias = clamp((sg - (sr * 0.52 + sb * 0.48)) / 36, 0, 1);
        const t = clamp((L - 20) / 195, 0, 1) ** 1.16;

        const earthR = lerp(18, 92, t) + (sr - L) * 0.45;
        const earthG = lerp(22, 98, t) + (sg - L) * 0.5;
        const earthB = lerp(20, 82, t) + (sb - L) * 0.4;

        r = earthR * (1 - greenBias * 0.16) + detail;
        g = earthG * (1 + greenBias * 0.22) + detail;
        b = earthB * (1 - greenBias * 0.10) + detail;
      } else if (key === 'neutral') {
        // Zero hard thresholds! Smoothly compresses bright white outer arches (L~210 -> ~135) with cool twilight slate,
        // while naturally preserving both the royal purple carpet hue and warm candle-lit stone!
        const t = clamp(L / 255, 0, 1) ** 1.28;
        const scaledL = lerp(14, 158, t);
        const ratio = L > 3 ? scaledL / L : 1;

        // Preserve original chroma cleanly! Boost warm gold/candle chroma slightly without sharp cutoffs
        const warmGlow = smoothstep(14, 45, sr - sb) * smoothstep(80, 170, L);
        r = sr * ratio * (1 + warmGlow * 0.24) + detail * 0.8;
        g = sg * ratio * (1 + warmGlow * 0.14) + detail * 0.8;
        b = sb * ratio * (1 + (1 - warmGlow) * 0.08) + detail * 0.8;
      } else if (key === 'summon') {
        const starWeight = smoothstep(35, 80, sr - sb) * smoothstep(145, 210, sg);
        const skyWeight = smoothstep(0.48, 0.36, ny) * smoothstep(12, 35, sb - sr) * smoothstep(110, 55, L);

        const scx = W * 0.5, scy = isTall ? H * 0.732 : H * 0.772;
        const sd = Math.sqrt(((x - scx) / (W * 0.22)) ** 2 + ((y - scy) / (H * 0.14)) ** 2);
        const coreMix = smoothstep(0.42, 0.06, sd);

        // Cosmic nebula modulation
        const neb = Math.sin(nx * 5.0 + ny * 3.2) * Math.cos(nx * 2.8 - ny * 5.6);
        let baseR = sr * 1.03 + skyWeight * (Math.max(0, neb) * 24 + 4);
        let baseG = sg * 1.02 + skyWeight * (Math.max(0, -neb) * 12 + 2);
        let baseB = sb * 1.08 + skyWeight * (16 + Math.abs(neb) * 20);

        const sigilR = lerp(236, 232, coreMix);
        const sigilG = lerp(196, 252, coreMix);
        const sigilB = lerp(108, 255, coreMix);

        r = lerp(baseR, sigilR, starWeight * 0.75) + detail * 0.6;
        g = lerp(baseG, sigilG, starWeight * 0.75) + detail * 0.6;
        b = lerp(baseB, sigilB, starWeight * 0.85) + detail * 0.6;
      } else if (key === 'guild') {
        const t = clamp(L / 225, 0, 1) ** 0.86;
        const scale = L > 4 ? (t * 218) / L : 1;
        r = sr * scale * 1.07 + detail * 0.55;
        g = sg * scale * 1.03 + detail * 0.55;
        b = sb * scale * 0.98 + detail * 0.55;
      } else if (key === 'drill') {
        const warmWeight = smoothstep(-4, 24, sr - sb) * smoothstep(35, 85, L);
        r = sr * lerp(0.96, 1.15, warmWeight) + warmWeight * 6 + detail * 0.6;
        g = sg * lerp(1.02, 1.07, warmWeight) + warmWeight * 3 + detail * 0.6;
        b = sb * lerp(1.10, 0.93, warmWeight) + detail * 0.6;
      } else if (key === 'store') {
        const tentWeight = smoothstep(14, 38, sb - sr) * smoothstep(0.58, 0.35, ny);
        r = sr * lerp(1.09, 1.04, tentWeight) + 3 + detail * 0.5;
        g = sg * lerp(1.05, 1.03, tentWeight) + 2 + detail * 0.5;
        b = sb * lerp(1.01, 1.14, tentWeight) + tentWeight * 8 + detail * 0.5;
      } else if (key === 'altar') {
        const candleWeight = smoothstep(35, 75, sr - sb) * smoothstep(100, 175, sg);
        r = sr * lerp(1.03, 1.16, candleWeight) + candleWeight * 12 + detail * 0.55;
        g = sg * lerp(0.98, 1.12, candleWeight) + candleWeight * 8 + detail * 0.55;
        b = sb * lerp(1.10, 0.95, candleWeight) + (1 - candleWeight) * 5 + detail * 0.55;
      }

      const fi = idx * 3;
      fbuf[fi] = r * vig;
      fbuf[fi + 1] = g * vig;
      fbuf[fi + 2] = b * vig;
    }
  }

  // 2. SMOOTH VOLUMETRIC GOD-RAYS & POINT LIGHT POOLS (quantized via Bayer 4x4 so ZERO ring banding!)
  if (key === 'light') {
    if (isTall) {
      addSoftGodRays(fbuf, W, H, [[44, 36, 0.62], [122, 46, 0.78], [188, 30, 0.48]], [56, 44, 18], 0.52);
    } else {
      addSoftGodRays(fbuf, W, H, [[68, 52, 0.70], [172, 62, 0.82], [288, 44, 0.52]], [56, 44, 18], 0.58);
    }
  } else if (key === 'water') {
    if (isTall) {
      addSoftGodRays(fbuf, W, H, [[56, 40, 0.55], [152, 48, 0.68]], [22, 62, 92], 0.48);
      addSoftLightPool(fbuf, W, H, W * 0.86, H * 0.36, 48, 56, [36, 128, 178], 0.48);
    } else {
      addSoftGodRays(fbuf, W, H, [[92, 54, 0.60], [238, 64, 0.72]], [22, 62, 92], 0.55);
      addSoftLightPool(fbuf, W, H, W * 0.56, H * 0.36, 58, 46, [36, 128, 178], 0.46);
      addSoftLightPool(fbuf, W, H, W * 0.81, H * 0.68, 48, 38, [32, 118, 168], 0.40);
    }
  } else if (key === 'dark') {
    // Subtle eerie Soul-Cyan candles placed strictly along outer tombstones/fence (never cluttering center board!)
    const candles = isTall
      ? [[46, 108], [166, 76], [204, 128], [30, 304], [86, 372], [194, 338]]
      : [[102, 74], [218, 42], [296, 76], [364, 118], [82, 166], [198, 208]];
    for (const [cx, cy] of candles) {
      postStamps.push(stampTinySoulCandle(src, fbuf, W, H, cx, cy));
    }
    // Gentle center moonlit visibility lift so battle units & tiles read cleanly
    addSoftLightPool(fbuf, W, H, W * 0.5, H * 0.52, W * 0.44, H * 0.36, [14, 16, 28], 0.55);
  } else if (key === 'fire') {
    if (isTall) {
      addSoftLightPool(fbuf, W, H, 46, 102, 64, 52, [96, 34, 12], 0.48);
      addSoftLightPool(fbuf, W, H, 198, 370, 74, 60, [110, 40, 14], 0.52);
    } else {
      addSoftLightPool(fbuf, W, H, 38, 42, 70, 48, [106, 38, 12], 0.50);
      addSoftLightPool(fbuf, W, H, 54, 174, 78, 58, [112, 40, 14], 0.52);
    }
  } else if (key === 'forest') {
    if (isTall) {
      addSoftGodRays(fbuf, W, H, [[38, 42, 0.52], [128, 48, 0.60]], [42, 58, 22], 0.50);
    } else {
      addSoftGodRays(fbuf, W, H, [[88, 56, 0.55], [228, 62, 0.62]], [42, 58, 22], 0.55);
    }
  } else if (key === 'neutral') {
    const sconces = isTall
      ? [[148, 92], [202, 128], [46, 134]]
      : [[148, 38], [222, 52], [326, 98], [32, 140]];
    for (const [sx, sy] of sconces) {
      addSoftLightPool(fbuf, W, H, sx, sy, 40, 36, [88, 58, 20], 0.52);
    }
  } else if (key === 'summon') {
    const scx = W * 0.5, scy = isTall ? H * 0.732 : H * 0.772;
    const srx = isTall ? 68 : 96, sry = isTall ? 46 : 42;
    addSoftLightPool(fbuf, W, H, scx, scy, srx * 1.4, sry * 1.4, [62, 48, 20], 0.48);
    addSoftLightPool(fbuf, W, H, scx, scy, srx * 0.45, sry * 0.45, [52, 145, 175], 0.42);
  } else if (key === 'guild') {
    if (isTall) {
      addSoftLightPool(fbuf, W, H, 68, 170, 74, 68, [78, 54, 20], 0.50);
      addSoftLightPool(fbuf, W, H, 146, 134, 52, 52, [96, 64, 22], 0.52);
    } else {
      addSoftLightPool(fbuf, W, H, 108, 92, 60, 54, [94, 62, 22], 0.54);
      addSoftLightPool(fbuf, W, H, 314, 92, 60, 54, [94, 62, 22], 0.54);
      addSoftLightPool(fbuf, W, H, 210, 68, 96, 56, [54, 38, 14], 0.38);
    }
  } else if (key === 'drill') {
    const torches = isTall
      ? [[28, 256], [122, 336], [232, 252]]
      : [[96, 128], [322, 128], [62, 220], [368, 220]];
    for (const [tx, ty] of torches) {
      addSoftLightPool(fbuf, W, H, tx, ty, 60, 48, [115, 58, 16], 0.56);
    }
  } else if (key === 'store') {
    const lanterns = isTall
      ? [[36, 116], [116, 108], [198, 118]]
      : [[96, 56], [156, 68], [264, 68], [332, 56]];
    for (const [lx, ly] of lanterns) {
      addSoftLightPool(fbuf, W, H, lx, ly, 52, 46, [84, 56, 18], 0.46);
    }
  } else if (key === 'altar') {
    const acx = W * 0.5, acy = isTall ? H * 0.62 : H * 0.60;
    addSoftLightPool(fbuf, W, H, acx, acy, isTall ? 72 : 86, isTall ? 50 : 52, [58, 34, 78], 0.42);
    addSoftLightPool(fbuf, W, H, acx, acy, isTall ? 38 : 48, isTall ? 28 : 30, [82, 56, 18], 0.46);
  }

  // 3. QUANTIZE TO CRISP BAYER-DITHERED PIXEL ART
  const out = new PNG({ width: W, height: H });
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const fi = (y * W + x) * 3;
      const [qr, qg, qb] = quantizeBayer4(fbuf[fi], fbuf[fi + 1], fbuf[fi + 2], x, y, 5, 2.5);
      setRgb(out, x, y, qr, qg, qb);
    }
  }

  // 4. STAMP CRISP 1PX FOREGROUND PIXEL DETAILS (candles, stars, motes, rune ticks)
  for (const fn of postStamps) fn(out);

  const moteMap = {
    light:  { n: 18, pal: [{ core: [255, 245, 196], arm: [232, 196, 100] }] },
    water:  { n: 18, pal: [{ core: [224, 252, 255], arm: [92, 212, 248] }] },
    dark:   { n: 16, pal: [{ core: [196, 249, 238], arm: [67, 203, 184] }, { core: [212, 174, 255], arm: [158, 104, 224] }] },
    fire:   { n: 22, pal: [{ core: [255, 232, 142], arm: [232, 106, 56] }, { core: [255, 162, 74], arm: [196, 58, 24] }] },
    forest: { n: 22, pal: [{ core: [246, 238, 148], arm: [142, 196, 78] }, { core: [172, 250, 184], arm: [84, 178, 96] }] },
    neutral:{ n: 12, pal: [{ core: [248, 232, 188], arm: [186, 164, 134] }] },
    guild:  { n: 12, pal: [{ core: [252, 228, 172], arm: [200, 152, 68] }] },
    drill:  { n: 12, pal: [{ core: [255, 216, 136], arm: [232, 118, 44] }] },
    store:  { n: 16, pal: [{ core: [196, 252, 246], arm: [76, 186, 232] }, { core: [255, 238, 176], arm: [212, 168, 76] }] },
    altar:  { n: 18, pal: [{ core: [255, 236, 172], arm: [224, 156, 64] }, { core: [226, 184, 255], arm: [158, 104, 224] }] },
  };
  if (key === 'summon') {
    const scx = W * 0.5, scy = isTall ? H * 0.732 : H * 0.772;
    const srx = isTall ? 68 : 96, sry = isTall ? 46 : 42;
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      setRgb(out, Math.round(scx + Math.cos(rad) * srx * 0.92), Math.round(scy + Math.sin(rad) * sry * 0.92), 255, 232, 164);
    }
    stampMotes(out, isTall ? 24 : 28, rand, (x, y) => y < H * 0.42, [
      { core: [255, 252, 232], arm: [148, 196, 255] },
      { core: [196, 246, 255], arm: [132, 124, 232] },
    ]);
    stampMotes(out, 14, rand, (x, y) => Math.abs(x - scx) < srx && y > scy - 110 && y < scy, [
      { core: [255, 244, 186], arm: [232, 186, 86] },
      { core: [196, 252, 246], arm: [67, 203, 184] },
    ]);
  } else if (moteMap[key]) {
    const cfg = moteMap[key];
    stampMotes(out, cfg.n, rand, (x, y) => y > H * 0.14 && y < H * 0.88, cfg.pal);
    if (key === 'drill' && isTall) {
      stampMotes(out, 9, rand, (x, y) => y < 34, [{ core: [226, 236, 255], arm: [110, 140, 210] }]);
    }
  }

  fs.writeFileSync(path.join(SCENE_DIR, fileName), PNG.sync.write(out));
  return out;
}

const allScenes = fs.readdirSync(ORIG_BACKUP_DIR).filter(f => f.endsWith('.png')).sort();
for (const f of allScenes) {
  remasterSceneV2(f);
}
console.log('Remastered all 22 scenes (v2 artifact-free pipeline)!');

function makeSceneSheet(files, cols, cellW, cellH) {
  const rows = Math.ceil(files.length / cols);
  const out = new PNG({ width: cols * cellW, height: rows * cellH });
  for (let i = 0; i < out.data.length; i += 4) {
    out.data[i] = 12; out.data[i + 1] = 11; out.data[i + 2] = 20; out.data[i + 3] = 255;
  }
  files.forEach((fp, idx) => {
    const p = PNG.sync.read(fs.readFileSync(fp));
    const ox = (idx % cols) * cellW + Math.floor((cellW - p.width) / 2);
    const oy = Math.floor(idx / cols) * cellH + Math.floor((cellH - p.height) / 2);
    for (let y = 0; y < p.height; y++) {
      for (let x = 0; x < p.width; x++) {
        const sk = (y * p.width + x) * 4;
        const dk = ((oy + y) * out.width + (ox + x)) * 4;
        out.data[dk] = p.data[sk];
        out.data[dk + 1] = p.data[sk + 1];
        out.data[dk + 2] = p.data[sk + 2];
      }
    }
  });
  return out;
}

const tallList = allScenes.filter(f => f.endsWith('_tall.png')).map(f => path.join(SCENE_DIR, f));
tallList.push(path.resolve('public/assets/scenes/b_stag_tall.png'));
fs.writeFileSync(path.join(SCRATCH, 'verify_4_scenes_tall_v2.png'), PNG.sync.write(makeSceneSheet(tallList, 4, 254, 444)));

const wideList = allScenes.filter(f => f.endsWith('_wide.png')).map(f => path.join(SCENE_DIR, f));
wideList.push(path.resolve('public/assets/scenes/b_stag_wide.png'));
fs.writeFileSync(path.join(SCRATCH, 'verify_5_scenes_wide_v2.png'), PNG.sync.write(makeSceneSheet(wideList, 3, 434, 254)));
console.log('Saved v2 scene verification sheets!');
