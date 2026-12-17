import type { ElementType } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
}

interface Projectile {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
  dur: number;
  color: string;
  hi: string;
  onArrive?: () => void;
}

interface SlashArc {
  x: number;
  y: number;
  t: number;
  dur: number;
  color: string;
  heavy: boolean;
}

interface RingBurst {
  x: number;
  y: number;
  t: number;
  dur: number;
  maxR: number;
  color: string;
}

interface BeamEffect {
  x: number;
  y: number;
  t: number;
  dur: number;
  width: number;
  color: string;
  hi: string;
}

const EL_COLORS: Record<ElementType, { main: string; hi: string; dark: string }> = {
  fire:    { main: '#ff6a33', hi: '#fff08a', dark: '#c92614' },
  water:   { main: '#4ec4ff', hi: '#e6fbff', dark: '#1a68b8' },
  forest:  { main: '#65d96f', hi: '#e4ff9c', dark: '#217835' },
  light:   { main: '#ffd966', hi: '#fffbe0', dark: '#c98b18' },
  dark:    { main: '#b86eff', hi: '#f2d9ff', dark: '#5e1e99' },
  neutral: { main: '#d5cff0', hi: '#ffffff', dark: '#756e94' },
};

/**
 * Low-resolution 16-bit Pixel Canvas VFX Engine!
 * Renders chunky nearest-neighbor pixels (2px virtual pixel blocks) for authentic retro impact feel.
 */
