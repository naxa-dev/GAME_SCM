import { CRAFT_SIZE } from '../data/crafting';
import { ASSET } from './assetUrl';
import { pxElementIcon, pxIcon, pxSkillIcon } from '../art/pixelIcons';
import { FACTIONS, factionOf } from '../art/factions';
import { bossScene, cardImage, creaturePopoutImage, renderCharacterSpriteHtml } from '../art/svgArt';
import { ELEMENTS, getCard, rarityStarsLabel, SKILLS, TRIBES } from '../data/cards';
import { COLLECTION_MILESTONES, getCardSourceGuide, milestoneGoalLabel } from '../data/crafting';
import { baseId, GRADE_NAMES, gradeGains, gradeOf, GRADES, withGrade } from '../data/grades';
import { WORLD_REGIONS } from '../data/worldMap';
import type { ArtMotif, CardDef, Rarity } from '../types';

const STAG_SOURCE_GUIDE =
  '보통 모드 최종관문(영혼의 성좌) 완주 보상이에요. 검은 촛불(어려움) 최종관문을 깨면 전설 등급을 받아요.';

const STAR_PILL_STYLE: Record<Rarity, string> = {
  N: 'color:#d8def2;border-color:rgba(196,204,234,0.34);',
  R: 'color:#b4e2ff;border-color:rgba(116,204,255,0.46);',
  SR: 'color:#ffe19c;border-color:rgba(246,204,116,0.56);',
  UR: 'color:#ffd55e;border-color:rgba(255,216,102,0.78);text-shadow:0 1px 3px #000,0 0 6px rgba(255,204,72,0.55);',
};

function renderRarityStarsBadge(r: Rarity): string {
  const stars = rarityStarsLabel(r);
  return `<span class="tcg-stars rar-${r}" title="태생 ${stars}" style="display:inline-flex;align-items:center;padding:1px 3.5px;border-radius:4px;background:rgba(10,12,24,0.88);border:1px solid;font-size:clamp(7px,calc(var(--tw,108px)*0.075),10px);font-weight:900;line-height:1.1;letter-spacing:-0.06em;box-shadow:0 2px 4px rgba(0,0,0,0.72);${STAR_PILL_STYLE[r]}">${stars}</span>`;
}

const FLOAT_MOTIFS = new Set<ArtMotif>([
  'wisp',
  'wisp_fire',
  'wisp_water',
  'wisp_cherub',
  'wisp_undead',
  'token',
  'bone_soul',
  'phoenix',
  'bat',
  'griffin',
  'griffin_neutral',
  'wyvern_fire',
  'wyrm_water',
  'pegasus_light',
  'mage_light',
  'siren',
  'reaper',
  'seraph',
  'sol',
  'dragon',
  'leviathan',
  'demon',
]);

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
    if (c.tier === 3) return 'Lv.3, 제물 셋';
    if (c.tier === 2) return 'Lv.2, 제물 하나';
    return 'Lv.1 생물';
  }
  if (c.type === 'spell') return '마법';
  if (c.type === 'trap') return '함정';
  return '땅';
}

export function cardShortKind(c: CardDef): string {
  if (c.type === 'spell') return '마법';
  if (c.type === 'trap') return '함정';
  if (c.type === 'land') return '땅';
  return `Lv.${c.tier ?? 1}`;
}

