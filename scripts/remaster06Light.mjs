import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import { sampleCrispPixelArt } from './build4ArenasSheet.mjs';

const ART = 'C:/Users/이승환/.gemini/antigravity/brain/f845f688-197a-4534-8f39-0dbca4f03f77';
const SCRATCH = path.join(ART, 'scratch/06_light_audit');
fs.mkdirSync(SCRATCH, { recursive: true });

const CAT_DIR = path.resolve('art_catalog/06_성광');
const DIR_CARDS = path.join(CAT_DIR, '마법_함정_지형');
const DIR_STAND = path.join(CAT_DIR, '생물_스탠딩');
const DIR_MOVES = path.join(CAT_DIR, '생물_전투모션');
const BACKUP_DIR = path.join(SCRATCH, 'orig_backup');

const clamp = (v, lo = 0, hi = 255) => (v < lo ? lo : v > hi ? hi : v);

function setPx(png, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const k = (y * png.width + x) * 4;
  png.data[k] = r; png.data[k + 1] = g; png.data[k + 2] = b; png.data[k + 3] = a;
}

function blendPx(png, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const k = (y * png.width + x) * 4;
  const sa = a / 255, da = png.data[k + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa <= 0) return;
  png.data[k] = Math.round((r * sa + png.data[k] * da * (1 - sa)) / oa);
  png.data[k + 1] = Math.round((g * sa + png.data[k + 1] * da * (1 - sa)) / oa);
  png.data[k + 2] = Math.round((b * sa + png.data[k + 2] * da * (1 - sa)) / oa);
  png.data[k + 3] = Math.round(oa * 255);
}

// ============================================================================
// STEP 1: REMASTER ALL 9 SPELL / TRAP / LAND CARDS (RAZOR-SHARP 144x180, 48 COLORS, ZERO BLOOM!)
// ============================================================================

function buildCrispCard144x180(srcPngOrRaw, qx0, qy0, qx1, qy1) {
  const { width: W, height: H, data } = srcPngOrRaw;
  const availW = qx1 - qx0, availH = qy1 - qy0;
  const targetAspect = 144 / 180; // 0.8
  let cropW = availW, cropH = availH;
  if (cropW / cropH > targetAspect) cropW = Math.round(cropH * targetAspect);
  else cropH = Math.round(cropW / targetAspect);
  const cx0 = qx0 + Math.floor((availW - cropW) / 2);
  const cy0 = qy0 + Math.floor((availH - cropH) / 2);

  // Clean center-point sampling onto 144x180 (NO max-luma dilation bloom, so shield crests, citadel ramparts & dome runes stay razor-sharp!)
  const tmp144 = new PNG({ width: 144, height: 180 });
  const scaleX = cropW / 144, scaleY = cropH / 180;

  for (let ty = 0; ty < 180; ty++) {
    const sy = Math.min(cy0 + cropH - 1, Math.round(cy0 + (ty + 0.5) * scaleY));
    for (let tx = 0; tx < 144; tx++) {
      const sx = Math.min(cx0 + cropW - 1, Math.round(cx0 + (tx + 0.5) * scaleX));
      const k = (sy * W + sx) * 4;
      let r = data[k], g = data[k + 1], b = data[k + 2];
      if (r > 195 && b > 195 && g < 68) { r = 16; g = 14; b = 26; }

      // Gentle dark Gothic frame & bottom nameplate vignette for crisp card UI contrast
      const edge = Math.max(Math.abs(tx - 72) / 72, Math.abs(ty - 90) / 90);
      const vig = edge > 0.93 ? 0.74 : edge > 0.84 ? 0.88 : 1.0;
      const bot = ty > 148 ? 0.80 : 1.0;

      setPx(tmp144, tx, ty,
        Math.max(10, Math.round(r * vig * bot)),
        Math.max(9, Math.round(g * vig * bot)),
        Math.max(16, Math.round(b * vig * bot)),
        255
      );
    }
  }

  // Strict 48-color Median-Cut palette quantization (zero blurry anti-aliasing gradients!)
  const tmpPath = path.join(SCRATCH, '_tmp_card144.png');
  fs.writeFileSync(tmpPath, PNG.sync.write(tmp144));
  return sampleCrispPixelArt(tmpPath, 144, 180, 48);
}

{
  const rawGrid = jpeg.decode(fs.readFileSync(path.join(ART, 'holy_spell_trap_land_grid_2x2_v3_1797900300412.jpg')), { useTArray: true });
  const hw = Math.floor(rawGrid.width / 2), hh = Math.floor(rawGrid.height / 2);
  const padIn = 14, padOut = 4;
  const newCards = [
    ['l_formation.png', padOut, padOut, hw - padIn, hh - padIn],
    ['l_judgement.png', hw + padIn, padOut, rawGrid.width - padOut, hh - padIn],
    ['l_land_citadel.png', padOut, hh + padIn, hw - padIn, rawGrid.height - padOut],
    ['l_trap_sanctuary.png', hw + padIn, hh + padIn, rawGrid.width - padOut, rawGrid.height - padOut],
  ];
  for (const [name, x0, y0, x1, y1] of newCards) {
    const cardPng = buildCrispCard144x180(rawGrid, x0, y0, x1, y1);
    fs.writeFileSync(path.join(DIR_CARDS, name), PNG.sync.write(cardPng));
  }
  for (const name of ['l_bless.png', 'l_ray.png', 'l_land.png', 'l_trap_mirror.png', 'l_trap_revive.png']) {
    const orig = PNG.sync.read(fs.readFileSync(path.join(BACKUP_DIR, '마법_함정_지형', name)));
    const cardPng = buildCrispCard144x180(orig, 0, 0, orig.width, orig.height);
    fs.writeFileSync(path.join(DIR_CARDS, name), PNG.sync.write(cardPng));
  }
  console.log('Rebuilt all 9 Spell/Trap/Land cards at razor-sharp 144x180 (48-color crisp pixel palette)!');
}

