import type { StoryChapterDef } from '../types';

/**
 * Story Chronicle Expansion Architecture (v2.0+):
 * Structured dark-fantasy narrative chapters ready for episodic scripted boss duels & cutscenes.
 */
export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    id: 'ch1_abyss_prologue',
    chapterNo: 1,
    roman: 'CHAPTER I',
    title: '제1장 · 심연의 서막',
    kicker: '촛불 성좌와 세 소환사의 서약',
    status: 'coming_soon',
    bannerElement: 'dark',
    featuredMotif: 'master_nox',
    synopsis: '패배한 소환사들의 영혼을 뿔의 촛불로 삼키는 사슴왕의 봉인이 흔들리기 시작합니다.',
    loreParagraphs: [
      '천 년 전, 여섯 속성의 소울 카드로 대륙의 전란을 잠재운 고대 성좌가 무너진 밤 — 망자의 계곡 너머에서 만 개의 영혼 촛불이 다시 타오르기 시작했습니다.',
      '적염의 검사 카인, 성광의 사제 세라, 그리고 심연의 소환사 녹스는 각기 다른 금서와 카드를 손에 쥔 채 카드 로드(CARD ROAD)의 첫 번째 관문으로 발을 내딛습니다.',
    ],
    episodes: [
      {
        id: 'ep1_1',
        epNo: 1,
        title: '잿불이 피어나는 훈련장',
        subtitle: '적염의 검과 첫 소울 카드의 각성',
        bossName: '견습 기사 레온',
        el: 'fire',
        dialoguePreview: [
          { speaker: '카인', line: '카드에 봉인된 불꽃이 깨어난다... 앞열을 비우지 마라!' },
          { speaker: '레온', line: '왕국 기사단의 전열 방패를 뚫을 수 있다면 지나가 보시지!' },
        ],
        rewardPreview: '150 G · 불꽃 임프(고급)',
      },
      {
        id: 'ep1_2',
        epNo: 2,
        title: '속삭이는 포자의 수림',
        subtitle: '자라나는 세계수의 뿌리와 맹독 안개',
        bossName: '숲의 파수꾼 에린',
        el: 'forest',
        dialoguePreview: [
          { speaker: '세라', line: '숲의 정령들이 상처 입어 사나워졌어요. 성광의 장막으로 감싸겠어요.' },
          { speaker: '에린', line: '이 숲에 발을 들인 자는 가시 덩굴의 심판을 피할 수 없다.' },
        ],
        rewardPreview: '200 G · 새싹 정령(희귀)',
      },
      {
        id: 'ep1_3',
        epNo: 3,
        title: '꺼지지 않는 첫 번째 촛불',
        subtitle: '망자의 계곡에서 마주친 사슴왕의 그림자',
        bossName: '사령술사 모건',
        el: 'dark',
        dialoguePreview: [
          { speaker: '녹스', line: '죽음은 끝이 아니라 제물일 뿐... 백골들이여, 내 부름에 답하라.' },
          { speaker: '모건', line: '사슴왕 폐하의 성좌에 바칠 새로운 영혼이 제 발로 찾아왔군!' },
        ],
        rewardPreview: '300 G · 진홍의 뱀파이어(희귀)',
      },
    ],
  },
  {
    id: 'ch2_crimson_crater',
    chapterNo: 2,
    roman: 'CHAPTER II',
    title: '제2장 · 잿더미의 용왕',
    kicker: '용암 화구와 염제 바하무트의 각성',
    status: 'locked',
    bannerElement: 'fire',
    featuredMotif: 'dragon',
    synopsis: '불사조의 잿더미 위에서 고대 용왕 바하무트와 적염의 패왕 드라코가 격돌합니다.',
    loreParagraphs: [
      '용의 갈비뼈가 솟아오른 분화구 깊은 곳, 잠들어 있던 염제 바하무트의 비늘에 다시 용암이 흐르기 시작합니다.',
    ],
    episodes: [],
  },
  {
    id: 'ch3_tidal_cathedral',
    chapterNo: 3,
    roman: 'CHAPTER III',
    title: '제3장 · 해일과 영혼의 성좌',
    kicker: '심연룡 레비아탄과 만 개의 촛불 왕좌',
    status: 'locked',
    bannerElement: 'water',
    featuredMotif: 'leviathan',
    synopsis: '전열과 후열을 뒤집는 심해의 해일을 넘어 최종관문 영혼의 성좌로 진격합니다.',
    loreParagraphs: [
      '심해 도시의 해일과 백은 대성당의 거울을 모두 돌파한 소환사만이 촛불 사슴왕의 본모습과 마주할 수 있습니다.',
    ],
    episodes: [],
  },
];
