import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

const ARTIFACT_DIR = 'C:/Users/이승환/.gemini/antigravity/brain/f845f688-197a-4534-8f39-0dbca4f03f77';
const SCRATCH = path.join(ARTIFACT_DIR, 'scratch');
fs.mkdirSync(SCRATCH, { recursive: true });

const DIR_NPC = path.resolve('art_catalog/15_etc/NPC');
const DIR_SHOP = path.resolve('art_catalog/15_etc/상점_상품일러스트');
const DIR_UI = path.resolve('art_catalog/15_etc/전장타일_UI패널_버튼');

function hex(h, a = 255) {
  const c = h.replace('#', '');
  return [
    parseInt(c.slice(0, 2), 16),
    parseInt(c.slice(2, 4), 16),
    parseInt(c.slice(4, 6), 16),
    a,
  ];
}

function setPx(png, x, y, rgba) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const k = (y * png.width + x) * 4;
  png.data[k] = rgba[0];
  png.data[k + 1] = rgba[1];
  png.data[k + 2] = rgba[2];
  png.data[k + 3] = rgba[3];
}

function blendPx(png, x, y, rgba) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const k = (y * png.width + x) * 4;
  const sa = rgba[3] / 255;
  const da = png.data[k + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa <= 0) return;
  png.data[k] = Math.round((rgba[0] * sa + png.data[k] * da * (1 - sa)) / oa);
  png.data[k + 1] = Math.round((rgba[1] * sa + png.data[k + 1] * da * (1 - sa)) / oa);
  png.data[k + 2] = Math.round((rgba[2] * sa + png.data[k + 2] * da * (1 - sa)) / oa);
  png.data[k + 3] = Math.round(oa * 255);
}

// ============================================================================
// PART A: CHROMA-KEY PIXEL SPRITE EXTRACTOR (WITH CLUSTER DENOISING & CLEANUP)
// ============================================================================

function isPureChromaCore(r, g, b) {
  return r > 215 && b > 205 && g < 62 && Math.abs(r - b) < 48;
}

function isChromaFloodable(r, g, b) {
  if (r > 175 && b > 170 && g < 92 && (r + b - 2 * g) > 210 && (b - r) < 45) return true;
  if (r > 145 && b > 140 && g < 68 && Math.abs(r - b) < 38) return true;
  return false;
}

function despillEdge(r, g, b) {
  if (r > g + 28 && b > g + 28 && Math.abs(r - b) < 55) {
    const neutral = Math.round(g * 0.7 + Math.min(r, b) * 0.22);
    return [Math.min(r, neutral + 14), g, Math.min(b, neutral + 16)];
  }
  return [r, g, b];
}

/** Remove tiny disconnected floating pixel islands (< minPixels) */
function removeFloatingIslands(png, minPixels = 10) {
  const W = png.width, H = png.height;
  const vis = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      if (vis[idx] || png.data[idx * 4 + 3] === 0) continue;
      const comp = [idx];
      vis[idx] = 1;
      for (let i = 0; i < comp.length; i++) {
        const cur = comp[i];
        const cx = cur % W, cy = (cur - cx) / W;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const ni = ny * W + nx;
            if (!vis[ni] && png.data[ni * 4 + 3] > 0) {
              vis[ni] = 1;
              comp.push(ni);
            }
          }
        }
      }
      if (comp.length < minPixels) {
        for (const pi of comp) {
          png.data[pi * 4] = 0;
          png.data[pi * 4 + 1] = 0;
          png.data[pi * 4 + 2] = 0;
          png.data[pi * 4 + 3] = 0;
        }
      }
    }
  }
}

