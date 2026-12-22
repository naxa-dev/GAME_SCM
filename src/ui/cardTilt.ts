const INSTALLED_ROOTS = new WeakSet<HTMLElement>();
const BATTLE_MAX_TILT_DEG = 7;
const SHOWCASE_MAX_TILT_DEG = 11;
const RESET_DURATION_MS = 220;

const SHOWCASE_TILT_SELECTOR =
  '.card-room, .sum-grid, .pack-reveal-grid, .shop-room, .sm-screen, .st-screen, .bk-slots, .dk-grid, .dg-cards';
const TOUCH_SCRUB_SHOWCASE_SELECTOR =
  '.card-room, .sum-grid, .pack-reveal-grid, .shop-room, .sm-fan, .spotlight-card-wrap';

function prefersReducedMotion(): boolean {
  return Boolean(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function maxTiltDegFor(card: HTMLElement): number {
  if (card.closest('.peek-card, .scm-hand')) return BATTLE_MAX_TILT_DEG;
  if (card.closest(SHOWCASE_TILT_SELECTOR)) return SHOWCASE_MAX_TILT_DEG;
  return BATTLE_MAX_TILT_DEG;
}

function resolveHoveredCard(target: EventTarget | null, clientX: number, clientY: number): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  if (target.closest('.ritual-card-flight, .trap-flip-reveal, .hand-drag-ghost')) return null;

  const direct = target.closest<HTMLElement>('.tcg');
  if (direct) return direct;

  // Many card grids (.dk-cell, .bk-slot, .sum-grid button, .bt-loot button, etc.) set pointer-events:none on .tcg
  const wrapper = target.closest<HTMLElement>(
    '.dk-cell, .bk-slot, .ap-card, .peek-card, .is-front, .op-flip, .spotlight-card-wrap, .dg-card-cell, button'
  );
  if (!wrapper) return null;
  const child = wrapper.querySelector<HTMLElement>('.tcg');
  if (!child) return null;

  const r = child.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  const pad = 4;
  if (clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad) {
    return child;
  }
  return null;
}

/**
 * Delegated 3D perspective card tilt & dynamic foil/glare controller.
 * Works uniformly across Deck, Codex, Shop, Summon, Card Detail Modal, Loot Picker, and Battle Hand.
 */
export function installCardTilt(root: HTMLElement): () => void {
  if (INSTALLED_ROOTS.has(root)) return () => {};
  INSTALLED_ROOTS.add(root);

  let activeCard: HTMLElement | null = null;
  let rafId = 0;
  let lastX = 0;
  let lastY = 0;
  const resetTimers = new WeakMap<HTMLElement, number>();

  const clearResetTimer = (card: HTMLElement) => {
    const prev = resetTimers.get(card);
    if (prev !== undefined) {
      window.clearTimeout(prev);
      resetTimers.delete(card);
    }
  };

  const resetCard = (card: HTMLElement | null) => {
    if (!card) return;
    clearResetTimer(card);
    card.classList.remove('is-tilting');
    if (!card.isConnected) return;

    card.classList.add('is-tilt-reset');
    card.style.setProperty('--tilt-rx', '0deg');
    card.style.setProperty('--tilt-ry', '0deg');
    card.style.setProperty('--glare-x', '50%');
    card.style.setProperty('--glare-y', '35%');

    const tid = window.setTimeout(() => {
      resetTimers.delete(card);
      card.classList.remove('is-tilt-reset');
      card.style.removeProperty('--tilt-rx');
      card.style.removeProperty('--tilt-ry');
      card.style.removeProperty('--glare-x');
      card.style.removeProperty('--glare-y');
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    }, RESET_DURATION_MS);
    resetTimers.set(card, tid);
  };

  const flushTilt = () => {
    rafId = 0;
    if (!activeCard) return;
    if (!activeCard.isConnected || prefersReducedMotion() || root.querySelector('.hand-drag-ghost')) {
      const stale = activeCard;
      activeCard = null;
      resetCard(stale);
      return;
    }

    const r = activeCard.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;

    const mx = Math.max(0, Math.min(1, (lastX - r.left) / r.width));
    const my = Math.max(0, Math.min(1, (lastY - r.top) / r.height));
    const nx = mx * 2 - 1; // [-1, 1]
    const ny = my * 2 - 1; // [-1, 1]
    const maxDeg = maxTiltDegFor(activeCard);

    const tiltRx = (-ny * maxDeg).toFixed(2);
    const tiltRy = (nx * maxDeg).toFixed(2);
    const glareX = (mx * 100).toFixed(1);
    const glareY = (my * 100).toFixed(1);

    clearResetTimer(activeCard);
    activeCard.classList.remove('is-tilt-reset');
    activeCard.classList.add('is-tilting');
    activeCard.style.setProperty('--tilt-rx', `${tiltRx}deg`);
    activeCard.style.setProperty('--tilt-ry', `${tiltRy}deg`);
    activeCard.style.setProperty('--glare-x', `${glareX}%`);
    activeCard.style.setProperty('--glare-y', `${glareY}%`);
    activeCard.style.setProperty('--mx', mx.toFixed(3));
    activeCard.style.setProperty('--my', my.toFixed(3));
  };

  const scheduleUpdate = () => {
    if (rafId === 0) rafId = window.requestAnimationFrame(flushTilt);
  };

  const onPointerMoveOrOver = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (prefersReducedMotion() || root.querySelector('.hand-drag-ghost')) {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
      }
      return;
    }

    const nextCard = resolveHoveredCard(e.target, e.clientX, e.clientY);
    if (nextCard !== activeCard) {
      resetCard(activeCard);
      activeCard = nextCard;
    }
    if (!activeCard) return;

    lastX = e.clientX;
    lastY = e.clientY;
    scheduleUpdate();
  };

  const onPointerOut = (e: PointerEvent) => {
    if (!activeCard) return;
    const nextCard = resolveHoveredCard(e.relatedTarget, e.clientX, e.clientY);
    if (nextCard !== activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  };

  const onPointerLeave = () => {
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  };

  // Passive touch-move tilt scrubbing on showcase/pack cards (never blocks native scroll)
  const onTouchScrub = (e: TouchEvent) => {
    if (e.touches.length !== 1 || prefersReducedMotion() || root.querySelector('.hand-drag-ghost')) {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
      }
      return;
    }
    const t = e.touches[0];
    const hitEl = (typeof document !== 'undefined' ? document.elementFromPoint(t.clientX, t.clientY) : null) ?? e.target;
    const candidate = resolveHoveredCard(hitEl, t.clientX, t.clientY);
    const nextCard = candidate && candidate.closest(TOUCH_SCRUB_SHOWCASE_SELECTOR) ? candidate : null;
    if (nextCard !== activeCard) {
      resetCard(activeCard);
      activeCard = nextCard;
    }
    if (!activeCard) return;

    lastX = t.clientX;
    lastY = t.clientY;
    scheduleUpdate();
  };

  const onTouchEnd = () => {
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  };

  root.addEventListener('pointerover', onPointerMoveOrOver, { passive: true });
  root.addEventListener('pointermove', onPointerMoveOrOver, { passive: true });
  root.addEventListener('pointerout', onPointerOut, { passive: true });
  root.addEventListener('pointerleave', onPointerLeave, { passive: true });
  root.addEventListener('touchstart', onTouchScrub, { passive: true });
  root.addEventListener('touchmove', onTouchScrub, { passive: true });
  root.addEventListener('touchend', onTouchEnd, { passive: true });
  root.addEventListener('touchcancel', onTouchEnd, { passive: true });

  return () => {
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    resetCard(activeCard);
    activeCard = null;
    root.removeEventListener('pointerover', onPointerMoveOrOver);
    root.removeEventListener('pointermove', onPointerMoveOrOver);
    root.removeEventListener('pointerout', onPointerOut);
    root.removeEventListener('pointerleave', onPointerLeave);
    root.removeEventListener('touchstart', onTouchScrub);
    root.removeEventListener('touchmove', onTouchScrub);
    root.removeEventListener('touchend', onTouchEnd);
    root.removeEventListener('touchcancel', onTouchEnd);
    INSTALLED_ROOTS.delete(root);
  };
}
