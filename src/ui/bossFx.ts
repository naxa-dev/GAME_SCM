import type { Faction } from '../art/factions';
import type { BossMove } from '../types';
import { NORMAL_PACE, playFx } from './fxSprites';
import type { PixelVfxLayer } from './pixelVfx';

/** Signature attacks of the bosses, drawn on the pixel effect canvas. Visual only. */
export type BossKind = 'dragon' | 'surt' | 'leviathan' | 'skadi' | 'treant' | 'fenrir' | 'seraph' | 'sol' | 'demon' | 'stag';

interface Pt {
  x: number;
  y: number;
}

const HOLY = ['#fffdf2', '#ffe39a', '#e8c25a', '#b07c2c', '#66491c'];
const SOLAR = ['#fffef4', '#ffe68a', '#f29f38', '#b83c1a', '#4d140a'];
const MAGMA = ['#fff3c4', '#ffb14a', '#e8561e', '#8f1d12', '#1c0b09'];
const FROST = ['#f2fcff', '#a8ecff', '#52b8e8', '#216096', '#0c2340'];
const VENOM = ['#eafff2', '#82f5b0', '#34c278', '#176642', '#0a2419'];
const ABYSS = ['#f3e6ff', '#c79af0', '#9460c4', '#5a2e8a', '#1d1030'];
const ECLIPSE = ['#fafcff', '#f6cc62', '#74e6ff', '#8e5ef0', '#16132b'];

