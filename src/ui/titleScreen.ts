/**
 * The title seen once each time the app starts. It stands in for the empty black page while the hero art loads,
 * and its tap is also the first touch that phones need before music may play.
 */
import '../styles/title.css';
import { ASSET } from './assetUrl';

const CANDLES = 8;

/**
 * Shows the title and settles when the player has tapped and `load` is done.
 * `load` gets a callback that takes how much is ready, 0..1; the candles light by it.
 * A tap before everything is ready counts: the game opens as soon as it can.
 */
export async function runTitleScreen(load: (progress: (done: number) => void) => Promise<void>): Promise<{ close: () => void }> {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'title-screen';
  el.setAttribute('aria-label', '카드 로드: 촛불의 봉인. 눌러서 시작하기');
  el.style.setProperty('--tall', `url('${ASSET}scenes/title_tall.png')`);
  el.style.setProperty('--wide', `url('${ASSET}scenes/title_wide.png')`);
  el.innerHTML = `
    <span class="tt-name"><i lang="en">Card Road</i><b>카드 로드</b><small>촛불의 봉인</small></span>
    <span class="tt-foot">
      <span class="tt-candles" aria-hidden="true">${`<i style="background-image:url('${ASSET}ui/daily_candle.png')"></i>`.repeat(CANDLES)}</span>
      <span class="tt-start" role="status">촛불을 켜는 중</span>
    </span>`;
  document.body.appendChild(el);
  el.focus({ preventScroll: true });

  const candles = [...el.querySelectorAll('.tt-candles i')];
  const start = el.querySelector('.tt-start')!;
  // Art on the phone lands almost at once, so the candles follow it one by one and can still be seen to light
  let ready = 0;
  const allLit = new Promise<void>(done => {
    let lit = 0;
    const iv = window.setInterval(() => {
      if (lit < CANDLES && ready * CANDLES >= lit + 1) candles[lit++].classList.add('is-lit');
      if (lit === CANDLES) {
        window.clearInterval(iv);
        done();
      }
    }, 70);
  });

  const tapped = new Promise<void>(go => el.addEventListener('click', () => go(), { once: true }));
  void tapped.then(() => el.classList.add('is-tapped'));

  await load(done => (ready = done));
  ready = 1;
  // Someone who has tapped already goes straight in
  await Promise.race([allLit, tapped]);
  el.classList.add('is-ready');
  start.textContent = '눌러서 시작하기';
  await tapped;

  return {
    /** Call once the game is drawn underneath: the title fades off it */
    close: () => {
      el.disabled = true;
      el.classList.add('is-leaving');
      window.setTimeout(() => el.remove(), 520);
    },
  };
}
