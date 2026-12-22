#!/usr/bin/env node
/**
 * Builds Chloe's authentic 32-frame (8x4 cells, 160x96 each = 1280x384) HD-2D pixel-art motion sheet
 * directly from her canonical standing sprite (`art_catalog/01_주인공/스탠딩/chloe.png`, 46x55),
 * preserving 100% exact face, hair, outfit, palette, 1px dark outline, hard pixel edges (zero anti-aliasing),
 * consistent baseline (feet at y = 87), and always holding her exact snowflake ice-crystal staff (NEVER a bow or scythe).
 *
 * Frame order:
 *   0-7   idle loop (long silver hair sways, small ice crystal floats near her hand)
 *   8-12  skill: raises staff, frost magic circle and snowflakes form around her, peak at frame 11
 *   13-15 step back
 *   16-19 attack: casts forward, a volley of ice shards flies to the right (spell, NOT a melee swing)
 *   20-23 hurt: recoils, eyes shut, pained face, frost crystals shatter
 *   24-28 falling and lying down (true articulated collapse & horizontal rest on the baseline)
 *   29-31 empty
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const STANDING_PATH = path.join(ROOT_DIR, 'art_catalog', '01_주인공', '스탠딩', 'chloe.png');

const CELL_W = 160;
const CELL_H = 96;
const COLS = 8;
const ROWS = 4;
const BASE_X = 52; // 31 (wide dx) + 21 (standing x0 in 96x96 gear cell)
const BASE_Y = 33; // 2 (wide dy) + 31 (standing y0 in 96x96 gear cell)
const FEET_Y = 87; // BASE_Y + 54 = 87 (row 88 baseline)

// Exact 20-color standing palette + pure white glint & deep ice facet (strictly limited palette, alpha 0 or 255)
const PAL = {
  OUT:   [0x08, 0x09, 0x11, 255], // 1: 1px obsidian dark outline
  H_HI:  [0xe7, 0xf4, 0xf7, 255], // 4: silver hair highlight / ice white
  H_LT:  [0xcf, 0xe1, 0xeb, 255], // 2: silver hair light
  H_MD:  [0xa8, 0xba, 0xd1, 255], // 3: silver hair mid
  H_SH:  [0x87, 0x97, 0xb8, 255], // 6: silver hair shade
  H_DP:  [0x6f, 0x7e, 0xa1, 255], // 7: silver hair deep
  H_IN:  [0x56, 0x59, 0x83, 255], // 9: inner hair dark
  ICE_W: [0xff, 0xff, 0xff, 255], // W: pure white frost core glint
  ICE_L: [0x9d, 0xe0, 0xf3, 255], // 5: bright frost cyan
  ICE_M: [0x6c, 0xb2, 0xd2, 255], // 8: mid frost blue
  ICE_D: [0x50, 0x6c, 0xb3, 255], // B: deep royal ice blue
  SK_L:  [0xf7, 0xdc, 0xc8, 255], // C: skin light / gold highlight
  SK_M:  [0xd9, 0xb1, 0x95, 255], // D: skin shade / brass light
  BR_M:  [0xa8, 0x87, 0x75, 255], // A: brass mid / warm shadow
  BR_D:  [0x76, 0x5d, 0x5a, 255], // E: wood / lash line
  BR_S:  [0x60, 0x32, 0x3a, 255], // F: dark wood / pained expression accent
  NV_L:  [0x42, 0x4c, 0x6c, 255], // K: navy coat highlight
  NV_M:  [0x3d, 0x3f, 0x58, 255], // J: navy coat mid
  NV_B:  [0x2e, 0x31, 0x4d, 255], // I: navy coat base
  NV_D:  [0x29, 0x26, 0x3f, 255], // H: navy coat deep
  NV_S:  [0x23, 0x1c, 0x2f, 255], // G: navy coat darkest lining
};

function makeLayer(w, h) {
  return { width: w, height: h, data: new Uint8Array(w * h * 4) };
}

function getPx(layer, x, y) {
  if (x < 0 || y < 0 || x >= layer.width || y >= layer.height) return null;
  const i = (y * layer.width + x) * 4;
  if (layer.data[i + 3] === 0) return null;
  return [layer.data[i], layer.data[i + 1], layer.data[i + 2], layer.data[i + 3]];
}

function setPx(layer, x, y, rgba) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (!rgba || ix < 0 || iy < 0 || ix >= layer.width || iy >= layer.height) return;
  const i = (iy * layer.width + ix) * 4;
  layer.data[i] = rgba[0];
  layer.data[i + 1] = rgba[1];
  layer.data[i + 2] = rgba[2];
  layer.data[i + 3] = 255; // Strictly 255 hard alpha — zero anti-aliasing!
}

function clearPx(layer, x, y) {
  if (x < 0 || y < 0 || x >= layer.width || y >= layer.height) return;
  const i = (y * layer.width + x) * 4;
  layer.data[i] = layer.data[i + 1] = layer.data[i + 2] = layer.data[i + 3] = 0;
}

function blitLayer(dst, src, dx = 0, dy = 0) {
  const ox = Math.round(dx);
  const oy = Math.round(dy);
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const si = (y * src.width + x) * 4;
      if (src.data[si + 3] === 0) continue;
      const tx = ox + x;
      const ty = oy + y;
      if (tx < 0 || ty < 0 || tx >= dst.width || ty >= dst.height) continue;
      const di = (ty * dst.width + tx) * 4;
      dst.data[di] = src.data[si];
      dst.data[di + 1] = src.data[si + 1];
      dst.data[di + 2] = src.data[si + 2];
      dst.data[di + 3] = 255;
    }
  }
}

/**
 * Adds a crisp 4-connected 1px dark outline (#080911) around any un-outlined interior pixels
 * exposed after part separation or nearest-neighbor rotation.
 */
function sealOutline4(layer) {
  const { width: w, height: h, data } = layer;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (data[i * 4 + 3] > 0) mask[i] = 1;
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (mask[y * w + x]) continue;
      const touchesNonOutline =
        (y > 0 && isNonOutline(layer, x, y - 1)) ||
        (y < h - 1 && isNonOutline(layer, x, y + 1)) ||
        (x > 0 && isNonOutline(layer, x - 1, y)) ||
        (x < w - 1 && isNonOutline(layer, x + 1, y));
      if (touchesNonOutline) {
        setPx(layer, x, y, PAL.OUT);
      }
    }
  }
}

function isNonOutline(layer, x, y) {
  const p = getPx(layer, x, y);
  if (!p) return false;
  return !(p[0] === PAL.OUT[0] && p[1] === PAL.OUT[1] && p[2] === PAL.OUT[2]);
}

/**
 * Inverse nearest-neighbor pixel rotator around (px, py) onto a larger canvas.
 * Preserves hard pixel clusters with zero blur; strips old outer outline first and reseals clean 1px outline after rotation!
 */