/** Repeatable noise so every frame of an effect keeps its own grain. */
const rnd = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Plays the attack and resolves when it lands, so the hit reaction can start. */
export function playBossAttack(vfx: PixelVfxLayer, kind: BossKind, from: Pt, to: Pt, fast: boolean, crowd = 1): Promise<void> {
  const speed = fast ? 0.55 : NORMAL_PACE;
  const a = vfx.toCanvas(from.x, from.y);
  const b = vfx.toCanvas(to.x, to.y);
  const dir = Math.sign(b.x - a.x) || 1;
  const s = vfx.artScale;

  const host = vfx.host;
  const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms * speed));

  if (kind === 'stag') {
    // God-King of the Obsidian Constellation: sweeps a Black-Sun Eclipse Crescent + streaking Star-Blades, then erupts Astral Judgement Pillars!
    const flip = dir > 0;
    const turn = Math.round((Math.atan2(b.y - 16 * s - (a.y - 24 * s), b.x - a.x) * 180) / Math.PI) + (flip ? 0 : 180);
    playFx(host, 'eclipse_slash', {
      from, to, centred: true, flip, turn, dur: 430 * speed, steps: 8,
      keys: [
        { go: 0.06, x: dir * 24, y: -24, sx: 0.9, sy: 0.9, alpha: 1 },
        { go: 0.55, y: -20, sx: 1.15, sy: 1.15, at: 0.48 },
        { go: 1.0, y: -16, sx: 1.35, sy: 1.25, alpha: 0.95, at: 0.86 },
        { go: 1.05, y: -16, sx: 1.5, sy: 1.4, alpha: 0 },
      ],
    });
    for (let i = 0; i < 6; i++) {
      const sz = 0.6 + rnd(i) * 0.45;
      playFx(host, 'soul_puff', {
        from, to, centred: true, turn: turn - 135, dur: 380 * speed, delay: i * 34 * speed, steps: 6,
        keys: [
          { go: 0.05, x: dir * 20, y: -26 + (i - 2.5) * 6, sx: 0.4, sy: 0.4 },
          { go: 0.55, y: -20 + (rnd(i + 3) - 0.5) * 16, sx: sz, sy: sz, at: 0.5 },
          { go: 1, x: (rnd(i + 7) - 0.5) * 14, y: -14, sx: sz * 0.8, sy: sz * 0.8, alpha: 0 },
        ],
      });
    }
    [[0, 0, 1.25], [-20, 5, 0.88], [20, 4, 0.92]].forEach(([x, y, z], i) =>
      playFx(host, i === 0 ? 'star_pillar' : 'soul_blast', {
        from: to, dur: 580 * speed, delay: (330 + i * 55) * speed, flip: i === 1,
        keys: [
          { x, y: y + 6, up: 0, sx: z * 0.85, sy: z * 0.4 },
          { x, y: y + 6, up: 1, sx: z, sy: z * 1.18, at: 0.28 },
          { x, y: y + 6, up: 1, sx: z * 0.95, sy: z, at: 0.72 },
          { x, y: y + 6, up: 1, sx: z * 0.55, sy: z * 0.6, alpha: 0 },
        ],
      })
    );
    playFx(host, 'eclipse_seal', {
      from: to, centred: true, dur: 560 * speed, delay: 320 * speed, steps: 7,
      keys: [
        { y: -16, sx: 0.45, sy: 0.45, alpha: 0.9 },
        { y: -16, sx: 1.25, sy: 1.1, at: 0.36 },
        { y: -16, sx: 1.45, sy: 1.25, alpha: 0 },
      ],
    });
    return vfx.addEffect(760 * speed, 0.38, (ctx, t, w, h) => {
      if (t < 0.44) {
        ctx.fillStyle = `rgba(14,12,32,${(Math.sin((t / 0.44) * Math.PI) * 0.36).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (t > 0.32) {
        const p = Math.min(1, (t - 0.32) / 0.68);
        const fade = Math.max(0, 1 - p);
        const cy = b.y - 18 * s;
        // Black-Sun Total Eclipse corona ring + diagonal golden-cyan star cross at target!
        const rad = Math.round((12 + p * 42) * s);
        for (let i = 0; i < 28; i++) {
          const an = (i / 28) * Math.PI * 2 + p * 0.6;
          ctx.fillStyle = ECLIPSE[i % 4];
          const sz = Math.max(2, Math.round((i % 4 === 0 ? 5 : 3) * s * fade));
          ctx.fillRect(Math.round(b.x + Math.cos(an) * rad), Math.round(cy + Math.sin(an) * rad * 0.65), sz, sz);
        }
        if (p < 0.55) {
          const coreR = Math.round(9 * s * (1 - p * 0.7));
          ctx.fillStyle = ECLIPSE[1];
          ctx.fillRect(Math.round(b.x - coreR - 2), Math.round(cy - coreR - 2), (coreR + 2) * 2, (coreR + 2) * 2);
          ctx.fillStyle = ECLIPSE[4];
          ctx.fillRect(Math.round(b.x - coreR), Math.round(cy - coreR), coreR * 2, coreR * 2);
        }
      }
    });
  }

  if (kind === 'dragon') {
    // Striking down the screen (a rival dragon on a phone) the breath leaves low and towards the target, not off to the side
    const down = b.y - a.y > 30 * s;
    // On a phone the figure is drawn larger, so the breath starts further out, past the snout, where it can be seen
    const tall = host.clientHeight > host.clientWidth;
    // My dragon on a phone stands just below and beside its target with its head next to it: the stream starts at the
    // snout, worked back from the target (14% across, 10% down), so it is seen leaving the mouth instead of the body
    const upPhone = tall && !down;
    const src: Pt = upPhone ? { x: to.x - dir * 14, y: to.y + 10 } : from;
    const sa = upPhone ? vfx.toCanvas(src.x, src.y) : a;
    const mx = upPhone ? 0 : dir * (down ? 16 : 35);
    const my = upPhone ? 0 : down ? -30 : -60;
    // The drawn fireball flies down-left; turn it towards the target in eighths
    const turn = Math.round(((Math.atan2(b.y - 14 * s - (sa.y + my * 2.2 * s), b.x - (sa.x + mx * 2.2 * s)) * 180) / Math.PI - 135) / 45) * 45;
    // On a phone the dragon keeps its wind-up pose (its drawn breath points sideways), so the coded breath is the whole
    // show: a longer, thicker stream of fire from the mouth to the target
    // Fewer, closer puffs on a phone: the same thick stream with fewer elements for a slow phone to draw
    // Several targets at once (a breath over a row): fewer puffs each, so a slow phone keeps its frame rate
    const puffs = crowd >= 2 ? 8 : tall ? 10 : 11;
    for (let i = 0; i < puffs; i++) {
      const size = (0.75 + rnd(i) * 0.5) * (tall ? 1.35 : 1);
      playFx(host, 'puff', {
        from: src, to, centred: true, turn, dur: 400 * speed, delay: i * (tall ? 18 : 30) * speed, steps: 6,
        keys: [
          { go: 0, x: mx, y: my, sx: 0.4, sy: 0.4 },
          { go: 0.5, x: mx / 2 + (rnd(i + 3) - 0.5) * 14, y: (my - 16) / 2 + (rnd(i + 5) - 0.5) * 14, sx: size, sy: size, at: 0.5 },
          { go: 1, x: (rnd(i + 7) - 0.5) * 16, y: -16 + (rnd(i + 9) - 0.5) * 16, sx: size * 0.9, sy: size * 0.9, alpha: 0.4 },
        ],
      });
    }
    [[0, 0, 1.25], [-19, 5, 0.85], [20, 3, 0.95]].forEach(([x, y, z], i) =>
      playFx(host, 'blast', {
        from: to, dur: 560 * speed, delay: ((tall ? 200 : 260) + i * 60) * speed, flip: i === 1,
        keys: [{ x, y: y + 5, sx: z, sy: z * 0.3 }, { x, y: y + 5, sx: z, sy: z * 1.15, at: 0.3 }, { x, y: y + 5, sx: z * 0.9, sy: z, at: 0.7 }, { x, y: y + 5, sx: z * 0.5, sy: z * 0.5, alpha: 0 }],
      })
    );
    return wait(tall ? 220 : 280);
  }

  if (kind === 'leviathan') {
    const flip = dir < 0;
    [[0, 1.15, 0], [130, 0.75, -26]].forEach(([delay, z, lag]) =>
      playFx(host, 'wave', {
        from, to, flip, dur: 760 * speed, delay: delay * speed, steps: 9,
        keys: [
          { go: 0, x: dir * 34, y: 12, sx: z * 0.7, sy: z * 0.25 },
          { go: 0.55, x: dir * lag, y: 12, sx: z, sy: z * 1.15, at: 0.45 },
          { go: 1, x: dir * lag, y: 12, sx: z * 1.1, sy: z, at: 0.78 },
          { go: 1, x: dir * (lag + 34), y: 14, sx: z * 1.2, sy: z * 0.15 },
        ],
      })
    );
    [[0, 1.2, 0], [-24, 0.8, 60], [22, 0.9, 90]].forEach(([x, z, d]) =>
      playFx(host, 'splash', {
        from: to, dur: 480 * speed, delay: (380 + d) * speed,
        keys: [{ x, y: 10, sx: z, sy: z * 0.3 }, { x, y: 10, sx: z, sy: z * 1.15, at: 0.35 }, { x, y: 10, sx: z, sy: z * 0.8, alpha: 0 }],
      })
    );
    return wait(400);
  }

  if (kind === 'treant') {
    for (let i = 0; i < 6; i++) {
      const go = 0.16 + i * 0.13;
      playFx(host, 'root', {
        from, to, flip: i % 2 === 0, dur: 620 * speed, delay: i * 45 * speed,
        keys: [{ go, y: 8, up: 0, x: (rnd(i) - 0.5) * 12 }, { go, y: 8, up: 1, at: 0.2, x: (rnd(i) - 0.5) * 12 }, { go, y: 8, up: 1, at: 0.75, x: (rnd(i) - 0.5) * 12 }, { go, y: 8, up: 0, x: (rnd(i) - 0.5) * 12 }],
      });
    }
    playFx(host, 'roots', {
      from: to, dur: 760 * speed, delay: 400 * speed,
      keys: [{ y: 12, up: 0, sx: 1.1, sy: 1.2 }, { y: 12, up: 1, sx: 1.1, sy: 1.25, at: 0.12 }, { y: 12, up: 1, sx: 1.1, sy: 1.1, at: 0.78 }, { y: 12, up: 0, sx: 1.1, sy: 1.1 }],
    });
    return wait(300);
  }

  if (kind === 'seraph') {
    return vfx.addEffect(900 * speed, 0.48, (ctx, t, _w, h) => {
      const open = Math.min(1, t / 0.28) * (t > 0.82 ? Math.max(0, 1 - (t - 0.82) / 0.18) : 1);
      for (let k = 3; k >= 0; k--) {
        ctx.fillStyle = [HOLY[0], HOLY[1], HOLY[2], 'rgba(232,194,90,0.35)'][k];
        const half = [4, 9, 16, 28][k] * s * open;
        ctx.fillRect(Math.round(b.x - half), 0, Math.round(half * 2), Math.round(b.y + 4 * s));
      }
      const fall = Math.min(1, Math.max(0, (t - 0.3) / 0.2));
      const tip = -60 * s + (b.y + 4 * s + 60 * s) * fall * fall;
      const blade = (X: number, Y: number, len: number, wide: number) => {
        ctx.fillStyle = HOLY[4];
        ctx.fillRect(Math.round(X - wide / 2 - 1), Math.round(Y - len), Math.round(wide) + 2, Math.round(len - wide));
        ctx.fillStyle = HOLY[0];
        ctx.fillRect(Math.round(X - wide / 2), Math.round(Y - len), Math.round(wide / 2), Math.round(len - wide));
        ctx.fillStyle = HOLY[1];
        ctx.fillRect(Math.round(X), Math.round(Y - len), Math.round(wide / 2), Math.round(len - wide));
        for (let q = 0; q < wide; q += 2) {
          ctx.fillStyle = HOLY[q < wide / 2 ? 0 : 1];
          ctx.fillRect(Math.round(X - (wide - q) / 2), Math.round(Y - wide + q), Math.max(1, Math.round(wide - q)), 2);
        }
        ctx.fillStyle = HOLY[2];
        ctx.fillRect(Math.round(X - wide * 1.5), Math.round(Y - len - 4 * s), Math.round(wide * 3), Math.ceil(4 * s));
        ctx.fillRect(Math.round(X - 2 * s), Math.round(Y - len - 18 * s), Math.ceil(4 * s), Math.ceil(16 * s));
      };
      if (t < 0.9) {
        blade(b.x, tip, 92 * s, 14 * s);
        for (let i = 0; i < 4; i++) {
          const f2 = Math.min(1, Math.max(0, (t - 0.42 - i * 0.05) / 0.16));
          if (f2 > 0) blade(b.x + [-34, 30, -17, 46][i] * s, -40 * s + (b.y + [8, 12, -8, -4][i] * s + 40 * s) * f2 * f2, 44 * s, 7 * s);
        }
      }
      if (t > 0.5) {
        const p = (t - 0.5) / 0.5;
        for (let i = 0; i < 24; i++) {
          const an = (i / 24) * Math.PI * 2;
          ctx.fillStyle = HOLY[i % 3];
          ctx.fillRect(Math.round(b.x + Math.cos(an) * p * 74 * s), Math.round(b.y + Math.sin(an) * p * 36 * s), 4, 4);
        }
      }
      void h;
    });
  }

  if (kind === 'surt') {
    [[0, 0, 1.3], [-22, 6, 0.9], [22, 4, 0.95]].forEach(([x, y, z], i) =>
      playFx(host, 'blast', {
        from: to, dur: 540 * speed, delay: (240 + i * 65) * speed, flip: i === 1,
        keys: [{ x, y: y + 5, sx: z, sy: z * 0.3 }, { x, y: y + 5, sx: z, sy: z * 1.2, at: 0.3 }, { x, y: y + 5, sx: z * 0.9, sy: z, at: 0.7 }, { x, y: y + 5, sx: z * 0.5, sy: z * 0.5, alpha: 0 }],
      })
    );
    return vfx.addEffect(760 * speed, 0.38, (ctx, t, w, h) => {
      if (t < 0.42) {
        ctx.fillStyle = `rgba(48,14,8,${(Math.sin((t / 0.42) * Math.PI) * 0.34).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      const arcs = [[-0.74, 0.0, 18], [0.18, 0.14, 13]];
      arcs.forEach(([ang, start, w0]) => {
        const p = (t - start) / 0.38;
        if (p <= 0 || p >= 1.25) return;
        const reach = Math.min(1, p * 3.0);
        const thick = w0 * s * (p < 0.45 ? 1 : Math.max(0, 1 - (p - 0.45) / 0.8));
        const len = 138 * s;
        for (let q = -len; q <= len; q += 2) {
          const u = (q * dir + len) / (2 * len);
          if (u > reach) continue;
          const half = (thick / 2) * (1 - Math.pow(Math.abs(q) / len, 2));
          if (half < 0.6) continue;
          const X = b.x + q * Math.cos(ang);
          const Y = b.y - 18 * s + q * Math.sin(ang);
          ctx.fillStyle = MAGMA[3];
          ctx.fillRect(Math.round(X), Math.round(Y - half - 2), 3, Math.ceil(half * 2 + 4));
          ctx.fillStyle = MAGMA[1];
          ctx.fillRect(Math.round(X), Math.round(Y - half), 3, Math.ceil(half * 2));
          ctx.fillStyle = MAGMA[0];
          ctx.fillRect(Math.round(X), Math.round(Y - half * 0.45), 3, Math.ceil(half * 0.9));
        }
      });
      for (let i = 0; i < 20; i++) {
        const p = Math.min(1, t * 1.35);
        ctx.fillStyle = MAGMA[i % 3];
        ctx.fillRect(Math.round(b.x + (rnd(i * 3) - 0.5) * 116 * s * p), Math.round(b.y - 12 * s - rnd(i * 7) * 76 * s * p), 4, 4);
      }
    });
  }

  if (kind === 'skadi') {
    [[0, 1.15, 0], [-20, 0.85, 55], [20, 0.85, 95]].forEach(([x, z, d]) =>
      playFx(host, 'splash', {
        from: to, dur: 460 * speed, delay: (290 + d) * speed,
        keys: [{ x, y: 8, sx: z, sy: z * 0.3 }, { x, y: 8, sx: z, sy: z * 1.15, at: 0.32 }, { x, y: 8, sx: z * 0.8, sy: z * 0.8, alpha: 0 }],
      })
    );
    return vfx.addEffect(740 * speed, 0.42, (ctx, t) => {
      const ang = Math.atan2(b.y - 16 * s - (a.y - 28 * s), b.x - a.x);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      // Triple glacial crystal lances streaking from Skadi to target
      for (let k = 0; k < 3; k++) {
        const fly = Math.min(1, Math.max(0, (t - k * 0.06) / 0.34));
        if (fly > 0 && fly < 1) {
          const ox = (k - 1) * 9 * s * -sa;
          const oy = (k - 1) * 9 * s * ca;
          const px0 = a.x + (b.x - a.x) * fly + ox;
          const py0 = (a.y - 28 * s) + (b.y - 16 * s - (a.y - 28 * s)) * fly + oy;
          for (let q = -28; q <= 10; q += 2) {
            const w2 = q > 0 ? Math.max(1, (10 - q) * 0.45) : 3.2;
            ctx.fillStyle = q > -4 ? FROST[0] : FROST[2];
            ctx.fillRect(Math.round(px0 + ca * q * s - w2), Math.round(py0 + sa * q * s - w2), Math.ceil(w2 * 2), Math.ceil(w2 * 2));
          }
        }
      }
      // 6-point shattering diamond frost starburst on impact
      if (t > 0.34) {
        const p = (t - 0.34) / 0.66;
        const fade = Math.max(0, 1 - p);
        for (let i = 0; i < 6; i++) {
          const rAng = (i / 6) * Math.PI * 2 + 0.26;
          const len = (18 + p * 64) * s;
          for (let step = 6 * s; step < len; step += 3 * s) {
            const sz = Math.max(2, Math.round(5 * s * fade * (1 - step / (len + 8 * s))));
            ctx.fillStyle = step > len * 0.65 ? FROST[0] : FROST[1 + (i % 2)];
            ctx.fillRect(Math.round(b.x + Math.cos(rAng) * step - sz / 2), Math.round(b.y - 16 * s + Math.sin(rAng) * step * 0.68 - sz / 2), sz, sz);
          }
        }
      }
    });
  }

  if (kind === 'fenrir') {
    [[0, 1.15, 0], [-18, 0.85, 45], [18, 0.85, 80]].forEach(([x, k, d], i) =>
      playFx(host, 'root', {
        from: to, flip: i === 1, dur: 540 * speed, delay: (210 + d) * speed,
        keys: [{ x, y: 8, up: 0, sx: k, sy: k }, { x, y: 8, up: 1, sx: k, sy: k * 1.2, at: 0.2 }, { x, y: 8, up: 1, sx: k, sy: k, at: 0.72 }, { x, y: 8, up: 0, sx: k, sy: k }],
      })
    );
    return vfx.addEffect(680 * speed, 0.34, (ctx, t) => {
      // Ferocious emerald-venom triple-claw slash tearing diagonally across target
      for (let cIdx = -1; cIdx <= 1; cIdx++) {
        const p = (t - (cIdx + 1) * 0.05) / 0.38;
        if (p <= 0 || p >= 1.25) continue;
        const reach = Math.min(1, p * 3.1);
        const fade = p < 0.45 ? 1 : Math.max(0, 1 - (p - 0.45) / 0.8);
        const len = 76 * s;
        const offX = cIdx * 16 * s;
        const offY = -cIdx * 8 * s;
        for (let q = -len; q <= len; q += 2) {
          const u = (q + len) / (2 * len);
          if (u > reach) continue;
          const half = 6.5 * s * fade * (1 - Math.pow(Math.abs(q) / len, 1.8));
          if (half < 0.5) continue;
          const X = b.x + offX + q * dir * 0.72;
          const Y = b.y - 20 * s + offY + q * 0.68;
          ctx.fillStyle = VENOM[3];
          ctx.fillRect(Math.round(X - 1), Math.round(Y - half - 1), 4, Math.ceil(half * 2 + 2));
          ctx.fillStyle = VENOM[1];
          ctx.fillRect(Math.round(X), Math.round(Y - half), 3, Math.ceil(half * 2));
          ctx.fillStyle = VENOM[0];
          ctx.fillRect(Math.round(X), Math.round(Y - half * 0.4), 2, Math.ceil(half * 0.8));
        }
      }
      if (t > 0.28) {
        const p = (t - 0.28) / 0.72;
        for (let i = 0; i < 16; i++) {
          ctx.fillStyle = VENOM[i % 3];
          ctx.fillRect(Math.round(b.x + (rnd(i * 5) - 0.5) * 92 * s * p), Math.round(b.y - 14 * s + (rnd(i * 11) - 0.65) * 64 * s * p), 3, 3);
        }
      }
    });
  }

  if (kind === 'sol') {
    return vfx.addEffect(860 * speed, 0.42, (ctx, t) => {
      const open = Math.min(1, t / 0.24) * (t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1);
      const cy = b.y - 16 * s;
      // Blazing Solar Phalanx Cross (vertical + horizontal + 4 diagonal sun-rays)
      for (let k = 3; k >= 0; k--) {
        ctx.fillStyle = [SOLAR[0], SOLAR[1], SOLAR[2], 'rgba(242,159,56,0.34)'][k];
        const half = [3, 7, 13, 22][k] * s * open;
        ctx.fillRect(Math.round(b.x - half), Math.round(cy - 110 * s), Math.round(half * 2), Math.round(128 * s));
        ctx.fillRect(Math.round(b.x - 76 * s * open), Math.round(cy - half * 0.65), Math.round(152 * s * open), Math.round(half * 1.3));
      }
      // Expanding golden sun-halo ring + solar sparks
      if (t > 0.26) {
        const p = Math.min(1, (t - 0.26) / 0.68);
        const radX = (18 + p * 68) * s;
        const radY = (10 + p * 34) * s;
        for (let i = 0; i < 28; i++) {
          const an = (i / 28) * Math.PI * 2;
          ctx.fillStyle = SOLAR[i % 3];
          const sz = i % 4 === 0 ? 5 : 3;
          ctx.fillRect(Math.round(b.x + Math.cos(an) * radX), Math.round(b.y - 6 * s + Math.sin(an) * radY), sz, sz);
        }
      }
    });
  }

  // demon: the greatsword tears open the air, then the rift closes on the target
  return vfx.addEffect(900 * speed, 0.4, (ctx, t, w, h) => {
    if (t < 0.5) {
      ctx.fillStyle = `rgba(29,16,48,${Math.round(Math.sin((t / 0.5) * Math.PI) * 5) / 9})`;
      ctx.fillRect(0, 0, w, h);
    }
    const cuts = [[-0.62, 0.0], [0.5, 0.14], [-0.06, 0.26]];
    cuts.forEach(([ang, start], i) => {
      const p = (t - start) / 0.4;
      if (p <= 0 || p >= 1.35) return;
      const reach = Math.min(1, p * 3.2);
      const thick = (i === 2 ? 17 : 11) * s * (p < 0.5 ? 1 : Math.max(0, 1 - (p - 0.5) / 0.85));
      const len = 150 * s;
      for (let q = -len; q <= len; q += 2) {
        const u = (q * dir + len) / (2 * len);
        if (u > reach) continue;
        const half = (thick / 2) * (1 - Math.pow(Math.abs(q) / len, 2));
        if (half < 0.5) continue;
        const X = b.x + q * Math.cos(ang);
        const Y = b.y - 20 * s + q * Math.sin(ang);
        ctx.fillStyle = ABYSS[2];
        ctx.fillRect(Math.round(X), Math.round(Y - half - 2), 3, Math.ceil(half * 2 + 4));
        ctx.fillStyle = ABYSS[0];
        ctx.fillRect(Math.round(X), Math.round(Y - half), 3, Math.ceil(half * 2));
        ctx.fillStyle = ABYSS[4];
        ctx.fillRect(Math.round(X), Math.round(Y - half * 0.55), 3, Math.ceil(half * 1.1));
      }
    });
    for (let i = 0; i < 22; i++) {
      const p = (t * 1.2 + rnd(i)) % 1;
      ctx.fillStyle = ABYSS[1 + (i % 4)];
      ctx.fillRect(Math.round(b.x + (rnd(i * 3) - 0.5) * 120 * s * p), Math.round(b.y - 20 * s + (rnd(i * 5) - 0.6) * 90 * s * p), 5, 2);
    }
  });
}

const DUST = ['#fff8ea', '#dcc8a0', '#a89070', '#6e6258', '#463a2a'];

/**
 * Hit effect shared by every ordinary card of a faction, so a blow tells you who struck:
 * souls rise, fire stands up, water pushes sideways, roots pierce, light falls straight, shadow tears.
 */
export function playFactionHit(vfx: PixelVfxLayer, faction: Faction, at: Pt, heavy: boolean, dir: number, fast: boolean) {
  const c = vfx.toCanvas(at.x, at.y);
  const s = vfx.artScale * (heavy ? 1.35 : 1);
  const y0 = c.y - 16 * s;
  const speed = fast ? 0.6 : NORMAL_PACE;
  const z = heavy ? 1.05 : 0.8;
  const host = vfx.host;

  // Fire, sea, forest and the dead have drawn effects; light and shadow are cut straight into the air below
  if (faction === 'inferno' || faction === 'abyss') {
    playFx(host, faction === 'inferno' ? 'blast' : 'splash', {
      // Short and low enough that the struck figure's recoil and fall frames still show through it
      // The sea's splash (ice-blue) is shorter still: it sat over a struck hero for two frames
      from: at, dur: (faction === 'abyss' ? 220 : 320) * speed,
      keys: faction === 'abyss'
        ? [{ y: 16, sx: z, sy: z * 0.35, alpha: 0.75 }, { y: 16, sx: z, sy: z * 0.9, at: 0.3, alpha: 0.75 }, { y: 16, x: dir * 14, sx: z * 0.7, sy: z * 0.7, alpha: 0 }]
        : [{ y: 6, sx: z, sy: z * 0.35 }, { y: 6, sx: z, sy: z * 0.9, at: 0.3 }, { y: 6, sx: z * 0.7, sy: z * 0.7, alpha: 0 }],
    });
    return;
  }
  if (faction === 'grove') {
    [[0, 1.1, 0], [-14, 0.8, 40], [15, 0.8, 70]].forEach(([x, k, d], i) =>
      playFx(host, 'root', {
        from: at, flip: i === 1, dur: 520 * speed, delay: d * speed,
        keys: [{ x, y: 8, up: 0, sx: z * k, sy: z * k }, { x, y: 8, up: 1, sx: z * k, sy: z * k * 1.15, at: 0.2 }, { x, y: 8, up: 1, sx: z * k, sy: z * k, at: 0.7 }, { x, y: 8, up: 0, sx: z * k, sy: z * k }],
      })
    );
    return;
  }
  if (faction === 'undead') {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 9;
      const k = z * (0.5 + rnd(i) * 0.35);
      playFx(host, 'soul_puff', {
        from: at, centred: true, turn: 45, dur: 620 * speed, delay: i * 45 * speed,
        keys: [{ x, y: 0, sx: k * 0.5, sy: k * 0.5 }, { x: x + 3, y: -20, sx: k, sy: k, at: 0.4 }, { x: x - 3, y: -48 - rnd(i + 4) * 16, sx: k * 0.5, sy: k * 0.5, alpha: 0 }],
      });
    }
    return;
  }
  // The fallen (dark) slash fades out much sooner, so its violet bars never linger over the number
  void vfx.addEffect((faction === 'fallen' ? (heavy ? 320 : 260) : heavy ? 620 : 480) * (fast ? 0.6 : NORMAL_PACE), 0, (ctx, t) => {
    const fade = Math.max(0, 1 - t);
    const px = (col: string, x: number, y: number, w: number, h = w) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
    };
    if (faction === 'none') {
      for (let i = 0; i < 12; i++) {
        const an = rnd(i) * Math.PI * 2;
        px(DUST[i % 4], c.x + Math.cos(an) * t * 38 * s, y0 + Math.sin(an) * t * 22 * s, 6 * s * fade + 1);
      }
    } else if (faction === 'heaven') {
      const open = Math.min(1, t * 6) * (t > 0.45 ? Math.max(0, 1 - (t - 0.45) / 0.55) : 1);
      for (const [k, w] of [[2, 9], [1, 5], [0, 2]] as const) {
        px(HOLY[k], c.x - w * s * open, y0 - 78 * s, w * 2 * s * open, 96 * s);
        px(HOLY[k], c.x - 46 * s * Math.min(1, t * 5), y0 - w * 0.6 * s * open, 92 * s * Math.min(1, t * 5), w * 1.2 * s * open);
      }
    } else if (faction === 'fallen') {
      for (let j = 0; j < 3; j++) {
        const reach = Math.min(1, Math.max(0, t * 5 - j * 0.6));
        for (let q = 0; q < 12 * reach; q++) {
          const u = q / 12;
          const w = Math.sin(u * Math.PI) * 6 * s * fade * fade;
          const x = c.x + dir * (u - 0.5) * 62 * s + (q % 6 < 3 ? 3 : -3);
          const y = y0 + (u - 0.5) * 50 * s + (j - 1) * 15 * s;
          px(ABYSS[2], x - 2, y - w / 2 - 1, 4, w + 2);
          px(ABYSS[4], x - 1, y - w / 4, 3, w / 2);
        }
      }
      for (let i = 0; i < 6; i++) px(ABYSS[3 + (i % 2)], c.x + (rnd(i) - 0.5) * 80 * s, y0 - 30 * s + t * 60 * s * (0.6 + rnd(i + 3)), 7 * s, 2 * s);
    }
  });
}