/** Clean isolated 1px salt-and-pepper noise inside flat surfaces while preserving intentional highlights & outlines */
function smoothIsolatedNoiseClusters(png) {
  const W = png.width, H = png.height;
  const copy = Buffer.from(png.data);
  const dist = (a, b) => Math.abs(copy[a] - copy[b]) + Math.abs(copy[a + 1] - copy[b + 1]) + Math.abs(copy[a + 2] - copy[b + 2]);

  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const k = (y * W + x) * 4;
      if (copy[k + 3] === 0) continue;
      // Preserve bright specular glints (eyes, lantern core, gem sparkles) and dark outlines
      const lum = copy[k] * 0.299 + copy[k + 1] * 0.587 + copy[k + 2] * 0.114;
      if (lum > 215 || lum < 35) continue;

      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      let opaqueN = 0, similarN = 0;
      const nIndices = [];
      for (const [dx, dy] of dirs) {
        const nk = ((y + dy) * W + (x + dx)) * 4;
        if (copy[nk + 3] > 0) {
          opaqueN++;
          nIndices.push(nk);
          if (dist(k, nk) < 55) similarN++;
        }
      }
      // If surrounded on all 4 sides and completely different from all 4 cardinal neighbors, snap to majority/closest neighbor
      if (opaqueN === 4 && similarN === 0) {
        // Check if at least 2 neighbors agree with each other
        for (let i = 0; i < 4; i++) {
          for (let j = i + 1; j < 4; j++) {
            if (dist(nIndices[i], nIndices[j]) < 36) {
              png.data[k] = copy[nIndices[i]];
              png.data[k + 1] = copy[nIndices[i] + 1];
              png.data[k + 2] = copy[nIndices[i] + 2];
              i = 4; break;
            }
          }
        }
      }
    }
  }
}

