import { MID_SCENES } from './midScenes';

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
        actors: [{ pos: 'center', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '천 년 전, 다섯 속성의 수호자가 영혼의 성좌에 봉인했던 재앙 — 「촛불 사슴왕」의 봉인에 금이 가기 시작했다.',
        fx: 'flash',
      },
      {
        bg: 'b_stag',
        actors: [{ pos: 'center', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark' }],
        speakerSlot: 'center',
        speakerName: '촛불 사슴왕',
        speakerTitle: '천년의 봉인 군주',
        text: '후후… 다섯 수호자의 심장마다 내 검은 밀랍 불꽃이 스며들었다. 이제 카드 로드는 나의 제단이다.',
        fx: 'shake',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '국경 마을까지 검은 촛불 안개가 내려왔군. 가만히 앉아 수호자들이 폭주하는 걸 지켜볼 순 없어!',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'shock' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '다섯 성역의 수호자를 정화해야 봉인을 다시 세울 수 있어요. 그런데… 사슴왕의 밀랍이 제 성광 기도를 굳혀 버렸어요. 겨우 건진 빛의 카드 몇 장은 카인 님께 맡길게요.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '내 심연의 카드도 잠들어 버렸군. 카인, 당분간 싸움은 네 검이 맡아라. 밀랍이 녹는 날이 오면, 그때는 우리도 나란히 서겠다.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '십 년 전, 내 스승 이리스도 사슴왕을 막겠다며 이 길로 떠났어. 그리고 돌아오지 못했지.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님이 남긴 이 붉은 검으로, 이번엔 내가 끝까지 간다. 스승님이 어디서 멈췄는지 내 눈으로 볼 거야.',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'mercenary', name: '루크', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '수련 검객 루크',
        speakerTitle: '국경 자경단',
        text: '카드 로드로 떠나시는 소환사님이시군요! 발렌 대장님이 먼저 앞줄을 지키는 실력부터 보라고 하셨어요!',
      },
      {
        bg: 'drill',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'mercenary', name: '루크', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '좋아! 앞줄에 생물을 세워 나를 지키고, 다음 차례에 한꺼번에 공격한다!',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'shock' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '그 붉은 검… 이리스의 것이군. 십 년 전 그 사람도 이 성문 앞에서 지금 너와 같은 눈을 하고 있었지.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님을 아세요? 그럼 더 물러설 수 없어요. 제 카드로 증명할게요, 대장님!',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '백전노장 대장 발렌',
        speakerTitle: '국경 수비대장',
        text: '훌륭한 지휘였다! 이제 고대 수림, 용암 화구, 만년설 요새, 백은 대성당, 망자의 계곡… 다섯 성역으로 향하는 성문을 모두 열겠다!',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'captain', name: '발렌', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '어느 성역부터 정화할지는 우리 선택에 달렸군. 준비를 단단히 갖추고 출발하자.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님이 어느 성역으로 갔는지는 몰라. 그러니 다섯 곳을 모두 가 보면 돼.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '촛불 쪽에서 계속 목소리가 들려. 사슴왕에게 바쳐진 소환사들이야. 집에 가고 싶대. 내가 데려다줄 거야.',
      },
      {
        bg: 'neutral',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '순례자들이 왜 돌아오지 않는지, 성당은 끝내 말해 주지 않았어요. 제 빛이 거짓이 아닌지 제 눈으로 확인할 거예요.',
      },
    ],
  },

  // ===================== REGION 2: ANCIENT FOREST =====================
  forest_1_pre: {
    id: 'forest_1_pre',
    title: '검은 수액이 흐르는 고대 수림',
    chapterLabel: '고대 수림 1관문',
    lines: [
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '나무들의 맥박이 검게 탁해져 있어요… 사슴왕의 밀랍 안개가 고대 수림 깊숙이 스며든 모양입니다.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '포자 괴물들까지 사나워졌군! 녀석들이 세계수의 뿌리를 완전히 잠식하기 전에 앞길을 열자.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '다행히 숲의 정기는 아직 살아 있어요. 땅의 기운 덕분에 앞줄에 선 생물은 차례마다 조금씩 회복해요!',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'erin', name: '에린', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '숲지기 에린',
        speakerTitle: '수림의 수호 사수',
        text: '더는 한 발짝도 못 지나가! 은빛 로브를 입은 자들이 다녀간 뒤로 세계수님의 뿌리가 미쳐 날뛰기 시작했단 말이야!',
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
        text: '은빛 로브라면… 설마 백은 대성당의 심문관들이 이곳에?! 에린, 먼저 진정시키고 이야기를 듣겠어요!',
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
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'angry' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '대성당 특무 집행관',
        text: '세계수의 봉인석에 손대지 마라, 소환사들. 수호자들이 잠든 채 썩어가는 편이 대륙의 질서에 이롭다.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'shock' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '성광과 어둠 카드를 동시에 다루는 집행관이라니… 대성당이 무언가 거대한 비밀을 숨기고 있군!',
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
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'shock' },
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
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '기다려 주세요, 세계수님! 저희가 뿔의 촛불 저주를 베어 내고 신록의 숲을 반드시 되찾겠습니다!',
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
        speakerName: '숲지기 에린',
        speakerTitle: '수림의 수호 사수',
        text: '검은 수액이 맑은 이슬로 돌아오고 있어… 정말로 세계수님을 정화해 냈구나!',
        fx: 'flash',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'erin', name: '에린', emotion: 'smile' },
          { pos: 'right', sprite: 'treant', name: '고대 세계수', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '고대 세계수',
        speakerTitle: '정화된 대지 수호자',
        text: '고맙구나, 젊은 소환사들이여. 내 영혼을 소울 카드에 담아 너희의 방패가 되리라. 부디 이 땅의 어둠을 모두 걷어 다오.',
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
        text: '붉은 검이로구나. 오래전 같은 검을 든 소환사가 내 그늘에서 쉬어 갔지. 사슴왕에게 간다며 웃던 아이였다.',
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
        text: '스승님이에요. 웃으면서 갔다니, 정말 스승님답네요. 그 길, 제가 이어서 갈게요.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '세계수님은 아무도 바치지 않고 숲을 살렸어요. 빛도 그럴 수 있을 거예요.',
      },
      {
        bg: 'forest',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '숲에 잠든 영혼들이 조용해졌어. 이제 무섭다고 울지 않아.',
      },
    ],
  },

  // ===================== REGION 3: LAVA CRATER =====================
  fire_1_pre: {
    id: 'fire_1_pre',
    title: '끓어오르는 용암 화구',
    chapterLabel: '용암 화구 1관문',
    lines: [
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'shock' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '숨이 막힐 듯한 화산 열기군… 단순한 지각 변동이 아니야. 화구 정상에서 검은 불길이 끓어오르고 있어.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '적염의 마력이 폭주하고 있어! 앞줄에 화염이 아닌 생물을 세우면 차례가 끝날 때마다 다치니 조심해야 해.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '뒷줄에서 돕거나 화염 생물을 앞에 세워야겠군. 좋아, 이 열기를 역이용해서 바하무트의 화구까지 뚫어 보자고.',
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
        text: '카인 선배님?! 화구 정상엔 패왕 드라코가 바하무트님의 분노를 부추기고 있습니다. 선배님의 불꽃이 무뎌지지 않았는지 확인하겠습니다!',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'leon', name: '레온', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '좋아, 레온! 전력으로 부딪쳐 보자고. 내 적염이 얼마나 날카로워졌는지 직접 몸으로 느껴 봐라!',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'draco', name: '드라코', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '적염의 패왕 드라코',
        speakerTitle: '화구 정복자',
        text: '사슴왕의 촛불 덕분에 바하무트는 사상 최강의 파괴력을 얻었다! 봉인 따위 재건하게 두지 않겠다!',
        fx: 'shake',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'draco', name: '드라코', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '수호자를 괴롭히는 힘은 패도가 아니라 폭주일 뿐이다! 네 제물 화염을 꺾고 용왕을 되돌려 놓겠다!',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'shock' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '폭주한 염제 바하무트',
        speakerTitle: '화염의 태고 수호자',
        text: '크아아아아! 내 비늘 아래 타오르는 검은 불꽃을 잠재울 수 있겠느냐, 인간이여!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_dragon',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'center', sprite: 'nox', name: '녹스', emotion: 'normal' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '용왕의 심장을 좀먹는 검은 불씨만 베어 내면 돼! 두려워하지 말고 정면으로 맞선다!',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'dragon', name: '염제 바하무트', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '염제 바하무트',
        speakerTitle: '정화된 화염 수호자',
        text: '통쾌한 일격이었다, 적염의 검사여. 이제 내 진정한 홍련의 숨결을 네 카드 덱에 맡기마!',
        fx: 'flash',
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
        text: '든든하군요, 바하무트님! 뜨거운 불꽃의 맹약으로 사슴왕의 봉인까지 함께 돌파합시다!',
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
        text: '네 불씨는 낯이 익다. 이리스라는 소환사가 내게 불 다루는 법을 배우러 왔었지. 네 불은 그 아이를 닮았다.',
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
        text: '스승님 불을 닮았다니, 그보다 좋은 말은 없네요.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '바하무트님의 불은 화구를 지키고 있었어요. 무서운 힘도 지키는 데 쓰면 빛이 되네요.',
      },
      {
        bg: 'fire',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '용의 갈비뼈 아래에서 누가 고맙다고 했어. 오래전에 쓰러진 기사들이야.',
      },
    ],
  },

  // ===================== REGION 4: GLACIER FORTRESS =====================
  water_1_pre: {
    id: 'water_1_pre',
    title: '만년설 요새의 서리 성벽',
    chapterLabel: '만년설 요새 1관문',
    lines: [
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'normal' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '성벽 전체가 푸른 만년빙에 갇혀 버렸어요… 숨결마저 얼어붙을 듯한 냉기입니다.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'normal' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '이 빙원에서는 각자 처음으로 소환하는 생물에게 빙결 보호막이 씌워진다. 첫 카드의 가치를 극대화해야겠어.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '얼음 방패로 첫 공세를 받아내고 빈틈을 찌르죠. 만년설 요새의 봉쇄선을 돌파합니다!',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '춥다고 불을 끌 순 없지. 첫 생물이 얼음 방패를 받으니, 처음 낼 카드를 잘 고르자.',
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
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '빙결술사 클로에',
        speakerTitle: '만년설 요새 성주',
        text: '레비아탄님이 해구 아래에서 괴로워하고 계십니다. 당신들에게 정화할 힘이 없다면 차라리 이곳에 얼려 봉인하겠어요.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '얼음 속에 가두는 건 임시방편일 뿐이에요! 저희 실력을 증명할 테니 심연 해구로 가는 길을 열어 주세요!',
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
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'shock', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '당신들도 보고 있잖아요! 수호자들을 방치하면 봉인이 유지되는 게 아니라 사슴왕에게 먹히고 있을 뿐이에요!',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '대성당 특무 집행관',
        text: '…입을 다물어라! 백은 대성당에 오면, 너희가 믿던 정의가 얼마나 잔인한 대가 위에 서 있는지 알게 될 거다.',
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
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'shock' },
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
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'leviathan', name: '레비아탄', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '진형 교란에 휘둘리지 마라! 첫 턴 빙결 보호막을 뚫고 단숨에 밀랍 저주를 깨뜨린다!',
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
        speakerName: '빙결술사 클로에',
        speakerTitle: '만년설 요새 성주',
        text: '거친 해일이 잔잔해졌어요… 당신들의 결의, 제가 틀림없이 똑똑히 보았습니다.',
        fx: 'flash',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'chloe', name: '클로에', emotion: 'smile' },
          { pos: 'right', sprite: 'leviathan', name: '레비아탄', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '심연룡 레비아탄',
        speakerTitle: '정화된 냉기 수호자',
        text: '맑은 빙해의 정신이 돌아왔도다. 사슴왕의 왕좌로 향하는 길에 내 해일의 힘을 보태리라.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '클로에',
        speakerTitle: '빙결술사',
        text: '얼음 아래 잠든 소환사들의 얼굴을 모두 살펴봤어요. 붉은 검을 든 분은… 없었어요.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'chloe', name: '클로에', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '그럼 스승님은 여기서 멈추지 않았다는 거네. 더 앞으로 갔어.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '얼음 아래 소환사들을 위해 기도할게요. 얼음이 녹으면 한 분 한 분 이름을 불러 드릴 거예요.',
      },
      {
        bg: 'water',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '얼음 속 영혼들이 모두 사슴왕의 뿔 쪽을 가리켜. 거기서 누가 기다리고 있대.',
      },
    ],
  },

  // ===================== REGION 5: SILVER CATHEDRAL (MAJOR TWIST 1!) =====================
  light_1_pre: {
    id: 'light_1_pre',
    title: '지나치게 고요한 백은 대성당',
    chapterLabel: '백은 대성당 1관문',
    lines: [
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '백은 대성당에 돌아왔건만… 순례자들의 기도 소리조차 들리지 않아요. 종탑이 기묘할 만큼 고요합니다.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'shock' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '세라, 네 고향 대성당 맞나? 성스러운 빛 속에… 사슴왕의 밀랍 냄새가 가장 짙게 배어 있어.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '성광이 오염되었을 리 없어요! 회복량이 증폭되는 이 성당의 축복 속에서 직접 진실을 마주하겠습니다.',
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
        text: '세라, 돌아가거라! 종탑의 비밀을 파헤치면 네가 믿어온 성광의 교리가 무너질 것이다!',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'gawain', name: '가웨인', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '무너지는 한이 있더라도 눈을 감지 않겠어요, 단장님! 거짓 위에 세운 기도라면 제가 끝내야 해요!',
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
        text: '진실을 알려 주지. 미카엘과 교단은 천 년간 순례자들의 영혼을 조금씩 촛불 사슴왕에게 먹이로 바쳐 봉인을 거래해 왔다!',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'kain', name: '카인', emotion: 'angry', flip: true },
        ],
        speakerSlot: 'left',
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
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'shock' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '심판자 대천사 미카엘',
        speakerTitle: '성광의 태고 수호자',
        text: '사슴왕이 완전히 깨어나면 세계가 멸망한다! 소수의 희생 없이 너희가 사슴왕을 이길 수 있다는 증거를 내 앞에 보여라!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_seraph',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'angry', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '누군가의 희생으로 사는 평화는 성광이 아닙니다! 지금 이 자리에서 우리의 힘으로 증명하겠습니다!',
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
        text: '…천 년 동안 두려움에 눈이 멀어 있었던 건 나였구나, 세라여. 거짓 공물을 끊고, 너희와 함께 성좌의 왕좌로 진격하겠다!',
        fx: 'flash',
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
        text: '네, 미카엘님! 이제 백은의 종탑에서도 진정한 구원의 빛이 울려 퍼질 거예요.',
      },      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '대천사 미카엘',
        speakerTitle: '백은 대성당의 수호자',
        text: '붉은 검의 소환사여. 십 년 전 장부에서 지운 이름 가운데 이리스가 있었다. 홀로 사슴왕에게 맞선 그를, 우리가 성좌에 내주었다.',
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
        text: '스승님을 내준 게 당신들이었군요. …지금 검을 휘두르면 사슴왕만 웃겠죠. 갚는 건 사슴왕한테 하겠어요.',
      },      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '성당 지하에서 들리던 울음이 멈췄어. 바쳐졌던 사람들이야. 이제 덜 아프대.',
      },


      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'sera', name: '세라', emotion: 'shock' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '대성당의 종이 울리자, 세라의 기도를 굳혀 두었던 검은 밀랍에 금이 가기 시작했다.',
        fx: 'shake',
      },
      {
        bg: 'light',
        actors: [{ pos: 'center', sprite: 'sera', name: '세라', emotion: 'smile' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '밀랍이 빛 속에 녹아내리고, 잠들어 있던 성광의 카드들이 하나둘 눈을 떴다. 세라의 봉인이 풀렸다.',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '카인 님, 이제 제 기도가 다시 닿아요! 지금까지 지켜 주셨으니, 이번엔 제가 앞에서 모두를 지킬게요.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'sera', name: '세라', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '든든하군. 홈에서 세라 얼굴을 누르면 함께 싸울 수 있어. 성광의 카드 묶음도 함께 챙겨 뒀어.',
      },
    ],
  },

  // ===================== REGION 6: VALLEY OF THE DEAD (MAJOR TWIST 2!) =====================
  dark_1_pre: {
    id: 'dark_1_pre',
    title: '침묵하는 망자의 계곡',
    chapterLabel: '망자의 계곡 1관문',
    lines: [
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '여기가 마왕 루시퍼의 망자의 계곡인가… 골짜기를 메운 어둠이 금방이라도 숨통을 조여 올 것 같군!',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'shock' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '이상하군. 루시퍼가 타락해 봉인을 부쉈다고 전해졌는데… 계곡의 결계는 오히려 밖으로 독기가 새지 못하게 안쪽으로 잠겨 있어.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '생물이 쓰러질 때마다 주인공이 회복하는 이상한 곳이야. 심연에 감춰진 진짜 속죄를 확인해 보자고.',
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
        text: '대성당은 루시퍼님을 배신자라 낙인찍었지! 하지만 사슴왕의 본체 독기를 자기 육체에 가두고 천 년을 버틴 게 누구인지 아느냐!',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'angry' },
          { pos: 'right', sprite: 'morgan', name: '모건', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '…그렇군, 이 침묵의 계곡 자체가 속죄의 감옥이었어! 그렇다면 더더욱 루시퍼를 홀로 썩게 둘 순 없지!',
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
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'shock' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '성광과 심연의 쌍둥이',
        speakerTitle: '각성한 조력자',
        text: '우리는 이제 대성당의 명령을 버렸다. 루시퍼의 영혼이 완전히 촛불에 삼켜지기 전에, 너희의 힘으로 저주만 도려내 줘!',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'twins', name: '쌍둥이', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '그 각오, 마음에 드는군. 마지막 전력 시험을 통과하고 반드시 루시퍼를 해방시키겠다!',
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
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'shock' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '저주를 짊어진 마왕 루시퍼',
        speakerTitle: '어둠의 태고 수호자',
        text: '크윽… 의식이 흐려진다… 심연의 후예여, 망설이지 말고 내 심장의 검은 촛불을 꿰뚫어라!',
        fx: 'bossEntrance',
      },
      {
        bg: 'b_demon',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'angry' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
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
        text: '천 년 만의 가벼운 숨이로군… 고맙다, 녹스. 내 힘을 네 카드에 담아 가거라. 사슴왕을 끝낼 열쇠가 될 것이다.',
        fx: 'flash',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '그래, 이제는 혼자 짊어지지 마. 사슴왕과의 싸움은 우리가 함께 끝낸다!',
      },      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '마왕 루시퍼',
        speakerTitle: '망자의 계곡의 수호자',
        text: '붉은 검을 든 자여. 사슴왕의 뿔 위 촛불은 바쳐진 소환사들의 영혼이다. 네가 찾는 불꽃도 아직 거기서 타고 있을 것이다.',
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
        text: '아직 꺼지지 않았다는 거네요. 그럼 데리러 가면 돼요.',
      },      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '혼자 저주를 짊어지고 천 년을 버티셨군요. 제가 찾던 빛은 여기 있었어요.',
      },


      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'nox', name: '녹스', emotion: 'shock' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '계곡을 잠가 두었던 결계가 풀리자, 녹스의 손등을 덮고 있던 검은 밀랍이 재가 되어 흩어졌다.',
        fx: 'shake',
      },
      {
        bg: 'dark',
        actors: [{ pos: 'center', sprite: 'nox', name: '녹스', emotion: 'dark' }],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '잠들어 있던 심연의 카드들이 차가운 숨을 내쉬며 깨어났다. 녹스의 봉인이 풀렸다.',
        fx: 'flash',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '약속했지, 밀랍이 녹는 날엔 나란히 서겠다고. 쓰러진 것들도 내 편으로 돌아오게 해 주지.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '기다렸다, 녹스. 홈에서 녹스 얼굴을 누르면 함께 싸울 수 있어. 심연의 카드 묶음도 받아 뒀어.',
      },
    ],
  },

  // ===================== REGION 7: CONSTELLATION OF SOULS (FINALE) =====================
  star_1_pre: {
    id: 'star_1_pre',
    title: '영혼의 성좌로 오르는 계단',
    chapterLabel: '영혼의 성좌 1관문',
    lines: [
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'normal' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'normal', flip: true },
        ],
        speakerSlot: 'center',
        speakerName: '세라',
        speakerTitle: '성광의 사제',
        text: '다섯 수호자님의 카드가 공명하며 하늘의 성좌문이 열렸어요! 이곳에선 차례마다 소울이 넘쳐흐르고 모든 생물의 힘이 증폭됩니다.',
      },
      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'normal' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '드디어 천 년의 악몽을 끝낼 마지막 계단이다! 다섯 성역에서 모은 모든 힘을 여기서 쏟아붓자!',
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
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'angry' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '촛불 사슴왕',
        speakerTitle: '영혼 포식자의 군주',
        text: '다섯 수호자를 모두 데리고 여기까지 오다니! 허나 내 뿔 위의 수천 촛불이 타오르는 한, 죽음조차 나를 가둘 수 없다!',
        fx: 'bossEntrance',
      },      {
        bg: 'b_stag',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'shock' },
          { pos: 'right', sprite: 'stag', name: '촛불 사슴왕', emotion: 'dark', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '촛불 사슴왕',
        speakerTitle: '영혼 포식자의 군주',
        text: '그 붉은 검… 기억난다. 십 년 전 내 뿔에 촛불 하나를 더 밝혀 준 소환사가 들고 있던 검이지.',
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
        text: '그 촛불, 오늘 돌려받으러 왔어.',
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
        speakerTitle: '카드 로드의 계승자',
        text: '빼앗긴 모든 소환사들의 영혼을 오늘 밤 별하늘로 돌려보내겠다! 카드 로드, 최종 결전 개시!',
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
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '사슴왕의 뿔을 장식하던 수천 개의 촛불이 일제히 은빛 반딧불이가 되어 밤하늘로 피어올랐다.',
        fx: 'flash',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'shock' },
        ],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '그 가운데 붉은 불빛 하나가 내려와, 카인의 검 끝에 잠시 머물렀다.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'shock' },
        ],
        speakerSlot: 'left',
        speakerName: '이리스의 목소리',
        speakerTitle: '적염의 소환사',
        text: '많이 컸구나, 카인. 내가 멈춘 곳을 지나 여기까지 왔네.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'smile' },
        ],
        speakerSlot: 'center',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '스승님… 늦어서 미안해요. 이제 쉬셔도 돼요.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'smile' },
        ],
        speakerSlot: 'left',
        speakerName: '이리스의 목소리',
        speakerTitle: '적염의 소환사',
        text: '불씨는 네게 두고 갈게. 꺼뜨리지 말고, 다음에 오는 사람의 길을 밝혀 줘.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'center', sprite: 'kain', name: '카인', emotion: 'normal' },
        ],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '붉은 불빛은 별들 사이로 올라갔다. 카인의 검에는 작은 불씨 하나가 남았다.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'seraph', name: '대천사 미카엘', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '백은 대성당의 종이 천 년 만에 기쁜 소리로 울렸다.',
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
        text: '장부에서 지운 이름을 모두 다시 적었어요. 이리스 님 이름은 맨 앞에 적었어요.',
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
        text: '이제 성당의 빛은 아무도 바치지 않아요. 누군가를 지키는 데만 쓸 거예요.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'normal' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'smile', isBoss: true, flip: true },
        ],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '망자의 계곡에서는 길을 잃었던 영혼들이 녹스의 혼불을 따라 별까지 걸어갔다.',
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
        text: '죽은 사람들 목소리는 하나도 무섭지 않았어. 집에 가고 싶다는 말뿐이었거든.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'right',
        speakerName: '마왕 루시퍼',
        speakerTitle: '망자의 계곡의 수호자',
        text: '천 년 만에 눈을 감는구나. 고맙다, 길잡이여.',
      },
      {
        bg: 'dark',
        actors: [
          { pos: 'left', sprite: 'nox', name: '녹스', emotion: 'smile' },
          { pos: 'right', sprite: 'demon', name: '마왕 루시퍼', emotion: 'normal', isBoss: true, flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '녹스',
        speakerTitle: '심연의 소환사',
        text: '잘 자, 루시퍼. 이제 내가 지킬게.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'left',
        speakerName: '카인',
        speakerTitle: '적염의 검사',
        text: '다들 다시 모였네. 이제 돌아가자. 발렌 대장님한테 스승님 이야기를 해 드려야지.',
      },
      {
        bg: 'light',
        actors: [
          { pos: 'left', sprite: 'kain', name: '카인', emotion: 'smile' },
          { pos: 'center', sprite: 'sera', name: '세라', emotion: 'smile' },
          { pos: 'right', sprite: 'nox', name: '녹스', emotion: 'smile', flip: true },
        ],
        speakerSlot: 'narrator',
        speakerName: '연대기 기록',
        text: '그날 밤 카드 로드 위로 새 별자리 하나가 떴다. 사람들은 그것을 촛불의 봉인이라 불렀다.',
      },
    ],
  },
};

export function getVnScript(id?: string): VnScript | undefined {
  if (!id) return undefined;
  return VN_SCRIPTS[id] ?? MID_SCENES[id];
}
