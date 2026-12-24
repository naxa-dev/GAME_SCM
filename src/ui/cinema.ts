/**
 * Cutscenes for summoning and crafting: a short pixel film under a layer of live pixel effects.
 * The light climbs from blue to purple to gold with the best card inside, so the colour is the tell.
 * The films are white and silver only; a tint layer gives them the colour of the tier shown.
 * Everything here is show only; the cards are already decided before it starts.
 */
import { sfx } from '../audio/sfx';

/** 0 plain, 1 rare, 2 heroic, 3 legendary or a boss */
export type ShowTier = 0 | 1 | 2 | 3;

const TIER_RGB: Record<ShowTier, [number, number, number]> = {
  0: [196, 222, 255],
  1: [84, 168, 255],
  2: [186, 104, 255],
  3: [255, 206, 84],
};

/** One art pixel on screen */
const PX = 3;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  rgb: [number, number, number];
  pull: boolean;
}

const calm = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const wide = () => window.innerWidth > window.innerHeight;
const film = (name: string) => `./assets/cine/${name}_${wide() ? 'wide' : 'tall'}.mp4`;

/** Low-resolution canvas with sparks and rings; shared by the film and the card burst. */
class SparkLayer {
  readonly el = document.createElement('canvas');
  private readonly g = this.el.getContext('2d')!;
  private sparks: Spark[] = [];
  private rings: { r: number; v: number; life: number; rgb: [number, number, number] }[] = [];
  readonly w: number;
  readonly h: number;
  readonly cx: number;
  readonly cy: number;

  constructor(centerY: number, centerX = 0.5) {
    this.w = Math.ceil(window.innerWidth / PX);
    this.h = Math.ceil(window.innerHeight / PX);
    this.el.width = this.w;
    this.el.height = this.h;
    this.cx = this.w * centerX;
    this.cy = this.h * centerY;
  }

  /** Sparks drawn in toward the centre */
  gather(n: number, rgb: [number, number, number]) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.max(this.w, this.h) * (0.3 + Math.random() * 0.4);
      const t = 26 + Math.random() * 22;
      this.sparks.push({
        x: this.cx + Math.cos(a) * d,
        y: this.cy + Math.sin(a) * d * 0.8,
        vx: (-Math.cos(a) * d) / t,
        vy: (-Math.sin(a) * d * 0.8) / t,
        life: t,
        max: t,
        size: Math.random() < 0.25 ? 2 : 1,
        rgb,
        pull: true,
      });
    }
  }

  burst(n: number, rgb: [number, number, number], power = 1) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (0.6 + Math.random() * 3.4) * power;
      const t = 30 + Math.random() * 40;
      const white = Math.random() < 0.3;
      this.sparks.push({
        x: this.cx,
        y: this.cy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 0.6,
        life: t,
        max: t,
        size: Math.random() < 0.3 ? 3 : Math.random() < 0.5 ? 2 : 1,
        rgb: white ? [255, 255, 255] : rgb,
        pull: false,
      });
    }
  }

  /** Slow flakes of light from above, kept for the best cards */
  rain(n: number, rgb: [number, number, number]) {
    for (let i = 0; i < n; i++) {
      const t = 90 + Math.random() * 90;
      this.sparks.push({
        x: Math.random() * this.w,
        y: -4 - Math.random() * 20,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.7 + Math.random() * 1.1,
        life: t,
        max: t,
        size: Math.random() < 0.4 ? 2 : 1,
        rgb: Math.random() < 0.25 ? [255, 255, 255] : rgb,
        pull: true,
      });
    }
  }

  ring(rgb: [number, number, number], v = 3) {
    this.rings.push({ r: 4, v, life: 1, rgb });
  }

  /** dt is in sixtieths of a second */
  draw(dt: number) {
    const { g, w, h } = this;
    g.clearRect(0, 0, w, h);
    for (const r of this.rings) {
      r.r += r.v * dt;
      r.life -= 0.026 * dt;
      if (r.life <= 0) continue;
      g.fillStyle = `rgba(${r.rgb.join(',')},${r.life.toFixed(2)})`;
      const steps = Math.ceil(r.r * 5);
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        g.fillRect(Math.round(this.cx + Math.cos(a) * r.r), Math.round(this.cy + Math.sin(a) * r.r * 0.62), 2, 2);
      }
    }
    this.rings = this.rings.filter(r => r.life > 0);
    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (!s.pull) {
        s.vx *= 1 - 0.03 * dt;
        s.vy = s.vy * (1 - 0.03 * dt) + 0.035 * dt;
      }
      s.life -= dt;
      if (s.life <= 0) continue;
      const on = Math.min(1, (s.life / s.max) * 1.6);
      g.fillStyle = `rgba(${s.rgb.join(',')},${on.toFixed(2)})`;
      g.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }
    this.sparks = this.sparks.filter(s => s.life > 0);
  }

  get idle() {
    return !this.sparks.length && !this.rings.length;
  }
}

