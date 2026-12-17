import { pxElementIcon, pxIcon, pxSkillIcon } from '../art/pixelIcons';
import { FACTIONS, factionOf } from '../art/factions';
import { cardImage } from '../art/svgArt';
import { ELEMENTS, getCard, SKILLS, TRIBES } from '../data/cards';
import { baseId, GRADE_NAMES, gradeGains, gradeOf, GRADES, withGrade } from '../data/grades';
import type { CardDef } from '../types';

/** Grade decides gem count, name colour and stat strip. Frame shape belongs to the faction. */
export function gradeClass(cardId: string): string {
  return `g${gradeOf(cardId)}`;
}

function gradeGems(cardId: string): string {
  return `<div class="tcg-gems" title="${GRADE_NAMES[gradeOf(cardId)]}">${'<i></i>'.repeat(gradeOf(cardId))}</div>`;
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

/** The one card face used everywhere: hand, deck, collection, shop and detail. */
export function renderCardFace(c: CardDef, opts?: { badge?: string; off?: boolean; nameless?: boolean }): string {
  const stats =
    c.type === 'creature'
      ? `<span>${pxIcon('sword', 14)}${c.atk}</span><span>${pxIcon('heart', 14)}${c.hp}</span>`
      : `<span class="kind">${pxElementIcon(c.el, 13)}${cardTypeLabel(c)}</span>`;
  return `
    <div class="tcg el-${c.el} ${gradeClass(c.id)} ${opts?.off ? 'off' : ''}">
      <img class="tcg-pic" src="${cardImage(c)}" alt="${c.name}" draggable="false" />
      <div class="tcg-cost">${c.cost}</div>
      ${gradeGems(c.id)}
      <div class="tcg-stats">${stats}</div>
      ${opts?.nameless ? '' : `<div class="tcg-name">${c.name}</div>`}
      ${opts?.badge ? `<div class="tcg-badge">${opts.badge}</div>` : ''}
    </div>
  `;
}

export function renderCardMiniHtml(cardId: string, opts?: { playable?: boolean; badge?: string }): string {
  return renderCardFace(getCard(cardId), { badge: opts?.badge, off: opts?.playable === false });
}

export function renderCardDetailModalHtml(cardId: string, owned?: Record<string, number>): string {
  const c = getCard(cardId);
  const el = ELEMENTS[c.el];
  const fac = factionOf(c);
  const grade = gradeOf(cardId);
  const gains = gradeGains(getCard(baseId(cardId)), c);
  const gradeTabs = GRADES.map(g => {
    const id = withGrade(cardId, g);
    const n = owned ? owned[id] ?? 0 : null;
    return `<button class="grade-tab g${g} ${g === grade ? 'on' : ''} ${n === 0 ? 'none' : ''}" data-inspect-card="${id}">${GRADE_NAMES[g]}${n === null ? '' : `<small>${n}장</small>`}</button>`;
  }).join('');
  const skillsHtml = (c.skills ?? [])
    .map(
      sk =>
        `<div class="detail-skill">${pxSkillIcon(sk, 15)} <strong>[${SKILLS[sk].name}]</strong> ${SKILLS[sk].desc}</div>`
    )
    .join('');
  const tribeHtml = c.tribe
    ? `<div class="detail-tribe" style="--tr-color:${TRIBES[c.tribe].color};"><strong>[${TRIBES[c.tribe].name}]</strong> ${TRIBES[c.tribe].synergyDesc}</div>`
    : '';

  return `
    <div class="modal-backdrop" data-close-modal="1">
      <div class="detail-card el-${c.el} ${gradeClass(cardId)}" data-modal-body="1">
        <div class="dc-header">
          <div class="dc-title">
            <div class="dc-name">${c.name}</div>
            <div class="dc-sub">${pxElementIcon(c.el, 14)} ${el.name} · ${c.tribe ? `${TRIBES[c.tribe].name} · ` : ''}${cardTypeLabel(c)} · <span class="rar-tag">${GRADE_NAMES[grade]}</span></div>
          </div>
          <button class="btn-icon" data-close-modal="1" aria-label="닫기">✕</button>
        </div>
        <div class="dc-art">
          <div class="tcg ${gradeClass(cardId)}"><img class="tcg-pic" src="${cardImage(c)}" alt="" draggable="false" /><div class="tcg-cost">${c.cost}</div>${gradeGems(cardId)}</div>
        </div>
        <div class="dc-body">
          <div class="grade-tabs">${gradeTabs}</div>
          ${gains.length ? `<div class="grade-gains">일반보다: ${gains.join(' · ')}</div>` : ''}
          ${
            c.type === 'creature'
              ? `<div class="dc-stat"><span>${pxIcon('sword', 18)} 공격력 ${c.atk}</span><span>${pxIcon('heart', 18)} 체력 ${c.hp}</span></div>`
              : ''
          }
          <div class="dc-fac fac-${fac}"><img src="./assets/ui/fac_${fac}.png" alt="" /><strong>${FACTIONS[fac].name}</strong> ${FACTIONS[fac].creed}</div>
          <div class="dc-desc">${c.desc}</div>
          ${skillsHtml}
          ${tribeHtml}
          <div class="dc-flavor">"${c.flavor}"</div>
        </div>
      </div>
    </div>
  `;
}
