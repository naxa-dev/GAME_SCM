import { pxElementIcon, pxIcon, pxSkillIcon } from '../art/pixelIcons';
import { FACTIONS, factionOf } from '../art/factions';
import { bossScene, cardImage, creaturePopoutImage } from '../art/svgArt';
import { ELEMENTS, getCard, SKILLS, TRIBES } from '../data/cards';
import { COLLECTION_MILESTONES, getCardSourceGuide } from '../data/crafting';
import { baseId, GRADE_NAMES, gradeGains, gradeOf, GRADES, withGrade } from '../data/grades';
import { WORLD_REGIONS } from '../data/worldMap';
import type { CardDef, Rarity } from '../types';

/** Grade decides frame prestige, foil sheen, gem count, and accent color. */
export function gradeClass(cardId: string): string {
  return `g${gradeOf(cardId)}`;
}

function gradeGems(cardId: string): string {
  const g = gradeOf(cardId);
  return `<div class="tcg-gems" title="${GRADE_NAMES[g]} 등급">${'<i></i>'.repeat(g)}</div>`;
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

export function cardShortKind(c: CardDef): string {
  if (c.type === 'spell') return '마법';
  if (c.type === 'trap') return '함정';
  if (c.type === 'land') return '랜드';
  return `Lv.${c.tier ?? 1}`;
}

/**
 * Soul Card Master 4 style Power-to-Size Pop-Out Ratio:
 * Weak Lv.1 creatures stay compact inside the card frame (~0.62),
 * Lv.2 knights/elites break past the top & side borders (~0.88 - 1.14),
 * and UR Lv.3 Bosses & Mythic (g5) cards burst massively wider & taller than the card (~1.34 - 1.54)!
 */
export function cardPowerPopRatio(c: CardDef): number {
  if (c.type !== 'creature') return 1;
  const g = gradeOf(c.id); // 1..5
  const tier = c.tier ?? 1;
  const statSum = (c.atk ?? 1) + (c.hp ?? 1) + (c.skills?.length ?? 0) * 1.2;
  const isBoss = bossScene(c.motif) !== null || c.rarity === 'UR';

  let ratio = 0.56 + Math.min(16, statSum) * 0.024;
  if (tier === 2) ratio += 0.14;
  if (tier === 3) ratio += 0.28;
  if (c.rarity === 'R') ratio += 0.05;
  if (c.rarity === 'SR') ratio += 0.14;
  if (isBoss) ratio = Math.max(ratio + 0.18, 1.32);

  // Higher grade (일반 g1 -> 전설 g5) visibly grows the monster further!
  ratio += (g - 1) * 0.042;
  return Number(Math.min(1.56, Math.max(0.58, ratio)).toFixed(3));
}

export interface CardFaceOpts {
  badge?: string;
  off?: boolean;
  nameless?: boolean;
  slots?: { used: number; max: number };
}

/** Unified upright modern HD-2D dark-fantasy TCG card with Soul Card Master 4 frame-breaking monster pop-out. */
export function renderCardFace(c: CardDef, opts?: CardFaceOpts): string {
  const fac = factionOf(c);
  const g = gradeOf(c.id);
  const isBoss = c.type === 'creature' && (bossScene(c.motif) !== null || c.rarity === 'UR');
  const pop = cardPowerPopRatio(c);
  const isFloat = c.motif === 'wisp' || c.motif === 'token' || c.motif === 'phoenix' || c.motif === 'bat';

  const leftTierTag =
    c.type === 'creature' && (c.tier ?? 1) >= 2
      ? `<span class="tcg-tier">Lv.${c.tier}</span>`
      : '';
  const rightKindTag =
    c.type !== 'creature'
      ? `<span class="tcg-kind-pill">${cardShortKind(c)}</span>`
      : '';

  const stats =
    c.type === 'creature'
      ? `<span class="st-atk" title="공격력 ${c.atk}">${pxIcon('sword', 11)}<b>${c.atk}</b></span><span class="st-hp" title="체력 ${c.hp}">${pxIcon('heart', 11)}<b>${c.hp}</b></span>`
      : `<span class="kind">${pxElementIcon(c.el, 11)}<b>${cardTypeLabel(c)}</b></span>`;

  const popoutHtml =
    c.type === 'creature'
      ? `<div class="tcg-popout ${isBoss ? 'is-boss-pop' : ''} ${pop >= 1.02 ? 'breaks-frame' : ''} ${isFloat ? 'is-float' : ''}" style="--pop:${pop}">
          <img class="tcg-pop-img" src="${creaturePopoutImage(c.motif)}" alt="" decoding="async" draggable="false" />
        </div>`
      : '';

  let plateHtml = '';
  const gradeName = GRADE_NAMES[g];
  const gradeBadge = g >= 2 ? `<em class="tp-grade">${gradeName}</em>` : '';
  if (opts?.slots) {
    const pipCount = Math.min(3, Math.max(1, opts.slots.max));
    const pips = Array.from({ length: pipCount }, (_, i) => `<i class="${i < opts.slots!.used ? 'on' : ''}"></i>`).join('');
    plateHtml = `<div class="tcg-plate ${opts.slots.used > 0 ? 'has-used' : ''} ${g >= 2 ? 'is-graded' : ''}">${gradeBadge}<span class="tp-pips">${pips}</span><b>${opts.slots.used}/${opts.slots.max}</b></div>`;
  } else if (opts?.badge) {
    const badgeHasGrade = g >= 2 && opts.badge.includes(gradeName);
    const prefix = opts.off ? '<span class="tp-lock">🔒</span>' : !badgeHasGrade && gradeBadge ? gradeBadge : '<i class="tp-gem"></i>';
    plateHtml = `<div class="tcg-plate ${opts.off ? 'is-locked' : 'is-owned'} ${!opts.off && g >= 2 ? 'is-graded' : ''}">${prefix}<b>${opts.badge}</b></div>`;
  }

  const foilHtml =
    g === 5
      ? '<div class="tcg-mythic-halo" aria-hidden="true"></div><div class="tcg-foil tcg-foil-mythic"></div><div class="tcg-sparkles" aria-hidden="true"><i>✦</i><i>✦</i><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div>'
      : g === 4
        ? '<div class="tcg-foil tcg-foil-heroic"></div>'
        : g === 3
          ? '<div class="tcg-foil tcg-foil-rare"></div>'
          : '';

  const costCrownHtml =
    g === 5
      ? `<svg class="tcg-crown-crest" viewBox="0 0 28 13" fill="none" aria-hidden="true">
          <path d="M2 11.5L5.2 3.2L10.2 7.8L14 1.2L17.8 7.8L22.8 3.2L26 11.5H2Z" fill="#f6ca56" stroke="#fff9de" stroke-width="1.2" stroke-linejoin="round"/>
          <circle cx="14" cy="2.1" r="1.4" fill="#ffffff"/>
          <circle cx="5.2" cy="3.4" r="1.1" fill="#fff4c4"/>
          <circle cx="22.8" cy="3.4" r="1.1" fill="#fff4c4"/>
        </svg>`
      : '';

  const ornamentHtml =
    g === 5
      ? `<div class="tcg-ornaments ord-g5" aria-hidden="true">
          <i class="tcg-filigree tl"></i><i class="tcg-filigree tr"></i><i class="tcg-filigree bl"></i><i class="tcg-filigree br"></i>
        </div>`
      : g === 4
        ? `<div class="tcg-ornaments ord-g4" aria-hidden="true">
            <i class="tcg-wing-corner tl"></i><i class="tcg-wing-corner tr"></i><i class="tcg-wing-corner bl"></i><i class="tcg-wing-corner br"></i>
          </div>`
        : g === 3
          ? `<div class="tcg-ornaments ord-g3" aria-hidden="true"><span class="tcg-crest-rare"></span></div>`
          : g === 2
            ? `<div class="tcg-ornaments ord-g2" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`
            : '';

  return `
    <div class="tcg el-${c.el} fac-card-${fac} ${gradeClass(c.id)} type-${c.type} ${isBoss ? 'tcg-boss' : ''} ${opts?.off ? 'off' : ''} ${plateHtml ? 'has-plate' : ''}">
      <div class="tcg-box">
        <div class="tcg-frame">
          <div class="tcg-art-wrap">
            <img class="tcg-pic" src="${cardImage(c)}" alt="${c.name}" decoding="async" draggable="false" />
            ${foilHtml}
            <div class="tcg-vignette"></div>
          </div>
          <div class="tcg-glare" aria-hidden="true"></div>
        </div>
        ${ornamentHtml}
        ${popoutHtml}
        <div class="tcg-top">
          <div class="tcg-top-left">
            <div class="tcg-cost" title="마나 비용 ${c.cost}">${costCrownHtml}<span>${c.cost}</span></div>
            ${leftTierTag}
          </div>
          <div class="tcg-top-right">
            ${rightKindTag}
            <span class="tcg-fac" title="${FACTIONS[fac].name} 진영"><img src="./assets/ui/fac_${fac}.png" alt="" draggable="false" /></span>
          </div>
        </div>
        <div class="tcg-bottom">
          ${gradeGems(c.id)}
          ${opts?.nameless ? '' : `<div class="tcg-name">${c.name}</div>`}
          <div class="tcg-stats">${stats}</div>
        </div>
      </div>
      ${plateHtml}
    </div>
  `;
}

export function renderCardMiniHtml(cardId: string, opts?: { playable?: boolean; badge?: string; slots?: { used: number; max: number } }): string {
  return renderCardFace(getCard(cardId), { badge: opts?.badge, off: opts?.playable === false, slots: opts?.slots });
}

interface MysteryRarityTheme {
  rarVarStyle: string;
  frameStyle: string;
  artStyle: string;
  ringStyle: string;
  innerRingHtml: string;
  qmarkStyle: string;
  costStyle: string;
  costSpanStyle: string;
  noStyle: string;
}

const MYSTERY_RARITY_THEMES: Record<Rarity, MysteryRarityTheme> = {
  N: {
    rarVarStyle: '--rar:rgba(164,170,212,0.52);--rar-glow:rgba(140,152,208,0.22);',
    frameStyle: 'border-color:rgba(164,170,212,0.44);',
    artStyle: 'background:radial-gradient(circle at 50% 42%,rgba(140,152,208,0.18) 0%,#080912 76%);',
    ringStyle: 'border-color:rgba(182,190,228,0.38);box-shadow:inset 0 0 12px rgba(140,152,208,0.16);',
    innerRingHtml: '',
    qmarkStyle:
      'background:linear-gradient(180deg,#f0f2ff 0%,#b8c0dc 55%,#767e9e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 6px rgba(164,176,222,0.45));',
    costStyle: '',
    costSpanStyle: 'color:#e4e8fa;',
    noStyle: 'color:rgba(196,204,234,0.72);',
  },
  R: {
    rarVarStyle: '--rar:rgba(92,188,255,0.82);--rar-glow:rgba(82,182,255,0.36);',
    frameStyle:
      'border:1.5px solid rgba(92,188,255,0.76);box-shadow:inset 0 0 14px rgba(68,166,255,0.24),0 8px 18px rgba(0,0,0,0.64),0 0 14px rgba(82,182,255,0.34);',
    artStyle:
      'background:radial-gradient(circle at 50% 42%,rgba(68,168,255,0.28) 0%,rgba(12,22,46,0.94) 50%,#080912 78%);',
    ringStyle:
      'border-color:rgba(116,210,255,0.74);box-shadow:inset 0 0 16px rgba(76,178,255,0.36),0 0 12px rgba(76,178,255,0.34);',
    innerRingHtml: '',
    qmarkStyle:
      'background:linear-gradient(180deg,#ebfbff 0%,#72ccff 50%,#2c86de 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 10px rgba(88,188,255,0.80));',
    costStyle: 'filter:drop-shadow(0 2px 5px rgba(0,0,0,0.88)) drop-shadow(0 0 6px rgba(88,188,255,0.75));',
    costSpanStyle: 'color:#bfeaff;',
    noStyle: 'color:rgba(136,214,255,0.88);',
  },
  SR: {
    rarVarStyle: '--rar:rgba(206,128,255,0.86);--rar-glow:rgba(196,112,255,0.44);',
    frameStyle:
      'border:1.5px solid rgba(206,128,255,0.86);box-shadow:inset 0 0 18px rgba(176,94,255,0.30),0 8px 20px rgba(0,0,0,0.68),0 0 18px rgba(196,112,255,0.48);',
    artStyle:
      'background:radial-gradient(circle at 50% 42%,rgba(182,96,255,0.34) 0%,rgba(30,14,52,0.94) 50%,#080912 80%);',
    ringStyle:
      'border-color:rgba(224,158,255,0.84);box-shadow:inset 0 0 18px rgba(182,102,255,0.44),0 0 14px rgba(196,112,255,0.48);',
    innerRingHtml:
      '<div class="mys-rune-ring" style="top:34%;width:37%;border-style:solid;border-color:rgba(232,178,255,0.48);animation-direction:reverse;animation-duration:15s;" aria-hidden="true"></div>',
    qmarkStyle:
      'background:linear-gradient(180deg,#fff0ff 0%,#df9eff 50%,#9848e8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 12px rgba(208,128,255,0.90));',
    costStyle: 'filter:drop-shadow(0 2px 5px rgba(0,0,0,0.88)) drop-shadow(0 0 7px rgba(206,128,255,0.82));',
    costSpanStyle: 'color:#f0ceff;',
    noStyle: 'color:rgba(226,168,255,0.92);',
  },
  UR: {
    rarVarStyle: '--rar:rgba(255,222,118,0.94);--rar-glow:rgba(255,210,88,0.58);',
    frameStyle:
      'border:1.5px solid rgba(255,222,118,0.94);box-shadow:inset 0 0 22px rgba(255,198,74,0.36),0 10px 24px rgba(0,0,0,0.76),0 0 22px rgba(255,210,88,0.64);',
    artStyle:
      'background:radial-gradient(circle at 50% 42%,rgba(255,206,78,0.38) 0%,rgba(48,30,10,0.92) 48%,#090812 80%);',
    ringStyle:
      'border-color:rgba(255,232,140,0.94);box-shadow:inset 0 0 22px rgba(255,200,74,0.50),0 0 18px rgba(255,214,96,0.60);',
    innerRingHtml:
      '<div class="mys-rune-ring" style="top:34%;width:37%;border-style:solid;border-color:rgba(255,240,176,0.64);animation-direction:reverse;animation-duration:13s;" aria-hidden="true"></div>',
    qmarkStyle:
      'background:linear-gradient(180deg,#ffffff 0%,#ffe688 45%,#d69622 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 14px rgba(255,218,98,0.96));',
    costStyle: 'filter:drop-shadow(0 2px 5px rgba(0,0,0,0.88)) drop-shadow(0 0 8px rgba(255,218,98,0.92));',
    costSpanStyle: 'color:#fff3bf;',
    noStyle: 'color:rgba(255,226,132,0.96);',
  },
};

/**
 * v3.0 Undiscovered Mystery Sealed Card (`?`) — Hides artwork, real name, and stats until discovered!
 * Adds subtle rarity-coded seal glow (N/R/SR/UR) to spark collection desire without spoiling card identity.
 */
export function renderMysteryCardHtml(c: CardDef, codexNo: number, opts?: { hidePlate?: boolean }): string {
  const noTxt = `No.${String(codexNo).padStart(2, '0')}`;
  const theme = MYSTERY_RARITY_THEMES[c.rarity];
  const hidePlate = Boolean(opts?.hidePlate);
  return `
    <div class="tcg tcg-mystery el-${c.el} g1 rar-${c.rarity} ${hidePlate ? '' : 'has-plate'}"${hidePlate ? ' style="margin:0 auto;"' : ''}>
      <div class="tcg-box">
        <div class="tcg-frame" style="${theme.frameStyle}">
          <div class="tcg-art-wrap mystery-art" style="${theme.artStyle}">
            <div class="mys-rune-ring" style="top:34%;width:52%;${theme.ringStyle}" aria-hidden="true"></div>
            ${theme.innerRingHtml}
            <div class="mys-qmark" style="margin-top:-18px;${theme.qmarkStyle}" aria-hidden="true">?</div>
            <span class="mys-no" style="margin-top:8px;padding:1px 6px;border-radius:999px;background:rgba(8,10,20,0.84);border:1px solid rgba(255,255,255,0.14);line-height:1.1;${theme.noStyle}">${noTxt}</span>
          </div>
        </div>
        <div class="tcg-top">
          <div class="tcg-top-left">
            <div class="tcg-cost mystery-cost"${theme.costStyle ? ` style="${theme.costStyle}"` : ''}><span style="${theme.costSpanStyle}">?</span></div>
          </div>
          <div class="tcg-top-right">
            <span class="tcg-kind-pill">${pxElementIcon(c.el, 10)}</span>
          </div>
        </div>
        <div class="tcg-bottom">
          <div class="tcg-name">???</div>
          <div class="tcg-stats"><span class="kind"><b>미발견 봉인</b></span></div>
        </div>
      </div>
      ${hidePlate ? '' : `<div class="tcg-plate is-locked"><span class="tp-lock">🔒</span><b>미발견</b></div>`}
    </div>
  `;
}

const REGION_BY_EL: Record<CardDef['el'], string> = {
  fire: '용암 화구',
  water: '만년설 요새',
  forest: '고대 수림',
  light: '백은 대성당',
  dark: '망자의 계곡',
  neutral: '국경 마을',
};

function buildMysterySourceClues(c: CardDef): {
  bossClue?: string;
  recipeClue?: string;
  starChestClue?: string;
  milestoneClue?: string;
  lootAndSummonClue: string;
} {
  const bId = baseId(c.id);
  const elName = ELEMENTS[c.el].name;
  const regionName = REGION_BY_EL[c.el];

  // 1. Check boss first-clear guaranteed join rewards without leaking boss or card names
  const bossHits: { regionName: string; order: number; stageNo: number; grade: number }[] = [];
  for (const reg of WORLD_REGIONS) {
    for (const st of reg.stages) {
      if (st.bossRewardCardId && baseId(st.bossRewardCardId) === bId) {
        bossHits.push({
          regionName: reg.name,
          order: reg.order,
          stageNo: st.stageNo,
          grade: gradeOf(st.bossRewardCardId),
        });
      }
    }
  }
  const elemBossHit = bossHits.find(h => h.order >= 2 && h.order <= 6 && h.stageNo === 15);
  const primaryBossHit = elemBossHit ?? bossHits[0];
  let bossClue: string | undefined;
  if (primaryBossHit) {
    if (c.rarity === 'UR' && primaryBossHit.stageNo === 15) {
      bossClue = `<b>[${primaryBossHit.regionName}] 제15관문 최종 보스 첫 정화 시 확정 합류</b> (태고 UR 수호자)`;
    } else {
      bossClue = `<b>[${primaryBossHit.regionName}] 제${primaryBossHit.stageNo}관문 보스 첫 정화 시 확정 합류</b> (${GRADE_NAMES[primaryBossHit.grade as 1 | 2 | 3 | 4 | 5]} 등급)`;
    }
  }

  // 2. Check Arcane Synthesis special recipe without leaking recipe or ingredient names
  const src = getCardSourceGuide(c.id);
  let recipeClue: string | undefined;
  if (src.craftRecipe) {
    const outGrade = GRADE_NAMES[src.craftRecipe.outputGrade];
    recipeClue = `<b>연성 제단 [특별 레시피] 확정 연성 가능</b> (재료 ${src.craftRecipe.ingredients.length}종 + ${src.craftRecipe.goldCost}G ➔ ${outGrade} 등급)`;
  }

  // 3. Check World Region Star Chest & Collection Milestone rewards without leaking card names
  const chestHints: string[] = [];
  for (const reg of WORLD_REGIONS) {
    for (const ch of reg.starChests) {
      if (baseId(ch.rewardCardId) === bId) {
        chestHints.push(`🌟 <b>${reg.name} 지역 별(${ch.reqStars}★) 달성 상자 보상</b>`);
      }
    }
  }
  const starChestClue = chestHints.length > 0 ? chestHints.join(' · ') : undefined;

  const msHints: string[] = [];
  for (const m of COLLECTION_MILESTONES) {
    if (m.bonusCardId && baseId(m.bonusCardId) === bId) {
      msHints.push(`🏅 <b>도감 수집 마일스톤(${m.title}) 달성 보상</b>`);
    }
  }
  const milestoneClue = msHints.length > 0 ? msHints.join(' · ') : undefined;

  // 4. Accurate loot / gem sanctum / 3-card random craft clue
  const lootAndSummonClue =
    c.rarity === 'UR'
      ? `<b>성좌 보석 소환소</b> (${elName}·픽업 소환) · <b>${elName} 3장 랜덤 조합</b> (스테이지 일반 전리품 제외)`
      : c.el === 'neutral'
        ? `<b>[${regionName}] 및 전 지역 승리 전리품</b> · <b>성좌 보석 소환소</b> · <b>3장 랜덤 조합</b>`
        : `<b>[${regionName}] 스테이지 승리 전리품</b> · <b>성좌 보석 소환소</b> · <b>${elName} 3장 랜덤 조합</b>`;

  return { bossClue, recipeClue, starChestClue, milestoneClue, lootAndSummonClue };
}

export function renderMysteryCardModalHtml(c: CardDef, codexNo: number): string {
  const el = ELEMENTS[c.el];
  const noTxt = `No.${String(codexNo).padStart(2, '0')}`;
  const theme = MYSTERY_RARITY_THEMES[c.rarity];
  const kindClue =
    c.type === 'creature'
      ? `생물 카드 (${c.tier === 3 ? 'Lv.3 고위 강림' : c.tier === 2 ? 'Lv.2 상급 생물' : 'Lv.1 기본 생물'})`
      : c.type === 'spell'
        ? '마법 주문 카드'
        : c.type === 'trap'
          ? '비공개 함정 카드'
          : '전장 지배 랜드 카드';
  const rarityAura =
    c.rarity === 'UR'
      ? '태고의 보스급 심연 파동 (UR)'
      : c.rarity === 'SR'
        ? '강렬한 영웅급 소울 파동 (SR)'
        : c.rarity === 'R'
          ? '선명한 정예 마력 파동 (R)'
          : '안정적인 기본 소울 파동 (N)';
  const clues = buildMysterySourceClues(c);

  return `
    <div class="modal-backdrop" data-close-modal="1">
      <div class="detail-card mystery-modal el-${c.el}" style="${theme.rarVarStyle}" data-modal-body="1">
        <div class="dc-header">
          <div class="dc-title">
            <div class="dc-badges">
              <span class="dc-pill el-pill">${pxElementIcon(c.el, 12)} ${el.name} 기운</span>
              <span class="dc-pill">🔒 미발견 봉인</span>
            </div>
            <div class="dc-name">미발견 소울 카드 (${noTxt})</div>
          </div>
          <button class="btn-icon" data-close-modal="1" aria-label="닫기">✕</button>
        </div>

        <div class="dc-art mystery-modal-art" style="display:flex;justify-content:center;align-items:center;">
          ${renderMysteryCardHtml(c, codexNo, { hidePlate: true })}
        </div>

        <div class="dc-body">
          <div class="grade-gains">✦ 첫 획득 즉시 도감 봉인이 해제되고 진명과 능력이 공개됩니다</div>
          <div class="dc-source-box">
            <div class="dcs-head">
              <strong>🔍 감지된 봉인 단서</strong>
              <span class="dcs-stamp">${c.rarity} 파동</span>
            </div>
            <div class="dcs-row">
              <span class="dcs-lbl">속성 기운</span>
              <span class="dcs-val"><b>${el.name}</b> 속성 마력이 봉인석 내부에서 공명합니다</span>
            </div>
            <div class="dcs-row">
              <span class="dcs-lbl">카드 분류</span>
              <span class="dcs-val">${kindClue}</span>
            </div>
            <div class="dcs-row">
              <span class="dcs-lbl">파동 등급</span>
              <span class="dcs-val">${rarityAura}</span>
            </div>
            ${
              clues.bossClue
                ? `<div class="dcs-row">
                    <span class="dcs-lbl">보스 정화</span>
                    <span class="dcs-val">${clues.bossClue}</span>
                  </div>`
                : ''
            }
            ${
              clues.recipeClue
                ? `<div class="dcs-row">
                    <span class="dcs-lbl">특별 연성</span>
                    <span class="dcs-val">${clues.recipeClue}</span>
                  </div>`
                : ''
            }
            ${
              clues.starChestClue
                ? `<div class="dcs-row">
                    <span class="dcs-lbl">별 보물상자</span>
                    <span class="dcs-val">${clues.starChestClue}</span>
                  </div>`
                : ''
            }
            ${
              clues.milestoneClue
                ? `<div class="dcs-row">
                    <span class="dcs-lbl">마일스톤</span>
                    <span class="dcs-val">${clues.milestoneClue}</span>
                  </div>`
                : ''
            }
            <div class="dcs-row">
              <span class="dcs-lbl">해금 단서</span>
              <span class="dcs-val">${clues.lootAndSummonClue}</span>
            </div>
            <div class="dcs-actions">
              <button class="btn small ghost" data-goto-shop="1">💎 보석 소환소</button>
              <button class="btn small gold" data-goto-random-craft="${c.el}">🎲 3장 랜덤 조합</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderCardDetailModalHtml(
  cardId: string,
  owned?: Record<string, number>,
  lockedCards?: string[]
): string {
  const c = getCard(cardId);
  const el = ELEMENTS[c.el];
  const fac = factionOf(c);
  const grade = gradeOf(cardId);
  const gains = gradeGains(getCard(baseId(cardId)), c);
  const curOwned = owned ? owned[cardId] ?? 0 : 0;
  const isLocked = Boolean(lockedCards?.includes(cardId));

  const gradeTabs = GRADES.map(g => {
    const id = withGrade(cardId, g);
    const n = owned ? owned[id] ?? 0 : null;
    const stamp = n === null ? '' : n > 0 ? `<small class="gt-owned">✓ ${n}장</small>` : `<small class="gt-miss">미보유</small>`;
    return `<button class="grade-tab g${g} ${g === grade ? 'on' : ''} ${n === 0 ? 'none' : ''}" data-inspect-card="${id}"><span>${GRADE_NAMES[g]}</span>${stamp}</button>`;
  }).join('');
  const unlockedGrades = owned ? GRADES.filter(g => (owned[withGrade(cardId, g)] ?? 0) > 0).length : 0;
  const skillsHtml = (c.skills ?? [])
    .map(
      sk =>
        `<div class="detail-skill">${pxSkillIcon(sk, 15)} <div><strong>${SKILLS[sk].name}</strong><span>${SKILLS[sk].desc}</span></div></div>`
    )
    .join('');
  const tribeHtml = c.tribe
    ? `<div class="detail-tribe" style="--tr-color:${TRIBES[c.tribe].color};"><strong>${TRIBES[c.tribe].name} 시너지</strong><span>${TRIBES[c.tribe].synergyDesc}</span></div>`
    : '';

  let sourceHtml = '';
  if (!c.tokenOnly) {
    const src = getCardSourceGuide(cardId);
    const recipeLine = src.craftRecipe
      ? `<div class="dcs-row">
          <span class="dcs-lbl">특별 연성</span>
          <span class="dcs-val">${src.craftRecipe.ingredients.map(i => getCard(i.baseCardId).name).join(' + ')} + ${src.craftRecipe.goldCost}G ➔ <b>${GRADE_NAMES[src.craftRecipe.outputGrade]} 확정</b></span>
        </div>`
      : '';
    const navBtns = owned
      ? `<div class="dcs-actions">
          <button class="btn small ghost" data-goto-shop="1">💎 보석 소환소</button>
          <button class="btn small gold" data-goto-random-craft="${c.el}">🎲 3장 랜덤 조합</button>
        </div>`
      : '';

    sourceHtml = `
      <div class="dc-source-box">
        <div class="dcs-head">
          <strong>획득처 &amp; 조합 가이드</strong>
          ${owned ? `<span class="dcs-stamp">등급 마스터 ${unlockedGrades} / 5</span>` : ''}
        </div>
        <div class="dcs-row">
          <span class="dcs-lbl">소환 입수</span>
          <span class="dcs-val">일반 소환 · ${el.name} 속성 소환 · ${src.packNames.slice(0, 2).join(' · ')}</span>
        </div>
        <div class="dcs-row">
          <span class="dcs-lbl">랜덤 조합</span>
          <span class="dcs-val">동일 이름 3장 조합 시 <b>${c.name} 고정 등급업 도전!</b></span>
        </div>
        ${recipeLine}
        ${navBtns}
      </div>
    `;
  }

  const lockBtnHtml = owned
    ? `<button class="btn-icon ${isLocked ? 'lock-on' : ''}" ${curOwned > 0 ? `data-toggle-lock="${cardId}"` : 'disabled style="opacity:0.35;cursor:default"'} title="${curOwned <= 0 ? '보유 중인 등급 카드만 잠금 보호할 수 있습니다' : isLocked ? '잠금 보호 해제 (일괄 판매/자동 조합 제외 중)' : '잠금 보호 설정 (일괄 판매 및 자동 조합 방지)'}" aria-label="카드 잠금 보호">${isLocked ? '★' : '☆'}</button>`
    : '';

  return `
    <div class="modal-backdrop" data-close-modal="1">
      <div class="detail-card el-${c.el} ${gradeClass(cardId)}" data-modal-body="1">
        <div class="dc-header">
          <div class="dc-title">
            <div class="dc-badges">
              <span class="dc-pill el-pill">${pxElementIcon(c.el, 12)} ${el.name}</span>
              ${c.tribe ? `<span class="dc-pill tr-pill" style="color:${TRIBES[c.tribe].color};border-color:${TRIBES[c.tribe].color}55">${TRIBES[c.tribe].name}</span>` : ''}
              <span class="dc-pill">${cardTypeLabel(c)}</span>
              <span class="dc-pill rar-tag">${GRADE_NAMES[grade]} · ${c.rarity}</span>
            </div>
            <div class="dc-name">${c.name}</div>
          </div>
          ${lockBtnHtml}
          <button class="btn-icon" data-close-modal="1" aria-label="닫기">✕</button>
        </div>
        <div class="dc-art">
          ${renderCardFace(c)}
        </div>
        <div class="dc-body">
          <div class="grade-tabs">${gradeTabs}</div>
          ${gains.length ? `<div class="grade-gains">✦ 등급 강화: ${gains.join(' · ')}</div>` : ''}
          ${
            c.type === 'creature'
              ? `<div class="dc-stat"><span class="ds-atk">${pxIcon('sword', 16)} 공격력 <b>${c.atk}</b></span><span class="ds-hp">${pxIcon('heart', 16)} 체력 <b>${c.hp}</b></span></div>`
              : ''
          }
          <div class="dc-fac fac-${fac}"><img src="./assets/ui/fac_${fac}.png" alt="" /><div><strong>${FACTIONS[fac].name} 진영</strong><span>"${FACTIONS[fac].creed}"</span></div></div>
          <div class="dc-desc">${c.desc}</div>
          ${skillsHtml}
          ${tribeHtml}
          ${sourceHtml}
          <div class="dc-flavor">"${c.flavor}"</div>
        </div>
      </div>
    </div>
  `;
}
