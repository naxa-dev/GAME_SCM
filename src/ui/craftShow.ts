/**
 * Craft show, drawn in code (replaces the craft film, which showed three cards and ended in a white flash).
 * The five cards really put on the altar fly together to the result slot, then the outcome reads by feel:
 *  - up:   one grade higher, a ring in the new grade's colour
 *  - up2:  two or more grades higher, two rings, a short shake, a brighter glow
 *  - same: no higher (or lower), a soft muted ring
 *  - fail: the gathered cards crack apart and fall, grey, no ring
 * No full-screen white, about two seconds, a tap (or back) skips to the result. No new pictures.
 */
import { sfx } from '../audio/sfx';
import type { Grade } from '../data/grades';

export type CraftShowKind = 'up' | 'up2' | 'same' | 'fail';

const GRADE_GLOW: Record<Grade, string> = { 1: '#cfd5e6', 2: '#7fe08a', 3: '#6fb6ff', 4: '#c58cff', 5: '#ffd873' };

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * @param from  the altar's card elements (their faces are copied where they stand); may be empty
 * @param faces card face HTML to use when the altar shows no cards (a bulk craft from an empty altar)
 * @param to    where the cards meet (the result slot), or null for the middle of the screen
 */
export function playCraftShow(opts: { from: HTMLElement[]; faces: string[]; to: HTMLElement | null; kind: CraftShowKind; grade: Grade }, done: () => void) {
  const { kind, grade } = opts;
  const box = document.createElement('div');
  box.className = `cine cf-show is-${kind}`;
  box.style.setProperty('--cf-glow', kind === 'fail' ? '#8b8f9e' : kind === 'same' ? '#9fb0cf' : GRADE_GLOW[grade]);
  box.innerHTML = '<span>누르면 건너뛰기</span>';
  document.body.appendChild(box);

  const vw = innerWidth;
  const vh = innerHeight;
  const goal = opts.to?.getBoundingClientRect();
  const cx = goal ? goal.left + goal.width / 2 : vw / 2;
  const cy = goal ? goal.top + goal.height / 2 : vh * 0.42;
  const cardW = Math.min(96, Math.max(56, vw * 0.16));

  // The five flying cards: copies of the altar's cards where they stand, or fresh faces along the bottom
  const starts = opts.from.length
    ? opts.from.map(el => ({ html: el.querySelector('.tcg')?.outerHTML ?? el.innerHTML, r: el.getBoundingClientRect() }))
    : opts.faces.map((html, i, all) => ({ html, r: new DOMRect(vw / 2 + (i - (all.length - 1) / 2) * (cardW + 8) - cardW / 2, vh * 0.72, cardW, cardW * 1.43) }));
  const flyers = starts.map(({ html, r }) => {
    const el = document.createElement('div');
    el.className = 'cf-fly';
    el.innerHTML = html;
    el.style.left = `${r.left}px`;
    el.style.top = `${r.top}px`;
    el.style.width = `${r.width}px`;
    el.style.height = `${r.height}px`;
    box.appendChild(el);
    return { el, r };
  });

  let over = false;
  const timers: number[] = [];
  const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
  const finish = () => {
    if (over) return;
    over = true;
    timers.forEach(t => clearTimeout(t));
    box.classList.add('is-over');
    window.setTimeout(() => box.remove(), 260);
    done();
  };
  box.addEventListener('click', finish);

  if (reduced()) {
    later(350, finish);
    return;
  }

  sfx.play('sacrifice');
  // 1) gather: every card flies to the meeting point, turning a little and shrinking (0 → 700ms)
  flyers.forEach(({ el, r }, i) => {
    const dx = cx - (r.left + r.width / 2);
    const dy = cy - (r.top + r.height / 2);
    const turn = (i - (flyers.length - 1) / 2) * 14;
    el.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 24}px) rotate(${turn}deg) scale(.95)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${turn * 0.3}deg) scale(.7)`, opacity: 1 },
      ],
      { duration: 700, delay: i * 40, easing: 'cubic-bezier(.5, 0, .3, 1)', fill: 'forwards' }
    );
  });
  later(380, () => sfx.play('cineCharge'));

  // 2) the stack at the middle: a glow builds under it (700 → 1100ms)
  const core = document.createElement('i');
  core.className = 'cf-core';
  core.style.left = `${cx}px`;
  core.style.top = `${cy}px`;
  box.appendChild(core);
  core.animate([{ opacity: 0, transform: 'translate(-50%, -50%) scale(.3)' }, { opacity: kind === 'fail' ? 0.35 : 0.85, transform: 'translate(-50%, -50%) scale(1)' }], {
    duration: 420,
    delay: 700,
    easing: 'ease-out',
    fill: 'forwards',
  });

  // 3) the outcome (1100 → ~1900ms)
  later(1100, () => {
    if (kind === 'fail') {
      sfx.play('cineHush');
      flyers.forEach(({ el }, i) => {
        const side = i - (flyers.length - 1) / 2;
        // The stack greys, then breaks apart and falls (translate/rotate add to the gather's held transform)
        el.style.filter = 'grayscale(1) brightness(.7)';
        el.animate(
          [
            { translate: '0 0', rotate: '0deg', opacity: 1 },
            { translate: `${side * 42}px ${120 + Math.abs(side) * 30}px`, rotate: `${side * 28}deg`, opacity: 0 },
          ],
          { duration: 700, delay: 60 + i * 30, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' }
        );
      });
      core.animate([{ opacity: 0.35 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
      later(900, finish);
      return;
    }
    sfx.play(kind === 'up2' ? 'summonSR' : kind === 'up' ? 'summonRare' : 'cardFlip');
    flyers.forEach(({ el }) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }));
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
        { duration: kind === 'same' ? 520 : 700, delay: k * 160, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'forwards' }
      );
    }
    core.animate(
      [{ opacity: 0.85, transform: 'translate(-50%, -50%) scale(1)' }, { opacity: kind === 'same' ? 0.4 : 1, transform: `translate(-50%, -50%) scale(${kind === 'up2' ? 1.9 : 1.4})`, offset: 0.4 }, { opacity: 0, transform: 'translate(-50%, -50%) scale(2.2)' }],
      { duration: 760, easing: 'ease-out', fill: 'forwards' }
    );
    if (kind === 'up2') box.animate([{ transform: 'none' }, { transform: 'translate(-5px, 3px)' }, { transform: 'translate(4px, -3px)' }, { transform: 'none' }], { duration: 260, delay: 60 });
    later(kind === 'same' ? 700 : 850, finish);
  });
}