// ============================================================================
// STEP 2: STANDING SPRITES — CLEAN 11-UNIT FACTION UNITY
// ============================================================================

function isPureMagenta(r, g, b) {
  return r > 210 && b > 200 && g < 65 && Math.abs(r - b) < 48;
}
function isFloodMagenta(r, g, b) {
  if (r > 170 && b > 165 && g < 95 && (r + b - 2 * g) > 195 && (b - r) < 45) return true;
  if (r > 135 && b > 135 && g < 72 && Math.abs(r - b) < 40) return true;
  return false;
}
function despillMagenta(r, g, b) {
  if (r > g + 24 && b > g + 24 && Math.abs(r - b) < 58) {
    const n = Math.round(g * 0.72 + Math.min(r, b) * 0.22);
    return [Math.min(r, n + 12), g, Math.min(b, n + 14)];
  }
  return [r, g, b];
}

function quantizeOpaquePngInPlace(png, maxColors = 20) {
  const hist = new Map();
  for (let i = 0; i < png.width * png.height; i++) {
    if (png.data[i * 4 + 3] < 128) { png.data[i * 4 + 3] = 0; continue; }
    png.data[i * 4 + 3] = 255;
    const r = Math.min(255, Math.round(png.data[i * 4] / 6) * 6);
    const g = Math.min(255, Math.round(png.data[i * 4 + 1] / 6) * 6);
    const b = Math.min(255, Math.round(png.data[i * 4 + 2] / 6) * 6);
    const k = (r << 16) | (g << 8) | b;
    hist.set(k, (hist.get(k) || 0) + 1);
  }
  const pts = [...hist.entries()].map(([k, c]) => ({
    r: (k >> 16) & 255, g: (k >> 8) & 255, b: k & 255, w: Math.sqrt(c),
  }));
  if (!pts.length) return;
  let boxes = [pts];
  while (boxes.length < maxColors) {
    let si = -1, best = 0, axis = 'r';
    for (let i = 0; i < boxes.length; i++) {
      const bx = boxes[i]; if (bx.length <= 1) continue;
      let r0=255,r1=0,g0=255,g1=0,b0=255,b1=0,ws=0;
      for (const p of bx) {
        if(p.r<r0)r0=p.r; if(p.r>r1)r1=p.r;
        if(p.g<g0)g0=p.g; if(p.g>g1)g1=p.g;
        if(p.b<b0)b0=p.b; if(p.b>b1)b1=p.b;
        ws += p.w;
      }
      const rs=(r1-r0)*1.1, gs=(g1-g0)*1.2, bs=(b1-b0);
      const ms = Math.max(rs, gs, bs);
      if (ms <= 0) continue;
      const sc = ms * Math.pow(ws, 0.35);
      if (sc > best) { best = sc; si = i; axis = ms===gs?'g':ms===rs?'r':'b'; }
    }
    if (si === -1) break;
    const t = boxes[si]; t.sort((a, b) => a[axis] - b[axis]);
    let tw = 0; for (const p of t) tw += p.w;
    let acc = 0, mid = 1;
    for (let i = 0; i < t.length - 1; i++) { acc += t[i].w; if (acc >= tw * 0.5) { mid = i + 1; break; } }
    boxes.splice(si, 1, t.slice(0, mid), t.slice(mid));
  }
  const pal = boxes.map(bx => {
    let r=0,g=0,b=0,w=0;
    for (const p of bx) { r+=p.r*p.w; g+=p.g*p.w; b+=p.b*p.w; w+=p.w; }
    return [Math.round(r/w), Math.round(g/w), Math.round(b/w)];
  });
  for (let i = 0; i < png.width * png.height; i++) {
    if (png.data[i * 4 + 3] === 0) continue;
    const r = png.data[i*4], g = png.data[i*4+1], b = png.data[i*4+2];
    let bi = 0, bd = Infinity;
    for (let p = 0; p < pal.length; p++) {
      const dr=r-pal[p][0], dg=g-pal[p][1], db=b-pal[p][2];
      const d = dr*dr*2 + dg*dg*4 + db*db*3;
      if (d < bd) { bd = d; bi = p; }
    }
    png.data[i*4]=pal[bi][0]; png.data[i*4+1]=pal[bi][1]; png.data[i*4+2]=pal[bi][2];
  }
}

function sealObsidianOutline(png) {
  const snap = Buffer.from(png.data);
  const W = png.width, H = png.height;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      if (snap[k + 3] === 0) continue;
      const onEdge =
        x === 0 || x === W - 1 || y === 0 || y === H - 1 ||
        snap[((y - 1) * W + x) * 4 + 3] === 0 ||
        snap[((y + 1) * W + x) * 4 + 3] === 0 ||
        snap[(y * W + (x - 1)) * 4 + 3] === 0 ||
        snap[(y * W + (x + 1)) * 4 + 3] === 0;
      if (onEdge) {
        const lum = snap[k] * 0.299 + snap[k + 1] * 0.587 + snap[k + 2] * 0.114;
        if (lum < 145) {
          png.data[k] = 18; png.data[k + 1] = 14; png.data[k + 2] = 28;
        } else {
          png.data[k] = Math.round(snap[k] * 0.34);
          png.data[k + 1] = Math.round(snap[k + 1] * 0.34);
          png.data[k + 2] = Math.round(snap[k + 2] * 0.40);
        }
      }
    }
  }
}