function rotatePartCrisp(src, pivotX, pivotY, angleDeg, pad = 24) {
  if (Math.abs(angleDeg) < 0.5) {
    const copy = makeLayer(src.width + pad * 2, src.height + pad * 2);
    blitLayer(copy, src, pad, pad);
    return { layer: copy, pivotX: pivotX + pad, pivotY: pivotY + pad };
  }
  // Strip outer outline pixels before rotation so rotated lines never double-thicken
  const core = makeLayer(src.width, src.height);
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const p = getPx(src, x, y);
      if (!p) continue;
      const isOut = p[0] === PAL.OUT[0] && p[1] === PAL.OUT[1] && p[2] === PAL.OUT[2];
      if (isOut) {
        // Keep interior dark pixels (surrounded on all 4 sides), strip exterior border outline
        const enclosed = getPx(src, x - 1, y) && getPx(src, x + 1, y) && getPx(src, x, y - 1) && getPx(src, x, y + 1);
        if (!enclosed) continue;
      }
      setPx(core, x, y, p);
    }
  }

  const outW = src.width + pad * 2;
  const outH = src.height + pad * 2;
  const out = makeLayer(outW, outH);
  const rad = (-angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const cx = pivotX + pad;
  const cy = pivotY + pad;

  for (let dy = 0; dy < outH; dy++) {
    for (let dx = 0; dx < outW; dx++) {
      const vx = dx - cx;
      const vy = dy - cy;
      const sx = Math.round(pivotX + vx * cos - vy * sin);
      const sy = Math.round(pivotY + vx * sin + vy * cos);
      const p = getPx(core, sx, sy);
      if (p) setPx(out, dx, dy, p);
    }
  }
  sealOutline4(out);
  return { layer: out, pivotX: cx, pivotY: cy };
}

/**
 * Extracts anatomical pixel parts from standing Chloe (46x55).
 */
function decomposeChloe(st) {
  // 1) Floating small ice crystal near her left hand: x=39..45, y=18..27
  const crystal = makeLayer(9, 12);
  for (let y = 18; y <= 27; y++) {
    for (let x = 39; x <= 45; x++) {
      // Exclude hand pixel at y>=27, x<=41
      if (y === 27 && x <= 42) continue;
      const p = getPx(st, x, y);
      if (p) setPx(crystal, x - 38, y - 17, p);
    }
  }

  // 2) Full Ice-Crystal Staff (exact snowflake crystal head from standing x=0..14, y=2..21 + full brass/wood shaft)
  const staff = makeLayer(18, 52);
  for (let y = 2; y <= 21; y++) {
    for (let x = 0; x <= 14; x++) {
      // Avoid hair pixels on the right edge (x>=13, y<=16 or x>=12, y>=19)
      if (x >= 14 && y >= 9) continue;
      if (x >= 13 && y >= 15) continue;
      if (x >= 12 && y >= 20) continue;
      const p = getPx(st, x, y);
      if (p) setPx(staff, x + 2, y, p);
    }
  }
  // Complete straight brass-trimmed wooden shaft down to bottom ferrule (x_local = 11..12, y = 21..47)
  for (let y = 21; y <= 45; y++) {
    const isBand = y === 22 || y === 29 || y === 37 || y === 44;
    setPx(staff, 10, y, PAL.OUT);
    setPx(staff, 11, y, isBand ? PAL.SK_L : PAL.SK_M);
    setPx(staff, 12, y, isBand ? PAL.BR_M : PAL.BR_D);
    setPx(staff, 13, y, PAL.OUT);
  }
  // Bottom brass spike ferrule
  setPx(staff, 10, 46, PAL.OUT); setPx(staff, 11, 46, PAL.SK_L); setPx(staff, 12, 46, PAL.BR_M); setPx(staff, 13, 46, PAL.OUT);
  setPx(staff, 11, 47, PAL.OUT); setPx(staff, 12, 47, PAL.SK_M); setPx(staff, 13, 47, PAL.OUT);
  setPx(staff, 12, 48, PAL.OUT);
  // Staff pivot at right-hand grip: (11, 30) in staff coords -> corresponds to (9, 30) in standing coords, crystal head center at (9, 12)

  // 3) Clean Character Body without the floating crystal and without the protruding top-left staff head
  //    (so the staff can be articulated independently cleanly in front/behind!)
  const bodyClean = makeLayer(46, 55);
  for (let y = 0; y < 55; y++) {
    for (let x = 0; x < 46; x++) {
      // Skip floating crystal region
      if (x >= 39 && y >= 18 && y <= 26) continue;
      if (x >= 43 && y === 27) continue;
      // Skip top-left staff head & upper shaft region outside hair
      if (x <= 12 && y <= 21) continue;
      if (x === 13 && y >= 9 && y <= 15) continue;
      // Skip tiny bottom staff tip sticking out at x=16..18, y=50..54? Wait: x=16..18, y=52..54 is her golden coat tassel! Keep tassel, skip x=9..11, y=21..24 shaft stub
      if (x <= 10 && y >= 21 && y <= 24) continue;
      const p = getPx(st, x, y);
      if (p) setPx(bodyClean, x, y, p);
    }
  }
  sealOutline4(bodyClean);

  // Separate Head (y=0..24, x=13..41) so expressions & head tilt/recoil can be controlled cleanly
  const headBase = makeLayer(46, 55);
  for (let y = 0; y <= 24; y++) {
    for (let x = 13; x <= 41; x++) {
      const p = getPx(bodyClean, x, y);
      if (p) setPx(headBase, x, y, p);
    }
  }
  sealOutline4(headBase);

  // Build 4 facial expression variants of headBase!
  const headNormal = cloneLayer(headBase);

  // Cast / Focused expression: glowing frost eyes + chanting small open mouth
  const headCast = cloneLayer(headBase);
  setPx(headCast, 23, 17, PAL.ICE_W);
  setPx(headCast, 24, 17, PAL.ICE_L);
  setPx(headCast, 32, 17, PAL.ICE_W);
  setPx(headCast, 33, 17, PAL.ICE_L);
  setPx(headCast, 28, 21, PAL.BR_S);
  setPx(headCast, 29, 21, PAL.BR_D);

  // Pained / Hurt expression ("eyes shut, pained face"): `>_<` tightly shut eyes + furrowed brow + pained mouth
  const headPained = cloneLayer(headBase);
  // Paint skin over open eye pixels first
  for (let y = 16; y <= 18; y++) {
    for (let x = 22; x <= 26; x++) setPx(headPained, x, y, y === 16 ? PAL.SK_M : PAL.SK_L);
    for (let x = 31; x <= 35; x++) setPx(headPained, x, y, y === 16 ? PAL.SK_M : PAL.SK_L);
  }
  // Left eye `>` shut tight
  setPx(headPained, 22, 16, PAL.BR_D); setPx(headPained, 23, 16, PAL.BR_S);
  setPx(headPained, 24, 17, PAL.OUT);  setPx(headPained, 25, 17, PAL.OUT);
  setPx(headPained, 22, 18, PAL.BR_D); setPx(headPained, 23, 18, PAL.BR_S);
  // Right eye `<` shut tight
  setPx(headPained, 34, 16, PAL.BR_D); setPx(headPained, 33, 16, PAL.BR_S);
  setPx(headPained, 32, 17, PAL.OUT);  setPx(headPained, 31, 17, PAL.OUT);
  setPx(headPained, 34, 18, PAL.BR_D); setPx(headPained, 33, 18, PAL.BR_S);
  // Pained open mouth
  setPx(headPained, 28, 21, PAL.OUT);  setPx(headPained, 29, 21, PAL.BR_S);
  setPx(headPained, 28, 22, PAL.BR_D); setPx(headPained, 29, 22, PAL.SK_M);

  // Unconscious / Fallen closed eyes (soft horizontal closed lashes)
  const headRest = cloneLayer(headBase);
  for (let y = 16; y <= 18; y++) {
    for (let x = 22; x <= 26; x++) setPx(headRest, x, y, PAL.SK_L);
    for (let x = 31; x <= 35; x++) setPx(headRest, x, y, PAL.SK_L);
  }
  for (let x = 22; x <= 25; x++) setPx(headRest, x, 17, x === 23 || x === 24 ? PAL.OUT : PAL.BR_S);
  for (let x = 31; x <= 34; x++) setPx(headRest, x, 17, x === 32 || x === 33 ? PAL.OUT : PAL.BR_S);
  setPx(headRest, 28, 21, PAL.BR_D);

  // Lower body + hair locks + coat + boots (y=19..54)
  const torsoHairLegs = makeLayer(46, 55);
  for (let y = 19; y < 55; y++) {
    for (let x = 0; x < 46; x++) {
      const p = getPx(bodyClean, x, y);
      if (p) setPx(torsoHairLegs, x, y, p);
    }
  }

  return {
    crystal,
    staff,
    bodyClean,
    torsoHairLegs,
    heads: {
      normal: headNormal,
      cast: headCast,
      pained: headPained,
      rest: headRest,
    },
  };
}

