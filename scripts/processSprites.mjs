import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

function decodeImage(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') {
    const dec = jpeg.decode(buf, { useTArray: true });
    return { width: dec.width, height: dec.height, data: Uint8Array.from(dec.data) };
  }
  const png = PNG.sync.read(buf);
  return { width: png.width, height: png.height, data: Uint8Array.from(png.data) };
}

function colorDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function isChromaMatch(r, g, b, bgR, bgG, bgB, isGreen, isMagenta) {
  if (colorDist(r, g, b, bgR, bgG, bgB) < 95) return true;
  if (isGreen && g > 125 && g - Math.max(r, b) > 42) return true;
  if (isMagenta && r > 125 && b > 125 && Math.min(r, b) - g > 42) return true;
  return false;
}

export function processSprite(srcPath, destPath) {
  const { width, height, data } = decodeImage(srcPath);

  const corners = [
    0,
    (width - 1) * 4,
    (height - 1) * width * 4,
    ((height - 1) * width + (width - 1)) * 4,
  ];
  let bgR = 0, bgG = 0, bgB = 0;
  for (const idx of corners) {
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  }
  bgR = Math.round(bgR / 4);
  bgG = Math.round(bgG / 4);
  bgB = Math.round(bgB / 4);

  const isGreen = bgG > 160 && bgR < 110 && bgB < 110;
  const isMagenta = bgR > 160 && bgB > 160 && bgG < 110;

  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0, tail = 0;

  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (isChromaMatch(data[idx], data[idx + 1], data[idx + 2], bgR, bgG, bgB, isGreen, isMagenta)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < width; x++) {
    tryPush(x, 0);
    tryPush(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryPush(0, y);
    tryPush(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;
    data[p * 4 + 3] = 0;
    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  // Remove enclosed chroma pockets (between limbs/wings)
  for (let p = 0; p < width * height; p++) {
    const idx = p * 4;
    if (data[idx + 3] === 0) continue;
    const r = data[idx], g = data[idx + 1], b = data[idx + 2];
    if (isGreen && g > 165 && g - Math.max(r, b) > 65) {
      data[idx + 3] = 0;
    } else if (isMagenta && r > 165 && b > 165 && Math.min(r, b) - g > 65) {
      data[idx + 3] = 0;
    }
  }

  // 2-pass edge despill against JPEG compression fringe
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const p = y * width + x;
        const idx = p * 4;
        if (data[idx + 3] === 0) continue;
        const touchesTrans =
          data[(p - 1) * 4 + 3] === 0 ||
          data[(p + 1) * 4 + 3] === 0 ||
          data[(p - width) * 4 + 3] === 0 ||
          data[(p + width) * 4 + 3] === 0;
        if (!touchesTrans) continue;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        if (isGreen && g > Math.max(r, b) + 14) {
          if (g - Math.max(r, b) > 34) data[idx + 3] = 0;
          else data[idx + 1] = Math.max(r, b);
        } else if (isMagenta && Math.min(r, b) > g + 14) {
          if (Math.min(r, b) - g > 34) data[idx + 3] = 0;
          else {
            data[idx] = Math.min(r, g + 14);
            data[idx + 2] = Math.min(b, g + 14);
          }
        }
      }
    }
  }

  // Tight bounding box
  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);
  const pad = Math.round(Math.max(cropW, cropH) * 0.04);
  const outSize = Math.max(cropW, cropH) + pad * 2;
  const targetSize = 128; // Crisp retro pixel resolution

  const out = new PNG({ width: targetSize, height: targetSize });
  const offX = Math.floor((outSize - cropW) / 2);
  const offY = outSize - cropH - pad; // bottom-aligned so feet rest on summon pedestal

  for (let ty = 0; ty < targetSize; ty++) {
    const syFull = Math.floor(((ty + 0.5) / targetSize) * outSize);
    const sy = syFull - offY + minY;
    for (let tx = 0; tx < targetSize; tx++) {
      const sxFull = Math.floor(((tx + 0.5) / targetSize) * outSize);
      const sx = sxFull - offX + minX;
      if (sx < minX || sx > maxX || sy < minY || sy > maxY) continue;
      const srcIdx = (sy * width + sx) * 4;
      const dstIdx = (ty * targetSize + tx) * 4;
      out.data[dstIdx] = data[srcIdx];
      out.data[dstIdx + 1] = data[srcIdx + 1];
      out.data[dstIdx + 2] = data[srcIdx + 2];
      out.data[dstIdx + 3] = data[srcIdx + 3];
    }
  }

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, PNG.sync.write(out));
  console.log(`OK ${path.basename(destPath)} (${width}x${height} -> crop ${cropW}x${cropH} -> 128x128)`);
}

const ART_DIR = 'C:/Users/이승환/.gemini/antigravity/brain/7ee7ec3e-211e-4d56-ae1f-b03c51c2e3d7';
const DEST_ASSETS = path.resolve('public/assets');

const files = fs.readdirSync(ART_DIR);
const findLatest = (prefix) => {
  const matches = files.filter(f => f.startsWith(prefix) && (f.endsWith('.jpg') || f.endsWith('.png'))).sort();
  if (!matches.length) throw new Error(`Missing asset prefix: ${prefix}`);
  return path.join(ART_DIR, matches[matches.length - 1]);
};

// Copy arena backgrounds
fs.mkdirSync(DEST_ASSETS, { recursive: true });
fs.copyFileSync(findLatest('arena_bg_'), path.join(DEST_ASSETS, 'arena_bg.jpg'));
console.log('OK arena_bg.jpg copied');
const isoMatches = files.filter(f => f.startsWith('iso_arena_bg_') && (f.endsWith('.jpg') || f.endsWith('.png'))).sort();
if (isoMatches.length) {
  fs.copyFileSync(path.join(ART_DIR, isoMatches[isoMatches.length - 1]), path.join(DEST_ASSETS, 'iso_arena_bg.jpg'));
  console.log('OK iso_arena_bg.jpg copied');
}

const SPRITES = [
  'kain', 'sera', 'nox',
  'dragon', 'knight', 'wolf', 'imp', 'seraph', 'demon',
  'leviathan', 'treant', 'mage', 'mercenary',
  'wisp', 'skeleton', 'slime', 'archer',
];

for (const name of SPRITES) {
  const indieMatches = files.filter(f => f.startsWith(`indie_${name}_`) && f.endsWith('.jpg')).sort();
  const sdMatches = files.filter(f => f.startsWith(`sd_${name}_`) && f.endsWith('.jpg')).sort();
  const src = indieMatches.length
    ? path.join(ART_DIR, indieMatches[indieMatches.length - 1])
    : sdMatches.length
    ? path.join(ART_DIR, sdMatches[sdMatches.length - 1])
    : findLatest(`sprite_${name}_`);
  processSprite(src, path.join(DEST_ASSETS, 'sprites', `${name}.png`));
}