function trimPng(png) {
  let x0 = png.width, y0 = png.height, x1 = 0, y1 = 0;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (png.data[(y * png.width + x) * 4 + 3] > 20) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0) return png;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const res = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sk = ((y0 + y) * png.width + (x0 + x)) * 4, dk = (y * w + x) * 4;
      res.data[dk] = png.data[sk]; res.data[dk+1] = png.data[sk+1];
      res.data[dk+2] = png.data[sk+2]; res.data[dk+3] = png.data[sk+3];
    }
  }
  return res;
}

function extractChromaSprite(raw, rx0, ry0, rx1, ry1, targetH, maxColors = 22) {
  const rw = rx1 - rx0, rh = ry1 - ry0;
  const bg = new Uint8Array(rw * rh);
  const q = new Int32Array(rw * rh);
  let head = 0, tail = 0;

  const pushIfBg = (lx, ly) => {
    if (lx < 0 || ly < 0 || lx >= rw || ly >= rh) return;
    const p = ly * rw + lx;
    if (bg[p]) return;
    const k = ((ry0 + ly) * raw.width + (rx0 + lx)) * 4;
    if (isFloodMagenta(raw.data[k], raw.data[k + 1], raw.data[k + 2])) {
      bg[p] = 1; q[tail++] = p;
    }
  };

  for (let x = 0; x < rw; x++) { pushIfBg(x, 0); pushIfBg(x, rh - 1); }
  for (let y = 0; y < rh; y++) { pushIfBg(0, y); pushIfBg(rw - 1, y); }

  for (let y = 2; y < rh - 2; y++) {
    for (let x = 2; x < rw - 2; x++) {
      const p = y * rw + x;
      if (bg[p]) continue;
      const k1 = ((ry0 + y) * raw.width + (rx0 + x)) * 4;
      const k2 = ((ry0 + y) * raw.width + (rx0 + x + 1)) * 4;
      if (isPureMagenta(raw.data[k1], raw.data[k1+1], raw.data[k1+2]) &&
          isPureMagenta(raw.data[k2], raw.data[k2+1], raw.data[k2+2])) {
        bg[p] = 1; q[tail++] = p;
      }
    }
  }
  while (head < tail) {
    const p = q[head++];
    const lx = p % rw, ly = (p - lx) / rw;
    pushIfBg(lx + 1, ly); pushIfBg(lx - 1, ly); pushIfBg(lx, ly + 1); pushIfBg(lx, ly - 1);
  }

  let minX = rw, minY = rh, maxX = 0, maxY = 0;
  for (let y = 1; y < rh - 1; y++) {
    for (let x = 1; x < rw - 1; x++) {
      const p = y * rw + x;
      if (bg[p]) continue;
      let nb = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!bg[(y+dy)*rw+(x+dx)]) nb++;
      if (nb <= 2) { bg[p] = 1; continue; }
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }

  const cropW = maxX - minX + 1, cropH = maxY - minY + 1;
  const scale = cropH / targetH;
  const drawH = targetH;
  const drawW = Math.max(16, Math.round(cropW / scale));

  const out = new PNG({ width: drawW + 2, height: drawH + 2 });
  for (let ty = 0; ty < drawH; ty++) {
    const sy0 = minY + Math.floor(ty * scale);
    const sy1 = Math.min(maxY, minY + Math.floor((ty + 1) * scale));
    const syMid = Math.min(maxY, Math.round(minY + (ty + 0.5) * scale));
    for (let tx = 0; tx < drawW; tx++) {
      const sx0 = minX + Math.floor(tx * scale);
      const sx1 = Math.min(maxX, minX + Math.floor((tx + 1) * scale));
      const sxMid = Math.min(maxX, Math.round(minX + (tx + 0.5) * scale));

      let fg = 0, tot = 0;
      const st = Math.max(1, Math.floor(scale / 3));
      for (let sy = sy0; sy <= sy1; sy += st) {
        for (let sx = sx0; sx <= sx1; sx += st) {
          tot++; if (!bg[sy * rw + sx]) fg++;
        }
      }
      if (fg < tot * 0.43) continue;

      let px = sxMid, py = syMid;
      if (bg[py * rw + px]) {
        outer: for (let sy = sy0; sy <= sy1; sy++) {
          for (let sx = sx0; sx <= sx1; sx++) {
            if (!bg[sy * rw + sx]) { px = sx; py = sy; break outer; }
          }
        }
      }
      const gi = ((ry0 + py) * raw.width + (rx0 + px)) * 4;
      const [r, g, b] = fg < tot * 0.92
        ? despillMagenta(raw.data[gi], raw.data[gi + 1], raw.data[gi + 2])
        : [raw.data[gi], raw.data[gi + 1], raw.data[gi + 2]];

      setPx(out, tx + 1, ty + 1, r, g, b, 255);
    }
  }

  const W = out.width, H = out.height;
  const vis = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const s = y * W + x;
      if (vis[s] || out.data[s * 4 + 3] === 0) continue;
      const comp = [s]; vis[s] = 1;
      for (let i = 0; i < comp.length; i++) {
        const cur = comp[i], cx = cur % W, cy = (cur - cx) / W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const ni = ny * W + nx;
          if (!vis[ni] && out.data[ni * 4 + 3] > 0) { vis[ni] = 1; comp.push(ni); }
        }
      }
      if (comp.length < 8) {
        for (const pi of comp) out.data[pi * 4 + 3] = 0;
      }
    }
  }

  quantizeOpaquePngInPlace(out, maxColors);
  sealObsidianOutline(out);
  return trimPng(out);
}

