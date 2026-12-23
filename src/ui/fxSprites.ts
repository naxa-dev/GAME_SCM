/**
 * Drawn effects (fire, soul fire, waves, roots): real sprites at the same pixel size as the figures,
 * moved in a layer above the board. Positions are percent of the screen, offsets in art pixels (--u).
 */
export interface At {
  x: number;
  y: number;
}

const SIZE = {
  puff: [26, 28], blast: [37, 64], soul_puff: [26, 28], soul_blast: [37, 64],
  wave: [91, 62], splash: [48, 60], roots: [68, 74], root: [35, 42],
  ice_crystal_burst: [44, 48], root_snare_burst: [48, 44],
  eclipse_slash: [64, 68], star_pillar: [44, 76], eclipse_seal: [52, 52],
} as const;
export type FxName = keyof typeof SIZE;

export interface FxKey {
  /** Offset in art pixels from the anchor. */
  x?: number;
  y?: number;
  /** 0 = at `from`, 1 = at `to`. */
  go?: number;
  sx?: number;
  sy?: number;
  /** How much of the sprite has risen out of the ground, 0..1. */
  up?: number;
  alpha?: number;
  at?: number;
}

interface FxOptions {
  from: At;
  to?: At;
  keys: FxKey[];
  dur: number;
  delay?: number;
  flip?: boolean;
  turn?: number;
  /** Anchor the middle of the sprite instead of its foot. */
  centred?: boolean;
  steps?: number;
}

export function playFx(host: HTMLElement, name: FxName, o: FxOptions) {
  const [w, h] = SIZE[name];
  const el = document.createElement('i');
  el.className = 'fx-sprite';
  el.style.cssText = `width:calc(${w} * var(--u));height:calc(${h} * var(--u));background-image:url('./assets/fx/${name}.png');margin:calc(${o.centred ? -h / 2 : -h} * var(--u)) 0 0 calc(${-w / 2} * var(--u));transform-origin:50% ${o.centred ? 50 : 100}%;opacity:0`;
  host.appendChild(el);
  const to = o.to ?? o.from;
  const frames = o.keys.map(k => {
    const go = k.go ?? 0;
    return {
      offset: k.at,
      left: `calc(${o.from.x + (to.x - o.from.x) * go}% + ${k.x ?? 0} * var(--u))`,
      top: `calc(${o.from.y + (to.y - o.from.y) * go}% + ${k.y ?? 0} * var(--u))`,
      transform: `rotate(${o.turn ?? 0}deg) scale(${(k.sx ?? 1) * (o.flip ? -1 : 1)}, ${k.sy ?? 1})`,
      clipPath: `inset(${(1 - (k.up ?? 1)) * 100}% -20% 0 -20%)`,
      opacity: k.alpha ?? 1,
      easing: `steps(${o.steps ?? 5})`,
    };
  });
  const delay = o.delay ?? 0;
  el.animate(frames, { duration: o.dur, delay, fill: 'forwards' });
  setTimeout(() => el.remove(), o.dur + delay);
}

export function preloadFx() {
  for (const name of Object.keys(SIZE)) new Image().src = `./assets/fx/${name}.png`;
}
