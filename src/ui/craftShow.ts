/**
 * Craft show: the craft5 film (five card backs gather into a light orb, 480×832 / 832×480, 3 s at 24 fps),
 * stopped on the orb before the film's own white burst, then the outcome is told at the orb by feel:
 *  - up:   one grade higher, a ring in the new grade's colour
 *  - up2:  two or more grades higher, two rings, a short shake, a brighter glow
 *  - same: no higher (or lower), a soft muted ring
 *  - fail: the orb's light goes grey and out
 * The film itself is the same for every outcome, so nothing is told before it stops. Played at 1.3×, the whole show
 * stays under three seconds; a tap (or back) skips to the result. Reduced motion, a film that will not load or play:
 * straight to the result. No full-screen white at any point.
 */
import { sfx } from '../audio/sfx';
import type { Grade } from '../data/grades';

export type CraftShowKind = 'up' | 'up2' | 'same' | 'fail';

const GRADE_GLOW: Record<Grade, string> = { 1: '#cfd5e6', 2: '#7fe08a', 3: '#6fb6ff', 4: '#c58cff', 5: '#ffd873' };
/** The same colours as r,g,b for the film's tint layer */
const GRADE_TINT: Record<Grade, string> = { 1: '207,213,230', 2: '127,224,138', 3: '111,182,255', 4: '197,140,255', 5: '255,216,115' };
/** Warm candle gold, the tint every craft film plays in */
const FILM_GOLD = '255,190,105';
const SAME_TINT = '150,175,215';
const FAIL_TINT = '140,143,158';

/** Measured on the frames: the orb is whole from 2.13 s; the white burst starts at 2.62 s. The film stops at 2.4 s. */
const FILM_STOP_S = 2.4;
const FILM_RATE = 1.3;
/** Where the orb sits in the frame (fractions of width and height), per film */
const ORB_AT = { tall: [0.5, 0.37], wide: [0.5, 0.4] } as const;

const wide = () => innerWidth > innerHeight;
const filmUrl = (w: boolean) => `./assets/cine/craft5_${w ? 'wide' : 'tall'}.mp4`;
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Films fetched ahead (on entering the craft screen), one per orientation */
const filmCache = new Map<string, HTMLVideoElement>();
function film(w: boolean): HTMLVideoElement {
  const url = filmUrl(w);
  let v = filmCache.get(url);
  if (!v) {
    v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.preload = 'auto';
    v.src = url;
    v.load();
    filmCache.set(url, v);
  }
  return v;
}

/** Fetches the craft film for the current orientation (called when the craft screen opens) */
export function preloadCraftFilm(): void {
  if (reduced()) return;
  film(wide());
}