function cloneLayer(src) {
  const out = makeLayer(src.width, src.height);
  out.data.set(src.data);
  return out;
}

function makeForwardStaff(staff) {
  // Keeps exact crystal head & grip + realistic foreshortened rear butt (y=2..41) when thrust forward in 3D perspective
  const out = cloneLayer(staff);
  for (let y = 41; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) clearPx(out, x, y);
  }
  setPx(out, 10, 40, PAL.OUT); setPx(out, 11, 40, PAL.SK_L); setPx(out, 12, 40, PAL.BR_M); setPx(out, 13, 40, PAL.OUT);
  setPx(out, 11, 41, PAL.OUT); setPx(out, 12, 41, PAL.OUT);
  return out;
}

/**
 * Renders Chloe's standing/articulated body with genuine pixel-art hair sway, coat sway,
 * breathing torso, foot stance, arm pose, and staff placement!
 */
function drawArticulatedChloe(cell, parts, opts) {
  const {
    bodyX = 0,          // integer body X offset relative to BASE_X
    torsoY = 0,         // upper body & head vertical bob (feet stay anchored on FEET_Y!)
    headX = 0,          // extra head X offset relative to bodyX
    headY = 0,          // extra head Y offset relative to torsoY
    hairSway = 0,       // -2..+2 flowing silver hair wave offset
    coatSway = 0,       // -2..+2 lower coat hem wave offset
    frontFootX = 0,     // front foot step offset
    backFootX = 0,      // back foot step offset
    face = 'normal',    // 'normal' | 'cast' | 'pained' | 'rest'
    staffAngle = 0,     // degrees clockwise (positive = tilt forward/right)
    staffDX = 0,        // staff grip X offset relative to character
    staffDY = 0,        // staff grip Y offset relative to character
    staffInFront = false,
    leftArmMode = 'idle', // 'idle' | 'raise' | 'cast' | 'hurt'
    rightArmMode = 'idle', // 'idle' | 'raise' | 'forward'
  } = opts;

  const charLayer = makeLayer(CELL_W, CELL_H);
  const bx = BASE_X + bodyX;
  const by = BASE_Y;

  // 1) Draw Boots & Feet anchored strictly to baseline FEET_Y (y_local = 47..54 -> cell y = 80..87)
  for (let y = 47; y <= 54; y++) {
    for (let x = 0; x < 46; x++) {
      const p = getPx(parts.torsoHairLegs, x, y);
      if (!p) continue;
      let sx = 0;
      if (x >= 20 && x <= 27) sx = backFootX;       // back boot
      else if (x >= 28 && x <= 37) sx = frontFootX; // front boot
      else sx = coatSway;                           // long coat tail tips & gold tassel
      setPx(charLayer, bx + x + sx, by + y, p);
    }
  }

  // 2) Draw Torso, Flowing Long Silver Hair Strands, and Coat (inverse Y sampling so negative torsoY NEVER leaves a 1px horizontal slit!)
  for (let outY = 19 + Math.min(0, torsoY); outY <= 46; outY++) {
    const tStretch = outY <= 41 ? torsoY : Math.round(torsoY * Math.max(0, (47 - outY) / 6));
    const y = Math.max(19, Math.min(46, outY - tStretch));
    const hairFactor = Math.max(0, Math.min(1, (y - 20) / 14));
    const coatFactor = Math.max(0, Math.min(1, (y - 34) / 12));
    for (let x = 0; x < 46; x++) {
      if (rightArmMode !== 'idle' && x <= 14 && y >= 30 && y <= 35) continue;
      if ((leftArmMode === 'cast' || leftArmMode === 'raise') && x >= 37 && y >= 27 && y <= 33) continue;

      const p = getPx(parts.torsoHairLegs, x, y);
      if (!p) continue;

      const isSilver =
        (p[0] === PAL.H_HI[0] || p[0] === PAL.H_LT[0] || p[0] === PAL.H_MD[0] || p[0] === PAL.H_SH[0] || p[0] === PAL.H_DP[0]) &&
        y <= 36 && (x <= 20 || x >= 34);

      let dxRow = 0;
      if (isSilver) {
        dxRow = Math.round(hairSway * hairFactor);
      } else if (y >= 35) {
        dxRow = Math.round(coatSway * coatFactor);
      }
      setPx(charLayer, bx + x + dxRow, by + outY, p);
    }
  }

  // 3) Draw Custom Left Arm Pose when raising magic or casting forward
  if (leftArmMode === 'raise') {
    drawSleeveAndHand(charLayer, bx + 36, by + 26 + torsoY, bx + 41, by + 20 + torsoY);
  } else if (leftArmMode === 'cast') {
    drawSleeveAndHand(charLayer, bx + 35, by + 28 + torsoY, bx + 45, by + 26 + torsoY);
  } else if (leftArmMode === 'hurt') {
    drawSleeveAndHand(charLayer, bx + 34, by + 29 + torsoY, bx + 38, by + 25 + torsoY);
  }

  // 4) Draw Head & Facial Expression on top of torso/neck
  const headSprite = parts.heads[face] || parts.heads.normal;
  for (let y = 0; y <= 24; y++) {
    // Subtle secondary sway on very bottom cheek-locks of head (y >= 20)
    const lockShift = y >= 21 ? Math.round(hairSway * 0.35) : 0;
    for (let x = 13; x <= 41; x++) {
      const p = getPx(headSprite, x, y);
      if (!p) continue;
      setPx(charLayer, bx + x + headX + lockShift, by + y + torsoY + headY, p);
    }
  }
  sealOutline4(charLayer);

  // 5) Prepare Rotated Ice-Crystal Staff (grip pivot in staff layer is (11, 30); default anchor in standing is (9, 30))
  const rotStaff = rotatePartCrisp(parts.staff, 11, 30, staffAngle, 28);
  const gripCellX = bx + 9 + staffDX;
  const gripCellY = by + 30 + torsoY + staffDY;
  const staffDrawX = gripCellX - rotStaff.pivotX;
  const staffDrawY = gripCellY - rotStaff.pivotY;

  if (!staffInFront) {
    blitLayer(cell, rotStaff.layer, staffDrawX, staffDrawY);
    blitLayer(cell, charLayer, 0, 0);
  } else {
    blitLayer(cell, charLayer, 0, 0);
    blitLayer(cell, rotStaff.layer, staffDrawX, staffDrawY);
  }

  // 6) Draw Custom Right Arm / Hand gripping the staff shaft cleanly!
  if (rightArmMode === 'raise') {
    drawSleeveAndHand(cell, bx + 18, by + 27 + torsoY, gripCellX, gripCellY);
  } else if (rightArmMode === 'forward') {
    drawSleeveAndHand(cell, bx + 23, by + 29 + torsoY, gripCellX, gripCellY);
  }

  // Compute exact crystal head tip position in cell coordinates for spell VFX alignment!
  const rad = (staffAngle * Math.PI) / 180;
  // Crystal center is (9, 11) relative to pivot (11, 30) -> vector (-2, -19)
  const vx = -2, vy = -19;
  const tipX = Math.round(gripCellX + vx * Math.cos(rad) - vy * Math.sin(rad));
  const tipY = Math.round(gripCellY + vx * Math.sin(rad) + vy * Math.cos(rad));

  return {
    headOffset: [bodyX + headX, torsoY + headY],
    staffTip: [tipX, tipY],
    leftHand: [bx + 42, by + 23 + torsoY],
  };
}