function harmonizeHolySilverGoldInPlace(png) {
  for (let i = 0; i < png.width * png.height; i++) {
    const k = i * 4;
    if (png.data[k + 3] < 20) { png.data[k + 3] = 0; continue; }
    let r = png.data[k], g = png.data[k + 1], b = png.data[k + 2];
    const L = r * 0.299 + g * 0.587 + b * 0.114;
    if (L < 34) {
      r = Math.min(r, 22); g = Math.min(g, 18); b = Math.max(b, 28);
    } else if (L > 165 && (r - b) < 42) {
      r = clamp(Math.round(r * 1.05 + 8));
      g = clamp(Math.round(g * 1.06 + 10));
      b = clamp(Math.round(b * 1.12 + 16));
    } else if ((r - b) >= 36 && g > 85) {
      r = clamp(Math.round(r * 1.08 + 6));
      g = clamp(Math.round(g * 1.05 + 4));
    }
    png.data[k] = r; png.data[k + 1] = g; png.data[k + 2] = b; png.data[k + 3] = 255;
  }
}

const rawGriffin = jpeg.decode(fs.readFileSync(path.join(ART, 'holy_light_griffin_sprite_1797900262579.jpg')), { useTArray: true });
fs.writeFileSync(path.join(DIR_STAND, 'griffin.png'), PNG.sync.write(extractChromaSprite(rawGriffin, 0, 0, rawGriffin.width, rawGriffin.height, 56, 22)));

const rawSqCan = jpeg.decode(fs.readFileSync(path.join(ART, 'holy_light_squire_cannoneer_sheet_v2_1797900297734.jpg')), { useTArray: true });
const midX = Math.floor(rawSqCan.width / 2);
fs.writeFileSync(path.join(DIR_STAND, 'squire_light.png'), PNG.sync.write(extractChromaSprite(rawSqCan, 0, 0, midX, rawSqCan.height, 55, 20)));
fs.writeFileSync(path.join(DIR_STAND, 'archer_light.png'), PNG.sync.write(extractChromaSprite(rawSqCan, midX, 0, rawSqCan.width, rawSqCan.height, 57, 20)));

const spWisp = PNG.sync.read(fs.readFileSync(path.join(BACKUP_DIR, '생물_스탠딩', 'wisp.png')));
quantizeOpaquePngInPlace(spWisp, 20);
sealObsidianOutline(spWisp);
harmonizeHolySilverGoldInPlace(spWisp);
fs.writeFileSync(path.join(DIR_STAND, 'wisp.png'), PNG.sync.write(trimPng(spWisp)));

// Keep clean, speck-free silhouette on pegasus_light & all 7 preserved Gothic Holy sprites (wings unfurl cleanly on attack strike!)
for (const name of ['cleric', 'lancer_light', 'mage_light', 'paladin', 'pegasus_light', 'valkyrie', 'wisp_cherub']) {
  const sp = PNG.sync.read(fs.readFileSync(path.join(BACKUP_DIR, '생물_스탠딩', `${name}.png`)));
  harmonizeHolySilverGoldInPlace(sp);
  fs.writeFileSync(path.join(DIR_STAND, `${name}.png`), PNG.sync.write(sp));
}

// ============================================================================
// STEP 3: FLAWLESS 32-FRAME & 3-FRAME MOTION SHEETS (ZERO DUPLICATES, NATURAL BACK-FALL & QUADRUPED CROUCH-FALL!)
// ============================================================================