function extractRegionSprite(raw, rx0, ry0, rx1, ry1, opts) {
  const rw = rx1 - rx0;
  const rh = ry1 - ry0;
  const bg = new Uint8Array(rw * rh);
  const queue = new Int32Array(rw * rh);
  let head = 0, tail = 0;

  const trySeed = (lx, ly) => {
    if (lx < 0 || ly < 0 || lx >= rw || ly >= rh) return;
    const p = ly * rw + lx;
    if (bg[p]) return;
    const gi = ((ry0 + ly) * raw.width + (rx0 + lx)) * 4;
    if (isChromaFloodable(raw.data[gi], raw.data[gi + 1], raw.data[gi + 2])) {
      bg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < rw; x++) { trySeed(x, 0); trySeed(x, rh - 1); }
  for (let y = 0; y < rh; y++) { trySeed(0, y); trySeed(rw - 1, y); }

  for (let y = 2; y < rh - 2; y++) {
    for (let x = 2; x < rw - 2; x++) {
      const p = y * rw + x;
      if (bg[p]) continue;
      const gi = ((ry0 + y) * raw.width + (rx0 + x)) * 4;
      if (isPureChromaCore(raw.data[gi], raw.data[gi + 1], raw.data[gi + 2])) {
        const gi2 = ((ry0 + y) * raw.width + (rx0 + x + 1)) * 4;
        const gi3 = ((ry0 + y + 1) * raw.width + (rx0 + x)) * 4;
        if (
          isPureChromaCore(raw.data[gi2], raw.data[gi2 + 1], raw.data[gi2 + 2]) &&
          isPureChromaCore(raw.data[gi3], raw.data[gi3 + 1], raw.data[gi3 + 2])
        ) {
          bg[p] = 1;
          queue[tail++] = p;
        }
      }
    }
  }

  while (head < tail) {
    const p = queue[head++];
    const lx = p % rw;
    const ly = (p - lx) / rw;
    trySeed(lx + 1, ly);
    trySeed(lx - 1, ly);
    trySeed(lx, ly + 1);
    trySeed(lx, ly - 1);
  }

  let minX = rw, minY = rh, maxX = 0, maxY = 0;
  for (let y = 1; y < rh - 1; y++) {
    for (let x = 1; x < rw - 1; x++) {
      const p = y * rw + x;
      if (bg[p]) continue;
      let fgNeighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!bg[(y + dy) * rw + (x + dx)]) fgNeighbors++;
        }
      }
      if (fgNeighbors <= 2) { bg[p] = 1; continue; }
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const { targetH, canvasW, canvasH, quantStep = 12, cleanClusters = false } = opts;

  let drawW, drawH;
  if (canvasW && canvasH) {
    const maxInnerW = canvasW - 4;
    const maxInnerH = canvasH - 4;
    const scale = Math.max(cropW / maxInnerW, cropH / maxInnerH);
    drawW = Math.max(12, Math.round(cropW / scale));
    drawH = Math.max(12, Math.round(cropH / scale));
  } else {
    const scale = cropH / targetH;
    drawH = targetH;
    drawW = Math.max(12, Math.round(cropW / scale));
  }

  const outW = canvasW || (drawW + 2);
  const outH = canvasH || (drawH + 2);
  const offX = Math.floor((outW - drawW) / 2);
  const offY = Math.floor((outH - drawH) / 2);
  const scaleX = cropW / drawW;
  const scaleY = cropH / drawH;

  const out = new PNG({ width: outW, height: outH });

  for (let ty = 0; ty < drawH; ty++) {
    const sy0 = minY + Math.floor(ty * scaleY);
    const sy1 = Math.min(maxY, minY + Math.floor((ty + 1) * scaleY));
    const syMid = Math.min(maxY, Math.round(minY + (ty + 0.5) * scaleY));

    for (let tx = 0; tx < drawW; tx++) {
      const sx0 = minX + Math.floor(tx * scaleX);
      const sx1 = Math.min(maxX, minX + Math.floor((tx + 1) * scaleX));
      const sxMid = Math.min(maxX, Math.round(minX + (tx + 0.5) * scaleX));

      let fgCount = 0, total = 0;
      const step = Math.max(1, Math.floor(Math.min(scaleX, scaleY) / 3));
      for (let sy = sy0; sy <= sy1; sy += step) {
        for (let sx = sx0; sx <= sx1; sx += step) {
          total++;
          if (!bg[sy * rw + sx]) fgCount++;
        }
      }
      if (fgCount < total * 0.44) continue;

      let pickLx = sxMid, pickLy = syMid;
      if (bg[pickLy * rw + pickLx]) {
        outer: for (let sy = sy0; sy <= sy1; sy++) {
          for (let sx = sx0; sx <= sx1; sx++) {
            if (!bg[sy * rw + sx]) { pickLx = sx; pickLy = sy; break outer; }
          }
        }
      }

      const touchesBg = (fgCount < total * 0.92);
      const gi = ((ry0 + pickLy) * raw.width + (rx0 + pickLx)) * 4;
      let r = raw.data[gi], g = raw.data[gi + 1], b = raw.data[gi + 2];
      if (touchesBg) {
        [r, g, b] = despillEdge(r, g, b);
      }

      r = Math.min(255, Math.round(r / quantStep) * quantStep);
      g = Math.min(255, Math.round(g / quantStep) * quantStep);
      b = Math.min(255, Math.round(b / quantStep) * quantStep);

      setPx(out, offX + tx, offY + ty, [r, g, b, 255]);
    }
  }

  // Remove any tiny detached 1-6px floating specks (like detached tassel dot)
  removeFloatingIslands(out, 8);
  if (cleanClusters) {
    smoothIsolatedNoiseClusters(out);
  }

  // Crisp 1px dark obsidian (#120e1c) outer contour seal
  const snap = Buffer.from(out.data);
  for (let y = 1; y < out.height - 1; y++) {
    for (let x = 1; x < out.width - 1; x++) {
      const k = (y * out.width + x) * 4;
      if (snap[k + 3] === 0) continue;
      const onEdge =
        snap[((y - 1) * out.width + x) * 4 + 3] === 0 ||
        snap[((y + 1) * out.width + x) * 4 + 3] === 0 ||
        snap[(y * out.width + (x - 1)) * 4 + 3] === 0 ||
        snap[(y * out.width + (x + 1)) * 4 + 3] === 0;
      if (onEdge) {
        const lum = snap[k] * 0.299 + snap[k + 1] * 0.587 + snap[k + 2] * 0.114;
        if (lum < 140) {
          out.data[k] = 18; out.data[k + 1] = 14; out.data[k + 2] = 28;
        } else {
          out.data[k] = Math.round(snap[k] * 0.36);
          out.data[k + 1] = Math.round(snap[k + 1] * 0.36);
          out.data[k + 2] = Math.round(snap[k + 2] * 0.42);
        }
      }
    }
  }

  if (!canvasW) return trimPng(out);
  return out;
}

