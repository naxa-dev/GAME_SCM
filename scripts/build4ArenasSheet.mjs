import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

/**
 * Crisp Pixel-Art Downsampler + 48-Color Median-Cut Palette Quantizer
 * Converts high-res pixel-art generations into razor-sharp 420x240 (wide) or 240x430 (tall)
 * authentic pixel art with ZERO anti-aliasing, ZERO blur, and strict <=48 color limited palette.
 */

function decodeImg(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') {
    return jpeg.decode(buf, { useTArray: true });
  }
  return PNG.sync.read(buf);
}

/**
 * Contrast-preserving crisp pixel block sampler (no bilinear/box blur!)
 * Center-crops source to exact target aspect ratio so isometric 2:1 angles never warp.
 */
export function sampleCrispPixelArt(srcPath, targetW, targetH, maxColors = 48) {
  const raw = decodeImg(srcPath);
  const { width: W, height: H, data } = raw;

  const targetAspect = targetW / targetH;
  let cropW = W, cropH = H;
  if (W / H > targetAspect) {
    cropW = Math.round(H * targetAspect);
  } else {
    cropH = Math.round(W / targetAspect);
  }
  const ox = Math.floor((W - cropW) / 2);
  const oy = Math.floor((H - cropH) / 2);
  const scaleX = cropW / targetW;
  const scaleY = cropH / targetH;

  const sampled = new Uint8Array(targetW * targetH * 3);

  for (let ty = 0; ty < targetH; ty++) {
    const sy0 = oy + Math.floor(ty * scaleY);
    const sy1 = Math.min(oy + cropH - 1, oy + Math.max(Math.floor(ty * scaleY), Math.floor((ty + 1) * scaleY) - 1));
    const syMid = Math.min(oy + cropH - 1, Math.round(oy + (ty + 0.5) * scaleY));

    for (let tx = 0; tx < targetW; tx++) {
      const sx0 = ox + Math.floor(tx * scaleX);
      const sx1 = Math.min(ox + cropW - 1, ox + Math.max(Math.floor(tx * scaleX), Math.floor((tx + 1) * scaleX) - 1));
      const sxMid = Math.min(ox + cropW - 1, Math.round(ox + (tx + 0.5) * scaleX));

      const midIdx = (syMid * W + sxMid) * 4;
      let pickR = data[midIdx], pickG = data[midIdx + 1], pickB = data[midIdx + 2];

      // Inspect 3x3 block samples to preserve crisp 1px dark cracks/outlines and bright rune/lava/gold highlights
      let sumLum = 0, cnt = 0;
      let minLum = 999, minIdx = midIdx;
      let maxLum = -1, maxIdx = midIdx;

      for (let sy = sy0; sy <= sy1; sy++) {
        for (let sx = sx0; sx <= sx1; sx++) {
          const k = (sy * W + sx) * 4;
          const lum = data[k] * 0.299 + data[k + 1] * 0.587 + data[k + 2] * 0.114;
          sumLum += lum;
          cnt++;
          if (lum < minLum) { minLum = lum; minIdx = k; }
          if (lum > maxLum) { maxLum = lum; maxIdx = k; }
        }
      }
      const avgLum = sumLum / Math.max(1, cnt);
      const midLum = pickR * 0.299 + pickG * 0.587 + pickB * 0.114;

      // If block crosses a sharp bright emissive line (lava crack, violet rune, gold inlay, sparkle)
      if (maxLum - avgLum > 34 && maxLum - midLum > 22) {
        pickR = data[maxIdx]; pickG = data[maxIdx + 1]; pickB = data[maxIdx + 2];
      }
      // Or if block crosses a crisp dark pixel seam / stone crack
      else if (avgLum - minLum > 28 && midLum - minLum > 18) {
        pickR = data[minIdx]; pickG = data[minIdx + 1]; pickB = data[minIdx + 2];
      }

      const di = (ty * targetW + tx) * 3;
      sampled[di] = pickR;
      sampled[di + 1] = pickG;
      sampled[di + 2] = pickB;
    }
  }

  // Median-Cut Palette Quantization to exact `maxColors` (e.g. 48 colors) — ZERO blurry intermediate shades!
  const palette = buildMedianCutPalette(sampled, targetW * targetH, maxColors);
  const out = new PNG({ width: targetW, height: targetH });

  // Fast nearest-palette lookup with cache
  const cache = new Map();
  for (let i = 0; i < targetW * targetH; i++) {
    // Pre-snap to 5-bit (8-step) grid for cache efficiency & clean JPEG noise elimination
    const r = Math.min(255, Math.round(sampled[i * 3] / 4) * 4);
    const g = Math.min(255, Math.round(sampled[i * 3 + 1] / 4) * 4);
    const b = Math.min(255, Math.round(sampled[i * 3 + 2] / 4) * 4);
    const key = (r << 16) | (g << 8) | b;
    let best = cache.get(key);
    if (best === undefined) {
      let bestDist = Infinity;
      for (let p = 0; p < palette.length; p++) {
        const pr = palette[p][0], pg = palette[p][1], pb = palette[p][2];
        // Perceptual weighted RGB distance
        const dr = r - pr, dg = g - pg, db = b - pb;
        const d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
        if (d < bestDist) { bestDist = d; best = p; }
      }
      cache.set(key, best);
    }
    const col = palette[best];
    out.data[i * 4] = col[0];
    out.data[i * 4 + 1] = col[1];
    out.data[i * 4 + 2] = col[2];
    out.data[i * 4 + 3] = 255;
  }

  return out;
}