/**
 * Draws Chloe's navy/white flared mage sleeve with gold trim & small chibi hand from shoulder (x0,y0) to grip (x1,y1).
 */
function drawSleeveAndHand(layer, x0, y0, x1, y1) {
  const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    if (t < 0.62) {
      // Navy sleeve with top highlight
      setPx(layer, cx, cy - 2, PAL.OUT);
      setPx(layer, cx, cy - 1, PAL.NV_L);
      setPx(layer, cx, cy,     PAL.NV_B);
      setPx(layer, cx, cy + 1, PAL.NV_D);
      setPx(layer, cx, cy + 2, PAL.OUT);
    } else if (t < 0.82) {
      // Gold trim & white cuff
      setPx(layer, cx, cy - 2, PAL.OUT);
      setPx(layer, cx, cy - 1, PAL.SK_M);
      setPx(layer, cx, cy,     PAL.H_HI);
      setPx(layer, cx, cy + 1, PAL.H_MD);
      setPx(layer, cx, cy + 2, PAL.OUT);
    }
  }
  // Small pixel hand at (x1, y1)
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      setPx(layer, x1 + dx, y1 + dy, dy === -1 ? PAL.SK_L : PAL.SK_M);
    }
  }
  for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -2], [1, -2], [-1, 2], [1, 2]]) {
    if (!getPx(layer, x1 + ox, y1 + oy)) setPx(layer, x1 + ox, y1 + oy, PAL.OUT);
  }
}

// ======================== PIXEL-ART FROST VFX PRIMITIVES ========================

/**
 * Draws a crisp pixel-art snowflake (with 1px dark outline & bright frost core).
 */
function drawPixelSnowflake(layer, cx, cy, size = 2, bright = true) {
  const core = bright ? PAL.ICE_W : PAL.H_HI;
  const arm = bright ? PAL.ICE_L : PAL.ICE_M;
  const pts = [[0, 0, core]];
  if (size === 1) {
    pts.push([-1, 0, arm], [1, 0, arm], [0, -1, arm], [0, 1, arm]);
  } else if (size === 2) {
    pts.push(
      [-1, 0, core], [1, 0, core], [0, -1, core], [0, 1, core],
      [-2, 0, arm], [2, 0, arm], [0, -2, arm], [0, 2, arm],
      [-1, -1, PAL.ICE_M], [1, -1, PAL.ICE_M], [-1, 1, PAL.ICE_M], [1, 1, PAL.ICE_M]
    );
  } else {
    // Rich 6/8-point frost star crystal (size 3)
    pts.push(
      [-1, 0, core], [1, 0, core], [0, -1, core], [0, 1, core],
      [-2, 0, arm], [2, 0, arm], [0, -2, arm], [0, 2, arm],
      [-3, 0, PAL.ICE_M], [3, 0, PAL.ICE_M], [0, -3, PAL.ICE_M], [0, 3, PAL.ICE_M],
      [-1, -1, arm], [1, -1, arm], [-1, 1, arm], [1, 1, arm],
      [-2, -2, PAL.ICE_D], [2, -2, PAL.ICE_D], [-2, 2, PAL.ICE_D], [2, 2, PAL.ICE_D]
    );
  }
  const vfx = makeLayer(CELL_W, CELL_H);
  for (const [dx, dy, col] of pts) setPx(vfx, cx + dx, cy + dy, col);
  sealOutline4(vfx);
  blitLayer(layer, vfx, 0, 0);
}

/**
 * Draws an isometric perspective frost magic circle on the ground around (cx, cy).
 */
function drawFrostMagicCircle(layer, cx, cy, rx, ry, intensity = 1) {
  const vfx = makeLayer(CELL_W, CELL_H);
  const steps = Math.max(36, Math.round(rx * 3.2));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * rx);
    const py = Math.round(cy + Math.sin(a) * ry);
    const front = Math.sin(a) >= 0;
    const col = intensity >= 2
      ? (i % 3 === 0 ? PAL.ICE_W : front ? PAL.ICE_L : PAL.ICE_M)
      : (front ? PAL.ICE_L : PAL.ICE_D);
    setPx(vfx, px, py, col);
  }
  if (intensity >= 2) {
    // Inner rune ring & 6 hexagon nodes
    const irx = Math.round(rx * 0.62);
    const iry = Math.max(2, Math.round(ry * 0.62));
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      setPx(vfx, Math.round(cx + Math.cos(a) * irx), Math.round(cy + Math.sin(a) * iry), PAL.ICE_M);
    }
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.25;
      const nx = Math.round(cx + Math.cos(a) * rx);
      const ny = Math.round(cy + Math.sin(a) * ry);
      setPx(vfx, nx, ny, PAL.ICE_W);
      setPx(vfx, nx, ny - 1, PAL.ICE_L);
      if (intensity >= 3) {
        setPx(vfx, nx, ny - 2, PAL.ICE_W);
        setPx(vfx, nx, ny - 3, PAL.ICE_L);
      }
    }
  }
  sealOutline4(vfx);
  blitLayer(layer, vfx, 0, 0);
}

/**
 * Draws a razor-sharp barbed crystalline ice-lance shard flying right (`->`) with 1px dark outline!
 */
function drawIceShardProjectile(layer, tipX, tipY, len = 13) {
  const vfx = makeLayer(CELL_W, CELL_H);
  // Needle-sharp tip -> barbed crystal wings -> tapered frost tail
  for (let i = 0; i < len; i++) {
    const x = tipX - i;
    let halfH = 0;
    if (i <= 1) halfH = 0;
    else if (i <= 3) halfH = 1;
    else if (i === 4 || i === 5) halfH = 2; // Crystal barb flare!
    else if (i <= len - 4) halfH = 1;
    else halfH = 0;

    for (let dy = -halfH; dy <= halfH; dy++) {
      let col = PAL.ICE_M;
      if (dy === 0) col = i <= 4 ? PAL.ICE_W : i <= len - 3 ? PAL.H_HI : PAL.ICE_L;
      else if (dy < 0) col = i === 4 ? PAL.ICE_W : PAL.ICE_L;
      else col = i === 4 ? PAL.ICE_M : PAL.ICE_D;
      setPx(vfx, x, tipY + dy, col);
    }
  }
  sealOutline4(vfx);
  blitLayer(layer, vfx, 0, 0);
  // Crisp frost crystal wake particles
  if (tipX - len - 2 >= 0) setPx(layer, tipX - len - 2, tipY, PAL.ICE_L);
  if (tipX - len - 5 >= 0) setPx(layer, tipX - len - 5, tipY + (tipY % 2 === 0 ? -1 : 1), PAL.H_HI);
}

/**
 * Draws a vertical arcane casting ring at the staff crystal tip when firing spells forward!
 */
function drawVerticalCastRing(layer, cx, cy, ry = 8) {
  const vfx = makeLayer(CELL_W, CELL_H);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * 3);
    const py = Math.round(cy + Math.sin(a) * ry);
    setPx(vfx, px, py, i % 4 === 0 ? PAL.ICE_W : PAL.ICE_L);
  }
  setPx(vfx, cx, cy, PAL.ICE_W);
  sealOutline4(vfx);
  blitLayer(layer, vfx, 0, 0);
}

