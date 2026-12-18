import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

const ARTIFACT_DIR = 'C:/Users/이승환/.gemini/antigravity/brain/7ee7ec3e-211e-4d56-ae1f-b03c51c2e3d7';
const SCRATCH_DIR = path.join(ARTIFACT_DIR, 'scratch');
fs.mkdirSync(SCRATCH_DIR, { recursive: true });

const NEW_SPRITES = [
  // 3 Playable Masters
  { name: 'kain',      file: 'kain_pixel_sprite_v2_1797554108421.jpg',                targetH: 54, lunge: 5, makeAlt: true },
  { name: 'sera',      file: 'sera_pixel_sprite_1797554096111.jpg',                   targetH: 56, lunge: 4, makeAlt: true },
  { name: 'nox',       file: 'nox_necromancer_sprite_v2_1797554114951.jpg',           targetH: 54, lunge: 4, makeAlt: true },

  // Fire / Inferno
  { name: 'imp',       file: 'flame_demon_imp_sprite_v2_1797554481248.jpg',           targetH: 44, lunge: 4 },
  { name: 'wolf',      file: 'flame_wolf_sprite_v2_1797558238839.jpg',                targetH: 46, lunge: 6 },
  { name: 'mage',      file: 'flame_witch_sprite_1797554450525.jpg',                  targetH: 54, lunge: 4 },
  { name: 'knight',    file: 'crimson_shield_knight_sprite_1797554451469.jpg',        targetH: 54, lunge: 5 },
  { name: 'phoenix',   file: 'phoenix_ignis_sprite_1797558213094.jpg',                targetH: 56, lunge: 6, float: true },

  // Water / Abyss
  { name: 'slime',     file: 'abyssal_water_slime_1797553362505.jpg',                 targetH: 42, lunge: 4 },
  { name: 'crab',      file: 'glacial_shield_crab_lowres_1797553464472.jpg',          targetH: 46, lunge: 4 },
  { name: 'siren',     file: 'frost_sea_siren_sprite_1797554570012.jpg',              targetH: 52, lunge: 4 },
  { name: 'glacier',   file: 'glacier_frost_golem_sprite_1797554628649.jpg',          targetH: 56, lunge: 5 },
  { name: 'lancer',    file: 'tidal_dragon_lancer_sprite_1797554566276.jpg',          targetH: 56, lunge: 5 },

  // Forest / Grove
  { name: 'sprout',    file: 'sylvan_sprout_treantling_sprite_46px_1797553460056.jpg',targetH: 46, lunge: 4 },
  { name: 'mushroom',  file: 'venom_spore_mushroom_chibi_v2_1797558241095.jpg',       targetH: 46, lunge: 4 },
  { name: 'archer',    file: 'elven_archer_sprite_v3_1797554622632.jpg',              targetH: 52, lunge: 4 },
  { name: 'golem',     file: 'stone_guardian_golem_sd_v3_1797554677147.jpg',          targetH: 56, lunge: 5 },
  { name: 'beast',     file: 'lord_of_beasts_sprite_v2_1797554655661.jpg',            targetH: 54, lunge: 5 },

  // Light / Heaven
  { name: 'wisp',      file: 'celestial_lantern_wisp_sprite_1797553374867.jpg',       targetH: 48, lunge: 3, float: true },
  { name: 'cleric',    file: 'gothic_temple_cleric_nun_sprite_1797554325929.jpg',     targetH: 50, lunge: 3 },
  { name: 'griffin',   file: 'holy_light_griffin_sprite_1797558211765.jpg',           targetH: 54, lunge: 5, float: true },
  { name: 'paladin',   file: 'holy_paladin_arthur_sprite_v2_1797554349425.jpg',       targetH: 52, lunge: 5 },
  { name: 'valkyrie',  file: 'battle_valkyrie_pixel_sprite_1797554328662.jpg',        targetH: 56, lunge: 5 },
  { name: 'seraph',    file: 'archangel_michael_boss_sprite_1797554334665.jpg',       targetH: 104, lunge: 7, isBoss: true },

  // Dark / Undead & Fallen
  { name: 'bat',       file: 'vampire_bat_sprite_1797558209678.jpg',                  targetH: 42, lunge: 5, float: true },
  { name: 'skeleton',  file: 'undead_skeleton_warrior_sprite_v3_1797554183170.jpg',   targetH: 48, lunge: 4 },
  { name: 'assassin',  file: 'shadow_assassin_sprite_v2_1797554172711.jpg',           targetH: 50, lunge: 6 },
  { name: 'vampire',   file: 'crimson_vampire_noble_sprite_final_1797554143319.jpg',  targetH: 54, lunge: 5 },
  { name: 'reaper',    file: 'soul_reaper_sprite_1797554143238.jpg',                  targetH: 56, lunge: 5 },
  { name: 'demon',     file: 'demon_overlord_lucifer_sprite_v2_1797554163166.jpg',    targetH: 104, lunge: 7, isBoss: true },
  { name: 'token',     file: 'undead_soul_wraith_token_1797553436469.jpg',            targetH: 44, lunge: 4, float: true },

  // Neutral / Wanderers
  { name: 'mercenary', file: 'wandering_sellsword_mercenary_lowres_1797554476791.jpg',targetH: 50, lunge: 5 },
  { name: 'captain',   file: 'veteran_iron_commander_sprite_1797554567330.jpg',       targetH: 56, lunge: 5 },

  // Stage Rivals
  { name: 'leon',      file: 'squire_knight_leon_sprite_1797554693107.jpg',           targetH: 52, lunge: 5 },
  { name: 'erin',      file: 'erin_grove_druid_warden_sprite_1797554630024.jpg',      targetH: 56, lunge: 5 },
  { name: 'chloe',     file: 'frostmancer_chloe_sprite_1797554695405.jpg',            targetH: 52, lunge: 4 },
  { name: 'gawain',    file: 'paladin_gawain_sprite_1797554703254.jpg',               targetH: 56, lunge: 5 },
  { name: 'morgan',    file: 'necromancer_morgan_sprite_1797554694563.jpg',           targetH: 56, lunge: 4 },
  { name: 'draco',     file: 'dragon_warlord_draco_sprite_52px_1797554746926.jpg',    targetH: 56, lunge: 6 },
  { name: 'twins',     file: 'twilight_twins_luna_sol_sprite_1797554730311.jpg',      targetH: 54, lunge: 5 },
];