/**
 * Power-to-Size Pop-Out Ratio:
 * Weak Lv.1 creatures stay compact inside the card frame (~0.62),
 * Lv.2 knights/champions break past the top & side borders (~0.88 - 1.14),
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
  const isFloat = FLOAT_MOTIFS.has(c.motif);

  const leftTierTag =
    c.type === 'creature' && (c.tier ?? 1) >= 2
      ? `<span class="tcg-tier">Lv.${c.tier}</span>`
      : '';
  const rightKindTag =
    c.type !== 'creature'
      ? `<span class="tcg-kind-pill">${cardShortKind(c)}</span>`
      : '';
  const starsBadge = renderRarityStarsBadge(c.rarity);
  const facBadge = `<span class="tcg-fac" title="${FACTIONS[fac].name} 진영"><img src="./assets/ui/fac_${fac}.png" alt="" draggable="false" /></span>`;
  const topRightHtml = rightKindTag
    ? `<div class="tcg-top-right" style="flex-direction:column;align-items:flex-end;gap:2px;"><span style="display:inline-flex;align-items:center;gap:2.5px;">${starsBadge}${facBadge}</span>${rightKindTag}</div>`
    : `<div class="tcg-top-right">${starsBadge}${facBadge}</div>`;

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
    const prefix = opts.off ? '<span class="tp-lock" aria-label="잠김"></span>' : !badgeHasGrade && gradeBadge ? gradeBadge : '<i class="tp-gem"></i>';
    plateHtml = `<div class="tcg-plate ${opts.off ? 'is-locked' : 'is-owned'} ${!opts.off && g >= 2 ? 'is-graded' : ''}">${prefix}<b>${opts.badge}</b></div>`;
  }

  const foilHtml =
    g === 5
      ? '<div class="tcg-mythic-halo" aria-hidden="true"></div><div class="tcg-foil tcg-foil-mythic"></div><div class="tcg-sparkles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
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

  const shortText = c.shortDesc ?? c.desc;
  // Name width in em (Hangul ~1, spaces ~0.35, Latin/digits ~0.6) so long names shrink instead of being cut
  const nameEm = [...c.name].reduce((w, ch) => w + (ch === ' ' ? 0.35 : /[\u3131-\ud7a3]/.test(ch) ? 1 : 0.6), 0);

  return `
    <div class="tcg el-${c.el} fac-card-${fac} ${gradeClass(c.id)} rar-${c.rarity} type-${c.type} ${isBoss ? 'tcg-boss' : ''} ${opts?.off ? 'off' : ''} ${plateHtml ? 'has-plate' : ''}">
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
            <div class="tcg-cost" title="소울 ${c.cost}">${costCrownHtml}<span>${c.cost}</span></div>
            ${leftTierTag}
          </div>
          ${topRightHtml}
        </div>
        <div class="tcg-bottom">
          ${gradeGems(c.id)}
          ${
            opts?.nameless
              ? ''
              : `<div class="tcg-name" style="--nl:${nameEm.toFixed(2)}">${c.name}</div><div class="tcg-short" style="padding:0 1.5px;font-family:var(--font-ui);font-size:clamp(7px,calc(var(--tw,108px)*0.076),10.5px);font-weight:600;line-height:1.18;letter-spacing:-0.02em;color:rgba(238,241,252,0.92);text-shadow:0 1px 2px rgba(0,0,0,0.96);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:keep-all;">${shortText}</div>`
          }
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
 * Shows innate star tier (`★`~`★★★★`) and seal glow to spark collection desire without spoiling card identity.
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
            ${
              // A creature not found yet shows as its own black silhouette (name and powers stay hidden); other kinds keep the ?
              c.type === 'creature'
                ? `<div class="mys-sil" aria-hidden="true">${renderCharacterSpriteHtml(c.motif, false, true)}</div>`
                : `<div class="mys-qmark" style="margin-top:-18px;${theme.qmarkStyle}" aria-hidden="true">?</div>`
            }
            <span class="mys-no" style="margin-top:8px;padding:1px 6px;border-radius:999px;background:rgba(8,10,20,0.84);border:1px solid rgba(255,255,255,0.14);line-height:1.1;${theme.noStyle}">${noTxt}</span>
          </div>
        </div>
        <div class="tcg-top">
          <div class="tcg-top-left">
            <div class="tcg-cost mystery-cost"${theme.costStyle ? ` style="${theme.costStyle}"` : ''}><span style="${theme.costSpanStyle}">?</span></div>
          </div>
          <div class="tcg-top-right">
            ${renderRarityStarsBadge(c.rarity)}
            <span class="tcg-kind-pill">${pxElementIcon(c.el, 10)}</span>
          </div>
        </div>
        <div class="tcg-bottom">
          <div class="tcg-name">???</div>
          <div class="tcg-stats"><span class="kind"><b>미발견 봉인</b></span></div>
        </div>
      </div>
      ${hidePlate ? '' : `<div class="tcg-plate is-locked"><span class="tp-lock" aria-label="잠김"></span><b>미발견</b></div>`}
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

/** A boss whose first defeat gives this card */
const isBossReward = (bId: string) => WORLD_REGIONS.some(reg => reg.stages.some(st => st.bossRewardCardId && baseId(st.bossRewardCardId) === bId));

