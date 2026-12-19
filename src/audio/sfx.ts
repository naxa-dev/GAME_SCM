type SfxKind =
  | 'click'
  | 'summon'
  | 'summonRare'
  | 'summonSR'
  | 'summonUR'
  | 'cineStart'
  | 'cineCharge'
  | 'cineClimb'
  | 'cineHush'
  | 'cineBoom'
  | 'versus'
  | 'turnMe'
  | 'turnFoe'
  | 'thump'
  | 'chain'
  | 'kill'
  | 'heart'
  | 'sacrifice'
  | 'hit'
  | 'superHit'
  | 'shield'
  | 'heal'
  | 'trap'
  | 'land'
  | 'move'
  | 'revive'
  | 'spell'
  | 'pack'
  | 'packShake'
  | 'packSlash'
  | 'cardFlip'
  | 'revealMythic'
  | 'victory'
  | 'defeat'
  | 'cardPlay'
  | 'hitFire'
  | 'hitWater'
  | 'hitForest'
  | 'hitLight'
  | 'hitDark';

class RetroSound {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  public enabled = true;
  private level = 1;

  /** 0 to 1; every sound goes through one gain so this sets them all */
  public set volume(v: number) {
    this.level = Math.max(0, Math.min(1, v));
    if (this.bus) this.bus.gain.value = this.level;
  }

  public get volume() {
    return this.level;
  }