function safeWriteSync(p, buf) {
  for (let attempt = 0; attempt < 6; attempt++) {
    try { fs.writeFileSync(p, buf); return; } catch (e) {
      if (attempt === 5) throw e;
      const t = Date.now(); while (Date.now() - t < 40) {}
    }
  }
}

function isMagentaKey(r, g, b) {
  if (r > 165 && b > 165 && g < 115 && (r + b - 2 * g) > 170) return true;
  if (r > 130 && b > 130 && g < 80 && Math.abs(r - b) < 55 && (r - g) > 75) return true;
  return false;
}

function despillMagenta(r, g, b) {
  // Neutralize slight pink anti-alias fringes on dark outlines
  if (r > g + 35 && b > g + 35 && b > 70) {
    const avg = Math.round((g + Math.min(r, b) * 0.35));
    return [Math.min(r, avg + 18), g, Math.min(b, avg + 18)];
  }
  return [r, g, b];
}

function extractCleanSpriteFromJpg(jpgPath, targetH) {
  const raw = jpeg.decode(fs.readFileSync(jpgPath), { useTArray: true });
  const { width: W, height: H, data } = raw;
  const mask = new Uint8Array(W * H); // 1 = opaque foreground

  for (let i = 0; i < W * H; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    mask[i] = isMagentaKey(r, g, b) ? 0 : 1;
  }

  // Remove isolated 1-2px JPEG noise specks in background
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      const idx = y * W + x;
      if (!mask[idx]) continue;
      let neighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (mask[(y + dy) * W + (x + dx)]) neighbors++;
        }
      }
      if (neighbors <= 2) { mask[idx] = 0; continue; }
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const scale = cropH / targetH;
  const targetW = Math.max(16, Math.round(cropW / scale));

  // Block-center majority/median-style crisp pixel sampling
  const out = new PNG({ width: targetW + 2, height: targetH + 2 });
  for (let ty = 0; ty < targetH; ty++) {
    const sy0 = minY + Math.floor(ty * scale);
    const sy1 = Math.min(maxY, minY + Math.floor((ty + 1) * scale));
    const syMid = Math.min(maxY, Math.round(minY + (ty + 0.5) * scale));
    for (let tx = 0; tx < targetW; tx++) {
      const sx0 = minX + Math.floor(tx * scale);
      const sx1 = Math.min(maxX, minX + Math.floor((tx + 1) * scale));
      const sxMid = Math.min(maxX, Math.round(minX + (tx + 0.5) * scale));

      let fgCount = 0, total = 0;
      for (let sy = sy0; sy <= sy1; sy += 2) {
        for (let sx = sx0; sx <= sx1; sx += 2) {
          total++;
          if (mask[sy * W + sx]) fgCount++;
        }
      }
      if (fgCount < total * 0.42) continue;

      // Pick center pixel if foreground, otherwise nearest foreground in block
      let pickIdx = syMid * W + sxMid;
      if (!mask[pickIdx]) {
        outer: for (let sy = sy0; sy <= sy1; sy++) {
          for (let sx = sx0; sx <= sx1; sx++) {
            if (mask[sy * W + sx]) { pickIdx = sy * W + sx; break outer; }
          }
        }
      }
      let [r, g, b] = despillMagenta(data[pickIdx * 4], data[pickIdx * 4 + 1], data[pickIdx * 4 + 2]);
      // Stepped pixel palette quantization for authentic crunchy pixel-art clusters (eliminates JPEG softness!)
      r = Math.min(255, Math.round(r / 12) * 12);
      g = Math.min(255, Math.round(g / 12) * 12);
      b = Math.min(255, Math.round(b / 12) * 12);
      const ok = ((ty + 1) * out.width + (tx + 1)) * 4;
      out.data[ok] = r;
      out.data[ok + 1] = g;
      out.data[ok + 2] = b;
      out.data[ok + 3] = 255;
    }
  }

  // Ensure crisp 1px dark ink (#16101e) outer contour so no soft edge pixels float
  const copy = Buffer.from(out.data);
  for (let y = 1; y < out.height - 1; y++) {
    for (let x = 1; x < out.width - 1; x++) {
      const k = (y * out.width + x) * 4;
      if (copy[k + 3] === 0) continue;
      const onEdge =
        copy[((y - 1) * out.width + x) * 4 + 3] === 0 ||
        copy[((y + 1) * out.width + x) * 4 + 3] === 0 ||
        copy[(y * out.width + (x - 1)) * 4 + 3] === 0 ||
        copy[(y * out.width + (x + 1)) * 4 + 3] === 0;
      if (onEdge) {
        const lum = copy[k] * 0.299 + copy[k + 1] * 0.587 + copy[k + 2] * 0.114;
        // Darken bright magenta-ish or muddy edge pixels to dark ink outline unless intentionally glowing flame/cyan
        const isGlow = (copy[k] > 210 && copy[k + 1] > 140) || (copy[k + 1] > 190 && copy[k + 2] > 190);
        if (!isGlow && lum < 120) {
          out.data[k] = 22; out.data[k + 1] = 16; out.data[k + 2] = 30;
        } else if (!isGlow) {
          out.data[k] = Math.round(copy[k] * 0.45);
          out.data[k + 1] = Math.round(copy[k + 1] * 0.45);
          out.data[k + 2] = Math.round(copy[k + 2] * 0.5);
        }
      }
    }
  }

  return trimPng(out);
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