/**
 * Where a card turns up, in the codex's short words: the sea stag only at the story's end, a legend from
 * summon and craft (and a boss, for some), a neutral card anywhere, the rest in their element's land.
 * The same places back the clue window, so the slot label and the clue never disagree.
 */
export function cardSourcePlaces(c: CardDef): string[] {
  const bId = baseId(c.id);
  if (bId === 'd_stag') return ['이야기 끝'];
  if (c.rarity === 'UR') return [...(isBossReward(bId) ? ['보스'] : []), '소환', '조합'];
  return [c.el === 'neutral' ? '모든 지역' : REGION_BY_EL[c.el], '소환', '조합'];
}

/** Slot tag under an unfound card: the first place that is not summon or craft, else "소환·조합" */
export function cardSourceShort(c: CardDef): string {
  const places = cardSourcePlaces(c);
  return places.length === 1 ? places[0] : places.length === 3 && places[0] === '보스' ? '보스·소환·조합' : places[0] === '소환' ? '소환·조합' : places[0];
}

function buildMysterySourceClues(c: CardDef): {
  bossClue?: string;
  starChestClue?: string;
  milestoneClue?: string;
  lootAndSummonClue: string;
} {
  const bId = baseId(c.id);
  if (bId === 'd_stag') {
    return { lootAndSummonClue: STAG_SOURCE_GUIDE };
  }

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
      bossClue = `${primaryBossHit.regionName}의 보스를 처음 이기면 함께해요.`;
    } else {
      bossClue = `${primaryBossHit.regionName} ${primaryBossHit.stageNo}관문 보스를 처음 이기면 얻어요 (${GRADE_NAMES[primaryBossHit.grade as 1 | 2 | 3 | 4 | 5]}).`;
    }
  }


  // 3. Check World Region Star Chest & Collection Milestone rewards without leaking card names
  const chestHints: string[] = [];
  for (const reg of WORLD_REGIONS) {
    for (const ch of reg.starChests) {
      if (baseId(ch.rewardCardId) === bId) {
        chestHints.push(`${reg.name}에서 별 ${ch.reqStars}개를 모으면 얻어요`);
      }
    }
  }
  const starChestClue = chestHints.length > 0 ? `${chestHints.join(', ')}.` : undefined;

  const msHints: string[] = [];
  for (const m of COLLECTION_MILESTONES) {
    if (m.bonusCardId && baseId(m.bonusCardId) === bId) {
      msHints.push(`도감 보상 「${milestoneGoalLabel(m)}」에서 얻어요`);
    }
  }
  const milestoneClue = msHints.length > 0 ? `${msHints.join(', ')}.` : undefined;

  // 4. Accurate loot / gem sanctum / 3-card random craft clue
  const lootAndSummonClue =
    c.rarity === 'UR'
      ? `보석 소환이나 ${elName} 카드 5장 조합에서 나와요.`
      : c.el === 'neutral'
        ? '어느 지역이든 이기면 나올 수 있어요. 소환과 조합에서도 나와요.'
        : `${regionName}에서 이기면 나올 수 있어요. 소환과 조합에서도 나와요.`;

  return { bossClue, starChestClue, milestoneClue, lootAndSummonClue };
}