  private out(ctx: AudioContext): AudioNode {
    if (!this.bus) {
      this.bus = ctx.createGain();
      this.bus.gain.value = this.level;
      this.bus.connect(ctx.destination);
    }
    return this.bus;
  }

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    vol = 0.14,
    delay = 0,
    endFreq?: number
  ) {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.out(ctx));
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  /** Filtered noise: wind, rumble and blasts */
  private noise(ctx: AudioContext, duration: number, vol: number, from: number, to: number, delay = 0, swell = false) {
    const t0 = ctx.currentTime + delay;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.setValueAtTime(from, t0);
    low.frequency.exponentialRampToValueAtTime(to, t0 + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(swell ? 0.0001 : vol, t0);
    if (swell) gain.gain.exponentialRampToValueAtTime(vol, t0 + duration * 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(low);
    low.connect(gain);
    gain.connect(this.out(ctx));
    src.start(t0);
  }

  public buzzOn = true;

  buzz(pattern: number | number[]) {
    if (!this.buzzOn || document.hidden) return;
    try {
      // Browsers refuse a buzz before the first tap; skip it rather than log a warning
      if ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive !== false) navigator.vibrate?.(pattern);
    } catch {
      /* not supported */
    }
  }

  play(kind: SfxKind) {
    if (document.hidden) return;
    const ctx = this.ensure();
    if (!ctx) return;

    switch (kind) {
      case 'click':
        this.tone(ctx, 560, 0.055, 'square', 0.055, 0, 740);
        break;
      case 'move':
        this.tone(ctx, 320, 0.11, 'triangle', 0.12, 0, 580);
        break;
      case 'summon':
        this.tone(ctx, 262, 0.12, 'triangle', 0.14, 0);
        this.tone(ctx, 392, 0.15, 'triangle', 0.14, 0.06);
        break;
      case 'summonRare':
        this.tone(ctx, 294, 0.13, 'triangle', 0.14, 0);
        this.tone(ctx, 440, 0.15, 'triangle', 0.14, 0.06);
        this.tone(ctx, 587, 0.2, 'sine', 0.14, 0.12);
        break;
      case 'summonSR':
        this.tone(ctx, 196, 0.18, 'sawtooth', 0.13, 0);
        this.tone(ctx, 330, 0.18, 'square', 0.11, 0.07);
        this.tone(ctx, 494, 0.22, 'triangle', 0.15, 0.14);
        this.tone(ctx, 659, 0.32, 'sine', 0.15, 0.22);
        break;
      case 'summonUR':
        // Epic heavy boss descent chord + sub drop!
        this.tone(ctx, 110, 0.45, 'sawtooth', 0.18, 0, 55);
        this.tone(ctx, 220, 0.24, 'square', 0.12, 0.06);
        this.tone(ctx, 330, 0.26, 'sawtooth', 0.12, 0.14);
        this.tone(ctx, 440, 0.32, 'square', 0.13, 0.22);
        this.tone(ctx, 659, 0.42, 'triangle', 0.16, 0.30);
        this.tone(ctx, 880, 0.48, 'sine', 0.14, 0.38);
        break;
      case 'cineStart':
        this.tone(ctx, 220, 0.5, 'sine', 0.14, 0, 440);
        this.tone(ctx, 660, 0.4, 'triangle', 0.07, 0.1, 990);
        break;
      case 'cineCharge':
        this.noise(ctx, 1.2, 0.1, 200, 2600, 0, true);
        this.tone(ctx, 90, 1.2, 'sawtooth', 0.06, 0, 360);
        break;
      case 'cineClimb':
        [392, 523, 659, 1046].forEach((f, i) => this.tone(ctx, f, 0.3, 'triangle', 0.14, i * 0.04));
        this.noise(ctx, 0.35, 0.14, 1800, 200);
        break;
      case 'cineHush':
        this.tone(ctx, 60, 0.7, 'sine', 0.2, 0, 42);
        break;
      case 'cineBoom':
        this.noise(ctx, 0.9, 0.3, 2400, 60);
        this.tone(ctx, 120, 0.7, 'sine', 0.26, 0, 40);
        break;
      case 'versus':
        this.noise(ctx, 0.34, 0.12, 400, 5000, 0, true);
        this.noise(ctx, 0.8, 0.32, 2600, 60, 0.32);
        this.tone(ctx, 110, 0.7, 'sawtooth', 0.16, 0.32, 45);
        [220, 262, 330].forEach(f => this.tone(ctx, f, 0.8, 'square', 0.05, 0.36));
        break;
      case 'turnMe':
        this.noise(ctx, 0.22, 0.16, 900, 120);
        [392, 587, 784].forEach((f, i) => this.tone(ctx, f, 0.26, 'triangle', 0.12, 0.04 + i * 0.05));
        break;
      case 'turnFoe':
        this.noise(ctx, 0.3, 0.2, 500, 60);
        this.tone(ctx, 147, 0.5, 'sawtooth', 0.1, 0, 98);
        this.tone(ctx, 156, 0.5, 'sawtooth', 0.07, 0.04, 104);
        break;
      case 'thump':
        this.noise(ctx, 0.28, 0.26, 1800, 70);
        this.tone(ctx, 150, 0.26, 'sine', 0.26, 0, 44);
        break;
      case 'chain':
        this.tone(ctx, 660, 0.12, 'square', 0.08, 0, 990);
        this.tone(ctx, 990, 0.2, 'triangle', 0.12, 0.07, 1320);
        break;
      case 'kill':
        this.noise(ctx, 0.5, 0.18, 3200, 90);
        this.tone(ctx, 330, 0.34, 'sawtooth', 0.09, 0, 60);
        break;
      case 'heart':
        this.tone(ctx, 62, 0.16, 'sine', 0.34, 0, 42);
        this.tone(ctx, 54, 0.2, 'sine', 0.26, 0.22, 38);
        break;
      case 'sacrifice':
        this.tone(ctx, 196, 0.16, 'sawtooth', 0.12, 0);
        this.tone(ctx, 294, 0.18, 'sawtooth', 0.12, 0.08);
        this.tone(ctx, 440, 0.22, 'square', 0.12, 0.16);
        this.tone(ctx, 587, 0.34, 'triangle', 0.16, 0.24);
        break;
      case 'hit':
        this.tone(ctx, 180, 0.12, 'sawtooth', 0.16, 0, 65);
        this.tone(ctx, 110, 0.1, 'square', 0.1, 0.02, 50);
        break;
      // Each element strikes with its own voice
      case 'hitFire':
        this.noise(ctx, 0.22, 0.2, 3200, 300);
        this.tone(ctx, 150, 0.14, 'sawtooth', 0.14, 0, 60);
        break;
      case 'hitWater':
        this.tone(ctx, 900, 0.16, 'sine', 0.12, 0, 220);
        this.noise(ctx, 0.18, 0.12, 1800, 500, 0.03);
        break;
      case 'hitForest':
        this.tone(ctx, 120, 0.12, 'triangle', 0.2, 0, 70);
        this.tone(ctx, 420, 0.04, 'square', 0.08, 0.01);
        break;
      case 'hitLight':
        this.tone(ctx, 1320, 0.18, 'sine', 0.1, 0, 1760);
        this.tone(ctx, 200, 0.1, 'sawtooth', 0.12, 0, 80);
        break;
      case 'hitDark':
        this.tone(ctx, 130, 0.2, 'sawtooth', 0.14, 0, 55);
        this.tone(ctx, 137, 0.2, 'sawtooth', 0.1, 0.01, 52);
        break;
      case 'cardPlay':
        this.noise(ctx, 0.09, 0.08, 5200, 1400);
        this.tone(ctx, 520, 0.05, 'triangle', 0.05, 0.02, 700);
        break;
      case 'superHit':
        this.tone(ctx, 240, 0.16, 'sawtooth', 0.18, 0, 70);
        this.tone(ctx, 640, 0.14, 'square', 0.12, 0.03, 280);
        break;
      case 'shield':
        this.tone(ctx, 660, 0.12, 'sine', 0.14, 0, 990);
        this.tone(ctx, 880, 0.16, 'triangle', 0.1, 0.05, 1120);
        break;
      case 'heal':
        this.tone(ctx, 440, 0.12, 'sine', 0.12, 0);
        this.tone(ctx, 554, 0.14, 'sine', 0.12, 0.07);
        this.tone(ctx, 659, 0.2, 'sine', 0.12, 0.14);
        break;
      case 'spell':
        this.tone(ctx, 420, 0.18, 'sine', 0.13, 0, 880);
        this.tone(ctx, 310, 0.2, 'triangle', 0.1, 0.06, 620);
        break;
      case 'trap':
        this.tone(ctx, 523, 0.09, 'square', 0.14, 0);
        this.tone(ctx, 392, 0.09, 'square', 0.14, 0.08);
        this.tone(ctx, 784, 0.26, 'sawtooth', 0.14, 0.16);
        break;
      case 'land':
        this.tone(ctx, 146, 0.3, 'triangle', 0.16, 0);
        this.tone(ctx, 220, 0.32, 'triangle', 0.14, 0.08);
        this.tone(ctx, 293, 0.36, 'sine', 0.14, 0.16);
        break;
      case 'revive':
        this.tone(ctx, 330, 0.14, 'triangle', 0.14, 0);
        this.tone(ctx, 440, 0.14, 'triangle', 0.14, 0.08);
        this.tone(ctx, 659, 0.26, 'sine', 0.16, 0.16);
        break;
      case 'pack':
        [392, 494, 587, 784, 988].forEach((f, i) => this.tone(ctx, f, 0.22, 'triangle', 0.14, i * 0.07));
        break;
      case 'packShake':
        this.tone(ctx, 150, 0.09, 'triangle', 0.09, 0, 210);
        this.tone(ctx, 920, 0.045, 'sawtooth', 0.04, 0.03, 1340);
        break;
      case 'packSlash':
        // Sharp blade slash + foil rip + radiant burst chord!
        this.tone(ctx, 1320, 0.11, 'sawtooth', 0.15, 0, 260);
        this.tone(ctx, 880, 0.14, 'square', 0.10, 0.03, 1760);
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(ctx, f, 0.28, 'triangle', 0.13, 0.08 + i * 0.045));
        break;
      case 'cardFlip':
        this.tone(ctx, 420, 0.07, 'triangle', 0.10, 0, 820);
        this.tone(ctx, 740, 0.08, 'sine', 0.08, 0.03, 980);
        break;
      case 'revealMythic':
        // Deep mythic sub impact + celestial rainbow shimmer arpeggio
        this.tone(ctx, 98, 0.42, 'sawtooth', 0.19, 0, 52);
        [523, 659, 784, 988, 1175, 1568].forEach((f, i) =>
          this.tone(ctx, f, i === 5 ? 0.55 : 0.22, i % 2 === 0 ? 'triangle' : 'sine', 0.15, 0.08 + i * 0.065)
        );
        break;
      case 'victory':
        // A short fanfare: rising call, answer, and a held chord over a bass step
        [392, 523, 659, 784, 659, 1046].forEach((f, i) =>
          this.tone(ctx, f, i === 5 ? 0.45 : 0.14, 'square', 0.11, i * 0.11)
        );
        [131, 196, 262].forEach((f, i) => this.tone(ctx, f, 0.3, 'triangle', 0.12, i * 0.22));
        [784, 988, 1175].forEach(f => this.tone(ctx, f, 0.9, 'triangle', 0.06, 0.78));
        break;
      case 'defeat':
        [349, 311, 277, 233].forEach((f, i) =>
          this.tone(ctx, f, 0.26, 'sawtooth', 0.1, i * 0.16)
        );
        [117, 110].forEach((f, i) => this.tone(ctx, f, 0.6, 'triangle', 0.12, 0.5 + i * 0.4));
        break;
    }
  }
}

export const sfx = new RetroSound();

/** The hit sound for an attacker's element; neutral keeps the plain thud */
export function hitSoundFor(el: string | undefined): SfxKind {
  return el === 'fire' ? 'hitFire' : el === 'water' ? 'hitWater' : el === 'forest' ? 'hitForest' : el === 'light' ? 'hitLight' : el === 'dark' ? 'hitDark' : 'hit';
}