function blitTransformed(dst, src, footX, footY, opts = {}) {
  const { shiftX = 0, shiftY = 0, shearX = 0, scaleY = 1, brighten = 1 } = opts;
  const outH = Math.round(src.height * scaleY);
  const topY = footY - outH + shiftY;
  const leftX = Math.round(footX - src.width / 2) + shiftX;

  for (let dy = 0; dy < outH; dy++) {
    const sy = Math.min(src.height - 1, Math.floor(dy / scaleY));
    const rowProgress = 1 - dy / Math.max(1, outH - 1); // 1 at head, 0 at feet
    const rowShear = Math.round(rowProgress * shearX);
    for (let dx = 0; dx < src.width; dx++) {
      const sk = (sy * src.width + dx) * 4;
      if (src.data[sk + 3] < 20) continue;
      const tx = leftX + dx + rowShear;
      const ty = topY + dy;
      if (tx < 0 || ty < 0 || tx >= dst.width || ty >= dst.height) continue;
      const dk = (ty * dst.width + tx) * 4;
      dst.data[dk] = Math.min(255, Math.round(src.data[sk] * brighten));
      dst.data[dk + 1] = Math.min(255, Math.round(src.data[sk + 1] * brighten));
      dst.data[dk + 2] = Math.min(255, Math.round(src.data[sk + 2] * brighten));
      dst.data[dk + 3] = 255;
    }
  }
}

function buildUnitSheet(sprite, opts = {}) {
  if (opts.isBoss) {
    // Boss sheet: 552x150 (3 frames of 184x150, feet at 92, 142)
    const sheet = new PNG({ width: 552, height: 150 });
    const footY = 142;
    blitTransformed(sheet, sprite, 92, footY);
    blitTransformed(sheet, sprite, 276, footY, { shiftX: -4, shearX: -4, scaleY: 0.96 });
    blitTransformed(sheet, sprite, 460, footY, { shiftX: opts.lunge ?? 7, shearX: 6, scaleY: 1.0, brighten: 1.08 });
    return sheet;
  }
  const sheet = new PNG({ width: 360, height: 92 });
  const footY = opts.float ? 78 : 84;
  // Frame 0: Stand (feet at 60, 84)
  blitTransformed(sheet, sprite, 60, footY);
  // Frame 1: Windup (coil back -3px, slight crouch 0.96, lean back -3px)
  blitTransformed(sheet, sprite, 180, footY, { shiftX: -3, shearX: -3, scaleY: 0.96 });
  // Frame 2: Strike (lunge forward +lunge px, dynamic forward lean +5px, subtle highlight)
  blitTransformed(sheet, sprite, 300, footY, { shiftX: opts.lunge ?? 4, shearX: 5, scaleY: 1.0, brighten: 1.06 });
  return sheet;
}

