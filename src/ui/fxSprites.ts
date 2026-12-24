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
  astral_chain: [16, 96], flame_slash: [64, 64], ward_dome: [48, 48],
  eclipse_sun: [64, 64], eclipse_sweep: [64, 32], poison_bubble: [16, 24],
  nova_ring: [96, 48], mirror_plate: [40, 48], ice_meteor: [32, 48], shell: [16, 16],
  seal_candle: [32, 48], giant_fall_dust: [64, 32], kain_issen: [48, 160],
  great_wave: [192, 96], poison_arrow: [16, 6],
  hero_ko_burst: [64, 64], mine_burst: [48, 64], poison_spore: [16, 16],
  shadow_bolt: [24, 16], roan_banner: [40, 72], eclipse_greatsword: [192, 64],
  muzzle_blast: [32, 32],
} as const;
export type FxName = keyof typeof SIZE;

const SHEET_FRAMES: Partial<Record<FxName, number>> = {
  astral_chain: 6,
  flame_slash: 6,
  ward_dome: 4,
  eclipse_sun: 6,
  eclipse_sweep: 6,
  poison_bubble: 3,
  nova_ring: 4,
  mirror_plate: 5,
  ice_meteor: 6,
  shell: 4,
  seal_candle: 6,
  giant_fall_dust: 4,
  kain_issen: 6,
  great_wave: 8,
  poison_arrow: 3,
  hero_ko_burst: 6,
  mine_burst: 6,
  poison_spore: 4,
  shadow_bolt: 4,
  roan_banner: 6,
  eclipse_greatsword: 6,
  muzzle_blast: 4,
};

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
  /** Horizontal anchor: 'left' anchors the left-center edge (e.g., eclipse_sweep). */
  anchorLeft?: boolean;
  steps?: number;
}

export function playFx(host: HTMLElement, name: FxName, o: FxOptions) {
  const [w, h] = SIZE[name];
  const sheet = SHEET_FRAMES[name] ?? 1;
  const sheetCss = sheet > 1 ? `;background-size:${sheet * 100}% 100%;background-position:0% 0%` : '';
  const ml = o.anchorLeft ? 0 : -w / 2;
  const ox = o.anchorLeft ? 0 : 50;
  const el = document.createElement('i');
  el.className = 'fx-sprite';
  el.style.cssText = `width:calc(${w} * var(--u));height:calc(${h} * var(--u));background-image:url('./assets/fx/${name}.png')${sheetCss};margin:calc(${o.centred ? -h / 2 : -h} * var(--u)) 0 0 calc(${ml} * var(--u));transform-origin:${ox}% ${o.centred ? 50 : 100}%;opacity:0`;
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
  if (typeof el.animate === 'function') {
    el.animate(frames, { duration: o.dur, delay, fill: 'forwards' });
    if (sheet > 1) {
      const sheetKeys: Keyframe[] = Array.from({ length: sheet }, (_, idx) => ({
        offset: idx / sheet,
        backgroundPosition: `${(idx / (sheet - 1)) * 100}% 0%`,
        easing: 'steps(1, end)',
      }));
      sheetKeys.push({ offset: 1, backgroundPosition: '100% 0%' });
      el.animate(sheetKeys, { duration: o.dur, delay, fill: 'forwards' });
    }
  }
  setTimeout(() => el.remove(), o.dur + delay);
}

export function preloadFx() {
  for (const name of Object.keys(SIZE)) new Image().src = `./assets/fx/${name}.png`;
}

/**
 * Normal (1x) battle pace: every staged wait and effect at 1x runs this many times as long as it used to
 * (user decision 15: 1x a little slower, 2x unchanged, so double speed is worth buying). Player input stays instant.
 */
export const NORMAL_PACE = 1.25;
