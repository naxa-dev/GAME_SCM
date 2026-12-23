/** Short talks in the middle of each land (gates 3, 8 and 12), and what a rival says when met again. */
import type { MasterDef, SaveData } from '../types';
import { isHeroOpen } from './heroes';
import type { VnActor, VnScript } from './vnScripts';

type HeroId = MasterDef['id'];
type Who = { sprite: string; name: string; title: string };

const HERO: Record<HeroId, Who> = {
  roan: { sprite: 'roan', name: '로안', title: '잿빛 전술가' },
  erin: { sprite: 'erin', name: '에린', title: '고대숲의 조련사' },
  chloe: { sprite: 'chloe', name: '클로에', title: '만년설의 마도사' },
  kain: { sprite: 'kain', name: '카인', title: '적염의 검사' },
  sera: { sprite: 'sera', name: '세라', title: '성광의 사제' },
  nox: { sprite: 'nox', name: '녹스', title: '심연의 소환사' },
};

interface MidTalkDef {
  id: string;
  bg: string;
  title: string;
  chapterLabel: string;
  preferredHero: HeroId;
  foe: Who;
  heroSays: [string, string, string];
  roanSays?: [string, string, string];
}

/** Lines go rival, hero, rival. */
function buildTalk(def: MidTalkDef, heroId: HeroId): VnScript {
  const me = HERO[heroId];
  const says = heroId === 'roan' && def.roanSays ? def.roanSays : def.heroSays;
  return {
    id: def.id,
    title: def.title,
    chapterLabel: def.chapterLabel,
    lines: says.map((text, i) => {
      const mine = i === 1;
      const actors: VnActor[] = [
        { pos: 'left', sprite: me.sprite, name: me.name, emotion: mine ? 'angry' : 'normal' },
        { pos: 'right', sprite: def.foe.sprite, name: def.foe.name, emotion: i === 2 ? 'angry' : 'normal', flip: true },
      ];
      return {
        bg: def.bg,
        actors,
        speakerSlot: mine ? 'left' : 'right',
        speakerName: (mine ? me : def.foe).name,
        speakerTitle: (mine ? me : def.foe).title,
        text,
      };
    }),
  };
}

const S = (sprite: string, name: string, title: string): Who => ({ sprite, name, title });

