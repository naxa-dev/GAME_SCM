import type { StoryChapterDef } from '../types';

/**
 * Story Chronicle Expansion Architecture:
 * Follows neutral tactician Roan's starting march from Border Village, rescuing the five elemental
 * companions across free-order sanctuaries, sealing the Stag King, and reaching the Black Candle True Ending.
 */
export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    id: 'ch1_border_departure',
    chapterNo: 1,
    roman: 'CHAPTER I',
    title: '제1장 · 잿빛 지휘관의 출정',
    kicker: '검은 밀랍 안개와 무속성 전술가의 첫걸음',
    status: 'unlocked',
    bannerElement: 'neutral',
    featuredMotif: 'master_roan',
    synopsis: '다섯 속성의 카드가 검은 밀랍에 굳어 버린 밤, 잿빛 전술가 로안이 홀로 국경 마을의 성문을 열고 카드 로드로 나아가요.',
    loreParagraphs: [
      '연대기는 천 년 전 다섯 수호자가 재앙 「칠흑성좌의 신왕」, 여섯 날개에 일식 왕관을 쓴 별하늘의 왕을 성좌에 가뒀다고 적어요. 그 봉인에 금이 가자, 속성 소환사들의 카드가 검은 밀랍에 굳어 버렸어요.',
      '십 년 전 적염의 소환사 이리스는 대성당 장부를 들고 홀로 성좌로 떠나 돌아오지 못했어요. 국경 마을은 그 이유를 아직 아무에게도 말하지 않았어요.',
      '속성의 족쇄에 묶이지 않는 무속성 전술 카드를 지닌 방랑 지휘관 로안은 백전노장 발렌 대장의 시험을 통과하고 다섯 성역으로 향하는 자유 진격로를 열어요.',
    ],
    episodes: [
      {
        id: 'ep1_1',
        epNo: 1,
        title: '국경 마을의 전열 시험',
        subtitle: '잿빛 전술가 로안과 백전노장 발렌의 검증',
        bossName: '백전노장 대장 발렌',
        el: 'neutral',
        dialoguePreview: [
          { speaker: '로안', line: '속성 카드가 얼어붙었다면 진형과 기동으로 길을 열겠어요. 앞줄 방진, 전진!' },
          { speaker: '발렌', line: '훌륭한 지휘다! 다섯 성역으로 향하는 성문을 모두 열어 주마!' },
        ],
        rewardPreview: '300 G · 백전노장 대장(희귀)',
      },
      {
        id: 'ep1_2',
        epNo: 2,
        title: '신록을 되찾은 숲의 맹약',
        subtitle: '오염된 고대 세계수 정화와 조련사 에린의 합류',
        bossName: '오염된 고대 세계수',
        el: 'forest',
        dialoguePreview: [
          { speaker: '에린', line: '세계수님을 구해 준 당신의 지휘라면 믿을 수 있어요, 로안! 저도 함께 싸울게요!' },
          { speaker: '로안', line: '든든해요, 에린. 숲의 생명력이 우리 전열에 큰 힘이 될 거예요.' },
        ],
        rewardPreview: '에린 합류 · 고대 세계수(희귀)',
      },
      {
        id: 'ep1_3',
        epNo: 3,
        title: '만년설 해구를 여는 해류',
        subtitle: '심연룡 레비아탄 진정과 마도사 클로에의 합류',
        bossName: '격류의 심연룡 레비아탄',
        el: 'water',
        dialoguePreview: [
          { speaker: '클로에', line: '요새에만 머물던 시대는 끝났어요. 이제 제 빙결 마도도 로안 님과 함께 흐르겠어요!' },
          { speaker: '로안', line: '환영해요, 클로에. 적의 진형을 뒤흔드는 해류를 부탁할게요.' },
        ],
        rewardPreview: '클로에 합류 · 심연룡 레비아탄(희귀)',
      },
    ],
  },
  {
    id: 'ch2_elemental_oaths',
    chapterNo: 2,
    roman: 'CHAPTER II',
    title: '제2장 · 다섯 성역과 동료들의 해방',
    kicker: '화구·대성당·계곡의 진실과 여섯 소환사의 결집',
    status: 'unlocked',
    bannerElement: 'fire',
    featuredMotif: 'dragon',
    synopsis: '용암 화구의 카인, 백은 대성당의 세라, 망자의 계곡의 녹스를 검은 밀랍 저주에서 해방하고 다섯 수호자의 힘을 하나로 모아요.',
    loreParagraphs: [
      '스승 이리스의 발자취를 쫓아 화구를 오르던 카인, 순례자 공물의 거짓 평화에 맞선 세라, 루시퍼의 천 년 속죄를 마주한 녹스가 차례로 밀랍 봉인을 깨고 로안의 깃발 아래 합류해요.',
    ],
    episodes: [],
  },
  {
    id: 'ch3_constellation_seal',
    chapterNo: 3,
    roman: 'CHAPTER III',
    title: '제3장 · 영혼의 성좌와 첫 번째 봉인',
    kicker: '만 개의 촛불 왕좌와 별하늘로 돌아간 넋',
    status: 'locked',
    bannerElement: 'dark',
    featuredMotif: 'stag',
    synopsis: '다섯 성역을 모두 정화하고 열린 영혼의 성좌에서 천 년의 재앙 칠흑성좌의 신왕을 꺾어 빼앗긴 소환사들의 영혼을 해방해요.',
    loreParagraphs: [
      '수천 개의 영혼 촛불이 밤하늘의 별빛으로 돌아가며 첫 번째 봉인이 완성되지만, 성좌 가장 깊은 곳에는 아직 꺼지지 않은 검은 심지가 남아 있었어요.',
    ],
    episodes: [],
  },
  {
    id: 'ch4_black_candle_dawn',
    chapterNo: 4,
    roman: 'CHAPTER IV',
    title: '제4장 · 검은 촛불과 새벽의 여섯 별',
    kicker: '검은 촛불 재봉인 사건과 진 엔딩',
    status: 'locked',
    bannerElement: 'light',
    featuredMotif: 'seraph',
    synopsis: '일곱 지역에서 일제히 다시 타오른 검은 촛불을 넘어, 로안과 다섯 동료가 성좌의 진신을 완전히 봉인하고 새벽을 여는 진 엔딩을 맞이해요.',
    loreParagraphs: [
      '여섯 속성의 별빛이 하나로 맞물릴 때 천 년 동안 이어진 공물과 속죄의 굴레가 영원히 끊어지고, 카드 로드 위에 새로운 새벽이 밝아 와요.',
    ],
    episodes: [],
  },
];