function makeRivalAltPng(src) {
  const out = new PNG({ width: src.width, height: src.height });
  for (let i = 0; i < src.data.length; i += 4) {
    const a = src.data[i + 3];
    if (a === 0) continue;
    const r = src.data[i], g = src.data[i + 1], b = src.data[i + 2];
    // Swap warm crimson/amber accents into rival azure-amethyst accents
    if (r > g * 1.35 && r > b * 1.25) {
      out.data[i] = Math.min(255, Math.round(b * 0.7 + r * 0.35));
      out.data[i + 1] = Math.min(255, Math.round(g * 0.85 + r * 0.25));
      out.data[i + 2] = Math.min(255, Math.round(r * 1.05 + 25));
    } else {
      out.data[i] = r; out.data[i + 1] = g; out.data[i + 2] = b;
    }
    out.data[i + 3] = a;
  }
  return out;
}

function cleanOliveChromaPuddle(pngPath) {
  const png = PNG.sync.read(fs.readFileSync(pngPath));
  let cleaned = 0;
  for (let y = Math.floor(png.height * 0.65); y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const k = (y * png.width + x) * 4;
      if (png.data[k + 3] === 0) continue;
      const r = png.data[k], g = png.data[k + 1], b = png.data[k + 2];
      if (g > 42 && g > r * 1.06 && g > b * 1.45 && r < 120 && b < 65) {
        png.data[k] = 0; png.data[k + 1] = 0; png.data[k + 2] = 0; png.data[k + 3] = 0;
        cleaned++;
      }
    }
  }
  if (cleaned > 0) safeWriteSync(pngPath, PNG.sync.write(png));
  return cleaned;
}

// 1. Upgrade all 40 Dungeon Squad SD sprites + unit sheets + boss arrival sprites!
for (const item of NEW_SPRITES) {
  const sp = extractCleanSpriteFromJpg(path.join(ARTIFACT_DIR, item.file), item.targetH);
  safeWriteSync(path.join('public/assets/sprites', `${item.name}.png`), PNG.sync.write(sp));
  const sheet = buildUnitSheet(sp, item);
  safeWriteSync(path.join('public/assets/units', `${item.name}.png`), PNG.sync.write(sheet));
  if (item.makeAlt) {
    safeWriteSync(path.join('public/assets/units', `${item.name}_alt.png`), PNG.sync.write(makeRivalAltPng(sheet)));
  }
  if (item.isBoss) {
    // Also export crisp 2x integer nearest-neighbor boss arrival figure (~208px tall) to public/assets/boss/
    const bossBig = new PNG({ width: sp.width * 2, height: sp.height * 2 });
    for (let y = 0; y < bossBig.height; y++) {
      for (let x = 0; x < bossBig.width; x++) {
        const sk = (Math.floor(y / 2) * sp.width + Math.floor(x / 2)) * 4;
        const dk = (y * bossBig.width + x) * 4;
        bossBig.data[dk] = sp.data[sk];
        bossBig.data[dk + 1] = sp.data[sk + 1];
        bossBig.data[dk + 2] = sp.data[sk + 2];
        bossBig.data[dk + 3] = sp.data[sk + 3];
      }
    }
    safeWriteSync(path.join('public/assets/boss', `${item.name}.png`), PNG.sync.write(bossBig));
  }
  console.log(`Upgraded ${item.name}: ${sp.width}x${sp.height}`);
}

// 2. Clean Paladin's leftover olive-green floor puddles!
console.log('Cleaned paladin sprite green px:', cleanOliveChromaPuddle('public/assets/sprites/paladin.png'));
console.log('Cleaned paladin unit green px:', cleanOliveChromaPuddle('public/assets/units/paladin.png'));

// 3. Update src/art/spriteSizes.ts automatically from actual trimmed PNG heights!
const spriteFiles = fs.readdirSync('public/assets/sprites').filter(f => f.endsWith('.png')).sort();
const sizeLines = ['/** Height of each trimmed sprite in art pixels. Written by the art export. */', 'export const SPRITE_HEIGHT: Record<string, number> = {'];
for (const f of spriteFiles) {
  const p = PNG.sync.read(fs.readFileSync(path.join('public/assets/sprites', f)));
  sizeLines.push(`  ${f.replace('.png', '')}: ${p.height},`);
}
sizeLines.push('};', '');
fs.writeFileSync('src/art/spriteSizes.ts', sizeLines.join('\n'));