function renderArticulatedPose(dst, cellOx, cellOy, cellW, sprite, pose) {
  const {
    footX = 78,
    footY = 87,
    dx = 0,
    dy = 0,
    torsoLift = 0,
    weaponSwingY = 0,
    wingFlapY = 0,
    wingMode = 'none',
    shearX = 0,
    scaleY = 1.0,
    angleDeg = 0, // POSITIVE angleDeg = tilts BACKWARD onto back (head goes left, feet go right, matching all game units!)
    snapToGround = false,
    brighten = 1.0,
    glowCore = 0,
  } = pose;

  const sw = sprite.width, sh = sprite.height;

  if (Math.abs(angleDeg) > 0.5) {
    // Positive angleDeg tilts top of head LEFT (-x) and DOWN (+y): backward collapse onto back!
    const rad = (angleDeg * Math.PI) / 180;
    const cosA = Math.cos(rad), sinA = Math.sin(rad);
    const pivX = sw * 0.5, pivY = sh * 0.72;

    const tmp = [];
    let maxRotY = -999;
    const bound = Math.ceil(Math.max(sw, sh) * 1.45);
    for (let ry = -bound; ry <= bound; ry++) {
      for (let rx = -bound; rx <= bound; rx++) {
        // Forward rotation: rx = sx'*cos - sy'*sin => when sy'<0 (head) and sin<0? Wait:
        // Let's verify explicitly! At head: sy_rel < 0 (above pivot). We want head to move LEFT (rx < 0) and DOWN (ry -> 0).
        // If rx = sx_rel * cosA + sy_rel * sinA, then for sy_rel = -20 and sinA > 0 (angleDeg > 0): rx = -20 * sinA < 0 (HEAD MOVES LEFT!).
        // And ry = -sx_rel * sinA + sy_rel * cosA -> at angleDeg = 85° (cosA ~ 0.08, sinA ~ 1):
        // Back of head (sx_rel < 0) has ry = -(-5)*1 + (-20)*0.08 > 0 (back touches ground, face looks UP at sky!).
        // Inverse of [rx = sx'*cos + sy'*sin, ry = -sx'*sin + sy'*cos] is:
        // sx' = rx * cos - ry * sin
        // sy' = rx * sin + ry * cos
        const sx = Math.round(pivX + rx * cosA - ry * sinA);
        const sy = Math.round(pivY + rx * sinA + ry * cosA);
        if (sx < 0 || sy < 0 || sx >= sw || sy >= sh) continue;
        const sk = (sy * sw + sx) * 4;
        if (sprite.data[sk + 3] < 128) continue;
        const wy = Math.round(footY - Math.round(sh * 0.28) + ry);
        if (wy > maxRotY) maxRotY = wy;
        tmp.push([rx, wy, sk]);
      }
    }
    const groundSnap = snapToGround ? (footY - maxRotY) : 0;
    for (const [rx, wy, sk] of tmp) {
      const tx = Math.round(footX + dx + rx);
      const ty = wy + dy + groundSnap;
      if (tx < 1 || ty < 1 || tx >= cellW - 1 || ty >= 95) continue;
      setPx(dst, cellOx + tx, cellOy + ty,
        clamp(Math.round(sprite.data[sk] * brighten)),
        clamp(Math.round(sprite.data[sk + 1] * brighten)),
        clamp(Math.round(sprite.data[sk + 2] * brighten)),
        255
      );
    }
    return;
  }

  const outH = Math.max(8, Math.round(sh * scaleY));
  const leftX = Math.round(footX - sw / 2) + dx;
  const baseTopY = footY - outH + dy;

  for (let dyRow = 0; dyRow < outH; dyRow++) {
    const sy = Math.min(sh - 1, Math.floor(dyRow / scaleY));
    const hNorm = 1 - dyRow / Math.max(1, outH - 1);
    const upperWeight = hNorm <= 0.22 ? 0 : Math.min(1, (hNorm - 0.22) / 0.48);
    const rowLift = Math.round(torsoLift * upperWeight);
    const rowShear = Math.round(shearX * Math.pow(hNorm, 0.85));

    for (let sx = 0; sx < sw; sx++) {
      const sk = (sy * sw + sx) * 4;
      if (sprite.data[sk + 3] < 128) continue;

      const xNorm = (sx - sw * 0.5) / (sw * 0.5);
      let partDy = 0;

      if (wingMode === 'symmetric') {
        const wingDist = Math.max(0, (Math.abs(xNorm) - 0.24) / 0.76);
        if (wingDist > 0 && hNorm > 0.16) {
          partDy += Math.round(wingFlapY * Math.pow(wingDist, 1.15));
        }
      } else if (wingMode === 'backwing') {
        const isBackWing = xNorm < -0.08 && hNorm > 0.28;
        const isFrontWing = xNorm > 0.26 && hNorm > 0.50;
        if (isBackWing) {
          partDy += Math.round(wingFlapY * Math.min(1, (-xNorm - 0.08) / 0.85));
        } else if (isFrontWing) {
          partDy += Math.round(wingFlapY * 0.85 * Math.min(1, (xNorm - 0.26) / 0.72));
        }
      }

      if (weaponSwingY !== 0 && xNorm > 0.20 && hNorm > 0.20) {
        partDy += Math.round(weaponSwingY * Math.min(1, (xNorm - 0.20) / 0.65));
      }

      const tx = leftX + sx + rowShear;
      const ty = baseTopY + dyRow + rowLift + partDy;
      if (tx < 1 || ty < 1 || tx >= cellW - 1 || ty >= 95) continue;

      let r = sprite.data[sk], g = sprite.data[sk + 1], b = sprite.data[sk + 2];
      let mult = brighten;
      if (glowCore > 0) {
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        if (lum > 155) mult += glowCore;
      }
      setPx(dst, cellOx + tx, cellOy + ty,
        clamp(Math.round(r * mult)),
        clamp(Math.round(g * mult)),
        clamp(Math.round(b * mult)),
        255
      );
      if (dyRow > 0 && upperWeight > 0 && upperWeight < 1) {
        const prevSy = Math.min(sh - 1, Math.floor((dyRow - 1) / scaleY));
        if (sprite.data[(prevSy * sw + sx) * 4 + 3] >= 128) {
          const aboveK = ((cellOy + ty - 1) * dst.width + (cellOx + tx)) * 4;
          if (dst.data[aboveK + 3] === 0) {
            setPx(dst, cellOx + tx, cellOy + ty - 1,
              clamp(Math.round(r * mult)),
              clamp(Math.round(g * mult)),
              clamp(Math.round(b * mult)),
              255
            );
          }
        }
      }
    }
  }
}

function drawHolySlashArc(png, ox, oy, cx, cy, radius, thickness, phase) {
  const obs = [18, 14, 28], gold = [232, 192, 92], silver = [248, 246, 236], white = [255, 255, 255];
  const angStart = -1.05 + phase * 0.12;
  const angEnd = 0.95 + phase * 0.10;
  for (let dy = -radius - 4; dy <= radius + 4; dy++) {
    for (let dx = -6; dx <= radius + 6; dx++) {
      const dist = Math.sqrt(dx * dx + (dy * 0.82) ** 2);
      const ang = Math.atan2(dy * 0.82, dx);
      if (ang < angStart || ang > angEnd) continue;
      const tNorm = 1 - Math.abs(ang - (angStart + angEnd) * 0.5) / ((angEnd - angStart) * 0.5);
      const curTh = thickness * tNorm;
      if (curTh < 0.7) continue;
      const diff = Math.abs(dist - radius);
      if (diff <= curTh * 0.45) setPx(png, ox + cx + dx, oy + cy + dy, ...(diff < 0.9 ? white : silver));
      else if (diff <= curTh * 0.88) setPx(png, ox + cx + dx, oy + cy + dy, ...gold);
      else if (diff <= curTh * 0.88 + 1.0 && phase < 3) blendPx(png, ox + cx + dx, oy + cy + dy, ...obs, 180);
    }
  }
  if (phase <= 2) {
    const sx = ox + cx + Math.round(radius), sy = oy + cy;
    for (let i = -4 + phase; i <= 4 - phase; i++) {
      setPx(png, sx + i, sy, ...(Math.abs(i) <= 1 ? white : gold));
      setPx(png, sx, sy + i, ...(Math.abs(i) <= 1 ? white : gold));
    }
  }
}