function trimPng(png) {
  let x0 = png.width, y0 = png.height, x1 = 0, y1 = 0;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (png.data[(y * png.width + x) * 4 + 3] > 20) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0) return png;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const res = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sk = ((y0 + y) * png.width + (x0 + x)) * 4;
      const dk = (y * w + x) * 4;
      res.data[dk] = png.data[sk];
      res.data[dk + 1] = png.data[sk + 1];
      res.data[dk + 2] = png.data[sk + 2];
      res.data[dk + 3] = png.data[sk + 3];
    }
  }
  return res;
}

/** Stamps a crisp 3x3 cross sparkle glint (center white, 4 arms gold/cyan) without overflowing transparency */
function stampSparkle(png, cx, cy, coreHex = '#ffffff', armHex = '#fff0b8') {
  setPx(png, cx, cy, hex(coreHex));
  const arm = hex(armHex, 235);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    blendPx(png, cx + dx, cy + dy, arm);
  }
}

// 1. Extract & Polish Merchant NPC (56px standard SD chibi height)
{
  const raw = jpeg.decode(fs.readFileSync(path.join(ARTIFACT_DIR, 'wandering_merchant_sprite_1797841102810.jpg')), { useTArray: true });
  const merchantPng = extractRegionSprite(raw, 0, 0, raw.width, raw.height, {
    targetH: 56,
    quantStep: 14,
    cleanClusters: true,
  });

  // Boost soul-lantern flame core & eye catchlights so the sprite pops with life at 1x-4x!
  for (let y = 10; y < merchantPng.height - 8; y++) {
    for (let x = 10; x < merchantPng.width - 2; x++) {
      const k = (y * merchantPng.width + x) * 4;
      if (merchantPng.data[k + 3] === 0) continue;
      const r = merchantPng.data[k], g = merchantPng.data[k + 1], b = merchantPng.data[k + 2];
      // Lantern cyan-gold soul glass boost (right side x > width*0.68)
      if (x > merchantPng.width * 0.68 && g > 175 && b > 145) {
        merchantPng.data[k] = Math.min(255, r + 24);
        merchantPng.data[k + 1] = Math.min(255, g + 28);
        merchantPng.data[k + 2] = Math.min(255, b + 24);
      }
    }
  }

  fs.writeFileSync(path.join(DIR_NPC, 'merchant.png'), PNG.sync.write(merchantPng));
  console.log(`Wrote NPC/merchant.png: ${merchantPng.width}x${merchantPng.height}`);
}