/** Runs fn every frame until it returns false or the layer leaves the page. */
function loop(layer: SparkLayer, fn: (ms: number) => boolean) {
  const t0 = performance.now();
  let last = t0;
  const step = (now: number) => {
    if (!layer.el.isConnected) return;
    const dt = Math.min(3, (now - last) / 16.7);
    last = now;
    const more = fn(now - t0);
    layer.draw(dt);
    if (more || !layer.idle) requestAnimationFrame(step);
    else layer.el.remove();
  };
  requestAnimationFrame(step);
}

const loaded = new Map<string, HTMLVideoElement>();
/** Films hold here, a frame before their closing white burst (measured: summon and legend brighten from 2.62 s) */
const FILM_WHITE_AT_S = 2.55;
/** Films are fetched when a screen that uses them opens, so the first play does not stall. */
export function loadFilms(...names: string[]) {
  if (calm()) return;
  for (const name of names) {
    const src = film(name);
    if (loaded.has(src)) continue;
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.src = src;
    loaded.set(src, v);
  }
}

/**
 * Plays the cutscene over everything, then calls done once. A tap skips it.
 * Timers, not video events, drive the timeline: a film that fails to load only leaves the effects.
 */
export function playFilm(kind: 'summon' | 'craft' | 'craft5', tier: ShowTier, done: () => void) {
  if (calm()) {
    done();
    return;
  }
  const names = tier === 3 ? [kind, 'legend'] : [kind];
  loadFilms(...names);
  const box = document.createElement('div');
  box.className = `cine tier-${tier}`;
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', kind === 'summon' ? '소환하는 중' : '조합하는 중');
  box.innerHTML = '<i class="cine-dim"></i><i class="cine-tint"></i><i class="cine-flash"></i><span>누르면 건너뛰기</span>';
  // Where the star circle, or the cards above the altar, sit in the films
  const layer = new SparkLayer(kind === 'summon' ? (wide() ? 0.66 : 0.67) : 0.37);
  box.insertBefore(layer.el, box.firstChild);
  document.body.appendChild(box);

  const timers: number[] = [];
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    timers.forEach(t => window.clearTimeout(t));
    done();
    box.classList.add('is-over');
    window.setTimeout(() => box.remove(), 420);
  };
  const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => !over && fn(), ms));

  const show = (name: string, rate: number, from = 0) => {
    const v = loaded.get(film(name));
    if (!v) return;
    box.querySelector('video')?.remove();
    v.currentTime = from;
    v.playbackRate = rate;
    box.insertBefore(v, box.firstChild);
    v.play().catch(() => v.remove());
    // Every film ends in a full-screen white burst (measured from 2.62 s in summon and legend): hold the last frame before it
    const hold = () => {
      if (over || !v.isConnected) return;
      if (v.currentTime >= FILM_WHITE_AT_S) {
        v.pause();
        return;
      }
      const rvfc = (v as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }).requestVideoFrameCallback;
      if (rvfc) rvfc.call(v, hold);
      else requestAnimationFrame(hold);
    };
    hold();
  };
  const flash = (soft = false) => {
    const f = box.querySelector<HTMLElement>('.cine-flash')!;
    f.className = 'cine-flash';
    void f.offsetWidth;
    f.className = `cine-flash ${soft ? 'is-soft' : 'is-on'}`;
  };
  const shake = (hard = false) => {
    box.classList.remove('is-shaking', 'is-quaking');
    void box.offsetWidth;
    box.classList.add(hard ? 'is-quaking' : 'is-shaking');
    sfx.buzz(hard ? [60, 40, 120] : 40);
  };

  let shown: ShowTier = 0;
  const climb = (to: ShowTier) => {
    shown = to;
    box.style.setProperty('--glow', TIER_RGB[to].join(','));
    layer.ring(TIER_RGB[to], 3 + to);
    layer.burst(26 + to * 22, TIER_RGB[to], 0.8 + to * 0.2);
    flash(true);
    shake(to === 3);
    sfx.play(to === 0 ? 'cineStart' : 'cineClimb');
  };

  box.style.setProperty('--glow', TIER_RGB[0].join(','));
  show(kind, tier === 0 ? 1.4 : tier === 3 ? 1.3 : 1.15);
  sfx.play('cineCharge');
  at(120, () => climb(0));

  let end = 2100;
  if (tier >= 1) {
    at(900, () => climb(1));
    end = 2500;
  }
  if (tier >= 2) {
    at(1600, () => climb(2));
    end = 2900;
  }
  if (tier === 3) {
    // Everything goes dark for a beat, then the gold film breaks in
    at(2300, () => {
      box.classList.add('is-dark');
      sfx.play('cineHush');
    });
    at(2950, () => {
      box.classList.remove('is-dark');
      show('legend', 1);
      climb(3);
      sfx.play('summonUR');
    });
    at(3900, () => shake(true));
    end = 5900;
  }
  at(end, () => {
    flash();
    shake(tier >= 2);
    sfx.play('cineBoom');
  });
  at(end + 230, finish);

  let owed = 0;
  loop(layer, ms => {
    if (over) return false;
    owed += ms < end - 250 && !box.classList.contains('is-dark') ? 0.5 + shown * 0.45 : 0;
    const n = Math.floor(owed);
    owed -= n;
    if (n) layer.gather(n, TIER_RGB[shown]);
    if (shown === 3 && Math.random() < 0.5) layer.rain(1, TIER_RGB[3]);
    return true;
  });

  box.addEventListener('click', e => {
    e.stopPropagation();
    finish();
  });
}