const TALK_DEFS: MidTalkDef[] = [
  {
    id: 'forest_3_pre',
    bg: 'forest',
    title: '밤마다 들리는 울음',
    chapterLabel: '고대 수림 3관문',
    preferredHero: 'nox',
    foe: S('beast', '야수 조련사', '숲의 사냥꾼'),
    heroSays: [
      '밤마다 별 쪽에서 울음이 들려. 화난 소리가 아니야. 길 잃은 누굴 부르는 소리 같아.',
      '부르는 소리라… 성좌신왕이 무언가를 찾고 있다는 건가.',
      '그럼 네가 막아 줄 수 있어? 먼저 내 야수들부터 이겨 봐!',
    ],
    roanSays: [
      '밤마다 별 쪽에서 울음이 들려. 화난 소리가 아니야. 길 잃은 누굴 부르는 소리 같아.',
      '재앙이 우는 소리치고는 슬프네요. 숲 깊은 곳에서 직접 들어 봐야겠어요.',
      '그럼 네가 막아 줄 수 있어? 먼저 내 야수들부터 이겨 봐!',
    ],
  },
  {
    id: 'forest_8_pre',
    bg: 'forest',
    title: '말하는 바위',
    chapterLabel: '고대 수림 8관문',
    preferredHero: 'kain',
    foe: S('golem', '바위 수호병', '숲의 문지기'),
    heroSays: [
      '우르르… 뿌리… 아프다. 나… 지킨다.',
      '말이 통하네! 우리도 이 숲을 지키러 왔어.',
      '그럼… 힘으로… 보여라.',
    ],
    roanSays: [
      '우르르… 뿌리… 아프다. 나… 지킨다.',
      '말이 통하는군요. 우리도 세계수의 뿌리를 고치러 왔어요.',
      '그럼… 힘으로… 보여라.',
    ],
  },
  {
    id: 'forest_12_pre',
    bg: 'forest',
    title: '검은 초를 심은 사람',
    chapterLabel: '고대 수림 12관문',
    preferredHero: 'sera',
    foe: S('archer', '숲의 파수꾼', '세계수의 눈'),
    heroSays: [
      '은빛 로브를 입은 자가 세계수 밑에 검은 초를 심는 걸 봤어. 그날부터 숲이 병들었지.',
      '은빛 로브는 우리 대성당의 옷이에요. 제가 꼭 밝혀내겠어요.',
      '그 말이 진심인지 활로 물어보지. 피하지 마!',
    ],
    roanSays: [
      '은빛 로브를 입은 자가 세계수 밑에 검은 초를 심는 걸 봤어. 그날부터 숲이 병들었지.',
      '은빛 로브라면 백은 대성당 쪽이군요. 누가 꾸민 일인지 끝까지 밝혀내겠어요.',
      '그 말이 진심인지 활로 물어보지. 피하지 마!',
    ],
  },
  {
    id: 'fire_3_pre',
    bg: 'fire',
    title: '불을 무서워하는 늑대',
    chapterLabel: '용암 화구 3관문',
    preferredHero: 'kain',
    foe: S('wolf', '불꽃 늑대', '화구의 사냥꾼'),
    heroSays: [
      '크르르… 이 불은 우리 불이 아니다. 차갑다. 불인데… 운다.',
      '우는 불이라… 성좌신왕의 촛불이 여기까지 번졌구나.',
      '크르릉! 지나가려면 네 불이 진짜 뜨거운지 보여라!',
    ],
    roanSays: [
      '크르르… 이 불은 우리 불이 아니다. 차갑다. 불인데 차갑다.',
      '차가운 불이라니… 성좌신왕의 검은 촛불이 화구까지 번졌군요.',
      '크르릉! 지나가려면 네 결의가 진짜 뜨거운지 보여라!',
    ],
  },
  {
    id: 'fire_8_pre',
    bg: 'fire',
    title: '용왕의 옛 부하',
    chapterLabel: '용암 화구 8관문',
    preferredHero: 'nox',
    foe: S('knight', '적염 선봉 기사', '용왕의 근위대'),
    heroSays: [
      '바하무트님은 부하의 이름을 모두 외우던 왕이셨다. 지금은 나도 못 알아보시지.',
      '저주가 걷히면 다시 네 이름을 부를 거야.',
      '그 말을 믿고 싶군. 그러니 나를 넘을 만큼 강해야 한다!',
    ],
    roanSays: [
      '바하무트님은 부하의 이름을 모두 외우던 왕이셨다. 지금은 나도 못 알아보시지.',
      '검은 촛불만 걷어 내면 다시 당신 이름을 부르실 거예요.',
      '그 말을 믿고 싶군. 그러니 나를 넘을 만큼 강해야 한다!',
    ],
  },
  {
    id: 'fire_12_pre',
    bg: 'fire',
    title: '화산이 멈추지 않는 까닭',
    chapterLabel: '용암 화구 12관문',
    preferredHero: 'sera',
    foe: S('mage', '열풍 술사', '화산의 파수꾼'),
    heroSays: [
      '용왕이 아파서 뒤척일 때마다 화산이 터져요. 우리는 그저 불길을 막고 있었을 뿐이에요.',
      '그럼 우리는 같은 편이네요. 길을 열어 주실래요?',
      '마지막 시험이에요. 이 불길도 못 견디면 용왕 앞에선 재가 될 테니까요.',
    ],
    roanSays: [
      '용왕이 아파서 뒤척일 때마다 화산이 터져요. 우리는 그저 불길을 막고 있었을 뿐이에요.',
      '목표는 같군요. 용왕의 고통을 끝낼 수 있게 길을 열어 주세요.',
      '마지막 시험이에요. 이 불길도 못 견디면 용왕 앞에선 재가 될 테니까요.',
    ],
  },
  {
    id: 'water_3_pre',
    bg: 'water',
    title: '얼음 속의 노래',
    chapterLabel: '만년설 요새 3관문',
    preferredHero: 'sera',
    foe: S('glacier', '빙하 거병', '요새의 성벽'),
    heroSays: [
      '이 얼음 아래에 예전 소환사들이 잠들어 있다. 모두 성좌신왕에게 진 자들이다.',
      '그분들을 깨울 방법은 없나요?',
      '왕이 쓰러지면 얼음도 녹는다. 너희가 그럴 수 있는지 내 방패로 재겠다.',
    ],
    roanSays: [
      '이 얼음 아래에 예전 소환사들이 잠들어 있다. 모두 성좌신왕에게 진 자들이다.',
      '그분들의 넋을 풀어 드릴 방법이 있나요?',
      '왕이 쓰러지면 얼음도 녹는다. 너희가 그럴 수 있는지 내 방패로 재겠다.',
    ],
  },
  {
    id: 'water_8_pre',
    bg: 'water',
    title: '세이렌의 부탁',
    chapterLabel: '만년설 요새 8관문',
    preferredHero: 'erin',
    foe: S('siren', '세이렌', '바다의 가수'),
    heroSays: [
      '레비아탄님은 원래 자장가를 좋아하셨어. 지금은 노래를 부르면 화를 내셔.',
      '검은 밀랍이 귀를 막은 거야. 우리가 꼭 씻어 줄게!',
      '그럼 내 노래부터 견뎌 봐. 끝까지 들으면 길을 알려 줄게.',
    ],
    roanSays: [
      '레비아탄님은 원래 자장가를 좋아하셨어. 지금은 노래를 부르면 화를 내셔.',
      '검은 촛불이 귀를 막은 모양이군요. 우리가 잠재워 드릴게요.',
      '그럼 내 노래부터 견뎌 봐. 끝까지 들으면 길을 알려 줄게.',
    ],
  },
  {
    id: 'water_12_pre',
    bg: 'water',
    title: '얼어붙은 깃발',
    chapterLabel: '만년설 요새 12관문',
    preferredHero: 'kain',
    foe: S('lancer', '창기병', '요새의 선봉'),
    heroSays: [
      '저 깃발이 보이나? 천 년 전 성좌신왕과 싸운 부대의 것이다. 아무도 돌아오지 못했지.',
      '그럼 우리가 저 깃발을 들고 돌아올게.',
      '하! 말은 잘하는군. 창을 받아라!',
    ],
    roanSays: [
      '저 깃발이 보이나? 천 년 전 성좌신왕과 싸운 부대의 것이다. 아무도 돌아오지 못했지.',
      '이번엔 반드시 살아 돌아와 저 깃발에 승전보를 새기겠어요.',
      '하! 말은 잘하는군. 창을 받아라!',
    ],
  },
  {
    id: 'light_3_pre',
    bg: 'light',
    title: '너무 조용한 성당',
    chapterLabel: '백은 대성당 3관문',
    preferredHero: 'sera',
    foe: S('griffin', '천마 기사', '성당의 날개'),
    heroSays: [
      '세라? 네가 왜 침입자들과 함께 있지? 어서 이쪽으로 와.',
      '성당 지하에 무엇이 있는지 아세요? 왜 아무도 내려가지 못하게 하죠?',
      '…그건 묻지 않기로 한 일이야. 더 가면 나도 널 막아야 해.',
    ],
    roanSays: [
      '멈춰라, 이방인이여! 순례 기간이 끝난 대성당에 왜 발을 들였지?',
      '성당 지하에서 검은 밀랍 냄새가 나요. 무엇을 숨기고 있는지 확인하겠어요.',
      '…그건 묻지 않기로 한 일이야. 더 가면 내 창으로 막겠다!',
    ],
  },
  {
    id: 'light_8_pre',
    bg: 'light',
    title: '꺼지지 않는 장부',
    chapterLabel: '백은 대성당 8관문',
    preferredHero: 'nox',
    foe: S('valkyrie', '발키리 근위병', '천상의 방패'),
    heroSays: [
      '해마다 이름 하나가 장부에서 지워진다. 우리는 그 까닭을 묻지 못했다.',
      '지워진 이름들은… 다 어디로 간 거지?',
      '그만! 듣고 싶지 않다. 내 검이 흔들리기 전에 끝내겠다!',
    ],
    roanSays: [
      '해마다 이름 하나가 장부에서 지워진다. 우리는 그 까닭을 묻지 못했다.',
      '지워진 이름들은… 다 어디로 간 거죠?',
      '그만! 듣고 싶지 않다. 내 검이 흔들리기 전에 끝내겠다!',
    ],
  },
  {
    id: 'light_12_pre',
    bg: 'light',
    title: '심문관의 손',
    chapterLabel: '백은 대성당 12관문',
    preferredHero: 'kain',
    foe: S('cleric', '백은 심문관', '성당의 심판자'),
    heroSays: [
      '나도 처음엔 반대했어요. 하지만 한 명을 바치면 천 명이 산다고 했죠.',
      '그 한 명한테도 물어봤어?',
      '…물어보지 않았어요. 그러니 저를 이기고, 다른 답을 보여 주세요.',
    ],
    roanSays: [
      '나도 처음엔 반대했어요. 하지만 한 명을 바치면 천 명이 산다고 했죠.',
      '희생을 당연하게 여기는 순간 지키는 의미도 사라져요. 다른 길을 열겠어요.',
      '…저도 그 답을 보고 싶어요. 저를 이기고 증명해 주세요.',
    ],
  },
  {
    id: 'dark_3_pre',
    bg: 'dark',
    title: '슬픈 귀족',
    chapterLabel: '망자의 계곡 3관문',
    preferredHero: 'nox',
    foe: S('reaper', '협곡의 사신', '영혼의 길잡이'),
    heroSays: [
      '이 계곡의 영혼들은 길을 잃었다. 성좌신왕의 왕관에 불려 가느라.',
      '길을 알려 주는 게 네 일이잖아.',
      '그래서 지키고 있다. 너희가 길인지, 또 다른 촛불인지 보자.',
    ],
    roanSays: [
      '이 계곡의 영혼들은 길을 잃었다. 성좌신왕의 왕관에 불려 가느라.',
      '성좌신왕의 촛불을 끄면 이 영혼들도 제자리를 찾을 수 있을 거예요.',
      '그래서 지키고 있다. 너희가 길인지, 또 다른 촛불인지 보자.',
    ],
  },
  {
    id: 'dark_8_pre',
    bg: 'dark',
    title: '루시퍼의 그림자',
    chapterLabel: '망자의 계곡 8관문',
    preferredHero: 'chloe',
    foe: S('vampire', '뱀파이어', '계곡의 귀족'),
    heroSays: [
      '루시퍼님은 천 년째 잠들지 못하셨습니다. 눈을 감으면 저주가 새어 나오니까요.',
      '잠들지 못한 채로 천 년을… 무엇을 붙들고 계신 거죠?',
      '네. 그러니 함부로 깨우지 마십시오. 자격이 없다면 여기서 쉬시죠.',
    ],
    roanSays: [
      '루시퍼님은 천 년째 잠들지 못하셨습니다. 눈을 감으면 저주가 새어 나오니까요.',
      '잠들지 못한 채로 천 년을… 대체 무엇을 붙들고 계신 거죠?',
      '네. 그러니 함부로 깨우지 마십시오. 자격이 없다면 여기서 쉬시죠.',
    ],
  },
  {
    id: 'dark_12_pre',
    bg: 'dark',
    title: '마지막 부탁',
    chapterLabel: '망자의 계곡 12관문',
    preferredHero: 'kain',
    foe: S('assassin', '그림자 암살자', '루시퍼의 눈'),
    heroSays: [
      '주인님이 명령하셨다. 강한 자가 오면 막지 말고 시험하라고.',
      '루시퍼가 우리를 기다린다고?',
      '그렇다. 자신을 쓰러뜨려 줄 누군가를. 검을 들어라!',
    ],
    roanSays: [
      '주인님이 명령하셨다. 강한 자가 오면 막지 말고 시험하라고.',
      '루시퍼님이 스스로 저주를 끊어 줄 상대를 기다리고 계셨군요.',
      '그렇다. 그 무게를 감당할 수 있는지, 검을 들어라!',
    ],
  },
  {
    id: 'twins_friend_pre',
    bg: 'neutral',
    title: '다시 만난 쌍둥이',
    chapterLabel: '10관문, 정예',
    preferredHero: 'kain',
    foe: S('twins', '쌍둥이', '길을 떠난 남매'),
    heroSays: [
      '또 만났네. 이제 이름으로 불러, 루미와 녹틸. 우리는 대성당의 명령을 듣지 않아.',
      '그럼 왜 길을 막고 있어?',
      '성좌신왕 앞에 서려면 지금보다 강해야 하거든. 봐주지 않을 테니 각오해!',
    ],
    roanSays: [
      '또 만났네. 이제 이름으로 불러, 루미와 녹틸. 우리는 대성당의 명령을 듣지 않아.',
      '그런데도 우리 앞을 가로막는 건 시험하겠다는 뜻이군요.',
      '성좌신왕 앞에 서려면 지금보다 강해야 하거든. 봐주지 않을 테니 각오해!',
    ],
  },
];