function buildMedianCutPalette(rgbBuf, numPixels, maxColors) {
  // Collect unique 6-bit quantized colors with pixel weights
  const hist = new Map();
  for (let i = 0; i < numPixels; i++) {
    const r = Math.min(255, Math.round(rgbBuf[i * 3] / 4) * 4);
    const g = Math.min(255, Math.round(rgbBuf[i * 3 + 1] / 4) * 4);
    const b = Math.min(255, Math.round(rgbBuf[i * 3 + 2] / 4) * 4);
    const k = (r << 16) | (g << 8) | b;
    hist.set(k, (hist.get(k) || 0) + 1);
  }

  const points = [];
  for (const [k, count] of hist.entries()) {
    points.push({
      r: (k >> 16) & 255,
      g: (k >> 8) & 255,
      b: k & 255,
      // Sub-linear weight (sqrt) ensures rare vivid accent colors (teal wisps, violet runes, lava cores, gold sparkles)
      // get dedicated palette slots instead of being drowned out by floor stone tones!
      w: Math.sqrt(count),
    });
  }

  let boxes = [points];
  while (boxes.length < maxColors) {
    // Pick box with largest weighted color range
    let splitIdx = -1, bestScore = 0, bestAxis = 'r';
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      if (box.length <= 1) continue;
      let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0, wSum = 0;
      for (const p of box) {
        if (p.r < rMin) rMin = p.r; if (p.r > rMax) rMax = p.r;
        if (p.g < gMin) gMin = p.g; if (p.g > gMax) gMax = p.g;
        if (p.b < bMin) bMin = p.b; if (p.b > bMax) bMax = p.b;
        wSum += p.w;
      }
      const rSpan = (rMax - rMin) * 1.1;
      const gSpan = (gMax - gMin) * 1.2;
      const bSpan = (bMax - bMin) * 1.0;
      const maxSpan = Math.max(rSpan, gSpan, bSpan);
      if (maxSpan <= 0) continue;
      const score = maxSpan * Math.pow(wSum, 0.35);
      if (score > bestScore) {
        bestScore = score;
        splitIdx = i;
        bestAxis = maxSpan === gSpan ? 'g' : maxSpan === rSpan ? 'r' : 'b';
      }
    }
    if (splitIdx === -1) break;

    const target = boxes[splitIdx];
    target.sort((a, b) => a[bestAxis] - b[bestAxis]);
    let totalW = 0;
    for (const p of target) totalW += p.w;
    let acc = 0, mid = 1;
    for (let i = 0; i < target.length - 1; i++) {
      acc += target[i].w;
      if (acc >= totalW * 0.5) { mid = i + 1; break; }
    }
    boxes.splice(splitIdx, 1, target.slice(0, mid), target.slice(mid));
  }

  return boxes.map(box => {
    let r = 0, g = 0, b = 0, w = 0;
    for (const p of box) {
      r += p.r * p.w; g += p.g * p.w; b += p.b * p.w; w += p.w;
    }
    return [Math.round(r / w), Math.round(g / w), Math.round(b / w)];
  });
}

export function compose2x2Sheet(cellTopLeft, cellTopRight, cellBottomLeft, cellBottomRight) {
  const W = 840, H = 480;
  const sheet = new PNG({ width: W, height: H });
  const cells = [
    [cellTopLeft, 0, 0],
    [cellTopRight, 420, 0],
    [cellBottomLeft, 0, 240],
    [cellBottomRight, 420, 240],
  ];
  for (const [png, ox, oy] of cells) {
    for (let y = 0; y < 240; y++) {
      for (let x = 0; x < 420; x++) {
        const sk = (y * 420 + x) * 4;
        const dk = ((oy + y) * W + (ox + x)) * 4;
        sheet.data[dk] = png.data[sk];
        sheet.data[dk + 1] = png.data[sk + 1];
        sheet.data[dk + 2] = png.data[sk + 2];
        sheet.data[dk + 3] = 255;
      }
    }
  }
  return sheet;
}