// 2. Extract 6 Shop Treasure Illustrations (64x64 HD-2D crisp pixel art + tier sparkles)
{
  const raw4 = jpeg.decode(fs.readFileSync(path.join(ARTIFACT_DIR, 'dark_fantasy_treasure_icons_sheet_1797841096231.jpg')), { useTArray: true });
  const hw = Math.floor(raw4.width / 2), hh = Math.floor(raw4.height / 2);
  const quads = [
    ['shop_gem1.png', 0, 0, hw, hh],
    ['shop_gem2.png', hw, 0, raw4.width, hh],
    ['shop_gem3.png', 0, hh, hw, raw4.height],
    ['shop_gold.png', hw, hh, raw4.width, raw4.height],
  ];
  for (const [name, x0, y0, x1, y1] of quads) {
    const p = extractRegionSprite(raw4, x0, y0, x1, y1, { canvasW: 64, canvasH: 64, quantStep: 10 });
    if (name === 'shop_gem3.png') {
      // Grand relic hoard gets extra celestial diamond sparkles to distinguish tier-3 prestige instantly!
      stampSparkle(p, 21, 18, '#ffffff', '#c4f9ee');
      stampSparkle(p, 37, 15, '#ffffff', '#ffe89e');
      stampSparkle(p, 46, 25, '#ffffff', '#c4f9ee');
    } else if (name === 'shop_gem2.png') {
      stampSparkle(p, 25, 24, '#ffffff', '#c4f9ee');
    } else if (name === 'shop_gem1.png') {
      setPx(p, 33, 12, hex('#ffffff'));
    } else if (name === 'shop_gold.png') {
      stampSparkle(p, 29, 13, '#ffffff', '#fff0a8');
    }
    fs.writeFileSync(path.join(DIR_SHOP, name), PNG.sync.write(p));
    console.log(`Wrote 상점_상품일러스트/${name}: ${p.width}x${p.height}`);
  }

  const raw2 = jpeg.decode(fs.readFileSync(path.join(ARTIFACT_DIR, 'shop_icons_giftbox_medallion_1797841096998.jpg')), { useTArray: true });
  const midX = Math.floor(raw2.width / 2);
  const pairs = [
    ['shop_gift.png', 0, 0, midX, raw2.height],
    ['shop_pass.png', midX, 0, raw2.width, raw2.height],
  ];
  for (const [name, x0, y0, x1, y1] of pairs) {
    const p = extractRegionSprite(raw2, x0, y0, x1, y1, { canvasW: 64, canvasH: 64, quantStep: 10 });
    if (name === 'shop_pass.png') {
      stampSparkle(p, 30, 27, '#ffffff', '#c4f9ee');
    }
    fs.writeFileSync(path.join(DIR_SHOP, name), PNG.sync.write(p));
    console.log(`Wrote 상점_상품일러스트/${name}: ${p.width}x${p.height}`);
  }
}

// ============================================================================
// PART B: TACTICAL BATTLEFIELD TILES (FIXED EXACT 2:1 DIAMOND!), PANELS & BRICK
// ============================================================================

/**
 * Exact 68x34 Isometric 2:1 Diamond Slab:
 * Center = (33.5, 16.5).
 * At West/East vertices (x=2, x=65; y=16.5): dx = 31.5, dy = 0 -> iso = dx*0.5 + dy = 15.75!
 * At North/South vertices (x=33.5; y=1, y=32): dx = 0, dy = 15.5 -> iso = 15.5!
 * So maxIso = 15.75 (upper) / 16.25 (lower 1px stone slab thickness lip)!
 */
