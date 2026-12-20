import type { ElementType, SkillId } from '../types';

export type PxIconName =
  | 'sword'
  | 'heart'
  | 'mana'
  | 'manaEmpty'
  | 'card'
  | 'gold'
  | 'gem'
  | 'helm'
  | 'armor'
  | 'crown'
  | 'skull'
  | 'shield'
  | 'lock'
  | 'scroll'
  | 'move'
  | 'redraw'
  | 'turnEnd'
  | 'star'
  | 'fire'
  | 'water'
  | 'forest'
  | 'light'
  | 'dark'
  | 'neutral'
  | 'taunt'
  | 'thorns'
  | 'chivalry'
  | 'revive'
  | 'ranged'
  | 'flying'
  | 'swift'
  | 'double'
  | 'pierce'
  | 'poison'
  | 'regen'
  | 'lifesteal'
  | 'rally'
  | 'burn'
  | 'frostbite'
  | 'growth'
  | 'freeze'
  | 'sleep';

/**
 * Shaded 20px icons drawn with the same pipeline as the figures (public/assets/icons).
 * Shown a little larger than the old 12px grids; at 20px they keep their exact pixels.
 */
export function pxIcon(name: PxIconName, size = 14, extraCls = ''): string {
  // A moon reads as the dark element; sleep is spelled out
  if (name === 'sleep') return `<span class="px-zz ${extraCls}">Zz</span>`;
  const px = size >= 16 ? Math.round(size * 1.25) : Math.min(20, size + 5);
  const crisp = px === 20 || px === 40 ? 'pixelated' : 'auto';
  return `<img class="px-icon ${extraCls}" src="./assets/icons/${name}.png" width="${px}" height="${px}" alt="" draggable="false" style="image-rendering:${crisp};vertical-align:middle" />`;
}

export function pxElementIcon(el: ElementType, size = 14): string {
  return pxIcon(el, size);
}

export function pxSkillIcon(sk: SkillId, size = 12): string {
  return pxIcon(sk, size);
}