/**
 * Dedicated multi-tile spectacle for telegraphed Boss Skills (`bossStrike`),
 * including the 3 exclusive Final Boss skills (`eclipseCleave`, `astralSeal`, `eclipseApocalypse`).
 */
export function playFinalBossSkillVfx(
  vfx: PixelVfxLayer,
  move: BossMove | undefined,
  from: Pt,
  targets: Pt[],
  fast: boolean
): Promise<void> {
  const speed = fast ? 0.55 : NORMAL_PACE;
  const host = vfx.host;
  const s = vfx.artScale;
  const pts = targets.length ? targets : [from];
  const canvasPts = pts.map(p => vfx.toCanvas(p.x, p.y));

  if (move === 'eclipseCleave') {
    // Sweeping horizontal Black-Sun Eclipse Crescent Wave left-to-right across the entire row!
    const ordered = [...pts].sort((a, b) => a.x - b.x);
    const first = ordered[0];
    const last = ordered[ordered.length - 1];
    playFx(host, 'eclipse_greatsword', {
      from: first,
      to: last,
      centred: true,
      anchorLeft: true,
      dur: 540 * speed,
      steps: 6,
      keys: [
        { go: 0,    x: -28, y: -16, sx: 0.9,  sy: 0.95, alpha: 0.96 },
        { go: 0.1,  x: -20, y: -16, sx: 1.06, sy: 1.06, alpha: 1, at: 0.46 },
        { go: 0.22, x: -10, y: -16, sx: 1.1,  sy: 1.02, alpha: 0 },
      ],
    });
    ordered.forEach((pt, i) => {
      playFx(host, 'soul_blast', {
        from: pt, dur: 460 * speed, delay: (90 + i * 85) * speed,
        keys: [
          { y: 6, sx: 0.9, sy: 0.35 },
          { y: 6, sx: 1.15, sy: 0.95, at: 0.3 },
          { y: 6, sx: 0.7, sy: 0.55, alpha: 0 },
        ],
      });
    });
    return vfx.addEffect(620 * speed, 0.34, (ctx, t, w, h) => {
      if (t < 0.45) {
        ctx.fillStyle = `rgba(14,12,32,${(Math.sin((t / 0.45) * Math.PI) * 0.35).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      const c0 = canvasPts[0];
      const c1 = canvasPts[canvasPts.length - 1];
      const p = Math.min(1, t * 2.4);
      const fade = t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) / 0.5);
      for (let k = 0; k < 36; k++) {
        const u = k / 35;
        if (u > p) continue;
        const X = c0.x + (c1.x - c0.x) * u;
        const Y = c0.y + (c1.y - c0.y) * u - 16 * s;
        const half = Math.max(1, Math.round(9 * s * fade * Math.sin(Math.max(0.08, u) * Math.PI)));
        ctx.fillStyle = ECLIPSE[3];
        ctx.fillRect(Math.round(X - 2), Math.round(Y - half - 2), 6, half * 2 + 4);
        ctx.fillStyle = ECLIPSE[1];
        ctx.fillRect(Math.round(X - 1), Math.round(Y - half), 4, half * 2);
        ctx.fillStyle = ECLIPSE[0];
        ctx.fillRect(Math.round(X), Math.round(Y - Math.round(half * 0.4)), 3, Math.max(2, Math.round(half * 0.8)));
      }
    });
  }

  if (move === 'astralSeal') {
    // Black-Sun Eclipse Halo & 4 Astral Candle Seal Chains descending to lock down target creatures!
    pts.forEach((pt, i) => {
      (
        [
          [-14, -15, false],
          [-5, -5, true],
          [5, 5, false],
          [14, 15, true],
        ] as const
      ).forEach(([ox, deg, flip], k) => {
        playFx(host, 'astral_chain', {
          from: pt,
          flip,
          turn: deg,
          dur: 620 * speed,
          delay: (i * 90 + k * 38) * speed,
          steps: 6,
          keys: [
            { x: ox, y: 6, sx: 0.96, sy: 0.92, alpha: 0.95 },
            { x: ox * 0.65, y: 6, sx: 1.05, sy: 1.04, alpha: 1, at: 0.36 },
            { x: ox * 0.55, y: 6, sx: 1, sy: 1, alpha: 1, at: 0.8 },
            { x: ox * 0.55, y: 6, sx: 0.92, sy: 0.96, alpha: 0 },
          ],
        });
      });
      playFx(host, 'eclipse_seal', {
        from: pt, centred: true, dur: 680 * speed, delay: i * 90 * speed, steps: 8,
        keys: [
          { y: -64, sx: 1.45, sy: 1.45, alpha: 0.85 },
          { y: -14, sx: 1.15, sy: 1.05, alpha: 1, at: 0.34 },
          { y: -14, sx: 1.05, sy: 0.98, alpha: 1, at: 0.78 },
          { y: -14, sx: 0.85, sy: 0.8, alpha: 0 },
        ],
      });
      playFx(host, 'soul_blast', {
        from: pt, dur: 540 * speed, delay: (140 + i * 90) * speed,
        keys: [
          { y: 6, sx: 0.9, sy: 0.35 },
          { y: 6, sx: 1.1, sy: 1.2, at: 0.3 },
          { y: 6, sx: 0.75, sy: 0.8, alpha: 0 },
        ],
      });
      playFx(host, 'seal_candle', {
        from: pt,
        dur: 560 * speed,
        delay: (150 + i * 90) * speed,
        steps: 6,
        keys: [
          { y: 6, sx: 1.1, sy: 1.1, alpha: 0.95 },
          { y: 6, sx: 1.35, sy: 1.35, alpha: 1, at: 0.5 },
          { y: 6, sx: 1.25, sy: 1.25, alpha: 0.95, at: 0.85 },
          { y: 6, sx: 1.15, sy: 1.15, alpha: 0 },
        ],
      });
    });
    return vfx.addEffect(660 * speed, 0.36, (ctx, t) => {
      const fade = Math.max(0, 1 - t);
      for (const c of canvasPts) {
        for (let i = 0; i < 16; i++) {
          const an = (i / 16) * Math.PI * 2 + t * 2.2;
          const r = (34 - t * 18) * s;
          ctx.fillStyle = ECLIPSE[i % 3];
          ctx.fillRect(Math.round(c.x + Math.cos(an) * r), Math.round(c.y - 16 * s + Math.sin(an) * r * 0.62), Math.max(2, Math.round(4 * s * fade)), Math.max(2, Math.round(4 * s * fade)));
        }
      }
    });
  }

  if (move === 'eclipseApocalypse') {
    // Cataclysmic Black-Sun Total Eclipse Descend + Towering Constellation Pillars + Life-Drain Soul Comets back to God-King!
    const sunAnchor = {
      x: pts.reduce((acc, p) => acc + p.x, 0) / pts.length,
      y: Math.max(18, Math.min(...pts.map(p => p.y)) - 18),
    };
    playFx(host, 'eclipse_sun', {
      from: sunAnchor,
      centred: true,
      dur: 820 * speed,
      steps: 6,
      keys: [
        { sx: 0.85, sy: 0.85, alpha: 0.92 },
        { sx: 1.55, sy: 1.55, alpha: 1, at: 0.42 },
        { sx: 1.45, sy: 1.45, alpha: 1, at: 0.72 },
        { sx: 0.9, sy: 0.9, alpha: 0 },
      ],
    });
    pts.forEach((pt, i) => {
      playFx(host, 'star_pillar', {
        from: pt, dur: 740 * speed, delay: (180 + i * 90) * speed,
        keys: [
          { y: 10, up: 0, sx: 1.1, sy: 0.5 },
          { y: 10, up: 1, sx: 1.4, sy: 1.38, at: 0.25 },
          { y: 10, up: 1, sx: 1.2, sy: 1.15, at: 0.76 },
          { y: 10, up: 1, sx: 0.7, sy: 0.7, alpha: 0 },
        ],
      });
      playFx(host, 'eclipse_seal', {
        from: pt, centred: true, dur: 640 * speed, delay: (160 + i * 90) * speed,
        keys: [
          { y: -12, sx: 0.6, sy: 0.6 },
          { y: -12, sx: 1.45, sy: 1.25, at: 0.35 },
          { y: -12, sx: 1.7, sy: 1.4, alpha: 0 },
        ],
      });
      for (let k = 0; k < 3; k++) {
        playFx(host, 'soul_puff', {
          from: pt, to: from, centred: true, turn: -45, dur: 440 * speed, delay: (320 + i * 70 + k * 50) * speed, steps: 6,
          keys: [
            { go: 0, y: -16, sx: 0.85, sy: 0.85 },
            { go: 0.5, x: (k - 1) * 14, y: -42, sx: 1.0, sy: 1.0, at: 0.5 },
            { go: 1, y: -28, sx: 0.45, sy: 0.45, alpha: 0 },
          ],
        });
      }
    });
    return vfx.addEffect(840 * speed, 0.42, (ctx, t, w, h) => {
      // Total Eclipse sky darkening + overhead Black-Sun Diamond Ring Corona!
      if (t < 0.75) {
        ctx.fillStyle = `rgba(10,9,24,${(Math.sin((t / 0.75) * Math.PI) * 0.48).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      const midX = canvasPts.reduce((acc, p) => acc + p.x, 0) / canvasPts.length;
      const topY = Math.max(44 * s, Math.min(...canvasPts.map(p => p.y)) - 74 * s);
      const sunOpen = Math.min(1, t / 0.25) * (t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1);
      if (sunOpen > 0.05) {
        // A round black sun: a stepped pixel disc inside a gold rim, with a ring of corona sparks turning round it
        const r = Math.round(26 * s * sunOpen);
        const step = Math.max(2, Math.round(2 * s));
        const disc = (rad: number, col: string) => {
          ctx.fillStyle = col;
          for (let dy = -rad; dy <= rad; dy += step) {
            const half = Math.round(Math.sqrt(Math.max(0, rad * rad - dy * dy)) / step) * step;
            ctx.fillRect(Math.round(midX - half), Math.round(topY + dy), half * 2, step);
          }
        };
        disc(r + 4 * s, ECLIPSE[0]);
        disc(r + 2 * s, ECLIPSE[1]);
        disc(r, ECLIPSE[4]);
        const rays = 20;
        for (let i = 0; i < rays; i++) {
          const an = (i / rays) * Math.PI * 2 + t * 2.4;
          const rr = r + (8 + (i % 2) * 6) * s;
          const sz = Math.max(2, Math.round((i % 5 === 0 ? 5 : 3) * s));
          ctx.fillStyle = ECLIPSE[i % 4];
          ctx.fillRect(Math.round(midX + Math.cos(an) * rr - sz / 2), Math.round(topY + Math.sin(an) * rr - sz / 2), sz, sz);
        }
      }
    });
  }

  // Regional boss telegraphed strikes (breath, tide, roots, judgement, harvest, charge)
  const facMap: Record<string, Faction> = {
    breath: 'inferno',
    tide: 'abyss',
    roots: 'grove',
    judgement: 'heaven',
    harvest: 'undead',
    charge: 'none',
  };
  const fac = (move && facMap[move]) || 'none';
  // The boss itself breathes / floods across to each marked tile, so the warned strike lands from somewhere
  const kindFor: Partial<Record<string, BossKind>> = { breath: 'dragon', tide: 'leviathan', roots: 'treant', judgement: 'seraph', harvest: 'demon' };
  const kind = move ? kindFor[move] : undefined;
  // A dragon's breath on a phone leaves from its head, high above the spot it stands on
  const tallHost = vfx.host.clientHeight > vfx.host.clientWidth;
  const origin = kind === 'dragon' && tallHost ? { x: from.x - 5, y: from.y - 16 } : from;
  if (kind) return Promise.all(pts.map(pt => playBossAttack(vfx, kind, origin, pt, fast, pts.length))).then(() => undefined);
  for (const pt of pts) playFactionHit(vfx, fac, pt, true, 1, fast);
  return new Promise(resolve => setTimeout(resolve, 260 * speed));
}
