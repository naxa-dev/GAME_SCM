#!/usr/bin/env node
/**
 * Remasters all 57 icons in art_catalog/12_아이콘/ into unified HD-2D dark-fantasy pixel art,
 * applies them to public/assets/, and generates side-by-side contact sheets for visual QA.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { PALETTES, SKILL_ICON_SPECS } from './iconData_skills.mjs';
import { UI_PALETTES, UI_ICON_SPECS, FACTION_SPECS } from './iconData_ui.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ICON_CAT_DIR = path.join(ROOT_DIR, 'art_catalog', '12_아이콘');

function hexToRgba(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
    255,
  ];
}

function setPx(png, x, y, rgba) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const i = (y * png.width + x) * 4;
  png.data[i] = rgba[0];
  png.data[i + 1] = rgba[1];
  png.data[i + 2] = rgba[2];
  png.data[i + 3] = rgba[3];
}

function getAlpha(png, x, y) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return 0;
  return png.data[(y * png.width + x) * 4 + 3];
}

/**
 * Renders an 18x18 core matrix inside a 20x20 PNG and seals a crisp 1px obsidian outline
 * around all exterior edges (including diagonal bridge corners where needed).
 */
function render20x20Icon(spec) {
  const pal = PALETTES[spec.pal];
  if (!pal) throw new Error(`Missing palette ${spec.pal}`);
  const png = new PNG({ width: 20, height: 20 });
  if (spec.rows.length !== 18) {
    throw new Error(`Expected 18 rows, got ${spec.rows.length}`);
  }
  for (let y = 0; y < 18; y++) {
    const row = spec.rows[y];
    if (row.length !== 18) {
      throw new Error(`Row ${y} length ${row.length} !== 18: "${row}"`);
    }
    for (let x = 0; x < 18; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const hex = pal[ch];
      if (!hex) throw new Error(`Unknown color key '${ch}' in palette ${spec.pal}`);
      setPx(png, x + 1, y + 1, hexToRgba(hex));
    }
  }

  // Snapshot core mask and seal full 8-connected 1px obsidian outline around all silhouettes
  // so fine tips/diagonals (light, freeze, sleep, thorns) have rock-solid outer borders
  const core = new Uint8Array(400);
  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
      if (getAlpha(png, x, y) > 0) core[y * 20 + x] = 1;
    }
  }
  const outlineRgba = hexToRgba(pal.O);
  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
      if (core[y * 20 + x]) continue;
      let touch = false;
      for (let dy = -1; dy <= 1 && !touch; dy++) {
        for (let dx = -1; dx <= 1 && !touch; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < 20 && ny < 20 && core[ny * 20 + nx]) {
            touch = true;
          }
        }
      }
      if (touch) {
        setPx(png, x, y, outlineRgba);
      }
    }
  }
  return png;
}

/**
 * Renders exact-dimension UI icon matrix (already includes explicit `O` outline).
 */
function renderUiIcon(name, spec) {
  const pal = UI_PALETTES[spec.pal];
  if (!pal) throw new Error(`Missing UI palette ${spec.pal} for ${name}`);
  const png = new PNG({ width: spec.w, height: spec.h });
  if (spec.rows.length !== spec.h) {
    throw new Error(`${name}: expected ${spec.h} rows, got ${spec.rows.length}`);
  }
  for (let y = 0; y < spec.h; y++) {
    const row = spec.rows[y];
    if (row.length !== spec.w) {
      throw new Error(`${name} row ${y}: length ${row.length} !== ${spec.w}: "${row}"`);
    }
    for (let x = 0; x < spec.w; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const hex = pal[ch];
      if (!hex) throw new Error(`${name}: unknown key '${ch}' in ${spec.pal}`);
      setPx(png, x, y, hexToRgba(hex));
    }
  }
  // Ensure any exposed non-outline edge pixel gets sealed if touching transparent pixel
  const filled = new Uint8Array(spec.w * spec.h);
  const isOut = new Uint8Array(spec.w * spec.h);
  for (let y = 0; y < spec.h; y++) {
    for (let x = 0; x < spec.w; x++) {
      const ch = spec.rows[y][x];
      if (ch !== '.') filled[y * spec.w + x] = 1;
      if (ch === 'O') isOut[y * spec.w + x] = 1;
    }
  }
  const outRgba = hexToRgba(pal.O);
  for (let y = 0; y < spec.h; y++) {
    for (let x = 0; x < spec.w; x++) {
      if (filled[y * spec.w + x]) continue;
      const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
      for (const [dx, dy] of dirs) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < spec.w && ny < spec.h) {
          if (filled[ny * spec.w + nx] && !isOut[ny * spec.w + nx]) {
            setPx(png, x, y, outRgba);
            break;
          }
        }
      }
    }
  }
  return png;
}