/** A card not found yet: says what it is and where to look, never its name. */
/** Summon and craft buttons, dimmed with "3관문 후" while the feature is still shut */
export function gatedGoButtons(el: CardDef['el'], locks: { shop?: string; craft?: string } = {}, short = false): string {
  const gate = (text: string, note?: string) => (note ? `${pxIcon('lock', 12)} ${text}<small>${note}</small>` : text);
  return `<button class="${short ? 'hm-duel' : 'hp-go'} ${locks.shop ? 'is-locked' : ''}" data-goto-shop="1"${locks.shop ? ` aria-label="${short ? '소환' : '소환하러 가기'}, ${locks.shop} 열림"` : ''}>${gate(short ? '소환' : '소환하러 가기', locks.shop)}</button><button class="hm-duel ${locks.craft ? 'is-locked' : ''}" data-goto-random-craft="${el}"${locks.craft ? ` aria-label="${short ? '조합' : '조합하기'}, ${locks.craft} 열림"` : ''}>${gate(short ? '조합' : '조합하기', locks.craft)}</button>`;
}

export function renderMysteryCardModalHtml(c: CardDef, codexNo: number, regionOpen = false, locks: { shop?: string; craft?: string } = {}): string {
  const isStag = baseId(c.id) === 'd_stag';
  const clues = buildMysterySourceClues(c);
  const kind = c.type === 'creature' ? `Lv.${c.tier ?? 1} 생물` : cardTypeLabel(c);
  const stars = rarityStarsLabel(c.rarity);
  const row = (label: string, text?: string) => (text ? `<p><b>${label}</b> ${text}</p>` : '');
  return `
    <div class="modal-backdrop hero-pick card-room el-${c.el}" role="dialog" aria-modal="true" aria-label="아직 못 찾은 카드 No.${String(codexNo).padStart(2, '0')}">
      <div class="hp-scene" style="--tall:url('${ASSET}scenes/${c.el}_tall.png');--wide:url('${ASSET}scenes/${c.el}_wide.png')" aria-hidden="true"></div>
      <div class="hp-top"><button class="hp-link" data-close-modal="1">닫기</button></div>
      <div class="hp-figure"><i class="hp-light"></i>${renderMysteryCardHtml(c, codexNo, { hidePlate: true })}</div>
      <div class="hp-copy">
        <p class="hp-role">${ELEMENTS[c.el].name}, ${stars}, ${kind}</p>
        <h2 class="cr-name">아직 못 찾은 카드</h2>
        <p class="cr-desc">처음 얻으면 이름과 능력이 도감에 나타나요.</p>
        <div class="cr-notes">
          ${row('보스', clues.bossClue)}${row('별 상자', clues.starChestClue)}${row('도감 보상', clues.milestoneClue)}${row('얻는 곳', clues.lootAndSummonClue)}
        </div>
      </div>
      <div class="hp-dock">
        ${
          isStag
            ? ''
            : regionOpen && c.rarity !== 'UR'
              ? `<div class="hm-go"><button class="hp-go" data-goto-region-el="${c.el}">${c.el === 'neutral' ? '월드맵 가기' : `${REGION_BY_EL[c.el]} 가기`}</button>${gatedGoButtons(c.el, locks, true)}</div>`
              : `<div class="hm-go">${gatedGoButtons(c.el, locks)}</div>`
        }
      </div>
    </div>
  `;
}

/** Small card for the deck row: frame, picture and cost only. */
export function renderDeckCardHtml(c: CardDef, count: number): string {
  return `
    <span class="mc el-${c.el} ${gradeClass(c.id)} ${bossScene(c.motif) ? 'is-giant' : ''}">
      <span class="mc-art"><img src="${cardImage(c)}" alt="" draggable="false" /></span>
      ${c.type === 'creature' ? renderCharacterSpriteHtml(c.motif) : ''}
      <i>${c.cost}</i>
      ${count > 1 ? `<u>×${count}</u>` : ''}
    </span>`;
}