function drawHolyCannonBlast(png, ox, oy, mx, my, phase) {
  const white = [255, 255, 255], cream = [255, 244, 198], gold = [228, 182, 76], bronze = [148, 102, 34];
  const rBlast = [8, 11, 7, 4][phase];
  for (let dy = -rBlast; dy <= rBlast; dy++) {
    for (let dx = -rBlast; dx <= rBlast + 10 - phase * 2; dx++) {
      const d = Math.sqrt((dx * 0.72) ** 2 + dy * dy);
      if (d <= rBlast * 0.42) setPx(png, ox + mx + dx, oy + my + dy, ...white);
      else if (d <= rBlast * 0.72) setPx(png, ox + mx + dx, oy + my + dy, ...cream);
      else if (d <= rBlast) blendPx(png, ox + mx + dx, oy + my + dy, ...gold, 235);
    }
  }
  const bx = Math.min(148, mx + 10 + phase * 9);
  for (let dy = -6; dy <= 6; dy++) {
    const rw = Math.max(0, 6 - Math.abs(dy));
    for (let dx = -2; dx <= rw; dx++) {
      setPx(png, ox + bx + dx, oy + my + dy, ...(Math.abs(dy) <= 1 ? white : Math.abs(dy) <= 3 ? cream : gold));
    }
    if (phase <= 2 && Math.abs(dy) >= 2) {
      blendPx(png, ox + bx - 4, oy + my + dy, ...gold, 220);
      blendPx(png, ox + bx - 5, oy + my + dy, ...bronze, 160);
    }
  }
}

function drawWispHolyBeam(png, ox, oy, mx, my, phase) {
  const white = [255, 255, 255], cream = [255, 245, 198], gold = [232, 184, 76], deepGold = [164, 114, 34];
  const len = [26, 44, 52, 36][phase];
  const halfH = [5, 6, 5, 3][phase];
  for (let dx = 0; dx <= len; dx++) {
    if (mx + dx >= 153) break;
    const prog = dx / len;
    const taper = prog < 0.15 ? (0.5 + prog / 0.3) : prog > 0.70 ? (1 - (prog - 0.70) / 0.30) : 1.0;
    const h = Math.max(0, Math.round(halfH * taper));
    for (let dy = -h; dy <= h; dy++) {
      const ad = Math.abs(dy);
      const c = ad <= Math.floor(h * 0.35) ? white : ad <= Math.floor(h * 0.72) ? cream : ad < h ? gold : deepGold;
      setPx(png, ox + mx + dx, oy + my + dy, ...c);
    }
  }
  for (let i = -4; i <= 4; i++) {
    setPx(png, ox + mx + i, oy + my, ...white);
    setPx(png, ox + mx, oy + my + i, ...white);
  }
}

// 8 strictly distinct idle keyframes so EVERY consecutive frame transition (0->1..6->7) moves smoothly with 0 dead frames!
const GROUND_IDLE_8 = [
  { torsoLift:  0, weaponSwingY:  0, shearX: 0, wingFlapY:  2, glowCore: 0.00 },
  { torsoLift: -1, weaponSwingY:  0, shearX: 0, wingFlapY:  1, glowCore: 0.02 },
  { torsoLift: -1, weaponSwingY: -1, shearX: 0, wingFlapY:  0, glowCore: 0.04 },
  { torsoLift: -2, weaponSwingY: -1, shearX: 0, wingFlapY: -1, glowCore: 0.06 },
  { torsoLift: -2, weaponSwingY: -1, shearX: 1, wingFlapY: -2, glowCore: 0.08 },
  { torsoLift: -2, weaponSwingY: -2, shearX: 1, wingFlapY: -3, glowCore: 0.10 },
  { torsoLift: -3, weaponSwingY: -2, shearX: 1, wingFlapY: -4, glowCore: 0.12 },
  { torsoLift: -3, weaponSwingY: -3, shearX: 1, wingFlapY: -5, glowCore: 0.14 },
];

const FLOAT_IDLE_8 = [
  { dy:  0, wingFlapY:  5, weaponSwingY:  0, glowCore: 0.00 },
  { dy: -1, wingFlapY:  3, weaponSwingY:  0, glowCore: 0.02 },
  { dy: -1, wingFlapY:  1, weaponSwingY: -1, glowCore: 0.04 },
  { dy: -2, wingFlapY: -1, weaponSwingY: -1, glowCore: 0.06 },
  { dy: -3, wingFlapY: -3, weaponSwingY: -1, glowCore: 0.08 },
  { dy: -3, wingFlapY: -4, weaponSwingY: -2, glowCore: 0.10 },
  { dy: -4, wingFlapY: -5, weaponSwingY: -2, glowCore: 0.12 },
  { dy: -4, wingFlapY: -6, weaponSwingY: -3, glowCore: 0.14 },
];