/**
 * Draws shattered crystal fragments flying apart during Hurt frames (20-23).
 */
function drawShatteredCrystalPieces(layer, cx, cy, step) {
  const vectors = [
    [-2, -3], [3, -4], [5, -1], [-3, 2], [2, 3], [4, 2],
  ];
  const vfx = makeLayer(CELL_W, CELL_H);
  vectors.forEach(([vx, vy], idx) => {
    if (step === 3 && idx % 2 === 1) return; // half fade out on final hurt frame
    const px = Math.round(cx + vx * step);
    const py = Math.round(cy + vy * step + (step >= 2 ? (step - 1) * 2 : 0)); // gravity drop
    setPx(vfx, px, py, idx % 2 === 0 ? PAL.ICE_W : PAL.ICE_L);
    if (step <= 2) {
      setPx(vfx, px + (vx > 0 ? -1 : 1), py, PAL.ICE_M);
      if (step === 1) setPx(vfx, px, py + 1, PAL.ICE_D);
    }
  });
  sealOutline4(vfx);
  blitLayer(layer, vfx, 0, 0);
}

// ======================== TRUE ARTICULATED COLLAPSE & LYING DOWN (24-28) ========================

/**
 * Builds frames 24..28 with authentic articulated collapse onto the ground baseline (FEET_Y = 87),
 * matching Sera & Nox's lying-down choreography (never a floating rotated cardboard cutout!).
 */
function drawFallingOrLyingChloe(cell, parts, frame) {
  if (frame === 24) {
    // Frame 24: Knees buckle, drops 4px, upper body leans back (-16 deg), pained shut eyes, staff tilts out
    const res = drawArticulatedChloe(cell, parts, {
      bodyX: -4,
      torsoY: 4,
      headX: -2,
      headY: 1,
      hairSway: -2,
      coatSway: 2,
      backFootX: -2,
      frontFootX: 2,
      face: 'pained',
      staffAngle: -26,
      staffDX: -3,
      staffDY: 2,
      leftArmMode: 'hurt',
    });
    drawShatteredCrystalPieces(cell, 90, 56, 2);
    return res.headOffset;
  }

  if (frame === 25) {
    // Frame 25: Collapsing to knees/hip on the ground, strictly clamped to FEET_Y = 87!
    const charLayer = makeLayer(CELL_W, CELL_H);
    const bx = BASE_X - 6;
    drawCollapsedSkirtOnGround(charLayer, bx + 26, FEET_Y, 19, 13);
    const upperSrc = makeLayer(46, 42);
    for (let y = 0; y <= 36; y++) {
      for (let x = 6; x <= 42; x++) {
        const p = y <= 24 ? getPx(parts.heads.pained, x, y) : getPx(parts.torsoHairLegs, x, y);
        if (p) setPx(upperSrc, x, y, p);
      }
    }
    const rotUpper = rotatePartCrisp(upperSrc, 27, 36, -25, 20);
    blitLayer(charLayer, rotUpper.layer, bx + 26 - rotUpper.pivotX, BASE_Y + 36 + 9 - rotUpper.pivotY);
    clampToBaseline(charLayer, FEET_Y);
    sealOutline4(charLayer);

    const rotStaff = rotatePartCrisp(parts.staff, 11, 30, -50, 28);
    const staffTmp = makeLayer(CELL_W, CELL_H);
    blitLayer(staffTmp, rotStaff.layer, bx + 5 - rotStaff.pivotX, BASE_Y + 38 - rotStaff.pivotY);
    shiftAboveBaseline(staffTmp, FEET_Y);
    blitLayer(cell, staffTmp, 0, 0);
    blitLayer(cell, charLayer, 0, 0);
    drawShatteredCrystalPieces(cell, 88, 60, 3);
    return [-14, 13];
  }

  if (frame === 26) {
    // Frame 26: Collapsing sideways onto the floor, strictly resting on FEET_Y = 87 (zero overflow below baseline!)
    const charLayer = makeLayer(CELL_W, CELL_H);
    const bx = BASE_X - 8;
    drawCollapsedSkirtOnGround(charLayer, bx + 31, FEET_Y, 22, 12);
    const upperSrc = makeLayer(46, 40);
    for (let y = 0; y <= 35; y++) {
      for (let x = 7; x <= 41; x++) {
        const p = y <= 24 ? getPx(parts.heads.pained, x, y) : getPx(parts.torsoHairLegs, x, y);
        if (p) setPx(upperSrc, x, y, p);
      }
    }
    const rotUpper = rotatePartCrisp(upperSrc, 27, 35, -54, 22);
    blitLayer(charLayer, rotUpper.layer, bx + 25 - rotUpper.pivotX, BASE_Y + 35 + 12 - rotUpper.pivotY);
    shiftAboveBaseline(charLayer, FEET_Y);
    sealOutline4(charLayer);

    const rotStaff = rotatePartCrisp(parts.staff, 11, 30, -76, 28);
    const staffTmp = makeLayer(CELL_W, CELL_H);
    blitLayer(staffTmp, rotStaff.layer, bx + 10 - rotStaff.pivotX, FEET_Y - 8 - rotStaff.pivotY);
    shiftAboveBaseline(staffTmp, FEET_Y);
    blitLayer(cell, charLayer, 0, 0);
    blitLayer(cell, staffTmp, 0, 0);
    return [-21, 19];
  }

  // Frames 27 & 28: Fully lying down horizontally on the floor baseline (maxY === FEET_Y = 87!)
  const settleY = frame === 27 ? -1 : 0;
  drawHorizontalLyingChloe(cell, parts, 77, FEET_Y + settleY);
  return null;
}

function clampToBaseline(layer, maxY) {
  for (let y = maxY + 1; y < layer.height; y++) {
    for (let x = 0; x < layer.width; x++) clearPx(layer, x, y);
  }
}

function shiftAboveBaseline(layer, targetMaxY) {
  let maxY = -1;
  for (let y = 0; y < layer.height; y++) {
    for (let x = 0; x < layer.width; x++) {
      if (getPx(layer, x, y) && y > maxY) maxY = y;
    }
  }
  if (maxY > targetMaxY) {
    const lift = maxY - targetMaxY;
    const copy = cloneLayer(layer);
    layer.data.fill(0);
    blitLayer(layer, copy, 0, -lift);
  }
}

function drawCollapsedSkirtOnGround(layer, cx, bottomY, halfW, h) {
  for (let dy = 0; dy < h; dy++) {
    const y = bottomY - dy;
    // Organic ruffled coat silhouette instead of straight trapezoid
    const wave = Math.round(Math.sin(dy * 0.9) * 1.2);
    const span = Math.max(6, Math.round(halfW * (1 - (dy / (h + 2)) * 0.46)) + (dy < 3 ? wave : 0));
    for (let dx = -span; dx <= span; dx++) {
      const x = cx + dx;
      const fold = (dx + dy) % 5 === 0;
      if (dy === 1 && Math.abs(dx) > 3) {
        setPx(layer, x, y, Math.abs(dx) % 2 === 0 ? PAL.SK_L : PAL.SK_M); // Gold trim braid
      } else if (dx >= -1 && dx <= 8 && dy >= 2 && dy <= h - 3) {
        setPx(layer, x, y, fold ? PAL.H_MD : dy > h / 2 ? PAL.H_HI : PAL.H_LT); // Pleated white inner dress
      } else {
        setPx(layer, x, y, dx < -3 ? (fold ? PAL.NV_M : PAL.NV_L) : dy < 4 ? PAL.NV_D : (fold ? PAL.NV_S : PAL.NV_B));
      }
    }
  }
  // Peeking navy boot tip on right
  for (let dy = 1; dy <= 3; dy++) {
    for (let dx = halfW - 2; dx <= halfW + 2; dx++) {
      setPx(layer, cx + dx, bottomY - dy, dy === 3 ? PAL.NV_L : PAL.NV_D);
    }
  }
  sealOutline4(layer);
}