// 4. Build ALL 62 Unified Upright 144x180 Dark-Fantasy Card Artworks!
const cardsSrc = fs.readFileSync('src/data/cards.ts', 'utf8');
const cardsArrayPart = cardsSrc.slice(cardsSrc.indexOf('export const CARD_LIST'));
const cardDefs = [];
for (const block of cardsArrayPart.split(/\n\s*\{\s*\n\s*id:\s*'/)) {
  if (!block || block.startsWith('export const CARD_LIST')) continue;
  const id = block.slice(0, block.indexOf("'"));
  const el = (block.match(/el:\s*'([^']+)'/) || [])[1];
  const type = (block.match(/type:\s*'([^']+)'/) || [])[1];
  const rarity = (block.match(/rarity:\s*'([^']+)'/) || [])[1];
  const tier = Number((block.match(/tier:\s*(\d)/) || [])[1] || 1);
  const motif = (block.match(/motif:\s*'([^']+)'/) || [])[1];
  if (id && el && type && motif) cardDefs.push({ id, el, type, rarity: rarity || 'N', tier, motif });
}
console.log('Parsed card definitions:', cardDefs.length);

const MOTIF_TO_SPRITE = {
  master_kain: 'kain', master_sera: 'sera', master_nox: 'nox',
  imp: 'imp', wolf: 'wolf', mage: 'mage', knight: 'knight', phoenix: 'phoenix', dragon: 'dragon',
  slime: 'slime', crab: 'crab', siren: 'siren', glacier: 'glacier', lancer: 'lancer', leviathan: 'leviathan',
  sprout: 'sprout', mushroom: 'mushroom', archer: 'archer', golem: 'golem', beast: 'beast', treant: 'treant',
  wisp: 'wisp', cleric: 'cleric', griffin: 'griffin', paladin: 'paladin', valkyrie: 'valkyrie', seraph: 'seraph',
  bat: 'bat', skeleton: 'skeleton', assassin: 'assassin', vampire: 'vampire', reaper: 'reaper', demon: 'demon',
  mercenary: 'mercenary', captain: 'captain', token: 'token',
};
const BOSS_SET = new Set(['dragon', 'leviathan', 'treant', 'seraph', 'demon']);
const DEAD_SET = new Set(['d_bat', 'd_skeleton', 'd_vampire', 'd_reaper', 'd_destroy', 'd_land', 'tok_soul']);

function factionForCard(c) {
  if (c.el === 'fire') return 'inferno';
  if (c.el === 'water') return 'abyss';
  if (c.el === 'forest') return 'grove';
  if (c.el === 'light') return 'heaven';
  if (c.el === 'dark') return DEAD_SET.has(c.id) ? 'undead' : 'fallen';
  return 'none';
}

const SCENE_CACHE = {};
function getScenePng(name) {
  if (!SCENE_CACHE[name]) {
    SCENE_CACHE[name] = PNG.sync.read(fs.readFileSync(path.join('public/assets/scenes', `${name}.png`)));
  }
  return SCENE_CACHE[name];
}

// Unified Dark-Fantasy Faction Lighting Profiles (rich moody backdrop + crisp backlight aura so EVERY creature pops!)
const FACTION_THEME = {
  inferno: { scene: 'b_dragon_wide', tint: [44, 16, 14], glow: [238, 104, 46], spark: [255, 196, 92], dim: 0.42 },
  abyss:   { scene: 'b_leviathan_wide', tint: [12, 26, 46], glow: [64, 174, 232], spark: [145, 235, 255], dim: 0.44 },
  grove:   { scene: 'b_treant_wide', tint: [16, 30, 20], glow: [124, 180, 72], spark: [224, 212, 112], dim: 0.40 },
  heaven:  { scene: 'light_wide', tint: [36, 28, 22], glow: [236, 194, 98], spark: [255, 242, 184], dim: 0.28 },
  undead:  { scene: 'b_stag_wide', tint: [16, 28, 36], glow: [96, 224, 204], spark: [186, 252, 238], dim: 0.48 },
  fallen:  { scene: 'b_demon_wide', tint: [30, 16, 44], glow: [184, 108, 246], spark: [232, 178, 255], dim: 0.48 },
  none:    { scene: 'neutral_wide', tint: [28, 25, 32], glow: [186, 164, 134], spark: [232, 214, 182], dim: 0.42 },
};

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function renderUnifiedBackdrop(W, H, fac, seedStr, isBoss) {
  const theme = FACTION_THEME[fac] || FACTION_THEME.none;
  const scene = getScenePng(theme.scene);
  const out = new PNG({ width: W, height: H });
  let seed = hashSeed(seedStr);
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

  // Deterministic crop offset in scene so cards in same faction have subtle scenic variety
  const maxOx = Math.max(1, scene.width - W);
  const maxOy = Math.max(1, scene.height - H);
  const ox = Math.floor(rand() * maxOx);
  const oy = Math.floor(rand() * maxOy);

  const cx = W * 0.5, cy = H * 0.52;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const sk = ((oy + y) * scene.width + (ox + x)) * 4;
      let r = scene.data[sk] * theme.dim + theme.tint[0] * 0.68;
      let g = scene.data[sk + 1] * theme.dim + theme.tint[1] * 0.68;
      let b = scene.data[sk + 2] * theme.dim + theme.tint[2] * 0.68;

      // Stepped pixel backlight aura behind center silhouette (4 discrete pixel bands, no muddy airbrush)
      const dx = (x - cx) / (W * 0.52);
      const dy = (y - cy) / (H * 0.48);
      const dist = Math.sqrt(dx * dx + dy * dy);
      const auraBand = dist < 0.40 ? 0.42 : dist < 0.64 ? 0.25 : dist < 0.86 ? 0.11 : 0;
      const boost = isBoss ? 1.32 : 1.0;
      r += theme.glow[0] * auraBand * boost;
      g += theme.glow[1] * auraBand * boost;
      b += theme.glow[2] * auraBand * boost;

      // Crisp dark gothic vignette near card borders so UI numbers & frame pop cleanly
      const edge = Math.max(Math.abs(x - W / 2) / (W / 2), Math.abs(y - H / 2) / (H / 2));
      const vig = edge > 0.86 ? 0.52 : edge > 0.72 ? 0.74 : 1.0;
      if (y > H * 0.78) {
        // Darker bottom floor shelf for grounded footing & stat readability
        const floorFade = 0.68;
        r *= floorFade; g *= floorFade; b *= floorFade;
      }

      const dk = (y * W + x) * 4;
      out.data[dk] = Math.max(12, Math.min(255, Math.round(r * vig)));
      out.data[dk + 1] = Math.max(10, Math.min(255, Math.round(g * vig)));
      out.data[dk + 2] = Math.max(18, Math.min(255, Math.round(b * vig)));
      out.data[dk + 3] = 255;
    }
  }

  // Add 10-16 crisp 1px-2px elemental pixel embers/spores/runes
  const moteCount = isBoss ? 18 : 11;
  for (let i = 0; i < moteCount; i++) {
    const mx = 10 + Math.floor(rand() * (W - 20));
    const my = 12 + Math.floor(rand() * (H - 36));
    const big = i % 4 === 0;
    for (let dy = 0; dy <= (big ? 1 : 0); dy++) {
      for (let dx = 0; dx <= (big ? 1 : 0); dx++) {
        const k = ((my + dy) * W + (mx + dx)) * 4;
        out.data[k] = theme.spark[0];
        out.data[k + 1] = theme.spark[1];
        out.data[k + 2] = theme.spark[2];
      }
    }
  }
  return out;
}

