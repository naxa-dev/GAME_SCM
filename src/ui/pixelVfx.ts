import { baseId } from '../data/grades';
import { NORMAL_PACE, playFx } from './fxSprites';
import type { ArtMotif, ElementType } from '../types';

export type WeaponStyle = 'sword' | 'claw' | 'lance' | 'scythe' | 'slam';
export type ProjectileStyle =
  | 'fireball'
  | 'iceSpear'
  | 'arrow'
  | 'poisonArrow'
  | 'holyBeam'
  | 'holySpear'
  | 'shadowBolt'
  | 'drainOrb'
  | 'poisonSpore'
  | 'artilleryShell'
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
  outline?: string;
}

interface Projectile {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
  dur: number;
  style: ProjectileStyle;
  el?: ElementType;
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
  if (
    [
      'wolf', 'wolf_forest', 'panther_forest', 'wolf_undead',
      'beast', 'cerberus', 'kraken', 'drake_forest', 'fenrir',
      'dragon', 'demon', 'imp', 'whelp_fire', 'imp_dark',
      'leviathan', 'bat', 'vampire', 'vampire_usurer',
      'wyvern_fire', 'wyrm_water', 'griffin_neutral',
      'master_erin', 'vine_beast', 'bone_soul',
    ].includes(motif)
  ) return 'claw';
  if (
    [
      'seraph', 'griffin', 'pegasus_light',
      'lancer', 'lancer_fire', 'lancer_aqua', 'lancer_light', 'lancer_neutral',
      'valkyrie', 'skadi', 'master_chloe',
    ].includes(motif)
  ) return 'lance';
  if (['reaper', 'mantis_forest', 'master_nox'].includes(motif)) return 'scythe';
  if (
    [
      'treant', 'golem', 'lindwurm', 'golem_neutral',
      'glacier', 'glacier_cannon', 'slime', 'sprout', 'mushroom',
    ].includes(motif)
  ) return 'slam';
  return 'sword';
}