/**
 * Renders a 57x57 HD-2D Faction Medallion on a crisp 29x29 pixel-art grid scaled cleanly
 * into 57x57 (each logical pixel = 2x2, centered on 57x57 with exact symmetry) plus
 * native 1px specular & obsidian detailing so both 57px and 18px downscales look razor-sharp.
 */
function renderFactionMedallion(name, spec) {
  const G = 29;
  const grid = Array.from({ length: G }, () => Array(G).fill(null));
  const cx = 14, cy = 14;
  const obs = '#0a0812';
  const [rSpec, rMid, rShade, rDeep] = spec.ring;
  const [bgHi, bgMid, bgDeep] = spec.bg;

  // 1) Circular medallion frame & directional metallic bevel on 29x29 logical pixel grid
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 13.6) continue;

      // Directional lighting dot product from top-left (-0.7, -0.7)
      const len = Math.max(0.001, dist);
      const light = ((-dx / len) * 0.707 + (-dy / len) * 0.707);

      if (dist >= 12.55) {
        grid[y][x] = obs; // Outer 1-dot obsidian rim
      } else if (dist >= 10.35) {
        // Metallic bevel ring
        if (light > 0.52) grid[y][x] = rSpec;
        else if (light > 0.0) grid[y][x] = rMid;
        else if (light > -0.55) grid[y][x] = rShade;
        else grid[y][x] = rDeep;
      } else if (dist >= 9.35) {
        grid[y][x] = obs; // Inner bezel groove
      } else {
        // Inner sanctuary field with radial top-left glow
        const innerD = Math.sqrt((dx + 2.2) ** 2 + (dy + 2.2) ** 2);
        if (innerD < 4.8) grid[y][x] = bgHi;
        else if (innerD < 8.6) grid[y][x] = bgMid;
        else grid[y][x] = bgDeep;
      }
    }
  }

  // 4 cardinal metallic rivets on the bevel ring
  const rivets = [[14, 2, rSpec], [2, 14, rSpec], [26, 14, rMid], [14, 26, rShade]];
  for (const [rx, ry, rc] of rivets) {
    grid[ry][rx] = rc;
  }

  // 2) Overlay 21x21 central emblem (at offset 4,4) with automatic 1-dot dark drop-outline
  const em = spec.emblem;
  if (em.length !== 21) throw new Error(`${name}: emblem rows ${em.length} !== 21`);
  const emMask = Array.from({ length: G }, () => Array(G).fill(false));
  for (let ey = 0; ey < 21; ey++) {
    if (em[ey].length !== 21) throw new Error(`${name} row ${ey}: len ${em[ey].length} !== 21`);
    for (let ex = 0; ex < 21; ex++) {
      const ch = em[ey][ex];
      if (ch === '.') continue;
      const hex = spec.pal[ch];
      if (!hex) throw new Error(`${name}: missing emblem key '${ch}'`);
      emMask[ey + 4][ex + 4] = true;
      grid[ey + 4][ex + 4] = hex;
    }
  }
  // Crisp obsidian emblem outline inside the medallion field
  for (let y = 3; y < G - 3; y++) {
    for (let x = 3; x < G - 3; x++) {
      if (emMask[y][x]) continue;
      const dx = x - cx, dy = y - cy;
      if (Math.sqrt(dx * dx + dy * dy) >= 9.6) continue;
      if (emMask[y - 1][x] || emMask[y + 1][x] || emMask[y][x - 1] || emMask[y][x + 1]) {
        grid[y][x] = obs;
      }
    }
  }

  // 3) Map 29x29 logical pixels cleanly to 57x57 (outer pixels 0..28 -> 2px blocks, center aligned so 29*2-1 = 57)
  // Using coordinate mapping: gx = Math.min(28, Math.floor((px + (px >= 29 ? 1 : 0)) / 2)) makes exact symmetric 57px!
  const png = new PNG({ width: 57, height: 57 });
  const mapCoord = (p) => (p < 28 ? Math.floor(p / 2) : p === 28 ? 14 : Math.floor((p + 1) / 2));
  for (let py = 0; py < 57; py++) {
    const gy = mapCoord(py);
    for (let px = 0; px < 57; px++) {
      const gx = mapCoord(px);
      const hex = grid[gy][gx];
      if (!hex) continue;
      setPx(png, px, py, hexToRgba(hex));
    }
  }
  return png;
}

