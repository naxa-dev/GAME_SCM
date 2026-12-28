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
  // Unpack the sheet ahead of time, so the first frame of a move never waits for it
  img.decode?.().catch(() => {});
  return img;
}

/** Attack clip frame on which the soul fire leaves the antlers. */
const RELEASE_FRAME = 16;
/** Later frames carry a sideways breath painted in; the pose is held instead. */
const HOLD_FRAME = 17;
const ATTACK_FPS = 15;

/**
 * His true form, taken when he rages: an 8 x 4 sheet of 276 x 192 cells, feet at (138, 188).
 * 0-7 stand, 8-12 wind up, 13-15 settle back, 16-19 strike, 20-23 recoil, 24-28 fall.
 */
const TRUE_W = 276;
const TRUE_H = 192;
const TRUE_CANDLES = 10;
const TRUE_GROW_MS = 520;
const T_STAND = 0;
const T_WIND = 8;
const T_BACK = 13;
const T_STRIKE = 16;
const T_HURT = 20;
const T_FALL = 24;
const T_STAND_FPS = 7;
const T_STRIKE_S = 0.32;
const T_BACK_S = 0.3;
const T_HURT_S = 0.3;
const T_FALL_FPS = 7;

export class StagGuardian {
  public readonly el: HTMLDivElement;
  private ctx: CanvasRenderingContext2D;
  private levelCtx: CanvasRenderingContext2D;
  private idle: Clip;
  private attackClip: Clip;
  private attackStart = -1;
  /** Frames of the attack clip to play: all of it, or only the rearing start for a call. */
  private clipEnd = 0;
  /** Being struck, raging or falling: plays over the stance, and the fall never ends */
  private scene: { clip: Clip; start: number; last: boolean } | null = null;
  private moves: Record<'hurt' | 'rage' | 'fall', Clip>;
  private lit = CANDLES;
  private ratio = 1;
  private big: HTMLCanvasElement;
  private bigCtx: CanvasRenderingContext2D;
  private trueArt = loadImage('./assets/battle/stag_true_moves.png');
  private trueLevels = loadImage('./assets/battle/stag_true_moves_lv.png');
  private trueScratch: CanvasRenderingContext2D;
  /** Time the true form appeared; -1 while he is still a stag */
  private trueSince = -1;
  /** Time the true form began to fall; -1 while he stands */
  private trueFallAt = -1;
  private hurtAt = -1e9;
  private rafId = 0;
  private lastKey = '';
  /** Painted frames (candle state included), reused instead of repainting pixel by pixel */
  private frameCache = new Map<string, ImageData>();

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'field-unit stag-king';
    const canvas = document.createElement('canvas');
    canvas.width = FRAME_W;
    canvas.height = FRAME_H;
    this.el.appendChild(canvas);

    this.big = document.createElement('canvas');
    this.big.className = 'stag-true';
    this.big.width = TRUE_W;
    this.big.height = TRUE_H;
    this.el.appendChild(this.big);

    const scratch = document.createElement('canvas');
    scratch.width = FRAME_W;
    scratch.height = FRAME_H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const levelCtx = scratch.getContext('2d', { willReadFrequently: true });
    const bigCtx = this.big.getContext('2d', { willReadFrequently: true });
    const trueScratch = document.createElement('canvas');
    trueScratch.width = TRUE_W;
    trueScratch.height = TRUE_H;
    const trueCtx = trueScratch.getContext('2d', { willReadFrequently: true });
    if (!ctx || !levelCtx || !bigCtx || !trueCtx) throw new Error('2D canvas unavailable');
    this.trueScratch = trueCtx;
    this.ctx = ctx;
    this.bigCtx = bigCtx;
    this.levelCtx = levelCtx;

