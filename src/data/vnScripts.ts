import type { MasterDef, SaveData } from '../types';
import { isHeroOpen } from './heroes';
import { getMidScene, MID_SCENES } from './midScenes';

export type VnEmotion = 'normal' | 'angry' | 'shock' | 'smile' | 'dark';
export type VnPos = 'left' | 'center' | 'right';

export interface VnActor {
  pos: VnPos;
  sprite: string;
  name: string;
  emotion?: VnEmotion;
  isBoss?: boolean;
  flip?: boolean;
}

export interface VnLine {
  bg: string;
  actors: VnActor[];
  speakerSlot: VnPos | 'narrator' | 'all';
  speakerName: string;
  speakerTitle?: string;
  text: string;
  fx?: 'shake' | 'flash' | 'bossEntrance';
  /** Included when `save` is omitted or when `isHeroOpen(save, requiresHero)` is true. */
  requiresHero?: MasterDef['id'];
  /** Included only when `save` is provided and `!isHeroOpen(save, onlyIfHeroLocked)`. */
  onlyIfHeroLocked?: MasterDef['id'];
}

export interface VnScript {
  id: string;
  title: string;
  chapterLabel: string;
  lines: VnLine[];
}

export const VN_SCRIPTS: Record<string, VnScript> = {
  // ===================== PROLOGUE =====================
  prologue: {
    id: 'prologue',
    title: '꺼지지 않는 촛불',
    chapterLabel: '서막',
    lines: [
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '연대기에는 이렇게 적혀 있다. 천 년 전, 다섯 수호자가 재앙 「촛불 사슴왕」을 영혼의 성좌에 가두었노라고. 그 봉인에 지금, 금이 가고 있다.',
        fx: 'flash',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true }],
        speakerSlot: 'center',
        speakerName: '촛불 사슴왕',
        speakerTitle: '천년의 봉인 군주',
        text: '재앙이라… 너희는 그렇게 적었지. 누가 먼저 길을 막았는지는 지우고. 이제 다섯 수호자의 심장마다 내 검은 밀랍이 차올랐다. 속성에 기댄 카드는 모두 굳어 버렸지.',
        fx: 'shake',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '국경 마을 코앞까지 검은 밀랍 안개가 밀려왔네, 로안. 수림·만년설·화구·대성당·계곡, 다섯 성역의 소환사들과도 모두 연락이 끊겼어.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '밀랍은 수호자의 힘에만 들러붙어요. 어느 수호자에게도 빚지지 않은 제 무속성 카드는 굳지 않았어요. 진형과 기동만 살아 있다면 길은 열 수 있어요.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '각 성역의 태고 수호자를 정화하면 그 땅에 묶인 소환사들의 밀랍 봉인도 풀릴 걸세. 하지만 먼저 이 국경 마을의 훈련 관문부터 통과해야 하네.',
      },
      {
        bg: 'neutral',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '좋아요. 다섯 성역에 흩어진 동료들을 모두 구해 내고 영혼의 성좌까지 진격하겠어요. 카드 로드, 출정합니다!',
      },
    ],
  },

  // ===================== REGION 1: BORDER VILLAGE =====================
  border_1_pre: {
    id: 'border_1_pre',
    title: '국경 마을 도착',
    chapterLabel: '국경 마을 1관문',
    lines: [
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'mercenary', name: '루크', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '수련 검객 루크',
        speakerTitle: '국경 자경단',
        text: '카드 로드로 떠나시는 로안 지휘관님이시군요! 발렌 대장님이 먼저 앞줄을 지키는 기초 전열부터 확인하라고 하셨어요!',
      },
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'mercenary', name: '루크', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '기꺼이 상대할게요. 앞줄에 생물을 세워 지휘관을 호위하고, 다음 차례에 진형을 갖춰 반격합니다!',
      },
    ],
  },
  border_2_pre: {
    id: 'border_2_pre',
    title: '화살을 피하는 발걸음',
    chapterLabel: '국경 마을 2관문',
    lines: [
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'archer', name: '린', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '순찰 사수 린',
        speakerTitle: '국경 순찰대',
        text: '원거리 사수는 앞줄 너머 뒷줄까지 노릴 수 있어요! 제 화살망을 어떻게 뚫으실지 보여 주세요!',
      },
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'archer', name: '린', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '차례마다 한 번 쓸 수 있는 자리 이동으로 사선을 비틀고 돌격 각을 만들면 충분해요!',
      },
    ],
  },
  border_3_pre: {
    id: 'border_3_pre',
    title: '지휘관의 기술과 마법',
    chapterLabel: '국경 마을 3관문',
    lines: [
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'cleric', name: '이안', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성소 수습생 이안',
        speakerTitle: '국경 구호소',
        text: '보호막과 치유로 버티는 전열은 평범한 공격만으론 쉽게 무너지지 않아요!',
      },
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'cleric', name: '이안', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '그럴 때일수록 주인공 기술과 전술 마법을 엮어 한 점에 화력을 집중해야죠!',
      },
    ],
  },
  border_4_pre: {
    id: 'border_4_pre',
    title: '상급 기사의 강림',
    chapterLabel: '국경 마을 4관문, 정예',
    lines: [
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'knight', name: '변경 수비 조장', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '변경 수비 조장',
        speakerTitle: '국경 중갑대',
        text: '성문 밖 괴수들은 하급 병사만으론 막을 수 없다! 제물을 바쳐 상급 전력을 부르는 지휘를 보여 봐라!',
      },
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'knight', name: '변경 수비 조장', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '전열에서 역할을 마친 병사를 제물로 삼아 Lv.2 정예 전력을 불러내 돌파하겠어요!',
      },
    ],
  },
  border_5_pre: {
    id: 'border_5_pre',
    title: '백전노장의 최종 시험',
    chapterLabel: '국경 마을 마지막 관문',
    lines: [
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '성문 너머부터는 사슴왕의 저주에 잠식된 다섯 성역이다. 어설픈 각오라면 여기서 내가 직접 돌려보내겠다!',
        fx: 'bossEntrance',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '십 년 전 적염의 소환사 이리스가 대성당 장부를 쥐고 와서 그랬지. 이건 봉인이 아니라 먹이라고. 그러고는 홀로 이 문을 넘어 돌아오지 못했다. 이제 그 제자 카인마저 화구로 홀로 들어갔어.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '더는 누구도 홀로 스러지게 두지 않겠어요. 제 전술 카드로 자격을 증명할게요, 발렌 대장님!',
      },
    ],
  },
  border_5_post: {
    id: 'border_5_post',
    title: '열리는 다섯 갈래의 카드 로드',
    chapterLabel: '국경 마을을 지나며',
    lines: [
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '흠잡을 데 없는 지휘였다, 로안! 이제 고대 수림, 용암 화구, 만년설 요새, 백은 대성당, 망자의 계곡… 다섯 성역으로 향하는 성문을 모두 열겠다!',
        fx: 'flash',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '고대 수림엔 에린, 만년설 요새엔 클로에, 용암 화구엔 카인, 백은 대성당엔 세라, 망자의 계곡엔 녹스가 있다네. 수호자를 정화하면 그들도 네 든든한 동료가 될 거야.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '어느 길로 가든 끝은 성좌로 이어지겠죠. 하나씩 전부 정화하고, 반드시 동료들과 함께 돌아오겠어요!',
      },
    ],
  },

  // ===================== REGION 2: ANCIENT FOREST (ERIN JOINS!) =====================
  forest_1_pre: {
    id: 'forest_1_pre',
    title: '검은 수액이 흐르는 고대 수림',
    chapterLabel: '고대 수림 1관문',
    lines: [
      {
        bg: 'forest',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'shock' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '고목들의 수액이 검게 탁해져 있어요… 사슴왕의 밀랍 안개가 고대 수림 깊숙이 스며든 모양이군요.',
      },
      {
        bg: 'forest',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '그래도 숲은 아직 숨 쉬고 있어요. 앞줄이 버텨 준다면 길은 열려요.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '상처 입은 숲의 정령들도 아직 버티고 있어요. 제 기도로 전열을 함께 감쌀게요, 로안 님!',
        requiresHero: 'sera',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '독포자 괴물들이 세계수 뿌리를 완전히 삼키기 전에 단숨에 길을 뚫자고!',
        requiresHero: 'kain',
      },
    ],
  },
  forest_5_pre: {
    id: 'forest_5_pre',
    title: '숲지기 에린의 경계',
    chapterLabel: '고대 수림 5관문, 정예',
    lines: [
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '숲지기 에린',
        speakerTitle: '수림의 수호 사수',
        text: '더는 한 발짝도 못 지나가! 은빛 로브를 입은 자들이 다녀간 뒤로 세계수님의 뿌리가 미쳐 날뛰고, 내 숲 카드들까지 반쯤 굳어 버렸단 말이야!',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '은빛 로브를 입은 자들이요? 당신이 발렌 대장님이 말한 에린이군요. 우리는 세계수를 해치러 온 게 아니라 정화하러 왔어요!',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'shock' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '대성당의 심문관들이 숲에까지 손을 댔다니… 에린, 먼저 진정시키고 자초지종을 듣겠어요!',
        requiresHero: 'sera',
      },
    ],
  },
  forest_10_pre: {
    id: 'forest_10_pre',
    title: '황혼의 추격자, 쌍둥이 등장',
    chapterLabel: '고대 수림 10관문, 정예',
    lines: [
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '대성당 집행관',
        text: '봉인석에서 손 떼라, 방랑 지휘관. 수호자가 밀랍을 품고 있어야 사슴이 잠든다. 꺼내면 깨어난다.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '성광과 어둠을 함께 다루는 대성당 집행관… 에린이 본 은빛 로브가 당신들이군요. 수호자를 썩게 두는 게 봉인이라고요?',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'angry' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '썩어 가는 봉인을 질서라 부르다니 가소롭군. 비켜라!',
        requiresHero: 'nox',
      },
    ],
  },
  forest_15_pre: {
    id: 'forest_15_pre',
    title: '울부짖는 고대 세계수',
    chapterLabel: '고대 수림 마지막 관문',
    lines: [
      {
        bg: 'b_treant',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '오염된 고대 세계수',
        speakerTitle: '대지의 태고 수호자',
        text: '크오오오…! 뿌리 끝에 맺힌 검은 밀랍이… 숲의 모든 숨결을 독으로 바꾼다…!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_treant',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'center', sprite: 'erin', name: '에린', emotion: 'angry' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '조금만 버텨 주세요, 세계수님! 뿌리에 박힌 검은 촛불의 저주만 정확히 도려내고 신록의 숲을 되찾겠어요!',
      },
    ],
  },
  forest_15_post: {
    id: 'forest_15_post',
    title: '되살아난 신록의 맹약',
    chapterLabel: '고대 수림에 돌아온 평화',
    lines: [
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'shock' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '고대숲의 조련사 에린',
        speakerTitle: '신록과 야수의 교감자',
        text: '검은 수액이 맑은 이슬로 돌아오고 있어요… 정말로 세계수님을 정화해 냈군요!',
        fx: 'flash',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '고대 세계수',
        speakerTitle: '정화된 대지 수호자',
        text: '고맙구나, 잿빛 지휘관이여. 내 영혼을 소울 카드에 담아 너희의 방패가 되리라. 부디 대륙을 덮은 어둠을 모두 걷어 다오.',
      },
      {
        bg: 'b_treant',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '고대 세계수',
        text: '그 사슴은 본래 밤마다 이 숲에 와, 죽은 짐승들의 넋을 별로 데려가던 아이였단다. 무엇이 그 아이를 저리 무겁게 만들었을꼬.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '고대 세계수',
        speakerTitle: '고대 수림의 수호자',
        text: '그 붉은 검이로구나. 십 년 전 같은 검을 든 소환사가 내 그늘에서 쉬어 갔지. 사슴왕에게 간다며 환하게 웃던 아이였다.',
        requiresHero: 'kain',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님이에요. 웃으면서 가셨다니 정말 스승님답네요. 그 길, 제가 끝까지 이어 갈게요.',
        requiresHero: 'kain',
      },
      {
        bg: 'forest',
        actors: [{ pos: 'center', sprite: 'erin', name: '에린', emotion: 'shock' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '세계수의 푸른 숨결이 숲을 감싸자, 에린의 카드집을 짓누르던 검은 밀랍이 봄눈처럼 녹아내리며 신록의 야수들이 눈을 떴다. 다만 녹은 밀랍은 사라지지 않고, 아무도 모르게 땅 밑 제단으로 스며들었다.',
        fx: 'flash',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '세계수님을 구해 준 당신의 지휘라면 끝까지 믿을 수 있어요, 로안! 이제부터 저와 숲의 아이들도 당신의 여정에 함께할게요!',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '환영해요, 에린. 이제 이 숲도 혼자 버티지 않아도 돼요.',
      },
    ],
  },

  // ===================== REGION 3: LAVA CRATER (KAIN JOINS!) =====================
  fire_1_pre: {
    id: 'fire_1_pre',
    title: '끓어오르는 용암 화구',
    chapterLabel: '용암 화구 1관문',
    lines: [
      {
        bg: 'fire',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'shock' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '숨이 막힐 듯한 열기인데… 정상의 검은 불길은 이상하게 차가워 보여요. 불이 울고 있는 것 같아요.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '비켜라, 밀랍 따위가 내 카드집을 반쯤 굳혔다고 멈출 줄 알았나! 스승님이 지나간 이 화구를 내가 두고 돌아설 순 없어!',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '당신이 발렌 대장님이 걱정하던 카인이군요. 봉인된 카드로 무리하지 말고 내 전열과 보조를 맞춰요. 바하무트까지 함께 길을 뚫죠!',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '과열된 화산 지대일수록 제 냉기 해류가 돌파구를 여는 데 큰 도움이 될 거예요.',
        requiresHero: 'chloe',
      },
    ],
  },
  fire_5_pre: {
    id: 'fire_5_pre',
    title: '화염 수련사 레온의 도전',
    chapterLabel: '용암 화구 5관문, 정예',
    lines: [
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'leon', name: '레온', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '화염 수련사 레온',
        speakerTitle: '홍련 검문 수제자',
        text: '카인 선배님, 그리고 국경의 지휘관님?! 화구 정상엔 패왕 드라코가 바하무트님의 분노를 부추기고 있습니다. 그 불꽃이 무뎌지지 않았는지 확인하겠습니다!',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'leon', name: '레온', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '좋아, 레온! 로안의 진형 지휘와 내 검이 만나 얼마나 날카로워졌는지 직접 몸으로 느껴 봐라!',
      },
    ],
  },
  fire_10_pre: {
    id: 'fire_10_pre',
    title: '패왕 드라코의 야망',
    chapterLabel: '용암 화구 10관문, 정예',
    lines: [
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'draco', name: '드라코', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '적염의 패왕 드라코',
        speakerTitle: '화구 정복자',
        text: '대성당 놈들이 꽂아 둔 검은 초 덕분에 바하무트는 사상 최강이 됐다! 그 힘을 빼앗게 두지 않겠다!',
        fx: 'shake',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'draco', name: '드라코', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '수호자를 고통 속에 몰아넣는 힘은 패도가 아니라 폭주일 뿐이에요! 드라코를 꺾고 용왕을 되돌려 놓겠어요!',
      },
    ],
  },
  fire_15_pre: {
    id: 'fire_15_pre',
    title: '적염 용왕 바하무트 강림',
    chapterLabel: '용암 화구 마지막 관문',
    lines: [
      {
        bg: 'b_dragon',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '폭주한 염제 바하무트',
        speakerTitle: '화염의 태고 수호자',
        text: '크아아아아! 내 비늘 아래 타오르는 검은 불꽃을 잠재울 수 있겠느냐, 인간들이여!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_dragon',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '용왕의 심장을 좀먹는 검은 불씨만 베어 내면 돼! 로안, 정면으로 돌파하자!',
      },
    ],
  },
  fire_15_post: {
    id: 'fire_15_post',
    title: '홍련의 맹세',
    chapterLabel: '용암 화구에 돌아온 평화',
    lines: [
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '염제 바하무트',
        speakerTitle: '정화된 화염 수호자',
        text: '통쾌한 지휘와 일격이었다! 이제 내 진정한 홍련의 숨결을 너희 카드 덱에 맡기마!',
        fx: 'flash',
      },
      {
        bg: 'b_dragon',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' }, { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '염제 바하무트',
        text: '헌데 이상하지. 내 비늘 밑의 밀랍엔 목소리가 있었다. 집에 가고 싶다고… 밤새 울더구나.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '염제 바하무트',
        speakerTitle: '용암 화구의 수호자',
        text: '그리고 붉은 검의 청년이여, 네 불씨는 참 낯이 익구나. 옛적 이리스라는 소환사가 내게 불 다루는 법을 배워 갔었지. 네 불은 그 아이를 꼭 닮았다.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님의 불을 닮았다니… 그보다 더 큰 칭찬은 없네요, 바하무트님.',
      },
      {
        bg: 'fire',
        actors: [{ pos: 'center', sprite: 'kain', name: '카인', emotion: 'shock' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '바하무트의 정화된 불꽃이 공명하자, 카인의 검집과 적염 카드를 옥죄던 검은 밀랍이 불티가 되어 흩어졌다. 그 재는 바람을 타지 않고, 땅 밑 제단으로 가라앉았다.',
        fx: 'flash',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '혼자 앞만 보고 달렸다면 여기까지 못 왔을 거야, 로안. 스승님이 향했던 성좌 끝까지… 이제 내 적염의 검도 네 지휘 아래 함께 간다!',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '든든해요, 카인. 이제부턴 혼자 앞만 보고 달리지 않아도 돼요.',
      },
    ],
  },

  // ===================== REGION 4: GLACIER FORTRESS (CHLOE JOINS!) =====================
  water_1_pre: {
    id: 'water_1_pre',
    title: '만년설 요새의 서리 성벽',
    chapterLabel: '만년설 요새 1관문',
    lines: [
      {
        bg: 'water',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'shock' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '성벽 전체가 푸른 만년빙에 갇혀 버렸군요… 숨결마저 얼어붙을 듯한 냉기예요.',
      },
      {
        bg: 'water',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '얼음 밑에 사람 그림자가 보여요… 갑옷 차림 그대로 굳은 병사들이에요. 대체 언제부터 여기 있었던 걸까요.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '이렇게 차가운 얼음 밑에서도 생명은 숨 쉬고 있어요. 해구 아래 레비아탄님을 어서 구해 드려요!',
        requiresHero: 'erin',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '눈보라가 아무리 거세도 우리 불씨는 안 꺼져. 첫 얼음 방패를 딛고 단숨에 치고 나가자!',
        requiresHero: 'kain',
      },
    ],
  },
  water_5_pre: {
    id: 'water_5_pre',
    title: '빙결술사 클로에의 봉쇄선',
    chapterLabel: '만년설 요새 5관문, 정예',
    lines: [
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '빙결술사 클로에',
        speakerTitle: '만년설 요새 성주',
        text: '레비아탄님이 해구 아래에서 검은 밀랍에 잠식되어 괴로워하고 계세요. 정화할 실력이 없다면 차라리 제가 이곳에 통째로 얼려 봉인하겠어요.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '얼음 속에 가두는 건 고통을 미루는 임시방편일 뿐이에요, 클로에! 저희 전술로 자격을 증명할 테니 심연 해구로 가는 문을 열어 주세요!',
      },
    ],
  },
  water_10_pre: {
    id: 'water_10_pre',
    title: '흔들리는 쌍둥이의 신념',
    chapterLabel: '만년설 요새 10관문, 정예',
    lines: [
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '대성당 집행관',
        text: '대성당 일에 끼어들지 마라, 방랑 지휘관. 레비아탄은 얼어 있는 편이 낫다. 깨우면 밀랍이 넘친다.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '괴로워하는 수호자를 그대로 얼려 두는 게 봉인이라고요? 그건 미루는 거예요.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '대성당 집행관',
        text: '…대성당에 와 봐라. 너희가 믿는 평화가 무엇으로 서 있는지 알게 될 거다.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '그 평화의 값이 무엇인지 저도 알아요. 더는 눈 감지 마세요!',
        requiresHero: 'sera',
      },
    ],
  },
  water_15_pre: {
    id: 'water_15_pre',
    title: '심연 해구의 레비아탄',
    chapterLabel: '만년설 요새 마지막 관문',
    lines: [
      {
        bg: 'b_leviathan',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'leviathan', name: '레비아탄', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '격류의 심연룡 레비아탄',
        speakerTitle: '냉기의 태고 수호자',
        text: '얼어붙은 바다를 찢고… 검은 해일이 앞줄과 뒷줄을 모두 집어삼키리라!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_leviathan',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'center', sprite: 'chloe', name: '클로에', emotion: 'angry' },
          { pos: 'right', sprite: 'leviathan', name: '레비아탄', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '해일이 진형을 뒤집어도 당황하지 마요! 밀랍만 깨뜨리면 레비아탄님도 돌아와요!',
      },
    ],
  },
  water_15_post: {
    id: 'water_15_post',
    title: '고요를 되찾은 빙해',
    chapterLabel: '만년설 요새에 돌아온 평화',
    lines: [
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'chloe', name: '클로에', emotion: 'smile' },
          { pos: 'right', sprite: 'leviathan', name: '레비아탄', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '만년설의 마도사 클로에',
        speakerTitle: '빙결과 해류의 조율자',
        text: '거친 검은 해일이 잔잔해졌어요… 로안 님의 지휘와 결의, 제 두 눈으로 똑똑히 보았어요.',
        fx: 'flash',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'leviathan', name: '레비아탄', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '심연룡 레비아탄',
        speakerTitle: '정화된 냉기 수호자',
        text: '맑은 빙해의 정신이 돌아왔도다. 사슴왕의 왕좌로 향하는 길에 내 해일의 힘을 기꺼이 보태리라.',
      },
      {
        bg: 'b_leviathan',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'leviathan', name: '심연룡 레비아탄', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '심연룡 레비아탄',
        text: '알아 두어라. 봉인은 누군가 붙들고 있어야 한다. 나는 천 년을 홀로 붙들었지. 이제 그 짐은 어디로 가겠느냐.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '얼음 아래 잠든 옛 소환사들의 얼굴을 모두 살펴봤지만, 붉은 검을 든 분은 이곳에 없었어요.',
        requiresHero: 'kain',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '고마워, 클로에. 스승님은 여기서도 멈추지 않고 더 앞으로 나아가셨다는 뜻이니까.',
        requiresHero: 'kain',
      },
      {
        bg: 'water',
        actors: [{ pos: 'center', sprite: 'chloe', name: '클로에', emotion: 'shock' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '해구의 물결이 맑게 트이자, 클로에의 마도서를 덮고 있던 검은 서리가 투명한 물방울이 되어 흩어졌다. 물방울은 바다로 가지 않고, 땅 밑 제단으로 스며들었다.',
        fx: 'flash',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '요새 안에만 머물며 얼음벽을 쌓는 시대는 끝났어요. 로안 님, 이제 제 빙결과 해류의 마도도 당신의 전열과 함께 흐르겠어요!',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '함께해 줘서 고마워요, 클로에. 이번엔 얼려 두지 말고, 끝까지 풀어 봐요.',
      },
    ],
  },

  // ===================== REGION 5: SILVER CATHEDRAL (SERA JOINS!) =====================
  light_1_pre: {
    id: 'light_1_pre',
    title: '지나치게 고요한 백은 대성당',
    chapterLabel: '백은 대성당 1관문',
    lines: [
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '백은 대성당인데… 순례자들의 기도 소리가 하나도 들리지 않아요. 공기에 밀랍 냄새가 배어 있어요.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '국경에서 오신 지휘관님이시군요! 사라진 순례자들의 행방을 물었다가… 검은 밀랍이 제 성광 카드들을 굳혀 버렸어요.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '당신이 세라군요. 종탑 깊은 곳에 감춰진 진실이 무엇이든 제가 곁에서 호위할게요. 함께 올라가요!',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '성당 지하에서 오래된 영혼들의 울음소리가 새어 나오고 있어. 단단히 각오하는 게 좋겠군.',
        requiresHero: 'nox',
      },
    ],
  },
  light_5_pre: {
    id: 'light_5_pre',
    title: '성기사 가웨인의 고뇌',
    chapterLabel: '백은 대성당 5관문, 정예',
    lines: [
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'shock' },
          { pos: 'right', sprite: 'gawain', name: '가웨인', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백은 성기사 가웨인',
        speakerTitle: '성당 기사단장',
        text: '세라, 이방인 지휘관을 데리고 돌아가거라! 종탑의 비밀을 파헤치면 네가 믿어 온 성광의 교리가 무너질 것이다!',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'gawain', name: '가웨인', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '무너지는 한이 있더라도 눈을 감지 않겠어요, 단장님! 거짓 위에 세운 기도라면 제가 직접 바로잡아야 해요!',
      },
    ],
  },
  light_10_pre: {
    id: 'light_10_pre',
    title: '폭로되는 백은 대성당의 진실',
    chapterLabel: '백은 대성당 10관문, 정예',
    lines: [
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'shock' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '대성당 특무 집행관',
        text: '진실을 알려 주지. 한 해에 한 명, 장부에 이름을 적어 사슴에게 바쳤다. 천 년이면 촛불 천 개. 그게 너희의 평화다.',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' }, { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true }],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '흔들리는 집행관',
        text: '나는 루미, 이 애는 녹틸. 그 장부엔 우리 어머니 이름도 있었다. 대성당은 그걸 영광이라 가르쳤지.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '무고한 영혼을 제물로 삼는 거짓 평화라니… 절대 용납할 수 없어요! 미카엘님을 직접 깨우치겠어요!',
      },
    ],
  },
  light_15_pre: {
    id: 'light_15_pre',
    title: '심판자 대천사 미카엘',
    chapterLabel: '백은 대성당 마지막 관문',
    lines: [
      {
        bg: 'b_seraph',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '심판자 대천사 미카엘',
        speakerTitle: '성광의 태고 수호자',
        text: '공물을 끊으면 그 무게는 누가 지느냐! 너냐, 잿빛 지휘관? 천 년을 버틴 질서를 무엇으로 대신하겠느냐!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_seraph',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' }, { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'angry', isBoss: true, flip: true }],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '…혼자 지지 않을 방법을 찾을 거예요. 누굴 바치는 것도, 혼자 짊어지는 것도 아닌 방법을.',
      },
      {
        bg: 'b_seraph',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '누군가를 바쳐 얻는 안식은 성광이 아니에요! 지금 이 자리에서 우리의 힘으로 증명하겠어요!',
      },
    ],
  },
  light_15_post: {
    id: 'light_15_post',
    title: '참된 성광의 재탄생',
    chapterLabel: '백은 대성당에 돌아온 평화',
    lines: [
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '대천사 미카엘',
        speakerTitle: '각성한 성광 수호자',
        text: '…천 년 동안 두려움에 눈이 멀어 있었던 건 나였구나, 세라와 잿빛 지휘관이여. 거짓 공물을 끊고 너희와 함께 성좌의 왕좌로 진격하겠다!',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '대천사 미카엘',
        speakerTitle: '각성한 성광 수호자',
        text: '그리고 잿빛 지휘관… 십 년 전 장부의 마지막 이름은 국경의 어린 고아였다. 이리스가 그 장을 찢고, 그 아이 대신 성좌에 올랐지.',
      },
      {
        bg: 'light',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' }, { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '…그 아이, 저예요. 제 이름이 거기 적혀 있었던 줄도 모르고 컸어요.',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '대천사 미카엘',
        speakerTitle: '백은 대성당의 수호자',
        text: '붉은 검의 소환사여, 네 스승의 이름도 내가 장부에서 지웠다. 용서를 구하진 않으마.',
        requiresHero: 'kain',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님이… 로안 대신 가셨다고? 화가 나는데, 누구한테 내야 할지 모르겠어. 그러니까 끝까지 가자, 로안. 스승님 몫까지.',
        requiresHero: 'kain',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'sera', name: '세라', emotion: 'shock' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '대성당의 종이 맑게 울려 퍼지자, 세라의 기도를 굳혀 두었던 검은 밀랍이 순백의 빛 속에 녹아내리며 성광의 카드들이 눈을 떴다. 녹은 밀랍은 종탑 아래로 흘러, 땅 밑 제단에 고였다.',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '로안 님, 드디어 제 성광 기도가 다시 온전히 닿아요! 거짓 없는 참된 빛으로, 이제부터 제가 여러분의 방패가 되어 함께 걸을게요!',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '고마워요, 세라. 고친 기도라면, 이번엔 누구도 바치지 않고 닿을 거예요.',
      },
    ],
  },

  // ===================== REGION 6: VALLEY OF THE DEAD (NOX JOINS!) =====================
  dark_1_pre: {
    id: 'dark_1_pre',
    title: '침묵하는 망자의 계곡',
    chapterLabel: '망자의 계곡 1관문',
    lines: [
      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '여기가 마왕 루시퍼의 망자의 계곡이군요… 쓰러진 것들이 땅으로 돌아가지 못하고 맴도는 느낌이에요.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '발소리를 낮춰라, 지휘관. 대성당 연대기엔 루시퍼가 배신자라 적혀 있지만… 이 계곡의 결계는 오히려 안쪽으로 잠겨 있어. 무언가 새지 못하게.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '손등을 덮은 그 검은 밀랍… 당신이 심연의 소환사 녹스군요. 계곡 깊은 곳에 숨겨진 진실까지 함께 확인하러 가요!',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '대성당이 배신자라 기록했던 어둠의 성역… 이곳에도 우리가 몰랐던 아픔이 있는 걸까요.',
        requiresHero: 'sera',
      },
    ],
  },
  dark_5_pre: {
    id: 'dark_5_pre',
    title: '사령술사 모건의 절규',
    chapterLabel: '망자의 계곡 5관문, 정예',
    lines: [
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'shock' },
          { pos: 'right', sprite: 'morgan', name: '모건', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '사령술사 모건',
        speakerTitle: '심연 결계 수호자',
        text: '대성당은 루시퍼님을 배신자라 낙인찍었지! 하지만 다섯 몫 가운데 가장 무거운 밀랍을 홀로 품고 천 년을 버틴 게 누구인지 아느냐!',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'center', sprite: 'nox', name: '녹스', emotion: 'angry' },
          { pos: 'right', sprite: 'morgan', name: '모건', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '배신자가 아니었군. 늘 그렇게 불려 온 기분은 나도 안다. 그렇다면 더더욱 루시퍼를 홀로 썩게 둘 순 없다!',
      },
    ],
  },
  dark_10_pre: {
    id: 'dark_10_pre',
    title: '루시퍼가 숨긴 천 년의 속죄',
    chapterLabel: '망자의 계곡 10관문, 정예',
    lines: [
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '흔들리는 집행관',
        text: '명령은 루시퍼를 끝장내라는 거였다. 그런데… 그는 공물을 거부해서 배신자가 된 거였어. 못 하겠다. 저주만 도려내 줄 수 있겠나, 지휘관?',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'center', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '명령보다 눈앞의 진실을 고른 거네요. 그 마음, 받을게요. 반드시 루시퍼님을 풀어 드려요!',
      },
    ],
  },
  dark_15_pre: {
    id: 'dark_15_pre',
    title: '저주를 짊어진 마왕 루시퍼',
    chapterLabel: '망자의 계곡 마지막 관문',
    lines: [
      {
        bg: 'b_demon',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '저주를 짊어진 마왕 루시퍼',
        speakerTitle: '어둠의 태고 수호자',
        text: '크윽… 의식이 흐려진다… 심연의 후예와 잿빛 지휘관이여, 망설이지 말고 내 심장의 검은 촛불을 꿰뚫어라!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_demon',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'center', sprite: 'nox', name: '녹스', emotion: 'angry' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '천 년의 고독은 오늘로 끝이다, 루시퍼! 네 안의 촛불 저주만 남김없이 태워 버리겠어!',
      },
    ],
  },
  dark_15_post: {
    id: 'dark_15_post',
    title: '해방된 심연의 날개',
    chapterLabel: '망자의 계곡에 돌아온 평화',
    lines: [
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '마왕 루시퍼',
        speakerTitle: '해방된 어둠 수호자',
        text: '천 년 만의 가벼운 숨이로군… 고맙다, 로안과 녹스여. 내 힘을 카드에 담아 가거라. 사슴왕을 끝낼 열쇠가 될 것이다.',
        fx: 'flash',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' }, { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '마왕 루시퍼',
        speakerTitle: '해방된 어둠 수호자',
        text: '허나 하나만 기억해라. 내 몫의 밀랍을 끊어 냈구나. 끊긴 밀랍은 죽지 않는다. 붙드는 이가 없으면, 그믐에 다시 모일 거다.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '마왕 루시퍼',
        speakerTitle: '망자의 계곡의 수호자',
        text: '붉은 검을 든 자여. 사슴왕의 뿔 위 촛불은 바쳐진 소환사들의 영혼이다. 네가 찾는 스승의 불꽃도 아직 거기서 타고 있을 것이다.',
        requiresHero: 'kain',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '아직 꺼지지 않았다는 거군요. 그럼 반드시 모시러 가겠어요.',
        requiresHero: 'kain',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'nox', name: '녹스', emotion: 'shock' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '계곡을 안으로 잠가 두었던 결계가 풀리자, 녹스의 손등을 덮고 있던 검은 밀랍이 재가 되어 흩어지며 심연의 카드들이 깨어났다. 그 재는 땅 밑 제단으로 조용히 가라앉았다.',
        fx: 'flash',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '밀랍이 다 타 버렸군, 로안. 사슴왕의 뿔에 묶인 영혼들을 모두 집으로 데려다줄 때까지… 내 심연의 군단도 네 깃발 아래 함께 서겠다.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '기다리고 있었어요, 녹스. 누명은 진실로 벗기면 돼요. 같이 가요.',
      },
    ],
  },

  // ===================== REGION 7: CONSTELLATION OF SOULS (NORMAL FINALE) =====================
  star_1_pre: {
    id: 'star_1_pre',
    title: '영혼의 성좌로 오르는 계단',
    chapterLabel: '영혼의 성좌 1관문',
    lines: [
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '다섯 수호자의 카드가 공명해 성좌문이 열렸어요. 사슴은 넋을 데려가던 길잡이였고, 대성당은 넋을 바쳤고, 수호자들은 홀로 밀랍을 품었어요. 남은 답은 저 위에 있어요.',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '숲과 바다, 화산과 성당, 계곡의 힘이 모두 우리 등 뒤를 받쳐 주고 있어요!',
        requiresHero: 'erin',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '드디어 천 년의 악몽을 끝낼 마지막 계단이야! 다섯 성역에서 모은 모든 힘을 여기서 쏟아붓자!',
        requiresHero: 'kain',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '전원 진형 정렬! 영혼의 성좌 정상까지 단숨에 돌파합니다!',
      },
    ],
  },
  star_5_pre: {
    id: 'star_5_pre',
    title: '천년의 재앙, 촛불 사슴왕',
    chapterLabel: '영혼의 성좌 마지막 관문',
    lines: [
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '촛불 사슴왕',
        speakerTitle: '영혼 포식자의 군주',
        text: '다섯 수호자를 데리고 여기까지 왔나! 허나 내 뿔 위의 천 개의 촛불이 타오르는 한, 그 누구도 나를 가둘 수 없다!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' }, { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '가냘픈 사슴의 목소리',
        text: '…무거워… 집으로… 데려가야 하는데…',
        fx: 'flash',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' }, { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true }],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '방금 그 목소리… 들었어요? 뿔에 묶인 넋부터 풀어요. 당신은 그다음이에요.',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'shock' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '촛불 사슴왕',
        speakerTitle: '영혼 포식자의 군주',
        text: '그 붉은 검… 기억난다. 십 년 전 내 뿔에 촛불 하나를 더 밝혀 준 소환사가 들고 있던 검이지.',
        requiresHero: 'kain',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '그 촛불, 오늘 우리가 전부 돌려받으러 왔어!',
        requiresHero: 'kain',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '빼앗긴 넋들을 오늘 밤 별하늘로 돌려보내겠어요! 카드 로드, 최종 결전 개시!',
        fx: 'flash',
      },
    ],
  },
  star_5_post: {
    id: 'star_5_post',
    title: '별하늘로 돌아간 촛불들',
    chapterLabel: '맺음말',
    lines: [
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '사슴왕의 뿔을 장식하던 수천 개의 촛불이 일제히 은빛 반딧불이가 되어 밤하늘로 피어올랐다.',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'shock' }],
        speakerSlot: 'left',
        speakerName: '이리스의 목소리',
        speakerTitle: '적염의 소환사',
        text: '네가 그 국경의 아이구나. 잘 자랐네, 로안. 이제 누구도 대신 보내지 마. 너 자신도.',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'kain', name: '카인', emotion: 'shock' }],
        speakerSlot: 'left',
        speakerName: '이리스의 목소리',
        speakerTitle: '적염의 소환사',
        text: '많이 컸구나, 카인. 훌륭한 동료들과 함께 내가 멈춘 곳을 지나 여기까지 왔네. 이 불씨로 다음 사람의 길을 밝혀 주렴.',
        requiresHero: 'kain',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'kain', name: '카인', emotion: 'smile' }],
        speakerSlot: 'center',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님… 늦어서 미안해요. 남겨 주신 불씨는 절대 꺼뜨리지 않을게요.',
        requiresHero: 'kain',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '장부에서 지워졌던 이름들을 모두 다시 적었어요. 이제 성당의 빛은 아무도 바치지 않고 모두를 지키는 데만 쓸 거예요.',
        requiresHero: 'sera',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '길을 잃었던 영혼들이 모두 별하늘로 올라갔어. 천 년 동안 수고 많았다, 루시퍼.',
        requiresHero: 'nox',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'smile' },
          { pos: 'right', sprite: 'roan', name: '로안', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '세계수님의 어린 가지에도 새순이 돋아났어요! 이제 숲의 아이들도 밤마다 울지 않아요.',
        requiresHero: 'erin',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'chloe', name: '클로에', emotion: 'smile' },
          { pos: 'right', sprite: 'roan', name: '로안', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '만년빙 아래 잠들었던 옛 소환사들의 넋도 따뜻한 해류를 타고 평안히 돌아갔답니다.',
        requiresHero: 'chloe',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '첫 번째 평화예요. 발렌 대장님께 승전보를 전하러 가요. …그런데 이상하게, 다 끝난 것 같지가 않아요.',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '그날 밤 카드 로드 위로 「촛불의 봉인」이라 불리는 별자리가 떠올랐다. 사슴은 다시 잠들었다. 하지만 이번엔, 봉인을 붙들고 있는 이가 아무도 없었다. 땅 밑 제단에서 검은 밀랍이 그믐을 기다렸다…',
      },
    ],
  },

  // ===================== HARD MODE ('검은 촛불') SCRIPTS =====================
  hard_intro: {
    id: 'hard_intro',
    title: '검은 촛불 재봉인 사건',
    chapterLabel: '검은 촛불 · 서막',
    lines: [
      {
        bg: 'b_stag',
        actors: [],
        speakerSlot: 'narrator',
        speakerName: '두 번째 봉인',
        text: '— 제2막 · 검은 촛불 — 꺼진 줄 알았던 심지가, 다시 타오른다.',
        fx: 'flash',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '영혼의 성좌에서 빼앗긴 넋들을 돌려보낸 지 얼마 지나지 않은 그믐밤 — 일곱 지역의 제단마다 칠흑 같은 「검은 촛불」이 일제히 다시 타올랐다!',
        fx: 'flash',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true }],
        speakerSlot: 'center',
        speakerName: '검은 성좌의 잔향',
        speakerTitle: '심연 밀랍의 본체',
        text: '수호자들이 품던 밀랍을 끊어 준 건 너희다. 붙드는 자 없는 봉인은 봉인이 아니지. 천 년의 원한이 이제야 족쇄를 벗었다!',
        fx: 'shake',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '큰일이네, 로안! 국경부터 다섯 성역까지 검은 촛불이 다시 붙었어. 적들마다 촛불을 머금어 전보다 훨씬 사나워졌네!',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '고대 수림에도 다시 검은 불티가 날리고 있어요. 하지만 처음과 달리 이번엔 우리 모두가 처음부터 함께예요!',
        requiresHero: 'erin',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '얼려 두고 미루는 건 제 버릇이었죠. 첫 봉인도 그랬어요. 끊어 내기만 하고 아무도 붙들지 않았으니까요. 이번엔 끝까지 가요.',
        requiresHero: 'chloe',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '몇 번이고 다시 타오르라지! 여섯 소환사가 모인 지금의 우리에겐 어림도 없어!',
        requiresHero: 'kain',
      },
      {
        bg: 'neutral',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '제가 끊어 낸 밀랍이에요. 그러니 제가 끝낼게요. 이번엔 혼자가 아니라, 다 같이. 전군, 재출정합니다!',
      },
    ],
  },

  hard_border_1_pre: {
    id: 'hard_border_1_pre',
    title: '다시 밝혀진 국경',
    chapterLabel: '검은 촛불 · 국경 마을',
    lines: [
      {
        bg: 'drill',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '다시 국경 마을. 한때 수련장이던 관문마다 검은 밀랍이 흘러내려 돌처럼 굳어 있다.',
        fx: 'flash',
      },
      {
        bg: 'drill',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' }, { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'angry', flip: true }],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '로안, 말해 둘 게 있다. 이 마을 제단도 장부에 이름을 올려 보내던 곳이었다. 너를 적어 낸 것도, 이리스를 보낸 것도… 알고도 막지 못했어.',
      },
      {
        bg: 'drill',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '그래서 저를 키워 주신 거잖아요. 미안해하지 마세요, 대장님. 같이 끝내요. 국경부터 다시.',
      },
    ],
  },

  hard_border_5_post: {
    id: 'hard_border_5_post',
    title: '국경의 불이 꺼지다',
    chapterLabel: '검은 촛불 · 국경 마을',
    lines: [
      {
        bg: 'drill',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' }, { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'smile', flip: true }],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '국경의 검은 촛불이 꺼졌네! 다섯 성역으로 가는 길이 다시 열렸어.',
      },
      {
        bg: 'drill',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '다섯 성역의 제단은 아직 검게 타고 있어요. 쉬지 말고 이어서 가요.',
      },
    ],
  },

  hard_forest_1_pre: {
    id: 'hard_forest_1_pre',
    title: '다시 타오른 고대 수림',
    chapterLabel: '검은 촛불 · 고대 수림',
    lines: [
      {
        bg: 'forest',
        actors: [{ pos: 'center', sprite: 'treant', name: '오염된 고대 세계수', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '겨우 돋아난 새순이 다시 검게 시들고, 세계수의 뿌리 사이로 검은 불티가 흐른다.',
        fx: 'shake',
      },
      {
        bg: 'forest',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'erin', name: '에린', emotion: 'angry', flip: true }],
        speakerSlot: 'right',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '겨우 살아난 가지까지 태우다니… 이번엔 숲이 울기 전에 막을 거예요.',
        requiresHero: 'erin',
      },
      {
        bg: 'forest',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '숲이 또 우는 이유를, 이번엔 끝까지 들어야겠어요.',
      },
    ],
  },

  hard_forest_15_post: {
    id: 'hard_forest_15_post',
    title: '고대 수림의 두 번째 봉인',
    chapterLabel: '검은 촛불 · 고대 수림',
    lines: [
      {
        bg: 'forest',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '검게 물들었던 세계수의 수액이 맑은 초록빛으로 돌아왔다.',
        fx: 'flash',
      },
      {
        bg: 'b_treant',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '고대 세계수',
        text: '이제야 말하마. 천 년 전, 칼을 먼저 뽑은 건 이 숲이었다. 바깥이 두려워서였지. 그 전쟁의 넋들이 사슴을 무겁게 했단다.',
      },
      {
        bg: 'forest',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'erin', name: '에린', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '에린',
        text: '숲만 지키면 된다고 믿었는데… 시작이 우리였다니. 그래도 도망치지 않을게요.',
        requiresHero: 'erin',
      },
      {
        bg: 'forest',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' }, { pos: 'right', sprite: 'erin', name: '에린', emotion: 'smile', flip: true }],
        speakerSlot: 'right',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '이번엔 뿌리까지 정화됐어요. 다시는 시들지 않을 거예요.',
        requiresHero: 'erin',
      },
      {
        bg: 'forest',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '천 년 동안 홀로 품었던 몫이에요. 이번엔 여섯이 나눠 들어요. 다음 제단으로 가요.',
      },
    ],
  },

  hard_fire_1_pre: {
    id: 'hard_fire_1_pre',
    title: '다시 타오른 용암 화구',
    chapterLabel: '검은 촛불 · 용암 화구',
    lines: [
      {
        bg: 'fire',
        actors: [{ pos: 'center', sprite: 'dragon', name: '염제 바하무트', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '식어 가던 화구가 다시 검은 불길을 토한다. 용암 위로 그을음 같은 밀랍이 떠다닌다.',
        fx: 'shake',
      },
      {
        bg: 'fire',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'kain', name: '카인', emotion: 'angry', flip: true }],
        speakerSlot: 'right',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님이 지킨 불을 또 더럽히게 둘 순 없어. 이번엔 내 검으로 끝까지 베어 낸다!',
        requiresHero: 'kain',
      },
      {
        bg: 'fire',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '화구의 불이 다시 운다면, 그 울음의 주인을 찾아야 해요.',
      },
    ],
  },

  hard_fire_15_post: {
    id: 'hard_fire_15_post',
    title: '용암 화구의 두 번째 봉인',
    chapterLabel: '검은 촛불 · 용암 화구',
    lines: [
      {
        bg: 'fire',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '검은 불길이 걷히자 화구는 다시 붉고 맑은 빛으로 숨 쉬기 시작했다.',
        fx: 'flash',
      },
      {
        bg: 'b_dragon',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '염제 바하무트',
        text: '숨기지 않으마. 내 불이 첫 마을을 태웠다. 그 넋들이 사슴의 뿔에 켜진 첫 촛불이었다.',
      },
      {
        bg: 'fire',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'kain', name: '카인', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '카인',
        text: '그래서 스승님이 그 불을 다루는 법을 배우러 오셨던 거구나. 같은 불로, 이번엔 지켜 볼게.',
        requiresHero: 'kain',
      },
      {
        bg: 'fire',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' }, { pos: 'right', sprite: 'kain', name: '카인', emotion: 'smile', flip: true }],
        speakerSlot: 'right',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '이제야 스승님께 떳떳하게 말할 수 있겠어. 화구의 불은 우리가 지켰다고.',
        requiresHero: 'kain',
      },
      {
        bg: 'fire',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '불은 태우기도, 밝히기도 해요. 이번엔 밝히는 쪽으로. 다음 제단으로 가요.',
      },
    ],
  },

  hard_water_1_pre: {
    id: 'hard_water_1_pre',
    title: '다시 타오른 만년설 요새',
    chapterLabel: '검은 촛불 · 만년설 요새',
    lines: [
      {
        bg: 'water',
        actors: [{ pos: 'center', sprite: 'leviathan', name: '격류의 심연룡 레비아탄', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '녹아내리던 만년빙이 검게 얼어붙고, 해구 깊은 곳에서 다시 신음이 들려온다.',
        fx: 'shake',
      },
      {
        bg: 'water',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'angry', flip: true }],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '레비아탄님을 또 그 어둠 속에 두지 않겠어요. 이번엔 얼려 가두는 대신 끝까지 구할 거예요.',
        requiresHero: 'chloe',
      },
      {
        bg: 'water',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '얼음 밑 병사들… 이번엔 그들이 누군지 알아야겠어요.',
      },
    ],
  },

  hard_water_15_post: {
    id: 'hard_water_15_post',
    title: '만년설 요새의 두 번째 봉인',
    chapterLabel: '검은 촛불 · 만년설 요새',
    lines: [
      {
        bg: 'water',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '검은 얼음이 금 가며 부서지고, 해구 아래로 따뜻한 해류가 다시 흐르기 시작했다.',
        fx: 'flash',
      },
      {
        bg: 'b_leviathan',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'leviathan', name: '심연룡 레비아탄', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '심연룡 레비아탄',
        text: '얼음 아래 병사들은 사슴과 싸운 게 아니다. 다섯 진영이 서로를 찔렀지. 나는 그 부끄러움을 얼려 두었을 뿐이다.',
      },
      {
        bg: 'water',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '클로에',
        text: '얼려서 감춘 건 저랑 똑같네요. 이제는 녹여서 보여 줄 거예요.',
        requiresHero: 'chloe',
      },
      {
        bg: 'water',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' }, { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true }],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '레비아탄님이 편안하게 잠드셨어요. 이번엔 정말 끝이에요.',
        requiresHero: 'chloe',
      },
      {
        bg: 'water',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '감춘 걸 꺼냈으니 이제 진짜로 봉인할 수 있어요. 다음 제단으로 가요.',
      },
    ],
  },

  hard_light_1_pre: {
    id: 'hard_light_1_pre',
    title: '다시 타오른 백은 대성당',
    chapterLabel: '검은 촛불 · 백은 대성당',
    lines: [
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'seraph', name: '대천사 미카엘', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '정화했던 대성당의 종이 다시 검게 녹슬고, 순례자들의 촛대마다 검은 불이 일렁인다.',
        fx: 'shake',
      },
      {
        bg: 'light',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'sera', name: '세라', emotion: 'angry', flip: true }],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '거짓 평화로 돌아가게 둘 수는 없어요. 이번엔 진실을 끝까지 지킬게요.',
        requiresHero: 'sera',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '장부 다음에 남은 비밀이 있다면, 이번엔 전부 들을게요.',
      },
    ],
  },

  hard_light_15_post: {
    id: 'hard_light_15_post',
    title: '백은 대성당의 두 번째 봉인',
    chapterLabel: '검은 촛불 · 백은 대성당',
    lines: [
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '검은 밀랍이 녹아내린 대성당에 맑은 종소리가 다시 울려 퍼졌다.',
        fx: 'flash',
      },
      {
        bg: 'b_seraph',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '대천사 미카엘',
        text: '연대기는 우리가 썼다. 사슴을 재앙이라 적으라 명한 것도 나다. 우리의 전쟁을 덮으려고.',
      },
      {
        bg: 'light',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'sera', name: '세라', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '세라',
        text: '기도를 고칠 때가 왔네요. 거짓으로 시작한 문장부터요.',
        requiresHero: 'sera',
      },
      {
        bg: 'light',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' }, { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true }],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '이제 순례자들은 아무것도 바치지 않아도 돼요. 빛은 원래 모두의 것이었으니까요.',
        requiresHero: 'sera',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '고쳐 쓴 연대기라면, 이번엔 끝까지 믿을 수 있어요. 다음 제단으로 가요.',
      },
    ],
  },

  hard_dark_1_pre: {
    id: 'hard_dark_1_pre',
    title: '다시 타오른 망자의 계곡',
    chapterLabel: '검은 촛불 · 망자의 계곡',
    lines: [
      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'demon', name: '마왕 루시퍼', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '안쪽으로 잠겨 있던 계곡의 결계가 검게 부풀어, 독기가 다시 바깥으로 새어 나온다.',
        fx: 'shake',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'angry', flip: true }],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '루시퍼의 속죄를 또 짓밟게 둘 순 없지. 이번엔 결계째 끝장을 보자고.',
        requiresHero: 'nox',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '계곡이 다시 잠겼어요. 루시퍼님이 무엇을 붙들고 있었는지 알아야 해요.',
      },
    ],
  },

  hard_dark_15_post: {
    id: 'hard_dark_15_post',
    title: '망자의 계곡의 두 번째 봉인',
    chapterLabel: '검은 촛불 · 망자의 계곡',
    lines: [
      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '부풀었던 결계가 가라앉고, 계곡에 처음으로 고요한 밤이 찾아왔다.',
        fx: 'flash',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true }],
        speakerSlot: 'right',
        speakerName: '마왕 루시퍼',
        text: '사슴은 길잡이다. 죽이면 넋의 길이 닫힌다. 그래서 가뒀다. 홀로 지면 썩는다는 것은… 천 년이 지나서야 알았지.',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'normal' }, { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '녹스',
        text: '이번엔 혼자 지게 두지 않아. 그 몫, 우리가 나눠 든다.',
        requiresHero: 'nox',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' }, { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true }],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '천 년의 속죄도 이제 끝났어. 루시퍼도 이 밤만큼은 쉬겠지.',
        requiresHero: 'nox',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'normal' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '길잡이를 죽이지 않고 길을 여는 법… 이제 알 것 같아요. 성좌로 가요.',
      },
    ],
  },

  hard_star_1_pre: {
    id: 'hard_star_1_pre',
    title: '검은 성좌의 문',
    chapterLabel: '검은 촛불 · 영혼의 성좌',
    lines: [
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'stag', name: '검은 성좌의 잔향', emotion: 'dark', isBoss: true }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '다섯 성역의 검은 촛불이 모두 꺼지자, 영혼의 성좌로 오르는 계단이 칠흑의 밀랍으로 다시 솟아올랐다.',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' }, { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true }],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '국경에서 시작한 길이 다시 여기까지 왔군. 이번이 정말 마지막이길 바라네.',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'angry' }],
        speakerSlot: 'center',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '심지를 부수면 그 안의 넋까지 사라져요. 그래서 떼어 내서 봉인해요. 대신 이번엔 혼자가 아니라, 여섯이 나눠서 붙들어요.',
      },
    ],
  },

  hard_stag_pre: {
    id: 'hard_stag_pre',
    title: '검은 성좌의 진신',
    chapterLabel: '검은 촛불 · 최종 관문',
    lines: [
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'shock' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '검은 촛불 사슴왕',
        speakerTitle: '검은 성좌의 진신',
        text: '인질로 삼았던 영혼들을 모두 잃고도 내가 약해졌을 줄 알았느냐! 보아라, 순수한 심연 밀랍으로 빚어낸 칠흑의 왕관을!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '오히려 잘됐어요! 이제 당신 뿔 위엔 다칠 넋이 하나도 없으니, 우리도 전력을 다해 심지를 사슴에게서 떼어 낼 수 있거든요!',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'angry' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'all',
        speakerName: '에린 · 클로에',
        text: '대지의 뿌리로 발을 묶고 극야의 해일로 검은 불꽃을 단숨에 잠재우겠어요!',
        requiresHero: 'chloe',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'all',
        speakerName: '카인 · 세라 · 녹스',
        speakerTitle: '화염 · 성광 · 심연의 계승자',
        text: '천 년의 악몽과 거짓 공물의 역사에, 지금 이 일격으로 종지부를 찍는다!',
        requiresHero: 'kain',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'angry' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '여섯 별의 진형, 최대 출력! 심지만 떼어 봉인하고, 사슴은 길로 돌려보냅니다!',
        fx: 'flash',
      },
    ],
  },

  hard_ending_true: {
    id: 'hard_ending_true',
    title: '새벽을 여는 여섯 별',
    chapterLabel: '검은 촛불 · 진 엔딩',
    lines: [
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '칠흑의 밀랍 왕관이 사슴의 머리에서 떨어져 나가자, 천 년 동안 성좌를 가리던 밤장막 너머로 마침내 첫 새벽빛이 쏟아져 내렸다.',
        fx: 'flash',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'stag', name: '길잡이 사슴', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '검은 심지를 떨군 사슴이 고개를 들었다. 그리고 반딧불 같은 넋들을 이끌고, 천 년 만에 별길을 걸어갔다.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'roan', name: '로안', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '보여요, 스승님? 사슴이 길로 돌아갔어요. 화구의 불꽃은 앞으로 길 잃은 여행자들을 데우는 등불이 될 거예요.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '백은 대성당의 지하 제단은 오늘부로 영원히 닫았어요. 이제 누구의 희생도 없는 새벽 종소리만 대륙에 울려 퍼질 거예요.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '망자의 계곡에서도 마지막 초롱불이 편안히 잠들었어. 산 자와 죽은 자가 제자리를 찾았으니 내 일도 한결 가벼워졌군.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '에린',
        speakerTitle: '고대숲의 조련사',
        text: '만년설에서 녹아내린 맑은 눈녹이 물이 고대 수림의 시내와 만났어요! 대륙 전체가 다시 하나로 숨 쉬고 있어요!',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '만년설의 마도사',
        text: '모두 국경에서 처음 발을 내디딘 로안 님이 다섯 성역을 하나로 이어 주신 덕분이에요.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '로안',
        speakerTitle: '잿빛 전술가',
        text: '봉인한 심지의 불씨는 평생 우리 여섯이 나눠 들고 가요. 혼자가 아니면, 하나도 무겁지 않아요.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'smile' },
          { pos: 'center', sprite: 'roan', name: '로안', emotion: 'smile' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '잿빛과 신록, 빙해와 적염, 성광과 심연 — 저마다 불씨 한 조각을 품은 여섯 빛깔의 별자리는 「새벽을 여는 여섯 별」이라 불리며, 이번에는 고쳐 쓴 연대기에 남았다.',
        fx: 'flash',
      },
    ],
  },
};

export function getVnScript(
  id?: string,
  save?: Pick<SaveData, 'heroesUnlocked' | 'clearedStages'>
): VnScript | undefined {
  if (!id) return undefined;
  const base = VN_SCRIPTS[id];
  if (!base) {
    return getMidScene(id, save) ?? MID_SCENES[id];
  }
  if (!save) {
    const defaultLines = base.lines.filter(l => !l.onlyIfHeroLocked);
    return { ...base, lines: defaultLines };
  }
  const filtered = base.lines.filter(line => {
    if (line.requiresHero && !isHeroOpen(save, line.requiresHero)) return false;
    if (line.onlyIfHeroLocked && isHeroOpen(save, line.onlyIfHeroLocked)) return false;
    return true;
  });
  return {
    ...base,
    lines: filtered.length > 0 ? filtered : base.lines.filter(l => !l.requiresHero),
  };
}