/**
 * Hand-sculpted pixel-art horizontal lying-down Chloe + resting ice-crystal staff on the baseline (frames 27 & 28),
 * strictly aligned so the bottom-most pixels rest directly on floorY (<= 87)!
 */
function drawHorizontalLyingChloe(cell, parts, centerX, floorY) {
  const fig = makeLayer(CELL_W, CELL_H);

  // 1) Flowing Pooled Silver Hair Locks on the ground (x = centerX-31 .. centerX-7)
  for (let dy = 1; dy <= 11; dy++) {
    const y = floorY - dy;
    const strandNotch = dy <= 3 ? (dy % 2) * 2 : 0;
    const xStart = centerX - 31 + Math.floor(dy * 0.65) + strandNotch;
    const xEnd = centerX - 7;
    for (let x = xStart; x <= xEnd; x++) {
      const wave = (x + dy) % 4 === 0;
      const col = dy >= 8 ? PAL.H_HI : dy >= 5 ? (wave ? PAL.H_HI : PAL.H_LT) : dy >= 3 ? PAL.H_MD : PAL.H_SH;
      setPx(fig, x, y, col);
    }
  }

  // 2) Draped Navy Coat with Gold Trim Folds, Ruffled White Inner Dress & Two Tucked Boots
  for (let dy = 1; dy <= 13; dy++) {
    const y = floorY - dy;
    if (dy === 13 && true) {
      // Soft shoulder contour at top
      for (let x = centerX - 6; x <= centerX + 4; x++) setPx(fig, x, y, PAL.NV_L);
      continue;
    }
    const leftX = centerX - 9 + Math.floor(dy * 0.25);
    const rightX = centerX + 17 - Math.floor(dy * 0.5) + (dy <= 4 ? (dy % 2) : 0);
    for (let x = leftX; x <= rightX; x++) {
      const fold = (x - dy) % 5 === 0;
      let col = PAL.NV_B;
      if (dy >= 10) col = PAL.NV_L; // top-lit shoulder & hip ridge
      else if (dy === 2 && x >= centerX - 6 && x <= centerX + 13) col = (x % 3 === 0) ? PAL.SK_L : PAL.SK_M; // gold coat hem trim
      else if (x >= centerX + 6 && dy >= 3 && dy <= 8) col = fold ? PAL.H_MD : dy >= 6 ? PAL.H_HI : PAL.H_LT; // white inner skirt pleats
      else if (dy <= 3) col = PAL.NV_S;
      else col = fold ? PAL.NV_D : PAL.NV_M;

      // Brass/gold bodice clasp & waist belt detail
      if (x >= centerX - 1 && x <= centerX + 1 && dy >= 6 && dy <= 8) col = dy === 8 ? PAL.SK_L : PAL.BR_M;
      setPx(fig, x, y, col);
    }
  }

  // Two distinct small navy boots tucked on the right (upper boot slightly behind, lower boot in front)
  for (let dy = 1; dy <= 4; dy++) {
    for (let dx = 16; dx <= 21; dx++) {
      setPx(fig, centerX + dx, floorY - dy, dy === 4 ? PAL.NV_L : dy === 3 ? PAL.BR_M : PAL.NV_D);
    }
  }
  for (let dy = 4; dy <= 7; dy++) {
    for (let dx = 14; dx <= 19; dx++) {
      setPx(fig, centerX + dx, floorY - dy, dy === 7 ? PAL.NV_L : PAL.NV_S);
    }
  }

  // 3) Rotated Chibi Head (`rest` closed-eyes expression) resting on the silver hair cushion
  const rotHead = rotatePartCrisp(parts.heads.rest, 27, 15, -72, 18);
  blitLayer(fig, rotHead.layer, centerX - 15 - rotHead.pivotX, floorY - 12 - rotHead.pivotY);

  // Relaxed mage sleeve & hand over chest
  for (let dx = -5; dx <= -2; dx++) {
    setPx(fig, centerX + dx, floorY - 7, PAL.NV_L);
    setPx(fig, centerX + dx, floorY - 6, dx === -2 ? PAL.SK_M : PAL.NV_B);
  }
  setPx(fig, centerX - 1, floorY - 7, PAL.SK_L);
  setPx(fig, centerX,     floorY - 7, PAL.SK_L);
  setPx(fig, centerX - 1, floorY - 6, PAL.SK_M);

  shiftAboveBaseline(fig, floorY);
  sealOutline4(fig);
  blitLayer(cell, fig, 0, 0);

  // 4) Her exact Ice-Crystal Staff resting horizontally on the baseline (crystal head fully above floorY!)
  const rotStaff = rotatePartCrisp(parts.staff, 11, 30, -88, 28);
  const staffTmp = makeLayer(CELL_W, CELL_H);
  blitLayer(staffTmp, rotStaff.layer, centerX - 8 - rotStaff.pivotX, floorY - 6 - rotStaff.pivotY);
  shiftAboveBaseline(staffTmp, floorY);
  blitLayer(cell, staffTmp, 0, 0);
}

// ======================== MAIN 32-FRAME SHEET BUILDER ========================

