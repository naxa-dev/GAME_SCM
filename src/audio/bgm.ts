/**
 * Background music made with ACE-Step in ComfyUI (public/assets/bgm). One track plays at a time
 * and loops; changing track fades the old one out. Browsers start sound only after the first tap.
 */
/** story: talks and the world map; hard: fights in the black-candle world; ending, true_ending: the two last scenes */
export type BgmTrack = 'home' | 'story' | 'battle' | 'hard' | 'boss' | 'stag' | 'ending' | 'true_ending';

const FULL = 0.38;
/** Music level 0..1, set from settings */
let level = 1;
const vol = () => FULL * level;

class Bgm {
  private audio: HTMLAudioElement | null = null;
  private track: BgmTrack | null = null;
  private wanted: BgmTrack | null = null;
  private unlocked = false;
  private on = true;

  constructor() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.unlocked = true;
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      if (this.wanted) this.play(this.wanted);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    // Quiet while the game is in the background
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.audio?.pause();
      else if (this.on) this.audio?.play().catch(() => {});
    });
  }

  public set enabled(v: boolean) {
    this.on = v;
    if (!v) this.stop();
    else if (this.wanted) this.play(this.wanted);
  }

  public set volume(v: number) {
    level = Math.max(0, Math.min(1, v));
    if (this.audio) this.audio.volume = vol();
  }

  public play(track: BgmTrack) {
    this.wanted = track;
    if (!this.on || !this.unlocked || (this.track === track && this.audio && !this.audio.paused)) return;
    this.stop();
    const a = new Audio(`./assets/bgm/${track}.mp3`);
    a.loop = true;
    a.volume = 0;
    a.play().catch(() => {});
    this.fade(a, vol());
    this.audio = a;
    this.track = track;
  }

  /** A little faster when the fight is on a knife's edge */
  public tense(on: boolean) {
    if (this.audio) this.audio.playbackRate = on ? 1.09 : 1;
  }

  /** Drops away for a moment, for a killing blow */
  public duck(ms: number) {
    const a = this.audio;
    if (!a) return;
    a.volume = vol() * 0.12;
    window.setTimeout(() => this.audio === a && this.fade(a, vol()), ms);
  }

  private stop() {
    const old = this.audio;
    this.audio = null;
    this.track = null;
    if (old) this.fade(old, 0, () => old.pause());
  }

  private fade(a: HTMLAudioElement, to: number, done?: () => void) {
    const from = a.volume;
    const start = performance.now();
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / 700);
      a.volume = from + (to - from) * t;
      if (t < 1) setTimeout(step, 40);
      else done?.();
    };
    step();
  }
}

export const bgm = new Bgm();