export class PixelVfxLayer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private projectiles: Projectile[] = [];
  private slashes: SlashArc[] = [];
  private rings: RingBurst[] = [];
  private beams: BeamEffect[] = [];
  private landEl: ElementType | null = null;
  private rafId = 0;
  private lastTs = 0;
  private ambientTimer = 0;
  private destroyed = false;

  // Virtual pixel grid dimensions (scaled up crisply via CSS image-rendering: pixelated)
  private vw = 240;
  private vh = 320;

  constructor(host: HTMLElement) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'pixel-vfx-canvas';
    host.appendChild(this.canvas);
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
    this.syncSize(host);
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  public syncSize(host: HTMLElement) {
    const rect = host.getBoundingClientRect();
    const w = Math.max(180, Math.round(rect.width / 2.2));
    const h = Math.max(180, Math.round(rect.height / 2.2));
    if (w !== this.vw || h !== this.vh) {
      this.vw = w;
      this.vh = h;
      this.canvas.width = w;
      this.canvas.height = h;
      this.ctx.imageSmoothingEnabled = false;
    }
  }

  public setLand(el: ElementType | null) {
    this.landEl = el;
  }

  public destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.canvas.remove();
  }

  private toVirtual(pctX: number, pctY: number): { x: number; y: number } {
    return {
      x: Math.round((pctX / 100) * this.vw),
      y: Math.round((pctY / 100) * this.vh),
    };
  }

  public spawnSlashImpact(pctX: number, pctY: number, el: ElementType, heavy = false) {
    const { x, y } = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    this.slashes.push({ x, y, t: 0, dur: heavy ? 0.34 : 0.24, color: pal.hi, heavy });
    this.rings.push({ x, y, t: 0, dur: heavy ? 0.36 : 0.26, maxR: heavy ? 32 : 21, color: pal.main });

    const count = heavy ? 22 : 13;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (heavy ? 55 : 38) + Math.random() * 68;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        size: Math.random() < 0.45 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.hi : pal.main,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.24,
        gravity: 115,
      });
    }
  }

  public spawnProjectile(fromPctX: number, fromPctY: number, toPctX: number, toPctY: number, el: ElementType, heavy = false) {
    const p1 = this.toVirtual(fromPctX, fromPctY);
    const p2 = this.toVirtual(toPctX, toPctY);
    const pal = EL_COLORS[el];
    this.projectiles.push({
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      t: 0,
      dur: 0.28,
      color: pal.main,
      hi: pal.hi,
      onArrive: () => this.spawnSlashImpact(toPctX, toPctY, el, heavy),
    });
  }

  public spawnSummon(pctX: number, pctY: number, el: ElementType, isSacrifice: boolean, sacOrigins: { x: number; y: number }[] = []) {
    const dst = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];

    if (isSacrifice && sacOrigins.length > 0) {
      for (const orig of sacOrigins) {
        const src = this.toVirtual(orig.x, orig.y);
        for (let k = 0; k < 3; k++) {
          this.projectiles.push({
            x1: src.x + (Math.random() - 0.5) * 10,
            y1: src.y + (Math.random() - 0.5) * 10,
            x2: dst.x,
            y2: dst.y,
            t: -k * 0.04,
            dur: 0.28,
            color: '#ffd966',
            hi: '#ffffff',
          });
        }
      }
    }

    this.beams.push({
      x: dst.x,
      y: dst.y + 6,
      t: 0,
      dur: isSacrifice ? 0.58 : 0.38,
      width: isSacrifice ? 30 : 18,
      color: isSacrifice ? '#ffd966' : pal.main,
      hi: '#ffffff',
    });
    this.rings.push({ x: dst.x, y: dst.y + 6, t: 0, dur: isSacrifice ? 0.5 : 0.34, maxR: isSacrifice ? 36 : 22, color: isSacrifice ? '#ffd966' : pal.hi });

    const count = isSacrifice ? 26 : 12;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 24 + Math.random() * (isSacrifice ? 70 : 40);
      this.particles.push({
        x: dst.x + (Math.random() - 0.5) * 14,
        y: dst.y + 4,
        vx: Math.cos(ang) * spd,
        vy: -Math.abs(Math.sin(ang) * spd) - 18,
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 2 === 0 ? pal.hi : isSacrifice ? '#ffd966' : pal.main,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.3,
        gravity: 40,
      });
    }
  }

  public spawnHeal(pctX: number, pctY: number) {
    const { x, y } = this.toVirtual(pctX, pctY);
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + 10 + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 12,
        vy: -26 - Math.random() * 28,
        size: 3,
        color: i % 2 === 0 ? '#8cffb8' : '#ffffff',
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
      });
    }
  }

  public spawnDeathDissolve(pctX: number, pctY: number, el: ElementType) {
    const { x, y } = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    for (let i = 0; i < 22; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 22,
        y: y + (Math.random() - 0.5) * 22,
        vx: (Math.random() - 0.5) * 34,
        vy: -20 - Math.random() * 44,
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.main : pal.dark,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.32,
      });
    }
  }

  public spawnTrapBurst(pctX: number, pctY: number) {
    const { x, y } = this.toVirtual(pctX, pctY);
    this.rings.push({ x, y, t: 0, dur: 0.48, maxR: 48, color: '#ff7be8' });
    this.rings.push({ x, y, t: 0.06, dur: 0.48, maxR: 34, color: '#ffd966' });
    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24;
      const spd = 48 + Math.random() * 55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3,
        color: i % 2 === 0 ? '#ff8ae2' : '#ffe880',
        life: 0,
        maxLife: 0.42 + Math.random() * 0.22,
      });
    }
  }

  private spawnAmbientLandParticle() {
    if (!this.landEl || this.landEl === 'neutral') return;
    if (this.particles.length > 70) return;

    if (this.landEl === 'fire') {
      this.particles.push({
        x: Math.random() * this.vw,
        y: this.vh * (0.6 + Math.random() * 0.35),
        vx: (Math.random() - 0.5) * 14,
        vy: -24 - Math.random() * 26,
        size: Math.random() < 0.4 ? 3 : 2,
        color: Math.random() < 0.5 ? '#ff7b38' : '#ffe16b',
        life: 0,
        maxLife: 1.1 + Math.random() * 0.8,
      });
    } else if (this.landEl === 'water') {
      this.particles.push({
        x: Math.random() * this.vw,
        y: 8,
        vx: -10 + Math.random() * 14,
        vy: 18 + Math.random() * 20,
        size: 2,
        color: Math.random() < 0.5 ? '#d9f8ff' : '#66ccff',
        life: 0,
        maxLife: 1.8 + Math.random() * 0.9,
      });
    } else if (this.landEl === 'forest') {
      this.particles.push({
        x: Math.random() * this.vw,
        y: this.vh * (0.25 + Math.random() * 0.6),
        vx: (Math.random() - 0.5) * 16,
        vy: -8 + (Math.random() - 0.5) * 10,
        size: 2,
        color: Math.random() < 0.5 ? '#9dff7a' : '#eaff99',
        life: 0,
        maxLife: 1.4 + Math.random() * 0.8,
      });
    } else if (this.landEl === 'light') {
      this.particles.push({
        x: Math.random() * this.vw,
        y: this.vh * 0.12,
        vx: 0,
        vy: 16 + Math.random() * 16,
        size: 2,
        color: Math.random() < 0.5 ? '#fff8cc' : '#ffd966',
        life: 0,
        maxLife: 1.3 + Math.random() * 0.7,
      });
    } else if (this.landEl === 'dark') {
      this.particles.push({
        x: Math.random() * this.vw,
        y: this.vh * (0.55 + Math.random() * 0.35),
        vx: (Math.random() - 0.5) * 12,
        vy: -14 - Math.random() * 16,
        size: 3,
        color: Math.random() < 0.5 ? '#c680ff' : '#7b2cbf',
        life: 0,
        maxLife: 1.4 + Math.random() * 0.8,
      });
    }
  }

  private loop = (ts: number) => {
    if (this.destroyed) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    this.ambientTimer += dt;
    if (this.landEl && this.ambientTimer > 0.14) {
      this.ambientTimer = 0;
      this.spawnAmbientLandParticle();
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.vw, this.vh);

    // 1. Beams (stepped pixel columns)
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.t += dt;
      if (b.t >= b.dur) { this.beams.splice(i, 1); continue; }
      const p = b.t / b.dur;
      const w = Math.max(2, Math.round(b.width * (1 - p * 0.7)));
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.round(b.x - w / 2), 0, w, Math.round(b.y));
      const innerW = Math.max(2, Math.round(w * 0.45));
      ctx.fillStyle = b.hi;
      ctx.fillRect(Math.round(b.x - innerW / 2), 0, innerW, Math.round(b.y));
    }

    // 2. Stepped Pixel Rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.t += dt;
      if (r.t < 0) continue;
      if (r.t >= r.dur) { this.rings.splice(i, 1); continue; }
      const p = r.t / r.dur;
      const rad = Math.round(4 + r.maxR * p);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.fillStyle = r.color;
      // Draw chunky diamond/ring pixels
      const steps = 16;
      for (let k = 0; k < steps; k++) {
        const a = (Math.PI * 2 * k) / steps;
        const px = Math.round(r.x + Math.cos(a) * rad);
        const py = Math.round(r.y + Math.sin(a) * rad * 0.65);
        ctx.fillRect(px - 1, py - 1, 3, 3);
      }
    }

    // 3. Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.t += dt;
      if (pr.t < 0) continue;
      if (pr.t >= pr.dur) {
        if (pr.onArrive) pr.onArrive();
        this.projectiles.splice(i, 1);
        continue;
      }
      const p = pr.t / pr.dur;
      const cx = Math.round(pr.x1 + (pr.x2 - pr.x1) * p);
      const cy = Math.round(pr.y1 + (pr.y2 - pr.y1) * p - Math.sin(p * Math.PI) * 14);
      ctx.globalAlpha = 1;
      ctx.fillStyle = pr.color;
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = pr.hi;
      ctx.fillRect(cx - 2, cy - 2, 4, 4);
      // Trail spark
      this.particles.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        size: 2,
        color: pr.color,
        life: 0,
        maxLife: 0.16,
      });
    }

    // 4. Stepped Pixel Slash Arcs (4-frame classic JRPG sword cut!)
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.t += dt;
      if (s.t >= s.dur) { this.slashes.splice(i, 1); continue; }
      const frame = Math.floor((s.t / s.dur) * 4);
      const len = s.heavy ? 24 : 16;
      const thick = s.heavy ? 4 : 3;
      ctx.globalAlpha = frame === 3 ? 0.45 : 1;
      for (let d = -len; d <= len; d += 2) {
        const progress = (d + len) / (len * 2);
        if (frame === 0 && progress > 0.55) continue;
        if (frame === 2 && progress < 0.3) continue;
        const px = Math.round(s.x + d);
        const py = Math.round(s.y - d * 0.8 + Math.sin(progress * Math.PI) * -5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, thick, thick);
        ctx.fillStyle = s.color;
        ctx.fillRect(px + 2, py + 2, thick - 1, thick - 1);
      }
      if (s.heavy && frame >= 1) {
        // Cross-slash for heavy/super effective hit!
        for (let d = -len + 4; d <= len - 4; d += 2) {
          const px = Math.round(s.x + d);
          const py = Math.round(s.y + d * 0.75);
          ctx.fillStyle = '#ffe166';
          ctx.fillRect(px, py, 3, 3);
        }
      }
    }

    // 5. Pixel Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) { this.particles.splice(i, 1); continue; }
      if (pt.gravity) pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }

    ctx.globalAlpha = 1;
    this.rafId = requestAnimationFrame(this.loop);
  };
}