function buildAll32Frames() {
  const stPng = PNG.sync.read(fs.readFileSync(STANDING_PATH));
  const parts = decomposeChloe(stPng);
  const sheet = new PNG({ width: CELL_W * COLS, height: CELL_H * ROWS });
  const headsOut = [];

  for (let n = 0; n < 32; n++) {
    const cell = makeLayer(CELL_W, CELL_H);
    let headOff = null;

    if (n <= 7) {
      // ==================== 0-7: IDLE LOOP ====================
      // Seamless 8-frame loop: long silver hair sways gently, small ice crystal floats near her hand
      const bobSeq  = [0, 0, -1, -1, -1, -1, 0, 0];
      const hairSeq = [0, 1, 1, 2, 1, 0, -1, -1];
      const coatSeq = [0, 0, 1, 1, 1, 0, 0, -1];
      const crysY   = [0, -1, -2, -3, -2, -1, 0, 1];
      const crysX   = [0, 0, 1, 0, -1, 0, 0, 0];

      if (n === 0) {
        // Frame 0 matches canonical standing sprite pixel-for-pixel at (BASE_X, BASE_Y)!
        blitLayer(cell, stPng, BASE_X, BASE_Y);
        headOff = [0, 0];
      } else {
        const res = drawArticulatedChloe(cell, parts, {
          bodyX: 0,
          torsoY: bobSeq[n],
          hairSway: hairSeq[n],
          coatSway: coatSeq[n],
          face: 'normal',
          staffAngle: n >= 2 && n <= 5 ? -2 : 0,
          staffDY: n >= 3 && n <= 4 ? -1 : 0,
        });
        headOff = res.headOffset;
        // Floating ice crystal above her open left palm
        const cx = BASE_X + 38 + crysX[n];
        const cy = BASE_Y + 17 + bobSeq[n] + crysY[n];
        blitLayer(cell, parts.crystal, cx, cy);
        // Subtle frost mote sparkle on peak float frames
        if (n === 3 || n === 4) {
          setPx(cell, cx + 4, cy - 2, PAL.ICE_W);
        } else if (n === 7) {
          setPx(cell, cx + 8, cy + 4, PAL.ICE_L);
        }
      }
    } else if (n <= 12) {
      // ==================== 8-12: SKILL (RAISES STAFF, FROST CIRCLE & SNOWFLAKES, PEAK AT 11) ====================
      const idx = n - 8; // 0..4 (frame 11 is idx 3 = PEAK!)
      const liftStaffY = [-3, -7, -11, -15, -10][idx];
      const staffAng   = [-4, 0, 3, 5, 2][idx];
      const staffDX    = [-1, -1, 0, 0, 0][idx]; // Keep staff clearly visible beside her head, never occluded!
      const torsoBob   = [0, -1, -1, -2, -1][idx];
      const hairSpread = [-1, -1, -2, -2, -1][idx];
      const circleRX   = [16, 24, 31, 37, 29][idx];
      const circleRY   = [3, 4, 5, 6, 5][idx]; // Centered at FEET_Y - 2 = 85 -> max Y = 91 (zero bottom clip!)
      const circleInt  = [1, 1, 2, 3, 2][idx];

      // Ground frost magic circle (drawn behind/under her boots, 100% inside 160x96 cell!)
      drawFrostMagicCircle(cell, 77, FEET_Y - 2, circleRX, circleRY, circleInt);

      const res = drawArticulatedChloe(cell, parts, {
        bodyX: 0,
        torsoY: torsoBob,
        headY: idx === 3 ? -1 : 0,
        hairSway: hairSpread,
        coatSway: -hairSpread,
        face: idx >= 1 ? 'cast' : 'normal',
        staffAngle: staffAng,
        staffDX,
        staffDY: liftStaffY,
        rightArmMode: 'raise',
        leftArmMode: 'raise',
      });
      headOff = res.headOffset;

      // Floating hand crystal rises & orbits with arcane frost energy
      const hcX = BASE_X + 40 + (idx === 3 ? 2 : 1);
      const hcY = BASE_Y + 14 - idx * 2;
      blitLayer(cell, parts.crystal, hcX, hcY);

      // Orbiting snowflakes around Chloe & her raised staff crystal (PEAK brilliance at Frame 11!)
      const [tipX, tipY] = res.staffTip;
      if (n === 8) {
        drawPixelSnowflake(cell, tipX - 6, tipY + 2, 1, false);
        drawPixelSnowflake(cell, 99, 64, 1, false);
      } else if (n === 9) {
        drawPixelSnowflake(cell, tipX - 8, tipY - 1, 2, true);
        drawPixelSnowflake(cell, 104, 54, 2, false);
        drawPixelSnowflake(cell, 48, 68, 1, true);
      } else if (n === 10) {
        drawPixelSnowflake(cell, tipX - 7, tipY - 5, 2, true);
        drawPixelSnowflake(cell, 43, 50, 2, true);
        drawPixelSnowflake(cell, 108, 46, 2, true);
        drawPixelSnowflake(cell, 103, 70, 1, false);
      } else if (n === 11) {
        // FRAME 11 PEAK: Radiant snowflakes & ascending frost motes framing Chloe!
        drawPixelSnowflake(cell, tipX - 8, tipY - 4, 3, true);
        drawPixelSnowflake(cell, tipX + 8, tipY - 8, 2, true);
        drawPixelSnowflake(cell, 40, 46, 3, true);
        drawPixelSnowflake(cell, 111, 40, 3, true);
        drawPixelSnowflake(cell, 45, 70, 2, true);
        drawPixelSnowflake(cell, 108, 67, 2, true);
        drawPixelSnowflake(cell, 84, 19, 2, true);
      } else if (n === 12) {
        drawPixelSnowflake(cell, tipX - 7, tipY - 3, 2, true);
        drawPixelSnowflake(cell, 43, 48, 2, false);
        drawPixelSnowflake(cell, 108, 45, 2, false);
        drawPixelSnowflake(cell, 105, 69, 1, false);
      }
    } else if (n <= 15) {
      // ==================== 13-15: STEP BACK ====================
      // Keep staff crystal head clearly visible on her right side (never hidden behind silver hair!)
      const idx = n - 13; // 0..2
      const stepX  = [4, 2, 0][idx];
      const fFoot  = [2, 1, 0][idx];
      const bFoot  = [-2, -1, 0][idx];
      const sAng   = [3, 1, 0][idx];
      const res = drawArticulatedChloe(cell, parts, {
        bodyX: stepX,
        torsoY: idx === 0 ? 1 : 0,
        hairSway: [2, 1, 0][idx],
        coatSway: [2, 1, 0][idx],
        frontFootX: fFoot,
        backFootX: bFoot,
        face: 'normal',
        staffAngle: sAng,
        staffDX: [-1, 0, 0][idx],
        staffDY: [-3, -1, 0][idx],
      });
      headOff = res.headOffset;
      blitLayer(cell, parts.crystal, BASE_X + 38 + stepX, BASE_Y + 17 + idx - 1);
      if (idx <= 1) {
        drawPixelSnowflake(cell, 104 + idx * 3, 52 + idx * 4, 1, false);
      }
    } else if (n <= 19) {
      // ==================== 16-19: ATTACK (CASTS FORWARD, VOLLEY OF ICE SHARDS FLIES RIGHT — SPELL!) ====================
      // Staff extends cleanly in front of her body (clear of her face!), firing a 5-shard crystalline volley right!
      const idx = n - 16; // 0..3
      const leanX   = [4, 6, 5, 3][idx];
      const sAng    = [54, 64, 62, 48][idx];
      const sDX     = [24, 27, 26, 22][idx];
      const sDY     = [0, -1, -1, 0][idx];

      // Trim lower butt of staff slightly during forward extension so her left arm/sleeve holds it naturally
      const forwardParts = { ...parts, staff: makeForwardStaff(parts.staff) };

      const res = drawArticulatedChloe(cell, forwardParts, {
        bodyX: leanX,
        torsoY: idx === 1 || idx === 2 ? 1 : 0,
        headX: 1,
        hairSway: -2,
        coatSway: -2,
        frontFootX: 3,
        backFootX: -2,
        face: idx <= 2 ? 'cast' : 'normal',
        staffAngle: sAng,
        staffDX: sDX,
        staffDY: sDY,
        staffInFront: true,
        rightArmMode: 'forward',
        leftArmMode: 'cast',
      });
      headOff = res.headOffset;

      const [tipX, tipY] = res.staffTip;

      if (n === 16) {
        drawVerticalCastRing(cell, tipX + 5, tipY + 1, 9);
        drawPixelSnowflake(cell, tipX + 1, tipY, 2, true);
        drawIceShardProjectile(cell, tipX + 17, tipY - 4, 11);
        drawIceShardProjectile(cell, tipX + 21, tipY + 2, 13);
        drawIceShardProjectile(cell, tipX + 15, tipY + 7, 10);
      } else if (n === 17) {
        drawVerticalCastRing(cell, tipX + 4, tipY + 1, 10);
        drawIceShardProjectile(cell, 141, tipY - 8, 14);
        drawIceShardProjectile(cell, 148, tipY - 1, 16);
        drawIceShardProjectile(cell, 138, tipY + 6, 13);
        drawIceShardProjectile(cell, 127, tipY - 4, 11);
        drawIceShardProjectile(cell, 130, tipY + 11, 11);
        drawPixelSnowflake(cell, tipX + 9, tipY, 2, true);
      } else if (n === 18) {
        drawVerticalCastRing(cell, tipX + 4, tipY + 1, 7);
        drawIceShardProjectile(cell, 155, tipY - 8, 14);
        drawIceShardProjectile(cell, 158, tipY - 1, 15);
        drawIceShardProjectile(cell, 152, tipY + 6, 13);
        drawIceShardProjectile(cell, 142, tipY - 4, 11);
        drawIceShardProjectile(cell, 145, tipY + 11, 11);
        drawPixelSnowflake(cell, 125, tipY - 5, 1, true);
        drawPixelSnowflake(cell, 131, tipY + 5, 1, false);
      } else if (n === 19) {
        drawIceShardProjectile(cell, 158, tipY - 4, 11);
        drawIceShardProjectile(cell, 157, tipY + 5, 10);
        drawPixelSnowflake(cell, 142, tipY - 1, 2, false);
        drawPixelSnowflake(cell, 128, tipY + 4, 1, false);
        drawPixelSnowflake(cell, tipX + 4, tipY, 1, true);
      }
    } else if (n <= 23) {
      // ==================== 20-23: HURT (RECOILS, EYES SHUT, PAINED FACE, FROST CRYSTALS SHATTER) ====================
      const idx = n - 20; // 0..3
      const recoilX = [-4, -9, -8, -4][idx];
      const headBack = [-1, -2, -1, 0][idx];
      const res = drawArticulatedChloe(cell, parts, {
        bodyX: recoilX,
        torsoY: [0, 1, 1, 0][idx],
        headX: headBack,
        headY: [0, 1, 1, 0][idx],
        hairSway: [2, 3, 2, 1][idx], // hair whips forward from backward recoil!
        coatSway: [1, 2, 2, 1][idx],
        frontFootX: [1, 2, 1, 0][idx],
        backFootX: [0, -1, -1, 0][idx],
        face: 'pained',
        staffAngle: [-10, -22, -18, -8][idx],
        staffDX: [-1, -3, -2, -1][idx],
        leftArmMode: 'hurt',
      });
      headOff = res.headOffset;

      // Floating frost crystal shatters into sharp fragments!
      const shX = BASE_X + 41 + recoilX;
      const shY = BASE_Y + 21;
      if (idx === 0) {
        // Impact flash & fracture lines across crystal
        blitLayer(cell, parts.crystal, shX, shY);
        setPx(cell, shX + 3, shY + 4, PAL.ICE_W);
        setPx(cell, shX + 4, shY + 5, PAL.OUT);
        setPx(cell, shX + 5, shY + 6, PAL.ICE_W);
        drawShatteredCrystalPieces(cell, shX + 4, shY + 5, 1);
      } else {
        drawShatteredCrystalPieces(cell, shX + 4, shY + 5, idx);
      }
    } else if (n <= 28) {
      // ==================== 24-28: FALLING AND LYING DOWN ====================
      headOff = drawFallingOrLyingChloe(cell, parts, n);
    } else {
      // ==================== 29-31: EMPTY ====================
      // Leave completely transparent
    }

    if (n <= 28) {
      headsOut.push(headOff);
    }

    // Copy cell into 1280x384 master sheet
    const col = n % COLS;
    const row = Math.floor(n / COLS);
    blitLayer(sheet, cell, col * CELL_W, row * CELL_H);
  }

  return { sheet, headsOut, stPng };
}

