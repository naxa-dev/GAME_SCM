import { renderCardArtSvg } from '../art/svgArt';
import { ELEMENTS, getCard, SKILLS } from '../data/cards';
import type { CardDef, Rarity } from '../types';

export function rarityClass(r: Rarity): string {
  return `rar-${r.toLowerCase()}`;
}

export function cardTypeLabel(c: CardDef): string {
  if (c.type === 'creature') {
    if (c.tier === 3) return 'Lv.3 제물2';
    if (c.tier === 2) return 'Lv.2 제물1';
    return 'Lv.1 생물';
  }
  if (c.type === 'spell') return '마법';
  if (c.type === 'trap') return '함정';
  return '랜드';
}

export function renderCardMiniHtml(cardId: string, opts?: { playable?: boolean; selected?: boolean; badge?: string; extraClass?: string }): string {
  const c = getCard(cardId);
  const el = ELEMENTS[c.el];
  const playableCls = opts?.playable ? 'playable' : '';
  const selCls = opts?.selected ? 'selected' : '';
  const tierTag = c.type === 'creature' ? `Lv.${c.tier ?? 1}` : c.type === 'trap' ? '함정' : c.type === 'land' ? '랜드' : '마법';

  return `
    <div class="hand-card el-${c.el} type-${c.type} ${rarityClass(c.rarity)} ${playableCls} ${selCls} ${opts?.extraClass ?? ''}">
      <div class="hc-top">
        <span class="hc-cost">${c.cost}</span>
        <span class="hc-tag">${tierTag}</span>
      </div>
      <div class="hc-art">${renderCardArtSvg(c.motif, c.el)}</div>
      <div class="hc-name">${c.name}</div>
      ${
        c.type === 'creature'
          ? `<div class="hc-stats"><span class="st-atk">${c.atk}</span><span class="st-el">${el.icon}</span><span class="st-hp">${c.hp}</span></div>`
          : `<div class="hc-stats"><span class="st-el">${el.icon} ${cardTypeLabel(c)}</span></div>`
      }
      ${opts?.badge ? `<div class="hc-badge">${opts.badge}</div>` : ''}
    </div>
  `;
}

export function renderCardDetailModalHtml(cardId: string, ownedCount?: number): string {
  const c = getCard(cardId);
  const el = ELEMENTS[c.el];
  const skillsHtml = (c.skills ?? [])
    .map(sk => `<div class="detail-skill"><strong>[${SKILLS[sk].name}]</strong> ${SKILLS[sk].desc}</div>`)
    .join('');

  return `
    <div class="modal-backdrop" data-close-modal="1">
      <div class="detail-card el-${c.el} ${rarityClass(c.rarity)}" onclick="event.stopPropagation()">
        <div class="dc-header">
          <span class="dc-cost">${c.cost}</span>
          <div class="dc-title">
            <div class="dc-name">${c.name}</div>
            <div class="dc-sub">${el.icon} ${el.name} · ${cardTypeLabel(c)} · <span class="rar-tag ${rarityClass(c.rarity)}">${c.rarity}</span></div>
          </div>
          <button class="btn-icon" data-close-modal="1">✕</button>
        </div>
        <div class="dc-art-wrap">
          <div class="dc-art">${renderCardArtSvg(c.motif, c.el)}</div>
          ${
            c.type === 'creature'
              ? `<div class="dc-stat-bar"><span class="pill-atk">⚔️ 공격력 ${c.atk}</span><span class="pill-hp">❤️ 체력 ${c.hp}</span></div>`
              : ''
          }
        </div>
        <div class="dc-body">
          <div class="dc-desc">${c.desc}</div>
          ${skillsHtml}
          <div class="dc-flavor">"${c.flavor}"</div>
          ${ownedCount !== undefined ? `<div class="dc-owned">보유 수량: <strong>${ownedCount} / 3</strong></div>` : ''}
        </div>
      </div>
    </div>
  `;
}
