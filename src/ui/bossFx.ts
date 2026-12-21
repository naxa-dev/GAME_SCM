import type { Faction } from '../art/factions';
import { playFx } from './fxSprites';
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

/** Repeatable noise so every frame of an effect keeps its own grain. */
const rnd = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Plays the attack and resolves when it lands, so the hit reaction can start. */
export function playBossAttack(vfx: PixelVfxLayer, kind: BossKind, from: Pt, to: Pt, fast: boolean): Promise<void> {
  const speed = fast ? 0.55 : 1;
  const a = vfx.toCanvas(from.x, from.y);
  const b = vfx.toCanvas(to.x, to.y);
  const dir = Math.sign(b.x - a.x) || 1;
  const s = vfx.artScale;

  const host = vfx.host;
  const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms * speed));

  if (kind === 'dragon' || kind === 'stag') {
    const soul = kind === 'stag';
    // Measured on the sheets: the dragon's jaw, the king's lowered antlers
    const mx = dir * (soul ? 40 : 35);
    const my = soul ? -20 : -60;
    // The drawn fireball flies down-left; turn it towards the target in eighths
    const turn = Math.round(((Math.atan2(b.y - 14 * s - (a.y + my * 2.2 * s), b.x - (a.x + mx * 2.2 * s)) * 180) / Math.PI - 135) / 45) * 45;
    for (let i = 0; i < 11; i++) {
      const size = 0.75 + rnd(i) * 0.5;
      playFx(host, soul ? 'soul_puff' : 'puff', {
        from, to, centred: true, turn, dur: 400 * speed, delay: i * 42 * speed, steps: 6,
        keys: [
          { go: 0, x: mx, y: my, sx: 0.4, sy: 0.4 },
          { go: 0.5, x: mx / 2 + (rnd(i + 3) - 0.5) * 14, y: (my - 16) / 2 + (rnd(i + 5) - 0.5) * 14, sx: size, sy: size, at: 0.5 },
          { go: 1, x: (rnd(i + 7) - 0.5) * 16, y: -16 + (rnd(i + 9) - 0.5) * 16, sx: size * 1.2, sy: size * 1.2 },
        ],
      });
    }
    [[0, 0, 1.25], [-19, 5, 0.85], [20, 3, 0.95]].forEach(([x, y, z], i) =>
      playFx(host, soul ? 'soul_blast' : 'blast', {
        from: to, dur: 560 * speed, delay: (390 + i * 70) * speed, flip: i === 1,
        keys: [{ x, y: y + 5, sx: z, sy: z * 0.3 }, { x, y: y + 5, sx: z, sy: z * 1.15, at: 0.3 }, { x, y: y + 5, sx: z * 0.9, sy: z, at: 0.7 }, { x, y: y + 5, sx: z * 0.5, sy: z * 0.5, alpha: 0 }],
      })
    );
    return wait(430);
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
        from: to, dur: 480 * speed, delay: (560 + d) * speed,
        keys: [{ x, y: 10, sx: z, sy: z * 0.3 }, { x, y: 10, sx: z, sy: z * 1.15, at: 0.35 }, { x, y: 10, sx: z, sy: z * 0.8, alpha: 0 }],
      })
    );
    return wait(580);
  }

  if (kind === 'treant') {
    for (let i = 0; i < 6; i++) {
      const go = 0.16 + i * 0.13;
      playFx(host, 'root', {
        from, to, flip: i % 2 === 0, dur: 620 * speed, delay: i * 62 * speed,
        keys: [{ go, y: 8, up: 0, x: (rnd(i) - 0.5) * 12 }, { go, y: 8, up: 1, at: 0.2, x: (rnd(i) - 0.5) * 12 }, { go, y: 8, up: 1, at: 0.75, x: (rnd(i) - 0.5) * 12 }, { go, y: 8, up: 0, x: (rnd(i) - 0.5) * 12 }],
      });
    }
    playFx(host, 'roots', {
      from: to, dur: 760 * speed, delay: 400 * speed,
      keys: [{ y: 12, up: 0, sx: 1.1, sy: 1.2 }, { y: 12, up: 1, sx: 1.1, sy: 1.25, at: 0.12 }, { y: 12, up: 1, sx: 1.1, sy: 1.1, at: 0.78 }, { y: 12, up: 0, sx: 1.1, sy: 1.1 }],
    });
    return wait(470);
  }

  if (kind === 'seraph') {
    return vfx.addEffect(1050 * speed, 0.5, (ctx, t, _w, h) => {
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
  return vfx.addEffect(1000 * speed, 0.4, (ctx, t, w, h) => {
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
  const speed = fast ? 0.6 : 1;
  const z = heavy ? 1.05 : 0.8;
  const host = vfx.host;

  // Fire, sea, forest and the dead have drawn effects; light and shadow are cut straight into the air below
  if (faction === 'inferno' || faction === 'abyss') {
    playFx(host, faction === 'inferno' ? 'blast' : 'splash', {
      from: at, dur: 460 * speed,
      keys: [{ y: 6, sx: z, sy: z * 0.35 }, { y: 6, sx: z, sy: z * 1.15, at: 0.3 }, { y: 6, x: faction === 'abyss' ? dir * 14 : 0, sx: z * 0.7, sy: z * 0.7, alpha: 0 }],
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
  void vfx.addEffect((heavy ? 620 : 480) * (fast ? 0.6 : 1), 0, (ctx, t) => {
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
        for (let q = 0; q < 30 * reach; q++) {
          const u = q / 30;
          const w = Math.sin(u * Math.PI) * 8 * s * Math.min(1, fade * 1.8);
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
