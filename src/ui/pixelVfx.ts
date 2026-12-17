import { baseId } from '../data/grades';
import { playFx } from './fxSprites';
import type { ArtMotif, ElementType } from '../types';

export type WeaponStyle = 'sword' | 'claw' | 'lance' | 'scythe' | 'slam';
export type ProjectileStyle =
  | 'fireball'
  | 'iceSpear'
  | 'arrow'
  | 'holyBeam'
  | 'shadowBolt'
  | 'drainOrb'
  | 'meteorRain'
  | 'quakeCol'
  | 'magicOrb';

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
  style: ProjectileStyle;
  color: string;
  hi: string;
  dark: string;
  arcHeight: number;
  onArrive?: () => void;
}

interface WeaponSwingFx {
  x: number;
  y: number;
  t: number;
  dur: number;
  style: WeaponStyle;
  color: string;
  hi: string;
  heavy: boolean;
  flipDir: number; // +1 or -1
}

interface RingBurst {
  x: number;
  y: number;
  t: number;
  dur: number;
  maxR: number;
  color: string;
  isCast?: boolean;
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

interface QuakeSpire {
  x: number;
  y: number;
  t: number;
  dur: number;
  color: string;
  hi: string;
}

const EL_COLORS: Record<ElementType, { main: string; hi: string; dark: string }> = {
  fire:    { main: '#f0903a', hi: '#ffe7a8', dark: '#b5451c' },
  water:   { main: '#4f9fd6', hi: '#dff3fb', dark: '#25507e' },
  forest:  { main: '#94b650', hi: '#e6f0b0', dark: '#4c6a28' },
  light:   { main: '#e8c25a', hi: '#fff6d8', dark: '#9a6c24' },
  dark:    { main: '#9460c4', hi: '#e6d0f7', dark: '#4a2474' },
  neutral: { main: '#c8bca8', hi: '#fff8ea', dark: '#6e6258' },
};

export function weaponStyleForMotif(motif: ArtMotif): WeaponStyle {
  if (['wolf', 'beast', 'dragon', 'demon', 'imp', 'leviathan', 'bat', 'vampire'].includes(motif)) return 'claw';
  if (['seraph', 'griffin', 'lancer', 'valkyrie'].includes(motif)) return 'lance';
  if (['reaper', 'master_nox'].includes(motif)) return 'scythe';
  if (['treant', 'golem', 'glacier', 'slime', 'sprout', 'mushroom'].includes(motif)) return 'slam';
  return 'sword';
}

export function projectileStyleForSpell(id: string, el: ElementType): ProjectileStyle {
  const cardId = baseId(id);
  if (cardId === 'f_fireball') return 'fireball';
  if (cardId === 'f_meteor' || cardId === 'n_nova') return 'meteorRain';
  if (cardId === 'w_icebolt') return 'iceSpear';
  if (cardId === 'g_quake') return 'quakeCol';
  if (cardId === 'l_ray') return 'holyBeam';
  if (cardId === 'd_drain' || cardId === 'd_destroy') return 'shadowBolt';
  if (el === 'fire') return 'fireball';
  if (el === 'water') return 'iceSpear';
  if (el === 'light') return 'holyBeam';
  if (el === 'dark') return 'shadowBolt';
  return 'magicOrb';
}

/**
 * Low-resolution 16-bit Pixel Canvas VFX Engine!
 * Draws detailed weapon swings, magic casting circles, flying multi-pixel spells/arrows,
 * sacrifice soul orbs, impact bursts, death dissolve, and ambient Land weather.
 */
export class PixelVfxLayer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private projectiles: Projectile[] = [];
  private swings: WeaponSwingFx[] = [];
  private rings: RingBurst[] = [];
  private beams: BeamEffect[] = [];
  private spires: QuakeSpire[] = [];
  private landEl: ElementType | null = null;
  private rafId = 0;
  private timerId = 0;
  private lastTs = 0;
  private ambientTimer = 0;
  private destroyed = false;
  private effects: { draw: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void; start: number; dur: number }[] = [];
  /** Effect-canvas pixels per art pixel, so boss effects match sprite size. */
  public artScale = 1;