    const clip = (name: string, frames: number, fps: number): Clip => ({
      frames,
      fps,
      art: loadImage(`./assets/battle/${name}.png`),
      levels: loadImage(`./assets/battle/${name}_lv.png`),
    });
    this.idle = clip('stag_idle', 25, 9);
    this.attackClip = clip('stag_atk', 33, ATTACK_FPS);
    this.moves = { hurt: clip('stag_hurt', 8, 16), rage: clip('stag_rage', 14, 9), fall: clip('stag_fall', 16, 11) };
    this.warm();
    this.rafId = requestAnimationFrame(this.loop);
  }

  /** Draws each new sheet once off screen as soon as it has loaded */
  private warm() {
    const tiny = document.createElement('canvas');
    tiny.width = tiny.height = 1;
    const ctx = tiny.getContext('2d');
    for (const { art, levels } of Object.values(this.moves))
      for (const img of [art, levels]) img.addEventListener('load', () => ctx?.drawImage(img, 0, 0));
  }

  public setHp(hp: number, maxHp: number) {
    this.ratio = Math.max(0, hp / maxHp);
    this.lit = hp <= 0 ? 0 : Math.max(1, Math.ceil((hp / maxHp) * CANDLES));
  }

  /**
   * Plays the strike and returns how long (ms) until the blow is released. `leadMs` skips that much of the slow
   * wind-up (a plain attack starts nearly at the swing; a big move keeps more of the gathering).
   */
  public attack(leadMs = 0): number {
    const release = (RELEASE_FRAME / ATTACK_FPS) * 1000;
    const lead = Math.max(0, Math.min(release - 120, leadMs));
    this.attackStart = performance.now() - lead;
    this.clipEnd = this.attackClip.frames;
    return release - lead;
  }

  /** Rears up without striking: used when he begins his turn. */
  public call() {
    this.attackStart = performance.now();
    this.clipEnd = 12;
  }

  /** Put back into a fresh cell: paint at once, so he never skips a frame. */
  public settle() {
    this.lastKey = '';
    cancelAnimationFrame(this.rafId);
    this.loop(performance.now());
  }

  /** Recoils from a blow, unless he is busy striking, raging or falling. */
  public hurt() {
    if (this.trueSince >= 0) this.hurtAt = performance.now();
    else if (this.attackStart < 0 && !this.scene) this.scene = { clip: this.moves.hurt, start: performance.now(), last: false };
  }

  /** Rears and roars, then takes his true form. Returns how long it lasts (ms). */
  public rage(): number {
    this.attackStart = -1;
    this.scene = { clip: this.moves.rage, start: performance.now(), last: false };
    return (this.moves.rage.frames / this.moves.rage.fps) * 1000 + TRUE_GROW_MS;
  }

  /** The giant falls back into the stag, his legs give way and the candles go out one after another. Returns how long it lasts (ms). */
  public fall(): number {
    this.attackStart = -1;
    if (this.trueSince >= 0) {
      // The giant goes down in his own body; the candles go out as he falls
      this.trueFallAt = performance.now();
      this.el.classList.add('is-dawning');
      // Only a short hold after the fifth frame: the dust and the shake take over as he lands, not a still second
      return (5 / T_FALL_FPS) * 1000 + 250;
    }
    this.trueSince = -1;
    this.el.classList.remove('is-true');
    this.el.classList.add('is-dawning');
    this.scene = { clip: this.moves.fall, start: performance.now(), last: true };
    return (this.moves.fall.frames / this.moves.fall.fps) * 1000;
  }

  public destroy() {
    cancelAnimationFrame(this.rafId);
    this.el.remove();
  }

  private loop = (now: number) => {
    this.rafId = requestAnimationFrame(this.loop);
    if (this.trueSince >= 0) {
      this.drawTrue(now);
      return;
    }
    let clip = this.idle;
    let frame: number;
    if (this.scene) {
      const { clip: move, start, last } = this.scene;
      const at = Math.floor(((now - start) / 1000) * move.fps);
      if (at < move.frames || last) {
        const n = Math.min(at, move.frames - 1);
        this.draw(move, n, last ? Math.max(0, CANDLES - Math.floor((at / move.frames) * (CANDLES + 2))) : this.lit);
        return;
      }
      this.scene = null;
      if (move === this.moves.rage && this.trueArt.naturalWidth && this.trueLevels.naturalWidth) {
        this.trueSince = now;
        this.el.classList.add('is-true');
        this.drawTrue(now);
        return;
      }
    }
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

  /** Which cell of the true-form sheet to show now, and how many candles burn. */
  private trueFrame(now: number): { cell: number; lit: number } {
    let lit = this.ratio <= 0 ? 0 : Math.max(1, Math.ceil(this.ratio * TRUE_CANDLES));
    if (this.trueFallAt >= 0) {
      const at = ((now - this.trueFallAt) / 1000) * T_FALL_FPS;
      lit = Math.max(0, Math.min(lit, TRUE_CANDLES - Math.floor((at / 5) * (TRUE_CANDLES + 2))));
      // He bows and dissolves into light on his feet; the frames of him lying on his side are not used
      return { cell: T_FALL + Math.min(1, Math.floor(at / 2)), lit };
    }
    if (this.attackStart >= 0) {
      const at = (now - this.attackStart) / 1000;
      const release = RELEASE_FRAME / ATTACK_FPS;
      const striking = this.clipEnd > RELEASE_FRAME;
      const end = striking ? release + T_STRIKE_S + T_BACK_S : release + T_BACK_S;
      if (at >= end) this.attackStart = -1;
      // Gathers himself, throws the blow (only when he strikes), then settles back
      else if (at < release) return { cell: T_WIND + Math.min(4, Math.floor((at / release) * 5)), lit };
      else if (striking && at < release + T_STRIKE_S) return { cell: T_STRIKE + Math.min(3, Math.floor(((at - release) / T_STRIKE_S) * 4)), lit };
      else return { cell: T_BACK + Math.min(2, Math.floor(((at - release - (striking ? T_STRIKE_S : 0)) / T_BACK_S) * 3)), lit };
    }
    const sinceHurt = (now - this.hurtAt) / 1000;
    if (sinceHurt < T_HURT_S) return { cell: T_HURT + Math.min(3, Math.floor((sinceHurt / T_HURT_S) * 4)), lit };
    const i = Math.floor((now / 1000) * T_STAND_FPS) % 14;
    return { cell: T_STAND + (i < 8 ? i : 14 - i), lit };
  }

  private drawTrue(now: number) {
    if (!this.trueArt.naturalWidth || !this.trueLevels.naturalWidth) return;
    const age = now - this.trueSince;
    const { cell, lit } = this.trueFrame(now);
    const flicker = Math.floor(now / 170) % 4;
    const grow = Math.min(1, age / TRUE_GROW_MS);
    const key = `true${cell},${flicker},${lit},${Math.round(grow * 12)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    // A frame already painted (once fully grown) is put back as it was, instead of repainting every pixel again
    const cached = grow >= 1 ? this.frameCache.get(key) : undefined;
    if (cached) {
      this.bigCtx.putImageData(cached, 0, 0);
      this.big.style.transform = '';
      return;
    }

    const sx = (cell % 8) * TRUE_W;
    const sy = Math.floor(cell / 8) * TRUE_H;
    const t = this.trueScratch;
    t.clearRect(0, 0, TRUE_W, TRUE_H);
    t.drawImage(this.trueLevels, sx, sy, TRUE_W, TRUE_H, 0, 0, TRUE_W, TRUE_H);
    const lv = t.getImageData(0, 0, TRUE_W, TRUE_H).data;
    const c = this.bigCtx;
    c.imageSmoothingEnabled = false;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, TRUE_W, TRUE_H);
    c.drawImage(this.trueArt, sx, sy, TRUE_W, TRUE_H, 0, 0, TRUE_W, TRUE_H);
    const img = c.getImageData(0, 0, TRUE_W, TRUE_H);
    const out = TRUE_CANDLES - lit;
    for (let p = 0; p < TRUE_W * TRUE_H; p++) {
      if (!lv[p * 4 + 3]) continue;
      const level = Math.round(lv[p * 4] / 16);
      if (!level) continue;
      if (level <= out) img.data[p * 4 + 3] = 0;
      else if ((level + flicker) % 4 === 0) for (let k = 0; k < 3; k++) img.data[p * 4 + k] = Math.min(255, img.data[p * 4 + k] + 45);
    }
    c.putImageData(img, 0, 0);
    if (grow >= 1) this.remember(key, img);
    if (grow < 1) {
      // Rises out of white light
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = `rgba(214, 255, 246, ${1 - Math.max(0, grow - 0.4) / 0.6})`;
      c.fillRect(0, 0, TRUE_W, TRUE_H);
      c.globalCompositeOperation = 'source-over';
    }
    this.big.style.transform = grow < 1 ? `scale(${0.68 + 0.32 * (1 - (1 - grow) ** 3)})` : '';
  }

  private draw(clip: Clip, frame: number, lit = this.lit) {
    if (!clip.art.complete || !clip.levels.complete || !clip.art.naturalWidth || !clip.levels.naturalWidth) return;
    const key = `${clip.art.src}${frame}:${lit}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const cached = this.frameCache.get(key);
    if (cached) {
      this.ctx.putImageData(cached, 0, 0);
      return;
    }

    const sx = (frame % COLS) * FRAME_W;
    const sy = Math.floor(frame / COLS) * FRAME_H;
    this.ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    this.ctx.drawImage(clip.art, sx, sy, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
    const out = CANDLES - lit;
    if (out <= 0) {
      // Kept too: drawing from the big sheet every frame made phones unpack it again and again
      this.remember(key, this.ctx.getImageData(0, 0, FRAME_W, FRAME_H));
      return;
    }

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
    this.remember(key, img);
  }

  /** Keeps a painted frame for reuse; the oldest go first so the cache stays a few megabytes */
  private remember(key: string, img: ImageData) {
    this.frameCache.delete(key);
    this.frameCache.set(key, img);
    if (this.frameCache.size > 48) this.frameCache.delete(this.frameCache.keys().next().value as string);
  }
}
