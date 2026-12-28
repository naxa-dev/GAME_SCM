import { pxIcon } from '../art/pixelIcons';

/** Gems or gold just received: the number swells in the middle and coins fly to the purse. Never blocks a tap. */
export function showRewardPop(got: { gems?: number; gold?: number; label?: string }): void {
  const parts = ([['gem', got.gems ?? 0], ['gold', got.gold ?? 0]] as const).filter(([, n]) => n > 0);
  if (!parts.length) return;
  document.querySelector('.rw-pop')?.remove();
  const box = document.createElement('div');
  const total = parts.reduce((n, [, v]) => n + v, 0);
  box.className = `rw-pop ${total >= 500 ? 'is-big' : ''}`;
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<div class="rw-card">${got.label ? `<small>${got.label}</small>` : ''}${parts.map(([k, n]) => `<b>${pxIcon(k, 34)}<span data-n="${n}">+${n.toLocaleString()}</span></b>`).join('')}</div>`;
  document.body.append(box);
  window.setTimeout(() => box.remove(), 1700);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now();
  const nums = [...box.querySelectorAll<HTMLElement>('[data-n]')];
  const tick = (t: number) => {
    const q = Math.min(1, (t - t0) / 520);
    for (const el of nums) el.textContent = `+${Math.round(Number(el.dataset.n) * (1 - (1 - q) ** 3)).toLocaleString()}`;
    if (q < 1 && box.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // The purse is found after the screen has redrawn
  requestAnimationFrame(() => {
    const purse = [...document.querySelectorAll<HTMLElement>('.sm-purse .gr-gold, .ab-coin, .hm-coin, .gr-top-meta .gr-gold')].filter(e => e.getClientRects().length);
    for (const [k] of parts) {
      const to = (purse[k === 'gem' ? 0 : purse.length - 1] ?? document.body).getBoundingClientRect();
      const dx = to.left + 14 - innerWidth / 2;
      const dy = to.top + to.height / 2 - innerHeight * 0.42;
      for (let i = 0; i < (total >= 500 ? 14 : 8); i++) {
        const c = document.createElement('i');
        c.innerHTML = pxIcon(k, 20);
        box.append(c);
        const a = Math.random() * Math.PI * 2;
        const r = 50 + Math.random() * 70;
        const mid = `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px)`;
        c.animate(
          [{ transform: 'translate(0, 0) scale(.4)', opacity: 0 }, { transform: `${mid} scale(1.15)`, opacity: 1, offset: 0.35 }, { transform: `${mid} scale(1)`, opacity: 1, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(.6)`, opacity: 0.2 }],
          { duration: 1050 + i * 35, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }
        );
      }
    }
  });
}

/** A star chest shakes and bursts open, then the result shows. The gifts are already saved; a tap skips it. */
export function showChestOpen(then: () => void): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return then();
  const box = document.createElement('div');
  box.className = 'rw-chest';
  box.innerHTML = '<i></i><img src="./assets/ui/chest_star.png" alt="" draggable="false" />';
  document.body.append(box);
  let done = false;
  const end = () => {
    if (done) return;
    done = true;
    then();
    box.classList.add('is-out');
    window.setTimeout(() => box.remove(), 220);
  };
  box.addEventListener('pointerdown', end);
  window.setTimeout(end, 900);
}