// 28 Remastered GameCoaster-Style Pixel-Art Spell / Trap / Land Illustrations (7 2x2 sheets)
const SPELL_TRAP_LAND_SHEETS = [
  {
    file: 'dark_fantasy_pixel_spell_trap_grid_1797556200509.jpg',
    ids: ['f_fireball', 'f_meteor', 'f_trap_mine', 'f_trap_ember'],
  },
  {
    file: 'tcg_spell_trap_land_grid_1797556204474.jpg',
    ids: ['f_land', 'w_icebolt', 'w_blizzard', 'w_trap_ice'],
  },
  {
    file: 'dungeon_tcg_2x2_sheet_1_1797556207648.jpg',
    ids: ['w_trap_counter', 'w_land', 'g_bloom', 'g_quake'],
  },
  {
    file: 'dark_fantasy_pixel_tcg_grid_2x2_1797556202263.jpg',
    ids: ['g_trap_thorn', 'g_trap_bark', 'g_land', 'l_ray'],
  },
  {
    file: 'paladin_spell_trap_land_grid_v3_1797556253480.jpg',
    ids: ['l_bless', 'l_trap_mirror', 'l_trap_revive', 'l_land'],
  },
  {
    file: 'spell_trap_pixel_sheet_1797556195967.jpg',
    ids: ['d_drain', 'd_destroy', 'd_trap_curse', 'd_trap_abyss'],
  },
  {
    file: 'dark_fantasy_pixel_tcg_grid_1797556206671.jpg',
    ids: ['d_land', 'n_scroll', 'n_elixir', 'n_nova'],
  },
];

const SPELL_QUAD_MAP = new Map();
const RAW_JPG_CACHE = new Map();

for (const sheet of SPELL_TRAP_LAND_SHEETS) {
  sheet.ids.forEach((id, qIdx) => SPELL_QUAD_MAP.set(id, { file: sheet.file, qIdx }));
}

function getDecodedSheet(file) {
  if (!RAW_JPG_CACHE.has(file)) {
    RAW_JPG_CACHE.set(file, jpeg.decode(fs.readFileSync(path.join(ARTIFACT_DIR, file)), { useTArray: true }));
  }
  return RAW_JPG_CACHE.get(file);
}