/**
 * Also builds the 3-frame fallback sheet (360x92: Stand, Skill Raise, Spell Cast) & purple mirror alt
 * so even legacy 3-frame views NEVER show the old melee scythe arc!
 */
function build3FrameUnitSheets(sheet1280) {
  const w = 120, h = 92;
  const out = new PNG({ width: w * 3, height: h });
  // Pick frame 0 (stand), frame 11 (skill peak), frame 17 (ice shard volley spell)
  // Crop from 160x96 (feet at 77,87) -> 120x92 (feet at 60,83): crop offset sx=17, sy=4
  const pickFrames = [0, 11, 17];
  pickFrames.forEach((fn, idx) => {
    const cx = (fn % COLS) * CELL_W;
    const cy = Math.floor(fn / COLS) * CELL_H;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const sx = cx + 17 + x;
        const sy = cy + 4 + y;
        if (sx < 0 || sy < 0 || sx >= sheet1280.width || sy >= sheet1280.height) continue;
        const si = (sy * sheet1280.width + sx) * 4;
        if (sheet1280.data[si + 3] === 0) continue;
        const di = (y * out.width + (idx * w + x)) * 4;
        out.data[di] = sheet1280.data[si];
        out.data[di + 1] = sheet1280.data[si + 1];
        out.data[di + 2] = sheet1280.data[si + 2];
        out.data[di + 3] = 255;
      }
    }
  });

  // Mirror dark-amethyst rival tint (`chloe_alt.png`)
  const alt = new PNG({ width: out.width, height: out.height });
  for (let i = 0; i < out.data.length; i += 4) {
    if (out.data[i + 3] === 0) continue;
    const r = out.data[i], g = out.data[i + 1], b = out.data[i + 2];
    if (r <= 16 && g <= 16 && b <= 24) {
      alt.data[i] = r; alt.data[i + 1] = g; alt.data[i + 2] = b; alt.data[i + 3] = 255;
    } else {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      alt.data[i]     = Math.min(255, Math.round(r * 0.55 + lum * 0.52 + 28));
      alt.data[i + 1] = Math.min(255, Math.round(g * 0.52 + lum * 0.28));
      alt.data[i + 2] = Math.min(255, Math.round(b * 0.65 + lum * 0.50 + 36));
      alt.data[i + 3] = 255;
    }
  }
  return { unit3: out, unit3Alt: alt };
}

function main() {
  const { sheet, headsOut } = buildAll32Frames();
  const sheetBuf = PNG.sync.write(sheet);

  const targets1280 = [
    path.join(ROOT_DIR, 'art_catalog', '01_주인공', '전투모션_기본몸체', 'chloe_moves.png'),
    path.join(ROOT_DIR, 'art_catalog', '01_주인공', '전투유닛_및_미러전', 'chloe_moves.png'),
    path.join(ROOT_DIR, 'public', 'assets', 'gear', 'chloe_moves.png'),
    path.join(ROOT_DIR, 'public', 'assets', 'units', 'chloe_moves.png'),
  ];
  for (const t of targets1280) {
    fs.mkdirSync(path.dirname(t), { recursive: true });
    fs.writeFileSync(t, sheetBuf);
  }

  const { unit3, unit3Alt } = build3FrameUnitSheets(sheet);
  const u3Buf = PNG.sync.write(unit3);
  const u3AltBuf = PNG.sync.write(unit3Alt);
  for (const p of [
    path.join(ROOT_DIR, 'art_catalog', '01_주인공', '전투유닛_및_미러전', 'chloe.png'),
    path.join(ROOT_DIR, 'public', 'assets', 'units', 'chloe.png'),
  ]) fs.writeFileSync(p, u3Buf);

  for (const p of [
    path.join(ROOT_DIR, 'art_catalog', '01_주인공', '전투유닛_및_미러전', 'chloe_alt.png'),
    path.join(ROOT_DIR, 'public', 'assets', 'units', 'chloe_alt.png'),
  ]) fs.writeFileSync(p, u3AltBuf);

  // Quantitative pixel audit
  const colors = new Set();
  let semi = 0;
  for (let i = 0; i < sheet.data.length; i += 4) {
    const a = sheet.data[i + 3];
    if (a > 0) {
      colors.add(`${sheet.data[i]},${sheet.data[i + 1]},${sheet.data[i + 2]}`);
      if (a !== 255) semi++;
    }
  }
  console.log(`[buildChloeMoves] Saved 1280x384 sheet (${sheetBuf.length}B), palette=${colors.size} colors, semiTransparent=${semi}`);
  console.log('HERO_MOVES.chloe.heads =', JSON.stringify(headsOut));
}

main();
