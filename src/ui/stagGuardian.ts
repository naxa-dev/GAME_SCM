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

/** His true form, taken when he rages: a single picture moved about in whole art pixels. */
const TRUE_W = 230;
const TRUE_H = 180;
const TRUE_CANDLES = 10;
/** Rows above this line breathe; the legs below stay planted. */
const TRUE_WAIST = 122;
const TRUE_GROW_MS = 520;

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
  private trueArt = loadImage('./assets/battle/stag_true.png');
  private trueLevels = loadImage('./assets/battle/stag_true_lv.png');
  /** Time the true form appeared; -1 while he is still a stag */
  private trueSince = -1;
  private hurtAt = -1e9;
  private rafId = 0;
  private lastKey = '';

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
    if (!ctx || !levelCtx || !bigCtx) throw new Error('2D canvas unavailable');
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
    this.trueSince = -1;
    this.el.classList.remove('is-true');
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

  private drawTrue(now: number) {
    const age = now - this.trueSince;
    let dx = 0;
    let dy = 0;
    if (this.attackStart >= 0) {
      const at = (now - this.attackStart) / 1000;
      const release = RELEASE_FRAME / ATTACK_FPS;
      const end = this.clipEnd / ATTACK_FPS;
      // Leans back while the flames gather, then throws his weight forward
      if (at >= end) this.attackStart = -1;
      else if (at < release) [dx, dy] = [Math.round((at / release) * 6), -Math.round((at / release) * 3)];
      else if (at < release + 0.35) [dx, dy] = [-9, 4];
    }
    const sinceHurt = now - this.hurtAt;
    if (sinceHurt < 260) dx += sinceHurt < 130 ? 5 : 2;
    const breath = dx || dy ? 0 : Math.floor(now / 620) % 2;
    const flicker = Math.floor(now / 170) % 4;
    const lit = this.ratio <= 0 ? 0 : Math.max(1, Math.ceil(this.ratio * TRUE_CANDLES));
    const grow = Math.min(1, age / TRUE_GROW_MS);
    const key = `true${dx},${dy},${breath},${flicker},${lit},${Math.round(grow * 12)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const c = this.bigCtx;
    c.imageSmoothingEnabled = false;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, TRUE_W, TRUE_H);
    c.drawImage(this.trueLevels, 0, 0);
    const lv = c.getImageData(0, 0, TRUE_W, TRUE_H).data;
    c.clearRect(0, 0, TRUE_W, TRUE_H);
    c.drawImage(this.trueArt, 0, 0);
    const img = c.getImageData(0, 0, TRUE_W, TRUE_H);
    const out = TRUE_CANDLES - lit;
    for (let p = 0; p < TRUE_W * TRUE_H; p++) {
      const level = Math.round(lv[p * 4] / 16);
      if (!level) continue;
      if (level <= out) img.data[p * 4 + 3] = 0;
      else if ((level + flicker) % 4 === 0) for (let k = 0; k < 3; k++) img.data[p * 4 + k] = Math.min(255, img.data[p * 4 + k] + 45);
    }
    c.clearRect(0, 0, TRUE_W, TRUE_H);
    c.putImageData(img, 0, 0);
    if (dx || dy || breath) {
      // Legs stay where they are; each row above them moves a little more than the last
      const flat = document.createElement('canvas');
      flat.width = TRUE_W;
      flat.height = TRUE_H;
      flat.getContext('2d')!.drawImage(this.big, 0, 0);
      c.clearRect(0, 0, TRUE_W, TRUE_H);
      c.drawImage(flat, 0, TRUE_WAIST, TRUE_W, TRUE_H - TRUE_WAIST, 0, TRUE_WAIST, TRUE_W, TRUE_H - TRUE_WAIST);
      const up = dy + breath;
      for (let y = 0; y < TRUE_WAIST; y++) {
        const k = Math.min(1, (TRUE_WAIST - y) / 60);
        c.drawImage(flat, 0, y, TRUE_W, 1, Math.round(dx * k), y + Math.round(up * k), TRUE_W, up < 0 ? 2 : 1);
      }
    }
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

    const sx = (frame % COLS) * FRAME_W;
    const sy = Math.floor(frame / COLS) * FRAME_H;
    this.ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    this.ctx.drawImage(clip.art, sx, sy, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
    const out = CANDLES - lit;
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