function buildIsoTile(theme) {
  const W = 68, H = 34;
  const png = new PNG({ width: W, height: H });
  const cx = 33.5, cy = 16.5;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - cy);
      const iso = dx * 0.5 + dy;
      const isLower = y > cy;
      const maxIso = isLower ? 16.25 : 15.75;
      if (iso > maxIso) continue;

      const edgeDist = maxIso - iso; // 0 at outer contour, ~15.75 at center
      const isNorthWest = (x < cx && y <= cy);
      const isNorth = y <= cy;

      if (edgeDist < 0.65) {
        // Crisp 1px dark obsidian outer outline
        setPx(png, x, y, theme.obs);
      } else if (isLower && edgeDist < 1.35) {
        // 1px stone slab under-bevel lip on south-west & south-east faces
        setPx(png, x, y, theme.lip);
      } else if (edgeDist < 2.05) {
        // Primary metallic/runic beveled rim (top-left lit)
        const c = isNorthWest ? theme.rimSpec : isNorth ? theme.rimHi : (x < cx ? theme.rimMid : theme.rimLo);
        setPx(png, x, y, c);
      } else if (edgeDist < 2.75) {
        // Crisp inner obsidian bevel groove
        setPx(png, x, y, theme.groove);
      } else {
        // Translucent dark-slate sanctuary interior
        setPx(png, x, y, theme.fill);

        // Subtle stone texture dots
        if (((x + y * 2) % 7 === 0) && edgeDist > 3.6) {
          blendPx(png, x, y, theme.grain);
        }

        // Inner runic diamond frame line at edgeDist ~ 4.4..5.05
        if (edgeDist >= 4.35 && edgeDist < 5.05) {
          blendPx(png, x, y, theme.runeLine);
        }

        // 4 diagonal & cardinal rune bridge ticks between outer groove and inner diamond
        if (edgeDist >= 2.8 && edgeDist < 4.35 && (dx < 1.1 || dy < 0.7)) {
          blendPx(png, x, y, theme.runeBright);
        }

        // Subtle central summoning sigil ring (iso ~ 3.0..3.7) & center spark
        if (iso >= 3.0 && iso <= 3.7) {
          blendPx(png, x, y, theme.runeCenter);
        } else if (iso <= 0.85) {
          blendPx(png, x, y, theme.runeBright);
        }
      }
    }
  }

  // 4 Cardinal Jeweled Rune Finials at exact diamond tips:
  // North tip (33..34, 1..3), South tip (33..34, 30..32)
  const stampNorthSouth = (vy, dir) => {
    setPx(png, 33, vy, theme.obs); setPx(png, 34, vy, theme.obs);
    setPx(png, 32, vy + dir, theme.obs); setPx(png, 35, vy + dir, theme.obs);
    setPx(png, 33, vy + dir, theme.gemSpec); setPx(png, 34, vy + dir, theme.gemCore);
    setPx(png, 33, vy + 2 * dir, theme.rimHi); setPx(png, 34, vy + 2 * dir, theme.rimMid);
  };
  stampNorthSouth(1, 1);
  stampNorthSouth(32, -1);

  // West tip (2..5, 16..17), East tip (62..65, 16..17)
  const stampWestEast = (vx, dir) => {
    setPx(png, vx, 16, theme.obs); setPx(png, vx, 17, theme.obs);
    setPx(png, vx + dir, 15, theme.obs); setPx(png, vx + dir, 18, theme.obs);
    setPx(png, vx + dir, 16, theme.gemSpec); setPx(png, vx + dir, 17, theme.gemCore);
    setPx(png, vx + 2 * dir, 16, theme.gemCore); setPx(png, vx + 2 * dir, 17, theme.rimHi);
    setPx(png, vx + 3 * dir, 16, theme.groove); setPx(png, vx + 3 * dir, 17, theme.groove);
  };
  stampWestEast(2, 1);
  stampWestEast(65, -1);

  return png;
}

const TILE_ME_THEME = {
  obs: hex('#0b0814', 248),
  lip: hex('#3d290c', 245),
  rimSpec: hex('#fff3c8', 255),
  rimHi: hex('#f3dc99', 255),
  rimMid: hex('#c89d46', 255),
  rimLo: hex('#8a621c', 255),
  groove: hex('#161224', 235),
  fill: hex('#161428', 155),
  grain: hex('#2a2442', 95),
  runeLine: hex('#f3dc99', 135),
  runeBright: hex('#ffe9ad', 195),
  runeCenter: hex('#d6a84e', 115),
  gemSpec: hex('#ffffff', 255),
  gemCore: hex('#ffd978', 255),
};

const TILE_FOE_THEME = {
  obs: hex('#070b14', 248),
  lip: hex('#0d3238', 245),
  rimSpec: hex('#dcfff9', 255),
  rimHi: hex('#8ef2e2', 255),
  rimMid: hex('#43cbb8', 255),
  rimLo: hex('#1d7570', 255),
  groove: hex('#0c1a26', 235),
  fill: hex('#0d1c2a', 160),
  grain: hex('#183347', 95),
  runeLine: hex('#6ce8d6', 140),
  runeBright: hex('#c4f9ee', 200),
  runeCenter: hex('#43cbb8', 120),
  gemSpec: hex('#ffffff', 255),
  gemCore: hex('#5ef2de', 255),
};

const tileMe = buildIsoTile(TILE_ME_THEME);
const tileFoe = buildIsoTile(TILE_FOE_THEME);
fs.writeFileSync(path.join(DIR_UI, 'tile_me.png'), PNG.sync.write(tileMe));
fs.writeFileSync(path.join(DIR_UI, 'tile_foe.png'), PNG.sync.write(tileFoe));
console.log('Re-wrote fixed 2:1 diamond tile_me.png & tile_foe.png');

