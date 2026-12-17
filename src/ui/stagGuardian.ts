/**
 * Candle Stag King, the final boss. He is the rival master of the last stage and stands on that
 * master's own tile: he moves, strikes and is struck there like everyone else.
 * The element outlives re-renders; the battle screen puts it back into the master's cell each time.
 * His twelve antler candles show the rival's remaining HP. Every flame pixel carries a candle
 * number (1..12) in a companion "level" sheet; candles above the remaining count go out and smoke.
 */
const FRAME_W = 201;
const FRAME_H = 116;
const COLS = 8;
const CANDLES = 12;

interface Clip {
  frames: number;
  fps: number;
  art: HTMLImageElement;
  levels: HTMLImageElement;
}

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

/** Attack clip frame on which the soul fire leaves the antlers. */
const RELEASE_FRAME = 16;
/** Later frames carry a sideways breath painted in; the pose is held instead. */
const HOLD_FRAME = 17;
const ATTACK_FPS = 15;

export class StagGuardian {
  public readonly el: HTMLDivElement;
  private ctx: CanvasRenderingContext2D;
  private levelCtx: CanvasRenderingContext2D;
  private idle: Clip;
  private attackClip: Clip;
  private attackStart = -1;
  /** Frames of the attack clip to play: all of it, or only the rearing start for a call. */
  private clipEnd = 0;
  private lit = CANDLES;
  private rafId = 0;
  private lastKey = '';

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'field-unit stag-king';
    const canvas = document.createElement('canvas');
    canvas.width = FRAME_W;
    canvas.height = FRAME_H;
    this.el.appendChild(canvas);

    const scratch = document.createElement('canvas');
    scratch.width = FRAME_W;
    scratch.height = FRAME_H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const levelCtx = scratch.getContext('2d', { willReadFrequently: true });
    if (!ctx || !levelCtx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
    this.levelCtx = levelCtx;

    const clip = (name: string, frames: number, fps: number): Clip => ({
      frames,
      fps,
      art: loadImage(`./assets/battle/${name}.png`),
      levels: loadImage(`./assets/battle/${name}_lv.png`),
    });
    this.idle = clip('stag_idle', 25, 9);
    this.attackClip = clip('stag_atk', 33, ATTACK_FPS);
    this.rafId = requestAnimationFrame(this.loop);
  }

  public setHp(hp: number, maxHp: number) {
    this.lit = hp <= 0 ? 0 : Math.max(1, Math.ceil((hp / maxHp) * CANDLES));
  }

  /** Plays the antler slam and returns how long (ms) until the fire is released. */
  public attack(): number {
    this.attackStart = performance.now();
    this.clipEnd = this.attackClip.frames;
    return (RELEASE_FRAME / ATTACK_FPS) * 1000;
  }

  /** Rears up without striking: used when he begins his turn. */
  public call() {
    this.attackStart = performance.now();
    this.clipEnd = 12;
  }

  public destroy() {
    cancelAnimationFrame(this.rafId);
    this.el.remove();
  }

  private loop = (now: number) => {
    this.rafId = requestAnimationFrame(this.loop);
    let clip = this.idle;
    let frame: number;
    if (this.attackStart >= 0) {
      frame = Math.floor(((now - this.attackStart) / 1000) * ATTACK_FPS);
      if (frame >= this.clipEnd) this.attackStart = -1;
      else {
        clip = this.attackClip;
        frame = Math.min(frame, HOLD_FRAME);
      }
    }
    if (clip === this.idle) {
      const span = this.idle.frames * 2 - 2;
      const i = Math.floor((now / 1000) * this.idle.fps) % span;
      frame = i < this.idle.frames ? i : span - i;
    }
    this.draw(clip, frame!);
  };

  private draw(clip: Clip, frame: number) {
    if (!clip.art.complete || !clip.levels.complete || !clip.art.naturalWidth || !clip.levels.naturalWidth) return;
    const key = `${clip === this.idle ? 'i' : 'a'}${frame}:${this.lit}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const sx = (frame % COLS) * FRAME_W;
    const sy = Math.floor(frame / COLS) * FRAME_H;
    this.ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    this.ctx.drawImage(clip.art, sx, sy, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
    const out = CANDLES - this.lit;
    if (out <= 0) return;

    this.levelCtx.clearRect(0, 0, FRAME_W, FRAME_H);
    this.levelCtx.drawImage(clip.levels, sx, sy, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
    const lv = this.levelCtx.getImageData(0, 0, FRAME_W, FRAME_H).data;
    const img = this.ctx.getImageData(0, 0, FRAME_W, FRAME_H);
    const wicks: Record<number, { x: number; y: number }> = {};
    for (let p = 0; p < FRAME_W * FRAME_H; p++) {
      const level = Math.round(lv[p * 4] / 16);
      if (level < 1 || level > out) continue;
      img.data[p * 4 + 3] = 0;
      const x = p % FRAME_W;
      const y = (p - x) / FRAME_W;
      if (!wicks[level] || y > wicks[level].y) wicks[level] = { x, y };
    }
    for (const [level, w] of Object.entries(wicks)) {
      for (let i = 0; i < 8; i++) {
        if ((i + frame) % 4 === 0) continue;
        const x = Math.round(w.x + Math.sin(i * 0.8 + frame * 0.4 + Number(level)) * 1.5);
        const y = w.y - i;
        if (x < 0 || x >= FRAME_W || y < 0) continue;
        const q = (y * FRAME_W + x) * 4;
        const light = i < 4;
        img.data[q] = light ? 116 : 86;
        img.data[q + 1] = light ? 104 : 76;
        img.data[q + 2] = light ? 168 : 140;
        img.data[q + 3] = 255;
      }
    }
    this.ctx.putImageData(img, 0, 0);
  }
}