/**
 * Slices a quadrant from a 2x2 pixel-art sheet, samples onto a crisp 72x90 native pixel grid
 * with stepped pixel palette quantization, and integer-2x nearest-neighbor upscales to 144x180
 * so every Spell / Trap / Land card has authentic visible crunchy pixel-art (도트) texture!
 */
function renderPixelSpellCard(cardId, W, H) {
  const entry = SPELL_QUAD_MAP.get(cardId);
  const raw = getDecodedSheet(entry.file);
  const halfW = Math.floor(raw.width / 2);
  const halfH = Math.floor(raw.height / 2);
  const col = entry.qIdx % 2;
  const row = Math.floor(entry.qIdx / 2);

  // Inset well past the #FF00FF center cross divider & outer edges
  const padInner = 16;
  const padOuter = 6;
  const qx0 = col === 0 ? padOuter : halfW + padInner;
  const qx1 = col === 0 ? halfW - padInner : raw.width - padOuter;
  const qy0 = row === 0 ? padOuter : halfH + padInner;
  const qy1 = row === 0 ? halfH - padInner : raw.height - padOuter;

  const availW = qx1 - qx0;
  const availH = qy1 - qy0;
  // Center-crop to 4:5 (72:90) aspect ratio while keeping full vertical subject height
  const targetAspect = W / H; // 0.8
  let cropW = availW, cropH = availH;
  if (cropW / cropH > targetAspect) {
    cropW = Math.round(cropH * targetAspect);
  } else {
    cropH = Math.round(cropW / targetAspect);
  }
  const cx0 = qx0 + Math.floor((availW - cropW) / 2);
  const cy0 = qy0 + Math.floor((availH - cropH) / 2);

  const NATIVE_W = 72, NATIVE_H = 90; // Exact 2x integer pixel blocks inside 144x180!
  const out = new PNG({ width: W, height: H });

  for (let ny = 0; ny < NATIVE_H; ny++) {
    const sy = Math.min(raw.height - 1, Math.round(cy0 + ((ny + 0.5) / NATIVE_H) * cropH));
    for (let nx = 0; nx < NATIVE_W; nx++) {
      const sx = Math.min(raw.width - 1, Math.round(cx0 + ((nx + 0.5) / NATIVE_W) * cropW));
      const sk = (sy * raw.width + sx) * 4;
      let [r, g, b] = despillMagenta(raw.data[sk], raw.data[sk + 1], raw.data[sk + 2]);
      if (isMagentaKey(r, g, b)) { r = 16; g = 13; b = 26; }

      // Stepped pixel palette quantization for authentic chunky pixel-art feel
      r = Math.min(255, Math.round(r / 12) * 12);
      g = Math.min(255, Math.round(g / 12) * 12);
      b = Math.min(255, Math.round(b / 12) * 12);

      // Subtle dark edge vignette so top cost crystal & bottom nameplate pop with high contrast
      const edge = Math.max(Math.abs(nx - NATIVE_W / 2) / (NATIVE_W / 2), Math.abs(ny - NATIVE_H / 2) / (NATIVE_H / 2));
      const vig = edge > 0.92 ? 0.72 : edge > 0.82 ? 0.88 : 1.0;
      const bottomShade = ny > NATIVE_H * 0.78 ? 0.76 : 1.0;
      const rr = Math.max(10, Math.round(r * vig * bottomShade));
      const gg = Math.max(8, Math.round(g * vig * bottomShade));
      const bb = Math.max(16, Math.round(b * vig * bottomShade));

      // Write crisp 2x2 integer pixel block into 144x180 card PNG
      for (let py = 0; py < 2; py++) {
        for (let px = 0; px < 2; px++) {
          const dk = (((ny * 2 + py) * W) + (nx * 2 + px)) * 4;
          out.data[dk] = rr;
          out.data[dk + 1] = gg;
          out.data[dk + 2] = bb;
          out.data[dk + 3] = 255;
        }
      }
    }
  }
  return out;
}

const CARD_W = 144, CARD_H = 180;

for (const c of cardDefs) {
  const fac = factionForCard(c);
  const isBoss = BOSS_SET.has(c.motif);
  let canvas;

  if (c.type === 'creature') {
    canvas = renderUnifiedBackdrop(CARD_W, CARD_H, fac, c.id, isBoss || c.rarity === 'UR');
    const isFloat = c.motif === 'wisp' || c.motif === 'token' || c.motif === 'phoenix' || c.motif === 'bat';
    // Ground altar shadow on the backdrop stage (the creature sprite itself renders as a frame-breaking pop-out layer in .tcg-popout!)
    const shY = isFloat ? CARD_H - 26 : CARD_H - 22;
    const shRx = isBoss ? 46 : c.tier >= 2 ? 36 : 28;
    const shRy = isBoss ? 8 : 6;
    for (let y = Math.max(0, shY - shRy); y <= Math.min(CARD_H - 1, shY + shRy); y++) {
      for (let x = Math.max(0, 72 - shRx); x <= Math.min(CARD_W - 1, 72 + shRx); x++) {
        const nd = ((x - 72) / shRx) ** 2 + ((y - shY) / shRy) ** 2;
        if (nd <= 1) {
          const k = (y * CARD_W + x) * 4;
          canvas.data[k] = Math.round(canvas.data[k] * 0.44);
          canvas.data[k + 1] = Math.round(canvas.data[k + 1] * 0.44);
          canvas.data[k + 2] = Math.round(canvas.data[k + 2] * 0.48);
        }
      }
    }
  } else {
    canvas = renderPixelSpellCard(c.id, CARD_W, CARD_H);
  }

  safeWriteSync(path.join('public/assets/cards', `${c.id}.png`), PNG.sync.write(canvas));
}