export function projectileStyleForSpell(id: string, el: ElementType): ProjectileStyle {
  const cardId = baseId(id);
  if (cardId === 'f_fireball' || cardId === 'f_detonate') return 'fireball';
  if (cardId === 'f_meteor' || cardId === 'n_nova' || cardId === 'w_blizzard' || cardId === 'g_nature_wrath') return 'meteorRain';
  if (cardId === 'w_icebolt' || cardId === 'w_riptide' || cardId === 'w_shatter') return 'iceSpear';
  if (cardId === 'g_briar_seed') return 'poisonSpore';
  if (cardId === 'g_quake') return 'quakeCol';
  if (cardId === 'l_ray' || cardId === 'l_judgement') return 'holyBeam';
  if (cardId === 'd_drain' || cardId === 'd_destroy' || cardId === 'd_abyss_contract') return 'shadowBolt';
  if (el === 'fire') return 'fireball';
  if (el === 'water') return 'iceSpear';
  if (el === 'forest') return 'poisonSpore';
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
  private lastRun = 0;
  /** Nothing is painted on the canvas, so there is nothing to clear */
  private blank = true;
  private ambientTimer = 0;
  private destroyed = false;
  private effects: { draw: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void; start: number; dur: number }[] = [];
  /** Effect-canvas pixels per art pixel, so boss effects match sprite size. */
  public artScale = 1;
  private shellImg: HTMLImageElement | null = null;
  private poisonArrowImg: HTMLImageElement | null = null;
  private poisonSporeImg: HTMLImageElement | null = null;
  private shadowBoltImg: HTMLImageElement | null = null;

  private vw = 240;
  private vh = 320;

  constructor(public readonly host: HTMLElement) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'pixel-vfx-canvas';
    host.appendChild(this.canvas);
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
    if (typeof Image !== 'undefined') {
      const img = new Image();
      img.src = './assets/fx/shell.png';
      this.shellImg = img;
      const pa = new Image();
      pa.src = './assets/fx/poison_arrow.png';
      this.poisonArrowImg = pa;
      const ps = new Image();
      ps.src = './assets/fx/poison_spore.png';
      this.poisonSporeImg = ps;
      const sb = new Image();
      sb.src = './assets/fx/shadow_bolt.png';
      this.shadowBoltImg = sb;
    }
    this.syncSize(host);
    this.lastTs = performance.now();
    this.loop(this.lastTs);
    // A covered window gets no animation frames; this keeps awaited effects (and the turn) moving
    this.timerId = window.setInterval(() => {
      if (performance.now() - this.lastRun >= 150) this.loop(performance.now());
    }, 150);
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
    clearInterval(this.timerId);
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

  /** Crisp takeoff footstep dust puffs, directional dash wind streaks, and landing dust ring for board movement. */
  public spawnMoveFootsteps(fromX: number, fromY: number, toX: number, toY: number, el: ElementType) {
    const p1 = this.toVirtual(fromX, fromY);
    const p2 = this.toVirtual(toX, toY);
    const pal = EL_COLORS[el];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;

    // Takeoff footstep dust puffs at feet
    const dustCols = ['#e8dfd0', '#c7bba8', pal.hi, '#9e9282'];
    for (let i = 0; i < 10; i++) {
      const spread = (i / 9 - 0.5) * 14;
      this.particles.push({
        x: p1.x + nx * spread * 0.7 + (Math.random() - 0.5) * 4,
        y: p1.y + 7 + (Math.random() - 0.5) * 3,
        vx: -ux * (14 + Math.random() * 20) + nx * spread * 1.4,
        vy: -6 - Math.random() * 12,
        size: i % 3 === 0 ? 3 : 2,
        color: dustCols[i % dustCols.length],
        life: 0,
        maxLife: 0.22 + Math.random() * 0.14,
        gravity: 32,
      });
    }

    // Crisp directional dash wind streaks along the hop trajectory
    this.effects.push({
      start: performance.now(),
      dur: 240,
      draw: (ctx, t) => {
        const alpha = Math.sin(t * Math.PI) * 0.72;
        if (alpha <= 0.02) return;
        ctx.globalAlpha = alpha;
        for (const lane of [-5, 0, 5]) {
          const head = Math.min(1, t * 1.25);
          const tail = Math.max(0, t * 1.25 - 0.42);
          const steps = 7;
          for (let s = 0; s <= steps; s++) {
            const f = tail + (head - tail) * (s / steps);
            const arc = Math.sin(f * Math.PI) * 9;
            const sx = Math.round(p1.x + dx * f + nx * lane);
            const sy = Math.round(p1.y + 2 + dy * f + ny * lane * 0.55 - arc);
            ctx.fillStyle = s >= steps - 1 ? '#ffffff' : pal.hi;
            ctx.fillRect(sx, sy, s === steps ? 2 : 1, 1);
          }
        }
      },
    });

    // Subtle low landing dust puff & footstep ring scheduled near touch-down
    window.setTimeout(() => {
      if (this.destroyed) return;
      this.rings.push({ x: p2.x, y: p2.y + 7, t: 0, dur: 0.24, maxR: 13, color: '#e8dfd0' });
      for (let i = 0; i < 7; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        this.particles.push({
          x: p2.x + side * (3 + Math.random() * 6),
          y: p2.y + 7,
          vx: side * (14 + Math.random() * 16),
          vy: -5 - Math.random() * 9,
          size: 2,
          color: i % 2 === 0 ? '#e8dfd0' : pal.hi,
          life: 0,
          maxLife: 0.18 + Math.random() * 0.1,
          gravity: 38,
        });
      }
    }, 150);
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
    const baseDir = flipDir < 0 ? Math.PI : 0;
    for (let i = 0; i < count; i++) {
      // Bias 60% of hit-sparks directionally along the strike vector, 40% radial burst
      const ang = i % 5 < 3
        ? baseDir + (Math.random() - 0.5) * 1.45 - 0.18 * flipDir
        : (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (heavy ? 62 : 44) + Math.random() * 72;
      this.particles.push({
        x,
        y: y - 4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 16,
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.hi : pal.main,
        outline: i % 4 === 0 ? '#080911' : undefined,
        life: 0,
        maxLife: 0.26 + Math.random() * 0.24,
        gravity: 125,
      });
    }
  }

  public spawnSlashImpact(pctX: number, pctY: number, el: ElementType, heavy = false) {
    this.spawnWeaponSwing(pctX, pctY, 'sword', el, heavy, 1);
  }

  /** Bursts glacial crystal shards + drawn ice_crystal_burst sprite on freeze or frozen shatter. */
  public spawnIceShatter(pctX: number, pctY: number, heavy = false) {
    const { x, y } = this.toVirtual(pctX, pctY - 4);
    const count = heavy ? 18 : 13;
    const cols = ['#ffffff', '#dcf8ff', '#a8ecff', '#3d8fd1'];
    this.rings.push({ x, y: y + 2, t: 0, dur: heavy ? 0.40 : 0.30, maxR: heavy ? 32 : 22, color: '#a8ecff' });
    if (heavy) {
      this.rings.push({ x, y: y + 2, t: 0.04, dur: 0.36, maxR: 20, color: '#ffffff' });
    }
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = (heavy ? 54 : 36) + Math.random() * (heavy ? 64 : 44);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (heavy ? 28 : 18),
        size: i % 3 === 0 ? 3 : 2,
        color: cols[i % cols.length],
        outline: '#080912',
        life: 0,
        maxLife: (heavy ? 0.36 : 0.28) + Math.random() * 0.18,
        gravity: 135,
      });
    }
    const at = { x: pctX, y: pctY };
    if (heavy) {
      [[0, 0, 1.18], [-13, -14, 0.82], [13, 14, 0.82]].forEach(([ox, turn, z], idx) =>
        playFx(this.host, 'ice_crystal_burst', {
          from: at,
          turn,
          dur: 460,
          delay: idx * 35,
          keys: [
            { x: ox, y: 6, sx: z * 0.75, sy: z * 0.4, up: 0.4 },
            { x: ox, y: 6, sx: z * 1.12, sy: z * 1.22, up: 1, at: 0.24 },
            { x: ox, y: 2, sx: z * 1.22, sy: z * 0.9, up: 1, alpha: 0.85, at: 0.65 },
            { x: ox, y: -4, sx: z * 1.3, sy: z * 0.6, up: 1, alpha: 0 },
          ],
        })
      );
    } else {
      playFx(this.host, 'ice_crystal_burst', {
        from: at,
        dur: 450,
        keys: [
          { y: 6, sx: 0.75, sy: 0.35, up: 0 },
          { y: 6, sx: 1.04, sy: 1.15, up: 1, at: 0.25 },
          { y: 6, sx: 0.98, sy: 1.0, up: 1, at: 0.72 },
          { y: 6, sx: 0.9, sy: 0.85, up: 1, alpha: 0 },
        ],
      });
    }
  }

  /** Erupts thorny briar vines, emerald spores & root_snare_burst sprite when root hits. */
  public spawnRootSnare(pctX: number, pctY: number) {
    const { x, y } = this.toVirtual(pctX, pctY);
    const cols = ['#6ad45e', '#b4f78d', '#2e6e34', '#d95436', '#d8ffb8'];
    this.rings.push({ x, y: y + 4, t: 0, dur: 0.44, maxR: 23, color: '#6ad45e', isCast: true });
    for (let i = 0; i < 15; i++) {
      const ang = -Math.PI * (0.12 + 0.76 * (i / 14)) + (Math.random() - 0.5) * 0.25;
      const spd = 28 + Math.random() * 46;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + 4,
        vx: Math.cos(ang) * spd * 0.85,
        vy: Math.sin(ang) * spd - 10,
        size: i % 3 === 0 ? 3 : 2,
        color: cols[i % cols.length],
        outline: i % 2 === 0 ? '#080911' : undefined,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.22,
        gravity: 95,
      });
    }
    playFx(this.host, 'root_snare_burst', {
      from: { x: pctX, y: pctY },
      dur: 520,
      keys: [
        { y: 6, up: 0, sx: 0.82, sy: 0.45 },
        { y: 6, up: 1, sx: 1.08, sy: 1.16, at: 0.22 },
        { y: 6, up: 1, sx: 1.0, sy: 1.0, at: 0.74 },
        { y: 6, up: 0.3, sx: 0.92, sy: 0.82, alpha: 0 },
      ],
    });
  }

  /** Crisp HD-2D hexagonal & diamond rune crest burst for turn-start ward and shield block (`방어!`). */
  public spawnWardCrest(pctX: number, pctY: number, el: ElementType = 'light') {
    const { x, y } = this.toVirtual(pctX, pctY - 6);
    const pal = EL_COLORS[el];
    const rimGold = '#ffd966';
    const starCyan = '#9ef8ff';
    this.rings.push({ x, y, t: 0, dur: 0.38, maxR: 26, color: starCyan, isCast: true });
    this.rings.push({ x, y, t: 0.04, dur: 0.36, maxR: 18, color: rimGold });

    this.effects.push({
      start: performance.now(),
      dur: 420,
      draw: (ctx, t) => {
        const ease = 1 - Math.pow(1 - Math.min(1, t * 1.35), 3);
        const fade = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.45);
        const hexR = 9 + ease * 11;
        const diaR = Math.round(5 + ease * 6);

        const plotLine = (x0: number, y0: number, x1: number, y1: number, col: string, sz = 1) => {
          const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          ctx.fillStyle = col;
          for (let s = 0; s <= steps; s++) {
            const f = s / steps;
            ctx.fillRect(Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f), sz, sz);
          }
        };

        // 1. Outer 6-sided hexagonal rune barrier (with 1px dark rim, never a blocky + cross)
        const verts: [number, number][] = [];
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + (Math.PI * 2 * k) / 6 + t * 0.35;
          verts.push([x + Math.cos(a) * hexR, y + Math.sin(a) * hexR * 0.86]);
        }
        ctx.globalAlpha = fade * 0.88;
        for (let k = 0; k < 6; k++) {
          const [ax, ay] = verts[k];
          const [bx, by] = verts[(k + 1) % 6];
          plotLine(ax, ay, bx, by, '#12101c', 3);
        }
        for (let k = 0; k < 6; k++) {
          const [ax, ay] = verts[k];
          const [bx, by] = verts[(k + 1) % 6];
          plotLine(ax, ay, bx, by, k % 2 === 0 ? starCyan : rimGold, 1);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(ax) - 1, Math.round(ay) - 1, 2, 2);
        }

        // 2. Inner stepped diamond rune crest (|dx| + |dy| === diaR contour + subtle hollow core)
        ctx.globalAlpha = fade * 0.94;
        for (let dx = -diaR; dx <= diaR; dx++) {
          const dy = diaR - Math.abs(dx);
          for (const sy of dy === 0 ? [0] : [-dy, dy]) {
            ctx.fillStyle = '#12101c';
            ctx.fillRect(x + dx - 1, y + sy - 1, 3, 3);
          }
        }
        for (let dx = -diaR; dx <= diaR; dx++) {
          const dy = diaR - Math.abs(dx);
          for (const sy of dy === 0 ? [0] : [-dy, dy]) {
            ctx.fillStyle = Math.abs(dx) <= 1 || Math.abs(sy) <= 1 ? '#ffffff' : pal.hi;
            ctx.fillRect(x + dx, y + sy, 1, 1);
          }
        }
        // Tiny 2x2 central rune jewel
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 1, y - 1, 2, 2);
      },
    });

    const cols = ['#ffffff', starCyan, '#fff0b8', rimGold];
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.2;
      const spd = 34 + Math.random() * 46;
      this.particles.push({
        x: x + Math.cos(ang) * 5,
        y: y + Math.sin(ang) * 5,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: i % 3 === 0 ? 3 : 2,
        color: cols[i % cols.length],
        outline: '#18120a',
        life: 0,
        maxLife: 0.28 + Math.random() * 0.18,
        gravity: 95,
      });
    }
  }

  /** Bursts champagne-gold & starlight-cyan hexagonal aegis shards when a shield blocks an attack. */
  public spawnShieldShatter(pctX: number, pctY: number) {
    this.spawnWardCrest(pctX, pctY, 'light');
  }

  /** Crisp directional cannon muzzle flash + gunpowder smoke ring (fx/muzzle_blast.png) for artillery attacks. */
  public spawnMuzzleBlast(pctX: number, pctY: number, dir: number, el: ElementType, target?: { x: number; y: number }) {
    const { x, y } = this.toVirtual(pctX, pctY - 8);
    const pal = EL_COLORS[el];
    const d = dir >= 0 ? 1 : -1;
    // Pointed at the target in eighths (straight up or down allowed), so a shot up the board bursts from the barrel tip,
    // not over the figure standing beside the gun
    let turn = 0;
    if (target) {
      const r = this.host.getBoundingClientRect();
      const dx = ((target.x - pctX) / 100) * r.width;
      const dy = ((target.y - pctY) / 100) * r.height;
      const ang = (Math.atan2(dy, Math.abs(dx) || 1) * 180) / Math.PI;
      turn = Math.max(-90, Math.min(90, Math.round(ang / 45) * 45)) * d;
    }
    const rad = (turn * Math.PI) / 180;
    const ux = Math.cos(rad) * d;
    const uy = Math.sin(rad) * d;
    const mx = x + Math.round(ux * 9);
    const my = y - 2 + Math.round(uy * 9);
    // Whole-number size only: the flash fades instead of swelling, so the drawn pixels stay crisp
    playFx(this.host, 'muzzle_blast', {
      from: { x: pctX, y: pctY },
      centred: true,
      anchorLeft: true,
      flip: d < 0,
      turn,
      dur: 280,
      steps: 4,
      keys: [
        { x: Math.round(ux * 14), y: Math.round(-18 + uy * 14), sx: 1, sy: 1, alpha: 1 },
        { x: Math.round(ux * 15), y: Math.round(-18 + uy * 15), sx: 1, sy: 1, alpha: 1, at: 0.5 },
        { x: Math.round(ux * 17), y: Math.round(-18 + uy * 17), sx: 1, sy: 1, alpha: 0 },
      ],
    });
    this.rings.push({ x: mx, y: my, t: 0, dur: 0.24, maxR: 15, color: pal.hi });
    for (let i = 0; i < 11; i++) {
      const ang = Math.atan2(uy, ux) - 0.35 * d + (Math.random() - 0.5) * 0.85;
      const spd = 46 + Math.random() * 58;
      this.particles.push({
        x: mx,
        y: my,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 10,
        size: i % 3 === 0 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.hi : pal.main,
        life: 0,
        maxLife: 0.18 + Math.random() * 0.12,
        gravity: 85,
      });
    }
    const smokeCols = ['#e4e0ec', '#9e98ae', '#544e64'];
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: mx + d * (2 + Math.random() * 6),
        y: my + (Math.random() - 0.5) * 6,
        vx: d * (10 + Math.random() * 18) + (Math.random() - 0.5) * 8,
        vy: -16 - Math.random() * 18,
        size: i % 2 === 0 ? 3 : 2,
        color: smokeCols[i % smokeCols.length],
        life: 0,
        maxLife: 0.34 + Math.random() * 0.20,
      });
    }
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
    extraTargets?: { x: number; y: number }[],
    /** A shot that breaks in the air (a countered spell): it flies, but nothing bursts where it stops */
    noImpact = false
  ): Promise<void> {
    const pal = EL_COLORS[el];
    const durScale = fast ? 0.55 : NORMAL_PACE;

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
      // Fire falls as the drawn fireball sprite (a rolling ball with a flame trail), not a canvas square
      if (el === 'fire') {
        const r = this.host.getBoundingClientRect();
        const fly = Math.round(340 * durScale);
        targets.forEach((tg, idx) => {
          // Starts below the top bars, so the fall never crosses the health bars
          const from = { x: tg.x - 14, y: Math.max(16, tg.y - 42) };
          const to = { x: tg.x, y: tg.y - 4 };
          const ang = (Math.atan2(((to.y - from.y) / 100) * r.height, ((to.x - from.x) / 100) * r.width) * 180) / Math.PI;
          const turn = Math.round((ang - 135) / 45) * 45;
          const lag = Math.round(idx * 70 * durScale);
          [1.25, 0.85, 0.6].forEach((k, i) =>
            playFx(this.host, 'puff', { from, to, centred: true, turn, dur: fly, delay: lag + i * 36 * durScale, steps: 6, keys: [{ go: 0, sx: k * 0.6, sy: k * 0.6 }, { go: 1, sx: k, sy: k }] })
          );
          playFx(this.host, 'blast', { from: to, dur: 420 * durScale, delay: lag + fly, keys: [{ y: 10, sx: 0.85, sy: 0.3 }, { y: 10, sx: 0.9, sy: 1.0, at: 0.3 }, { y: 10, sx: 0.55, sy: 0.55, alpha: 0 }] });
          setTimeout(() => {
            const dst = this.toVirtual(tg.x, tg.y);
            this.rings.push({ x: dst.x, y: dst.y + 4, t: 0, dur: 0.36, maxR: 28, color: pal.main });
          }, lag + fly);
        });
        return new Promise(res => setTimeout(res, Math.round((targets.length - 1) * 70 * durScale) + fly));
      }
      if (el === 'water') {
        const fly = Math.round(340 * durScale);
        targets.forEach((tg, idx) => {
          // Plunges from upper-right to lower-left (↙), matching ice_meteor.png's drawn comet angle
          const from = { x: Math.min(94, tg.x + 14), y: Math.max(16, tg.y - 42) };
          const to = { x: tg.x, y: tg.y - 2 };
          const lag = Math.round(idx * 70 * durScale);
          playFx(this.host, 'ice_meteor', {
            from,
            to,
            centred: true,
            dur: fly,
            delay: lag,
            steps: 6,
            keys: [
              { go: 0, sx: 0.85, sy: 0.85, alpha: 0.92 },
              { go: 1, sx: 1.25, sy: 1.25, alpha: 1 },
            ],
          });
          setTimeout(() => {
            const dst = this.toVirtual(tg.x, tg.y);
            this.rings.push({ x: dst.x, y: dst.y + 4, t: 0, dur: 0.36, maxR: 26, color: pal.hi });
            this.spawnIceShatter(tg.x, tg.y, false);
          }, lag + fly);
        });
        return new Promise(res => setTimeout(res, Math.round((targets.length - 1) * 70 * durScale) + fly));
      }
      // Other elements fall as their own shaped bolt (spore, holy spear, shadow bolt)
      const fallStyle: ProjectileStyle = el === 'forest' ? 'poisonSpore' : el === 'light' ? 'holySpear' : el === 'dark' ? 'shadowBolt' : 'magicOrb';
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
            style: fallStyle,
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
        this.spires.push({ x: dst.x, y: dst.y + 8, t: -idx * 0.09 * durScale, dur: 0.42 * durScale, color: '#5a3a1e', hi: '#c89a5e' });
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
      const fly = Math.round(300 * durScale);
      [1.3, 0.9, 0.75, 0.6, 0.45].forEach((k, i) =>
        playFx(this.host, 'puff', { from, to, centred: true, turn, dur: fly, delay: i * 38 * durScale, steps: 6, keys: [{ go: 0, sx: k * 0.6, sy: k * 0.6 }, { go: 1, sx: k, sy: k }] })
      );
      if (!noImpact) playFx(this.host, 'blast', { from: to, dur: 460 * durScale, delay: fly, keys: [{ y: 8, sx: 0.9, sy: 0.3 }, { y: 8, sx: 0.9, sy: 1.05, at: 0.3 }, { y: 8, sx: 0.6, sy: 0.6, alpha: 0 }] });
      return new Promise(res => setTimeout(res, fly));
    }

    // Visible flying projectile (artilleryShell / arrow / iceSpear / poisonSpore / holySpear / shadowBolt / drainOrb / magicOrb)
    const p1 = this.toVirtual(fromPctX, fromPctY - 4);
    const p2 = this.toVirtual(toPctX, toPctY - 4);
    const baseDur =
      style === 'artilleryShell'
        ? 0.28
        : style === 'arrow' || style === 'poisonArrow'
          ? 0.23
          : style === 'holySpear'
            ? 0.25
            : style === 'iceSpear'
              ? 0.27
              : style === 'poisonSpore'
                ? 0.30
                : 0.35;
    const arcHeight =
      style === 'artilleryShell'
        ? 46
        : style === 'drainOrb'
          ? 22
          : style === 'poisonSpore'
            ? 20
            : style === 'arrow' || style === 'poisonArrow'
              ? 15
              : style === 'holySpear'
                ? 11
                : 9;

    return new Promise(resolve => {
      this.projectiles.push({
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        t: 0,
        dur: baseDur * durScale,
        style,
        el,
        color: pal.main,
        hi: pal.hi,
        dark: pal.dark,
        arcHeight,
        onArrive: () => {
          if (noImpact) {
            resolve();
            return;
          }
          if (style === 'artilleryShell') {
            this.rings.push({ x: p2.x, y: p2.y + 4, t: 0, dur: 0.38, maxR: 34, color: pal.hi });
            this.rings.push({ x: p2.x, y: p2.y + 4, t: 0.05, dur: 0.38, maxR: 22, color: pal.main });
            this.spawnExplosion(p2.x, p2.y, el, 26);
            if (el === 'water') {
              this.spawnIceShatter(toPctX, toPctY, false);
            } else {
              playFx(this.host, 'blast', {
                from: { x: toPctX, y: toPctY },
                dur: 420 * durScale,
                keys: [
                  { y: 6, sx: 0.95, sy: 0.35 },
                  { y: 6, sx: 1.05, sy: 1.12, at: 0.28 },
                  { y: 6, sx: 0.7, sy: 0.65, alpha: 0 },
                ],
              });
            }
          } else if (style === 'iceSpear') {
            this.spawnIceShatter(toPctX, toPctY, false);
          } else if (style === 'poisonSpore') {
            this.rings.push({ x: p2.x, y: p2.y + 2, t: 0, dur: 0.44, maxR: 26, color: '#6ad45e' });
            this.rings.push({ x: p2.x, y: p2.y + 2, t: 0.06, dur: 0.42, maxR: 17, color: '#b85cf2' });
            const sporeCols = ['#b6ff82', '#45cc5c', '#df7eff', '#7f35b5'];
            for (let i = 0; i < 18; i++) {
              const a = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
              const spd = 24 + Math.random() * 48;
              this.particles.push({
                x: p2.x,
                y: p2.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd - 12,
                size: i % 2 === 0 ? 3 : 2,
                color: sporeCols[i % sporeCols.length],
                outline: '#12081c',
                life: 0,
                maxLife: 0.36 + Math.random() * 0.22,
                gravity: 48,
              });
            }
          } else if (style === 'holySpear') {
            this.rings.push({ x: p2.x, y: p2.y, t: 0, dur: 0.34, maxR: 26, color: '#fff0b8' });
            this.spawnExplosion(p2.x, p2.y, 'light', 18);
          } else {
            this.spawnExplosion(p2.x, p2.y, el, style === 'shadowBolt' ? 22 : 14);
            this.rings.push({ x: p2.x, y: p2.y, t: 0, dur: 0.34, maxR: 22, color: pal.main });
          }
          resolve();
        },
      });
    });
  }

  public spawnSacrificeOrbs(sacOrigins: { x: number; y: number }[], dstX: number, dstY: number, fast = false): Promise<void> {
    if (sacOrigins.length === 0) return Promise.resolve();
    const dst = this.toVirtual(dstX, dstY);
    const dur = fast ? 0.2 : 0.34 * NORMAL_PACE;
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
    const style: ProjectileStyle = el === 'fire' ? 'fireball' : el === 'water' ? 'iceSpear' : el === 'light' ? 'holySpear' : el === 'dark' ? 'shadowBolt' : el === 'forest' ? 'poisonSpore' : 'arrow';
    void this.spawnDetailedProjectile(fromPctX, fromPctY, toPctX, toPctY, style, el, !heavy);
  }

  public spawnSummon(pctX: number, pctY: number, el: ElementType, isSacrifice: boolean, sacOrigins: { x: number; y: number }[] = []) {
    if (isSacrifice && sacOrigins.length > 0) {
      void this.spawnSacrificeOrbs(sacOrigins, pctX, pctY, false);
    }
    const dst = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    const mainCol = isSacrifice ? '#ffd966' : pal.main;
    const hiCol = isSacrifice ? '#fff6d8' : pal.hi;

    // Tapered translucent rising pixel motes & feathered aura threads (replaces harsh solid white i-bar)
    this.beams.push({
      x: dst.x,
      y: dst.y + 8,
      t: 0,
      dur: isSacrifice ? 0.54 : 0.38,
      width: isSacrifice ? 28 : 18,
      color: mainCol,
      hi: hiCol,
    });
    // Crisp dual isometric summon magic rings + rising elemental rune sparks
    this.rings.push({ x: dst.x, y: dst.y + 6, t: 0, dur: isSacrifice ? 0.5 : 0.36, maxR: isSacrifice ? 36 : 22, color: hiCol, isCast: true });
    this.rings.push({ x: dst.x, y: dst.y + 6, t: 0.05, dur: isSacrifice ? 0.46 : 0.34, maxR: isSacrifice ? 24 : 15, color: mainCol });
    const moteCount = isSacrifice ? 22 : 14;
    for (let i = 0; i < moteCount; i++) {
      const ang = (Math.PI * 2 * i) / moteCount;
      const rad = (isSacrifice ? 14 : 10) * (0.45 + Math.random() * 0.65);
      this.particles.push({
        x: dst.x + Math.cos(ang) * rad,
        y: dst.y + 6 + Math.sin(ang) * rad * 0.55,
        vx: -Math.cos(ang) * (8 + Math.random() * 10),
        vy: -34 - Math.random() * (isSacrifice ? 42 : 30),
        size: i % 3 === 0 ? 3 : 2,
        color: i % 4 === 0 ? '#ffffff' : i % 2 === 0 ? hiCol : mainCol,
        life: 0,
        maxLife: 0.30 + Math.random() * 0.22,
      });
    }
    this.spawnExplosion(dst.x, dst.y + 4, el, isSacrifice ? 20 : 10);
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

  /** Dust of a fallen figure; a giant falls in a much bigger cloud with a ring on the ground */
  public spawnDeathDissolve(pctX: number, pctY: number, el: ElementType, giant = false) {
    const { x, y } = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    const n = giant ? 60 : 24;
    const spread = giant ? 54 : 22;
    if (giant) {
      this.rings.push({ x, y: y + 6, t: 0, dur: 0.5, maxR: 58, color: pal.hi });
      this.rings.push({ x, y: y + 6, t: 0.08, dur: 0.5, maxR: 40, color: pal.main });
    }
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread,
        vx: (Math.random() - 0.5) * (giant ? 60 : 34),
        vy: -20 - Math.random() * (giant ? 64 : 44),
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? pal.main : pal.dark,
        life: 0,
        maxLife: 0.44 + Math.random() * 0.34,
      });
    }
  }

  /** A wave that rolls out over a whole side: wide rings and sparks, for spells with no element */
  public spawnShockwave(pctX: number, pctY: number, el: ElementType) {
    if (el === 'neutral') {
      // On a narrow phone screen the ring stops at 2x, so it is never cut by the screen side
      const top = this.host.clientHeight > this.host.clientWidth ? 2 : 3;
      playFx(this.host, 'nova_ring', {
        from: { x: pctX, y: pctY },
        centred: true,
        dur: 600,
        // Whole-number sizes only (1x, 2x, 3x), held and jumped, so the drawn ring never smears
        steps: 1,
        keys: [
          { sx: 1, sy: 1, alpha: 0.95 },
          { sx: 2, sy: 2, alpha: 1, at: 0.3 },
          { sx: top, sy: top, alpha: 1, at: 0.62 },
          { sx: top, sy: top, alpha: 0.5, at: 0.84 },
          { sx: top, sy: top, alpha: 0 },
        ],
      });
    }
    const { x, y } = this.toVirtual(pctX, pctY);
    const pal = EL_COLORS[el];
    this.rings.push({ x, y, t: 0, dur: 0.55, maxR: 120, color: '#fff3c4' });
    this.rings.push({ x, y, t: 0.08, dur: 0.55, maxR: 92, color: pal.hi });
    this.rings.push({ x, y, t: 0.16, dur: 0.5, maxR: 64, color: '#ffd27d' });
    this.spawnExplosion(x, y, el, 30);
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
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const nx = -sa;
    const ny = ca;
    const plotRot = (along: number, perp: number, col: string, sz = 1) => {
      ctx.fillStyle = col;
      const px = Math.round(cx + ca * along + nx * perp - Math.floor(sz / 2));
      const py = Math.round(cy + sa * along + ny * perp - Math.floor(sz / 2));
      ctx.fillRect(px, py, sz, sz);
    };

    if (pr.style === 'artilleryShell') {
      // Heavy parabolic mortar cannonball using 4-frame rolling shell.png sprite + elemental wake
      const el = pr.el ?? 'neutral';
      const shellDark = el === 'fire' ? '#5c140c' : el === 'water' ? '#102848' : el === 'light' ? '#5e4010' : '#2b2630';
      const shellMid = el === 'fire' ? '#e8561e' : el === 'water' ? '#3694d6' : el === 'light' ? '#e8be58' : '#7a7068';
      const shellHi = el === 'fire' ? '#ffe078' : el === 'water' ? '#c8f4ff' : el === 'light' ? '#fff6c8' : '#ffd27d';
      if (this.shellImg && this.shellImg.complete && this.shellImg.naturalWidth >= 64) {
        plotRot(-9, 0, shellHi, 4);
        plotRot(-13, 0, shellMid, 3);
        const frame = Math.floor(Math.max(0, pr.t / Math.max(0.01, pr.dur)) * 8) % 4;
        ctx.drawImage(this.shellImg, frame * 16, 0, 16, 16, Math.round(cx - 8), Math.round(cy - 8), 16, 16);
      } else {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(2, 2);
        ctx.translate(-cx, -cy);
        ctx.fillStyle = '#080911';
        ctx.fillRect(cx - 3, cy - 4, 7, 9);
        ctx.fillRect(cx - 4, cy - 3, 9, 7);
        ctx.fillStyle = shellDark;
        ctx.fillRect(cx - 3, cy - 3, 7, 7);
        ctx.fillStyle = shellMid;
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
        ctx.fillStyle = shellHi;
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 2, cy - 2, 2, 2);
        plotRot(-5, 0, shellHi, 3);
        plotRot(-7, 0, shellMid, 2);
        ctx.restore();
      }
      const bx = Math.round(cx - ca * 14);
      const by = Math.round(cy - sa * 14);
      this.particles.push({
        x: bx + (Math.random() - 0.5) * 3,
        y: by + (Math.random() - 0.5) * 3,
        vx: -ca * 12 + (Math.random() - 0.5) * 14,
        vy: -12 - Math.random() * 14,
        size: Math.random() < 0.55 ? 3 : 2,
        color: Math.random() < 0.48 ? '#8e889c' : shellHi,
        life: 0,
        maxLife: 0.26,
      });
    } else if (pr.style === 'fireball') {
      // Multi-layered blazing pixel fireball comet with obsidian edge!
      ctx.fillStyle = '#080911';
      ctx.fillRect(cx - 7, cy - 6, 14, 12);
      ctx.fillStyle = pr.dark;
      ctx.fillRect(cx - 6, cy - 5, 12, 10);
      ctx.fillStyle = pr.color;
      ctx.fillRect(cx - 5, cy - 4, 10, 8);
      ctx.fillStyle = pr.hi;
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 1, 3, 3);
      const bx = Math.round(cx - ca * 7);
      const by = Math.round(cy - sa * 7);
      ctx.fillStyle = pr.color;
      ctx.fillRect(bx - 3, by - 3, 6, 6);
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
    } else if (pr.style === 'poisonArrow') {
      if (this.poisonArrowImg && this.poisonArrowImg.complete && this.poisonArrowImg.naturalWidth >= 48) {
        const frame = Math.floor(Math.max(0, pr.t / Math.max(0.01, pr.dur)) * 6) % 3;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.drawImage(this.poisonArrowImg, frame * 16, 0, 16, 6, -15, -3, 16, 6);
        ctx.restore();
      } else {
        for (let d = -12; d <= 12; d++) plotRot(d, 0, '#080911', 3);
        for (let d = -9; d <= 6; d++) plotRot(d, 0, '#a87c4c', 1);
        for (const b of [-2, -1, 0, 1, 2]) plotRot(7, b, '#5cf04a', 2);
        plotRot(11, 0, '#eeffaa', 2);
      }
      if (Math.random() < 0.75) {
        this.particles.push({
          x: cx - ca * 11 + nx * (Math.random() < 0.5 ? -2 : 2),
          y: cy - sa * 11 + ny * (Math.random() < 0.5 ? -2 : 2),
          vx: -ca * 14,
          vy: -sa * 14,
          size: 2,
          color: Math.random() < 0.5 ? '#5cf04a' : '#eeffaa',
          life: 0,
          maxLife: 0.16,
        });
      }
    } else if (pr.style === 'arrow') {
      // Oriented pixel-art fletched arrow: obsidian outline, wooden/iron shaft, barbed steel head, split feather tail!
      for (let d = -12; d <= 12; d++) {
        plotRot(d, 0, '#080911', 3);
      }
      // Split feather fletching at tail (d = -12..-8)
      for (let d = -12; d <= -8; d++) {
        const spread = d <= -10 ? 3 : 2;
        plotRot(d, -spread, '#080911', 2);
        plotRot(d, spread, '#080911', 2);
        plotRot(d, -spread + 1, d % 2 === 0 ? '#ffffff' : pr.hi, 2);
        plotRot(d, spread - 1, d % 2 === 0 ? '#ffffff' : pr.hi, 2);
      }
      // Wooden/iron shaft (d = -9..+6)
      for (let d = -9; d <= 6; d++) {
        plotRot(d, 0, d > 2 ? pr.color : '#a87c4c', 1);
      }
      // Triangular barbed arrowhead (d = +5..+12)
      for (const b of [-3, -2, 2, 3]) plotRot(5, b, '#080911', 2);
      for (const b of [-2, -1, 0, 1, 2]) plotRot(6, b, b <= 0 ? '#ffffff' : '#9fb4c8', 1);
      for (const b of [-1, 0, 1]) plotRot(8, b, b <= 0 ? '#ffffff' : pr.hi, 2);
      plotRot(10, 0, '#ffffff', 2);
      plotRot(12, 0, '#ffffff', 1);
      // Crisp wind-streak wake
      if (Math.random() < 0.75) {
        this.particles.push({
          x: cx - ca * 11 + nx * (Math.random() < 0.5 ? -2 : 2),
          y: cy - sa * 11 + ny * (Math.random() < 0.5 ? -2 : 2),
          vx: -ca * 18,
          vy: -sa * 18,
          size: 1,
          color: '#ffffff',
          life: 0,
          maxLife: 0.12,
        });
      }
    } else if (pr.style === 'iceSpear') {
      // Oriented multi-faceted crystalline glacial lance with diamond tip & lateral ice barbs!
      for (let d = -13; d <= 14; d++) {
        plotRot(d, 0, '#080912', 4);
      }
      // Lateral ice barbs at d = +3 and d = -4
      for (const b of [-4, -3, 3, 4]) {
        plotRot(3, b, '#080912', 2);
        plotRot(2, b > 0 ? b - 1 : b + 1, b < 0 ? '#dcf8ff' : '#3a98db', 2);
      }
      for (const b of [-3, 3]) {
        plotRot(-5, b, '#102848', 2);
        plotRot(-4, b > 0 ? 2 : -2, '#62c4f2', 2);
      }
      // Faceted crystalline body & razor white spine
      for (let d = -12; d <= 13; d++) {
        plotRot(d, -1, d > 5 ? '#ffffff' : '#dcf8ff', 1);
        plotRot(d, 1, d > 5 ? '#a4ecff' : '#2d76b8', 1);
        plotRot(d, 0, d > 2 ? '#ffffff' : '#7fd8ff', 1);
      }
      plotRot(14, 0, '#ffffff', 2);
      this.particles.push({
        x: cx - ca * 8 + (Math.random() - 0.5) * 5,
        y: cy - sa * 8 + (Math.random() - 0.5) * 5,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        size: 2,
        color: Math.random() < 0.5 ? '#ffffff' : '#9beeff',
        life: 0,
        maxLife: 0.18,
      });
    } else if (pr.style === 'poisonSpore') {
      if (this.poisonSporeImg && this.poisonSporeImg.complete && this.poisonSporeImg.naturalWidth >= 64) {
        const frame = Math.floor(Math.max(0, pr.t / Math.max(0.01, pr.dur)) * 8) % 4;
        ctx.drawImage(this.poisonSporeImg, frame * 16, 0, 16, 16, Math.round(cx - 8), Math.round(cy - 8), 16, 16);
      } else {
        ctx.fillStyle = '#12081c';
        ctx.fillRect(cx - 5, cy - 5, 11, 11);
        ctx.fillStyle = '#5c2088';
        ctx.fillRect(cx - 4, cy - 4, 9, 9);
        ctx.fillStyle = '#3ec456';
        ctx.fillRect(cx - 3, cy - 3, 7, 7);
        ctx.fillStyle = '#b8ff84';
        ctx.fillRect(cx - 2, cy - 2, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 2, cy - 2, 2, 2);
      }
      this.particles.push({
        x: cx - ca * 5 + (Math.random() - 0.5) * 5,
        y: cy - sa * 5 + (Math.random() - 0.5) * 5,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 + Math.random() * 12,
        size: 2,
        color: Math.random() < 0.55 ? '#6ad45e' : '#c86bfa',
        life: 0,
        maxLife: 0.22,
        gravity: 38,
      });
    } else if (pr.style === 'holySpear') {
      // Radiant golden-white winged cross-javelin for Light ranged attacks!
      for (let d = -12; d <= 13; d++) {
        plotRot(d, 0, '#3b2608', 3);
      }
      // Swept-back golden angel-wing crossguard around d = 0..+3
      for (let w = 2; w <= 5; w++) {
        plotRot(3 - w, -w, '#8a611c', 2);
        plotRot(3 - w, w, '#8a611c', 2);
        plotRot(4 - w, -w, w >= 4 ? '#ffffff' : '#ffd966', 2);
        plotRot(4 - w, w, w >= 4 ? '#ffffff' : '#ffd966', 2);
      }
      for (let d = -11; d <= 13; d++) {
        plotRot(d, 0, d > 4 ? '#ffffff' : '#ffd966', d > 7 ? 2 : 1);
      }
      plotRot(14, 0, '#ffffff', 2);
      this.particles.push({
        x: cx - ca * 7 + (Math.random() - 0.5) * 4,
        y: cy - sa * 7 + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        size: 2,
        color: Math.random() < 0.5 ? '#ffffff' : '#ffe89c',
        life: 0,
        maxLife: 0.18,
      });
    } else if (pr.style === 'shadowBolt') {
      const orbitA = pr.t * 28;
      const ox = Math.cos(orbitA) * 6.5;
      const oy = Math.sin(orbitA) * 6.5;
      if (this.shadowBoltImg && this.shadowBoltImg.complete && this.shadowBoltImg.naturalWidth >= 96) {
        const frame = Math.floor(Math.max(0, pr.t / Math.max(0.01, pr.dur)) * 8) % 4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        if (ca < 0) ctx.scale(1, -1);
        ctx.drawImage(this.shadowBoltImg, frame * 24, 0, 24, 16, -17, -8, 24, 16);
        ctx.restore();
      } else {
        ctx.fillStyle = '#080510';
        ctx.fillRect(cx - 6, cy - 6, 13, 13);
        ctx.fillStyle = '#2d114c';
        ctx.fillRect(cx - 5, cy - 5, 11, 11);
        ctx.fillStyle = pr.color;
        ctx.fillRect(cx - 4, cy - 4, 9, 8);
        ctx.fillStyle = pr.hi;
        ctx.fillRect(cx - 3, cy - 3, 7, 3);
      }
      this.particles.push({
        x: cx - ca * 8 + ox * 0.35,
        y: cy - sa * 8 + oy * 0.35,
        vx: -ca * 10 + (Math.random() - 0.5) * 8,
        vy: -sa * 10 + (Math.random() - 0.5) * 8,
        size: 2,
        color: Math.random() < 0.4 ? '#ff7be8' : pr.color,
        life: 0,
        maxLife: 0.22,
      });
    } else if (pr.style === 'drainOrb') {
      // Crimson-gold crescent soul wisp with smooth spiral stream!
      const spin = pr.t * 22;
      const wx = Math.cos(spin) * 3.5;
      const wy = Math.sin(spin) * 3.5;
      ctx.fillStyle = '#140612';
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
      ctx.fillStyle = pr.dark;
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = pr.color;
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 1, 3, 3);
      this.particles.push({
        x: cx - ca * 3 + wx * 0.6,
        y: cy - sa * 3 + wy * 0.6,
        vx: -ca * 8,
        vy: -sa * 8,
        size: 2,
        color: Math.random() < 0.45 ? pr.hi : pr.color,
        life: 0,
        maxLife: 0.2,
      });
    } else {
      // Glowing runic magic orb
      ctx.fillStyle = '#080911';
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
      ctx.fillStyle = pr.color;
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = pr.hi;
      ctx.fillRect(cx - 2, cy - 2, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 1, 2, 2);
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
    ctx.globalAlpha = frame >= 4 ? 0.38 : 1;

    if (s.style === 'sword' || s.style === 'scythe') {
      const isScythe = s.style === 'scythe';
      const rad = (s.heavy ? 25 : 19) + (isScythe ? 4 : 0);
      const startA = (-2.05 + p * 1.15) * s.flipDir;
      const endA = (0.95 + p * 0.72) * s.flipDir;
      const steps = 22;
      // Pass 1: 1px #080911 dark obsidian outer edge for crisp dark-fantasy contrast
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const taper = Math.sin(frac * Math.PI);
        const thick = Math.max(2, Math.round((s.heavy ? 6 : 5) * taper));
        const a = startA + (endA - startA) * frac;
        const px = Math.round(s.x + Math.cos(a) * rad);
        const py = Math.round(s.y + Math.sin(a) * rad * 0.78);
        ctx.fillStyle = '#080911';
        ctx.fillRect(px - Math.floor(thick / 2) - 1, py - Math.floor(thick / 2) - 1, thick + 2, thick + 2);
      }
      // Pass 2: Vivid elemental middle blade-wave + bright white leading razor edge
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const taper = Math.sin(frac * Math.PI);
        const thick = Math.max(2, Math.round((s.heavy ? 6 : 5) * taper));
        const a = startA + (endA - startA) * frac;
        const px = Math.round(s.x + Math.cos(a) * rad);
        const py = Math.round(s.y + Math.sin(a) * rad * 0.78);
        ctx.fillStyle = s.color;
        ctx.fillRect(px - Math.floor(thick / 2), py - Math.floor(thick / 2), thick, thick);
        if (frac > 0.25) {
          const leadX = Math.round(s.x + Math.cos(a) * (rad + 1.4));
          const leadY = Math.round(s.y + Math.sin(a) * (rad + 1.4) * 0.78);
          ctx.fillStyle = frac > 0.65 ? '#ffffff' : s.hi;
          ctx.fillRect(leadX - 1, leadY - 1, 3, 3);
        }
      }
      // Wicked inward reaper hook beak on scythe tip!
      if (isScythe) {
        for (let h = 1; h <= 4; h++) {
          const hx = Math.round(s.x + Math.cos(endA + 0.14 * h * s.flipDir) * (rad - h * 2.4));
          const hy = Math.round(s.y + Math.sin(endA + 0.14 * h * s.flipDir) * (rad - h * 2.4) * 0.78);
          ctx.fillStyle = '#080911';
          ctx.fillRect(hx - 2, hy - 2, 5, 5);
          ctx.fillStyle = h <= 2 ? '#ffffff' : s.hi;
          ctx.fillRect(hx - 1, hy - 1, 3, 3);
        }
      }
      // Crisp 4-point star glint at blade peak
      if (frame === 1 || frame === 2) {
        const gx = Math.round(s.x + Math.cos(endA) * rad);
        const gy = Math.round(s.y + Math.sin(endA) * rad * 0.78);
        ctx.fillStyle = '#080911';
        ctx.fillRect(gx - 6, gy - 1, 13, 4);
        ctx.fillRect(gx - 1, gy - 6, 4, 13);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx - 5, gy, 11, 2);
        ctx.fillRect(gx, gy - 5, 2, 11);
      }
    } else if (s.style === 'claw') {
      // Triple curved feral talon swipe with obsidian outline, elemental aura & white razor core!
      const len = s.heavy ? 21 : 16;
      for (const offset of [-7, 0, 7]) {
        const pts: [number, number, number][] = [];
        for (let d = -len; d <= len; d += 2) {
          const prog = (d + len) / (len * 2);
          if (frame === 0 && prog > 0.55) continue;
          if (frame >= 3 && prog < 0.35) continue;
          const curve = Math.sin(prog * Math.PI) * 3.5;
          const px = Math.round(s.x + d * s.flipDir + offset);
          const py = Math.round(s.y + d * 0.68 - offset * 0.38 - curve);
          pts.push([px, py, prog]);
        }
        for (const [px, py] of pts) {
          ctx.fillStyle = '#080911';
          ctx.fillRect(px - 2, py - 2, 5, 5);
        }
        for (const [px, py, prog] of pts) {
          ctx.fillStyle = s.color;
          ctx.fillRect(px - 1, py - 1, 3, 3);
          ctx.fillStyle = prog > 0.45 ? '#ffffff' : s.hi;
          ctx.fillRect(px, py, 2, 2);
        }
      }
    } else if (s.style === 'lance') {
      // High-velocity tapered spear thrust + obsidian-rimmed pierce star flash!
      const thrust = Math.round((p - 0.15) * 28) * s.flipDir;
      for (let d = -18; d <= 18; d += 2) {
        const px = Math.round(s.x + d * s.flipDir + thrust * 0.34);
        const py = Math.round(s.y + d * 0.42);
        const thick = d > 10 ? 2 : d > -4 ? 4 : 3;
        ctx.fillStyle = '#080911';
        ctx.fillRect(px - 1, py - 1, thick + 2, thick + 2);
      }
      for (let d = -18; d <= 18; d += 2) {
        const px = Math.round(s.x + d * s.flipDir + thrust * 0.34);
        const py = Math.round(s.y + d * 0.42);
        const thick = d > 10 ? 2 : d > -4 ? 4 : 3;
        ctx.fillStyle = d > 4 ? s.hi : s.color;
        ctx.fillRect(px, py, thick, thick);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + (d > 4 ? 0 : 1), py + (d > 4 ? 0 : 1), 2, 2);
      }
      if (frame === 1 || frame === 2) {
        const tipX = Math.round(s.x + 14 * s.flipDir + thrust * 0.34);
        const tipY = Math.round(s.y + 14 * 0.42);
        ctx.fillStyle = '#080911';
        ctx.fillRect(tipX - 3, tipY - 3, 7, 7);
        ctx.fillStyle = s.hi;
        ctx.fillRect(tipX - 2, tipY - 2, 5, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(tipX - 4, tipY, 9, 1);
        ctx.fillRect(tipX, tipY - 4, 1, 9);
      }
    } else {
      // Heavy ground slam crater shockwave + obsidian-outlined rock/elemental chunks!
      const rad = Math.round(8 + p * 25);
      for (let k = 0; k < 12; k++) {
        const a = (Math.PI * 2 * k) / 12;
        const px = Math.round(s.x + Math.cos(a) * rad);
        const py = Math.round(s.y + 6 + Math.sin(a) * rad * 0.5);
        ctx.fillStyle = '#080911';
        ctx.fillRect(px - 1, py - 1, 6, 5);
        ctx.fillStyle = k % 2 === 0 ? '#ffffff' : s.hi;
        ctx.fillRect(px, py, 4, 3);
        ctx.fillStyle = s.color;
        ctx.fillRect(px, py + 2, 4, 1);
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
    const idle = !(this.effects.length || this.beams.length || this.spires.length || this.rings.length || this.projectiles.length || this.swings.length || this.particles.length);
    if (!this.blank) ctx.clearRect(0, 0, this.vw, this.vh);
    this.blank = idle;
    if (idle) {
      this.next();
      return;
    }

    // Boss signature attacks
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      const t = (performance.now() - fx.start) / fx.dur;
      if (t >= 1) { this.effects.splice(i, 1); continue; }
      ctx.globalAlpha = 1;
      fx.draw(ctx, Math.max(0, t), this.vw, this.vh);
    }

    // 1. Tapered Translucent Aura Spires & Rising Pixel Motes (no harsh opaque white vertical rectangle)
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.t += dt;
      if (b.t >= b.dur) { this.beams.splice(i, 1); continue; }
      const p = b.t / b.dur;
      const lifeFade = Math.sin(Math.min(1, p * 1.15) * Math.PI);
      const maxSpan = Math.max(4, b.width * (1 - p * 0.55));
      const tall = Math.min(b.y, 74 * this.artScale);

      // Soft feathered elemental ground glow cone (tapers smoothly to 1px toward the top AND feathers at the bottom base)
      for (let y = 0; y < tall; y += 2) {
        const up = y / tall;
        const taper = Math.pow(1 - up, 1.65);
        const baseEase = up < 0.14 ? 0.55 + 0.45 * (up / 0.14) : 1;
        const half = Math.max(1, Math.round((maxSpan * 0.44) * taper * baseEase));
        const alpha = lifeFade * taper * baseEase * 0.30;
        if (alpha <= 0.025) continue;
        ctx.globalAlpha = alpha * 0.55;
        ctx.fillStyle = b.color;
        ctx.fillRect(Math.round(b.x - half), Math.round(b.y - y), half * 2, 2);
        const coreHalf = Math.max(1, Math.round(half * 0.56));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = up < 0.32 ? b.hi : b.color;
        ctx.fillRect(Math.round(b.x - coreHalf), Math.round(b.y - y), coreHalf * 2, 2);
      }

      // Feathered bottom base rows + glowing isometric ellipse ring (eliminates any flat horizontal cutline)
      const baseDepth = Math.max(5, Math.round(maxSpan * 0.36));
      for (let dy = 1; dy <= baseDepth; dy++) {
        const frac = dy / (baseDepth + 1);
        const ellipseK = Math.sqrt(Math.max(0, 1 - frac * frac));
        const rowHalf = Math.max(1, Math.round((maxSpan * 0.38) * ellipseK * (1 - frac * 0.35)));
        const rowAlpha = lifeFade * Math.pow(1 - frac, 1.45) * 0.28;
        if (rowAlpha <= 0.02) continue;
        ctx.globalAlpha = rowAlpha;
        ctx.fillStyle = dy <= 2 ? b.hi : b.color;
        ctx.fillRect(Math.round(b.x - rowHalf), Math.round(b.y + dy), rowHalf * 2, 1);
      }
      const ringRx = Math.max(4, maxSpan * 0.56);
      const ringRy = Math.max(2, maxSpan * 0.25);
      const ringSteps = 18;
      for (let k = 0; k < ringSteps; k++) {
        const ang = (Math.PI * 2 * k) / ringSteps + p * 2.2;
        const ex = Math.round(b.x + Math.cos(ang) * ringRx);
        const ey = Math.round(b.y + 1 + Math.sin(ang) * ringRy);
        const frontBoost = 0.72 + 0.28 * Math.sin(ang);
        ctx.globalAlpha = lifeFade * 0.48 * frontBoost;
        ctx.fillStyle = k % 2 === 0 ? b.hi : b.color;
        ctx.fillRect(ex - 1, ey, 2, 1);
      }

      // Scattered rising translucent pixel motes & rune sparks spiraling inward
      const moteStreams = 9;
      for (let m = 0; m < moteStreams; m++) {
        const seed = (m * 0.6180339887) % 1;
        const travel = ((p * 1.35 + seed) % 1);
        const y = travel * tall;
        const up = y / tall;
        const taper = 1 - up * 0.62;
        const sway = Math.sin(travel * Math.PI * 2.4 + m * 1.9) * (maxSpan * 0.52) * taper;
        const mx = Math.round(b.x + sway);
        const my = Math.round(b.y - y);
        const moteAlpha = lifeFade * (1 - up * 0.8) * 0.78;
        if (moteAlpha <= 0.04) continue;
        ctx.globalAlpha = moteAlpha;
        const sz = m % 3 === 0 && up < 0.55 ? 2 : 1;
        ctx.fillStyle = m % 3 === 0 ? '#ffffff' : m % 2 === 0 ? b.hi : b.color;
        ctx.fillRect(mx, my, sz, sz);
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
      const rx = Math.round(pt.x);
      const ry = Math.round(pt.y);
      if (pt.outline) {
        ctx.fillStyle = pt.outline;
        ctx.fillRect(rx - 1, ry - 1, pt.size + 2, pt.size + 2);
      }
      ctx.fillStyle = pt.color;
      ctx.fillRect(rx, ry, pt.size, pt.size);
    }

    ctx.globalAlpha = 1;
    this.next();
  };

  private next() {
    this.lastRun = performance.now();
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this.loop);
  }
}