/**
 * Generates 20x20 inline SVG grid snippet for the 5 tactical keywords in src/art/pixelIcons.ts
 */
export function buildInline20x20GridsCode() {
  const names = ['artillery', 'flank', 'charge', 'root', 'deathrattle'];
  const out = {};
  for (const name of names) {
    const spec = SKILL_ICON_SPECS[name];
    const pal = PALETTES[spec.pal];
    const png = render20x20Icon(spec);
    // Reverse-map RGBA back to compact palette keys
    const rgbaToKey = new Map();
    const usedPal = {};
    let nextCode = 0;
    const keyChars = 'OABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijklmnpqrstuvwxyz';
    const rows = [];
    for (let y = 0; y < 20; y++) {
      let row = '';
      for (let x = 0; x < 20; x++) {
        const i = (y * 20 + x) * 4;
        if (png.data[i + 3] === 0) {
          row += '.';
          continue;
        }
        const hex = '#' + [png.data[i], png.data[i + 1], png.data[i + 2]]
          .map(v => v.toString(16).padStart(2, '0'))
          .join('');
        let k = rgbaToKey.get(hex);
        if (!k) {
          k = hex === pal.O.toLowerCase() ? 'O' : keyChars[++nextCode];
          rgbaToKey.set(hex, k);
          usedPal[k] = hex;
        }
        row += k;
      }
      rows.push(row);
    }
    out[name] = { pal: usedPal, rows };
  }
  return out;
}

function syncOnly12IconsToPublic() {
  const pubIcons = path.join(ROOT_DIR, 'public', 'assets', 'icons');
  const pubUi = path.join(ROOT_DIR, 'public', 'assets', 'ui');
  fs.mkdirSync(pubIcons, { recursive: true });
  fs.mkdirSync(pubUi, { recursive: true });

  let synced = 0;
  for (const f of fs.readdirSync(path.join(ICON_CAT_DIR, '스킬_스탯_속성_아이콘'))) {
    if (!f.endsWith('.png')) continue;
    fs.copyFileSync(path.join(ICON_CAT_DIR, '스킬_스탯_속성_아이콘', f), path.join(pubIcons, f));
    synced++;
  }
  for (const sub of ['소울젬_메뉴아이콘', '진영_종족_문장']) {
    for (const f of fs.readdirSync(path.join(ICON_CAT_DIR, sub))) {
      if (!f.endsWith('.png')) continue;
      fs.copyFileSync(path.join(ICON_CAT_DIR, sub, f), path.join(pubUi, f));
      synced++;
    }
  }
  console.log(`[remasterIcons] Synced ${synced} icons directly to public/assets/{icons,ui}/ (collision-free)`);
}

function main() {
  let count = 0;

  // 1) 42 Skill/Stat/Element 20x20 PNGs
  const skillDir = path.join(ICON_CAT_DIR, '스킬_스탯_속성_아이콘');
  const inlineSet = new Set(['artillery', 'flank', 'charge', 'root', 'deathrattle']);
  for (const [name, spec] of Object.entries(SKILL_ICON_SPECS)) {
    if (inlineSet.has(name)) continue;
    const png = render20x20Icon(spec);
    fs.writeFileSync(path.join(skillDir, `${name}.png`), PNG.sync.write(png));
    count++;
  }

  // 2) 8 Soul-Gem & Menu UI PNGs
  const uiDir = path.join(ICON_CAT_DIR, '소울젬_메뉴아이콘');
  for (const [name, spec] of Object.entries(UI_ICON_SPECS)) {
    const png = renderUiIcon(name, spec);
    fs.writeFileSync(path.join(uiDir, `${name}.png`), PNG.sync.write(png));
    count++;
  }

  // 3) 7 Faction Medallion 57x57 PNGs
  const facDir = path.join(ICON_CAT_DIR, '진영_종족_문장');
  for (const [name, spec] of Object.entries(FACTION_SPECS)) {
    const png = renderFactionMedallion(name, spec);
    fs.writeFileSync(path.join(facDir, `${name}.png`), PNG.sync.write(png));
    count++;
  }

  console.log(`[remasterIcons] Generated ${count} PNG icons in art_catalog/12_아이콘/`);
  syncOnly12IconsToPublic();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