function buildFull32MoveSheet(sprite, kind) {
  const sheet = new PNG({ width: 1280, height: 384 });
  const isFloat = (kind === 'griffin' || kind === 'wisp');
  const baseFootY = isFloat ? 81 : 87;
  const wingMode = kind === 'wisp' ? 'symmetric' : kind === 'griffin' ? 'backwing' : 'none';
  const cellPos = (f) => [(f % 8) * 160, Math.floor(f / 8) * 96];

  // 0..7: Seamless 8-step Idle (0 duplicate frames, 0px foot slip on ground units!)
  for (let f = 0; f < 8; f++) {
    const [ox, oy] = cellPos(f);
    if (isFloat) {
      const kf = FLOAT_IDLE_8[f];
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: baseFootY, dy: kf.dy, wingMode, wingFlapY: kf.wingFlapY,
        weaponSwingY: kf.weaponSwingY, glowCore: kf.glowCore,
      });
    } else {
      const kf = GROUND_IDLE_8[f];
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: 87, torsoLift: kf.torsoLift, weaponSwingY: kf.weaponSwingY,
        shearX: kf.shearX, glowCore: kf.glowCore,
      });
    }
  }

  // 8..12: Windup
  const windT = [0.2, 0.45, 0.72, 0.92, 1.0];
  for (let i = 0; i < 5; i++) {
    const [ox, oy] = cellPos(8 + i);
    const t = windT[i];
    if (isFloat) {
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: baseFootY, dx: -Math.round(t * 4), dy: -Math.round(t * 5),
        wingMode, wingFlapY: -Math.round(t * 6), shearX: -Math.round(t * 3),
        brighten: 1 + t * 0.05, glowCore: t * 0.18,
      });
    } else {
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: 87, dx: -Math.round(t * 4), torsoLift: Math.round(t * 2),
        weaponSwingY: -Math.round(t * 3), shearX: -Math.round(t * 3),
        brighten: 1 + t * 0.05, glowCore: t * 0.20,
      });
    }
  }

  // 13..15: Step Back
  const backDx = [5, 3, 1];
  for (let i = 0; i < 3; i++) {
    const [ox, oy] = cellPos(13 + i);
    renderArticulatedPose(sheet, ox, oy, 160, sprite, {
      footY: baseFootY, dx: backDx[i], shearX: Math.round(backDx[i] * 0.4),
    });
  }

  // 16..19: Strike + Holy VFX
  for (let i = 0; i < 4; i++) {
    const [ox, oy] = cellPos(16 + i);
    if (kind === 'griffin') {
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: baseFootY, dx: [7, 13, 10, 6][i], dy: [-2, 2, 1, -1][i],
        wingMode: 'backwing', wingFlapY: [4, 7, 5, 2][i], weaponSwingY: [2, 4, 3, 1][i],
        shearX: [4, 6, 4, 2][i], brighten: 1.06,
      });
      drawHolySlashArc(sheet, ox, oy, 98 + i * 2, 54, 20, 4.2, i);
      drawHolySlashArc(sheet, ox, oy, 104 + i * 2, 60, 16, 3.2, i);
    } else if (kind === 'squire_light') {
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: 87, dx: [6, 12, 9, 5][i], torsoLift: -1, weaponSwingY: [2, 3, 2, 1][i],
        shearX: [4, 6, 4, 2][i], brighten: 1.06,
      });
      drawHolySlashArc(sheet, ox, oy, 96 + i * 2, 56, 21, 4.5, i);
    } else if (kind === 'archer_light') {
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: 87, dx: [4, 1, 2, 3][i], weaponSwingY: [-1, -3, -2, -1][i],
        shearX: [2, -2, -1, 0][i], brighten: i <= 1 ? 1.10 : 1.04, glowCore: 0.25,
      });
      drawHolyCannonBlast(sheet, ox, oy, 107, 57, i);
    } else if (kind === 'wisp') {
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: baseFootY, dx: [3, 6, 5, 3][i], dy: -2, wingMode: 'symmetric',
        wingFlapY: [-4, 4, 3, 1][i], shearX: 3, brighten: 1.10, glowCore: 0.25,
      });
      drawWispHolyBeam(sheet, ox, oy, 96, 57, i);
    }
  }

  // 20..23: Hurt (positive angleDeg = natural backward recoil!)
  const hurtDx = [-3, -6, -9, -10];
  const hurtAng = [6, 12, 17, 19];
  for (let i = 0; i < 4; i++) {
    const [ox, oy] = cellPos(20 + i);
    renderArticulatedPose(sheet, ox, oy, 160, sprite, {
      footY: baseFootY, dx: hurtDx[i], angleDeg: hurtAng[i],
      snapToGround: !isFloat, brighten: 0.96,
    });
  }

  // 24..28: Fall
  if (kind === 'griffin') {
    // Quadruped winged beast collapse: drops out of the air, legs fold & body flattens onto ground with drooping wings!
    const gFoot = [83, 85, 87, 88, 88];
    const gScaleY = [0.92, 0.80, 0.68, 0.58, 0.54];
    const gFlap = [3, 7, 11, 14, 15];
    const gDx = [-3, -6, -9, -11, -12];
    for (let i = 0; i < 5; i++) {
      const [ox, oy] = cellPos(24 + i);
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: gFoot[i], dx: gDx[i], scaleY: gScaleY[i],
        wingMode: 'backwing', wingFlapY: gFlap[i], shearX: -i * 2,
        brighten: 1 - i * 0.05,
      });
    }
  } else {
    // Humanoid / Lantern backward collapse onto back (POSITIVE angleDeg: head left, back on ground, face/cannon facing sky/horizontal!)
    const fallAng = [20, 42, 66, 83, 88];
    const fallDx = [-4, -8, -12, -14, -15];
    for (let i = 0; i < 5; i++) {
      const [ox, oy] = cellPos(24 + i);
      const dim = kind === 'wisp' ? (1 - i * 0.12) : (1 - i * 0.04);
      renderArticulatedPose(sheet, ox, oy, 160, sprite, {
        footY: 87, dx: fallDx[i], angleDeg: fallAng[i],
        snapToGround: true, brighten: dim,
      });
    }
  }

  return sheet;
}