// 5. Build a Sleek Upright Runic Soul Card Back (`public/assets/cards/back.png`, 144x196)
{
  const W = 144, H = 196;
  const back = new PNG({ width: W, height: H });
  const cx = W / 2, cy = H / 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      const bx = Math.min(x, W - 1 - x);
      const by = Math.min(y, H - 1 - y);
      const bmin = Math.min(bx, by);
      let r = 20, g = 16, b = 34;

      if (bmin < 2) { r = 14; g = 10; b = 22; }
      else if (bmin < 5) { r = 206; g = 162; b = 78; }
      else if (bmin < 7) { r = 28; g = 22; b = 44; }
      else if (bmin === 11 || bmin === 12) { r = 132; g = 98; b = 52; }
      else {
        // Ornate diamond lattice + glowing arcane core
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        const manhattan = dx * 1.25 + dy * 0.95;
        const ring = Math.abs(manhattan - 42) < 2.2 || Math.abs(manhattan - 24) < 1.8;
        const core = manhattan < 15;
        const diag = ((x + y) % 12 === 0 || (x - y + 256) % 12 === 0) && bmin > 14;
        if (core) {
          const glow = manhattan < 6 ? 1 : manhattan < 11 ? 0.72 : 0.45;
          r = Math.round(45 + 115 * glow);
          g = Math.round(95 + 145 * glow);
          b = Math.round(145 + 110 * glow);
        } else if (ring) {
          r = 224; g = 178; b = 92;
        } else if (diag) {
          r = 34; g = 28; b = 54;
        }
      }
      back.data[k] = r; back.data[k + 1] = g; back.data[k + 2] = b; back.data[k + 3] = 255;
    }
  }
  safeWriteSync('public/assets/cards/back.png', PNG.sync.write(back));
}

// 6. Render Verification Contact Sheets (`all_sprites_unified.png` & `all_cards_unified.png`)!
function saveContactSheet(dir, outPath, cols, cellW, cellH, scale = 1) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort();
  const rows = Math.ceil(files.length / cols);
  const sheet = new PNG({ width: cols * cellW, height: rows * cellH });
  for (let i = 0; i < sheet.data.length; i += 4) {
    sheet.data[i] = 16; sheet.data[i + 1] = 14; sheet.data[i + 2] = 26; sheet.data[i + 3] = 255;
  }
  files.forEach((f, idx) => {
    const p = PNG.sync.read(fs.readFileSync(path.join(dir, f)));
    const cx = (idx % cols) * cellW, cy = Math.floor(idx / cols) * cellH;
    const dw = Math.min(cellW - 6, Math.round(p.width * scale));
    const dh = Math.min(cellH - 6, Math.round(p.height * scale));
    const ox = cx + Math.floor((cellW - dw) / 2), oy = cy + Math.floor((cellH - dh) / 2);
    for (let dy = 0; dy < dh; dy++) {
      const sy = Math.min(p.height - 1, Math.floor(dy / scale));
      for (let dx = 0; dx < dw; dx++) {
        const sx = Math.min(p.width - 1, Math.floor(dx / scale));
        const sk = (sy * p.width + sx) * 4;
        if (p.data[sk + 3] < 20) continue;
        const dk = ((oy + dy) * sheet.width + (ox + dx)) * 4;
        sheet.data[dk] = p.data[sk];
        sheet.data[dk + 1] = p.data[sk + 1];
        sheet.data[dk + 2] = p.data[sk + 2];
        sheet.data[dk + 3] = 255;
      }
    }
  });
  fs.writeFileSync(outPath, PNG.sync.write(sheet));
}

saveContactSheet('public/assets/sprites', path.join(SCRATCH_DIR, 'all_sprites_unified.png'), 9, 130, 145, 2);
saveContactSheet('public/assets/cards', path.join(SCRATCH_DIR, 'all_cards_unified.png'), 10, 150, 186, 1);
console.log('ALL ART UPGRADES & CONTACT SHEETS COMPLETE!');