/** One card, full screen, on the same stage as the hero select and the dress-up room. */
/** craft: opened from the craft altar, so the main button puts this card in.
 *  `dock` replaces the default go-summon / craft buttons, for screens with their own action (store: sell one);
 *  `sellable` makes the grade tabs count copies that can be sold instead of copies owned */
export function renderCardDetailModalHtml(
  cardId: string,
  owned?: Record<string, number>,
  lockedCards?: string[],
  /** Codex only: the found cards before and after this one, and where it sits */
  nav?: { prev?: string; next?: string; pos: string },
  craft?: { left: number; full: boolean; empty?: boolean; locked: boolean; spare: Record<string, number>; inDeck?: Record<string, number> },
  dock?: string,
  sellable?: (id: string) => number,
  /** Why summon or craft is still shut, shown on the default buttons */
  locks: { shop?: string; craft?: string } = {}
): string {
  const c = getCard(cardId);
  const bId = baseId(cardId);
  const isStag = bId === 'd_stag';
  const grade = gradeOf(cardId);
  const gains = gradeGains(getCard(bId), c);
  const have = owned?.[cardId] ?? 0;
  const locked = Boolean(lockedCards?.includes(cardId));

  const kind = c.type === 'creature' ? `Lv.${c.tier ?? 1} 생물` : cardTypeLabel(c);
  const stars = rarityStarsLabel(c.rarity);
  const sacrifice = c.type === 'creature' && (c.tier ?? 1) > 1 ? ((c.tier ?? 1) >= 3 ? '제물 3장 필요(Lv.2는 2장으로 침)' : '제물 1장 필요') : '';
  const role = [ELEMENTS[c.el].name, stars, c.tribe ? TRIBES[c.tribe].name : '', kind, sacrifice].filter(Boolean).join(', ');

  const notes = [
    ...(c.skills ?? [])
      .filter(sk => Boolean(SKILLS[sk]))
      .map(sk => `<p><b class="sk-note-tag">${pxSkillIcon(sk, 13)} ${SKILLS[sk].name}</b> ${SKILLS[sk].desc}</p>`),
    c.tribe ? `<p><b>${TRIBES[c.tribe].name}</b> ${TRIBES[c.tribe].synergyDesc}</p>` : '',
    gains.length ? `<p><b>${GRADE_NAMES[grade]} 등급</b> ${gains.join(', ')}</p>` : '',
  ].join('');

  let source = '';
  if (isStag) {
    source = `<details open><summary>얻는 방법</summary><p>${STAG_SOURCE_GUIDE}</p></details>`;
  } else if (owned && !c.tokenOnly) {
    const src = getCardSourceGuide(cardId);
    source = `<details><summary>얻는 방법</summary><p><b>소환</b> 일반 소환, ${ELEMENTS[c.el].name} 속성 소환, ${src.packNames.slice(0, 2).join(', ')}에서 나와요.</p><p><b>조합</b> 같은 이름 5장을 조합하면 이 카드의 등급을 올릴 수 있어요.</p></details>`;
  }

  return `
    <div class="modal-backdrop hero-pick card-room el-${c.el} g${grade}" role="dialog" aria-modal="true" aria-label="${c.name}">
      <div class="hp-scene" style="--tall:url('${ASSET}scenes/${c.el}_tall.png');--wide:url('${ASSET}scenes/${c.el}_wide.png')" aria-hidden="true"></div>
      <div class="hp-top">
        <button class="hp-link" data-close-modal="1">닫기</button>
        ${have > 0 ? `<button class="cdm-lock ${locked ? 'is-on' : ''}" data-toggle-lock="${cardId}" role="switch" aria-checked="${locked}" aria-label="판매 잠금, ${locked ? '켜짐' : '꺼짐'}. 잠그면 팔기와 조합 재료로 안 쓰여요" title="잠그면 팔기와 조합 재료로 안 쓰여요">${pxIcon('lock', 14)}<span><b>판매 잠금 ${locked ? '켜짐' : '꺼짐'}</b><small>잠그면 팔기·조합 재료로 안 쓰여요</small></span><i aria-hidden="true"></i></button>` : ''}
      </div>
      ${
        nav
          ? `<div class="cdm-nav">${nav.prev ? `<button class="cdm-step is-prev" data-inspect-card="${nav.prev}" data-codex-seen="${baseId(nav.prev)}" aria-label="앞 카드, ${getCard(nav.prev).name}">‹</button>` : '<span></span>'}<span class="cdm-pos">${nav.pos}</span>${nav.next ? `<button class="cdm-step is-next" data-inspect-card="${nav.next}" data-codex-seen="${baseId(nav.next)}" aria-label="다음 카드, ${getCard(nav.next).name}">›</button>` : '<span></span>'}</div>`
          : ''
      }

      <div class="hp-figure cdm-card">
        <i class="hp-light"></i>
        ${renderCardFace(c)}
      </div>

      <div class="hp-copy">
        <p class="hp-role">${role}</p>
        <h2 class="cr-name">${c.name}</h2>
        <p class="cr-desc">${c.desc}</p>
        <div class="cr-notes">${notes}${source}</div>
      </div>

      <div class="hp-dock">
        <div class="gr-tabs cr-grades" role="group" aria-label="등급" ${owned ? '' : 'hidden'}>
          ${GRADES.map(g => {
            const id = withGrade(cardId, g);
            const n = owned?.[id] ?? 0;
            const s = sellable && n ? sellable(id) : 0;
            // From the craft altar every count is the spare count, the same number the list shows
            const count = craft
              ? `<small>${craft.spare[id] ? `남는 ${craft.spare[id]}장` : n ? (lockedCards?.includes(id) ? '잠김' : craft.inDeck?.[id] ? `덱에 ${craft.inDeck[id]}장` : '남는 장 없음') : '없음'}</small>`
              : sellable
                ? s
                  ? `<small class="cr-sell">남는 ${s}장</small>`
                  : `<small>${n ? '남는 장 없음' : '없음'}</small>`
                : `<small>${n ? `보유 ${n}장` : '없음'}</small>`;
            return `<button class="g${g} ${g === grade ? 'on' : ''} ${sellable && !s ? 'is-dim' : ''}" data-inspect-card="${id}" aria-pressed="${g === grade}">${GRADE_NAMES[g]}${owned ? count : ''}</button>`;
          }).join('')}
        </div>
        ${
          craft
            ? `<div class="hm-go"><button class="hp-go" data-rc-add="${cardId}" ${craft.left && !craft.full ? '' : 'disabled'}>${craft.locked ? '잠긴 카드예요 · 위에서 잠금을 풀어요' : craft.full ? '자리가 다 찼어요' : craft.left ? `재료로 넣기 <small>남는 ${craft.left}장</small>` : craft.inDeck?.[cardId] ? `덱에 ${craft.inDeck[cardId]}장 · 남는 카드가 없어요` : '남는 카드가 없어요'}</button>${
                // Five of one card go up a grade; five legends only turn into another legend, so no shortcut for them
                craft.left >= CRAFT_SIZE && !craft.locked && grade < 5
                  ? `<button class="hm-duel" data-rc-add3="${cardId}" aria-label="${craft.empty ? `이 카드 ${CRAFT_SIZE}장을 한 번에 넣기` : `제단을 이 카드 ${CRAFT_SIZE}장으로 바꾸기`}, 성공하면 등급이 올라요">${craft.empty ? `${CRAFT_SIZE}장 넣기` : `${CRAFT_SIZE}장으로 바꾸기`}</button>`
                  : ''
              }</div>`
            : dock !== undefined
              ? dock
            : owned && !c.tokenOnly && !isStag
              ? `<div class="hm-go">${gatedGoButtons(c.el, locks)}</div>`
              : ''
        }
      </div>
    </div>
  `;
}