  private vw = 240;
  private vh = 320;

  constructor(public readonly host: HTMLElement) {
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
    clearTimeout(this.timerId);
    this.canvas.remove();
  }

  public toCanvas(pctX: number, pctY: number): { x: number; y: number } {
    return this.toVirtual(pctX, pctY);
  }

  /** Runs a custom drawing for dur ms. Resolves at the given fraction (the moment of impact). */
  public addEffect(
    dur: number,
    impactAt: number,
    draw: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void
  ): Promise<void> {
    this.effects.push({ draw, start: performance.now(), dur });
    return new Promise(resolve => setTimeout(resolve, dur * impactAt));
  }

  private toVirtual(pctX: number, pctY: number): { x: number; y: number } {
    return {
      x: Math.round((pctX / 100) * this.vw),
      y: Math.round((pctY / 100) * this.vh),
    };
  }

  public spawnCastCircle(pctX: number, pctY: number, el: ElementType) {
    const { x, y } = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    this.rings.push({ x, y: y + 4, t: 0, dur: 0.42, maxR: 24, color: pal.hi, isCast: true });
    this.rings.push({ x, y: y + 4, t: 0.05, dur: 0.42, maxR: 16, color: pal.main, isCast: true });
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + 8,
        vx: (Math.random() - 0.5) * 8,
        vy: -28 - Math.random() * 24,
        size: 2,
        color: i % 2 === 0 ? pal.hi : pal.main,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.16,
      });
    }
  }

  public spawnDashDust(fromX: number, fromY: number, toX: number, toY: number, el: ElementType) {
    const p1 = this.toVirtual(fromX, fromY);
    const p2 = this.toVirtual(toX, toY);
    const pal = EL_COLORS[el];
    for (let i = 0; i < 7; i++) {
      const f = i / 7;
      this.particles.push({
        x: p1.x + (p2.x - p1.x) * f + (Math.random() - 0.5) * 8,
        y: p1.y + (p2.y - p1.y) * f + 6,
        vx: (p1.x - p2.x) * 0.25 + (Math.random() - 0.5) * 16,
        vy: -8 - Math.random() * 14,
        size: i % 2 === 0 ? 3 : 2,
        color: i % 2 === 0 ? '#ffffff' : pal.hi,
        life: 0,
        maxLife: 0.24 + Math.random() * 0.14,
      });
    }
  }

  public spawnWeaponSwing(pctX: number, pctY: number, style: WeaponStyle, el: ElementType, heavy = false, flipDir = 1) {
    const { x, y } = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    this.swings.push({
      x,
      y: y - 4,
      t: 0,
      dur: heavy ? 0.34 : 0.26,
      style,
      color: pal.main,
      hi: pal.hi,
      heavy,
      flipDir,
    });
    this.rings.push({ x, y: y - 2, t: 0, dur: heavy ? 0.36 : 0.26, maxR: heavy ? 32 : 22, color: pal.main });

    const count = heavy ? 22 : 14;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (heavy ? 58 : 42) + Math.random() * 68;
      this.particles.push({
        x,
        y: y - 4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 16,
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.hi : pal.main,
        life: 0,
        maxLife: 0.26 + Math.random() * 0.24,
        gravity: 120,
      });
    }
  }

  public spawnSlashImpact(pctX: number, pctY: number, el: ElementType, heavy = false) {
    this.spawnWeaponSwing(pctX, pctY, 'sword', el, heavy, 1);
  }

  /**
   * Launches a visible detailed pixel projectile/spell and resolves when it hits!
   */
  public spawnDetailedProjectile(
    fromPctX: number,
    fromPctY: number,
    toPctX: number,
    toPctY: number,
    style: ProjectileStyle,
    el: ElementType,
    fast = false,
    extraTargets?: { x: number; y: number }[]
  ): Promise<void> {
    const pal = EL_COLORS[el];
    const durScale = fast ? 0.55 : 1;

    // Special instant-sky / ground styles
    if (style === 'holyBeam') {
      const dst = this.toVirtual(toPctX, toPctY);
      this.beams.push({ x: dst.x, y: dst.y + 8, t: 0, dur: 0.44 * durScale, width: 26, color: pal.main, hi: '#ffffff' });
      this.rings.push({ x: dst.x, y: dst.y + 6, t: 0.04, dur: 0.42 * durScale, maxR: 32, color: pal.hi });
      this.spawnExplosion(dst.x, dst.y, el, 18);
      return new Promise(r => setTimeout(r, Math.round(280 * durScale)));
    }

    if (style === 'meteorRain') {
      const targets = extraTargets && extraTargets.length > 0 ? extraTargets : [{ x: toPctX, y: toPctY }];
      return new Promise(resolve => {
        let done = 0;
        targets.forEach((tg, idx) => {
          const dst = this.toVirtual(tg.x, tg.y);
          this.projectiles.push({
            x1: dst.x - 42,
            y1: 0,
            x2: dst.x,
            y2: dst.y,
            t: -idx * 0.07 * durScale,
            dur: 0.34 * durScale,
            style: 'fireball',
            color: pal.main,
            hi: pal.hi,
            dark: pal.dark,
            arcHeight: 4,
            onArrive: () => {
              this.spawnExplosion(dst.x, dst.y, el, 20);
              this.rings.push({ x: dst.x, y: dst.y + 4, t: 0, dur: 0.36, maxR: 28, color: pal.main });
              done++;
              if (done >= targets.length) resolve();
            },
          });
        });
      });
    }

    if (style === 'quakeCol') {
      const targets = extraTargets && extraTargets.length > 0 ? extraTargets : [{ x: toPctX, y: toPctY }];
      targets.forEach((tg, idx) => {
        const dst = this.toVirtual(tg.x, tg.y);
        this.spires.push({ x: dst.x, y: dst.y + 8, t: -idx * 0.09 * durScale, dur: 0.42 * durScale, color: '#a8845a', hi: '#e8d2a8' });
        this.spawnExplosion(dst.x, dst.y, 'forest', 14);
      });
      return new Promise(r => setTimeout(r, Math.round(320 * durScale)));
    }

    // Fireballs are drawn sprites: a rolling ball with a trail of smaller flames, bursting on arrival
    if (style === 'fireball') {
      const from = { x: fromPctX, y: fromPctY - 4 };
      const to = { x: toPctX, y: toPctY - 4 };
      const r = this.host.getBoundingClientRect();
      const ang = (Math.atan2(((to.y - from.y) / 100) * r.height, ((to.x - from.x) / 100) * r.width) * 180) / Math.PI;
      const turn = Math.round((ang - 135) / 45) * 45;
      const fly = Math.round(360 * durScale);
      [1.3, 0.9, 0.75, 0.6, 0.45].forEach((k, i) =>
        playFx(this.host, 'puff', { from, to, centred: true, turn, dur: fly, delay: i * 38 * durScale, steps: 6, keys: [{ go: 0, sx: k * 0.6, sy: k * 0.6 }, { go: 1, sx: k, sy: k }] })
      );
      playFx(this.host, 'blast', { from: to, dur: 460 * durScale, delay: fly, keys: [{ y: 8, sx: 0.9, sy: 0.3 }, { y: 8, sx: 0.9, sy: 1.05, at: 0.3 }, { y: 8, sx: 0.6, sy: 0.6, alpha: 0 }] });
      return new Promise(res => setTimeout(res, fly));
    }

    // Visible flying projectile (fireball / iceSpear / arrow / shadowBolt / drainOrb / magicOrb)
    const p1 = this.toVirtual(fromPctX, fromPctY - 4);
    const p2 = this.toVirtual(toPctX, toPctY - 4);
    const baseDur = style === 'arrow' ? 0.24 : style === 'iceSpear' ? 0.28 : 0.36;
    const arcHeight = style === 'arrow' ? 16 : style === 'drainOrb' ? 22 : 10;

    return new Promise(resolve => {
      this.projectiles.push({
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        t: 0,
        dur: baseDur * durScale,
        style,
        color: pal.main,
        hi: pal.hi,
        dark: pal.dark,
        arcHeight,
        onArrive: () => {
          this.spawnExplosion(p2.x, p2.y, el, style === 'shadowBolt' ? 22 : 14);
          this.rings.push({ x: p2.x, y: p2.y, t: 0, dur: 0.34, maxR: 22, color: pal.main });
          resolve();
        },
      });
    });
  }

  public spawnSacrificeOrbs(sacOrigins: { x: number; y: number }[], dstX: number, dstY: number, fast = false): Promise<void> {
    if (sacOrigins.length === 0) return Promise.resolve();
    const dst = this.toVirtual(dstX, dstY);
    const dur = (fast ? 0.2 : 0.34);
    return new Promise(resolve => {
      let total = 0;
      let done = 0;
      for (const orig of sacOrigins) {
        const src = this.toVirtual(orig.x, orig.y);
        for (let k = 0; k < 3; k++) {
          total++;
          this.projectiles.push({
            x1: src.x + (Math.random() - 0.5) * 12,
            y1: src.y + (Math.random() - 0.5) * 10,
            x2: dst.x,
            y2: dst.y,
            t: -k * 0.04,
            dur,
            style: 'drainOrb',
            color: '#ffd966',
            hi: '#ffffff',
            dark: '#c97a10',
            arcHeight: 24,
            onArrive: () => {
              done++;
              if (done >= total) resolve();
            },
          });
        }
      }
    });
  }

  public spawnProjectile(fromPctX: number, fromPctY: number, toPctX: number, toPctY: number, el: ElementType, heavy = false) {
    const style: ProjectileStyle = el === 'fire' ? 'fireball' : el === 'water' ? 'iceSpear' : el === 'light' ? 'holyBeam' : el === 'dark' ? 'shadowBolt' : 'arrow';
    void this.spawnDetailedProjectile(fromPctX, fromPctY, toPctX, toPctY, style, el, !heavy);
  }

  public spawnSummon(pctX: number, pctY: number, el: ElementType, isSacrifice: boolean, sacOrigins: { x: number; y: number }[] = []) {
    if (isSacrifice && sacOrigins.length > 0) {
      void this.spawnSacrificeOrbs(sacOrigins, pctX, pctY, false);
    }
    const dst = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    this.beams.push({
      x: dst.x,
      y: dst.y + 8,
      t: 0,
      dur: isSacrifice ? 0.56 : 0.38,
      width: isSacrifice ? 32 : 18,
      color: isSacrifice ? '#ffd966' : pal.main,
      hi: '#ffffff',
    });
    this.rings.push({ x: dst.x, y: dst.y + 6, t: 0, dur: isSacrifice ? 0.5 : 0.34, maxR: isSacrifice ? 38 : 22, color: isSacrifice ? '#ffd966' : pal.hi });
    this.spawnExplosion(dst.x, dst.y + 4, el, isSacrifice ? 26 : 12);
  }

  private spawnExplosion(vx: number, vy: number, el: ElementType, count: number) {
    const pal = EL_COLORS[el];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 22 + Math.random() * 68;
      this.particles.push({
        x: vx + (Math.random() - 0.5) * 8,
        y: vy + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.hi : pal.main,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.26,
        gravity: 65,
      });
    }
  }

  public spawnHeal(pctX: number, pctY: number) {
    const { x, y } = this.toVirtual(pctX, pctY);
    for (let i = 0; i < 14; i++) {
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
    for (let i = 0; i < 24; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 22,
        y: y + (Math.random() - 0.5) * 22,
        vx: (Math.random() - 0.5) * 34,
        vy: -20 - Math.random() * 44,
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.main : pal.dark,
        life: 0,
        maxLife: 0.44 + Math.random() * 0.34,
      });
    }
  }

  public spawnTrapBurst(pctX: number, pctY: number) {
    const { x, y } = this.toVirtual(pctX, pctY);
    this.rings.push({ x, y, t: 0, dur: 0.48, maxR: 48, color: '#ff7be8' });
    this.rings.push({ x, y, t: 0.06, dur: 0.48, maxR: 34, color: '#ffd966' });
    this.spawnExplosion(x, y, 'dark', 24);
  }

  private spawnAmbientLandParticle() {
    if (!this.landEl || this.landEl === 'neutral') return;
    if (this.particles.length > 75) return;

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

  private drawProjectile(ctx: CanvasRenderingContext2D, pr: Projectile, cx: number, cy: number, ang: number) {
    ctx.globalAlpha = 1;
    if (pr.style === 'fireball') {
      // Multi-layered blazing pixel fireball comet!
      ctx.fillStyle = pr.dark;
      ctx.fillRect(cx - 7, cy - 6, 14, 12);
      ctx.fillStyle = pr.color;
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
      ctx.fillStyle = pr.hi;
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 1, 3, 3);
      // Trailing flame chunks opposite velocity
      const bx = Math.round(cx - Math.cos(ang) * 7);
      const by = Math.round(cy - Math.sin(ang) * 7);
      ctx.fillStyle = pr.color;
      ctx.fillRect(bx - 3, by - 3, 6, 6);
      // Trail ember particles
      this.particles.push({
        x: bx + (Math.random() - 0.5) * 4,
        y: by + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 18,
        vy: -10 - Math.random() * 14,
        size: Math.random() < 0.5 ? 3 : 2,
        color: Math.random() < 0.5 ? pr.hi : pr.color,
        life: 0,
        maxLife: 0.22,
      });
    } else if (pr.style === 'iceSpear' || pr.style === 'arrow') {
      // Oriented sharp pixel spear / arrow!
      const len = pr.style === 'iceSpear' ? 14 : 11;
      for (let d = -len; d <= len; d += 2) {
        const px = Math.round(cx + Math.cos(ang) * d);
        const py = Math.round(cy + Math.sin(ang) * d);
        const isHead = d > len - 5;
        ctx.fillStyle = isHead ? '#ffffff' : d > 0 ? pr.hi : pr.color;
        const sz = isHead ? 4 : 2;
        ctx.fillRect(px - Math.floor(sz / 2), py - Math.floor(sz / 2), sz, sz);
      }
      this.particles.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        size: 2,
        color: pr.hi,
        life: 0,
        maxLife: 0.16,
      });
    } else if (pr.style === 'shadowBolt') {
      // Swirling dark-violet shadow orb
      ctx.fillStyle = '#180828';
      ctx.fillRect(cx - 6, cy - 6, 12, 12);
      ctx.fillStyle = pr.color;
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = pr.hi;
      ctx.fillRect(cx - 2, cy - 2, 4, 4);
      const orbitA = pr.t * 28;
      ctx.fillStyle = '#ff6be8';
      ctx.fillRect(Math.round(cx + Math.cos(orbitA) * 7), Math.round(cy + Math.sin(orbitA) * 7), 3, 3);
      ctx.fillRect(Math.round(cx - Math.cos(orbitA) * 7), Math.round(cy - Math.sin(orbitA) * 7), 3, 3);
      this.particles.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 18,
        size: 2,
        color: pr.dark,
        life: 0,
        maxLife: 0.2,
      });
    } else {
      // Glowing magic/soul orb
      ctx.fillStyle = pr.color;
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = pr.hi;
      ctx.fillRect(cx - 2, cy - 2, 4, 4);
      this.particles.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        size: 2,
        color: pr.color,
        life: 0,
        maxLife: 0.18,
      });
    }
  }

  private drawWeaponSwing(ctx: CanvasRenderingContext2D, s: WeaponSwingFx) {
    const p = s.t / s.dur;
    const frame = Math.floor(p * 5); // 5 crisp retro frames!
    ctx.globalAlpha = frame === 4 ? 0.35 : 1;

    if (s.style === 'sword' || s.style === 'scythe') {
      // Curved pixel sword/scythe sweep arc!
      const rad = s.heavy ? 24 : 18;
      const startA = (-1.9 + p * 1.1) * s.flipDir;
      const endA = (0.9 + p * 0.7) * s.flipDir;
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const a = startA + (endA - startA) * frac;
        const px = Math.round(s.x + Math.cos(a) * rad);
        const py = Math.round(s.y + Math.sin(a) * rad * 0.78);
        // Outer elemental aura
        ctx.fillStyle = s.color;
        ctx.fillRect(px - 2, py - 2, 5, 5);
        // Bright silver/white blade tip along leading edge
        if (frac > 0.35) {
          ctx.fillStyle = frac > 0.72 ? '#ffffff' : s.hi;
          ctx.fillRect(px - 1, py - 1, 3, 3);
        }
      }
      // Star glint at blade peak
      if (frame === 1 || frame === 2) {
        const gx = Math.round(s.x + Math.cos(endA) * rad);
        const gy = Math.round(s.y + Math.sin(endA) * rad * 0.78);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx - 5, gy, 11, 2);
        ctx.fillRect(gx, gy - 5, 2, 11);
      }
    } else if (s.style === 'claw') {
      // Triple razor claw swipe!
      const len = s.heavy ? 20 : 15;
      for (const offset of [-6, 0, 6]) {
        for (let d = -len; d <= len; d += 2) {
          const prog = (d + len) / (len * 2);
          if (frame === 0 && prog > 0.5) continue;
          if (frame >= 3 && prog < 0.35) continue;
          const px = Math.round(s.x + d * s.flipDir + offset);
          const py = Math.round(s.y + d * 0.7 - offset * 0.4);
          ctx.fillStyle = s.color;
          ctx.fillRect(px - 1, py - 1, 3, 3);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px, py, 2, 2);
        }
      }
    } else if (s.style === 'lance') {
      // Piercing golden spear thrust + cross flash!
      const thrust = Math.round((p - 0.2) * 26) * s.flipDir;
      for (let d = -16; d <= 16; d += 2) {
        ctx.fillStyle = d > 6 ? '#ffffff' : s.hi;
        ctx.fillRect(Math.round(s.x + d * s.flipDir + thrust * 0.3), Math.round(s.y + d * 0.45), 3, 3);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(s.x - 8, s.y - 1, 17, 2);
      ctx.fillRect(s.x - 1, s.y - 8, 2, 17);
    } else {
      // Heavy ground slam shockwave
      const rad = Math.round(8 + p * 22);
      ctx.fillStyle = s.hi;
      for (let k = 0; k < 10; k++) {
        const a = (Math.PI * 2 * k) / 10;
        ctx.fillRect(Math.round(s.x + Math.cos(a) * rad), Math.round(s.y + 6 + Math.sin(a) * rad * 0.5), 4, 3);
      }
    }
  }

  private loop = (ts: number) => {
    if (this.destroyed) return;
    const dt = Math.max(0, Math.min(0.25, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    this.ambientTimer += dt;
    if (this.landEl && this.ambientTimer > 0.14) {
      this.ambientTimer = 0;
      this.spawnAmbientLandParticle();
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.vw, this.vh);

    // Boss signature attacks
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      const t = (performance.now() - fx.start) / fx.dur;
      if (t >= 1) { this.effects.splice(i, 1); continue; }
      ctx.globalAlpha = 1;
      fx.draw(ctx, Math.max(0, t), this.vw, this.vh);
    }

    // 1. Beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.t += dt;
      if (b.t >= b.dur) { this.beams.splice(i, 1); continue; }
      const p = b.t / b.dur;
      const w = Math.max(2, Math.round(b.width * (1 - p * 0.68)));
      // A column of soul light: solid at the feet, breaking into rising shards towards the top
      ctx.globalAlpha = 1;
      const tall = Math.min(b.y, 96 * this.artScale);
      const gone = p * tall;
      for (let y = 0; y < tall; y += 3) {
        const up = y / tall;
        if (y < gone * 0.8) continue;
        const keep = 1 - up * up;
        const row = Math.floor((y + p * 90) / 6);
        const jag = Math.abs(Math.sin(row * 12.9898) * 43758.5) % 1;
        if (jag > keep + 0.12) continue;
        const half = Math.max(1, (w / 2) * (0.55 + jag * 0.6) * (1 - up * 0.35));
        const Y = Math.round(b.y - y);
        ctx.fillStyle = b.color;
        ctx.fillRect(Math.round(b.x - half), Y, Math.round(half * 2), 3);
        ctx.fillStyle = b.hi;
        ctx.fillRect(Math.round(b.x - half * 0.45), Y, Math.max(1, Math.round(half * 0.9)), 3);
      }
    }

    // 2. Quake Rock Spires
    for (let i = this.spires.length - 1; i >= 0; i--) {
      const sp = this.spires[i];
      sp.t += dt;
      if (sp.t < 0) continue;
      if (sp.t >= sp.dur) { this.spires.splice(i, 1); continue; }
      const p = sp.t / sp.dur;
      const h = Math.round(Math.sin(p * Math.PI) * 28);
      ctx.globalAlpha = 1;
      for (let y = 0; y < h; y += 2) {
        const w = Math.max(2, Math.round((1 - y / Math.max(1, h)) * 14));
        ctx.fillStyle = y > h * 0.6 ? sp.hi : sp.color;
        ctx.fillRect(Math.round(sp.x - w / 2), Math.round(sp.y - y), w, 2);
      }
    }

    // 3. Stepped Pixel Rings (cast circles & shockwaves)
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.t += dt;
      if (r.t < 0) continue;
      if (r.t >= r.dur) { this.rings.splice(i, 1); continue; }
      const p = r.t / r.dur;
      const rad = r.isCast ? Math.round(r.maxR * (0.7 + 0.3 * Math.sin(p * Math.PI))) : Math.round(4 + r.maxR * p);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.fillStyle = r.color;
      const steps = 16;
      const spin = r.isCast ? p * 3.2 : 0;
      for (let k = 0; k < steps; k++) {
        const a = (Math.PI * 2 * k) / steps + spin;
        const px = Math.round(r.x + Math.cos(a) * rad);
        const py = Math.round(r.y + Math.sin(a) * rad * 0.62);
        ctx.fillRect(px - 1, py - 1, 3, 3);
      }
    }

    // 4. Flying Detailed Projectiles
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
      const cy = Math.round(pr.y1 + (pr.y2 - pr.y1) * p - Math.sin(p * Math.PI) * pr.arcHeight);
      const prevP = Math.max(0, p - 0.05);
      const px = pr.x1 + (pr.x2 - pr.x1) * prevP;
      const py = pr.y1 + (pr.y2 - pr.y1) * prevP - Math.sin(prevP * Math.PI) * pr.arcHeight;
      const ang = Math.atan2(cy - py, cx - px);
      this.drawProjectile(ctx, pr, cx, cy, ang);
    }

    // 5. Weapon Swings (Sword / Claw / Lance / Scythe / Slam!)
    for (let i = this.swings.length - 1; i >= 0; i--) {
      const s = this.swings[i];
      s.t += dt;
      if (s.t >= s.dur) { this.swings.splice(i, 1); continue; }
      this.drawWeaponSwing(ctx, s);
    }

    // 6. Pixel Particles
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
    this.next();
  };

  /** A covered window gets no animation frames; the timer keeps awaited effects (and the turn) moving. */
  private next() {
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.timerId);
    this.rafId = requestAnimationFrame(this.loop);
    this.timerId = window.setTimeout(() => this.loop(performance.now()), 150);
  }
}
