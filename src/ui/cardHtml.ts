import { pxElementIcon, pxIcon, pxSkillIcon } from '../art/pixelIcons';
import { renderCardArtSvg } from '../art/svgArt';
import { ELEMENTS, getCard, SKILLS, TRIBES } from '../data/cards';
import type { CardDef, Rarity } from '../types';

export function rarityClass(r: Rarity): string {
  return `rar-${r.toLowerCase()}`;
}

export function rarityLabel(r: Rarity): string {
  if (r === 'UR') return '전설 UR';
  if (r === 'SR') return '영웅 SR';
  if (r === 'R') return '희귀 R';
  return '일반 N';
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

export function renderCardMiniHtml(
  cardId: string,
  opts?: { playable?: boolean; selected?: boolean; badge?: string; extraClass?: string }
): string {
  const c = getCard(cardId);
  const playableCls = opts?.playable ? 'playable' : '';
  const selCls = opts?.selected ? 'selected' : '';
  const tierTag =
    c.type === 'creature' ? `Lv.${c.tier ?? 1}` : c.type === 'trap' ? '함정' : c.type === 'land' ? '랜드' : '마법';
  const rarCrest =
    c.rarity === 'UR'
      ? `<span class="rar-art-badge ur-badge">${pxIcon('crown', 9)}UR</span>`
      : c.rarity === 'SR'
        ? `<span class="rar-art-badge sr-badge">${pxIcon('star', 8)}SR</span>`
        : c.rarity === 'R'
          ? `<span class="rar-art-badge r-badge">R</span>`
          : '';
  const holoSheen = c.rarity === 'SR' || c.rarity === 'UR' ? `<div class="card-holo-sheen"></div>` : '';

  return `
    <div class="hand-card el-${c.el} type-${c.type} ${rarityClass(c.rarity)} ${playableCls} ${selCls} ${opts?.extraClass ?? ''}">
      ${holoSheen}
      <div class="hc-top">
        <span class="hc-cost">${pxIcon('mana', 10)}${c.cost}</span>
        <span class="hc-tag">${tierTag}</span>
      </div>
      <div class="hc-art">${renderCardArtSvg(c.motif, c.el)}${rarCrest}</div>
      <div class="hc-name">${c.name}</div>
      ${
        c.type === 'creature'
          ? `<div class="hc-stats"><span class="st-atk">${pxIcon('sword', 10)}${c.atk}</span><span class="st-el">${pxElementIcon(c.el, 11)}</span><span class="st-hp">${pxIcon('heart', 10)}${c.hp}</span></div>`
          : `<div class="hc-stats"><span class="st-el">${pxElementIcon(c.el, 11)} ${cardTypeLabel(c)}</span></div>`
      }
      ${opts?.badge ? `<div class="hc-badge">${opts.badge}</div>` : ''}
      <div class="rar-gem-dot ${rarityClass(c.rarity)}"></div>
    </div>
  `;
}

export function renderCardDetailModalHtml(cardId: string, ownedCount?: number): string {
  const c = getCard(cardId);
  const el = ELEMENTS[c.el];
  const skillsHtml = (c.skills ?? [])
    .map(
      sk =>
        `<div class="detail-skill">${pxSkillIcon(sk, 13)} <strong>[${SKILLS[sk].name}]</strong> ${SKILLS[sk].desc}</div>`
    )
    .join('');

  const tribeHtml = c.tribe
    ? `<div class="detail-tribe" style="--tr-color:${TRIBES[c.tribe].color};"><strong>[${TRIBES[c.tribe].name}]</strong> ${TRIBES[c.tribe].synergyDesc}</div>`
    : '';

  return `
    <div class="modal-backdrop" data-close-modal="1">
      <div class="detail-card el-${c.el} ${rarityClass(c.rarity)}" onclick="event.stopPropagation()">
        <div class="dc-header">
          <span class="dc-cost">${pxIcon('mana', 13)}<span>${c.cost}</span></span>
          <div class="dc-title">
            <div class="dc-name">${c.name}</div>
            <div class="dc-sub">${pxElementIcon(c.el, 12)} ${el.name} · ${c.tribe ? `${TRIBES[c.tribe].name} · ` : ''}${cardTypeLabel(c)} · <span class="rar-tag ${rarityClass(c.rarity)}">${rarityLabel(c.rarity)}</span></div>
          </div>
          <button class="btn-icon" data-close-modal="1">✕</button>
        </div>
        <div class="dc-art-wrap">
          <div class="dc-art">${renderCardArtSvg(c.motif, c.el)}</div>
          ${c.rarity === 'SR' || c.rarity === 'UR' ? `<div class="card-holo-sheen"></div>` : ''}
        </div>
        ${
          c.type === 'creature'
            ? `<div class="dc-stat-bar-below"><span class="pill-atk">${pxIcon('sword', 13)} 공격력 ${c.atk}</span><span class="pill-hp">${pxIcon('heart', 13)} 체력 ${c.hp}</span></div>`
            : ''
        }
        <div class="dc-body">
          <div class="dc-desc">${c.desc}</div>
          ${skillsHtml}
          ${tribeHtml}
          <div class="dc-flavor">"${c.flavor}"</div>
          ${ownedCount !== undefined ? `<div class="dc-owned">보유 수량: <strong>${ownedCount} / 3</strong></div>` : ''}
        </div>
      </div>
    </div>
  `;
}