/** The moment a card turns over: sparks from behind it, gold rain for the best. */
export function burstAt(card: Element | null, tier: ShowTier) {
  if (!card || calm() || tier === 0) return;
  const r = card.getBoundingClientRect();
  const layer = new SparkLayer((r.top + r.height / 2) / window.innerHeight, (r.left + r.width / 2) / window.innerWidth);
  layer.el.className = 'cine-burst';
  (card.closest('.modal-backdrop') ?? document.body).appendChild(layer.el);
  const rgb = TIER_RGB[tier];
  layer.ring(rgb, 3);
  layer.burst([0, 50, 130, 240][tier], rgb, 0.7 + tier * 0.35);
  if (tier >= 2) layer.ring([255, 255, 255], 5);
  sfx.buzz(tier === 3 ? [80, 40, 160] : 40);
  let second = false;
  loop(layer, ms => {
    if (tier === 3) {
      if (!second && ms > 260) {
        second = true;
        layer.ring(rgb, 6);
        layer.burst(120, rgb, 1.5);
      }
      if (ms < 4200 && Math.random() < 0.55) layer.rain(1, rgb);
      return ms < 4200;
    }
    return false;
  });
}

/** How long a card stays face down before it turns over, in ms */
export const TURN_DELAY: Record<ShowTier, number> = { 0: 60, 1: 260, 2: 800, 3: 1300 };