const TALK_MAP: Record<string, MidTalkDef> = Object.fromEntries(TALK_DEFS.map(d => [d.id, d]));

/** Static default map uses Roan so unjoined companions never appear prematurely. */
export const MID_SCENES: Record<string, VnScript> = Object.fromEntries(
  TALK_DEFS.map(d => [d.id, buildTalk(d, 'roan')])
);

/** Resolves a mid-region talk dynamically: uses the preferred companion if unlocked, otherwise falls back to Roan. */
export function getMidScene(
  id: string,
  save?: Pick<SaveData, 'heroesUnlocked' | 'clearedStages'>
): VnScript | undefined {
  const def = TALK_MAP[id];
  if (!def) return undefined;
  if (!save) return MID_SCENES[id];
  const speaker: HeroId = isHeroOpen(save, def.preferredHero) ? def.preferredHero : 'roan';
  return buildTalk(def, speaker);
}

/** What a rival says the second, third and fourth time, by sprite. */
export const AGAIN: Record<string, [string, string, string]> = {
  archer: ['이번엔 바람이 내 편이야.', '아직도 안 돌아갔어? 화살은 충분해!', '네 걸음을 모두 봐 뒀어. 이제 맞힐 차례야.'],
  golem: ['또… 왔다. 더… 단단해졌다.', '무너지지… 않는다.', '마지막 문… 나다.'],
  beast: ['지난번 냄새를 기억하고 있지!', '오늘은 더 큰 녀석들을 데려왔어!', '마음껏 날뛰어라, 얘들아!'],
  mage: ['불길을 조금 더 올려 볼까요?', '지난번보다 뜨거울 거예요.', '화산 전체가 제 편이에요!'],
  knight: ['다시 만났군. 이번엔 물러서지 않는다.', '방패를 새로 벼려 왔다!', '용왕의 이름으로, 여기까지다!'],
  wolf: ['크르릉! 또 너냐!', '이번엔 목덜미를 문다!', '무리를 모두 불렀다. 크르르!'],
  lancer: ['창끝이 얼어붙기 전에 끝내지.', '지난번 상처가 욱신거리는군. 갚아 주마!', '마지막 돌격이다!'],
  siren: ['새 노래를 준비했어요.', '귀를 막아도 소용없어요.', '이 노래가 끝나면 모두 잠들 거예요.'],
  glacier: ['얼음이 더 두꺼워졌다.', '천 년을 버텼다. 하루쯤 더 버틴다.', '나를 부수면 길이 열린다. 할 수 있다면.'],
  cleric: ['다시 오셨군요. 기도를 마칠 때까지 기다려 드리죠.', '당신의 눈빛이 자꾸 마음에 걸려요.', '이번이 마지막 심문이에요.'],
  griffin: ['하늘에서 보면 빈틈이 다 보여.', '날개를 다시 펼 때가 됐군!', '여기서부터는 구름 위의 싸움이다!'],
  valkyrie: ['흔들리지 않겠다. 이번엔.', '너희의 검이 전보다 무거워졌군.', '마지막 방패는 나다. 부숴 봐라!'],
  assassin: ['뒤를 조심해.', '그림자는 지치지 않는다.', '이번엔 네가 나를 찾아봐.'],
  vampire: ['차 한잔하실 시간도 없으시군요.', '밤은 기니 천천히 하시죠.', '오늘 밤은 제가 주인입니다.'],
  reaper: ['네 이름은 아직 장부에 없다.', '길을 잃었나? 안내해 주지.', '마지막 길목이다. 돌아갈 수 있을 때 돌아가라.'],
};