function upgradeExisting32MoveSheet(name, standSprite) {
  const mv = PNG.sync.read(fs.readFileSync(path.join(BACKUP_DIR, '생물_전투모션', `${name}_moves.png`)));
  harmonizeHolySilverGoldInPlace(mv);

  // Clear Row 0 (frames 0..7) and rebuild seamless 8-frame articulated idle with ZERO duplicate frames!
  for (let y = 0; y < 96; y++) {
    for (let x = 0; x < 1280; x++) {
      const k = (y * 1280 + x) * 4;
      mv.data[k] = 0; mv.data[k + 1] = 0; mv.data[k + 2] = 0; mv.data[k + 3] = 0;
    }
  }

  for (let f = 0; f < 8; f++) {
    const ox = f * 160, oy = 0;
    if (name === 'wisp_cherub') {
      const kf = FLOAT_IDLE_8[f];
      renderArticulatedPose(mv, ox, oy, 160, standSprite, {
        footY: 84, dy: kf.dy, wingMode: 'symmetric', wingFlapY: kf.wingFlapY,
        weaponSwingY: kf.weaponSwingY, glowCore: kf.glowCore,
      });
    } else if (name === 'valkyrie' || name === 'pegasus_light') {
      const kf = GROUND_IDLE_8[f];
      renderArticulatedPose(mv, ox, oy, 160, standSprite, {
        footY: 87, torsoLift: kf.torsoLift, wingMode: 'backwing', wingFlapY: kf.wingFlapY,
        weaponSwingY: kf.weaponSwingY, shearX: kf.shearX, glowCore: kf.glowCore,
      });
    } else {
      const kf = GROUND_IDLE_8[f];
      renderArticulatedPose(mv, ox, oy, 160, standSprite, {
        footY: 87, torsoLift: kf.torsoLift, weaponSwingY: kf.weaponSwingY,
        shearX: kf.shearX, glowCore: kf.glowCore,
      });
    }
  }

  // Monotonic ground settlement on Fall frames (24..28)
  let prevCy = -1;
  for (let f = 24; f <= 28; f++) {
    const ox = (f % 8) * 160, oy = Math.floor(f / 8) * 96;
    let maxY = 0, sy = 0, cnt = 0;
    const cellBuf = Buffer.alloc(160 * 96 * 4);
    for (let y = 0; y < 96; y++) {
      for (let x = 0; x < 160; x++) {
        const sk = ((oy + y) * 1280 + (ox + x)) * 4;
        const dk = (y * 160 + x) * 4;
        cellBuf[dk] = mv.data[sk]; cellBuf[dk+1] = mv.data[sk+1];
        cellBuf[dk+2] = mv.data[sk+2]; cellBuf[dk+3] = mv.data[sk+3];
        if (mv.data[sk + 3] > 20) { if (y > maxY) maxY = y; sy += y; cnt++; }
        mv.data[sk] = 0; mv.data[sk+1] = 0; mv.data[sk+2] = 0; mv.data[sk+3] = 0;
      }
    }
    if (!cnt) continue;
    const targetFoot = f >= 26 ? 87 : Math.max(maxY, 87);
    let shiftY = targetFoot - maxY;
    const newCy = (sy / cnt) + shiftY;
    if (prevCy > 0 && newCy < prevCy) shiftY += Math.ceil(prevCy - newCy);
    if (maxY + shiftY > 93) shiftY = 93 - maxY;

    let finalSy = 0, finalCnt = 0;
    for (let y = 0; y < 96; y++) {
      const ny = y + shiftY;
      if (ny < 0 || ny >= 96) continue;
      for (let x = 0; x < 160; x++) {
        const dk = (y * 160 + x) * 4;
        if (cellBuf[dk + 3] === 0) continue;
        const sk = ((oy + ny) * 1280 + (ox + x)) * 4;
        mv.data[sk] = cellBuf[dk]; mv.data[sk+1] = cellBuf[dk+1];
        mv.data[sk+2] = cellBuf[dk+2]; mv.data[sk+3] = cellBuf[dk+3];
        finalSy += ny; finalCnt++;
      }
    }
    if (finalCnt) prevCy = finalSy / finalCnt;
  }
  return mv;
}

function buildBasic3FrameSheet(sprite, isFloat = false) {
  const sheet = new PNG({ width: 360, height: 92 });
  const fy = isFloat ? 78 : 84;
  renderArticulatedPose(sheet, 0, 0, 120, sprite, { footX: 60, footY: fy });
  renderArticulatedPose(sheet, 120, 0, 120, sprite, {
    footX: 60, footY: fy, dx: -3, dy: isFloat ? -3 : 0, torsoLift: isFloat ? 0 : 1, shearX: -3,
  });
  renderArticulatedPose(sheet, 240, 0, 120, sprite, {
    footX: 60, footY: fy, dx: 5, shearX: 5, weaponSwingY: 1, brighten: 1.06,
  });
  return sheet;
}

const fullRebuildMap = new Set(['griffin', 'squire_light', 'archer_light', 'wisp']);
const floatSet = new Set(['griffin', 'wisp', 'wisp_cherub']);
const allUnitNames = fs.readdirSync(DIR_STAND).filter(f => f.endsWith('.png')).sort().map(f => f.replace('.png', ''));

for (const name of allUnitNames) {
  const stand = PNG.sync.read(fs.readFileSync(path.join(DIR_STAND, `${name}.png`)));
  const mv = fullRebuildMap.has(name)
    ? buildFull32MoveSheet(stand, name)
    : upgradeExisting32MoveSheet(name, stand);
  const sh3 = buildBasic3FrameSheet(stand, floatSet.has(name));

  fs.writeFileSync(path.join(DIR_MOVES, `${name}_moves.png`), PNG.sync.write(mv));
  fs.writeFileSync(path.join(DIR_MOVES, `${name}.png`), PNG.sync.write(sh3));
}

console.log('Polished v2 of all 42 Light assets complete!');
