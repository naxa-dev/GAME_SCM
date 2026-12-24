#!/usr/bin/env node
/**
 * art_catalog <-> public/assets 1:1 양방향 에셋 분류·동기화 스크립트
 *
 * 사용법:
 *   npm run art:export   # public/assets -> art_catalog 전체 분류 내보내기 (README 및 매니페스트 갱신)
 *   npm run art:apply    # art_catalog 에서 수정한 이미지를 public/assets 런타임 경로로 자동 반영
 *   npm run art:watch    # art_catalog 실시간 감시 -> 파일 저장 시 즉시 public/assets 자동 반영
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_ASSETS_DIR = path.join(ROOT_DIR, 'public', 'assets');
const CATALOG_DIR = path.join(ROOT_DIR, 'art_catalog');
const MANIFEST_PATH = path.join(CATALOG_DIR, 'catalog-manifest.json');

const CATEGORY_ORDER = [
  { dir: '01_주인공', title: '주인공 6인 (2등신 SD 마스터 스탠딩 · 기본 모션 · 전투 시트)' },
  { dir: '02_라이벌_소환사', title: '라이벌 소환사 (각 관문 정예 인간형 수문장 6인)' },
  { dir: '03_보스', title: '10대 거대 보스 (칠흑성좌의 신왕 1·2페이즈 일식신황 및 보스 전용 전장 포함)' },
  { dir: '04_화염', title: '화염 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)' },
  { dir: '05_냉기', title: '냉기 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)' },
  { dir: '06_성광', title: '성광 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)' },
  { dir: '07_어둠', title: '어둠 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)' },
  { dir: '08_대지', title: '대지 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)' },
  { dir: '09_무속성', title: '무속성 및 토큰 (생물/토큰 스탠딩 · 전투 모션 · 마법/함정)' },
  { dir: '10_장비', title: '주인공 꾸미기 (6속성 날개 · 왕관 기본/고급/전설 3단계 아틀라스 · 바닥 소환진 3단계)' },
  { dir: '11_스킬_전투이펙트', title: '스킬 및 전투 이펙트 (타격/폭발/속박/빙결/화상/맹독 VFX · 보호막 오버레이)' },
  { dir: '12_아이콘', title: '아이콘 (스킬 · 스탯 · 속성 픽셀 아이콘 42종 · 진영 문장 7종 · 소울젬 · 설정 톱니바퀴)' },
  { dir: '13_지도', title: '지도 및 시련의 탑 (세계지도 · 7개 지역 섬 · 봉인 비석 · 깃발 · 탑)' },
  { dir: '14_카드_카드일러스트', title: '카드 외형 및 카드 배경 일러스트 (카드 뒷면 · 미발견 · 카드팩 8종 · 생물/보스 카드 배경)' },
  { dir: '15_etc', title: '기타 (속성 전장/로비 시설 배경 · 보드 타일 · UI 패널/버튼 · 상점 상품 · NPC · 시네마틱 · BGM)' },
];

const ELEMENT_TO_CATEGORY = {
  fire: '04_화염',
  water: '05_냉기',
  light: '06_성광',
  dark: '07_어둠',
  forest: '08_대지',
  neutral: '09_무속성',
};

const ELEMENT_KR = {
  fire: '화염',
  water: '냉기',
  light: '성광',
  dark: '어둠',
  forest: '대지',
  neutral: '무속성',
};

const TYPE_KR = {
  creature: '생물',
  spell: '마법',
  trap: '함정',
  land: '지형',
};

const HERO_LABELS = {
  kain: '적염의 검사 카인 (화염 주인공)',
  sera: '성광의 사제 세라 (성광 주인공)',
  nox: '심연의 소환사 녹스 (어둠 주인공)',
  roan: '잿빛 전술가 로안 (무속성 주인공)',
  erin: '고대숲의 조련사 에린 (대지 주인공 · 제2관문 라이벌 겸임)',
  chloe: '만년설의 마도사 클로에 (냉기 주인공 · 제3관문 라이벌 겸임)',
};

const RIVAL_LABELS = {
  leon: '견습 기사 레온 (제1관문 왕국 훈련장 라이벌 소환사)',
  gawain: '성기사단장 가웨인 (제4관문 백은의 대성당 라이벌 소환사)',
  morgan: '사령술사 모건 (제5관문 망자의 계곡 라이벌 소환사)',
  draco: '적염의 패왕 드라코 (제6관문 용암 화구 라이벌 소환사)',
  twins: '성광과 심연의 쌍둥이 (제7관문 황혼의 회랑 라이벌 소환사)',
  mercenary: '방랑 용병 루크 (국경 가도 정예 라이벌 소환사)',
};

const BOSS_LABELS = {
  dragon: '염제 바하무트 (화염 거대 보스 · UR)',
  surt: '잿빛 전쟁군주 수르트 (화염 거대 보스 · UR)',
  leviathan: '심연룡 레비아탄 (냉기 거대 보스 · UR)',
  skadi: '빙해의 여제 스카디 (냉기 거대 보스 · UR)',
  treant: '고대 세계수 (대지 거대 보스 · UR)',
  fenrir: '태고의 포식수 펜리르 (대지 거대 보스 · UR)',
  seraph: '대천사 미카엘 (성광 거대 보스 · UR)',
  sol: '태양성검 대단장 솔 (성광 거대 보스 · UR)',
  demon: '마왕 루시퍼 (어둠 거대 보스 · UR)',
  stag: '칠흑성좌의 신왕 (최종 보스 1·2페이즈 일식신황 · 어둠 UR)',
  stag_true: '칠흑성좌의 일식신황 (검은 촛불 최종 보스 각성 등장 일러스트 · 어둠 UR)',
};

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function safeCopyFileSync(src, dst) {
  const buf = fs.readFileSync(src);
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      fs.writeFileSync(dst, buf);
      return;
    } catch (err) {
      if (attempt === 7) throw err;
      const t = Date.now();
      while (Date.now() - t < 50) {}
    }
  }
}

function walkFiles(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkFiles(full, baseDir));
    } else if (ent.isFile()) {
      out.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return out.sort();
}

function parseGameMetadata() {
  const svgArtSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'art', 'svgArt.ts'), 'utf8');
  const charBlock = svgArtSrc.match(/const CHARACTER_FILES[\s\S]*?=\s*\{([\s\S]*?)\};/)?.[1] ?? '';
  const motifToSprite = {};
  for (const m of charBlock.matchAll(/([a-z0-9_]+)\s*:\s*'([a-z0-9_]+)'/g)) {
    motifToSprite[m[1]] = m[2];
  }

  const cardsSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'cards.ts'), 'utf8');
  const cardById = {};
  const spriteToCards = {};
  const rawBlocks = cardsSrc.split(/\n\s*\{\s*\n?\s*(?=id:\s*')/);
  for (const blk of rawBlocks.slice(1)) {
    const mId = blk.match(/id:\s*'([^']+)'/);
    const mName = blk.match(/name:\s*'([^']+)'/);
    const mEl = blk.match(/el:\s*'([^']+)'/);
    const mType = blk.match(/type:\s*'([^']+)'/);
    if (!mId || !mName || !mEl || !mType) continue;
    const mMotif = blk.match(/motif:\s*'([^']+)'/);
    const mRarity = blk.match(/rarity:\s*'([^']+)'/);
    const card = {
      id: mId[1],
      name: mName[1],
      el: mEl[1],
      type: mType[1],
      rarity: mRarity ? mRarity[1] : 'N',
      motif: mMotif ? mMotif[1] : '',
    };
    cardById[card.id] = card;
    if (card.type === 'creature' && card.motif) {
      const spriteKey = motifToSprite[card.motif] ?? card.motif;
      if (!spriteToCards[spriteKey]) spriteToCards[spriteKey] = [];
      spriteToCards[spriteKey].push(card);
    }
  }
  return { motifToSprite, cardById, spriteToCards };
}

function stripUnitVariant(stem) {
  let s = stem;
  if (s.endsWith('_moves')) s = s.slice(0, -'_moves'.length);
  if (s.endsWith('_call')) s = s.slice(0, -'_call'.length);
  if (s.endsWith('_alt')) s = s.slice(0, -'_alt'.length);
  if (/^(dragon|treant)_[123]$/.test(s)) s = s.replace(/_[123]$/, '');
  if (s === 'dragon_atk_down' || s === 'dragon_atk_down_s') s = 'dragon';
  if (s === 'stag_face' || s === 'stag_true') s = 'stag';
  return s;
}

function classifyAsset(relPath, meta) {
  if (relPath.startsWith('ui/icons/')) {
    const fileName = path.basename(relPath);
    const stem = path.basename(fileName, path.extname(fileName));
    return {
      category: '12_아이콘',
      subPath: `화면_UI_아이콘/${fileName}`,
      desc: stem.startsWith('boss_')
        ? `소환 보스 선택 전용 32×32 두상 아이콘 (${stem.replace(/^boss_/, '')})`
        : `메인·덱·소환·도감·조합 화면 도트 UI 아이콘 (${stem})`,
    };
  }
  const [folder, fileName] = relPath.split('/');
  const ext = path.extname(fileName);
  const stem = path.basename(fileName, ext);

  // 1) battle/* -> 촛불 사슴왕 전투 클립: stag_true_* 는 2페이즈 진신, 나머지(대기/공격/피격/분노/쓰러짐)는 1페이즈 -> 03_보스
  if (folder === 'battle') {
    const trueForm = stem.startsWith('stag_true');
    return {
      category: '03_보스',
      subPath: `${trueForm ? '촛불사슴왕_2페이즈_각성' : '촛불사슴왕_1페이즈_전투클립'}/${fileName}`,
      desc: trueForm
        ? `칠흑성좌의 신왕 2페이즈(일식신황) 전용 배틀 시트 (${stem})`
        : `칠흑성좌의 신왕 1페이즈 전투 클립 (${stem}${stem.endsWith('_lv') ? ' · 촛불 번호 레이어' : ''})`,
    };
  }

  // 2) boss/* -> 10대 거대 보스 팝아웃 일러스트 -> 03_보스
  if (folder === 'boss') {
    return {
      category: '03_보스',
      subPath: `거대일러_팝아웃/${fileName}`,
      desc: BOSS_LABELS[stem] ?? `거대 보스 (${stem})`,
    };
  }

  // 3) gear/* -> 주인공 모션(_moves, _win)은 01_주인공, 날개·왕관·바닥 소환진은 10_장비
  if (folder === 'gear') {
    if (stem.endsWith('_moves')) {
      const heroId = stem.replace(/_moves$/, '');
      return {
        category: '01_주인공',
        subPath: `전투모션_기본몸체/${fileName}`,
        desc: `${HERO_LABELS[heroId] ?? heroId} — 32프레임 주인공 기본 몸체 모션 시트`,
      };
    }
    if (stem.endsWith('_win')) {
      const heroId = stem.replace(/_win$/, '');
      return {
        category: '01_주인공',
        subPath: `전투모션_승리포즈/${fileName}`,
        desc: `${HERO_LABELS[heroId] ?? heroId} — 4프레임 주인공 승리 자세 시트 (640×96)`,
      };
    }
    if (stem === 'floor') {
      return {
        category: '10_장비',
        subPath: `바닥_소환진/${fileName}`,
        desc: '6속성 흑요석 룬 바닥 소환진 아틀라스',
      };
    }
    return {
      category: '10_장비',
      subPath: `날개_왕관_아틀라스/${fileName}`,
      desc: `${HERO_LABELS[stem] ?? stem} — 6속성 등 장식(날개) & 머리 장식(왕관) 아틀라스`,
    };
  }

  // 4) sprites/* & units/*
  if (folder === 'sprites' || folder === 'units') {
    if (folder === 'sprites' && stem.startsWith('ult_')) {
      const heroId = stem.slice('ult_'.length);
      if (heroId in HERO_LABELS) {
        return {
          category: '01_주인공',
          subPath: `결전기술_컷인/${fileName}`,
          desc: `${HERO_LABELS[heroId]} — 결전 기술 발동 상반신 컷인 (320×200)`,
        };
      }
    }
    if (stem === 'merchant' || stem === 'merchant_bust') {
      return {
        category: '15_etc',
        subPath: `NPC/${fileName}`,
        desc: stem === 'merchant_bust' ? '떠돌이 상인 32×32 상반신 대화 아이콘' : '떠돌이 상인 NPC 도트 스프라이트',
      };
    }
    const baseKey = stripUnitVariant(stem);

    if (baseKey in HERO_LABELS) {
      const subDir = folder === 'sprites' ? '스탠딩' : '전투유닛_및_미러전';
      return {
        category: '01_주인공',
        subPath: `${subDir}/${fileName}`,
        desc: `${HERO_LABELS[baseKey]} (${folder === 'sprites' ? '스탠딩' : stem.endsWith('_alt_moves') ? '미러전 32프레임 모션' : stem.endsWith('_alt') ? '미러전 상대 색상' : stem.endsWith('_moves') ? '32프레임 모션' : '전투 기본 시트'})`,
      };
    }

    if (baseKey in RIVAL_LABELS) {
      const subDir = folder === 'sprites' ? '스탠딩' : '전투모션';
      return {
        category: '02_라이벌_소환사',
        subPath: `${subDir}/${fileName}`,
        desc: `${RIVAL_LABELS[baseKey]} (${folder === 'sprites' ? '스탠딩' : stem.endsWith('_moves') ? '32프레임 모션' : '전투 기본 시트'})`,
      };
    }

    if (baseKey in BOSS_LABELS) {
      const subDir = folder === 'sprites' ? '스탠딩_초상화' : '전투모션';
      return {
        category: '03_보스',
        subPath: `${subDir}/${fileName}`,
        desc: `${BOSS_LABELS[baseKey]} (${folder === 'sprites' ? '스탠딩/초상화' : stem.endsWith('_call') ? '전투 예고 포효 시트' : stem.endsWith('_moves') ? '32프레임 거대 모션' : '전투 페이즈 시트'})`,
      };
    }

    const cards = meta.spriteToCards[baseKey] ?? [];
    const primaryCard = cards[0];
    if (!primaryCard) {
      throw new Error(`Unmapped creature sprite/unit key: "${baseKey}" (${relPath})`);
    }
    const cat = ELEMENT_TO_CATEGORY[primaryCard.el];
    const isNeutral = primaryCard.el === 'neutral';
    const subDir =
      folder === 'sprites'
        ? isNeutral
          ? '생물_토큰_스탠딩'
          : '생물_스탠딩'
        : isNeutral
          ? '생물_토큰_전투모션'
          : '생물_전투모션';
    const names = cards.map(c => `${c.name}(${c.id})`).join(', ');
    return {
      category: cat,
      subPath: `${subDir}/${fileName}`,
      desc: `${names} — ${folder === 'sprites' ? '스탠딩 도트' : stem.endsWith('_moves') ? '32프레임 전투 모션' : '전투 기본 시트'}`,
    };
  }

  // 5) cards/* -> 마법/함정/지형은 04~09 각 속성 폴더로, 뒷면 및 생물/보스 카드 배경 일러스트는 14_카드_카드일러스트로!
  if (folder === 'cards') {
    if (stem === 'back') {
      return {
        category: '14_카드_카드일러스트',
        subPath: `카드외형_뒷면_미발견_카드팩/${fileName}`,
        desc: '공용 카드 뒷면 일러스트',
      };
    }
    const card = meta.cardById[stem];
    if (!card) {
      throw new Error(`Unmapped card image: ${relPath}`);
    }
    if (card.type !== 'creature') {
      const cat = ELEMENT_TO_CATEGORY[card.el];
      const subDir = card.el === 'neutral' ? '마법_함정' : '마법_함정_지형';
      return {
        category: cat,
        subPath: `${subDir}/${fileName}`,
        desc: `[${TYPE_KR[card.type] ?? card.type}] ${card.name} (${card.id})`,
      };
    }
    const spriteKey = meta.motifToSprite[card.motif] ?? card.motif;
    const isBossCard = spriteKey in BOSS_LABELS;
    const groupDir = isBossCard ? '보스_UR' : ELEMENT_KR[card.el];
    return {
      category: '14_카드_카드일러스트',
      subPath: `생물_보스_카드배경_일러스트/${groupDir}/${fileName}`,
      desc: `[${isBossCard ? '보스 UR 카드 배경' : `${ELEMENT_KR[card.el]} 생물 카드 배경`}] ${card.name} (${card.id})`,
    };
  }

  // 6) fx/* -> 11_스킬_전투이펙트
  if (folder === 'fx') {
    return {
      category: '11_스킬_전투이펙트',
      subPath: `전투이펙트_FX/${fileName}`,
      desc: `전투 스킬/상태이상 이펙트 시트 (${stem})`,
    };
  }

  // 7) icons/* -> 12_아이콘
  if (folder === 'icons') {
    return {
      category: '12_아이콘',
      subPath: `스킬_스탯_속성_아이콘/${fileName}`,
      desc: `스킬/스탯/속성 픽셀 아이콘 (${stem})`,
    };
  }

  // 8) map/* -> 13_지도
  if (folder === 'map') {
    const subDir = stem.startsWith('stone_') ? '지역_봉인석' : '세계지도_지역';
    return {
      category: '13_지도',
      subPath: `${subDir}/${fileName}`,
      desc: stem.startsWith('stone_') ? `지역 봉인 비석 (${stem})` : `월드맵/지역 일러스트 (${stem})`,
    };
  }

  // 9) scenes/* -> 보스 전용 배경(b_*)은 03_보스, 나머지 속성 전장/로비 시설 배경은 15_etc
  if (folder === 'scenes') {
    if (stem.startsWith('b_')) {
      return {
        category: '03_보스',
        subPath: `보스전용_전장배경/${fileName}`,
        desc: `보스전 전용 배경 씬 (${stem})`,
      };
    }
    return {
      category: '15_etc',
      subPath: `전장_및_로비시설_배경/${fileName}`,
      desc: `전장 및 로비 시설 배경 씬 (${stem})`,
    };
  }

  // 10) ui/* -> 용도별로 장비/이펙트/아이콘/지도/카드외형/etc 정확히 분배
  if (folder === 'ui') {
    if (stem === 'gear') {
      return {
        category: '12_아이콘',
        subPath: `소울젬_메뉴아이콘/${fileName}`,
        desc: '설정 톱니바퀴 메뉴 아이콘',
      };
    }
    if (['ice', 'ward', 'rays', 'foe_candle'].includes(stem)) {
      return {
        category: '11_스킬_전투이펙트',
        subPath: `상태이상_필드오버레이/${fileName}`,
        desc: `전장 상태이상/함정/광원 오버레이 (${stem})`,
      };
    }
    if (stem.startsWith('fac_')) {
      return {
        category: '12_아이콘',
        subPath: `진영_종족_문장/${fileName}`,
        desc: `진영/종족 시너지 문장 (${stem})`,
      };
    }
    if (
      [
        'gem_on',
        'gem_off',
        'menu_boss',
        'menu_deck',
        'menu_elem',
        'menu_star',
        'bell',
        'daily_candle',
        'st_ad_badge',
        'icon_hard_candle',
        'chest_star',
        'summon_altar',
      ].includes(stem)
    ) {
      return {
        category: '12_아이콘',
        subPath: `소울젬_메뉴아이콘/${fileName}`,
        desc: `소울젬 및 로비·상점·월드맵 메뉴 픽셀 아이콘 (${stem})`,
      };
    }
    if (stem === 'tower') {
      return {
        category: '13_지도',
        subPath: `시련의탑/${fileName}`,
        desc: '시련의 탑(성좌의 탑) 일러스트',
      };
    }
    if (stem === 'unknown' || stem.startsWith('pack_')) {
      return {
        category: '14_카드_카드일러스트',
        subPath: `카드외형_뒷면_미발견_카드팩/${fileName}`,
        desc: stem === 'unknown' ? '미발견 도감 카드 일러스트' : `상점 소환 카드팩 표지 (${stem})`,
      };
    }
    if (stem.startsWith('shop_')) {
      return {
        category: '15_etc',
        subPath: `상점_상품일러스트/${fileName}`,
        desc: `상점 보석/골드/패스 상품 일러스트 (${stem})`,
      };
    }
    return {
      category: '15_etc',
      subPath: `전장타일_UI패널_버튼/${fileName}`,
      desc: `전장 쿼터뷰 타일 및 UI 프레임/버튼 (${stem})`,
    };
  }

  // 11) cine/* -> 15_etc
  if (folder === 'cine') {
    return {
      category: '15_etc',
      subPath: `시네마틱_영상/${fileName}`,
      desc: `소환/전설/조합 연출 영상 (${stem})`,
    };
  }

  // 12) bgm/* -> 15_etc
  if (folder === 'bgm') {
    return {
      category: '15_etc',
      subPath: `배경음악_BGM/${fileName}`,
      desc: `배경음악 트랙 (${stem})`,
    };
  }

  throw new Error(`Unhandled public/assets file: ${relPath}`);
}

function buildFullMapping() {
  const meta = parseGameMetadata();
  const publicFiles = walkFiles(PUBLIC_ASSETS_DIR);
  const entries = [];
  const seenCatalogPaths = new Map();

  for (const assetRel of publicFiles) {
    const info = classifyAsset(assetRel, meta);
    const catalogRel = `${info.category}/${info.subPath}`;
    if (seenCatalogPaths.has(catalogRel)) {
      throw new Error(`Catalog path collision: ${catalogRel} <- ${assetRel} vs ${seenCatalogPaths.get(catalogRel)}`);
    }
    seenCatalogPaths.set(catalogRel, assetRel);
    entries.push({
      category: info.category,
      catalogPath: catalogRel,
      assetPath: assetRel,
      desc: info.desc,
    });
  }
  entries.sort((a, b) => a.catalogPath.localeCompare(b.catalogPath, 'ko'));
  return entries;
}

function writeReadmesAndManifest(entries) {
  const byCategory = new Map(CATEGORY_ORDER.map(c => [c.dir, []]));
  for (const e of entries) {
    byCategory.get(e.category).push(e);
  }

  const rootLines = [
    '# CARD ROAD 에셋 분류 카탈로그 (`art_catalog`)',
    '',
    '게임 내 모든 런타임 에셋(`public/assets/`)을 직관적으로 확인·수정할 수 있도록 **15개 카테고리 폴더**로 1:1 매핑한 작업용 카탈로그입니다.',
    '',
    '## 동기화 명령어',
    '- **수정한 에셋을 실제 게임(`public/assets/`)에 반영**: `npm run art:apply`',
    '- **실시간 자동 반영 감시 모드 (저장 즉시 게임 반영)**: `npm run art:watch`',
    '- **게임(`public/assets/`)의 최신 에셋을 카탈로그로 다시 내보내기**: `npm run art:export`',
    '',
    '## 폴더 구성 요약',
    '',
    '| 폴더 | 설명 | 파일 수 |',
    '| :--- | :--- | :---: |',
  ];

  for (const cat of CATEGORY_ORDER) {
    const list = byCategory.get(cat.dir) ?? [];
    rootLines.push(`| \`${cat.dir}/\` | ${cat.title} | ${list.length}개 |`);

    const catDir = path.join(CATALOG_DIR, cat.dir);
    fs.mkdirSync(catDir, { recursive: true });
    const catLines = [
      `# ${cat.dir} — ${cat.title}`,
      '',
      `총 **${list.length}개** 파일이 포함되어 있습니다. 이 폴더 안의 이미지를 동일 파일명·해상도 규격으로 덮어쓴 뒤 \`npm run art:apply\`를 실행하면 실제 게임(\`public/assets/\`)에 즉시 반영됩니다.`,
      '',
    ];
    if (cat.dir === '02_라이벌_소환사') {
      catLines.push(
        '> 참고: 제2관문 **에린**(`erin`)과 제3관문 **클로에**(`chloe`)는 보스 클리어 후 아군 플레이어블 주인공으로 합류하므로 `01_주인공/` 폴더에 통합되어 있습니다.',
        ''
      );
    }
    catLines.push('| 카탈로그 내 경로 | 설명 (카드/캐릭터명) | 실제 런타임 경로 (`public/assets/`) |', '| :--- | :--- | :--- |');
    for (const item of list) {
      const innerRel = item.catalogPath.slice(cat.dir.length + 1);
      catLines.push(`| \`${innerRel}\` | ${item.desc} | \`public/assets/${item.assetPath}\` |`);
    }
    fs.writeFileSync(path.join(catDir, 'README.md'), catLines.join('\n') + '\n', 'utf8');
  }

  rootLines.push('', `**총 관리 에셋 수**: **${entries.length}개** (누락 0개 · 중복 0개 1:1 매핑)`);
  fs.writeFileSync(path.join(CATALOG_DIR, 'README.md'), rootLines.join('\n') + '\n', 'utf8');

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalFiles: entries.length,
    entries: entries.map(e => ({
      category: e.category,
      catalogPath: e.catalogPath,
      assetPath: e.assetPath,
      desc: e.desc,
      sha256: sha256File(path.join(PUBLIC_ASSETS_DIR, e.assetPath)),
    })),
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

function exportFromPublic() {
  const entries = buildFullMapping();
  let copied = 0;
  let unchanged = 0;

  for (const e of entries) {
    const src = path.join(PUBLIC_ASSETS_DIR, e.assetPath);
    const dst = path.join(CATALOG_DIR, e.catalogPath);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (fs.existsSync(dst) && sha256File(src) === sha256File(dst)) {
      unchanged++;
      continue;
    }
    safeCopyFileSync(src, dst);
    copied++;
  }

  writeReadmesAndManifest(entries);
  console.log(`[art:export] 완료! 총 ${entries.length}개 에셋 1:1 분류 (신규/갱신 복사: ${copied}개, 변경 없음: ${unchanged}개)`);
}

function applyToPublic() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error('art_catalog/catalog-manifest.json 이 없습니다. 먼저 npm run art:export 를 실행해 주세요.');
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  let updated = 0;
  let missing = 0;

  for (const e of manifest.entries) {
    const src = path.join(CATALOG_DIR, e.catalogPath);
    const dst = path.join(PUBLIC_ASSETS_DIR, e.assetPath);
    if (!fs.existsSync(src)) {
      missing++;
      console.warn(`[경고] 카탈로그 파일 없음 (건너뜀): ${e.catalogPath}`);
      continue;
    }
    const srcHash = sha256File(src);
    const dstHash = fs.existsSync(dst) ? sha256File(dst) : '';
    if (srcHash !== dstHash) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      safeCopyFileSync(src, dst);
      e.sha256 = srcHash;
      updated++;
      console.log(`[반영됨] ${e.catalogPath} -> public/assets/${e.assetPath}`);
    }
  }

  if (updated > 0) {
    manifest.generatedAt = new Date().toISOString();
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }
  console.log(`[art:apply] 완료! 변경 반영: ${updated}개 (전체 ${manifest.entries.length}개 중 누락 ${missing}개)`);
}

function watchCatalog() {
  if (!fs.existsSync(MANIFEST_PATH)) exportFromPublic();
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const byCatalog = new Map(manifest.entries.map(e => [e.catalogPath, e.assetPath]));
  console.log(`[art:watch] art_catalog 실시간 감시 시작 (${byCatalog.size}개 매핑)... 종료하려면 Ctrl+C`);

  const timers = new Map();
  fs.watch(CATALOG_DIR, { recursive: true }, (_event, rawName) => {
    if (!rawName) return;
    const rel = rawName.toString().replace(/\\/g, '/');
    const assetRel = byCatalog.get(rel);
    if (!assetRel) return;
    clearTimeout(timers.get(rel));
    timers.set(
      rel,
      setTimeout(() => {
        const src = path.join(CATALOG_DIR, rel);
        const dst = path.join(PUBLIC_ASSETS_DIR, assetRel);
        if (!fs.existsSync(src)) return;
        try {
          if (!fs.existsSync(dst) || sha256File(src) !== sha256File(dst)) {
            safeCopyFileSync(src, dst);
            console.log(`[실시간 반영] ${rel} -> public/assets/${assetRel}`);
          }
        } catch (err) {
          console.error(`[동기화 오류] ${rel}:`, err.message);
        }
      }, 120)
    );
  });
}

const mode = process.argv[2] ?? '--from-public';
if (mode === '--from-public' || mode === 'export') {
  exportFromPublic();
} else if (mode === '--to-public' || mode === 'apply') {
  applyToPublic();
} else if (mode === '--watch' || mode === 'watch') {
  watchCatalog();
} else {
  console.error(`알 수 없는 옵션: ${mode} (--from-public | --to-public | --watch)`);
  process.exit(1);
}