export function playCraftShow(opts: { kind: CraftShowKind; grade: Grade }, done: () => void) {
  const { kind, grade } = opts;
  if (reduced()) {
    done();
    return;
  }
  const w = wide();
  const box = document.createElement('div');
  box.className = `cine cf-show is-${kind}`;
  box.style.setProperty('--cf-glow', kind === 'fail' ? '#8b8f9e' : kind === 'same' ? '#9fb0cf' : GRADE_GLOW[grade]);
  // The films are greyscale and take their colour from the tint layer (as the summon film does): warm candle gold for
  // every craft while it plays, so nothing is told before the orb; the outcome's colour only once it stops
  box.style.setProperty('--glow', FILM_GOLD);
  box.innerHTML = '<i class="cine-tint"></i><span>누르면 건너뛰기</span>';
  const v = film(w);
  v.className = 'cf-film';
  box.insertBefore(v, box.firstChild);
  document.body.appendChild(box);

  let over = false;
  const timers: number[] = [];
  const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => !over && fn(), ms));
  const finish = () => {
    if (over) return;
    over = true;
    timers.forEach(t => clearTimeout(t));
    v.pause();
    box.classList.add('is-over');
    window.setTimeout(() => box.remove(), 260);
    done();
  };
  box.addEventListener('click', finish);
  v.onerror = finish;

  // Where the orb lands on screen: the film covers the box (object-fit: cover), so map the frame point through that
  const orbPoint = () => {
    const r = v.getBoundingClientRect();
    const vw = v.videoWidth || (w ? 832 : 480);
    const vh = v.videoHeight || (w ? 480 : 832);
    const s = Math.max(r.width / vw, r.height / vh);
    const [fx, fy] = ORB_AT[w ? 'wide' : 'tall'];
    return [r.left + (r.width - vw * s) / 2 + fx * vw * s, r.top + (r.height - vh * s) / 2 + fy * vh * s];
  };

  const outcome = () => {
    if (over) return;
    v.pause();
    // The orb takes the outcome's colour (the tint layer eases over)
    box.style.setProperty('--glow', kind === 'fail' ? FAIL_TINT : kind === 'same' ? SAME_TINT : GRADE_TINT[grade]);
    const [cx, cy] = orbPoint();
    const core = document.createElement('i');
    core.className = 'cf-core';
    core.style.left = `${cx}px`;
    core.style.top = `${cy}px`;
    box.appendChild(core);
    if (kind === 'fail') {
      sfx.play('cineHush');
      // The orb's light drains to grey and goes out; the film frame dims with it
      v.animate([{ filter: 'none' }, { filter: 'grayscale(1) brightness(.45)' }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
      core.animate([{ opacity: 0.7, transform: 'translate(-50%, -50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%, -50%) scale(.3)' }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
      later(680, finish);
      return;
    }
    sfx.play(kind === 'up2' ? 'summonSR' : kind === 'up' ? 'summonRare' : 'cardFlip');
    const rings = kind === 'up2' ? 2 : 1;
    for (let k = 0; k < rings; k++) {
      const ring = document.createElement('i');
      ring.className = 'cf-ring';
      ring.style.left = `${cx}px`;
      ring.style.top = `${cy}px`;
      box.appendChild(ring);
      ring.animate(
        [
          { opacity: 0.95, transform: 'translate(-50%, -50%) scale(.2)' },
          { opacity: 0, transform: `translate(-50%, -50%) scale(${kind === 'same' ? 1.6 : 2.6 + k * 0.8})` },
        ],
        { duration: kind === 'same' ? 640 : 700, delay: k * 160, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'forwards' }
      );
    }
    core.animate(
      [
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.6)' },
        { opacity: kind === 'same' ? 0.6 : 0.9, transform: `translate(-50%, -50%) scale(${kind === 'up2' ? 1.7 : 1.3})`, offset: 0.4 },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(2)' },
      ],
      { duration: 760, easing: 'ease-out', fill: 'forwards' }
    );
    if (kind === 'up2') box.animate([{ transform: 'none' }, { transform: 'translate(-5px, 3px)' }, { transform: 'translate(4px, -3px)' }, { transform: 'none' }], { duration: 260, delay: 60 });
    // The result follows soon after the rings spread (about 0.3 s less than before)
    later(kind === 'same' ? 380 : 520, finish);
  };

  // Stop on the orb: watch every frame, pause before the white burst (a frame-callback where the browser has one)
  let stopped = false;
  const stopAtOrb = () => {
    if (stopped || over) return;
    if (v.currentTime >= FILM_STOP_S || v.ended) {
      stopped = true;
      outcome();
      return;
    }
    const rvfc = (v as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }).requestVideoFrameCallback;
    if (rvfc) rvfc.call(v, stopAtOrb);
    else requestAnimationFrame(stopAtOrb);
  };

  sfx.play('sacrifice');
  v.currentTime = 0;
  v.playbackRate = FILM_RATE;
  const started = v.play();
  stopAtOrb();
  // A film that does not start soon is skipped: the result is never held up
  later(1200, () => {
    if (v.currentTime < 0.05) finish();
  });
  later(500, () => sfx.play('cineCharge'));
  // Hard stop in case frames stall: the whole show stays under three seconds
  later(2600, () => {
    if (!stopped) {
      stopped = true;
      outcome();
    }
  });
  if (started && typeof started.catch === 'function') started.catch(finish);
}