// ============================================================================
// PART C: RE-RENDER VERIFICATION CONTACT SHEETS
// ============================================================================

function blitScaled(dst, src, ox, oy, scale) {
  const dw = Math.round(src.width * scale), dh = Math.round(src.height * scale);
  for (let dy = 0; dy < dh; dy++) {
    const sy = Math.min(src.height - 1, Math.floor(dy / scale));
    for (let dx = 0; dx < dw; dx++) {
      const sx = Math.min(src.width - 1, Math.floor(dx / scale));
      const sk = (sy * src.width + sx) * 4;
      const a = src.data[sk + 3] / 255;
      if (a <= 0) continue;
      const tx = ox + dx, ty = oy + dy;
      if (tx < 0 || ty < 0 || tx >= dst.width || ty >= dst.height) continue;
      const dk = (ty * dst.width + tx) * 4;
      dst.data[dk] = Math.round(src.data[sk] * a + dst.data[dk] * (1 - a));
      dst.data[dk + 1] = Math.round(src.data[sk + 1] * a + dst.data[dk + 1] * (1 - a));
      dst.data[dk + 2] = Math.round(src.data[sk + 2] * a + dst.data[dk + 2] * (1 - a));
    }
  }
}

function newChecker(w, h) {
  const s = new PNG({ width: w, height: h });
  for (let i = 0; i < s.data.length; i += 4) {
    const px = (i / 4) % w, py = Math.floor((i / 4) / w);
    const chk = (((px >> 3) + (py >> 3)) & 1) ? 8 : 0;
    s.data[i] = 20 + chk; s.data[i + 1] = 18 + chk; s.data[i + 2] = 32 + chk; s.data[i + 3] = 255;
  }
  return s;
}

{
  const s = newChecker(1180, 300);
  const refs = [
    path.join(DIR_NPC, 'merchant.png'),
    'public/assets/sprites/kain.png',
    'public/assets/sprites/sera.png',
    'public/assets/sprites/nox.png',
    'public/assets/sprites/mercenary.png',
    'public/assets/sprites/leon.png',
  ];
  const baseLineY = 265;
  refs.forEach((p, idx) => {
    const png = PNG.sync.read(fs.readFileSync(p));
    const dw = png.width * 4, dh = png.height * 4;
    const cx = idx * 195 + Math.floor((195 - dw) / 2);
    blitScaled(s, png, cx, baseLineY - dh, 4);
  });
  fs.writeFileSync(path.join(SCRATCH, 'verify_1_npc_shop.png'), PNG.sync.write(s));
}

{
  const s = newChecker(1120, 480);
  const shopNames = ['shop_gift.png', 'shop_gem1.png', 'shop_gem2.png', 'shop_gem3.png', 'shop_pass.png', 'shop_gold.png'];
  shopNames.forEach((name, idx) => {
    const png = PNG.sync.read(fs.readFileSync(path.join(DIR_SHOP, name)));
    const col = idx % 4, row = Math.floor(idx / 4);
    blitScaled(s, png, 25 + col * 240, 25 + row * 225, 3);
  });
  const packStar = PNG.sync.read(fs.readFileSync('public/assets/ui/pack_star.png'));
  blitScaled(s, packStar, 25 + 2 * 240, 235, 1.5);
  fs.writeFileSync(path.join(SCRATCH, 'verify_2_shop.png'), PNG.sync.write(s));
}

{
  const s = newChecker(1080, 220);
  blitScaled(s, tileMe, 24, 35, 4);
  blitScaled(s, tileFoe, 325, 35, 4);
  // True 2x2 isometric board diamond tessellation at 3x scale! (halfW = 34*3 = 102, halfH = 17*3 = 51)
  blitScaled(s, tileFoe, 760, 12, 3);
  blitScaled(s, tileFoe, 862, 63, 3);
  blitScaled(s, tileMe, 658, 63, 3);
  blitScaled(s, tileMe, 760, 114, 3);
  fs.writeFileSync(path.join(SCRATCH, 'verify_3_tiles_fixed.png'), PNG.sync.write(s));
}
console.log('Re-verification sheets generated!');
