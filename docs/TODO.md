# 해야 할 일 (나중에)

평가에서 나왔지만 이번에는 하지 않은 큰 작업입니다. 위에 있을수록 효과가 커요. (2026-12-22 정리: 끝난 일은 지우고, 덱 화면 항목을 한곳으로 모았어요.)

## 직접 해야 할 일 (출시 전, 2026-12-23 정리)
코드로는 할 수 없고 직접 결정하거나 콘솔·웹에서 처리해야 하는 일이에요.
- **Play Console 등록:** 순서와 답은 `docs/PLAY_CONSOLE.md`. 개인정보처리방침(https://naxa-dev.github.io/privacy.html)과 app-ads.txt는 올렸고, 앱의 `PRIVACY_URL`과 문의 메일(`sounghan94@gmail.com`)에 넣었어요. 남은 일: 계정 종류(개인/조직) 결정, 업로드 키 만들기, 출시 빌드 올리기.
- **배경음악 사용권:** 배경음악 8곡을 상업적으로 써도 되는지 확인하고, 필요하면 출처 표기를 정하기.
- **플레이 콘솔:**
  - '타겟층 및 콘텐츠'에서 대상 연령을 **만 13세 이상**으로 설정하기(앱의 광고 설정과 개인정보처리방침이 이 기준이에요).
  - 데이터 보안(Data safety) 양식에 **광고 ID 수집**(AdMob)을 적기.
- **유료 상품(결제):** 출시 계획인 2배속·광고 제거를 팔려면 상점에 유료 상품 자리가 필요해요. 결제를 붙일 때 상점 탭 구성(지금은 '무료 선물 / 카드 팔기')과 광고 제거를 산 사람에게 '광고 보고 받기' 선물을 어떻게 보여 줄지 정하기. 유료 그림(`shop_noads.png`, `shop_speed2x.png`)은 준비돼 있어요(`shop_pass.png`는 패스를 팔지 않으므로 쓰지 않음). 구매 여부는 세이브에 두지 말고 Play 결제의 구매 복원으로 확인하기.
- **보석은 돈으로 팔지 않아요** (밸런스 6단계 확인: 판매는 2배속·광고 제거뿐, 보석·카드·장비·패스는 팔지 않음). 그래서 `shop_pass.png`·보석 팩 그림은 쓰지 않아요. 게임 안 확률표(보석 소환·골드 소환·조합·관문 보상)는 이미 있어요.
- **출시 빌드 전 동기화:** `npm run build` 뒤 `npx cap sync android`로 안드로이드 쪽 파일을 최신으로 맞추기. 지금 `android/app/src/main/assets/public`은 예전 빌드라 '꾸미기' 같은 옛 문구가 남아 있어요.

## 밸런스 메모 (화면 평가 1회차, 2026-12-24, 나중에 볼 것)
화면 평가는 밸런스를 바꾸지 않는 규칙이라 적어만 두었어요. 출시 전에 밸런스 세션에서 시뮬레이션으로 확인하기.
- **4관문(강적)이 벽:** 빈 저장에서 시작한 '처음 하는 사람' 평가자가 국경 4관문에서 19번 연속 졌어요. 가장 먼저 볼 것. 속성 상성(1.5배)을 3관문 전에 알려 주는 안내가 없다는 지적도 함께 봐요.
- **튜토리얼 구간이 셈:** 1관문 상대가 4턴 만에 생물 6마리를 깔고, 2관문은 한 턴에 19피해가 나와요.
- **재도전 체력 보너스:** 연속으로 지면 받는 체력 보너스가 +18에서 더 오르지 않아요(`screens.ts` courage: min(3,n)×6). 4관문 벽과 함께 보기.
- **다시 깬 관문 보상:** 26골드로 적어요.
- **판매가 차이:** 많이 진행한 저장에서 ★ 카드 판매 10골드와 장비 판매 150골드의 차이가 커요.

시험해 본 안 (2026-12-24, 적용했다가 사용자 지시로 되돌림, 커밋 6854f43): 국경 2관문 easy·체력 22, 3관문 체력 23, 4관문 체력 24, 보스 normal·체력 26으로 바꾸면 기준선 첫 도전 승률(주인공 6명×60판, `tests/sim/stage3.sim.ts` SET=world FILTER=border)이 99/64/70/72/52% → 99/88/78/78/67%. 체력만 낮추면(2관문 24→20) 64→66%로 거의 안 움직였고, 보스는 hard에서 체력 20→17로 내려도 52→53%라 AI 단계가 원인. 검은 촛불 국경은 93/45/68/39/56 → 93/49/72/50/49%(240판)로 오차 범위. 함께 시험한 것: 재도전 보너스 연속 5패까지(최대 +30), 다시 깬 관문 골드 max(40, 보상×0.7).

## 화면 평가 남은 것 (2026-12-24, 27개 화면 평가 5회차 뒤)
전투 뺀 21개 화면, 재미 뺀 5항목 평균 6.50 → 6.46 → 6.68 → 6.48 → **6.76** (목표 9 못 닿음). 코드로 고칠 수 있는데 시간 안에 못 한 것:
- **카드 단계 말이 화면마다 다름:** 별(★)·홀로(일반~전설)·Lv가 소환·조합·덱에서 설명 없이 섞임. 세 화면에 같은 짧은 설명 한 줄을 두기.
- **덱 칸 아래 표시 세 가지:** '가득', '덱 n장', '⇄ 바꿔 넣기'. 바꿔 넣기 안내는 맨 위 줄에 한 번만.
- **조합 결과(5.4점):** 등급이 올라도 결과 카드 한 장과 글자만. 전·후 카드를 나란히, 바뀐 수치 강조. 실패해서 돌아온 3장은 ×3 한 칸으로.
- **조합 제단:** 고른 카드가 못 쓰는 카드처럼 어두워짐(고른 카드는 밝게+금테). 같은 카드 5장이 없는데 빈 제단이 '고급 94%'를 보임. 자동 채우기가 섞인 재료를 넣으면 버튼에 '섞임' 표시.
- **덱:** 긴 '넣었어요: …' 안내가 360·1280에서 규칙 줄 위로 겹침, '덱 크게 보기'의 비용 분포가 오른쪽에서 잘림, 덱 2개면 '+ 새 덱' 탭이 잘림.
- **지역 길:** 세로 화면에 '별 상자' 제목이 없음(가로에만). 위 정보판이 화면 1/3을 차지해 5관문 보스가 첫 화면에 안 보임.
- **자유 대전:** 잠긴 상대 칸에 '○○ 수호자 후' 같은 짧은 조건 글.
- **첫 주인공 고르기:** 잠긴 주인공 이름 아래 '용암 화구 보스'만 있어 그 주인공이 보스처럼 읽힘 → '용암 화구 보스를 이기면 합류'. 가로 화면에서 능력치 줄이 빠짐.
- **꾸미기:** 3세트 → 2세트로 바뀔 때 '잃는 효과'에 2세트에도 남는 줄까지 들어감(`screens.ts` 세트 비교).
- **설정:** '끌어서만/누르기도', 잠긴 2배속에 설명 한 줄. 기록 옮기기에서 코드를 넣기 전에도 '불러오기'가 금색.
- **이야기 장면:** 위쪽 '지난 대사·자동·속도·건너뛰기'가 테두리 없는 작은 글씨라 버튼으로 안 보임.
- **평가 부탁 창:** 이번 실행에서 이긴 뒤에만 뜨게 바꿔서, 평가자 자동 조작으로는 띄우지 못해 4·5회차 점수가 없음.

## 이야기 다듬기 (2026-12-23)
설정은 `docs/STORY_BIBLE.md`. 편집 평가 5.1 → 8.7. 출시 뒤로 미룬 것: 지형 규칙 설명을 대사 대신 지형 배너로 옮기기(대사에서는 이미 뺐음), 쌍둥이 첫 만남과 재회를 가르는 VnLine 조건(requiresStage) 코드, 출시 빌드 전 `npx cap sync android`로 바뀐 장면 반영.

## 화면 평가 마무리 (2026-12-23)
모든 화면과 창을 평가 3종(시각·사용성·출시 품질) 평균 8.5 이상으로 마쳤어요. 마지막 묶음: 자유 대전·오늘의 촛불·시련의 탑·규칙 안내(시각 8.6, 사용성 8.6, 품질 8.75), 첫 시작·관문 브리핑·카드 상세·이야기 장면·평점·전투 결과(시각 8.3, 사용성 8.6, 품질 8.7).
출시 뒤로 미룬 것: 전투 중 규칙 보기, 자유 대전 상대별 보상 차등, 촛불 남은 시간 실시간 갱신과 이긴 날 다음 할 일, 탑 5층 난이도 곡선과 층 사다리 그림, 규칙 카드 캡션과 기술 쪽 그림, 평점 창을 승리 직후에 띄우기와 Play 인앱 리뷰, 전투 결과 창 포커스 이동과 광고 버튼 위치, 이야기 대사 화면 읽기 알림, 큰 JS 청크 나누기.

## 전체 평가 기록 (2026-12-22, 6개 화면 + 월드맵·전투 + 스토리)
- 점수: 7.9 → 8.2 → 8.3 → 8.2 (4회, 목표 8.5 미달). 그림을 다 그리면 약 8.5~8.7로 봤어요.
- 남은 지적: 조합 결과가 '같은 속성' 약속을 어김(crafting.ts 종족 풀 분기), 전투 손패 카드 효과 글자 7.9px·설명 패널이 떠오른 카드에 가려짐, 도감에서 찾았지만 지금 0장인 카드가 '못 찾음'처럼 회색, 회차 전환 전체 화면 타이틀 카드와 진 엔딩 결산 화면 없음, 지역 길 4관문 라벨이 버튼 패널에 가려짐, 브리핑의 '1회차보다 강해요'를 '보통보다 강해요'로, 1턴 소울 표시 분모가 바뀜, 전투 메뉴·나가기 확인 창 장식 없음. (덱 트레이 크기 지적은 덱 화면 개편으로 끝났어요.)

## 그림과 움직임
- **주인공 시작 모자:** 여섯 주인공의 무료 시작 모자가 모두 같은 철제 서클릿이라, 스토리 장면에서 동료끼리 구분이 흐려져요(전체 평가 지적). 주인공마다 다른 기본 머리 장비 그림이 필요해요.
- **일반 생물 그림 밀도:** 지금은 약 48px이라, 크게 보면 주인공보다 거칠어요. 같은 밀도로 다시 그리기.
- **설정 화면 그림:** 지금은 상점 주인 그림을 다시 쓰고 있어요. 설정 화면만의 캐릭터를 하나 넣기.
- **도감 색감:** 도감의 밝은 양피지가 다른 화면의 어두운 톤과 달라요.
- **메인 화면 아이콘 다시 그리기:** 아래 "메인 화면 아이콘 목록"을 보세요.

### 메인 화면 아이콘 목록
메인 화면의 메뉴 아이콘과 작은 표시를 한 그림체로 다시 그려야 해요. 지금 것은 임시로 직접 찍은 16칸 그림이라 완성도가 모자라요.
- 지금 파일: `public/assets/ui/icons/*.png` (16×16, 투명 배경). 메인 화면은 이 중 8개(deck, craft, summon, store, codex, mission, dress, chest)만 써요. 나머지 9개(gem, gold, sword, duel, lock, star, candle, tower, gear)는 그려만 두었고 아직 화면에 쓰지 않아요.
- 크기: 화면에서는 휴대폰 28px, 태블릿·PC 42px로 보여요(`main.css`의 `.home-screen .hm-ic`). 16칸 그림이라 1.75배라서 칸이 살짝 번져요. 새로 그릴 때 14칸으로 그리면 딱 2배·3배가 되고, 16칸을 유지하면 크기를 32px·48px로 바꾸면 돼요.
- 그림을 찍는 스크립트는 이 PC의 `D:/groot/2026/AI/SCM_ART/icons/hand/draw.py`에 있어요(깃에는 없음). ComfyUI로 만든 첫 시도는 같은 폴더 위 `icons/raw`, `icons/raw2`에 있는데 작게 줄이면 뭉개져서 쓰지 않았어요.
- 맞출 기준: 기존 금색 톱니(`public/assets/ui/gear.png`), 탑, 촛불처럼 금색·남색 위주, 위는 밝고 아래는 그늘, 어두운 받침 위에서도 모양이 보이는 테두리.

| 파일 | 쓰는 곳 | 그림 |
|---|---|---|
| deck | 하단 메뉴 덱 | 카드 두세 장 |
| craft | 하단 메뉴 조합 | 카드 여러 장이 하나로 합쳐짐 (지금은 모루 위 카드) |
| summon | 하단 메뉴 소환 | 마법진에서 카드가 떠오름 |
| store | 하단 메뉴 상점 | 동전 주머니 |
| codex | 하단 메뉴 도감 | 두꺼운 책 |
| mission | 왼쪽 메뉴 미션 | 두루마리 |
| dress | 왼쪽 메뉴 꾸미기 | 왕관 |
| chest | 왼쪽 메뉴 별 상자 | 보물 상자 |
| gem, gold | 위쪽 보석·골드 | 보석, 동전 더미 (골드가 상점 주머니와 헷갈리지 않게) |
| sword, duel | 이어하기, 자유 대전 버튼 | 칼 하나, 엇갈린 칼 두 개 |
| lock, star | 잠김 표시, 지역 별 | 자물쇠, 별 |
| candle, tower, gear | 오늘의 촛불, 시련의 탑, 설정 | 촛불, 탑, 톱니 |

- 평가 기록: 메인 화면 엄격 평가 6.6 → 7.4 → 8.0 → 8.1 → 7.6 → 8.4 → 8.7(7회차) → 7.8 → 7.6. 화면은 7회차 모습으로 되돌렸고, 아이콘만 지금 그림으로 바뀌었어요. 뒤의 두 평가는 "그림체 통일"(아이콘, 받침, 제목이 한 게임처럼 보이는지)을 크게 봤어요.

### 덱 화면 아이콘 목록
덱 화면 평가(10회 + 2026-12-22 출시 평가)에서 아이콘 때문에 깎인 부분과 제안이에요. 지금은 글자나 기호로 대신하고 있어요.
- **보관함 속성 탭 아이콘** (`.dk-els`, 불·물·숲·빛·어둠·무속성): 작고 흐려서 무엇을 거르는지 잘 안 보여요. 이름 없이 그림만으로 알아볼 수 있게 다시 그리기.
- **필터 아이콘**(깔때기 모양, `LOBBY_ICONS.filter`): "더 거르기"로 읽히지 않아요. 24px 픽셀 깔때기로, 등급·종류·종족 거르기가 그 안에 있다는 게 보이게.
- **잠긴 주인공 얼굴** (주인공 패널, 휴대폰): 지금은 빈 자물쇠만 보여요. 흐린 얼굴 위에 자물쇠가 얹힌 그림이 필요해요.

| 위치 | 제안 |
|---|---|
| 빈 자리 채우기 | 마법봉 또는 카드 더미 + 화살표 |
| 추천 덱 | 주사위 또는 섞기 화살표 |
| 되돌리기 | 반시계 화살표 |
| 등급 올리기 | 위쪽 화살표가 붙은 보석(또는 별) |
| 덱 삭제 | 픽셀 휴지통 또는 꺼진 촛불 |
| 이름 변경 | 연필을 24px로 키우거나 깃펜 (지금 14px 연필) |
| 빈 자리 칸 | 점선 카드 슬롯 또는 촛불 실루엣 (지금은 '+') |
| 교체 모드 | 후보 카드 위 ⇄ 양방향 화살표 |
| 같은 카드 장수 | 겹친 카드 모양 배지 (지금은 '×2') |
| 유파 A/B | 유파별 문장 또는 깃발 두 종 |
| 덱 탭 | 주인공 얼굴 미니 아이콘 |
| 넣을 카드만 | 체크한 카드 |
| 비용 분포 | 소울 촛불 |
| 덱 크게 보기 | 카드 여러 장이 펼쳐진 모양 |

### 소환 화면 아이콘 목록
소환 화면 엄격 평가(2026-12-22)에서 그림을 다시 그려야 고칠 수 있다고 나온 것들이에요. 화면 코드는 `screens.ts`의 `renderShop()`이에요.
- **소환 종류 타일 3종** (`public/assets/ui/menu_star.png`, `menu_elem.png`, `menu_boss.png`, 화면에서 56px): 속성은 팔레트나 쿠키처럼, 보스는 부족 가면처럼 보여서 무엇을 뽑는지 읽히지 않아요. 셋의 무게도 달라요. 상시 = 촛불 소환진, 속성 = 다섯 속성 문장이 둘러싼 원, 보스 = 왕관 쓴 용 머리. 외곽선 굵기와 팔레트를 맞춰요. 이름이 "일반"에서 "상시"로 바뀌었어요.
- **속성 고르기 아이콘 5종** (`pxElementIcon`, 지금 18px): 너무 작아요. 빛은 반짝이나 나침반처럼, 어둠의 초승달은 어두운 칸에서 잘 안 보여요. 24~28px에 맞게 다시 그리기.
- **보스 고르기 얼굴 9종**: 지금은 카드 얼굴 그림을 줄여 써서 뭉개지고 어두워요. 32×32 머리만 따로 그린 얼굴이 필요해요.
- **광고 표시 아이콘**: 광고 보고 무료 소환 버튼에 붙일 작은 영상(▶) 픽셀 아이콘이 없어요.
- **보스 소환 전용 팩 그림**: 보스 소환은 지금 그 보스 속성의 팩(`renderPackHtml`)을 그대로 써요. 보스 그림자와 금빛 봉인이 있는 보스 전용 팩이 있어야 "보스를 뽑는다"는 기대가 살아요.
- **상시 소환 대표 그림**: 상시 소환은 카드 세 장만 보여요. 제단과 촛불이 있는 상시 소환만의 그림이 있으면 첫 화면 인상이 강해져요.
- **보석 "+" 배지, "‹ 홈" 화살표, "›"**: 지금은 글자 기호예요. 화면 전체를 픽셀 그림체로 맞추려면 작은 픽셀 그림으로 바꾸기.
- 평가 기록: 소환 화면 엄격 평가 6.0 → 7.6 → 7.0 → 7.5 → 8.0 → 8.2 → 8.3 → 7.8(8회차). 8회차에서 공개 순서를 ★ 먼저로 바꾸자, 이번에는 마지막 카드가 홀로 "희귀 이상" 확정 카드가 아닐 수 있게 됐어요. 남은 것: 확정 칸 카드(뽑은 순서 10번째)에 "확정" 표시 붙이기와 문구를 "10장 중 1장 확정"으로, 1회·10회 버튼 위치 고정, "중복" 카드가 조합 재료라는 안내, 속성 고르기 칸에 이름.

### 소환 화면 남은 일 (2026-12-23 출시 평가 뒤, 추후 진행)
- **종류 탭 위치:** 상시·속성·보스 타일(높이 약 83px)을 앱바 바로 아래 44px 납작 탭(상점과 같은 모양)으로 옮기기. 카드가 커지고 시선이 위아래로 오가지 않아요. 덱·조합과 같이 쓰는 CSS를 건드리니 덱 화면 CSS 정리와 함께 하는 게 좋아요.
- **보스 소환 잠금 여부:** 지금은 보스 9종을 처음부터 다 고를 수 있어 후반 보스(루시퍼, 수르트 등)가 미리 보여요. 아직 만나지 않은 지역의 보스를 잠글지 정하기.

### 도감 화면 아이콘 목록
도감 엄격 평가(2026-12-22)에서 그림을 다시 그려야 고칠 수 있다고 나온 것들이에요. 화면 코드는 `screens.ts`의 `renderCollection()`이에요.
- **무속성 장 탭 아이콘**: 톱니나 동전처럼 보여서 "무속성"으로 읽히지 않아요. 다른 속성 아이콘과 같은 그림체로 회색 원에 균형 문양이나 빈 마름모.
- **냉기 탭 아이콘**: 물방울이라 장 이름 "냉기"와 맞지 않아요. 눈 결정이나 얼음 결정으로.
- **홀로 등급 표식 5종**: 작은 카드의 테두리 색만으로는 일반·고급·희귀·영웅·전설이 잘 구분되지 않아요. 등급별 작은 픽셀 휘장.
- **못 찾은 칸 그림**: 지금은 "?" 글자뿐이에요. 그 생물의 그림자 실루엣이나 속성 문장을 어둡게 깐 칸이면 모으고 싶은 마음이 커져요.
- **보상 탭 아이콘**: 지금은 별 하나라 카드 희귀도 ★와 헷갈려요. 상자나 리본 메달로.
- 평가 기록: 도감 엄격 평가 5.8 → 7.1 → 7.3 → 7.3 → 7.4 → 6.9 → 6.8(7회차). 7회차는 아이콘을 다 그리면 약 7.4로 봤어요. 7회차가 짚은 "장 끝" 등급 칸 합계가 찾은 수와 안 맞던 문제는 고쳤어요(카드마다 가장 높은 등급 하나로 셈). 8회차(2026-12-23, 출시 평가 3인) 평균 7.0에서 지적된 것은 모두 고쳤어요: 보상 쪽 뒤로 가기, 360×640 카드 크기, 다 모은 장 탭 흐림, 세로 태블릿 펼침, 들어올 때 여는 쪽, 도감으로 돌아오는 길, 잠긴 소환·조합 표시, 사슴왕 단서, 장 끝 '지금 없음' 칸, 단위 '종', 새 카드 기록을 세이브 안으로, 이름 찾기, 덱에서 보기, 장을 넘는 앞뒤 넘기기.
- 남은 것:
  - 작은 카드의 정보 과밀(속성 아이콘 빼고 홀로 등급을 크게)
  - "모두 받기" 카드가 차례로 뒤집히는 연출과 장을 다 모았을 때의 연출
  - 카드 상세 위쪽 정리
  - main.css의 "Codex round 2~6" 덧칠 블록 하나로 합치기: 화면이 바뀌지 않는 정리라 여섯 크기를 다시 확인해야 해서, 덱 화면 CSS 정리 때 함께 하기
  - 첫 방문 때 이미 찾은 카드는 '새 카드'로 치지 않아요(시작 카드 18장에 표시가 한꺼번에 붙지 않게). 튜토리얼 카드를 새 카드로 보여 줄지는 나중에 정하기

### 조합 화면 아이콘 목록
조합 화면 엄격 평가에서 나온 아이콘 제안이에요. 지금은 글자로 대신하고 있어요. 위 메인 화면 아이콘과 같은 그림체(16칸, 금색·남색, 어두운 받침 위 테두리)로 그리면 돼요.

| 그림 | 쓰는 곳 | 지금 |
|---|---|---|
| 빨간 동전에 느낌표 | 골드가 모자랄 때 조합 비용 옆 | "N 부족" 빨간 글자 |
| 휴지통 또는 되돌리기 | 비우기 버튼 (아이콘 버튼으로 줄여 자리 확보) | 글자 버튼 |
| 마법봉 | 자동으로 넣기 / 나머지 자동으로 채우기 | 글자 버튼 |
| "+" 룬 | 빈 제단 칸 안 (누를 수 있다는 신호) | 빈 금테 칸 |
| 깨진 보석 | 등급이 내려갈 수 있다는 경고 | 주황 글자와 주황 테두리 |
| 상자 또는 왕관 | 천장 게이지 끝 "확정" 표시 | 마름모 10개 |
| 숫자 배지 | 필터 버튼에 켜진 필터 개수 | 버튼이 밝아지기만 함 |
| 등급 색 링과 위 화살표 | 같은 카드 3장일 때 결과 칸 | 어두운 카드 위 "▲" 글자 |
| 촛불 또는 봉인 | 천장 게이지 앞 | 마름모 점만 있음 |
| 빈 지갑 | 골드 부족 안내 줄 앞 | 주황 글자 |
| 작은 "×" | 제단 카드 오른쪽 위 (누르면 빠진다는 표시) | 없음 |
| 등급 보석 (◆ 계열) | 필터의 등급 칩 | 등급 이름 글자 |
| 촛불 10개 (켜질수록 확정에 가까움) | 천장 게이지 마름모 대신 | 금색 마름모 |
| 깔때기 | 필터 버튼 | 가로줄 세 개 |
| 돋보기 | 결과 화면 "자세히" | 글자 링크 |
| 속성 이름 툴팁 또는 작은 글자 | 속성 탭 아이콘 아래 | 아이콘만 |
| 상인 자루 | "카드 팔러 가기" 링크 앞 | 글자 링크 |
| 속성 문장(紋章) | 같은 속성 3장일 때 결과 카드 뒷면 | 기본 카드 뒷면 |
| 느낌표 방패 | 등급 섞기·마지막 귀한 카드·골드 부족 경고 줄 앞 | 주황 글자 |
| 자물쇠 겹침 | 목록에서 잠근 카드 | 목록에 안 나옴 |
| 열쇠 또는 왕관 | 천장 게이지 끝 (확정 보상 표시) | 없음 |
| 되돌리기 ↶ | 비우기 뒤 되돌리기 토스트 | 없음 |
| 눈꽃 | 냉기 속성 필터 (지금 물방울이라 이름과 안 맞음) | 물방울 |
| 주의 삼각형 | 위험 경고 문구 앞 | 주황 글자 |
| 반복 화살표 | 결과 화면 "다음 재료 채우기" | 글자 버튼 |
| 희귀도 별 보석 | 필터의 "희귀도 ★" 탭 | 글자 |
| 등급 보석 5종 | 확률 막대 각 칸 앞 | 글자 |

- 평가 기록: 조합 화면 엄격 평가 7.3 → 7.4 → 7.9 → 8.0 → 7.9 → 8.55 → 8.25 → 8.48 → 8.67 → 8.4 (10회차, 9.0 목표 미달). 6회차 뒤로는 8.3~8.7을 오가고, 회차마다 심사관이 앞 회차와 반대 방향을 요구하기도 해요(예: 확인 대기 자동 해제는 6회차에 버그로 지적됐다가 10회차에 다시 요구됨, 필터를 고르면 닫기는 8회차 요구였다가 10회차에 반대).
- 10회차 남은 지적(아이콘 제외): 결과 창이 열려도 포커스가 뒤 화면에 남고 Esc로 건너뛰기·닫기가 안 됨(PC 접근성), 골드 부족 버튼이 활성처럼 노란색, 세로 안내 문구 줄바꿈, 가로 자동 채우기 뒤 스크롤이 카드 아래 줄을 자름, PC 왼쪽 빈 공간·필터 아이콘 간격·카드 hover 없음, NEW 배지가 ★ 칩을 가림, 결과 카드 문구 10.5px, 제단에 있는 0장 카드를 누르면 빼기로.

### 상점 화면 아이콘 목록
상점 화면 엄격 평가(2026-12-22, 5회: 6.5 → 8.1 → 9.0 → 9.1 → 9.0 → 9.1)에서 나온 그림이에요. 지금은 CSS로 그린 임시 모양이나 회색으로 바꾼 그림을 쓰고 있어요.
- 맞출 기준: 위 메인 화면 아이콘과 같은 금색·남색 도트 그림체, 정수배로 키워도 칸이 번지지 않게.

| 파일 | 크기 | 쓰는 곳 | 그림 |
|---|---|---|---|
| `ui/st_ad_badge.png` | 32×16 | 무료 선물 칸의 광고 표시 | 작은 ▶ 재생 표시 (지금은 CSS 빨간 딱지) |
| `ui/shop_gift_claimed.png` | 128×128 | 오늘 받은 보석 선물 칸 | 열린 빈 선물 상자 (지금은 `shop_gift`를 회색으로) |
| `ui/pack_star_claimed.png` | 128×128 | 오늘 받은 무료 카드 칸 | 열린 빈 카드 꾸러미 (지금은 `pack_star`를 회색으로) |
| `icons/clock.png` | 12×12, 16×16 | "새 선물까지 N시간 M분" 표시 | 작은 시계 (지금은 CSS 고리) |
| `sprites/merchant_bust.png` (있으면 좋음) | 32×32 | 카드 팔기 쪽 상인 말풍선 | 상인 얼굴과 어깨 (지금은 전신 그림을 1배로) |

유료 상품을 만들 때 함께 그릴 그림: `ui/shop_speed2x.png`(128×128, 전투 2배속), `ui/shop_noads.png`(128×128, 광고 제거).

### 월드맵·지역 길 아이콘 목록
월드맵·지역 길 엄격 평가(2026-12-22, 5회: 6.4 → 7.7 → 8.3 → 8.7 → 9.1 → 9.2)에서 나온 그림이에요.
- 맞출 기준: 위 메인 화면 아이콘과 같은 금색·남색 도트 그림체.

| 파일 | 크기 | 쓰는 곳 | 그림 |
|---|---|---|---|
| `ui/icon_hard_candle.png` | 24×24 | 지도의 "검은 촛불" 모드 버튼, 지역 길의 "검은 촛불 · 수호자" 표시 | 검은 촛불. 지금은 분홍 글씨와 자물쇠로만 어려움 모드를 알려요 (먼저 하면 좋아요) |
| `ui/chest_star.png` (있으면 좋음) | 32×32 | 지역 길의 "별 보상" 제목, 받을 수 있는 별 상자 | 별이 박힌 작은 상자. 지금은 보상 카드 그림이 상자 역할을 해요 |
| 지역 길 배경 어두운 판 (있으면 좋음) | 지금 길 배경과 같은 크기 | 검은 촛불 모드의 지역 길 | 지역마다 어둡고 보랏빛이 도는 배경. 지금은 보통 모드와 같은 그림이에요 |

## 소리
- **클릭 소리 나누기:** 같은 클릭 소리를 115곳에서 써요. 버튼 종류별로 소리를 나누기.

### 배경음악 목록
지금은 8곡이 있고, 모두 약 2분짜리를 반복해요 (`public/assets/bgm`, `src/audio/bgm.ts`의 `BgmTrack`).

| 곡 | 길이 | 쓰는 곳 |
|---|---|---|
| home | 2분 8초 | 첫 화면, 덱, 조합, 상점, 도감 등 메뉴 |
| story | 2분 15초 | 월드맵·지역 길, 이야기 장면 |
| battle | 2분 7초 | 보통 전투 |
| hard | 2분 11초 | 검은 촛불(어려움) 전투 |
| boss | 2분 10초 | 보스 전투 |
| stag | 2분 11초 | 촛불 사슴왕 |
| ending | 2분 23초 | 최종관문 뒤 이야기 |
| true_ending | 2분 17초 | 검은 촛불 진 엔딩 |

더 만들 곡 (위부터 먼저):
1. **지역 전투 5곡:** 숲, 불, 물, 빛, 어둠마다 하나. 지금은 어느 지역이든 같은 전투곡이라 지역이 바뀌어도 귀로는 같게 느껴져요.
2. **보스 화남(2단계):** 보스 체력이 절반 아래로 떨어지면 바뀌는 더 빠른 곡.
3. **상점·소환:** 밝고 짧게, 1분.
4. **결과 짧은 곡:** 승리 8초, 패배 6초. 지금은 효과음으로만 해요.
5. **탑:** 층을 오를 때.

- 곡 끝과 처음이 자연스럽게 이어지게 만들어요 (반복할 때 끊김 없이).
- 코드에서는 `src/audio/bgm.ts`의 `BgmTrack`에 이름을 더하고 화면마다 `bgm.play`를 불러요.

## 카드
- **지역·보스 전용 카드 넣기**

## 이야기와 후반
- **주인공별 이야기:** 지역마다 그 주인공이 하는 대사를 넣고, 엔딩 장면을 제대로 만들기.
- **엔딩 뒤 콘텐츠:** 어려움 모드 '검은 촛불'은 들어갔어요. 덱을 새로 짜며 도는 원정 모드가 남았어요.
- **주인공 전용 카드·시작 덱·이야기:** `docs/HERO_ROLLOUT.md`를 보세요.
- **레벨 특전 고르기:** 주인공 레벨 특전을 둘 중 하나 고르는 방식으로 바꾸기.

## 전투
- **초반 긴장감:** 1~3관문이 너무 쉬워요. 상대 AI를 '보통'으로 올리면 승률이 50~68%로 너무 떨어지니, 중간 단계를 찾기.
- **주인공별 전용 시작 덱과 자원:** 예를 들어 카인은 연속 처치 보너스, 세라는 보호막 터뜨리기, 녹스는 영혼 쌓기.

## 전투 움직임 (2026-12-24 평가 뒤 남은 것)
2026-12-24 다시 평가(평균 6.45점, 목표 9) 뒤, 버그 5건과 0.8초 규칙·피해 숫자·죽음·보스 쪽 지적 대부분을 고쳤어요. 그림 요청 7건도 `5084d6c`에서 들어와 연결됐어요. 아래는 아직 남은 코드 작업이에요(줄 번호 없이 함수 이름으로 적음, `src/ui/battleView.ts` 기준).
고친 뒤 확인한 시간(1배속): 근접 Lv.1 0.66초, Lv.2 0.72초, 반격 붙은 공격 0.65초, 포격 0.73초, 분노한 지역 보스 공격 0.63초.

### 맞기·죽기
- **새 토큰이 연출보다 먼저 보임:** 상태 효과는 이제 행동 연출이 끝날 때까지 이전 값으로 보이지만(`heldStatus`), 녹스 결전 기술의 영혼처럼 새로 생긴 토큰은 아직 먼저 그려져요. `hideArrivals`의 `arriving`에 토큰 소환도 넣기.
- **유언 피해가 죽는 쪽을 가림:** 죽음 뒤에 생긴 피해는 쓰러짐이 끝난 뒤 보여 주기.
- **결계 반구가 주황 충격 원에 묻힘:** 결계가 흡수한 공격은 작은 충격 원, 또는 반구(`spawnHeroWardDome`)를 위 z-index로.
- **막았는데 화면 아래가 붉게 물듦(성광의 거울):** 막은 경우 `bt-ouch` 생략.
- **누운 최종 보스가 위 HUD를 덮음:** 쓰러지는 동안 z-index를 HUD 아래로.
- **마지막 별 기둥이 남았는데 "내 차례" 띠가 겹침:** 상대 턴 끝 처리 전에 남은 효과를 최대 300ms 기다리기.

### 공격 연출
- **독 포자·화살 탄이 작음:** 1.5배 + 꼬리 잔상 3개(`pixelVfx.ts` spawnDetailedProjectile).
- **화포수가 주인공 뒤에 가려짐:** 쏘는 순간 화포수 칸 z-index 올리고 포구 불꽃 1.4배, 포다리 금색 원은 작게. 포탄 꼬리에 속성 색.
- **Lv.3 몸이 내 주인공과 대상을 덮음:** 공격하는 동안 Lv.3 몸 `opacity .85` 또는 다른 칸 반투명, 대상 칸에 0.15초 붉은 표적 링.
- **공격 효과는 입·무기 끝에서:** 공격 그림은 자세만 보여 주고, 불길·탄은 코드로 입(무기 끝)에서 목표 칸으로 쏘는 방식이 기본이에요(바하무트는 세로 화면에서 옆으로 뿜는 때리기 그림 대신 준비 자세를 유지). 다른 Lv.3 보스도 때리기 그림 속 효과가 목표와 어긋나면 같은 방식으로 맞추기(`playPreActionChoreography`의 보스 분기, `bossFx.ts` playBossAttack의 시작점 `mx`, `my`).

### 소환·주문·함정
- **세로 화면 줄 겹침(일부 고침):** 앞줄과 뒷줄 사이를 0.3칸 벌렸어요(`ROW_GAP`, 판 전체 높이는 그대로). 생물이 가득 찬 판에서는 아직 능력치 표끼리 붙어요. 표를 좌우로 비키게 하기.
- **소환 띠·출격 피해 순서:** "몸 등장 → 띠 → 출격 피해" 순으로, 출격 효과는 착지 80~120ms 뒤. 띠는 손패 위로.
- **UR 등장(일부 고침):** 그림이 2px 숨쉬고, 같은 판에서 두 번째부터는 짧게(3.1초 → 2.2초), 가로 화면에서는 그림 높이 80%. 남은 것: 탭하면 넘기기.
- **판 위 UR 몸이 내 판과 적까지 덮음:** 0.8배.
- **파이어 볼 준비가 김:** 카드 보이기 280→160ms, 시전 원을 카드와 함께(`playCardCastRitual`). 불덩이 1.5배.
- **종말의 파동이 한 칸 크기 고리:** 적 진영 전체를 덮는 2단 고리, 칸마다 0.04초 차례로(`spawnShockwave`/`nova_ring`). 속박 덩굴은 숫자 0.2초 뒤.
- **결전 충전 완료 연출이 피해 순간과 겹침:** 충전 표시를 행동 처리 끝으로.
- **함정 카드가 판을 가림, 지뢰 숫자가 늦음:** 카드 0.45초, 판 바깥(손패 위)에. 숫자는 불기둥 닿는 순간(triggerTrap 갈래의 `delay(420)`).
- **상대 소환 띠와 함정이 한가운데 겹침:** 함정이 발동하면 소환 띠 생략 또는 0.4초.
- **무효화 뒤 얼음 벽이 너무 큼:** 마법은 이제 제 모양으로 날다 깨지지만, 뒤의 얼음 벽은 0.6배로.
- **성광의 거울 빛과 피해 숫자 사이 0.6초 빈틈:** 숫자를 빛이 닿는 순간으로(`playMirrorReflectIfTriggered`).
- **Lv.3 제물 칸:** 글자는 키웠어요. 고를 수 없는 칸을 흐리게 해 고를 수 있는 내 생물 칸만 더 강조하기(화면 평가 1회차 지적).

### 상태 효과
- **남은 차례 수가 안 보임:** 상태 아이콘 옆에 작은 숫자(`st-fx`에 `data-left`).
- **얼음창이 1~2px 선:** 굵기 3배, 얼면 몸 하늘색 틴트 + 0.1초 멈춤(`pixelVfx.ts` 'iceSpear').
- **지역 보스 분노·촛불봉인의 화상이 작은 아이콘만:** 엔진이 이벤트 없이 `burn`만 올려요(`gameEngine.ts`, 분노 화상·astralSeal). 생물마다 burn 이벤트를 내고 불꽃 붙는 연출(엔진 파일이라 이번에는 손대지 않음).

### 주인공 기술·결전 기술
- **결전 기술 맞는 쪽 반응:** 맞는 쪽 모두 120ms 멈춤 + 6px 밀림. (판 어둡게는 이름 띠 끝까지로 늘렸어요.)
- **녹스 결전 순서:** 영혼 소환(빈 칸마다 0.08초) → 영혼들이 상대 주인공에게 날아가며 하나씩 피해.
- **로안 결전이 세라와 같은 파란 기둥:** 기둥을 회색-금색으로(`rallyPillars`), 깃발 드는 몸짓 + 카드 2장 날아오기.
- **클로에 결전·기술의 자리 바꾸기가 순간 이동:** 파도(`great_wave`)는 들어왔어요. 적 앞뒤가 파도와 함께 미끄러지듯(180ms) 바뀌게, 물 기술인데 보라 'abyss' 효과도 바꾸기.
- **세라 기술 띠가 적 얼굴을 가림, 강화 글이 겹침:** 아군 대상 기술은 띠를 화면 아래로, 강화 글은 큰 흰 "+1 / +2" 하나로.
- **녹스 기술 영혼이 작아 소환으로 안 보임:** 빈 칸에 보라 원 0.15초 먼저, 영혼은 바닥에서 솟게.
- **로안·에린 기술 강화가 몸으로 안 보임:** 대상에 붉은 오라 0.3초 + 능력치 숫자 튀기.
- **ShowTier가 전투에 안 쓰임:** `cinema.ts` ShowTier를 소환·결전 기술의 길이·흔들림에도 쓰기.

### 보스
- **일식신황 날개가 위 HUD를 덮음(세로):** 진신 크기 0.85배 또는 HUD 아래로(`stagGuardian.ts`).
- **종언의 검은 해가 보스 몸을 가림(세로):** 해 위치를 대상과 보스 중간으로, 또는 크기 1.55→1.3(`bossFx.ts` eclipseApocalypse). "+2" 회복 숫자 1.3배.
- **촛불봉인 준비 동안 변화가 적음:** 준비 중 빨간 칸을 두 번 밝게 맥박.
- **손패 바꾸기 창이 최종 보스 등장 위로 바로 덮임:** 등장 끝나고 150ms 비운 뒤(`screens`가 아니라 `closeOpening` 쪽).
- **2배속 보스 기술 효과 속도:** 준비는 0.45배로 줄였어요. 효과 자체(`bossFx.ts`의 `fast ? 0.55 : 1`)도 더 짧게 할지 보기.

### 7회차 평가 뒤 남은 지적 (2026-12-24, 8회차는 중간에 멈춤)
전투 움직임 평가는 8회차 도중 사용자 지시로 멈췄어요. 회차별 평균: 재평가 6.45 → 6회차 6.68 → 7회차 6.81 (그 전 1~3회차 6.08 → 6.53 → 6.53). 아래는 7회차에서 받았지만 아직 고치지 않은 코드 지적이에요.
- **작열의 지뢰:** 함정 폭발과 공격이 같은 순간 터져 숫자 5개가 겹쳐요. 폭발(`mine_burst`)을 먼저, 그다음 공격으로 나누기(`revealTrapFirst`).
- **카인 홍염 일섬:** 세로 불꽃(`kain_issen`)이 화면 세로 직선이라 아이소 세로줄을 따라가지 않고, 상대 주인공 칸에는 맞는 불꽃이 없어요. 줄 방향으로 기울이고(`playFx`의 `turn`), 주인공 칸에도 맞는 효과.
- **마법 무효화:** 막힌 마법이 상대 생물 위에서 멈춰 '막았다'가 약해요. 결계 그림(`ward_dome`)은 얼음처럼 보여요(색 확인).
- **지역 보스 공격(5.9점):** 무엇을 했는지 잘 안 읽혀요. 보스 기본 공격에도 이름 한 줄과 대상 칸 표적 링.
- **예고와 지형·차례 띠가 겹침:** 띠를 차례대로 보여 주기.
- **Lv.3 몸이 대상과 내 주인공을 가림(세로):** 공격하는 동안 대상을 앞으로 올리기.
- **휴대폰 성능(5.9점):** CPU 4배 느리게에서 기술마다 0.2~0.5초 멈칫(최악 533ms). 기술 중 전체 `render()`가 원인으로 보여요(아래 '휴대폰 성능').
- **로안 깃발(`roan_banner`)이 들어왔어요:** 세라와 충분히 달라졌는지 다음 평가에서 확인.

### 그림이 필요한 것
- **포구 불꽃 `muzzle_blast.png`(4프레임, 32×32):** 그림 프롬프트는 `docs/MOTION_REQUESTS.md` '지금 남은 요청' 1번.
- **바하무트 쓰러짐 줄 다시(8프레임, 240×155), 주인공 6명 승리 자세 `<주인공>_win.png`(4프레임, 160×96):** 그림 프롬프트는 `docs/MOTION_REQUESTS.md` '지금 남은 요청' 2~3번.

### 휴대폰 성능
- **큰 연출마다 끊김(CPU 4배 느리게, 최악 167ms):** 신왕 그림은 한 번 칠한 장면을 48장까지 저장해 다시 쓰게 했어요(`stagGuardian.ts` `frameCache`). 그래도 보스 기술 턴의 최악 프레임은 그대로라, 원인은 기술 중 전체 `render()`(판 다시 그리기)로 보여요. 큰 기술 중에는 `render()`를 효과 끝난 뒤 한 번으로, 또는 바뀐 칸만 고치기.

## 전투 화면 UX 다듬기 (2·3회차 남음)
메인 화면처럼 에이전트 3회로 전투 화면을 평균 9점 이상 만드는 작업이에요. 2026-12-22에 1회차를 끝냈어요 (6.65점 → 7.9점). 아래 프롬프트를 에이전트에게 그대로 주면 2회차, 그다음 3회차를 이어서 할 수 있어요. 3회차 프롬프트의 "남은 문제"는 2회차 보고서 내용으로 바꿔 넣어요.

**1회차에서 한 것:** 내 차례 / 상대 차례 표시, 1배속·기록·나가기 버튼 정리, 못 내는 카드 흐리게, 캐릭터 몸을 눌러도 선택, 기록 창 닫기 버튼, 결과 화면에서 "승리"가 잘리고 스크롤바가 생기던 문제, 패배 팁 다시 보이기, 전투 전 설명 화면의 상대 그림 키우기. CSS는 `main.css` 끝의 "BATTLE UX PASS (round 1)" 블록이에요.

### 2회차 프롬프트
```text
You are round 2 of 3 of a UX/UI improvement pass on the BATTLE screens of a mobile card game. Goal: after round 3 every scored category averages 9/10 or higher. Round 1 went 6.65 -> 7.9 (clarity 8.0, consistency 7.9, convenience 7.8, layout 7.8). Score honestly from scratch first, fix what keeps things under 9, re-score, report.

Project
- Repo root (Vite + TypeScript, Capacitor Android app "카드 로드: 촛불의 봉인"). Korean UI, landscape-only on phones.
- Battle UI code: src/ui/battleView.ts, src/ui/screens.ts (briefing/results), src/ui/cardHtml.ts, src/ui/cinema.ts, src/styles/main.css. Round 1 added the block "BATTLE UX PASS (round 1)" at the end of main.css and in battleView.ts: `is-pricey` on unaffordable hand cards, a new hint text, and a `.bt-log-close` button in the log sheet (no data-act on purpose: the click bubbles to the sheet, which closes it). Home screens were polished earlier ("UX PASS (round 1/2/3)" blocks); keep battle consistent with them. Add your CSS as "BATTLE UX PASS (round 2)".
- Dev server: Browser preview `preview_start` name "soul-card-chronicle"; Vite serves at http://localhost:5173. Keep the Browser pane visible (a hidden pane throttles timers and makes enemy turns look slow).
- Save: localStorage 'soul_card_chronicle_save_v1' (+ '_good'). Back up first, restore exactly at the end, remove any keys your test battles create (card_road_fights, card_road_loss_run, card_road_last_tip). Mid-game state: const wm = await import('/src/data/worldMap.ts'); const k='soul_card_chronicle_save_v1'; const s=JSON.parse(localStorage.getItem(k)); s.clearedStages = wm.WORLD_REGIONS.filter(r=>['reg_border','reg_forest'].includes(r.id)).flatMap(r=>r.stages.map(x=>x.id)); s.gold=5000; localStorage.setItem(k,JSON.stringify(s)); localStorage.setItem(k+'_good',JSON.stringify(s)); location.reload();
- The dev handle window.bt can speed up reaching result screens (test only; leave nothing in the code).

Scope: everything in a battle — briefing, intro/skip, first hand, field and HUD, hand, card/figure detail, targeting, warnings, log, quit/speed dialogs, win/lose results, rewards, return. Play an early stage, a boss, a free battle and the first tutorial battle on a new save. Viewports 844x390, 740x360, 1280x720 (reset to preset "desktop" at the end).

Remaining problems from round 1, most important first
1. Card panel covers the hero (740x360, 844x390): with a card selected, the panel (top ~66 to ~180) hides the hero's head/crown in the back-middle slot. Move links into the title row or move the panel when the hero is under it.
2. Tutorial first battle: nothing points at which card to tap ("아래 생물 카드를 누르고…"); all playable cards glow the same. After summoning, the guide says '다 했으면 차례 끝내기를 누르세요' while the hero can still attack. Wording/emphasis only.
3. Hand card text ~7-8px at 844/740; only readable via the panel. Consider a larger press-to-zoom / bigger card on press.
4. Boss (dragon) at 844x390: wings overlap the enemy HUD's second row (soul and deck counts).
5. Short black screen between 싸우기/출격하기 and the battle with no loading cue.
6. Card detail modal inside battle shows the 일반/고급/희귀/영웅/전설 tier tabs; its skill list is cut off under the tabs at 844x390.
7. Win result: stars animate in late, so for a moment the gold sits alone pushed right.
8. Desktop 1280x720: hand cards (115px) small for the space; 소환하러 가기 on the result small.
9. Spell targeting shows no damage preview on targets (unit attacks do).
10. At the moment of winning the hint line briefly shows the idle hint before '이겼어요'.

Score per state 1-10 on: UX/UI clarity, design consistency, user convenience (tap targets >= ~40px, no overlap/clipping, easy cancel, readable numbers), composition/layout. Category averages + overall, start -> end, per state.

Rules
- Do NOT change game rules, card stats, AI, economy, rewards or confirmed design decisions; don't remove features. Presentation/UX only. Report gameplay bugs instead of redesigning.
- Do NOT edit/regenerate image or video files (public/assets, art_catalog, art/); don't run art:apply/art:export.
- Korean text: short, friendly "~해요" endings.
- No docs/markdown edits. No commit/push.
- Another tool may edit files concurrently: re-read exact lines before each edit, keep edits small and local, never rewrite main.css wholesale; keep its current line endings.
- Finally `npx tsc --noEmit -p .`, `npx vitest run`, `npm run build` must pass. Re-check fixed states at all three viewports.

Report (concise): 1) score table start -> end; 2) changes (file + what + why); 3) remaining problems ranked and specific for round 3; 4) gameplay bugs noticed; 5) test/build results.
```

### 3회차 프롬프트
```text
You are round 3 of 3 (final) of a UX/UI improvement pass on the BATTLE screens of a mobile card game. Goal: at the end of this round every scored category averages 9/10 or higher and no battle state is below ~8.7. Round 1 went 6.65 -> 7.9; round 2 went <ROUND 2 START> -> <ROUND 2 END>. Score honestly and strictly from scratch first, fix what keeps things under 9, re-score, report.

Project, scope, viewports, save handling, scoring and rules: same as round 2 (see the round 2 prompt in docs/TODO.md). Read the "BATTLE UX PASS (round 1)" and "(round 2)" blocks at the end of src/styles/main.css and the round 1/2 changes in src/ui/battleView.ts first. Add your CSS as "BATTLE UX PASS (round 3)".

Known remaining items from round 2 (most important first)
<PASTE ROUND 2 REPORT SECTION 3 HERE>

Also verify round 1 and 2 changes still work: turn pill, dimmed unaffordable cards, body tap on figures, log close, result screen without scrollbar, tutorial flow on a new save, quit dialog, return to map. Look for any other issue keeping a state under 9 (consistency with home screens, button/panel styles, font sizes, spacing).

Report (concise): 1) score table start -> end (category averages, overall, per state); 2) changes; 3) anything still under 9 and why; 4) gameplay bugs noticed; 5) test/build results.
```

## 아트 카탈로그 평가 (2026-12-24)
`art_catalog/` 폴더마다 평가자 3명이 다른 관점으로 봤어요: A 그림 품질(도트 밀도·외곽선·색 단계·잘림·찌꺼기), B 통일감(그림체·크기·색감·빛 방향), C 게임 화면 가독성과 개성(실제 크기에서 알아보는지, 속성·역할이 보이는지). 폴더 점수는 세 관점 평균이에요(10 = 최고 수준 상용 도트 게임, 7 = 쓸 만하지만 경쟁작보다 뒤짐). 항목마다 그 항목만 보고 그릴 수 있게 영어 프롬프트(코드 블록)와 한국어 요약을 붙였어요. 고친 그림은 `art_catalog/`의 같은 파일에 덮어쓰고 `npm run art:apply`로 게임에 반영해요.

**2026-12-24 결정: 디자인은 바꾸지 않고 움직임만 고쳐요.** 이 절의 프롬프트로 주인공·라이벌을 다시 그렸더니(`0cbab0b`) 색 수가 16~22색으로 줄어(세라 802→21색, 카인 480→22색) 명암이 납작해지고 가웨인 갑옷 디테일이 사라져 되돌렸어요(`a62e684`). "색 4~5단계"가 '그림 전체를 16~20색으로'로 읽힌 게 원인이에요. 그래서:
- 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목 214개는 **[보류]** 표시만 하고 남겨 둬요(하지 않음).
- 프레임이 모자라거나 돌려 만든 쓰러짐처럼 **움직임** 항목 13개만 **[움직임]**으로 남겨요. 프롬프트 맨 앞에 "Keep the existing character design, palette and colour count exactly as in <기존 파일>; do not redraw or simplify; only add/redraw the listed motion frames"를 붙였어요.
- 모든 프롬프트의 색 규칙은 "재질마다 명암 4~5단계, 전체 색 수는 기존 파일 수준 유지(줄이지 않기)"로 바꿨어요(영어: 4-5 shading steps per material, overall colour count kept at the level of the existing file). 색 수를 몇 색으로 줄이라던 문구도 모두 지웠어요.
- 코드로 살릴 수 있는 움직임(타이밍·이징·들썩임·잔상 등)은 그림을 요청하지 않고 코드로 고쳐요(`docs/TODO.md` '전투 움직임' 절, 그림 요청은 `docs/MOTION_REQUESTS.md`).

**한눈에 보기:** 15개 폴더 평균 **6.9점**, 평가 항목 **227개**(폴더마다 아래에 급한 순서로) → 지금 할 것은 **[움직임] 13개**뿐이에요.

| 폴더 | 점수 | 고칠 그림 |
|---|---|---|
| 01_주인공 | 6.7 | 18 |
| 02_라이벌_소환사 | 6.6 | 11 |
| 03_보스 | 6.3 | 21 |
| 04_화염 | 7.3 | 14 |
| 05_냉기 | 6.7 | 15 |
| 06_성광 | 7.4 | 17 |
| 07_어둠 | 7.2 | 14 |
| 08_대지 | 7.0 | 17 |
| 09_무속성 | 6.8 | 10 |
| 10_장비 | 6.6 | 7 |
| 11_스킬_전투이펙트 | 7.2 | 16 |
| 12_아이콘 | 7.1 | 19 |
| 13_지도 | 7.0 | 14 |
| 14_카드_카드일러스트 | 6.5 | 17 |
| 15_etc | 6.7 | 17 |

**먼저 정할 것 (여러 폴더에 걸친 문제):**
- **[보류] 카드 그림 도트 굵기 기준:** 카드 일러스트가 72×90을 2배로 키운 굵은 도트(대부분)와 1px로 촘촘한 그림으로 갈려 있어요. 폴더마다 평가자가 '다수 쪽에 맞추라'고 써서, 어떤 폴더는 1px 카드를, 어떤 폴더는 2배 카드를 고치라고 했어요(04·05·06·07·08·14). 게임 전체 기준을 하나(예: 72×90 원본을 2배로)로 정한 뒤, 그 기준과 다른 카드만 고치세요. 프롬프트의 크기는 정한 기준으로 바꿔 쓰면 돼요.
- **[보류] 이어 붙인 자리의 검은 선(보스):** 디자인을 건드리지 않는 선 지우기만이라면 따로 정해 주세요. 보스 10마리 중 7마리의 전투 시트에 부위를 이어 붙인 1px 검은 사각 선이 남아 있어요(03_보스 1번대 항목). 다시 그리기 전에 가장 먼저 눈에 띄는 문제예요.
- **[움직임] 쓰러짐 줄:** 주인공·라이벌·생물 모션 시트의 쓰러짐 줄 다수가 서 있는 그림을 돌리고 눌러 만든 것이라 외곽선이 끊겨 있어요(01·02·04·05·09).
- **코드 쪽 메모(그림 아님):** 지역 바닥(240px)과 전장 배경이 화면에서 1.6~2배로 정수가 아니게 늘어나 도트 크기가 고르지 않아요(13·15). 스킬 아이콘 20px을 10~15px로 줄여 그리는 곳도 있어요(12). 이건 그림을 고치지 말고 표시 배율을 정수로 맞추는 코드 작업이에요.
- **쓰이지 않는 파일:** `01_주인공/heroes_360x552_normal_rival.png`, `10_장비/gear_spritesheet_576x576.png`, `10_장비/wings_spritesheet_576x288.png`는 README에도 코드에도 없어요. 지워도 되는지 확인하세요.

### 01_주인공 — 6.7점
그림 품질 6.4 · 통일감 6.8 · 가독성·개성 7.0
- 그림 품질: 클로에·에린·로안의 스탠딩과 모션 시트는 20색 안팎의 깔끔한 하드 픽셀이고 칸 정렬(160x96, 발밑 y=88)도 안정적이다. 반면 카인·녹스·세라는 축소한 그림 같은 200~800색의 자글자글한 노이즈 질감에, 외곽선도 #080911이 아닌 #16101E를 쓴다. 특히 세라는 외곽선이 37% 끊겨 실루엣이 흐려진다. 결전기술 컷인 6장은 1,100~1,700색의 노이즈 디더링이 있고, 외곽선 안쪽에 보라색 테두리 띠가 한 겹 더 붙어 있어 도트 규격에서 벗어난다. 참고로 전투유닛_및_미러전/heroes_360x552_normal_rival.png는 README에 없는 남는 파일이다.
- 통일감: 주인공 6인의 2등신 스탠딩·기본 모션·컷인은 머리 비율, 키(54~56px), 금색 장식선, 어두운 외곽선이 대체로 맞아 한 팀으로 보인다. 그런데 미러전 상대 시트(*_alt_moves.png) 6개는 모두 분홍·보라 필터를 통째로 씌운 모양이라 직접 칠한 그림과 따로 논다. 같은 상대의 정지 그림(*_alt.png)이나 라이벌 시트의 색 바꾸기(파랑·주황·보라·빨강)와도 색이 어긋나고, 카인(화염)과 에린(대지)은 속성 색까지 사라진다. 그 밖에 세라와 로안은 컷인 옷이 SD 그림과 다르고, 카인·세라·녹스는 클로에·에린·로안보다 색 수가 10~20배 많아 음영 결이 거칠고 외곽선 색도 #080911이 아닌 (22,16,30)으로 갈린다.
- 가독성·개성: 스탠딩·컷인은 6명 모두 머리색·소품·주색이 뚜렷해 속성과 역할이 잘 읽히고 서로 헷갈리지 않는다(클로에·세라만 긴 연한 머리+지팡이로 조금 닮음). 그러나 실제 전투 화면 약 60px 크기에서는 카인·녹스의 어두운 몸과 로안의 회색 몸이 어두운 돌바닥에 묻혀 하반신과 무기가 사라지고, 미러전 상대 색이 속성 색을 바꿔 버려(카인 파랑=냉기, 에린 주황=화염, 클로에 보라=어둠, 세라 파랑=냉기) 속성을 잘못 읽게 만든다. 참고: heroes_360x552_normal_rival.png는 README에 없고 런타임에도 쓰이지 않는 파일이다.

**1. [보류] 세라 전투 모션: 노이즈 질감과 끊긴 외곽선, 뭉개진 빛줄기** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투모션_기본몸체/sera_moves.png`
- 문제: 482색의 자글자글한 점묘 질감이라 전투 칸에서 몸과 옷 경계가 뭉개지고, 외곽선이 #16101E인 데다 군데군데 끊겨 있다. 공격 칸(3줄 1~4칸)의 성광 빛줄기는 찌꺼기 픽셀이 흩어진 얼룩처럼 보인다. 같은 문제가 전투유닛_및_미러전/sera_alt_moves.png에도 있다.
- 함께 본 지적 — 통일감: 2·3줄의 금빛 공격(칸 2~5)이 외곽선 없는 얼룩진 덩어리다. 색이 482개로 클로에(21색)의 각진 얼음 조각, 에린의 덩굴과 질감이 다르고, 몸 음영도 다른 주인공보다 자글자글하다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 29프레임 사용(마지막 줄 5칸). 1줄 대기 8, 2줄 시전 8, 3줄 공격 4 + 피격 4, 4줄 쓰러짐 5, 기준점 발밑 가운데, 칸 안 x≈80·y=88
- 맞출 파일: `art_catalog/01_주인공/전투모션_기본몸체/chloe_moves.png`, `art_catalog/01_주인공/전투모션_기본몸체/erin_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the battle motion sheet of Sera, a chibi (2-head-tall) holy priestess with long pale-blonde hair, a golden spiked halo, a sun-shaped golden staff and a black-and-gold robe with a cream front panel, facing right. Sheet 1280x384 px, 8 columns x 4 rows, each cell 160x96 px, 29 frames used: row 1 = 8 idle breathing frames; row 2 = 8 casting frames (staff raised, small light sparks); row 3 = 4 attack frames firing a clean holy light beam to the right (solid 3-4 tone gold/white shapes, no scattered specks, beam must stay inside the cell) then 4 hurt frames; row 4 = 5 knockdown frames ending lying flat; last 3 cells empty. Character body about 47x56 px, feet bottom-centre at x=80, y=88 in every cell. Keep the same overall colour count as the existing file (do not reduce it) like chloe_moves.png and erin_moves.png, with flat clustered shading instead of noisy speckles, unbroken outline around the whole silhouette, light from the top-left. Replace sera_moves.png (and use the same frames for sera_alt_moves.png with the rival palette). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 세라 모션 시트(1280x384, 160x96 칸 8x4, 29프레임)를 약 20색, 덩어리 음영, 끊김 없는 #080911 1px 외곽선으로 다시 그린다. 빛줄기는 깔끔한 금·흰 3~4단계 형태로 칸 안에 넣고, 발밑은 (80,88)에 맞춘다. sera_alt_moves도 같은 프레임에 라이벌 색만 바꾼다.

**2. [보류] 세라 스탠딩·전투 기본 시트: 노이즈 질감, 외곽선 37% 끊김** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/스탠딩/sera.png`
- 문제: 401색(전투 시트는 802색)의 노이즈 점묘라 머리카락·드레스·지팡이가 한 덩어리로 뭉개진다. 가장자리 픽셀의 63%만 외곽선이라 회색 배경에서 실루엣이 흐려진다. 전투유닛_및_미러전/sera.png와 sera_alt.png의 세 번째 칸은 공격 자세가 아니라 대기 자세를 거의 그대로 옮긴 것이다.
- 크기 47x56 (전투 기본 시트 360x92), 배치 스탠딩 한 장 47x56 / 전투 기본 시트 3칸x1줄, 칸 120x92 (대기, 대기2, 공격), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/스탠딩/chloe.png`, `art_catalog/01_주인공/스탠딩/erin.png`, `art_catalog/01_주인공/전투유닛_및_미러전/chloe.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw Sera, a chibi (2-head-tall) holy priestess: long pale-blonde hair, blue eyes, golden spiked halo above the head, sun-shaped golden staff in her right hand, small golden lamp in her left hand, black-and-gold robe with a cream front panel, facing right in a 3/4 view. (1) Standing sprite 47x56 px, feet bottom-centre. (2) Battle base sheet 360x92 px, 3 cells of 120x92 px in one row: idle, idle breath, attack pose firing a short holy light burst to the right; feet bottom-centre of each cell on the same baseline. Keep the same overall colour count as the existing file (do not reduce it) like chloe.png and erin.png, flat clustered shading instead of speckle noise, a fully closed outline around the silhouette (hair, halo and staff included), light from the top-left. Replace art_catalog/01_주인공/스탠딩/sera.png and art_catalog/01_주인공/전투유닛_및_미러전/sera.png (sera_alt.png = same drawing with the rival palette). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 세라 스탠딩(47x56)과 전투 기본 시트(360x92, 120x92 칸 3개)를 약 20색, 덩어리 음영, 닫힌 #080911 외곽선으로 다시 그린다. 세 번째 칸은 진짜 공격 자세로 바꾼다.

**3. [보류] 카인 미러전 모션: 분홍 필터 덧칠로 화염 색과 정지 그림 색이 둘 다 사라짐** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/kain_alt_moves.png`
- 문제: 32칸 전체에 분홍·보라 단색 필터를 씌워 검·스카프·눈이 탁한 자홍으로 뭉개졌다. 같은 상대의 정지 그림 kain_alt.png는 파랑으로 다시 칠해져 있어 전투 중 상대 색이 서로 다르다. 다른 주인공 시트처럼 직접 칠한 그림으로도 보이지 않는다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 32프레임(kain_moves.png와 같은 배치·같은 포즈), 기준점 발밑 가운데, 칸 안 x≈79, 발바닥 y=88
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/kain_alt.png`, `art_catalog/01_주인공/전투모션_기본몸체/kain_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Rival-colour version of the fire swordsman hero, chibi 2-head-tall, facing right. Redraw file kain_alt_moves.png as a 1280x384 sheet, 8 columns x 4 rows, 160x96 cells, 32 frames with exactly the same poses, timing, positions and silhouettes as kain_moves.png (idle, skill, attack, hit and fall frames). Anchor: feet bottom-centre, about x=79, sole on y=88 in every cell. Do NOT tint the whole image; do a hand palette swap that matches kain_alt.png: scarf, sword blade and eye glow in a cool cobalt-blue ramp (4-5 steps from deep navy to pale ice blue), armour trim keeps gold, black hair and dark armour keep their original values, skin stays natural. Light from the upper left, same shading layout as the original sheet. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): kain_moves.png와 포즈·배치(160x96 칸, 8x4)는 그대로 두고, 필터 대신 kain_alt.png처럼 스카프·검·눈만 코발트 파랑 명암 4~5단계(전체 색 수는 기존 파일 수준 유지)로 직접 바꿔 칠한다. 금장식·검은 머리·피부는 그대로 둔다.

**4. [보류] 에린 미러전 모션: 보라 필터로 대지 속성 초록이 사라지고 정지 그림(주황)과 어긋남** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/erin_alt_moves.png`
- 문제: 초록 망토와 덩굴이 회보라로 덮여 대지 속성이 안 보이고, 머리카락까지 자주색으로 바뀌었다. erin_alt.png와 라이벌 시트는 붉은 주황으로 다시 칠해져 있어 색 계획이 둘로 갈린다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 32프레임(erin_moves.png와 같은 배치), 기준점 발밑 가운데, 칸 안 x≈79, 발바닥 y=88
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/erin_alt.png`, `art_catalog/01_주인공/전투유닛_및_미러전/heroes_360x552_normal_rival.png`, `art_catalog/01_주인공/전투모션_기본몸체/erin_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Rival-colour version of the forest beast-tamer heroine with a wooden staff, chibi 2-head-tall, facing right. Redraw file erin_alt_moves.png as a 1280x384 sheet, 8 columns x 4 rows, 160x96 cells, 32 frames with exactly the same poses, positions and silhouettes as erin_moves.png, including the vine-whip attack frames. Anchor: feet bottom-centre, about x=79, sole on y=88. No global tint: hand palette swap matching erin_alt.png - green cloak, tunic and vines become a rust-red to burnt-orange ramp (4-5 steps), the staff gem becomes amber-orange, brown hair, green eyes, skin and leather keep their original colours. Light from the upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): erin_moves.png 포즈 그대로 두고, erin_alt.png처럼 초록 옷·덩굴만 녹 빨강~주황 명암 4~5단계(전체 색 수는 기존 파일 수준 유지)로 바꾼다. 갈색 머리·초록 눈·피부는 그대로 둔다.

**5. [보류] 클로에 미러전 모션: 머리·피부까지 분홍으로 물듦** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/chloe_alt_moves.png`
- 문제: 필터 때문에 흰 머리와 피부까지 연분홍으로 변해 인물이 다른 사람처럼 보인다. chloe_alt.png 정지 그림은 머리·피부를 그대로 두고 로브와 수정만 보라로 바꿨다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 32프레임(chloe_moves.png와 같은 배치), 기준점 발밑 가운데, 칸 안 x≈79, 발바닥 y=88
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/chloe_alt.png`, `art_catalog/01_주인공/전투모션_기본몸체/chloe_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Rival-colour version of the frost mage heroine with long silver-white hair and an ice-crystal staff, chibi 2-head-tall, facing right. Redraw file chloe_alt_moves.png as a 1280x384 sheet, 8 columns x 4 rows, 160x96 cells, 32 frames with exactly the same poses, positions and effects as chloe_moves.png. Anchor: feet bottom-centre, about x=79, sole on y=88. No global tint: hand palette swap matching chloe_alt.png - navy robe becomes deep violet to lilac (4-5 steps), ice crystals, magic circle and ice shards become magenta-violet crystals, silver-white hair, blue eyes and skin keep their original colours. Light from the upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): chloe_moves.png 포즈 그대로 두고, chloe_alt.png처럼 로브는 보라, 수정·얼음 조각은 자홍 수정으로만 바꾼다. 머리·눈·피부는 원래 색을 유지한다.

**6. [보류] 로안 미러전 모션: 보라 필터, 정지 그림(흰 코트+빨강 망토)과 다름** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/roan_alt_moves.png`
- 문제: 회색 코트와 머리가 모두 보라로 물들어 무속성다운 무채색이 사라졌다. roan_alt.png는 밝은 회백 코트에 빨간 안감, 은색 동전으로 칠해져 있어 서로 맞지 않는다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 32프레임(roan_moves.png와 같은 배치), 기준점 발밑 가운데, 칸 안 x≈79, 발바닥 y=88
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/roan_alt.png`, `art_catalog/01_주인공/전투유닛_및_미러전/roan_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Rival-colour version of the grey-haired tactician hero with a rapier and floating coins, chibi 2-head-tall, facing right. Redraw file roan_alt_moves.png as a 1280x384 sheet, 8 columns x 4 rows, 160x96 cells, 32 frames with exactly the same poses, positions and coin-shot effects as roan_moves.png. Anchor: feet bottom-centre, about x=79, sole on y=88. No global tint: hand palette swap matching roan_alt.png - coat becomes pale ash-white (4-5 grey steps), cape lining becomes crimson red, gold coins and coin shots become silver-white, grey hair, amber eyes and skin keep their original colours. Light from the upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): roan_moves.png 포즈 그대로 두고, roan_alt.png처럼 코트는 회백, 망토 안감은 진홍, 동전은 은색으로 바꾼다. 머리·눈·피부는 그대로 둔다.

**7. [보류] 카인 전투 몸체: 어두운 갑옷이 바닥에 묻혀 하반신이 사라짐** (급함, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투모션_기본몸체/kain_moves.png`
- 문제: 실제 전투 화면(약 60px)에서 검은 갑옷·바지·부츠가 어두운 돌바닥과 명도가 같아 하반신 실루엣이 사라지고, 상징인 불꽃 검이 장비 날개 뒤에 가려져 '화염 검사'라는 역할이 빨간 머플러로만 읽힌다.
- 함께 본 지적 — 그림 품질: 240색(전투 기본 시트는 480색)의 축소 노이즈로 갑옷과 망토가 자글자글하고, 외곽선이 #080911이 아닌 #16101E라 클로에·에린 옆에 서면 선 굵기와 밀도가 달라 보인다. 스탠딩/kain.png(57x54)와 전투유닛_및_미러전/kain.png·kain_alt.png·kain_alt_moves.png도 같은 상태이고, 기본 시트 세 번째 칸은 공격 자세가 아니다.
- 크기 1280x384, 배치 한 장 / 8칸x4줄, 칸 160x96 (32프레임, 기존 프레임 순서 그대로), 기준점 발밑 가운데(칸 아래쪽 받침 위치 유지)
- 맞출 파일: `art_catalog/01_주인공/스탠딩/kain.png`, `art_catalog/01_주인공/전투유닛_및_미러전/kain.png`, `art_catalog/01_주인공/전투모션_기본몸체/chloe_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 32-frame battle body sheet of Kain, a chibi 2-head-tall fire swordsman (black spiky hair, red eyes, red scarf, dark armour, glowing red-orange greatsword), three-quarter front view facing right. Keep every pose, frame order and foot position of the current kain_moves.png, but fix readability on a dark stone battle floor: lift the armour, trousers and boots by one to two value steps (dark charcoal-brown instead of near-black), add a warm ember-orange rim light along the right and top edges of shoulders, gauntlets, knees and boots, add small glowing ember cracks on the greaves, and hold the flaming sword in front of the body or out to the side in idle frames so it is never hidden behind the back (equipment wings are layered behind the body in game). The sword must be the brightest shape in every frame. Sheet 1280x384, 8 columns x 4 rows, cell 160x96, character about 48x56 inside each cell, anchor bottom-centre at the same feet line as now. Match chloe_moves.png in scale and outline weight. Replace kain_moves.png (gear) and update units/kain.png to use the same body. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 카인 32프레임 시트를 포즈·순서 유지하고 다시 그림: 갑옷·바지·부츠 명도 1~2단계 올리기, 어깨·무릎·부츠 오른쪽 위에 주황 잔불 테두리 빛, 정강이에 불씨 균열, 대기 프레임에서 불꽃 검을 몸 앞/옆에 두어 날개에 안 가리게. 검이 매 프레임 가장 밝게.

**8. [보류] 로안 전투 몸체: 회색 몸이 회색 바닥과 섞여 개성이 안 보임** (급함, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투모션_기본몸체/roan_moves.png`
- 문제: 무속성 전술가라 채도가 낮은 것은 맞지만, 회색 코트·회색 머리가 회색 돌바닥과 같은 명도라 실루엣이 녹고, 가는 세검은 1px이라 전투 크기에서 거의 안 보인다. 금색 카드 세 장만 남아 역할(전술가)이 약하게 읽힌다.
- 함께 본 지적 — 그림 품질: 20색으로 깔끔하지만 외곽선이 규격색 #080911이 아니라 #16101E라 클로에·에린보다 선이 살짝 옅고 보라빛이 돈다. 스탠딩/roan.png와 전투유닛_및_미러전/roan.png·roan_alt.png·roan_alt_moves.png도 같다.
- 크기 1280x384, 배치 한 장 / 8칸x4줄, 칸 160x96, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/스탠딩/roan.png`, `art_catalog/01_주인공/결전기술_컷인/ult_roan.png`, `art_catalog/01_주인공/전투모션_기본몸체/kain_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 32-frame battle body sheet of Roan, a chibi 2-head-tall neutral tactician (silver-grey swept hair, amber eyes, long military coat, slim sabre in one hand, three floating golden tactic cards in the other), three-quarter front view facing right. Keep all poses, frame order and feet positions of the current roan_moves.png, but make him readable on grey stone: use a clear two-value split — a deep slate-navy coat with bright ivory-white lapels, cravat and coat lining, gold buttons and epaulettes; keep hair light silver so the head pops; draw the sabre blade 2px wide with a white highlight edge; make the three tactic cards larger (about 5x7 px each) in bright gold with a dark inner symbol so they read as cards, not coins. No elemental colour (no fire red, ice blue, holy gold glow, dark purple, or earth green as the main hue). Sheet 1280x384, 8 columns x 4 rows, cell 160x96, character about 48x56, anchor bottom-centre on the current feet line. Match ult_roan.png coat design and kain_moves.png scale. Replace roan_moves.png (gear) and units/roan.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 로안 32프레임 시트를 포즈 유지하고 다시 그림: 짙은 남회색 코트 + 밝은 상아색 깃·안감·스카프로 명도 대비, 머리는 밝은 은색, 세검 2px+흰 반사선, 금색 전술 카드를 5x7px로 키워 동전 아닌 카드로 보이게. 속성색은 주색으로 쓰지 않음. 컷인 코트 디자인과 맞춤.

**9. [보류] 녹스 전투 모션·스탠딩: 노이즈 질감, 외곽선 색 불일치** (보통, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투모션_기본몸체/nox_moves.png`
- 문제: 267색(전투 기본 시트는 405색)의 노이즈 질감이라 보라·검정 로브가 어두운 얼룩으로 뭉치고, 외곽선이 #16101E라 다른 주인공과 맞지 않는다. 스탠딩/nox.png(55x54)와 전투유닛_및_미러전/nox.png·nox_alt.png·nox_alt_moves.png도 같고, 기본 시트 세 번째 칸은 공격 자세가 아니다.
- 함께 본 지적 — 가독성·개성: 얼굴·금테·해골불은 잘 보이지만 짙은 보라 로브 하단이 어두운 바닥과 섞여 몸이 떠 보이고, 초승달 지팡이가 장비 날개와 겹쳐 '소환사' 실루엣이 흐려진다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 29프레임 사용, 기준점 발밑 가운데, 칸 안 x≈80·y=88
- 맞출 파일: `art_catalog/01_주인공/전투모션_기본몸체/chloe_moves.png`, `art_catalog/01_주인공/전투모션_기본몸체/erin_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the battle motion sheet of Nox, a chibi (2-head-tall) dark summoner in a deep purple hooded robe with gold trim, pale skin and silver hair under the hood, a crescent-moon staff in the right hand and a small pink-violet skull wisp floating over the left palm, facing right. Sheet 1280x384 px, 8 columns x 4 rows, each cell 160x96 px, 29 frames: row 1 = 8 idle frames (wisp bobs); row 2 = 8 summoning frames; row 3 = 4 attack frames sending the skull wisp to the right + 4 hurt frames; row 4 = 5 knockdown frames ending lying flat; last 3 cells empty. Body about 55x54 px, feet bottom-centre at x=80, y=88. Keep the same overall colour count as the existing file (do not reduce it): robe purple in 4 distinct tones so folds read clearly against black, gold trim in 3 tones, flat clustered shading, no noise, light from the top-left. Replace nox_moves.png, and redraw art_catalog/01_주인공/스탠딩/nox.png (55x54) and art_catalog/01_주인공/전투유닛_및_미러전/nox.png (360x92, 3 cells 120x92: idle, idle breath, real attack pose) in the same palette. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 녹스 모션 시트, 스탠딩(55x54), 전투 기본 시트를 20~24색, 보라 4단계, #080911 외곽선으로 다시 그린다. 노이즈는 없애고 세 번째 칸은 진짜 공격 자세로 바꾼다.

**10. [보류] 카인 결전기술 컷인: 노이즈 디더링, 보라색 테두리 띠** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/결전기술_컷인/ult_kain.png`
- 문제: 1,679색의 픽셀 단위 노이즈로 머리카락과 갑옷이 지글거리고, #080911 외곽선 바로 안쪽에 자홍·보라색 띠(예: 100,10,90)가 한 겹 더 붙어 있다. 축소할 때 생긴 찌꺼기로 보인다. ult_nox.png와 ult_roan.png도 같은 보라 띠가 뚜렷하다(가장자리 픽셀의 2~4%).
- 크기 320x200, 배치 한 장, 기준점 인물 상반신, 아래쪽 가장자리에 붙임
- 맞출 파일: `art_catalog/01_주인공/결전기술_컷인/ult_sera.png`, `art_catalog/01_주인공/결전기술_컷인/ult_chloe.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the ultimate-skill cut-in of Kain, a young fire swordsman with spiky black hair, red eyes, a long red scarf blowing to the left, dark plate armour with gold trim, swinging a blazing red-orange greatsword diagonally up to the right, surrounded by flame tongues; upper body, 3/4 view facing right. Canvas 320x200 px, figure fills the left-centre, cut off at the bottom edge. Clean cel-style pixel shading with 4-5 shading steps per material (hair, skin, armour, scarf, sword, flame), clustered pixels with no per-pixel noise or dithering, and no coloured halo or purple fringe just inside the outline. Keep the same overall colour count as the existing file (do not reduce it). Replace ult_kain.png; apply the same clean-up (remove purple inner fringe, reduce noise) to ult_nox.png and ult_roan.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 카인 컷인(320x200)을 재질마다 명암 4~5단계(전체 색 수는 기존 파일 수준 유지), 약 48색의 깔끔한 덩어리 음영으로 다시 그린다. 외곽선 안쪽의 보라 띠와 노이즈를 없애고, ult_nox·ult_roan도 같은 기준으로 정리한다.

**11. [보류] 세라 미러전 모션: 분홍 필터로 성광 금빛이 탁해지고 정지 그림(파랑 장식)과 다름** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/sera_alt_moves.png`
- 문제: 금빛 후광과 빛 공격이 분홍으로 탁해졌고, 머리도 분홍빛이 돈다. sera_alt.png는 장식과 빛을 하늘색으로 바꿨기 때문에 두 그림이 어긋난다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 32프레임(sera_moves.png와 같은 배치), 기준점 발밑 가운데, 칸 안 x≈79, 발바닥 y=88
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/sera_alt.png`, `art_catalog/01_주인공/전투모션_기본몸체/sera_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Rival-colour version of the holy-light priestess with a halo and a star-topped staff, chibi 2-head-tall, facing right. Redraw file sera_alt_moves.png as a 1280x384 sheet, 8 columns x 4 rows, 160x96 cells, 32 frames with exactly the same poses and positions as sera_moves.png. Anchor: feet bottom-centre, about x=79, sole on y=88. No global tint: hand palette swap matching sera_alt.png - gold trim, halo, staff star and the light-beam attack become a sky-blue to white-cyan ramp (4-5 steps), drawn as crisp shards and sparks rather than soft clouds; the black dress stays black, platinum hair, blue eyes and skin keep their original colours. Light from the upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): sera_moves.png 포즈 그대로 두고, sera_alt.png처럼 금장식·후광·빛 공격만 하늘색 명암 4~5단계(전체 색 수는 기존 파일 수준 유지)로 바꾼다. 빛은 뭉게구름 말고 또렷한 조각으로 그린다. 검은 드레스·머리·피부는 그대로 둔다.

**12. [보류] 세라 컷인: 흰·파랑 사제복이라 SD의 검정·금 드레스와 다른 옷** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/결전기술_컷인/ult_sera.png`
- 문제: 스탠딩·전투 SD의 세라는 검은 드레스에 금장식, 손에 금빛 등불을 든 모습이다. 컷인은 흰 로브에 파란 장식이고 등불도 없어 같은 인물로 바로 이어 보이지 않는다.
- 크기 320x200, 배치 한 장(상반신 컷인), 기준점 아래 가장자리에 몸이 닿는 상반신, 얼굴은 가운데
- 맞출 파일: `art_catalog/01_주인공/스탠딩/sera.png`, `art_catalog/01_주인공/결전기술_컷인/ult_kain.png`, `art_catalog/01_주인공/결전기술_컷인/ult_chloe.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Bust-up ultimate cut-in of the holy-light priestess: long platinum-blonde hair, blue eyes, golden spiked halo, holding the star-topped golden staff in one hand and a small golden oil lamp glowing in the other, wearing the same outfit as her chibi sprite sera.png - a black high-collared dress with ornate gold filigree trim and a cream inner panel. Three-quarter view facing right, calm determined expression, a few golden light sparks around her. Redraw file ult_sera.png at 320x200, figure cropped at the bottom edge, face near the centre, same framing, line weight, rim highlight and detail density as ult_kain.png and ult_chloe.png. Light from the upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 컷인 옷을 SD와 같은 검정 드레스와 금 세공 장식으로 바꾸고, 별 지팡이와 금빛 등불을 들린다. 320x200 상반신으로, ult_kain·ult_chloe와 같은 구도와 선 굵기로 그린다.

**13. [보류] 로안 컷인: 검정 군복과 카드 소품이 SD의 회색 코트와 금화와 다름** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/결전기술_컷인/ult_roan.png`
- 문제: SD 로안은 회청색 롱코트에 금 단추, 파란 망토 안감 차림이고 금화를 띄운다. 컷인은 견장 달린 검정 군복에 카드를 띄우고 있어 옷 색과 상징 소품이 모두 다르다.
- 함께 본 지적 — 가독성·개성: 컷인의 검은 제복·금 견장은 스탠딩·전투의 회청색 코트와 색이 달라 같은 인물로 바로 이어지지 않고, 검은색이 어둠 속성처럼 읽힌다. 세라 컷인도 파란 망토가 들어가 스탠딩의 흰·금 인상과 다소 어긋난다.
- 크기 320x200, 배치 한 장(상반신 컷인), 기준점 아래 가장자리에 몸이 닿는 상반신, 얼굴은 가운데
- 맞출 파일: `art_catalog/01_주인공/스탠딩/roan.png`, `art_catalog/01_주인공/결전기술_컷인/ult_kain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Bust-up ultimate cut-in of the grey-haired tactician: swept silver-grey hair, amber eyes, holding a slim rapier diagonally, three gold coins floating beside his open hand, wearing the same outfit as his chibi sprite roan.png - a blue-grey long coat with gold buttons and gold trim, white cravat, dark blue cape lining. Three-quarter view facing right, cool confident expression. Redraw file ult_roan.png at 320x200, figure cropped at the bottom edge, face near the centre, same framing, line weight and detail density as ult_kain.png. Light from the upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 컷인 옷을 SD와 같은 회청색 롱코트·금 단추·파란 안감으로 바꾸고, 카드 대신 금화 3개를 띄운다. 레이피어는 그대로 들린다.

**14. [보류] 카인 미러전 색: 파란 검·머플러가 냉기 속성으로 읽힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/kain_alt.png`
- 문제: 미러전 상대 카인이 파란 검·파란 머플러라 같은 화면에서 클로에(냉기)나 냉기 몬스터로 오인된다. 상대 색은 속성 색은 유지하고 다른 부분을 바꿔야 한다.
- 크기 360x92, 배치 한 장 / 3칸x1줄, 칸 120x92 (같은 디자인의 _alt_moves는 1280x384, 8칸x4줄, 칸 160x96), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/kain.png`, `art_catalog/01_주인공/전투유닛_및_미러전/nox_alt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour the rival (mirror match) version of Kain, the chibi fire swordsman, three-quarter front view facing right, same poses and pixel layout as kain.png. The rival must still read as FIRE: keep the greatsword glowing red-orange-yellow fire. Change the other parts instead: armour in pale bone-white and steel grey with gold edges, scarf in deep black-crimson with white tips, hair ash-white, eyes golden. Silhouette identical so both Kains are recognisable as the same hero, but the light armour clearly separates the rival from the player's dark Kain. No blue or purple anywhere. Sheet 360x92, 3 cells of 120x92, anchor bottom-centre; apply the same palette to kain_alt_moves.png (1280x384, 8x4 cells of 160x96). Replace kain_alt.png and kain_alt_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 미러전 카인: 불꽃 검 색은 유지, 갑옷을 흰 뼈색·강철 회색+금테, 머플러는 검붉은색+흰 끝, 머리 잿빛 흰색, 눈 금색. 파랑·보라 금지. _alt_moves에도 같은 색 적용.

**15. [보류] 에린 미러전 색: 주황·빨강 망토가 화염 속성으로 읽힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/erin_alt.png`
- 문제: 상대 에린이 주황·붉은 망토와 주황 덩굴 공격이라 화염 주인공·화염 몬스터와 헷갈린다. 대지 속성 색 범위 안에서 바꿔야 한다.
- 크기 360x92, 배치 한 장 / 3칸x1줄, 칸 120x92 (_alt_moves 1280x384, 8칸x4줄, 칸 160x96), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/erin.png`, `art_catalog/01_주인공/전투유닛_및_미러전/roan_alt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour the rival version of Erin, the chibi earth beast-tamer (long brown hair, hooded cloak, wooden vine staff with a gem), three-quarter front view facing right, same poses and pixel layout as erin.png. Keep it clearly EARTH: replace the current orange-red cloak with dark olive and deep moss green-black cloak, ochre-sand tunic, and an amber-yellow stone gem on the staff; vine attack effect in olive and amber, not orange flame colours. Hair dark chestnut. No red, no orange-red, no fire glow. Sheet 360x92, 3 cells of 120x92, anchor bottom-centre; apply the same palette to erin_alt_moves.png (1280x384, 8x4 cells of 160x96). Replace erin_alt.png and erin_alt_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 미러전 에린: 주황·빨강 대신 짙은 올리브·이끼색 망토, 황토색 상의, 호박색 보석과 올리브·호박색 덩굴 효과. 빨강·주황 금지. _alt_moves도 같게.

**16. [보류] 클로에 미러전 색: 보라 로브·분홍 얼음이 어둠 속성으로 읽힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/chloe_alt.png`
- 문제: 상대 클로에가 보라 로브와 분홍·자주 얼음 결정이라 녹스(어둠)의 보라와 겹쳐 속성이 어둠처럼 보인다.
- 크기 360x92, 배치 한 장 / 3칸x1줄, 칸 120x92 (_alt_moves 1280x384, 8칸x4줄, 칸 160x96), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/chloe.png`, `art_catalog/01_주인공/스탠딩/nox.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour the rival version of Chloe, the chibi ice mage (long pale hair, fur-trimmed robe, ice crystal staff and floating crystal), three-quarter front view facing right, same poses and pixel layout as chloe.png. Keep it clearly ICE but distinct from the player's light-blue Chloe: deep navy and teal robe with white fur trim, silver accents, hair cool white with a slight teal shade, ice crystals and shard projectiles in bright cyan-white. No purple, magenta or pink anywhere (those belong to the dark element). Sheet 360x92, 3 cells of 120x92, anchor bottom-centre; apply the same palette to chloe_alt_moves.png (1280x384, 8x4 cells of 160x96). Replace chloe_alt.png and chloe_alt_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 미러전 클로에: 보라·분홍 대신 짙은 남색·청록 로브+흰 털, 은색 장식, 시안·흰색 얼음 결정과 투사체. 보라·자홍 금지. _alt_moves도 같게.

**17. [움직임] 클로에 공격 프레임: 얼음 화살이 칸 오른쪽 끝에 닿음** (여유, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/01_주인공/전투모션_기본몸체/chloe_moves.png`
- 문제: 3줄 3·4번째 칸(공격)의 얼음 화살 끝이 x=159, 즉 칸 경계에 닿아 있어 잘린 것으로 보이고, 이웃 칸과 붙어 보일 위험이 있다. 전투유닛_및_미러전/chloe_moves.png와 chloe_alt_moves.png도 같다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 문제 칸: 3줄 3·4번째, 기준점 발밑 가운데, 칸 안 x≈80·y=88
- 맞출 파일: `art_catalog/01_주인공/전투모션_기본몸체/erin_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in chloe_moves.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match chloe_moves.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Fix two attack frames of Chloe, a chibi (2-head-tall) ice mage with long pale-blue hair, a navy-and-white robe and a crystal staff, facing right and firing ice shards to the right. In chloe_moves.png (1280x384 px, 8 columns x 4 rows, cells 160x96), redraw row 3 cells 3 and 4 so the ice shards end at least 3 px before the right cell edge (x <= 156 inside the cell), keeping the body, palette and feet position (bottom-centre x=80, y=88) identical to the neighbouring frames. Apply the same fix to art_catalog/01_주인공/전투유닛_및_미러전/chloe_moves.png and chloe_alt_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 클로에 모션 3줄 3·4번째 칸의 얼음 화살을 칸 오른쪽 끝에서 3px 이상 안쪽으로 줄인다. 몸과 발밑 위치는 그대로 둔다.

**18. [보류] 세라 미러전 색: 파란 지팡이·장식이 냉기로 읽힘** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/01_주인공/전투유닛_및_미러전/sera_alt.png`
- 문제: 상대 세라의 지팡이 별과 장식이 파랑으로 바뀌어 성광(금빛) 속성이 약해지고 클로에 쪽 냉기 색과 겹친다.
- 크기 360x92, 배치 한 장 / 3칸x1줄, 칸 120x92 (_alt_moves 1280x384, 8칸x4줄, 칸 160x96), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/전투유닛_및_미러전/sera.png`, `art_catalog/01_주인공/전투유닛_및_미러전/chloe.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour the rival version of Sera, the chibi holy priestess (long pale blonde hair, golden halo, white robe, star-headed golden staff, golden lamp), three-quarter front view facing right, same poses and pixel layout as sera.png. Keep it clearly HOLY: halo, staff star and lamp stay bright warm gold. Change the robe to white with deep crimson-rose sashes and trim, hair warm rose-gold. No blue or cyan anywhere. Sheet 360x92, 3 cells of 120x92, anchor bottom-centre; apply the same palette to sera_alt_moves.png (1280x384, 8x4 cells of 160x96). Replace sera_alt.png and sera_alt_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 미러전 세라: 후광·지팡이 별·등불은 금색 유지, 로브는 흰색+진한 장밋빛 띠, 머리 장밋빛 금발. 파랑·청록 금지. _alt_moves도 같게.

### 02_라이벌_소환사 — 6.6점
그림 품질 6.6 · 통일감 6.3 · 가독성·개성 7.0
- 그림 품질: 18개 모두 반투명 픽셀 0, 바깥 테두리 100%가 #080911, 스탠딩과 전투 시트의 도트 크기도 같아서 기본 규격은 지킨다. 다만 몸 안쪽이 축소한 그림처럼 자글자글하다. 이웃 4칸 어디와도 색이 다른 외톨이 픽셀이 28~41%나 되고(보스 큰 그림은 0~1%), 갑옷·머리카락이 색 덩어리로 정리되지 않아 질감이 뭉개진다. 전투 모션 시트(_moves)의 쓰러짐 줄(4번째 줄)은 스탠딩 그림을 돌리고 눌러서 만들어 외곽선이 끊기고 얼굴이 찌그러지며, 무기는 몸과 따로 세워져 떠 있다.
- 통일감: 스탠딩 6장은 서로 잘 맞는다. 외곽선은 6장 모두 1px #080911이고 색 수도 27~35색으로 비슷하며, 2등신 체형도 같아 같은 폴더 에린·클로에, 보스 팝아웃과도 어울린다. 크게 어긋나는 곳은 모션 시트다. 32프레임 시트 6장이 몸을 다시 그리지 않고 같은 그림을 조금씩 밀고 통째로 돌린 틀이라서, 자세를 직접 그린 주인공 시트(kain·erin_moves)와 나란히 서면 확 다르게 보인다. 그 밖에 가웨인은 사실적인 수염 얼굴이라 홀로 다른 그림체이고, 드라코·가웨인·쌍둥이(성녀 쪽)는 갑옷에 자잘한 점이 흩어져 깔끔한 에린보다 지저분해 보인다. 쌍둥이는 한 칸에 두 명을 넣어 한 사람 크기가 작아졌다.
- 가독성·개성: 전투 화면(적 소환사가 약 2배로 크게 보임)에서 6명 모두 얼굴과 무기는 알아볼 수 있고, 루크(회색 후드·무속성)와 모건(보라·어둠)은 역할이 잘 읽힌다. 하지만 제6관문 드라코가 제1관문 레온과 같은 흰 머리·붉은 눈·붉은 스카프·불꽃 검이고, 무기는 주인공 카인의 불꽃 대검과 같아서 세 인물이 섞여 보인다. 가웨인은 갑옷이 황갈색 한 덩어리이고 망치가 무슨 물건인지 안 보여서 '백은·성광' 느낌이 약하다. 쌍둥이는 오빠가 누나 뒤에 가려지고 검은 옷이 어두운 회랑 배경에 묻힌다. 공격 이펙트도 6명이 같은 초승달 베기의 색만 바꾼 것이라 개성이 약하다.

**1. [보류] 가웨인 스탠딩: 얼굴·갑옷 전체가 자글자글한 잡음 픽셀** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/02_라이벌_소환사/스탠딩/gawain.png`
- 문제: 외톨이 픽셀이 41%로 폴더에서 가장 많다. 수염과 얼굴에 갈색 점이 흩뿌려져 있고, 은빛 갑옷은 금·회·갈색이 뒤섞여 판금 모양이 읽히지 않는다. 같은 그림이 전투모션/gawain.png와 gawain_moves.png의 모든 칸에 그대로 쓰여서(불투명 픽셀 1775개로 같음) 전투 화면에서도 똑같이 보인다.
- 함께 본 지적 — 통일감: 다른 라이벌과 주인공은 모두 큰 눈에 단순한 얼굴인데, 가웨인만 콧대·광대·수염 결까지 그린 사실적인 서양 성인 얼굴이고 얼굴 비율도 크다. 망치 머리는 형태 없이 뭉개진 금색 덩어리이고, 갑옷에는 흰 점이 흩어져 있어 깔끔하지 않다.
- 함께 본 지적 — 가독성·개성: 갑옷·머리·망토·망치가 모두 황갈색 계열이라 한 덩어리로 보이고, 망치 머리가 울퉁불퉁한 금색 덩어리라 무슨 무기인지 모른다. '백은의 대성당 성기사단장'인데 은빛·흰빛이 거의 없어 대지 속성처럼 보인다.
- 크기 59x57, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/스탠딩/erin.png`, `art_catalog/02_라이벌_소환사/스탠딩/mercenary.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the standing sprite of a holy paladin commander: chibi proportions (big head, small body), broad-shouldered bearded man with short wavy golden hair and blue eyes, polished silver plate armour with gold trim, a brown cape behind him, holding a gold war hammer in his right hand angled up and outward. Three-quarter view facing right. Canvas 59x57 px, single image, feet centred at the bottom edge. Keep the same pose, silhouette, size and colours as the current gawain.png, but rebuild the shading in clean clusters: face skin in 3 tones with the beard as one solid shape in 3 golden-brown tones (no stray brown dots on the face), armour plates as readable shapes in a 4-tone silver ramp plus 3-tone gold trim, and hair locks as clear clumps. Light comes from the top left. No isolated single pixels except intentional highlights. Replace art_catalog/02_라이벌_소환사/스탠딩/gawain.png, then rebuild the frames in 전투모션/gawain.png and gawain_moves.png from the new art. Match erin.png and mercenary.png for density. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 가웨인 스탠딩(59x57, 오른쪽 보는 3/4 시점, 발밑 가운데)을 같은 포즈·색으로 다시 찍는다. 얼굴 잡점을 없애고 수염은 한 덩어리 3단계, 은갑옷은 4단계, 금장식은 3단계로 판 모양이 보이게 정리한다. 빛은 왼쪽 위. 다 그리면 전투 시트 두 장도 새 그림으로 다시 만든다.

**2. [보류] 쌍둥이 스탠딩: 밝은 쪽은 잡음투성이, 어두운 쪽은 검은 덩어리** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/02_라이벌_소환사/스탠딩/twins.png`
- 문제: 밝은 쌍둥이의 머리카락과 흰 갑옷에 갈색·금색 점이 흩어져 몸의 형태가 보이지 않는다. 어두운 쌍둥이는 검은 옷 안쪽에 단계가 없어 한 덩어리가 됐고, 두 사람이 겹치는 부분에 구분선이 없다. 전투모션/twins.png와 twins_moves.png에 같은 그림이 쓰인다.
- 함께 본 지적 — 통일감: 66px 폭에 두 명을 끼워 넣어 머리와 몸이 다른 라이벌보다 작고, 두 사람이 겹쳐 하나의 덩어리로 보인다. 성녀 쪽 드레스는 흰·금 점 노이즈가 많아 같은 폴더의 다른 그림보다 지저분하다.
- 크기 66x56, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/스탠딩/erin.png`, `art_catalog/02_라이벌_소환사/스탠딩/morgan.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the standing sprite of light-and-abyss twins standing shoulder to shoulder, chibi proportions. Left twin: a boy with black hair and violet eyes in a black coat with purple accents, one arm reaching forward. Right twin: a girl with long blonde hair, a small white-silver hair ornament, a white and gold dress-armour, holding a slim gold sword pointing up and right. Three-quarter view facing right. Canvas 66x56 px, single image, both pairs of feet on the bottom edge, group centred. Keep the current twins.png layout and colours, but: give the black coat a 4-step cool dark ramp (near-black, dark slate, slate, violet rim light) so folds and arms read; give the blonde hair and white armour clean clusters (hair 4 golden tones, armour 4 ivory-to-grey tones, gold trim 3 tones) with no scattered brown specks; draw a 1px #080911 line wherever the two figures overlap so they read as two bodies. Light from the top left. Replace art_catalog/02_라이벌_소환사/스탠딩/twins.png, then rebuild 전투모션/twins.png and twins_moves.png from it. Match the density of erin.png and morgan.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 쌍둥이 스탠딩(66x56, 오른쪽 보는 3/4 시점, 발밑 가운데)을 같은 배치로 다시 찍는다. 검은 옷은 4단계로 접힘이 보이게 하고, 금발과 흰 갑옷은 잡점 없이 덩어리로 정리한다. 두 사람이 겹치는 곳에 1px 외곽선을 넣는다. 전투 시트도 새로 만든다.

**3. [움직임] 레온 모션 시트: 자세를 다시 그리지 않은 틀이라 주인공 모션과 그림체가 어긋남** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/02_라이벌_소환사/전투모션/leon_moves.png`
- 문제: 32프레임 내내 몸 그림이 같다. 위치만 1~2px씩 움직이고 공격은 초승달 이펙트만 덧붙였으며, 쓰러짐은 그림을 통째로 돌려 픽셀이 뭉개지고 검이 공중에 떠 있다. 에린·카인 모션은 찌르기·아픈 표정·바닥에 누운 그림을 따로 그렸기 때문에, 첫 관문 첫 전투부터 차이가 바로 보인다.
- 함께 본 지적 — 그림 품질: 레온 4번째 줄 1~5칸도 스탠딩을 돌리고 눌러 만들어 외곽선이 계단처럼 깨지고 끊겼다. 누운 칸은 얼굴과 방패가 납작하고, 검은 몸과 따로 위로 서 있다. draco·mercenary·morgan·twins_moves.png도 같은 방식이라 똑같은 문제가 있다(이 항목을 본보기로 다섯 장 모두 고친다).
- 함께 본 지적 — 가독성·개성: 레온의 공격 이펙트가 드라코와 같은 주황 불꽃 초승달이라, 드라코를 고치지 않으면 두 사람이 더 헷갈린다. 레온은 1관문 견습 기사이니 더 작고 단정한 불꽃 찌르기로 차이를 둔다. 기본 시트 leon.png 3번째 칸도 같이 바꾼다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96. 1줄 대기 8, 2줄 준비 동작 8, 3줄 공격 4 + 피격 4, 4줄 일어섬 1 + 쓰러짐 4(마지막 칸 = 누운 자세), 남는 3칸은 비워 둠, 기준점 발밑 가운데(칸 아래쪽 가운데, 지금 시트와 같은 높이)
- 맞출 파일: `art_catalog/01_주인공/전투모션_기본몸체/erin_moves.png`, `art_catalog/01_주인공/전투모션_기본몸체/kain_moves.png`, `art_catalog/02_라이벌_소환사/스탠딩/leon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in leon.png and leon_moves.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match leon.png and leon_moves.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw the full battle motion sheet for 'Leon', a young apprentice knight: white spiky hair, red eyes, red scarf, silver plate armour, a round shield on his left arm and a short sword in his right hand. Chibi with about 2 heads of body height. He faces right. Sheet is 1280x384 px: 8 columns x 4 rows of 160x96 px cells, with the figure about 56 px tall. Every cell is anchored at bottom-centre with the feet on the same baseline as the current sheet. Row 1: 8-frame idle breathing loop (shoulders and scarf move, shield bobs). Row 2: 8-frame wind-up (shield up, sword pulled back over the shoulder, weight shifts onto the back foot). Row 3: frames 1-4 are a forward lunge slash, re-posed with the sword arm fully extended, a short white-orange swipe trail and the body leaning in; frames 5-8 are a hurt reaction (head snaps back, eyes squeezed shut, scarf flicks). Row 4: frame 1 recovers to idle, frames 2-5 fall backwards and end lying flat on the ground, with the sword dropped beside him. These must be newly drawn poses, not the standing sprite rotated. Leave the last 3 cells empty. Match the drawing style, head size and colour count of erin_moves.png and leon.png. Replaces leon_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 레온 32프레임 시트를 다시 그린다. 160x96 칸 8x4, 오른쪽을 보고 발밑 가운데 기준. 1줄 대기, 2줄 방패 들고 검 뒤로 빼기, 3줄 찌르기 4 + 피격 4, 4줄 일어섬 1 + 뒤로 쓰러져 눕기 4(검은 바닥에 떨굼). 그림을 돌리지 말고 자세마다 새로 그리며, erin_moves 그림체에 맞춘다.

**4. [움직임] 드라코 모션 시트: 같은 그림 반복 + 쓰러짐을 돌려서 만듦** (급함, 지적: 통일감, 가독성·개성)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/02_라이벌_소환사/전투모션/draco_moves.png`
- 문제: 레온 시트와 같은 틀이다. 32칸 몸 그림이 같고, 공격은 화염 초승달 이펙트만 붙였으며, 쓰러짐은 그림을 돌린 것이다. 2줄 3~5칸 머리 왼쪽에 떨어져 나온 점(찌꺼기 픽셀)이 있다. 마지막 관문 직전 라이벌인데 주인공 모션보다 확실히 덜 그려져 있다.
- 함께 본 지적 — 가독성·개성: 전투 칸에서 몸통의 적흑 갑옷 무늬가 자잘한 점으로 뭉개져서 흰 머리와 검만 보이고, 레온의 전투 모습과 거의 같다. 스탠딩을 고치면 32칸 모션도 같은 디자인이어야 한다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96. 1줄 대기 8, 2줄 준비 동작 8, 3줄 공격 4 + 피격 4, 4줄 일어섬 1 + 쓰러짐 4, 남는 3칸은 비움, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/전투모션_기본몸체/kain_moves.png`, `art_catalog/02_라이벌_소환사/스탠딩/draco.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in draco.png and draco_moves.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match draco.png and draco_moves.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw the full battle motion sheet for 'Draco', a fire-element rival warlord: white spiky hair, dark red curved horns, red eyes, black-and-crimson plate armour with molten orange cracks, a tattered red cape and a large glowing orange flame greatsword in his right hand. Chibi with about 2 heads of body height. He faces right. Sheet is 1280x384 px: 8 columns x 4 rows of 160x96 px cells, with the figure about 58 px tall. Anchor at bottom-centre on a shared baseline. Row 1: 8-frame idle (cape flutters, ember glow pulses along the blade). Row 2: 8-frame wind-up (greatsword raised high over the head with both hands, knees bent). Row 3: frames 1-4 are an overhead downward slam with the body re-posed, blade hitting the ground and a small burst of flame at the impact point; frames 5-8 are a hurt reaction (horned head jerks back, teeth clenched). Row 4: frame 1 recovers, frames 2-5 fall to one knee and then collapse face-down, with the sword lying on the ground. Every pose must be newly drawn, not rotated. Keep the armour planes clean with no isolated stray pixels. Leave the last 3 cells empty. Match the pose range of kain_moves.png and the design of draco.png. Replaces draco_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 드라코 32프레임 시트를 다시 그린다. 160x96 칸 8x4, 오른쪽을 보고 발밑 가운데 기준. 대검을 머리 위로 들어 내려찍고 바닥에 작은 불꽃이 터지게 한다. 피격 4칸, 무릎 꿇었다가 엎어지는 쓰러짐 4칸. 그림을 돌리지 말고 새로 그리며, 찌꺼기 점은 없앤다.

**5. [보류] 드라코 스탠딩: 레온·카인과 헷갈림** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/02_라이벌_소환사/스탠딩/draco.png`
- 문제: 흰 머리·붉은 눈·얼굴형이 레온과 같고, 뿔은 어두운 적갈색이라 용암 배경과 오른쪽 위 초상 칸에서 거의 안 보인다. 불꽃 대검은 주인공 카인의 무기와 같은 모양이다. 마지막 관문 직전 보스인데 1관문 견습 기사가 뿔만 단 것처럼 보인다.
- 함께 본 지적 — 그림 품질: 목 아래 몸통과 망토가 진홍·흑갈·주황 점으로 뭉개져 갑옷의 판과 용암 균열이 구분되지 않는다. 흰 머리카락에도 회색 잡점이 흩어져 있다. 전투모션/draco.png와 draco_moves.png에 같은 그림이 쓰인다.
- 함께 본 지적 — 통일감: 몸통과 망토가 빨강·주황·검정 점으로 흩뿌려져 있어 갑옷 면과 망토가 구분되지 않는다. 같은 폴더의 레온·모건, 주인공 에린은 면마다 4~5톤으로 정리되어 있어 드라코만 지저분해 보인다.
- 크기 60x58, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/02_라이벌_소환사/스탠딩/leon.png`, `art_catalog/01_주인공/스탠딩/kain.png`, `art_catalog/02_라이벌_소환사/스탠딩/gawain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the standing sprite of Draco, the crimson tyrant dragon-blood warlord, chibi proportions matching the other rival summoners, facing right, 60x58 px canvas, feet at bottom centre. Make his silhouette clearly different from the white-haired apprentice knight (leon.png) and the black-haired hero with the flaming greatsword (kain.png): spiky dark crimson-to-black hair (no white or silver hair), two large swept-back pale bone horns that rise above the head and read against dark and lava backgrounds, glowing gold slit eyes, a high dragon-scale collar, broad obsidian plate armour with a few thin glowing orange lava cracks (clean shapes, not noisy speckles), and a tattered cape shaped like folded dragon wings that widens the silhouette. Weapon: a heavy jagged obsidian cleaver-sword with a dragon-tooth edge and a molten core line, held low in the right hand, clearly a different shape from a straight flaming greatsword. Keep the main colour masses big and readable at 1x: black armour, crimson hair, bone horns, orange lava accents. Light from top left. Replace file: art_catalog/02_라이벌_소환사/스탠딩/draco.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 드라코 스탠딩 60x58, 오른쪽 보기, 발밑 가운데. 흰 머리 대신 진홍~검정 머리, 머리 위로 크게 솟은 밝은 뼈색 뿔, 금색 눈, 용날개 모양 망토, 깔끔한 용암 균열이 있는 흑요석 갑옷, 무기는 카인의 곧은 불꽃 대검과 다른 톱니 흑요석 대검으로 바꾼다.

**6. [보류] 드라코 전투 기본 시트: 새 디자인 맞추기** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/02_라이벌_소환사/전투모션/draco.png`
- 문제: 기본 시트 3칸도 지금 디자인(흰 머리·불꽃 대검)이라 스탠딩과 모션을 고치면 이것도 같이 바꿔야 한다.
- 크기 360x92, 배치 3칸x1줄, 칸 120x92 (서기, 서기2, 공격+이펙트), 기준점 각 칸 발밑 가운데
- 맞출 파일: `art_catalog/02_라이벌_소환사/스탠딩/draco.png`, `art_catalog/02_라이벌_소환사/전투모션/draco_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the basic battle sheet of Draco with the new design from the fixed draco.png standing sprite (dark crimson-to-black hair, large pale bone horns, gold eyes, obsidian armour with clean lava cracks, dragon-wing cape, jagged obsidian cleaver-sword). Facing right. Sheet 360x92, 3 cells in one row, each cell 120x92: cell 1 idle, cell 2 idle breathing variant, cell 3 attack with a downward cleave and a jagged lava crack with small flames in front, same as the attack frames of draco_moves.png. Feet at bottom centre of each cell, same spot as the current draco.png sheet. Light from top left. Replace file: art_catalog/02_라이벌_소환사/전투모션/draco.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 드라코 기본 시트 360x92(3칸, 칸 120x92)를 새 디자인으로. 1·2칸 서기, 3칸 내려찍기+용암 균열.

**7. [움직임] 가웨인 모션 쓰러짐 줄: 몸을 돌려 외곽선이 끊기고 망치만 꼿꼿이 떠 있음** (보통, 지적: 그림 품질, 통일감, 가독성·개성)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/02_라이벌_소환사/전투모션/gawain_moves.png`
- 문제: 4번째 줄 1~5칸(쓰러짐)은 스탠딩 그림을 돌리고 세로로 눌러 만들었다. 외곽선에 구멍이 나고 계단처럼 깨졌으며, 누운 칸에서는 머리가 납작한 타원이 된다. 몸은 누웠는데 망치는 위로 선 채 몸과 떨어져 떠 있다.
- 함께 본 지적 — 통일감: 몸 그림이 32칸 같고, 공격 칸에는 망치를 휘두르는 자세 없이 금색 초승달·십자 이펙트만 옆에 떠 있으며, 쓰러짐은 그림을 돌린 것이다. 2줄 3~5칸 몸 왼쪽에 떨어져 나온 점도 있다.
- 함께 본 지적 — 가독성·개성: 전투 칸에서 황갈색 한 덩어리로 보이고 망치가 오리나 도끼처럼 보인다. 스탠딩 수정에 맞춰 모션도 바꿔야 한다. 기본 시트 gawain.png(360x92, 3칸 120x92)도 같이 바꾼다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96 / 고칠 곳은 4번째 줄 1~5칸(나머지 칸은 비어 있음), 기준점 발밑 가운데(칸 안 x≈62, y=86)
- 맞출 파일: `art_catalog/02_라이벌_소환사/스탠딩/gawain.png`, `art_catalog/02_라이벌_소환사/전투모션/gawain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in gawain.png and gawain_moves.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match gawain.png and gawain_moves.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Hand-draw a 5-frame knockdown animation for the chibi holy paladin commander (golden hair and beard, silver-gold plate armour, brown cape, gold war hammer), facing right, same scale and palette as gawain.png (about 59x57 px standing). Frame 1: staggers back, head thrown back, hammer slipping. Frame 2: falling backwards at about 45 degrees, hammer leaving his hand. Frame 3: hits the ground on his back, hammer landing beside him. Frames 4-5: lying flat on his back, eyes closed, cape spread, the hammer flat on the ground next to him (not standing upright), with a 1px breathing difference between frames 4 and 5. Draw each pose fresh at native resolution: no rotation or squash of the standing sprite, so the head keeps its round shape and the outline stays closed and 1px everywhere. Place the frames in row 4, columns 1-5 of the existing sheet (8 columns x 4 rows, 160x96 cells, 1280x384 total), with the body resting on the cell's ground line at y=86 and centred near x=62 in each cell; leave the other cells unchanged. File to fix: art_catalog/02_라이벌_소환사/전투모션/gawain_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 가웨인 쓰러짐 5칸(4번째 줄 1~5칸, 칸 160x96, 바닥 y=86)을 회전·찌그러뜨리기 없이 새로 그린다. 순서는 휘청임 → 45도로 넘어짐 → 바닥에 닿음 → 누움 2칸(숨쉬기 1px 차이). 망치는 손에서 떨어져 바닥에 눕힌다.

**8. [움직임] 쌍둥이 모션 시트: 두 명이 한 덩어리로 같이 밀리고 같이 돌아감** (보통, 지적: 통일감, 가독성·개성)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/02_라이벌_소환사/전투모션/twins_moves.png`
- 문제: 두 명을 한 장의 그림으로 묶어 함께 밀고 함께 돌렸다. 그래서 쓰러질 때 둘이 붙은 채로 기울어지고, 공격도 보라·금 초승달 이펙트만 붙는다. 두 사람이 따로 움직이지 않아 다른 시트보다 더 어색하다.
- 함께 본 지적 — 가독성·개성: 누나가 앞에 서서 오빠 몸의 절반 이상을 가리고, 오빠의 검은 옷이 어두운 황혼 회랑 바닥에 묻혀 '두 명'이라는 게 잘 안 읽힌다. 성광+어둠 두 속성이 한 칸에 있다는 이 보스의 특징이 약해진다. 또 오빠의 검은 머리·보라 눈은 주인공 카인·녹스와 비슷하다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96. 1줄 대기 8, 2줄 준비 동작 8, 3줄 공격 4 + 피격 4, 4줄 일어섬 1 + 쓰러짐 4, 남는 3칸은 비움, 기준점 발밑 가운데(두 사람 사이)
- 맞출 파일: `art_catalog/02_라이벌_소환사/스탠딩/twins.png`, `art_catalog/01_주인공/전투모션_기본몸체/erin_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in twins.png and twins_moves.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match twins.png and twins_moves.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw the full battle motion sheet for 'the Twins of Radiance and Abyss': on the left, a dark-element boy in a black coat with a short dark blade; on the right, a light-element girl in a white-gold dress with a thin golden sword. Both are chibi with about 2 heads of body height and face right. Sheet is 1280x384 px: 8 columns x 4 rows of 160x96 px cells. Anchor at bottom-centre between the two on a shared baseline. Row 1: 8-frame idle, with the two breathing out of sync. Row 2: 8-frame wind-up (the boy crouches, the girl raises her sword). Row 3: frames 1-4 are a cross slash in which both step forward and swing in opposite directions, with one purple arc and one gold arc that cross; frames 5-8 are a hurt reaction where the two flinch separately. Row 4: frame 1 recovers, frames 2-5 show the boy dropping to his knees and the girl falling sideways, ending with both lying on the ground. Every pose is drawn separately for each twin, not rotated as one block. Leave the last 3 cells empty. Replaces twins_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 쌍둥이 32프레임 시트를 두 사람 각자 따로 움직이게 다시 그린다. 공격은 보라·금 궤적이 엇갈리는 교차 베기, 피격도 따로 움찔, 쓰러짐은 소년은 무릎 꿇고 소녀는 옆으로 넘어진다. 그림을 통째로 돌리지 않는다.

**9. [보류] 레온 스탠딩: 은발·갑옷에 회색 잡점이 많음** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/02_라이벌_소환사/스탠딩/leon.png`
- 문제: 외톨이 픽셀이 33%다. 은발에 회색 점이 흩어져 머리 덩어리가 흐리게 보이고, 강철 갑옷과 방패도 명암이 점으로 쪼개져 있다. 전투 시트 두 장에 같은 그림이 쓰인다.
- 크기 54x56, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/01_주인공/스탠딩/erin.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Clean up the standing sprite of a chibi apprentice knight: spiky silver-white hair, red eyes, a long red scarf trailing to the left, steel breastplate and greaves, a round steel shield on his left arm, a short sword raised in his right hand. Three-quarter view facing right. Canvas 54x56 px, single image, feet centred at the bottom edge. Keep the current leon.png pose, silhouette and colours, but regroup the shading into clean clusters: hair as clear spiky clumps in 4 tones (white, pale grey, mid grey, shadow) with no scattered dots, steel in a 4-tone cool grey ramp with one crisp highlight per plate, shield with a clear rim and boss, scarf in a 4-tone red ramp. Light from the top left. Replace art_catalog/02_라이벌_소환사/스탠딩/leon.png and rebuild 전투모션/leon.png and leon_moves.png from it. Match erin.png for density. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 레온 스탠딩(54x56, 오른쪽 보는 3/4 시점, 발밑 가운데)을 같은 포즈로 정리한다. 은발은 4단계 뾰족한 덩어리로, 강철은 4단계에 판마다 하이라이트 하나, 목도리는 빨강 4단계로 맞춘다. 전투 시트도 새로 만든다.

**10. [움직임] 루크 모션 시트: 같은 그림 반복 + 돌린 쓰러짐(모건 시트도 같음)** (여유, 지적: 통일감)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/02_라이벌_소환사/전투모션/mercenary_moves.png`
- 문제: 다른 라이벌 시트와 같은 틀이다. 공격은 흰 X자 이펙트만 붙고 쓰러짐은 그림을 돌린 것이다. morgan_moves.png도 같은 방식(지팡이를 들지 않고 구슬만 날림 + 돌린 쓰러짐)이라 같은 기준으로 다시 그려야 한다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96. 1줄 대기 8, 2줄 준비 동작 8, 3줄 공격 4 + 피격 4, 4줄 일어섬 1 + 쓰러짐 4, 남는 3칸은 비움, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/02_라이벌_소환사/스탠딩/mercenary.png`, `art_catalog/01_주인공/전투모션_기본몸체/kain_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in mercenary.png / morgan.png and their _moves.png sheets; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match mercenary.png / morgan.png and their _moves.png sheets in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw the full battle motion sheet for 'Luke', a wandering mercenary: grey hood and cloak, brown hair, brown leather armour and a curved short blade in each hand. Chibi with about 2 heads of body height. He faces right. Sheet is 1280x384 px: 8 columns x 4 rows of 160x96 px cells, with the figure about 55 px tall. Anchor at bottom-centre on a shared baseline. Row 1: 8-frame idle (cloak hem sways). Row 2: 8-frame wind-up (low crouch with both blades crossed in front of the chest). Row 3: frames 1-4 are a dashing double slash with the body re-posed and arms sweeping outward, plus two short white slash trails coming off the blades; frames 5-8 are a hurt reaction (hood flips back slightly, recoil). Row 4: frame 1 recovers, frames 2-5 stumble and fall onto his side, ending lying down with the blades dropped. Every pose must be newly drawn, not rotated. Leave the last 3 cells empty. Apply the same rule later to morgan_moves.png (staff raised to cast, then falling). Replaces mercenary_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 루크 32프레임 시트를 다시 그린다. 160x96 칸 8x4, 오른쪽을 보고 발밑 가운데 기준. 쌍검을 가슴 앞에 엇갈려 웅크렸다가 돌진 이중 베기, 피격, 옆으로 넘어져 눕는 쓰러짐. 그림을 돌리지 말고 새로 그린다. morgan_moves.png도 같은 기준으로 다시 그려야 한다.

**11. [보류] 모건 스탠딩: 지팡이 불꽃이 파란색이라 냉기처럼 보임** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/02_라이벌_소환사/스탠딩/morgan.png`
- 문제: 사령술사(어둠)인데 지팡이 끝 불꽃이 하늘색이라 작은 크기에서 냉기 속성처럼 보이고, 지팡이 해골도 너무 작아 안 보인다. 몸은 보라·검정으로 잘 읽히니 지팡이만 고친다. 전투 시트(morgan.png, morgan_moves.png)의 지팡이도 같게 맞춘다.
- 크기 55x56, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/02_라이벌_소환사/전투모션/morgan.png`, `art_catalog/02_라이벌_소환사/전투모션/morgan_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Edit the standing sprite of Morgan, the necromancer (dark element): long black hair, pale skin, violet eyes, dark violet gown, facing right, 55x56 px canvas, feet at bottom centre. Keep the body exactly as it is and change only the staff: a bone staff topped with a clearly readable skull about 7x7 px, with a soul flame above it in violet and sickly green-white (no light blue), so the staff reads as death magic, not ice. Apply the same staff change to every frame of the battle sheets morgan.png (360x92, 3 cells of 120x92) and morgan_moves.png (1280x384, 8 columns x 4 rows, cells 160x96), keeping all poses and feet positions. Light from top left. Replace files: art_catalog/02_라이벌_소환사/스탠딩/morgan.png, art_catalog/02_라이벌_소환사/전투모션/morgan.png, art_catalog/02_라이벌_소환사/전투모션/morgan_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 모건 스탠딩 55x56은 몸은 그대로 두고 지팡이만 고친다: 7x7px 정도로 보이는 해골+보라·연녹색 영혼 불꽃(하늘색 금지). 전투 시트 두 장의 지팡이도 똑같이.

### 03_보스 — 6.3점
그림 품질 6.3 · 통일감 6.2 · 가독성·개성 6.3
- 그림 품질: 외곽선 색(#080911)·투명 처리는 거의 모든 스프라이트에서 깨끗하고 반투명 픽셀도 없지만, 보스마다 도트 밀도가 섞여 있습니다(신왕 계열은 1px 정밀, 솔·미카엘·마왕·수르트는 2px 덩어리, 팝아웃 9장은 2배 확대). 포효 예고 시트 5종의 흐린 발광, 일식신황 2페이즈의 눈 없는 얼굴, 일부 시트의 두꺼운 외곽선·잘림·회전 깨짐이 상용 수준과의 차이를 만듭니다.
- 통일감: 외곽선 색(#080911)과 26색 안팎의 팔레트 규칙은 모든 보스가 지키지만, 도트 밀도가 둘로 갈린다. 바하무트·레비아탄·펜리르·세계수·신왕은 1px 도트인데 솔·미카엘·스카디·수르트·루시퍼는 절반 해상도를 2배로 키운 2px 덩어리라 같은 전장에 서면 그림체가 달라 보인다. 여기에 모션 시트 대부분에 부위 자른 자국이 남았고(루시퍼만 깨끗), 세계수 세로 배경만 구도가 달라 보스 세트 전체의 통일감이 경쟁작보다 확실히 떨어진다.
- 가독성·개성: 10대 보스는 색과 실루엣으로 속성(화염 빨강·냉기 파랑·성광 금·어둠 보라/남색·대지 초록)이 잘 드러나고, 전용 전장 배경과 팝아웃 일러스트도 개성이 강하다. 그러나 전투 시트(units/*.png, *_moves.png)의 절반 이상에 조각 이음매의 검은 사각 선이 남아 있고 고대 세계수는 네모 구멍까지 있어 실제 전투 화면에서 바로 눈에 띈다. 같은 성광 보스 미카엘·솔(둘 다 금색 큰 검), 어둠 보스 신왕·루시퍼(어두운 날개 검사)가 겹쳐 보이고, 신왕은 남색 전장 바닥에 묻힌다.

**1. [보류] 보스 포효 예고 시트 5종: 부드러운 발광 그라데이션이 섞임** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/dragon_call.png`
- 문제: dragon_call·leviathan_call·seraph_call·treant_call·demon_call은 배·눈의 발광이 흐린 그라데이션으로 칠해져 색이 900~1700개(다른 시트는 30개 안팎)이고 외곽선도 2~3px로 두꺼워집니다. 같은 보스의 _moves 시트와 나란히 재생되면 이 프레임만 뿌옇게 튀어 보입니다.
- 크기 1440x155, 배치 6칸x1줄, 칸 240x155, 기준점 발밑 가운데(칸 아래쪽 가운데, _moves 시트와 같은 위치)
- 맞출 파일: `art_catalog/03_보스/전투모션/dragon_moves.png`, `art_catalog/03_보스/스탠딩_초상화/dragon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the roar/warning sheet of the giant fire dragon boss (dark-red scaled dragon, bat wings, burning tail tip) facing left-front in three-quarter view: 6 frames in one row, each cell 240x155 px, total 1440x155, character anchored at bottom-centre of each cell exactly where it stands in dragon_moves.png. Frames: idle, inhale, chest glows, roar with jaw open, glow fades, return to idle. Show the chest and eye glow only as flat stepped colour bands (3 bright steps of orange to pale yellow inside the 1px outline), never as soft airbrush light. Keep the same overall colour count as the existing file (do not reduce it), same as dragon_moves.png. Fix file dragon_call.png; apply the same rule to leviathan_call.png, seraph_call.png, treant_call.png and demon_call.png using each boss's own _moves sheet as the reference. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 화염룡 포효 시트(6칸, 칸 240x155, 발밑 가운데)를 dragon_moves와 같은 32색 안팎으로 다시 그림. 배·눈 발광은 흐린 빛이 아니라 3단 계단색으로. 다른 4개 _call 시트도 같은 규칙.

**2. [보류] 거대 팝아웃 일러 9종: 124px 그림을 2배로 키운 계단 도트** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/거대일러_팝아웃/surt.png`
- 문제: stag·stag_true를 뺀 9장(demon·dragon·fenrir·leviathan·seraph·skadi·sol·surt·treant)은 스탠딩 124px 그림을 2배로 늘린 것이라 한 점이 2x2 덩어리이고 외곽선이 4~6px로 보입니다. 같은 화면에 나오는 stag/stag_true는 같은 크기에서 1px 진짜 디테일이라 밀도 차이가 확연합니다.
- 크기 240x232, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/stag_true.png`, `art_catalog/03_보스/스탠딩_초상화/surt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the large pop-out illustration of the ash war-lord boss: a hulking horned black-iron armoured knight with glowing lava cracks, tattered red cape, raising a flaming great-sword, three-quarter view facing left-front, full body, 240x232 px single image, feet at bottom-centre. Draw it natively at this size with true 1px detail (no 2x pixel clusters, no enlarged stair-step edges), same pixel density and level of detail as stag_true.png; keep design and colours of the small standing sprite surt.png. Lava cracks as stepped orange-yellow bands. Fix file surt.png in the pop-out folder; the same native-resolution redraw applies to demon, dragon, fenrir, leviathan, seraph, skadi, sol and treant pop-outs at their current sizes. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 수르트 팝아웃(240x232, 발밑 가운데)을 2배 확대가 아니라 그 크기에서 1px 디테일로 새로 그림. 밀도는 stag_true에 맞춤. 나머지 8장도 같은 방식.

**3. [보류] 일식신황 2페이즈 시트: 얼굴에 눈·입이 없음** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/촛불사슴왕_2페이즈_각성/stag_true_moves.png`
- 문제: 29프레임 전부에서 얼굴이 살색 덩어리로만 칠해져 눈·눈썹·입이 없습니다. 팝아웃 stag_true.png와 1페이즈 stag_moves에는 금빛 눈이 있어 최종 보스가 마네킹처럼 보입니다.
- 크기 2208x768, 배치 8칸x4줄(마지막 줄 5칸 사용), 칸 276x192, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/stag_true.png`, `art_catalog/03_보스/전투모션/stag_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Fix the face on every frame of the final boss awakened-phase battle sheet: a pale-skinned figure with long white hair, black-and-gold crown and halo with blue candle flames, six violet star-speckled wings, dark armour and a huge crystal sword, three-quarter view facing left-front. Sheet 2208x768, 8 columns x 4 rows, cell 276x192, feet at bottom-centre; keep all poses, timing and positions unchanged. Add a readable face in each frame: two narrow golden eyes with dark 1px upper lids, small brows, a 1-2px mouth, matching the eyes of stag_true.png; in the falling/KO frames of row 4 keep the face visible at its rotated angle. Fix file stag_true_moves.png and the matching layer stag_true_moves_lv.png positions. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 일식신황 2페이즈 시트(칸 276x192, 8x4) 모든 프레임에 금빛 눈·눈썹·입을 그려 넣음. 포즈와 위치는 그대로, stag_true 팝아웃의 눈에 맞춤.

**4. [보류] 태양성검 대단장 솔: 2px 덩어리 도트라 다른 보스·유닛보다 도트가 두 배 굵음** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/스탠딩_초상화/sol.png`
- 문제: 이 그림은 사실상 절반 해상도 그림을 2배로 키운 상태다(2x2 같은 색 덩어리 약 0.67). 그래서 외곽선도 2px로 보이고, 같은 화면에 서는 바하무트·레비아탄·펜리르·세계수·신왕(1px 도트)과 일반 유닛보다 도트가 거칠어 한 게임 그림으로 안 보인다. 같은 그림에서 나온 전투모션/sol.png, sol_moves.png, 거대일러_팝아웃/sol.png도 같은 문제다.
- 크기 128x116, 배치 한 장(스탠딩). 다시 그린 뒤 같은 디자인으로 전투모션/sol.png(552x150, 184x150 3칸 1줄), sol_moves.png(1920x620, 240x155 8칸x4줄), 거대일러_팝아웃/sol.png(2배 확대본)도 다시 뽑아야 함, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/스탠딩_초상화/dragon.png`, `art_catalog/03_보스/스탠딩_초상화/leviathan.png`, `art_catalog/03_보스/스탠딩_초상화/stag.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss standing sprite sol at native 1px pixel density on a 128x116 px canvas, three-quarter view facing right, feet at bottom centre. A golden-armoured holy knight commander with a crowned helm, long golden greatsword held to the right, red cape behind. Keep the current design, pose and palette of art_catalog/03_보스/스탠딩_초상화/sol.png, but every pixel must be a single 1x1 pixel: no 2x2 doubled blocks, outline exactly 1px. Match the detail density, cluster size and top-left light of dragon.png, leviathan.png and stag.png in the same folder (about 120 px tall figure with fine 1px detail). File to replace: art_catalog/03_보스/스탠딩_초상화/sol.png. After approval the same design is used to rebuild sol.png (552x150, 3 cells of 184x150 in one row), sol_moves.png (1920x620, 8 columns x 4 rows of 240x155 cells, feet bottom centre in each cell) and the 2x pop-out illustration. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 태양성검 대단장 솔 스탠딩(128x116)을 디자인·자세·색은 그대로 두고 1px 도트 밀도로 다시 그림. 오른쪽 3/4 방향, 발밑 가운데, 외곽선 1px, 왼쪽 위 빛. dragon·leviathan·stag와 같은 밀도. 이후 전투 시트·모션 시트·팝아웃도 같은 디자인으로 다시 뽑음. 금빛 갑옷·왕관 투구·오른쪽으로 든 대검·붉은 망토.

**5. [보류] 대천사 미카엘: 2px 덩어리 도트라 다른 보스·유닛보다 도트가 두 배 굵음** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/스탠딩_초상화/seraph.png`
- 문제: 이 그림은 사실상 절반 해상도 그림을 2배로 키운 상태다(2x2 같은 색 덩어리 약 0.69). 그래서 외곽선도 2px로 보이고, 같은 화면에 서는 바하무트·레비아탄·펜리르·세계수·신왕(1px 도트)과 일반 유닛보다 도트가 거칠어 한 게임 그림으로 안 보인다. 같은 그림에서 나온 전투모션/seraph.png, seraph_moves.png, 거대일러_팝아웃/seraph.png도 같은 문제다.
- 함께 본 지적 — 그림 품질: 두건 아래 갑옷·다리·검이 2px 크기 잡티처럼 섞여 형태가 읽히지 않고, 같은 금색 계열이 6~7단으로 흩어져 있습니다. 같은 그림이 팝아웃과 전투 시트에도 그대로 쓰입니다(솔 스탠딩도 비슷한 잡티).
- 크기 122x118, 배치 한 장(스탠딩). 다시 그린 뒤 같은 디자인으로 전투모션/seraph.png(552x150, 184x150 3칸 1줄), seraph_moves.png(1920x620, 240x155 8칸x4줄), 거대일러_팝아웃/seraph.png(2배 확대본)도 다시 뽑아야 함, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/스탠딩_초상화/dragon.png`, `art_catalog/03_보스/스탠딩_초상화/leviathan.png`, `art_catalog/03_보스/스탠딩_초상화/stag.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss standing sprite seraph at native 1px pixel density on a 122x118 px canvas, three-quarter view facing right, feet at bottom centre. A hooded archangel in gold armour with glowing eyes in a dark hood, two large cream wings, a golden halo and a radiant sword held low. Give the pale wings a clear 1px #080911 outline and 4-5 shading steps so they do not dissolve into the light background. Keep the current design, pose and palette of art_catalog/03_보스/스탠딩_초상화/seraph.png, but every pixel must be a single 1x1 pixel: no 2x2 doubled blocks, outline exactly 1px. Match the detail density, cluster size and top-left light of dragon.png, leviathan.png and stag.png in the same folder (about 120 px tall figure with fine 1px detail). File to replace: art_catalog/03_보스/스탠딩_초상화/seraph.png. After approval the same design is used to rebuild seraph.png (552x150, 3 cells of 184x150 in one row), seraph_moves.png (1920x620, 8 columns x 4 rows of 240x155 cells, feet bottom centre in each cell) and the 2x pop-out illustration. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 대천사 미카엘 스탠딩(122x118)을 디자인·자세·색은 그대로 두고 1px 도트 밀도로 다시 그림. 오른쪽 3/4 방향, 발밑 가운데, 외곽선 1px, 왼쪽 위 빛. dragon·leviathan·stag와 같은 밀도. 이후 전투 시트·모션 시트·팝아웃도 같은 디자인으로 다시 뽑음. 후드 대천사, 크림색 날개 둘, 금빛 후광, 빛나는 검. 날개 외곽선을 1px로 분명히.

**6. [보류] 빙해의 여제 스카디: 2px 덩어리 도트라 다른 보스·유닛보다 도트가 두 배 굵음** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/스탠딩_초상화/skadi.png`
- 문제: 이 그림은 사실상 절반 해상도 그림을 2배로 키운 상태다(2x2 같은 색 덩어리 약 0.70). 그래서 외곽선도 2px로 보이고, 같은 화면에 서는 바하무트·레비아탄·펜리르·세계수·신왕(1px 도트)과 일반 유닛보다 도트가 거칠어 한 게임 그림으로 안 보인다. 같은 그림에서 나온 전투모션/skadi.png, skadi_moves.png, 거대일러_팝아웃/skadi.png도 같은 문제다.
- 크기 128x116, 배치 한 장(스탠딩). 다시 그린 뒤 같은 디자인으로 전투모션/skadi.png(552x150, 184x150 3칸 1줄), skadi_moves.png(1920x620, 240x155 8칸x4줄), 거대일러_팝아웃/skadi.png(2배 확대본)도 다시 뽑아야 함, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/스탠딩_초상화/dragon.png`, `art_catalog/03_보스/스탠딩_초상화/leviathan.png`, `art_catalog/03_보스/스탠딩_초상화/stag.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss standing sprite skadi at native 1px pixel density on a 128x116 px canvas, three-quarter view facing right, feet at bottom centre. An ice empress with long pale-blue hair, a crystal ice crown, a flowing blue gown and a long ice spear held diagonally. Keep the current design, pose and palette of art_catalog/03_보스/스탠딩_초상화/skadi.png, but every pixel must be a single 1x1 pixel: no 2x2 doubled blocks, outline exactly 1px. Match the detail density, cluster size and top-left light of dragon.png, leviathan.png and stag.png in the same folder (about 120 px tall figure with fine 1px detail). File to replace: art_catalog/03_보스/스탠딩_초상화/skadi.png. After approval the same design is used to rebuild skadi.png (552x150, 3 cells of 184x150 in one row), skadi_moves.png (1920x620, 8 columns x 4 rows of 240x155 cells, feet bottom centre in each cell) and the 2x pop-out illustration. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 빙해의 여제 스카디 스탠딩(128x116)을 디자인·자세·색은 그대로 두고 1px 도트 밀도로 다시 그림. 오른쪽 3/4 방향, 발밑 가운데, 외곽선 1px, 왼쪽 위 빛. dragon·leviathan·stag와 같은 밀도. 이후 전투 시트·모션 시트·팝아웃도 같은 디자인으로 다시 뽑음. 얼음 왕관·긴 은청색 머리·푸른 드레스·대각선 얼음창.

**7. [보류] 보스 모션 시트 대부분에 부위 자른 자국(검은 사각 선)이 남음 — 세계수는 몸통 한 조각이 빠짐** (급함, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/treant_moves.png`
- 문제: 모션용으로 몸을 부위별로 자른 경계가 1px 검은 직선·사각형으로 몸 위에 그대로 남아 있다. 세계수(treant, treant_1, treant_3 및 _moves)는 사각 선과 함께 왼쪽 수관 한 덩어리가 비어 있고, 바하무트(dragon, _2, _3)·펜리르·레비아탄·미카엘·솔·수르트·스카디도 몸을 가로지르는 선이 있다. 마왕 루시퍼 시트만 깨끗해서 보스끼리 마감이 다르고, 실제 전장 화면(약 2배 표시)에서 스카디 치마 위 사각 선이 보인다.
- 함께 본 지적 — 가독성·개성: 용 머리·몸통 부분이 직사각형 조각으로 붙어 있어 1px 검은 사각 테두리가 그대로 보이고, 잎 아래에 투명한 네모 구멍이 뚫려 있다. 실제 전투 화면(아군 배치)에서도 사각 선이 또렷이 보여 보스가 '깨진 그림'처럼 읽힌다. 같은 문제가 treant.png, treant_1(_moves).png, treant_3(_moves).png에도 있고 treant_call.png는 구멍만 있다.
- 크기 1920x620 (칸 240x155), 전투 시트 552x150 (칸 184x150), 배치 _moves: 8칸x4줄, 칸 240x155 / 전투 시트: 3칸x1줄, 칸 184x150. 같은 문제 파일: treant.png, treant_1.png, treant_3.png, treant_1_moves.png, treant_3_moves.png, dragon*.png, fenrir*.png, leviathan*.png, seraph*.png, sol*.png, surt*.png, skadi*.png, 기준점 각 칸 발밑 가운데(기존 시트와 같은 위치)
- 맞출 파일: `art_catalog/03_보스/전투모션/demon_moves.png`, `art_catalog/03_보스/스탠딩_초상화/treant.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Clean up the 32-frame boss motion sheet treant_moves.png (1920x620, 8 columns x 4 rows, each cell 240x155, the Ancient World Tree boss facing right, feet at bottom centre of every cell, same positions as now). Remove every straight 1px black seam line and rectangle left where the body was cut into parts for animation, and fill the missing block of leaf canopy on the left side so the tree crown matches the full silhouette of standing sprite treant.png. Inner shapes must be joined with normal shading, not outlines; only the outer silhouette keeps the outline. Apply the same clean-up to treant.png, treant_1.png, treant_3.png (552x150, 3 cells of 184x150), treant_1_moves.png and treant_3_moves.png, then to the dragon, fenrir, leviathan, seraph, sol, surt and skadi sheets, using demon_moves.png as the reference for a seam-free finish. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 보스 모션 시트에서 부위를 자른 1px 검은 직선·사각형을 모두 지우고, 세계수 왼쪽 수관 빈 조각을 스탠딩 treant.png처럼 채움. 칸 크기·발 위치는 그대로. 안쪽 경계는 명암으로 잇고 바깥 실루엣만 외곽선. 세계수 시트부터, 이어서 바하무트·펜리르·레비아탄·미카엘·솔·수르트·스카디. 기준은 깨끗한 demon_moves.png.

**8. [보류] 대천사 미카엘 전투 시트: 갑옷 위에 사각 이음선** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/seraph_moves.png`
- 문제: 가슴·다리 부분에 1px 검은 사각 선(조각 이음매)이 보여, 금색 몸이 상자 조각처럼 갈라져 보인다. 금빛 톱니 바닥(b_seraph) 위에서는 이음선 때문에 실루엣이 더 흐려진다. seraph.png(3칸)도 같다.
- 크기 1920x620, 배치 8칸x4줄, 칸 240x155 (같은 문제: seraph.png 3칸 184x150), 기준점 발밑 가운데(칸 아래 가운데)
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/seraph.png`, `art_catalog/03_보스/스탠딩_초상화/seraph.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the Archangel boss battle sheet (seraph_moves.png): a hooded faceless angel knight in gold armour with two glowing eyes in a dark hood, a golden halo, four cream-white wings and a big golden sword held low, facing right. Paint the body as one seamless sprite: no rectangular seam lines across the chest, legs or wings. Keep a dark hood opening and a slightly darker gold on the armour so the figure stays readable on a gold-patterned floor. Size 1920x620, 8 columns x 4 rows, cell 240x155, anchor bottom-centre. Row 1-2 idle hover with wing flaps, row 3 attack: 4 frames with a golden crescent slash to the right then 4 recovery, row 4 hurt and fall forward with the halo dropping. Match boss/seraph.png. Also deliver seraph.png (3 cells 184x150) with the same seamless body. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 미카엘 전투 시트를 이음선 없이 한 몸으로 다시 그림. 1920x620, 8칸x4줄(240x155), 발밑 가운데. 어두운 후드와 진한 금빛 그림자로 금색 바닥 위에서도 보이게. seraph.png도 같이.

**9. [보류] 빙해의 여제 스카디 전투 시트: 치마 부분 사각 선** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/skadi_moves.png`
- 문제: 치마·창 손잡이 높이에 가로 검은 선과 네모 이음매가 있어 실제 화면에서 몸이 위아래로 잘린 것처럼 보인다. skadi.png(3칸)도 같다.
- 크기 1920x620, 배치 8칸x4줄, 칸 240x155 (같은 문제: skadi.png 3칸 184x150), 기준점 발밑 가운데(칸 아래 가운데)
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/skadi.png`, `art_catalog/03_보스/스탠딩_초상화/skadi.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the Frozen Sea Empress boss battle sheet (skadi_moves.png): an ice queen with long pale-blue hair, a tall ice-crystal crown, a flowing frost gown and a long ice spear held diagonally, facing right. One seamless sprite: no horizontal seam lines or rectangular joins across the gown or spear. Make her read as a giant boss: wider gown silhouette and taller crown, with a few floating ice shards around her. Size 1920x620, 8 columns x 4 rows, cell 240x155, anchor bottom-centre. Rows 1-2 idle with hair and gown sway, row 3 attack: 4 frames throwing a volley of ice needles to the right then 4 recovery, row 4 hurt and kneel down. Match boss/skadi.png. Also deliver skadi.png (3 cells 184x150). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 스카디 전투 시트를 이음선 없이 다시 그림, 치마 실루엣과 왕관을 키워 거대 보스답게. 1920x620, 8칸x4줄(240x155), 발밑 가운데, 얼음 바늘 공격. skadi.png도 같이.

**10. [보류] 태양성검 대단장 솔 전투 시트: 망토·다리에 사각 선, 일반 기사처럼 보임** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/sol_moves.png`
- 문제: 망토와 다리 쪽에 사각 이음선이 보인다. 또 같은 성광 보스 미카엘과 색(금색)·무기(큰 금검)가 겹치고, 체형이 일반 기사 유닛과 같아 거대 보스로 읽히지 않는다. sol.png(3칸)도 같다.
- 크기 1920x620, 배치 8칸x4줄, 칸 240x155 (같은 문제: sol.png 3칸 184x150), 기준점 발밑 가운데(칸 아래 가운데)
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/sol.png`, `art_catalog/03_보스/전투모션/seraph_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the Sun-Blade Grand Commander boss battle sheet (sol_moves.png): a towering paladin commander in white-and-gold plate with a sun-disc crown, a red cape, and a huge sun greatsword with a radiant sun emblem at the guard, facing right. One seamless sprite: no rectangular seam lines on the cape or legs. Set him apart from the hooded gold angel boss: bare determined face, broad shoulders with sun-ray pauldrons, a large sun disc behind his back, white armour as the main colour and gold only as trim, red cape as the second key colour. Size 1920x620, 8 columns x 4 rows, cell 240x155, anchor bottom-centre. Rows 1-2 idle with cape sway, row 3 attack: 4 frames with a sun-fire crescent slash to the right then 4 recovery, row 4 hurt and fall onto his back. Match boss/sol.png. Also deliver sol.png (3 cells 184x150). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 솔 전투 시트를 이음선 없이 다시 그리고, 흰 갑옷+금 테두리+빨간 망토+등 뒤 태양 원반으로 미카엘(금색 후드 천사)과 구분. 1920x620, 8칸x4줄(240x155), 발밑 가운데. sol.png도 같이.

**11. [보류] 화염룡 아래 브레스 시트: 4px 검은 테두리, 불기둥이 칸 아래에서 잘림** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/dragon_atk_down_s.png`
- 문제: 외곽선 두께가 중앙값 4px로 다른 화염룡 시트(1px)의 몇 배이고, 6·7번째 칸의 불기둥이 칸 아래 끝에 닿아 잘립니다. 불길도 부드럽게 칠해져 색이 306개입니다.
- 크기 1920x155, 배치 8칸x1줄, 칸 240x155, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/전투모션/dragon_atk_down.png`, `art_catalog/03_보스/전투모션/dragon_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the downward fire-breath sheet of the giant fire dragon boss, three-quarter view facing left-front, 8 frames in one row, cell 240x155, total 1920x155, feet at bottom-centre identical to dragon_atk_down.png. Frames: idle, rear head back, mouth glows, breath starts, column of fire pours straight down, peak, fire thins, recover. Use the same 1px dark outline as dragon_atk_down.png (no thick black halo). Keep the whole fire column and its splash inside each cell with at least 4 px empty margin at the bottom; draw the flame as flat stepped bands (dark red, orange, yellow, pale yellow core). Fix file dragon_atk_down_s.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 화염룡 아래 브레스 시트(8칸, 칸 240x155)를 1px 외곽선으로 다시 그리고 불기둥이 칸 아래 4px 안쪽에서 끝나게. 불은 계단 4색.

**12. [움직임] 마왕 루시퍼 시트: 쓰러짐 프레임이 회전으로 깨지고 아래가 잘림, 떠다니는 조각** (보통, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/03_보스/전투모션/demon_moves.png`
- 문제: 4줄째 쓰러짐 프레임(3~8칸)은 그림을 돌려 만든 탓에 외곽선이 끊기고 계단이 지저분하며 몸 아래가 일자로 잘려 있습니다. 2줄째와 demon.png 2번째 칸에는 몸에서 떨어진 날개·꼬리 조각이 흩어져 있습니다.
- 크기 1920x620, 배치 8칸x4줄, 칸 240x155, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/스탠딩_초상화/demon.png`, `art_catalog/03_보스/전투모션/demon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in demon.png and demon_moves.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match demon.png and demon_moves.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw row 4 (columns 3-8, the knock-down sequence) and clean row 2 of the dark demon-lord boss sheet: pale-faced horned demon with purple glowing eyes and chest gem, large tattered purple bat wings, black armour and a long dark sword, three-quarter view facing left-front. Sheet 1920x620, 8 columns x 4 rows, cell 240x155, feet at bottom-centre. Knock-down: stagger, knees buckle, fall onto side, lie on the ground with wings folded, drawn by hand in each pose (not rotated copies), complete body fully inside the cell with clean continuous 1px outline. Remove all detached floating wing/tail fragments in row 2 and in frame 2 of demon.png. Fix file demon_moves.png (and demon.png frame 2). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 마왕 시트 4줄째 쓰러짐(3~8칸)을 돌리지 말고 포즈별로 손으로 다시 그려 몸 전체가 칸 안에, 외곽선 끊김 없이. 2줄째와 demon.png 2칸의 떠다니는 조각 제거.

**13. [보류] 수르트 스탠딩·전투 시트: 외곽선 2~3px로 두꺼움** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/스탠딩_초상화/surt.png`
- 문제: 외곽선 중앙값이 3px(전투 시트 2px)로 다른 보스(1px)보다 두꺼워 검은 덩어리처럼 보이고, 갑옷 안쪽도 검정이 넓게 번져 있습니다.
- 함께 본 지적 — 통일감: 이 그림은 사실상 절반 해상도 그림을 2배로 키운 상태다(2x2 같은 색 덩어리 약 0.66). 그래서 외곽선도 2px로 보이고, 같은 화면에 서는 바하무트·레비아탄·펜리르·세계수·신왕(1px 도트)과 일반 유닛보다 도트가 거칠어 한 게임 그림으로 안 보인다. 같은 그림에서 나온 전투모션/surt.png, surt_moves.png, 거대일러_팝아웃/surt.png도 같은 문제다.
- 크기 120x116, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/스탠딩_초상화/dragon.png`, `art_catalog/03_보스/전투모션/surt_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the standing sprite of the ash war-lord boss: hulking horned black-iron armoured knight with glowing orange lava cracks and visor slits, tattered red cape, flaming great-sword raised over the right shoulder, three-quarter view facing left-front, 120x116 px, feet at bottom-centre. Outline exactly 1px everywhere; separate armour plates with mid-grey tones (4-5 grey steps lit from top-left) instead of filled black areas. Then apply the same 1px outline thickness to surt_moves.png (8x4 cells of 240x155) and surt.png battle sheet (3 cells of 184x150) without changing poses. Fix file surt.png (standing). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 수르트 스탠딩(120x116)을 1px 외곽선으로 다시 그리고 갑옷은 검정 대신 회색 4~5단으로 구분. 전투 시트도 같은 두께로.

**14. [보류] 마왕 루시퍼: 2px 덩어리 도트라 다른 보스·유닛보다 도트가 두 배 굵음** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/스탠딩_초상화/demon.png`
- 문제: 이 그림은 사실상 절반 해상도 그림을 2배로 키운 상태다(2x2 같은 색 덩어리 약 0.70). 그래서 외곽선도 2px로 보이고, 같은 화면에 서는 바하무트·레비아탄·펜리르·세계수·신왕(1px 도트)과 일반 유닛보다 도트가 거칠어 한 게임 그림으로 안 보인다. 같은 그림에서 나온 전투모션/demon.png, demon_moves.png, 거대일러_팝아웃/demon.png도 같은 문제다.
- 크기 124x116, 배치 한 장(스탠딩). 다시 그린 뒤 같은 디자인으로 전투모션/demon.png(552x150, 184x150 3칸 1줄), demon_moves.png(1920x620, 240x155 8칸x4줄), 거대일러_팝아웃/demon.png(2배 확대본)도 다시 뽑아야 함, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/스탠딩_초상화/dragon.png`, `art_catalog/03_보스/스탠딩_초상화/leviathan.png`, `art_catalog/03_보스/스탠딩_초상화/stag.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss standing sprite demon at native 1px pixel density on a 124x116 px canvas, three-quarter view facing right, feet at bottom centre. A pale demon lord with curved horns, purple glowing eyes and chest gem, dark purple bat wings and a long dark sword held low to the right. Keep the current design, pose and palette of art_catalog/03_보스/스탠딩_초상화/demon.png, but every pixel must be a single 1x1 pixel: no 2x2 doubled blocks, outline exactly 1px. Match the detail density, cluster size and top-left light of dragon.png, leviathan.png and stag.png in the same folder (about 120 px tall figure with fine 1px detail). File to replace: art_catalog/03_보스/스탠딩_초상화/demon.png. After approval the same design is used to rebuild demon.png (552x150, 3 cells of 184x150 in one row), demon_moves.png (1920x620, 8 columns x 4 rows of 240x155 cells, feet bottom centre in each cell) and the 2x pop-out illustration. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 마왕 루시퍼 스탠딩(124x116)을 디자인·자세·색은 그대로 두고 1px 도트 밀도로 다시 그림. 오른쪽 3/4 방향, 발밑 가운데, 외곽선 1px, 왼쪽 위 빛. dragon·leviathan·stag와 같은 밀도. 이후 전투 시트·모션 시트·팝아웃도 같은 디자인으로 다시 뽑음. 흰 얼굴·굽은 뿔·보라 눈과 가슴 보석·박쥐 날개·아래로 든 검.

**15. [보류] 세계수 세로 전장배경만 위에서 내려다본 구도라 다른 보스 전장과 원근이 다름** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/보스전용_전장배경/b_treant_tall.png`
- 문제: 다른 보스 전장(b_demon·b_dragon·b_leviathan·b_seraph·b_stag, 그리고 b_treant_wide)은 모두 비스듬한 등각 구도에 마름모 바닥 판이 있는데, b_treant_tall만 바로 위에서 본 숲속 빈터라 전장 칸 마름모가 바닥 위에 떠 보인다. 같은 보스의 가로판(b_treant_wide)과도 구도가 다르다.
- 크기 240x430, 배치 한 장, 기준점 화면 전체(바닥 마름모 판이 가운데)
- 맞출 파일: `art_catalog/03_보스/보스전용_전장배경/b_treant_wide.png`, `art_catalog/03_보스/보스전용_전장배경/b_demon_tall.png`, `art_catalog/03_보스/보스전용_전장배경/b_stag_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Repaint the portrait boss battlefield background b_treant_tall.png at 240x430 px in the same isometric three-quarter top-down angle as b_demon_tall.png and b_stag_tall.png: one large diamond-shaped floor platform in the centre for the battle grid, a raised edge on the near sides and a back wall area at the top. Theme: an ancient forest hollow around the World Tree, mossy earth and stone floor, giant gnarled roots curling around the edges of the platform, small glowing orange mushrooms, dim green-brown dark-fantasy palette matching b_treant_wide.png. Keep the floor centre calm and low in contrast so units stay readable; light comes from the top left. Opaque background (no transparency) for this scene only; otherwise hard pixels only, no blur, no anti-aliasing, no gradients, no text. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file on large props, 4-5 shading steps per material.
```
- 같은 내용 (한국어): b_treant_tall(240x430)을 b_demon_tall·b_stag_tall과 같은 등각 비스듬 구도로 다시 그림. 가운데 큰 마름모 바닥 판, 가장자리에 거대한 뿌리와 빛나는 주황 버섯, b_treant_wide와 같은 어두운 초록·갈색. 바닥 가운데는 대비를 낮춰 유닛이 잘 보이게, 빛은 왼쪽 위. 배경이므로 불투명.

**16. [보류] 염제 바하무트 전투 시트(1~3단계): 몸통에 사각 이음선** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/dragon_moves.png`
- 문제: 날개 밑과 다리 위에 직선 검은 이음선이 지나간다. 용암 무늬 때문에 덜 눈에 띄지만 확대 연출 때 보인다. dragon.png, dragon_2/3(+moves), dragon_atk_down(_s).png 모두 같다.
- 크기 1920x620, 배치 8칸x4줄, 칸 240x155 (같은 문제: dragon/dragon_2/dragon_3.png 3칸 184x150, dragon_atk_down(_s).png 8칸 240x155), 기준점 발밑 가운데(칸 아래 가운데)
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/dragon.png`, `art_catalog/03_보스/전투모션/dragon_call.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the Flame Emperor dragon boss battle sheet (dragon_moves.png): a hulking upright black-scaled dragon with glowing lava cracks across the chest, red bat wings, curved horns and a burning tail tip, facing right. One seamless sprite: no straight seam lines under the wing or across the thighs. Size 1920x620, 8 columns x 4 rows, cell 240x155, anchor bottom-centre. Rows 1-2 idle breathing with lava glow pulsing, row 3 attack: 4 frames breathing a fire jet to the right then 4 recovery, row 4 hurt and collapse to the ground. Match dragon_call.png, which is already seamless. Also deliver the same seamless body for dragon.png, dragon_2 and dragon_3 (+ _moves; brighter lava each stage) and dragon_atk_down / dragon_atk_down_s (8 cells 240x155). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 바하무트 전투 시트(1~3단계, 공격 하강 포함)를 이음선 없이 다시 그림. 이미 깨끗한 dragon_call.png에 맞춤. 1920x620, 8칸x4줄(240x155), 발밑 가운데.

**17. [보류] 펜리르 전투 시트: 목 위로 세로 검은 선** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/fenrir_moves.png`
- 문제: 목 사슬 자리에 위에서 아래로 곧은 검은 세로선이 지나가 늑대 몸이 둘로 나뉘어 보인다. fenrir.png(3칸)도 같다.
- 크기 1920x620, 배치 8칸x4줄, 칸 240x155 (같은 문제: fenrir.png 3칸 184x150), 기준점 발밑 가운데(칸 아래 가운데)
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/fenrir.png`, `art_catalog/03_보스/스탠딩_초상화/fenrir.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the Primordial Devourer wolf boss battle sheet (fenrir_moves.png): a massive grey-green dire wolf with glowing green crystal spikes along its back, green eyes, snarling fangs and broken iron chains on its neck and legs, facing right. One seamless sprite: no straight vertical seam line through the neck; the chain must be drawn as links, not a line. Size 1920x620, 8 columns x 4 rows, cell 240x155, anchor bottom-centre. Rows 1-2 idle growl and breathing, row 3 attack: 4 frames with a green crescent bite slash to the right then 4 recovery, row 4 hurt and slump down. Match boss/fenrir.png. Also deliver fenrir.png (3 cells 184x150). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 펜리르 전투 시트를 목 세로선 없이 다시 그림(사슬은 고리로). 1920x620, 8칸x4줄(240x155), 발밑 가운데. fenrir.png도 같이.

**18. [보류] 레비아탄 전투 시트: 배에 가로 이음선** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/leviathan_moves.png`
- 문제: 배 높이에 가로 검은 직선이 일부 칸에 보인다. 다른 보스보다 약하지만 같은 종류 결함이다. leviathan.png(3칸)도 확인 필요.
- 크기 1920x620, 배치 8칸x4줄, 칸 240x155, 기준점 발밑 가운데(칸 아래 가운데)
- 맞출 파일: `art_catalog/03_보스/거대일러_팝아웃/leviathan.png`, `art_catalog/03_보스/전투모션/leviathan_call.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the Abyss Dragon boss battle sheet (leviathan_moves.png): a coiled blue sea serpent-dragon with fin crests, pale belly scales, golden horns and long whiskers, facing right. One seamless sprite: no horizontal seam line across the belly. Size 1920x620, 8 columns x 4 rows, cell 240x155, anchor bottom-centre. Rows 1-2 idle coil sway, row 3 attack: 4 frames breathing an ice-blue jet to the right then 4 recovery, row 4 hurt and sink into a coil. Match leviathan_call.png, which is already seamless. Also check and fix leviathan.png (3 cells 184x150). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 레비아탄 전투 시트의 배 가로선 제거. leviathan_call.png에 맞춤. 1920x620, 8칸x4줄(240x155), 발밑 가운데.

**19. [보류] 칠흑성좌의 신왕: 어두운 바탕에서 뭉개지고 1·2페이즈 구분 약함** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/전투모션/stag_moves.png`
- 문제: 남색·검정 갑옷과 검은 날개가 보스 전장(b_stag)의 남색 바닥, 다른 어두운 숲 바닥에 묻혀 실루엣이 덩어리로 보이고, 얼굴에 눈이 없어 표정이 안 읽힌다. 2페이즈(stag_true_moves)는 보라색으로 바뀐 것 말고 형태 차이가 적고, 같은 어둠 보스 루시퍼(보라 날개+은발 검사)와도 겹친다.
- 크기 2208x768, 배치 8칸x4줄, 칸 276x192, 기준점 발밑 가운데(칸 아래 가운데)
- 맞출 파일: `art_catalog/03_보스/촛불사슴왕_2페이즈_각성/stag_true_moves.png`, `art_catalog/03_보스/거대일러_팝아웃/stag.png`, `art_catalog/03_보스/보스전용_전장배경/b_stag_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Revise the final boss phase-1 battle sheet (stag_moves.png): the Black-Constellation God-King, a silver-haired armoured sovereign with six dark feathered wings, a black-gold crown of small blue candle flames and a long starry greatsword, facing left. Improve readability on a dark navy floor: add a thin rim of pale cold-blue highlight along the wing edges and shoulders, brighter gold trim, and two small glowing ice-blue eyes on the face; keep the candle flames on the crown clearly visible. Add one phase-1 shape cue that phase 2 does not have, such as folded lower wings and a closed visor-crown, so phase 2 (stag_true_moves.png: wings fully spread, purple starfield wings, larger crown) reads as a clear transformation. Keep it distinct from the purple bat-winged demon lord boss: feathered wings, blue flames and gold, no purple. Size 2208x768, 8 columns x 4 rows, cell 276x192, anchor bottom-centre, same frame timing and poses as the current sheet (rows 1-2 idle, row 3 attack with crescent slash to the left, row 4 fall). Also update stag_moves_lv layers if used. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 신왕 1페이즈 시트: 날개·어깨에 차가운 파란 테두리 빛, 금 장식 밝게, 얼굴에 파란 눈 2개 추가. 접힌 날개·닫힌 왕관으로 2페이즈(날개 펼침·보라)와 모양 차이를 냄. 루시퍼와 구분(깃털 날개·파란 불꽃·보라 금지). 2208x768, 8칸x4줄(276x192), 발밑 가운데, 기존 동작 유지.

**20. [보류] 신왕 전장 배경: 바닥 고리가 매끈한 도형, 바닥은 잡티 텍스처** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/보스전용_전장배경/b_stag_wide.png`
- 문제: 바닥의 금색 원 3개가 도트가 아니라 깔끔한 기계 도형처럼 붙어 있고, 바닥은 잡티가 많아 색이 155개(다른 배경 48개)입니다. tall 판도 같습니다.
- 크기 420x240, 배치 한 장(tall 판 240x430도 같이), 기준점 해당 없음
- 맞출 파일: `art_catalog/03_보스/보스전용_전장배경/b_demon_wide.png`, `art_catalog/03_보스/보스전용_전장배경/b_seraph_wide.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the final-boss arena background, isometric top-down view of a dark blue stone hall with arched walls, rows of small blue candle flames along the edges and pale wax drips, a ritual floor sigil of three concentric gold rings in the centre. 420x240 px wide version (also produce the 240x430 tall version with the same layout). Draw the rings as hand-placed pixel ellipses with 2-3 gold tones and small worn breaks, integrated into the floor tiles; tile texture with clean 3-4 blue steps and sparse cracks, no noisy speckle, the same overall colour count as the existing file (do not reduce it) like b_demon_wide.png. Fix files b_stag_wide.png and b_stag_tall.png. Keep outlines only where objects need them. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 신왕 전장 배경(420x240, tall 240x430)의 금색 고리를 도트로 손그림처럼, 바닥 잡티를 줄여 48색 안팎으로.

**21. [보류] 칠흑성좌의 신왕: 1페이즈 클립·카드 모션·2페이즈 시트끼리 크기와 디자인이 어긋남** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/03_보스/촛불사슴왕_1페이즈_전투클립/stag_idle.png`
- 문제: 1페이즈 전투 클립(stag_idle 등, 칸 201x116)은 인물이 약 90px로 작고 날개에 푸른 촛불이 달려 있는데, 카드 유닛 모션 stag_moves(칸 276x192, 약 130px)에는 촛불이 없고, 2페이즈 stag_true_moves(약 150px)는 다시 촛불이 있다. 칸 크기가 달라 같은 화면 크기로 보이면 도트 굵기도 서로 달라 같은 캐릭터가 세 가지 그림체로 보인다.
- 크기 1608x464 (칸 201x116, 8칸x4줄), 배치 stag_idle 8칸x4줄, 칸 201x116. 같은 클립: stag_atk(8x5), stag_hurt(8x1), stag_rage(8x2), stag_fall(8x2) 및 각 _lv, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/03_보스/전투모션/stag_moves.png`, `art_catalog/03_보스/촛불사슴왕_2페이즈_각성/stag_true_moves.png`, `art_catalog/03_보스/스탠딩_초상화/stag.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Align the phase-1 battle clip sheets of the final boss, the Sovereign of the Black Constellation (silver-haired armoured figure with six dark wings, a spiked golden halo and a starry greatsword, facing left as in stag_moves.png). Redraw stag_idle.png (1608x464, 8 columns x 4 rows of 201x116 cells, feet at bottom centre) so the figure has the same design details and the same on-screen pixel size as stag_moves.png: decide one rule for the blue candle flames on the wings and halo (present in phase 1, stronger in phase 2 stag_true_moves.png) and apply it to stag_moves.png too, and keep the figure height and pixel density identical to stag_moves.png when both are shown at their game size. Apply the same to stag_atk.png, stag_hurt.png, stag_rage.png, stag_fall.png and their _lv layers. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 신왕 1페이즈 클립(stag_idle 등, 칸 201x116)을 stag_moves와 같은 디자인·같은 화면 도트 크기로 맞춤. 날개·후광의 푸른 촛불 규칙을 하나로 정해(1페이즈 있음, 2페이즈 더 강함) stag_moves에도 적용. 왼쪽 방향, 발밑 가운데. atk·hurt·rage·fall과 _lv도 같이.

### 04_화염 — 7.3점
그림 품질 7.4 · 통일감 7.6 · 가독성·개성 7.0
- 그림 품질: 생물 스탠딩 11장과 전투 시트 22장은 1px #080911 외곽선, 반투명 0, 찌꺼기 픽셀 0, 칸 넘침 0으로 깨끗하고 밀도도 다른 폴더와 같다. 문제는 카드 그림 9장 중 4장(f_fireball, f_meteor, f_land, f_trap_ember)이 2배로 키운 저해상도라 다른 카드보다 픽셀이 두 배 굵고 뭉개져 있으며, 왼쪽·위에 어두운 테두리 띠가 박혀 있다는 점이다. 또한 32프레임 시트의 쓰러짐 프레임은 서 있는 그림을 회전·압축해 만들어 외곽선이 끊기고 디테일이 뭉개져 있다.
- 통일감: 생물 11종은 스탠딩·전투 기본 시트·32칸 모션이 같은 크기(바운딩 박스 일치)·같은 1px #080911 외곽선·같은 붉은 팔레트로 잘 묶여 있고, 냉기·성광·어둠·대지 폴더와 비교해도 그림체·머리 비율·밀도가 맞다. 가장 큰 어긋남은 마법/함정/지형 카드 9장 중 4장(파이어 볼·화염 폭풍·작열의 화산·복수의 불꽃)이 실제로는 2배 큰 픽셀(72x90 해상도를 키운 느낌)로 그려져, 같은 144x180 안에서 1px 밀도로 그린 연병장·마름쇠·지뢰·기폭인과 나란히 놓이면 해상도가 다른 그림처럼 보인다는 점이다. 생물 중에서는 염라 화포수만 갈색 가죽·고글의 스팀펑크 색감이라 붉은 화염 일행 속에서 혼자 다른 세계관처럼 떠 보인다.
- 가독성·개성: 주황·빨강 계열과 불꽃 장식이 고르게 들어가 화염 속성은 한눈에 읽히고, 임프·불사조·잿불 정령·마법사·새끼용은 실루엣이 또렷하다. 하지만 전투 칸 크기에서 적염 늑대와 케르베로스가 거의 같은 덩어리로 보이고, 홍련의 기사·적염 창기병은 짙은 빨강이 용암 바닥에 묻히며, 화포수는 갈색이라 화염 소속이 안 보인다. 카드 그림은 파이어 볼과 화염 폭풍이 겹치고, 지뢰·기폭인·마름쇠는 작게 보면 무엇인지 알기 어렵다.

**1. [보류] 파이어 볼 카드: 2배 확대 저해상도, 테두리 띠** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_fireball.png`
- 문제: 가로 연속 길이가 2·4px 위주(평균 3.3)라 실제로는 72x90을 2배로 키운 그림이다. 같은 폴더 f_detonate·f_trap_caltrop보다 픽셀이 두 배 굵고 불꽃이 뭉개지며, 왼쪽 6px·위쪽 8px에 어두운 사각 띠가 박혀 있다.
- 함께 본 지적 — 통일감: 2x2 같은 색 블록 비율이 73%로(연병장 20%, 마름쇠 25%) 사실상 72x90 그림을 키운 밀도다. 배경도 거의 비어 있고 테두리 처리가 뭉개져, 같은 화염 카드들 옆에서 저해상도 그림처럼 보인다.
- 크기 144x180, 배치 한 장, 기준점 화면 가득(카드 일러스트), 불덩이 중심은 왼쪽 아래 1/3 지점
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_detonate.png`, `art_catalog/04_화염/마법_함정_지형/f_trap_caltrop.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a fire spell 'Fireball': one large blazing fireball flying from the upper right toward the lower left, a bright yellow-white core, orange and red flame tail streaming up-right, a few small embers and thin grey smoke wisps on a near-black night background. Full-bleed 144x180 px, true 1:1 pixel density (every pixel drawn individually, no 2x2 blocks), no inner border or frame band at any edge, light from the upper left. Replace f_fireball.png; match the detail density and palette of f_detonate.png and f_trap_caltrop.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽 위에서 왼쪽 아래로 날아가는 큰 불덩이, 144x180 원래 밀도(2배 블록 금지), 가장자리 어두운 띠 제거, f_detonate·f_trap_caltrop 밀도와 색에 맞춤.

**2. [보류] 화염 폭풍 카드: 2배 확대 저해상도, 뭉개진 운석** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_meteor.png`
- 문제: f_fireball과 같은 2배 확대 그림이라 운석 두 개와 땅의 불기둥이 덩어리로 뭉개지고 바닥 폭발이 노란 얼룩처럼 보인다. 왼쪽 6px에 어두운 띠가 박혀 있다.
- 함께 본 지적 — 통일감: 2x2 블록 비율 65%로 굵은 픽셀이며 불기둥 가장자리가 계단처럼 뭉개져 있다. 같은 폴더의 1px 밀도 카드(기폭인·지뢰)와 나란히 보면 해상도가 맞지 않는다.
- 함께 본 지적 — 가독성·개성: 불덩이 두 개가 비스듬히 날아오는 구도라, 손패 크기에서 파이어 볼(불덩이 한 개)과 구분이 안 된다. 카드 이름은 '폭풍'인데 넓게 휩쓰는 느낌이 없다.
- 크기 144x180, 배치 한 장, 기준점 화면 가득, 운석들은 위쪽 절반, 착탄 불꽃은 아래 1/4
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_detonate.png`, `art_catalog/04_화염/마법_함정_지형/f_trap_caltrop.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a fire spell 'Firestorm': three flaming meteors of different sizes falling diagonally from the upper right, each a dark cracked rock with a glowing orange rim and a long flame trail, striking a scorched dark ground at the bottom where tall flame pillars and scattered rock chunks burst upward; dark red smoky sky. Full-bleed 144x180 px, true 1:1 pixel density (no 2x2 blocks), clear readable rock shapes, no inner border band at any edge, light from the upper left. Replace f_meteor.png; match the detail density and palette of f_detonate.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 대각선으로 떨어지는 불타는 운석 3개와 아래 착탄 불기둥, 144x180 원래 밀도, 테두리 띠 없이, f_detonate에 맞춤.

**3. [보류] 작열의 화산 지형 카드: 2배 확대 저해상도** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_land.png`
- 문제: 2배 확대 그림이라 화산 경사면과 용암 줄기가 계단처럼 굵고, 연기·하늘이 얼룩진다. 바로 옆 f_land_arena(원래 밀도)와 나란히 보이면 해상도 차이가 확연하다. 왼쪽 6px·위쪽 띠도 있다.
- 함께 본 지적 — 통일감: 2x2 블록 비율 68%로 굵은 픽셀이다. 같은 지형 카드인 적염의 연병장(20%)은 촘촘한 1px 밀도라 두 지형 카드가 한 세트로 보이지 않는다.
- 크기 144x180, 배치 한 장, 기준점 화면 가득, 화산 꼭대기는 위에서 1/3 지점 가운데
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_land_arena.png`, `art_catalog/04_화염/마법_함정_지형/f_trap_mine.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Terrain card illustration 'Scorching Volcano': a dark basalt volcano centred in the frame erupting from its peak, bright orange lava fountain and sparks at the top, glowing lava rivers running down cracked black slopes into a lava pool at the bottom, smoky dark red sky with ash clouds. Full-bleed 144x180 px, true 1:1 pixel density (no 2x2 blocks), crisp slope edges, no inner border band at any edge, light from the upper left. Replace f_land.png; match the detail density and palette of f_land_arena.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 가운데서 분화하는 검은 화산과 흘러내리는 용암, 144x180 원래 밀도, 테두리 띠 없이, f_land_arena에 맞춤.

**4. [보류] 복수의 불꽃 함정 카드: 2배 확대, 투구 형태 뭉개짐** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_trap_ember.png`
- 문제: 2배 확대 그림이라 가운데 투구가 회색 덩어리로 뭉개져 무엇인지 읽히지 않고, 불꽃 날개도 얼룩처럼 보인다. 왼쪽 6px 어두운 띠가 있다.
- 함께 본 지적 — 통일감: 2x2 블록 비율 65%로 굵은 픽셀이라, 같은 함정 줄의 마름쇠(25%)·지뢰(31%) 카드와 나란히 놓이면 혼자 뭉개져 보인다. 투구 금속면도 단계가 적어 덩어리로 보인다.
- 크기 144x180, 배치 한 장, 기준점 화면 가득, 투구는 아래쪽 가운데, 날개는 위쪽 2/3
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_detonate.png`, `art_catalog/04_화염/마법_함정_지형/f_trap_mine.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Trap card illustration 'Vengeful Flame': a fallen dark steel knight helmet resting on a cracked stone floor at the bottom centre, a clear T-shaped visor slit glowing orange from inside, and a pair of large wings made of flame spreading up and outward behind it, embers drifting on a dark background. Full-bleed 144x180 px, true 1:1 pixel density (no 2x2 blocks), the helmet must read clearly as a helmet with steel highlights on its upper-left side, no inner border band at any edge, light from the upper left. Replace f_trap_ember.png; match the detail density and palette of f_detonate.png and f_trap_mine.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 바닥의 쓰러진 강철 투구(안에서 빛나는 T자 틈) 뒤로 펼쳐진 불꽃 날개, 144x180 원래 밀도, 투구 형태가 또렷하게, f_detonate·f_trap_mine에 맞춤.

**5. [보류] 케르베로스: 적염 늑대와 구분이 안 됨** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/생물_스탠딩/cerberus.png`
- 문제: 회흑색 몸, 용암 균열, 불꽃 갈기, 불 꼬리까지 늑대와 같아 전투 칸(약 50px)에서 머리 셋이 한 덩어리로 뭉쳐 보인다. Lv.3 마수인데 Lv.2 늑대와 나란히 서면 어느 쪽인지 알 수 없다.
- 크기 61x57, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/04_화염/생물_스탠딩/wolf.png`, `art_catalog/04_화염/생물_스탠딩/wyvern_fire.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Standing battle sprite of a three-headed hellhound (fire element, tier-3 beast), facing right in 3/4 side view, canvas 61x57 px, single frame, anchor at bottom centre between the feet. Make the three heads clearly separate at small size: one centre head raised high with open jaws, the two side heads splayed left and right at different heights, each with its own bright yellow-orange glowing eyes and mouth glow, with 1-2 px dark gaps between heads. Use a heavier, broader, more upright body than the wolf: thick front legs, spiked iron collar with chain links on each neck, molten-orange chest plate cracks. Body base colour deep charcoal with a purplish tint so it differs from the brown-grey wolf; flames rise as three separate crowns (one per head) instead of a continuous mane. Keep the tail as a single fire plume. Read test: at 50 px the silhouette must show three distinct heads. Match proportions and palette range of wolf.png and wyvern_fire.png; replaces cerberus.png (also update units/cerberus.png and cerberus_moves.png to the same design). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽을 보는 61x57 머리 셋 마수. 가운데 머리는 높이, 양옆 머리는 벌려 서로 띄우고 머리마다 밝은 눈·입 빛. 늑대보다 넓고 꼿꼿한 몸, 목마다 쇠목걸이와 사슬, 보랏빛 도는 숯색 몸, 불꽃은 머리마다 따로. 전투 시트와 모션 시트도 같은 디자인으로.

**6. [보류] 염라 화포수: 화염 소속이 안 보임** (급함, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/생물_스탠딩/archer_fire.png`
- 문제: 갈색 가죽·카키색 대포·회색 얼굴뿐이라 화염 진영에서 혼자 대지/기계 속성처럼 보인다. 불은 포구 끝 몇 픽셀뿐이라 전투 칸에서는 사라진다.
- 함께 본 지적 — 통일감: 다른 화염 생물 10종은 진홍·주황·숯검정과 용암 발광으로 묶이는데 화포수만 갈색 가죽·황동 고글·회갈색 포신이라 화염 속성 느낌이 약하고 다른 세계관처럼 보인다. 대포 포구에도 불빛이 없어 붉은 강조가 거의 없다.
- 크기 48x54, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/04_화염/생물_스탠딩/mage.png`, `art_catalog/04_화염/생물_스탠딩/knight.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Standing battle sprite of a fire-faction cannoneer, chibi human proportions like the other humanoid sprites, facing right, canvas 48x54 px, single frame, anchor at bottom centre between the feet. Keep the horned helmet with goggles and the shoulder-carried hand cannon, but recolour the outfit to crimson coat with dark iron armour pieces and brass trim, a warm skin-tone face (not grey). The cannon is black iron with glowing molten-orange vents along the barrel, a bright yellow-orange flame and ember sparks bursting from the muzzle (at least 6x6 px of bright flame), and a small glowing ember pouch or fuse on the belt. Fire colours must cover roughly a quarter of the sprite so it reads as fire element at 50 px. Match the outline weight and palette of mage.png and knight.png; replaces archer_fire.png (also update units/archer_fire.png and archer_fire_moves.png). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽을 보는 48x54 화포수. 뿔 투구·고글·어깨 대포는 유지하고 옷을 진홍 코트+검은 쇠+황동으로, 얼굴은 살색. 대포에 용암빛 통풍구, 포구에서 큼직한 노란·주황 불꽃과 불티, 허리에 불씨 주머니. 불 색이 그림의 4분의 1쯤 되게.

**7. [보류] 홍련의 기사: 짙은 빨강이 용암 바닥에 묻힘** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/생물_스탠딩/knight.png`
- 문제: 갑옷 전체가 어두운 적갈색이고 얼굴 가리개도 검어서, 화염 스테이지의 어두운 바닥·용암 틈 위에서 몸 윤곽이 사라지고 칼과 투구 불꽃만 보인다. 적염 창기병과도 색이 같아 둘이 헷갈린다.
- 크기 62x58, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/04_화염/생물_스탠딩/lancer_fire.png`, `art_catalog/04_화염/생물_스탠딩/mage.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Standing battle sprite of a crimson-lotus fire knight, chibi armoured human, facing right, canvas 62x58 px, single frame, anchor at bottom centre between the feet. Make the armour read against a dark lava floor: bright polished steel-silver plates with crimson enamel panels and gold trim (lighter values on the top-left lit side), a bright orange flame plume on the helmet, and a glowing orange eye slit in the visor. Large kite shield with a gold flame emblem on a red field, held on the left; broad sword raised on the right with a heated orange edge. The knight must be clearly silver-and-red, unlike the all-red lancer_fire.png, and taller and bulkier than it. Match the outline and palette range of lancer_fire.png and mage.png; replaces knight.png (also update units/knight.png and knight_moves.png). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽을 보는 62x58 기사. 어두운 바닥에서 보이게 은빛 판금+진홍 칠+금 장식, 투구에 밝은 불꽃 깃, 가리개 틈은 주황빛. 왼손 금빛 불꽃 문장 방패, 오른손 달궈진 칼. 온통 빨간 창기병과 달리 '은+빨강'으로, 더 크고 두툼하게.

**8. [움직임] 전투 시트 쓰러짐 프레임: 회전·압축으로 외곽선 끊김 (11장 공통)** (보통, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/04_화염/생물_전투모션/knight_moves.png`
- 문제: 4번째 줄 2~5칸(쓰러짐)이 서 있는 그림을 기울이고 눌러 만든 것이라 외곽선이 끊기거나 두 줄로 겹치고 얼굴·갑옷 디테일이 뭉개진다(knight, mage에서 특히 심함). archer_fire, cerberus, imp, lancer_fire, mage, phoenix, whelp_fire, wisp_fire, wolf, wyvern_fire의 _moves.png도 같은 방식이라 모두 다시 그려야 한다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96, 29칸 사용(4번째 줄 5칸); 고칠 곳은 4번째 줄 2~5칸, 기준점 발밑 기준선 y=87(칸 안), 몸 중심 x≈65 (1~3번째 줄 기존 프레임과 같은 위치)
- 맞출 파일: `art_catalog/04_화염/생물_전투모션/knight_moves.png (1~3번째 줄)`, `art_catalog/04_화염/생물_스탠딩/knight.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in knight.png and rows 1-3 of knight_moves.png (and of each other sheet you fix); do not redraw or simplify; only add/redraw the listed motion frames. New frames must match knight.png and rows 1-3 of knight_moves.png (and of each other sheet you fix) in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw only the 4-frame death fall of the fire knight (red-black plate armour, flaming plume on the helmet, kite shield, flaming sword), facing right: frame 1 staggering back with knees bending, frame 2 falling sideways at about 45 degrees, frame 3 hitting the ground, frame 4 lying flat on the ground with sword and shield beside the body and the plume flame dimmed. Each frame hand-drawn at full resolution, not rotated or squashed from the standing sprite, with a continuous single 1px outline and the same armour details and palette as the idle frames. Sheet knight_moves.png is 1280x384, 8 columns x 4 rows of 160x96 cells; replace only row 4, columns 2-5, keeping all other cells unchanged; ground line at y=87 inside each cell, body centred around x=65. Apply the same fix to the death frames of the other ten fire unit sheets (archer_fire, cerberus, imp, lancer_fire, mage, phoenix, whelp_fire, wisp_fire, wolf, wyvern_fire _moves.png), each matching its own idle frames. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽을 보는 홍련의 기사 쓰러짐 4프레임(비틀→45도 기울기→땅에 닿음→누움)을 회전·압축 없이 새로 그림. 160x96 칸, 4번째 줄 2~5칸만 교체, 기준선 y=87. 다른 화염 유닛 10장의 쓰러짐 프레임도 같은 방식으로.

**9. [보류] 작열의 지뢰 카드: 지뢰가 아니라 제단/분수로 보임** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_trap_mine.png`
- 문제: 룬이 새겨진 둥근 돌단에서 불이 솟는 그림이라 지형 카드(적염의 연병장 바닥 원)나 의식 제단처럼 읽힌다. 손패 크기에서 '밟으면 터지는 것'이라는 함정 역할이 보이지 않는다.
- 크기 144x180, 배치 한 장 (카드 그림), 기준점 없음 (꽉 찬 그림)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_trap_caltrop.png`, `art_catalog/04_화염/마법_함정_지형/f_fireball.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a fire trap named 'blazing mine', 144x180 px, full-bleed scene, no frame. Close-up of a cracked stone floor with one round black-iron mine half-buried in the centre: dome shape with rivets, a glowing orange fire rune on its top, and thin red-hot cracks spreading from it through the floor tiles. An armoured boot is just stepping onto its edge from the top-left, and the first burst of orange light and sparks is escaping from under the plate, frozen a split second before the explosion. Dark cave background, strong contrast between the black mine, the bright rune and the grey floor. Must not look like an altar or fountain; the mine is a compact object about 50 px wide. Match the pixel density and floor style of f_trap_caltrop.png; replaces f_trap_mine.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 카드 그림. 갈라진 돌바닥에 반쯤 묻힌 검은 쇠 지뢰(지름 약 50px, 리벳, 위에 주황 불꽃 룬), 왼쪽 위에서 갑옷 발이 막 밟는 순간, 밑에서 빛과 불티가 새어 나옴. 제단·분수처럼 보이지 않게.

**10. [보류] 염라의 기폭인 카드: 무엇을 하는 마법인지 안 읽힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_detonate.png`
- 문제: 사슬에 묶인 회색 바위와 고리, 떠다니는 돌조각이 섞여 있어 작은 크기에서는 회색 덩어리로 보이고 '기폭(터뜨림)'이라는 동작이 전달되지 않는다.
- 크기 144x180, 배치 한 장 (카드 그림), 기준점 없음 (꽉 찬 그림)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_fireball.png`, `art_catalog/04_화염/마법_함정_지형/f_charge_cmd.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a fire spell named 'detonation seal', 144x180 px, full-bleed scene, no frame. Centre: a large glowing red-orange seal sigil (circle with flame-shaped runes, about 90 px wide) branded onto a dark armoured target's chest plate, seen close up; the sigil is cracking open and bright yellow light is bursting outward through the cracks in sharp rays, with armour fragments flying outward. Dark smoky background so the sigil is the brightest thing on the card. The idea to read at small size: a marked target about to explode. Avoid grey rocks and chains. Match the pixel density and palette of f_fireball.png and f_charge_cmd.png; replaces f_detonate.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 카드 그림. 어두운 갑옷 가슴판에 찍힌 지름 약 90px의 붉은 불꽃 인장이 갈라지며 노란 빛줄기가 터져 나오고 갑옷 조각이 튐. '표식이 찍혀 곧 터질 적'이 작게도 보이게. 회색 바위·사슬은 빼기.

**11. [움직임] 케르베로스·늑대 대기 동작: 발이 땅 아래로 2px 꺼짐** (여유, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/04_화염/생물_전투모션/cerberus_moves.png`
- 문제: 대기 프레임 3~5칸에서 숨 쉬는 대신 몸 전체가 아래로 내려가 발끝이 기준선 y=87 아래 88~89까지 내려간다. wolf_moves.png와 기본 시트 cerberus.png·wolf.png(2번째 칸 발밑 85, 다른 칸 83)도 같다. 전투 칸에서 발이 바닥에 박혀 보인다.
- 크기 1280x384 (기본 시트 360x92), 배치 8칸x4줄, 칸 160x96; 기본 시트는 3칸x1줄, 칸 120x92, 기준점 발밑 가운데, 기준선 y=87 (기본 시트는 y=83)
- 맞출 파일: `art_catalog/04_화염/생물_전투모션/knight_moves.png`, `art_catalog/04_화염/생물_전투모션/wolf_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in cerberus_moves.png / wolf_moves.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match cerberus_moves.png / wolf_moves.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw the idle breathing loop of the three-headed fire hellhound (dark charcoal body with glowing lava cracks, flaming manes on all three heads, flame-tipped tail), facing right, as 8 frames in row 1 of cerberus_moves.png (1280x384 sheet, 8 columns x 4 rows of 160x96 cells). The paws must stay planted exactly on the ground line y=87 in every frame; show breathing only by raising and lowering the chest, shoulders and heads by 1-2 px and flickering the mane flames. Keep every other cell unchanged. Apply the same fix to wolf_moves.png (fire wolf, single head) and to frame 2 of the 3-frame base sheets cerberus.png and wolf.png (360x92, cells 120x92, ground line y=83). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 케르베로스 대기 8프레임을 발은 y=87에 고정하고 가슴·머리만 1~2px 오르내리게 다시 그림. wolf_moves와 기본 시트 cerberus·wolf 2번째 칸(y=83)도 같은 방식으로.

**12. [보류] 염라 화포수 전투 시트: 스탠딩을 바꾸면 기본 시트·모션도 같이 맞춰야 함** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/생물_전투모션/archer_fire_moves.png`
- 문제: 스탠딩·기본 시트·32칸 모션이 같은 그림을 공유하므로(바운딩 박스 48x54 일치), 스탠딩 색만 바꾸면 전투에서 다른 캐릭터가 된다. archer_fire.png(전투 기본 시트)와 함께 같은 팔레트로 다시 칠해야 한다.
- 크기 1280x384 (기본 시트 archer_fire.png는 360x92), 배치 모션: 8칸x4줄, 칸 160x96, 29칸 사용(나머지 3칸 빈칸) / 기본 시트: 3칸x1줄, 칸 120x92, 기준점 발밑 가운데 (모션 칸 기준 대략 x=66, y=87)
- 맞출 파일: `art_catalog/04_화염/생물_스탠딩/archer_fire.png`, `art_catalog/04_화염/생물_전투모션/knight_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour and touch up the full battle sheets of the fire cannoneer to match its new fire-faction standing sprite archer_fire.png: archer_fire_moves.png is 1280x384 px, 8 columns x 4 rows of 160x96 px cells, 29 frames used (idle, walk, attack with muzzle flash and fireball shot, hit, knockdown), last 3 cells empty; archer_fire.png (base sheet) is 360x92 px, 3 cells of 120x92 px (idle, idle alt, attack). Keep every frame's pose, timing, position and 48x54 body bounding box exactly as now, anchor at bottom centre of the feet (around x=66, y=87 in each 160x96 cell), facing right. Apply the same crimson armour, charcoal cannon with glowing heat lines, ember muzzle and red helmet as the new standing sprite in every frame, and keep effect colours consistent with knight_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 화포수 스탠딩을 바꾼 뒤 모션 시트(8x4, 칸 160x96, 29칸)와 기본 시트(3칸, 칸 120x92)를 같은 팔레트로 다시 칠함. 자세·위치·크기·발밑 기준은 그대로.

**13. [보류] 홍염 마름쇠 진 카드: 작게 보면 마름쇠가 바닥에 묻힘** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_trap_caltrop.png`
- 문제: 회갈색 마름쇠가 같은 회갈색 돌바닥 위에 있어 손패 크기에서는 불꽃 두 개만 보이고 가시가 사라진다.
- 크기 144x180, 배치 한 장 (카드 그림), 기준점 없음 (꽉 찬 그림)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_trap_mine.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a fire trap named 'crimson caltrop field', 144x180 px, full-bleed scene, no frame. Same tiled stone floor viewpoint as now, but make the caltrops pop: four or five large four-pointed caltrops (about 30 px each) forged from red-hot iron, with bright orange-to-yellow glowing tips and dark iron cores, each casting a small orange glow pool on the floor. Darken the floor to cool dark grey so the hot caltrops are the brightest shapes; keep one or two small flame rune circles between them. Composition: caltrops spread diagonally from bottom-left to top-right. Match the pixel density of f_trap_mine.png; replaces f_trap_caltrop.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 카드 그림. 구도는 같게 두고 마름쇠를 약 30px로 크게, 끝이 주황·노랑으로 달아오른 쇠로. 바닥은 차가운 짙은 회색으로 낮춰 마름쇠가 가장 밝게. 대각선으로 4~5개 배치, 사이에 작은 불꽃 룬 원 1~2개.

**14. [보류] 적염의 연병장 카드: 화염 지형 느낌이 약함** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/04_화염/마법_함정_지형/f_land_arena.png`
- 문제: 갈색 석조 투기장이 대부분이라 작은 크기에서 다른 속성의 경기장 카드처럼 보인다. 불은 바닥 원과 횃불 몇 개뿐이다.
- 크기 144x180, 배치 한 장 (카드 그림), 기준점 없음 (꽉 찬 그림)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_land.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a fire land named 'crimson drill ground', 144x180 px, full-bleed scene, no frame. A circular training arena of black volcanic stone seen from the entrance: a glowing lava-filled ring channel around the sand floor, tall crimson war banners with flame emblems on the walls, braziers with large flames along the tiers, weapon racks with spears in the foreground, and a red-orange smoky sky with falling embers above the open roof. Fire colours (orange, red, yellow) should fill at least a third of the card so it reads as a fire land next to f_land.png. Match the pixel density and palette of f_land.png; replaces f_land_arena.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 카드 그림. 검은 화산석 원형 연병장, 모래 바닥을 두른 용암 고리, 불꽃 문장 진홍 깃발, 계단마다 큰 화로, 앞쪽 창 거치대, 붉은 연기 하늘과 불티. 불 색이 카드의 3분의 1 이상.

### 05_냉기 — 6.7점
그림 품질 6.8 · 통일감 6.4 · 가독성·개성 7.0
- 그림 품질: 생물 스탠딩·전투 시트는 품질이 좋다. 외곽 픽셀이 100% #080911 1px이고, 26색 팔레트와 픽셀 크기가 다른 속성 폴더와 같으며, 칸 어긋남이나 잘림도 없다. 반면 마법·함정·지형 카드 일러스트 9장은 같은 144x180인데도 화염 카드보다 훨씬 잘고 시끄럽다(평균 같은 색 연속 길이 1.4~1.8px, 화염은 2.0~3.3px). 큰 그림을 줄인 듯한 부드러운 빛 그라데이션, 테두리 비네팅, 덩어리 크기가 뒤섞인 뭉갠 픽셀이 섞여 있어 폴더 점수를 끌어내린다. 전투 모션의 사망 줄은 다시 그리지 않고 눌러 찌그러뜨린 프레임이라 형태가 뭉개진다.
- 통일감: 생물 스탠딩·전투 시트 22장은 외곽선(#080911 1px, 100%)·크기(43~72px)·시트 규격(120x92 3칸, 160x96 8x4)이 화염 폴더와 완전히 맞고, 심해 산호 창병(lancer_aqua)만 산호빨강·베이지 방패로 냉기 팔레트에서 튑니다. 큰 문제는 마법·함정·지형 카드 9장입니다. 다른 속성 카드는 대부분 2px 도트 덩어리(2x2 일치율 0.65~1.0)로 그렸는데 냉기 카드는 전부 1px 고밀도(0.07~0.32)라 유화처럼 자글자글하고, 그 안에서도 역류의 파도는 채도가 두 배로 튀고 폭풍설은 회색으로 빠져 있어 폴더 안·폴더 사이 둘 다 통일감이 깨집니다.
- 가독성·개성: 얼음 계열(골렘·슬라임·운디네·세이렌·비룡·크라켄)은 푸른 색과 실루엣으로 냉기 속성이 바로 읽히고 전투 칸 크기에서도 형태가 살아 있다. 하지만 같은 연하늘색이 너무 많아 방패게·골렘·슬라임이 붙어 서면 한 덩어리로 뭉치고, 심해 산호 창병은 빨간 산호 때문에 화염 유닛으로 보이며 빙해 수룡포는 검은 철 회색이 주색이라 냉기로 읽히지 않는다. 카드 그림은 대체로 좋지만 심해의 소용돌이와 심해의 해구가 작은 크기에서 거의 같은 그림으로 보인다.

**1. [보류] 역류의 파도: 픽셀 덩어리 크기가 뒤섞여 뭉개짐** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/마법_함정_지형/w_riptide.png`
- 문제: 파도 안에 2~3px 네모 덩어리와 1px 점이 무작위로 섞여 확대한 사진처럼 보이고, 파도 말림 형태와 하늘·수평선 경계가 번져 읽히지 않는다. 냉기 카드 9장 중 가장 저해상도처럼 보인다.
- 함께 본 지적 — 통일감: 평균 채도 132로 다른 냉기 카드(41~86)의 두 배라 손패에서 혼자 형광 파랑으로 튑니다. 다른 카드는 어두운 배경 장면 위에 주제가 있는데 이 카드만 장면 없이 밝은 파도가 화면을 채웁니다.
- 크기 144x180, 배치 한 장(카드 일러스트, 배경 꽉 참), 기준점 없음(카드 전체 채움, 파도 말림 중심은 가운데보다 살짝 오른쪽 위)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_meteor.png`, `art_catalog/05_냉기/마법_함정_지형/w_icebolt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a water/ice spell 'riptide wave', replacing w_riptide.png. 144x180 px, single image, full-bleed opaque background (no transparency on this card). A huge curling ocean wave rising from the lower left and breaking toward the upper right, with the curl's hollow slightly right of centre; dark night sea and a low horizon line inside the curl; white foam crest drawn as clean 2-3 px clusters; small spray droplets as single bright pixels. Light from the upper left: crest highlights on the left faces, deep navy shadow inside the curl. Palette: 5 blues (near-black navy, deep blue, mid blue, cyan, ice white) plus foam white; use consistent cluster sizes everywhere (no mix of large square blocks and single dots), clear readable silhouette of the wave at 72x90 thumbnail size. Match the pixel density and cluster size of f_meteor.png and w_icebolt.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): w_riptide 다시 그리기: 144x180 꽉 찬 카드. 왼쪽 아래에서 솟아 오른쪽 위로 부서지는 큰 파도, 말림 속에 밤바다와 수평선. 빛은 왼쪽 위. 파랑 5단계, 덩어리 크기를 고르게. f_meteor·w_icebolt와 픽셀 밀도를 맞춘다.

**2. [보류] 빙결의 덫: 얼음 기둥과 마법진이 노이즈로 뭉개짐** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/마법_함정_지형/w_trap_ice.png`
- 문제: 양쪽 얼음 기둥과 바닥 마법진이 밝은 하늘색 점 노이즈와 크기가 섞인 덩어리로 칠해져 형태 경계가 없다. 같은 명도 하늘색이 화면을 뒤덮어 함정의 중심(마법진)이 안 읽힌다.
- 크기 144x180, 배치 한 장(카드 일러스트, 배경 꽉 참), 기준점 없음(마법진 중심은 가로 가운데, 세로 약 2/3 지점)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_trap_mine.png`, `art_catalog/05_냉기/마법_함정_지형/w_icebolt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an ice trap 'freezing snare', replacing w_trap_ice.png. 144x180 px, single image, full-bleed opaque background. Dark ice cave interior; on the stone floor in the lower centre a glowing hexagram-shaped frost rune circle seen in slight perspective (centre at about x72, y120); jagged ice spikes erupting in a ring around the circle, taller at the left and right edges and curving inward like closing jaws. Light from the upper left plus the rune's own cyan glow; keep the background cave dark navy so the rune and spikes read clearly. Spikes drawn with crisp facets: 4-5 blue/cyan tones per spike, single-pixel white edge highlights only on the lit faces, no speckle noise, even cluster size across the image. Match the pixel density of f_trap_mine.png and w_icebolt.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): w_trap_ice 다시 그리기: 144x180. 어두운 얼음 동굴 바닥 가운데 아래에 빛나는 육각 서리 마법진, 둘레에서 얼음 가시가 턱처럼 안쪽으로 솟음. 배경은 어둡게 눌러 마법진이 보이게. 면이 또렷한 가시, 노이즈 없이.

**3. [보류] 심해 산호 창병 스탠딩: 산호빨강·베이지가 냉기 팔레트에서 튐** (급함, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/생물_스탠딩/lancer_aqua.png`
- 문제: 투구 지느러미·삼지창이 산호빨강, 방패가 베이지 소라라서 다른 냉기 유닛(청록·얼음빛) 사이에서 화염 유닛처럼 보입니다. 몸통 청록은 맞으니 강조색만 냉기 계열로 바꿔야 합니다.
- 함께 본 지적 — 가독성·개성: 투구 볏과 삼지창이 선명한 빨강·주황이라 화염 진영(불꽃 송곳니 등) 옆에 서면 적·아군 속성이 헷갈린다. 냉기 폴더에서 유일하게 따뜻한 색이 주색이다.
- 크기 62x56, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/05_냉기/생물_스탠딩/lancer.png`, `art_catalog/05_냉기/생물_스탠딩/kraken.png`, `art_catalog/05_냉기/생물_스탠딩/crab.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the standing sprite of a deep-sea coral pikeman (small armored fish-folk soldier) facing right, 62x56 px canvas, single frame, anchor at bottom centre between the feet. Keep the same pose, silhouette and proportions as the current lancer_aqua.png (round shell shield on the left arm, trident held forward to the right, finned helmet). Recolour every warm accent into the cold palette of this element: helmet fins, trident and coral spikes become pale ice-cyan to deep teal crystal coral (4-5 steps, highlight #d8f6ff side), the shell shield becomes a frosted blue-grey nautilus shell with ice-white rim, body armour stays dark teal. No red, orange, salmon or beige anywhere. Light from the upper left. Match colour family and value range of lancer.png, kraken.png and crab.png in the same folder. Replace file: art_catalog/05_냉기/생물_스탠딩/lancer_aqua.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽을 보는 62x56 산호 창병, 발밑 가운데 기준. 포즈·실루엣은 그대로 두고 투구 지느러미·삼지창·산호는 얼음 청록 결정 산호로, 소라 방패는 서리 낀 청회색 소라로 바꾼다. 빨강·주황·베이지 금지, 왼쪽 위 빛, lancer·kraken·crab과 같은 색 계열.

**4. [보류] 심해 산호 창병 전투 시트(32칸·기본 시트): 스탠딩과 같이 재채색 필요** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/생물_전투모션/lancer_aqua_moves.png`
- 문제: 스탠딩만 바꾸면 전투 화면의 산호빨강 창병과 어긋납니다. 32프레임 시트와 기본 시트(lancer_aqua.png 360x92)의 빨강·베이지 강조색을 똑같이 냉기 계열로 바꿔야 합니다. 찌르기 이펙트 창끝의 분홍빛도 얼음색으로 맞춥니다.
- 크기 1280x384 (기본 시트 360x92), 배치 8칸x4줄, 칸 160x96, 29칸 사용(대기 8·대기2 8·공격 8·쓰러짐 5) / 기본 시트 3칸, 칸 120x92, 기준점 각 칸 발밑 가운데(기존 위치 그대로)
- 맞출 파일: `art_catalog/05_냉기/생물_스탠딩/lancer_aqua.png`, `art_catalog/05_냉기/생물_전투모션/lancer_moves.png`, `art_catalog/05_냉기/생물_전투모션/kraken_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour the battle sprite sheets of the deep-sea coral pikeman facing right, keeping every frame's pose, timing, position and anchor exactly as now. Sheet 1: lancer_aqua_moves.png, 1280x384 px, 8 columns x 4 rows, cell 160x96, 29 used cells (row 1 idle 8, row 2 idle-breath 8, row 3 trident thrust 8, row 4 knock-down 5), anchor at bottom centre of the feet in each cell. Sheet 2: lancer_aqua.png, 360x92 px, 3 cells of 120x92 (idle, idle alt, attack). Replace all red, salmon and beige accents with the cold palette used by the redrawn standing sprite lancer_aqua.png: ice-cyan to deep teal crystal coral on helmet fins and trident, frosted blue-grey shell shield, dark teal armour; the thrust effect cone becomes ice-white to cyan, no pink. Light from the upper left. Match lancer_moves.png and kraken_moves.png in the same folder. Replace files: art_catalog/05_냉기/생물_전투모션/lancer_aqua_moves.png and art_catalog/05_냉기/생물_전투모션/lancer_aqua.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 32칸 시트(160x96 칸, 8x4, 29칸 사용)와 기본 시트(120x92 3칸)의 포즈·위치는 그대로 두고 색만 새 스탠딩과 같은 냉기 계열로 바꾼다. 찌르기 이펙트도 분홍 대신 얼음 흰색~청록.

**5. [보류] 빙해의 폭풍설 카드: 회색으로 빠지고 1px 노이즈가 가장 심함** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/마법_함정_지형/w_blizzard.png`
- 문제: 채도 45로 거의 무채색 회색이라 냉기 카드 중 혼자 색이 빠져 보이고, 2x2 일치율 0.07로 가장 자글자글해 성벽·눈보라가 한 덩어리 노이즈로 뭉칩니다. 다른 속성 카드의 2px 덩어리 도트와 밀도가 전혀 다릅니다.
- 함께 본 지적 — 그림 품질: 성벽 돌, 눈송이, 바람 줄기가 1px 단위로 너무 잘게 그려져 카드 크기에서 회색 노이즈로 뭉치고(색 연속 길이 1.4px, 폴더 최저), 바람 소용돌이는 부드러운 그라데이션이다. 네 변 2~3px가 점점 어두워지는 비네팅도 남아 있다.
- 함께 본 지적 — 가독성·개성: 성벽·눈보라가 모두 회백색이라 대비가 낮아 손패 크기에서 무엇을 그린 카드인지 읽기 어렵고 냉기 파랑도 약하다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체)
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_destroy.png`, `art_catalog/04_화염/마법_함정_지형/f_meteor.png`, `art_catalog/05_냉기/마법_함정_지형/w_icebolt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an ice spell 'frozen-sea blizzard': a spiralling white-blue blizzard vortex sweeping across a snow-covered stone rampart, large ice crystals jutting from the wall in the lower area, dark blue night sky. Portrait 144x180 px, full-bleed, vortex centred slightly above the middle. Draw it at a 2x2 px pixel grid (effective 72x90 art, each art pixel an exact 2x2 block) like d_destroy.png and f_meteor.png, with large readable shapes and few tiny specks. Cold blue palette, not grey: navy shadows, steel-blue stone, cyan-white wind streaks, 4-5 steps per hue; saturation close to w_icebolt.png. Light from the upper left. Replace file: art_catalog/05_냉기/마법_함정_지형/w_blizzard.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 눈 덮인 성벽 위를 휩쓰는 흰·파랑 눈보라 소용돌이, 아래쪽 성벽에 큰 얼음 결정. 144x180, 2x2px 격자(실제 72x90)로 큰 덩어리 위주. 회색 대신 남색·강철빛 파랑·청록 흰색, w_icebolt 정도 채도.

**6. [보류] 심해 산호 창병 전투 시트: 빨간 산호와 빨간 찌르기 이펙트** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/생물_전투모션/lancer_aqua.png`
- 문제: 전투 기본 시트도 빨간 볏·삼지창에 공격 프레임 창끝 이펙트가 붉은색이라 전투 칸에서 화염 공격처럼 보인다. 스탠딩을 고치면 시트도 같이 맞춰야 한다(32프레임 시트 lancer_aqua_moves.png 도 같은 색 교체 필요).
- 크기 360x92, 배치 3칸x1줄, 칸 120x92 (대기 2칸 + 공격 1칸), 기준점 칸마다 발밑 가운데, 기존 위치 유지
- 맞출 파일: `art_catalog/05_냉기/생물_스탠딩/lancer_aqua.png`, `art_catalog/05_냉기/생물_전투모션/lancer.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Battle sprite sheet of the deep-sea coral pikeman facing right: 3 frames in one row, each frame 120x92 px, total 360x92. Frame 1 and 2 idle breathing (tiny 1px bob), frame 3 forward trident thrust with a short ice-shard streak in front of the prongs. Keep the exact positions, pose and size of the current lancer_aqua.png battle sheet, feet at the same bottom-centre point in every frame. Recolour: helmet coral crest and trident prongs pale cyan and frost-white, armour deep teal and navy, shell shield cold grey-blue, thrust effect icy white-blue instead of red. No red, orange or warm tones. Light from the upper left. Replace art_catalog/05_냉기/생물_전투모션/lancer_aqua.png and apply the same recolour to every frame of lancer_aqua_moves.png (8 columns x 4 rows, 160x96 per frame). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 전투 시트(3칸, 칸 120x92)와 32프레임 시트(8x4, 칸 160x96)의 빨간 볏·삼지창·찌르기 이펙트를 연청록·흰 얼음색으로 교체. 위치·동작은 그대로.

**7. [보류] 빙갑 방패게: 빙하 골렘·슬라임과 같은 연하늘색이라 붙으면 구분 불가** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/생물_스탠딩/crab.png`
- 문제: 몸 전체가 골렘과 같은 연하늘 얼음 결정 색이고 게 다리·집게·눈이 작아, 전투 칸에서 옆 칸 골렘과 하나의 얼음 덩어리로 뭉쳐 보인다. 게라는 정체와 '방패' 역할이 실루엣으로 안 읽힌다.
- 크기 57x46, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/05_냉기/생물_스탠딩/glacier.png`, `art_catalog/05_냉기/생물_스탠딩/kraken.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Ice-shell shield crab, a low wide crab facing right in three-quarter view, holding a tall flat ice-crystal shield raised in front with its big right claw. Make the silhouette clearly crab-like: wide flat oval carapace, four visible jointed legs on each side, two raised eye stalks with bright cyan eyes, one oversized claw gripping the shield. Body shell in deep navy and dark teal with a frost rim along the top edge, so it contrasts with the pale ice golem; only the shield and the frost spikes on the back are pale ice-blue and white. Width-dominant shape, much lower and flatter than the golem. Canvas 57x46 px, single image, anchor at bottom centre under the legs, light from the upper left, match glacier.png and kraken.png in scale and outline. Replace art_catalog/05_냉기/생물_스탠딩/crab.png (then the battle sheets crab.png 3x120x92 and crab_moves.png 8x4 at 160x96 must follow the same design). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 방패게 몸통을 짙은 남색·청록 껍질로 바꾸고 방패와 등가시만 연하늘색으로. 다리 4쌍·눈자루·큰 집게가 보이는 낮고 넓은 게 실루엣으로 골렘과 확실히 구분.

**8. [보류] 절대영도 쇄빙: 빛 번짐 그라데이션과 테두리 비네팅** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/마법_함정_지형/w_shatter.png`
- 문제: 가운데 얼음 여인상과 폭발 빛이 부드러운 광채 그라데이션으로 번져 픽셀 그림보다 줄인 일러스트처럼 보이고, 잘게 흩어진 파편이 노이즈가 된다. 네 변, 특히 아래쪽 2~3px에 밝은 테두리와 비네팅이 남아 있다.
- 함께 본 지적 — 통일감: 2x2 일치율 0.09로 매우 잘게 그려져 얼음 여신과 파편이 흰 노이즈로 번져 보입니다. 밝기도 냉기 카드 중 높은 편(113)이라 다른 속성 카드(밝기 50~70대) 옆에서 뿌옇게 뜹니다.
- 크기 144x180, 배치 한 장(카드 일러스트, 배경 꽉 참), 기준점 없음(폭발 중심 약 x72, y80)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_detonate.png`, `art_catalog/05_냉기/마법_함정_지형/w_icebolt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an ice spell 'absolute-zero shatter', replacing w_shatter.png. 144x180 px, single image, full-bleed opaque background with no border line or vignette. Inside a dark blue ice cavern, a frozen female statue made of crystal stands at centre and bursts apart: a bright star-shaped core at her chest (about x72, y80) and 10-14 large faceted ice shards flying outward radially. Render the burst glow as 3 hard concentric steps (white core, pale cyan ring, mid blue ring) instead of a soft fade; shards as crisp diamonds with 3-4 tones each; cracked ice floor at the bottom. Light from the upper left plus the core glow. Keep shapes few and large so it reads at 72x90. Match the cluster size of f_detonate.png and w_icebolt.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): w_shatter 다시 그리기: 144x180, 테두리·비네팅 없이. 얼음 동굴 가운데 수정 여인상이 가슴의 별빛 중심에서 터지며 큰 얼음 파편이 방사형으로 튐. 광채는 부드러운 번짐 대신 3단계 딱딱한 고리로.

**9. [보류] 심해의 소용돌이: 그라데이션 물결과 낮은 대비** (보통, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/마법_함정_지형/w_trap_undertow.png`
- 문제: 물속 빛줄기와 소용돌이가 부드러운 그라데이션 붓질이라 도트 느낌이 없고(작은 색 차 비율 0.59, 폴더 최고), 전체 명도 차가 작아 카드 크기에서 소용돌이가 안 보인다.
- 함께 본 지적 — 통일감: 소용돌이가 매끈한 곡선 번짐으로 그려져 도트 그림보다 축소한 일러스트처럼 보이고, 밝기 59로 냉기 카드 중 가장 어두워 함정 카드끼리(w_trap_ice 120) 톤 차이도 큽니다.
- 함께 본 지적 — 가독성·개성: 둘 다 어두운 청록 수중 + 위에서 내리는 빛줄기 구성이라 손패 카드 크기에서 함정인지 지형인지 구분이 안 된다. 소용돌이 자체가 흐리고 대비가 낮다.
- 크기 144x180, 배치 한 장(카드 일러스트, 배경 꽉 참), 기준점 없음(소용돌이 중심 약 x72, y115)
- 맞출 파일: `art_catalog/04_화염/마법_함정_지형/f_trap_ember.png`, `art_catalog/05_냉기/마법_함정_지형/w_icebolt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a water trap 'abyssal undertow', replacing w_trap_undertow.png. 144x180 px, single image, full-bleed opaque background. Underwater view in a deep rocky trench: a strong spiral whirlpool in the lower half (centre about x72, y115) pulling downward into a black eye, drawn as 3-4 clearly separated spiral arms with stepped teal-to-white tones; dark rock silhouettes framing the left and right edges; a few light shafts from the surface at the top drawn as hard-edged stepped bands (2 tones), and sparse bubbles as small ring sprites. Increase value contrast: near-black navy background, bright cyan/white spiral highlights. Light from the upper left. Match the pixel density of f_trap_ember.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): w_trap_undertow 다시 그리기: 144x180. 깊은 해구 물속, 아래쪽 가운데 검은 눈으로 빨려드는 소용돌이(팔 3~4개, 단계색). 양옆 어두운 바위, 위에서 내려오는 빛줄기는 딱딱한 띠로. 명도 대비를 크게.

**10. [움직임] 해일 창기사 사망 줄: 눌러 찌그러뜨린 프레임이라 뭉개짐** (보통, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/05_냉기/생물_전투모션/lancer_moves.png`
- 문제: 4번째 줄 사망 5칸이 쓰러지는 동작을 다시 그리지 않고 원본을 세로로 누르고 기울인 변형이라 갑옷·망토·얼굴이 점 덩어리로 뭉개지고 창만 똑바로 서 있다. glacier_moves, lancer_aqua_moves, mage_frost_moves, siren_moves, wisp_water_moves 사망 줄도 같은 방식이라 같이 손봐야 한다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96. 4번째 줄(y 288~383) 앞 5칸만 다시 그림, 나머지 칸 그대로, 기준점 발밑 기준선 칸 안 y=87(사망 마지막 칸은 y=88), 몸 중심 x≈62
- 맞출 파일: `art_catalog/05_냉기/생물_전투모션/lancer_moves.png (1~3번째 줄)`, `art_catalog/05_냉기/생물_스탠딩/lancer.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in lancer.png and rows 1-3 of lancer_moves.png (and of each other sheet you fix); do not redraw or simplify; only add/redraw the listed motion frames. New frames must match lancer.png and rows 1-3 of lancer_moves.png (and of each other sheet you fix) in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw only the 5-frame death animation (row 4, cells 1-5) of lancer_moves.png, keeping all other cells unchanged. Sheet 1280x384, 8 columns x 4 rows, each cell 160x96; row 4 spans y 288-383. Character: the armoured tide knight with fin helmet, pale cape and trident from lancer.png, facing right, same size and palette as rows 1-3. Frames: 1 hit recoil leaning back; 2 knees buckle, trident tilting; 3 falling backward to the left, cape flaring; 4 lying on the ground on his back, trident dropped flat beside him; 5 same pose, settled (may add a few frost crystals forming over the body). Every frame is a real redraw of the pose, not a squashed or rotated copy: keep armour plates, helmet and cape shapes legible. Feet/contact line at y=87 within the cell (y=88 when lying), body centre around x=62. Apply the same method to the other cold units whose death rows are squashed (glacier_moves, lancer_aqua_moves, mage_frost_moves, siren_moves, wisp_water_moves). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): lancer_moves 4번째 줄 사망 5칸만 다시 그리기(칸 160x96). 맞고 젖힘 → 무릎 꺾임 → 뒤로 넘어짐 → 바닥에 누움, 창은 옆에 떨굼 → 정지. 누르거나 돌린 복사본 말고 자세를 새로 그림. 발밑 y=87, 중심 x≈62. 다른 냉기 유닛 사망 줄도 같은 방식으로.

**11. [보류] 심해의 해구 지형 카드: 매끈한 1px 회화풍, 다른 지형 카드와 도트 크기 불일치** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/마법_함정_지형/w_land_trench.png`
- 문제: 빛줄기·물빛이 부드러운 회화처럼 이어져(2x2 일치율 0.16) 2px 덩어리로 그린 다른 속성 지형 카드(g_land, d_land 등)와 붙여 놓으면 혼자 해상도가 높아 보입니다.
- 함께 본 지적 — 그림 품질: 위에서 내려오는 빛줄기가 부드러운 그라데이션이고 기둥·산호·바닥 문양이 1px 단위로 잘아 줄인 일러스트처럼 보인다. 화염 지형 카드(f_land)와 픽셀 덩어리 크기가 맞지 않는다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_land.png`, `art_catalog/07_어둠/마법_함정_지형/d_land.png`, `art_catalog/04_화염/마법_함정_지형/f_land.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Field card illustration 'deep-sea trench': sunken stone ruins with two broken arches on either side, a glowing cyan pit in the middle of a stone floor, light rays falling from the surface above, small corals and bubbles. Portrait 144x180 px, full-bleed, pit in the lower middle. Draw it at a 2x2 px pixel grid (effective 72x90 art, each art pixel an exact 2x2 block) like g_land.png, d_land.png and f_land.png; light rays drawn as 2-3 flat banded steps, not smooth fades. Palette deep navy to teal with cyan glow, 4-5 steps per hue. Light from the upper left surface. Replace file: art_catalog/05_냉기/마법_함정_지형/w_land_trench.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 양옆 부서진 아치가 있는 가라앉은 유적, 가운데 청록빛 구덩이, 위에서 빛줄기. 144x180, 2x2px 격자(g_land·d_land·f_land와 같게). 빛줄기는 매끈한 번짐 대신 2~3단 계단.

**12. [보류] 빙해 수룡포: 검은 철 회색이 주색이라 냉기 속성으로 안 읽힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/생물_스탠딩/glacier_cannon.png`
- 문제: 포신과 바퀴가 어두운 회색·검정이라 전투 칸에서는 어둠·대지 계열의 석상이나 기계로 보인다. 얼음 용 머리 부분이 작고 포신에 가려 냉기 정체가 약하다.
- 크기 64x54, 배치 한 장, 기준점 바퀴 밑 가운데
- 맞출 파일: `art_catalog/05_냉기/생물_스탠딩/wyrm_water.png`, `art_catalog/05_냉기/생물_스탠딩/glacier.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Glacier sea-dragon cannon, a wheeled siege cannon facing right whose muzzle is a roaring ice dragon head with a glowing cyan mouth. Keep the current layout of glacier_cannon.png, but make it read as frost: the barrel is wrapped in thick frosted ice plates and icicles hanging from the underside, iron parts become cold blue-steel instead of near-black grey, wheels have frost on the rims, the dragon head is larger (about one third of the width) in pale ice-blue and white with a bright cyan glow core. Overall colour balance at least 60 percent blue and white. Canvas 64x54 px, single image, anchor at bottom centre under the wheels, light from the upper left, match wyrm_water.png and glacier.png. Replace art_catalog/05_냉기/생물_스탠딩/glacier_cannon.png (battle sheets glacier_cannon.png and glacier_cannon_moves.png should follow). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 수룡포 포신을 서리 얼음판·고드름으로 덮고 검은 철을 차가운 청강색으로, 용 머리를 폭의 1/3 크기로 키워 파란·흰색이 60% 이상 되게.

**13. [보류] 소용돌이 운디네: 서리 세이렌과 같은 연하늘 소녀 실루엣으로 헷갈림** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/생물_스탠딩/wisp_water.png`
- 문제: 긴 머리 소녀 상반신 + 물결 하반신 구성과 색이 세이렌과 거의 같아 전투 칸 크기에서 둘을 구분하기 어렵다. '소용돌이' 정체성이 손의 작은 물방울에만 있다.
- 크기 53x55, 배치 한 장, 기준점 물기둥 밑 가운데
- 맞출 파일: `art_catalog/05_냉기/생물_스탠딩/siren.png`, `art_catalog/05_냉기/생물_스탠딩/slime.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Whirlpool undine, a water spirit facing right whose whole lower body is a tall spinning water vortex spiralling up from the ground, upper body a slim translucent-looking water maiden with hair that flows upward into the spiral like flames of water, both arms raised to hold a large ring of swirling water above one hand. Use deeper, more saturated aqua and turquoise with white foam streaks on the spiral to separate her from the pale ice-blue siren; no fish tail, no harp. Vertical tornado-like silhouette, taller than wide. Canvas 53x55 px, single image, anchor at bottom centre of the vortex, light from the upper left, match siren.png and slime.png in scale. Replace art_catalog/05_냉기/생물_스탠딩/wisp_water.png (battle sheets wisp_water.png and wisp_water_moves.png should follow). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 운디네 하반신을 위로 감아 오르는 물 소용돌이 기둥으로, 머리카락도 소용돌이로 이어지게. 세이렌보다 진한 청록색, 꼬리·하프 없이 세로 회오리 실루엣.

**14. [보류] 서리 세이렌: 밝은색끼리 붙어 얼굴·머리·하프가 뭉개짐** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/생물_스탠딩/siren.png`
- 문제: 머리카락, 피부, 하프, 꼬리가 모두 밝은 하늘색 계열이라 내부 명도 차가 작고, 얼굴과 하프 주변에 1px 점이 흩어져 형태가 뭉개진다. 외곽선은 깨끗하다.
- 크기 43x54, 배치 한 장, 기준점 발밑(꼬리 아래) 가운데
- 맞출 파일: `art_catalog/05_냉기/생물_스탠딩/mage_frost.png`, `art_catalog/06_성광/생물_스탠딩/cleric.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Standing sprite of a frost siren (mermaid singer), replacing siren.png. 43x54 px, single image, facing right in three-quarter view, chibi proportions matching mage_frost.png. Long wavy pale ice-blue hair, small ice tiara, pale skin face with clear 2-pixel eyes, holding a small coral harp at chest height, teal scaled fish tail curling at the bottom with a little water splash; anchor at bottom centre. Separate the materials by value: hair mid-to-light blue (4 tones), skin warm off-white (3 tones), harp darker teal with a white string highlight, tail deep teal (4 tones). Remove stray single pixels around the face and harp. Light from the upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): siren 스탠딩 다시 칠하기: 43x54, 오른쪽 3/4 시점, 발밑 가운데 기준. 머리(중간~밝은 파랑)·피부(따뜻한 흰색)·하프(진한 청록)·꼬리(깊은 청록)를 명도로 나누고 얼굴 주변 찌꺼기 점을 지운다. mage_frost와 비율을 맞춘다.

**15. [보류] 영원의 빙원 지형 카드: 1px 고밀도 묘사, 오로라 녹색·보라가 속성색과 섞임** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/05_냉기/마법_함정_지형/w_land.png`
- 문제: 장면 구성은 좋지만 1px 단위 세밀 묘사(2x2 일치율 0.15)라 다른 속성 지형 카드의 2px 도트와 밀도가 다르고, 하늘의 녹색·보라 오로라가 대지·어둠 속성색처럼 읽힐 수 있습니다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_land.png`, `art_catalog/07_어둠/마법_함정_지형/d_land.png`, `art_catalog/05_냉기/마법_함정_지형/w_icebolt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Field card illustration 'eternal ice plain': a frozen lake framed by tall ice spires on both sides, distant snowy mountains, starry night sky with a faint cyan-to-pale-blue aurora (no green, no purple), ice cliff edge in the foreground. Portrait 144x180 px, full-bleed, same composition as the current w_land.png. Draw it at a 2x2 px pixel grid (effective 72x90 art, each art pixel an exact 2x2 block) like g_land.png and d_land.png, with simplified large shapes. Cold palette only: navy, steel blue, cyan, ice white, 4-5 steps per hue. Light from the upper left. Replace file: art_catalog/05_냉기/마법_함정_지형/w_land.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 지금 구도(양옆 얼음 첨탑, 얼어붙은 호수, 먼 설산) 그대로, 오로라는 녹색·보라 대신 청록~옅은 파랑. 144x180, 2x2px 격자로 큰 덩어리 위주 단순화. 남색·강철빛 파랑·청록·얼음 흰색만.

### 06_성광 — 7.4점
그림 품질 7.6 · 통일감 7.3 · 가독성·개성 7.4
- 그림 품질: 생물 스탠딩 11개와 전투 시트 22개는 품질이 매우 좋다. 외곽선은 100% #080911 1px이고, 반투명·안티에일리어싱이 없으며, 찌꺼기 픽셀도 없고, 160x96 칸 8x4(29칸 사용) 안에서 잘리거나 어긋난 곳이 없다. 문제는 마법/함정/지형 카드 9장 중 5장(l_trap_mirror, l_ray, l_trap_revive, l_bless, l_land)이다. 작은 그림을 확대한 것처럼 2~4px 크기가 들쭉날쭉한 모자이크 덩어리로 되어 있어(가로 같은 색 연속 평균 2.7~4.7px, 반면 l_formation·l_trap_sanctuary 등 정상 4장은 1.5~1.8px), 같은 폴더 안에서 도트 밀도가 확연히 다르다. 생물 중에서는 발키리의 몸통·장비 디테일이 지저분해 형태가 뭉개지는 점이 아쉽다.
- 통일감: 생물 스탠딩·전투 시트는 크기(43~67px), 1px #080911 외곽선, 왼쪽 위 빛, 흰색+금색 팔레트가 다른 속성 폴더와 잘 맞는다. 가장 큰 어긋남은 마법/함정/지형 카드 9장의 도트 밀도가 둘로 갈린 것이다: bless·land·ray·trap_mirror·trap_revive는 2x2 큰 도트(72x90 격자)인데 formation·judgement·land_citadel·trap_sanctuary는 1px 잔노이즈 그림이라 나란히 놓으면 다른 게임 그림처럼 보인다. 그 밖에 근위창병·시종·천마기병의 공격 이펙트와 시종 몸 색이 냉기처럼 푸른 빛이고, 빛의 위습만 생물이 아닌 물건(등불)이라 다른 속성 위습들과 결이 다르다.
- 가독성·개성: 흰색·금색·후광으로 성광 속성은 확실히 드러나고, 캐릭터 하나하나의 그림 수준과 무기 실루엣(대포·창·검방패·활)도 좋다. 다만 같은 성광 무대(베이지·금색 바닥)에서는 금색·흰색 몸통이 바닥에 묻혀 그리핀·천마가 특히 안 보이고, 날개 달린 금발·흰 날개 유닛(발키리·집행동자·천마·그리핀)과 회색 기사 셋(성기사·근위창병·방패 시종)이 전투 칸 크기에서 서로 헷갈린다. 마법 카드는 분위기가 좋지만 심판의 섬광과 천벌의 성광포가 둘 다 하늘에서 내리꽂는 세로 빛기둥이라 구별이 어렵다.

**1. [보류] 성광의 거울: 확대 모자이크, 도트 밀도가 폴더에서 가장 거칠다** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_trap_mirror.png`
- 문제: 그림 전체가 3~5px 크기가 제각각인 블록으로 되어 있어 1px 도트 그림으로 보이지 않는다(가로 같은 색 연속 평균 4.7px). 거울 틀 장식이 갈색 노이즈 덩어리로 뭉개졌고, 거울면의 섬광도 형태 없는 얼룩이다. 정상 카드 l_formation·l_trap_sanctuary와 나란히 놓으면 바로 차이가 난다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 화면 가득 채움), 기준점 화면 가득 채움 (중심 구도)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_trap_sanctuary.png`, `art_catalog/06_성광/마법_함정_지형/l_formation.png`, `art_catalog/05_냉기/마법_함정_지형/w_trap_counter.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw card illustration l_trap_mirror.png (trap card 'Mirror of Holy Light'), 144x180 px, single image, full-bleed scene filling the whole canvas edge to edge with an opaque dark background (deep navy-black dark-fantasy chapel interior, faint gothic arches). Centre: an upright oval hand mirror/standing mirror with an ornate gold baroque frame drawn with clear readable scrollwork (gold in 4-5 steps from dark ochre to pale highlight), the silver glass surface catching an incoming beam of holy light from the upper right and reflecting it back as a sharp white-gold ray toward the lower left, small 4-point star sparkles. Light from the upper left on the frame. Every pixel must sit on a true 1px grid at native 144x180 resolution - same pixel density as l_trap_sanctuary.png and l_formation.png (fine 1px detail, no 2-4px blocks, no upscaled mosaic, no dithering noise). Keep the gold/ivory/silver light palette and dark background contrast. Replace art_catalog/06_성광/마법_함정_지형/l_trap_mirror.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. (Exception for this card: the scene background is opaque and fills the frame.)
```
- 같은 내용 (한국어): 144x180 카드 한 장, 화면 가득 채움. 어두운 예배당 배경에 금빛 바로크 틀의 타원 거울이 오른쪽 위에서 들어온 성광을 왼쪽 아래로 되쏘는 장면. l_trap_sanctuary·l_formation과 같은 1px 원본 해상도 밀도로, 확대 모자이크·노이즈 없이 다시 그리기.

**2. [보류] 심판의 섬광: 번개 줄기가 노이즈 모자이크로 뭉개짐** (급함, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_ray.png`
- 문제: 2~4px 블록이 불규칙하게 섞인 확대 모자이크다(평균 3.6px). 번개 줄기 주변이 금색·회색 점 노이즈로 뒤덮여 줄기 외곽이 흐릿하고, 하늘 소용돌이도 얼룩처럼 보인다. 그라데이션을 거칠게 줄인 듯한 색 번짐이 남아 있다.
- 함께 본 지적 — 가독성·개성: 하늘에서 바닥으로 떨어지는 세로 빛줄기 구도가 l_judgement(천벌의 성광포)와 같아서 손패 크기에서 두 마법을 헷갈린다. 단일 대상 섬광이라는 차이가 그림에 없다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 화면 가득 채움), 기준점 화면 가득 채움 (위에서 아래로 내리꽂는 세로 구도)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_judgement.png`, `art_catalog/06_성광/마법_함정_지형/l_formation.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw card illustration l_ray.png (spell card 'Flash of Judgement'), 144x180 px, single image, full-bleed scene filling the whole canvas with an opaque background. A single jagged bolt of white-gold holy lightning strikes straight down from a dark spiralling storm cloud at the top centre into cracked stone flagstones at the bottom, bursting into a crisp star-shaped impact flash with a few clean branching sparks and small stone chips. The bolt has a hard white core, then pale gold, then gold, then dark ochre edge (stepped bands, not soft glow); the storm cloud uses 4-5 flat steps of slate blue-grey on navy-black. Keep the area around the bolt clean - no speckle noise. Native 1px pixel grid at 144x180, same density and crispness as l_judgement.png and l_formation.png (no 2-4px blocks, no upscaled mosaic). Replace art_catalog/06_성광/마법_함정_지형/l_ray.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. (Exception for this card: the scene background is opaque and fills the frame.)
```
- 같은 내용 (한국어): 144x180 카드 한 장. 위쪽 먹구름 소용돌이에서 흰-금색 번개 한 줄기가 아래 갈라진 돌바닥에 내리꽂혀 별 모양 섬광이 터지는 장면. 번개는 흰 심-연금-금-짙은 황토의 계단식 띠로 그리고, 주변 점 노이즈는 없애기. l_judgement와 같은 1px 밀도로.

**3. [보류] 기적의 은총: 거친 블록, 날개와 빛무리가 하얗게 날아감** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_trap_revive.png`
- 문제: 평균 3.3px 블록의 확대 모자이크다. 날개 깃털과 중앙 빛구슬이 밝은 색 덩어리로 뭉개져 하얗게 날아갔고, 십자가 아래 어두운 띠 경계도 계단처럼 깨진다. 정상 카드들의 섬세한 1px 선과 어울리지 않는다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 화면 가득 채움), 기준점 화면 가득 채움 (중심 대칭 구도)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_trap_sanctuary.png`, `art_catalog/06_성광/마법_함정_지형/l_formation.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw card illustration l_trap_revive.png (trap card 'Grace of Miracles'), 144x180 px, single image, full-bleed scene filling the whole canvas with an opaque dark background (dim chapel altar, near-black brown). Symmetrical composition: a pair of large outspread angel wings in the upper half with individually readable feathers (ivory and pale gold, 4-5 steps, darker ochre feather edges so they do not blow out to white), a small radiant orb of light between them, and below it an ornate golden cross standing on a stone altar, with a few drifting white feathers. Light source is the orb plus upper-left fill. Keep highlights to small areas so the image is not washed out. Native 1px pixel grid at 144x180, same fine density as l_trap_sanctuary.png and l_formation.png (no 2-4px blocks, no upscaled mosaic). Replace art_catalog/06_성광/마법_함정_지형/l_trap_revive.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. (Exception for this card: the scene background is opaque and fills the frame.)
```
- 같은 내용 (한국어): 144x180 카드 한 장, 좌우 대칭. 위쪽에 깃털이 하나하나 보이는 큰 천사 날개와 그 사이 빛구슬, 아래에 돌 제단 위 금빛 십자가. 날개는 상아-연금 명암 4~5단계(전체 색 수는 기존 파일 수준 유지)에 황토 테두리로 하얗게 날아가지 않게. 1px 원본 밀도로 다시 그리기.

**4. [보류] 백은 성벽 연병장: 1px 잔도트 + 혼자 밝은 낮 장면** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_land_citadel.png`
- 문제: 같은 폴더 카드 절반(l_bless, l_land, l_trap_revive 등)은 2x2 큰 도트인데 이 그림은 1px 잔도트라 밀도가 다르다. 또 다른 성광 카드는 모두 어두운 배경에 금빛이 빛나는 구도인데 이 장만 밝은 낮 하늘이라 지형 카드 l_land와 짝이 맞지 않는다.
- 크기 144x180 (72x90 격자를 2배 확대), 배치 한 장, 기준점 전체 화면(카드 일러스트, 가장자리까지 채움)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_land.png`, `art_catalog/06_성광/마법_함정_지형/l_bless.png`, `art_catalog/06_성광/마법_함정_지형/l_trap_revive.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Full-bleed card illustration for a holy-light terrain card 'silver citadel parade ground': a white-stone fortress with gold-trimmed towers and gold banners seen from the parade yard, at dusk/night under a dark slate sky, warm golden light spilling from gates and windows and a few soft light shafts from upper left, dark stone foreground so the gold glow reads as the focal point. Canvas 144x180 px, but draw on a 72x90 logical grid and upscale 2x nearest-neighbour so every pixel is a clean 2x2 block, same pixel density and same dark-background + gold-glow palette (cream #FFFDEB, gold #FFE278 / #E6A832, slate shadows) as l_land.png, l_bless.png and l_trap_revive.png. Replace file l_land_citadel.png. Opaque scene filling the whole card. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 백은 성채 연병장을 해질녘/밤 어두운 하늘로 다시 그리고, 72x90 격자를 2배 확대한 2x2 도트로 l_land·l_bless와 밀도·색감을 맞춘다. 144x180, 카드 전면.

**5. [보류] 백은의 십자진: 1px 잔노이즈 — 2x2 도트 형제 카드와 밀도 불일치** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_formation.png`
- 문제: 바닥과 빛줄기가 1px 노이즈로 채워져 있어 바로 옆 l_bless·l_ray의 큰 도트와 섞이면 해상도가 다른 그림처럼 보인다. 빛 번짐도 잔점으로 흩어져 성광 카드 특유의 굵은 금빛 덩어리감이 약하다.
- 크기 144x180 (72x90 격자를 2배 확대), 배치 한 장, 기준점 전체 화면(카드 일러스트)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_bless.png`, `art_catalog/06_성광/마법_함정_지형/l_trap_revive.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Full-bleed card illustration for a holy-light spell 'silver cross formation': four small silver kite shields with gold crests standing at the corners of a glowing gold X-shaped sigil on a dark cathedral stone floor, vertical pillars of light rising from each shield, a few white feathers drifting, dark gothic arches behind. Light from upper left plus the sigil glow. Canvas 144x180 px drawn on a 72x90 logical grid and upscaled 2x nearest-neighbour (clean 2x2 pixel blocks), with large readable shapes instead of 1px noise; same density and palette as l_bless.png and l_trap_revive.png. Replace file l_formation.png. Opaque scene filling the whole card. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 방패 4개와 금빛 X자 진을 72x90 격자(2배 확대) 큰 도트로 다시 그려 잔노이즈를 없애고 l_bless와 밀도를 맞춘다.

**6. [보류] 성광 그리핀: 금색 몸이 성광 무대 바닥에 묻힘** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_스탠딩/griffin.png`
- 문제: 성광 무대(베이지·금색 타일) 전투 화면에서 그리핀의 밝은 금색 몸통과 크림색 날개가 바닥과 명도가 거의 같아 윤곽만 겨우 보인다. 몸 전체가 중간~밝은 톤뿐이라 어두운 덩어리가 없다.
- 크기 59x56, 배치 한 장 (스탠딩). 같은 디자인으로 생물_전투모션/griffin.png(3칸x1줄, 칸 120x92)와 griffin_moves.png(8칸x4줄, 칸 160x96)도 맞춰 다시 그려야 함, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/06_성광/생물_스탠딩/paladin.png`, `art_catalog/06_성광/생물_스탠딩/valkyrie.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Holy-light griffin creature sprite, side view facing right, standing on all fours with wings half raised, 59x56 px, single frame, anchor at bottom centre between the feet. Redraw griffin.png so it stays readable on a pale beige-and-gold temple floor: lion body in deep bronze and burnt ochre with dark brown shadow undersides (belly, inner legs, tail tuft), eagle head and chest in warm white with a clearly darker grey-brown shadow band under the beak and neck, wing primaries tipped in dark bronze so the wing edge contrasts against light ground, small sky-blue eye and a thin gold halo-like crest feather as the single bright accent. Keep at least 30 percent of the silhouette in the two darkest tones. Light from upper left. Match the proportions and outline weight of paladin.png and valkyrie.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽 보는 그리핀 59x56, 발밑 가운데. 사자 몸은 짙은 청동·황토, 배·다리 안쪽은 진한 갈색 그림자, 날개 끝도 진하게 해 밝은 바닥 위에서 윤곽이 서게. 포인트는 하늘색 눈과 금빛 볏 하나. 전투 시트 두 장도 같은 색으로.

**7. [보류] 천마 성창기병: 흰 말·흰 날개·은색 기수가 한 덩어리로 뭉개짐** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_스탠딩/pegasus_light.png`
- 문제: 흰 말, 흰 날개, 은색 갑옷 기수가 모두 밝은 톤이라 전투 칸에서 기수와 말이 구분되지 않고, 밝은 성광 바닥 위에서는 실루엣이 녹아 버린다. 기병(돌격 역할)이라는 인상도 약하다.
- 크기 67x60, 배치 한 장 (스탠딩). 같은 디자인으로 생물_전투모션/pegasus_light.png(3칸x1줄, 칸 120x92)와 pegasus_light_moves.png(8칸x4줄, 칸 160x96)도 맞춰야 함, 기준점 발밑 가운데(앞발·뒷발 사이)
- 맞출 파일: `art_catalog/06_성광/생물_스탠딩/paladin.png`, `art_catalog/06_성광/생물_스탠딩/lancer_light.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Winged pegasus lancer cavalry sprite, side view facing right, pegasus mid-gallop with front leg raised, armoured rider leaning forward with a long lance pointed forward-right, 67x60 px, single frame, anchor at bottom centre between the hooves. Redraw pegasus_light.png to separate rider from mount: pegasus coat warm white with cool blue-grey shadows and a dark slate mane and tail, wings white with blue-grey under-feathers; rider in polished silver armour with a deep royal-blue tabard and a gold trim, blue plume on the helmet, lance shaft dark brown with a bright gold tip so the forward thrust reads first. Add a dark saddle cloth line between rider and horse. Light from upper left. Keep the horse-plus-rider silhouette wedge-shaped toward the right to read as a charging unit. Match proportions and palette of paladin.png and lancer_light.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽 보는 돌격 중 천마 기병 67x60. 말은 흰색+청회색 그림자, 갈기·꼬리는 짙은 청회색, 기수는 은갑옷+짙은 파란 겉옷, 창대는 진갈색·창끝은 금색. 안장 천으로 말과 기수를 가르고 오른쪽으로 뾰족한 돌격 실루엣.

**8. [보류] 기사단의 서약: 거친 블록, 검과 방패 윤곽이 뭉툭함** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_bless.png`
- 문제: 평균 3.1px 블록의 확대 모자이크라, 검날과 방패 문장 테두리가 2~3px 계단처럼 깨지고 배경 스테인드글라스는 보라색 얼룩이 됐다. 주제(검+방패)는 잘 읽히지만 도트 밀도가 정상 카드의 절반 수준이다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 화면 가득 채움), 기준점 화면 가득 채움 (대각선 구도)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_formation.png`, `art_catalog/06_성광/마법_함정_지형/l_land_citadel.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw card illustration l_bless.png (spell card 'Oath of the Order'), 144x180 px, single image, full-bleed scene filling the whole canvas with an opaque background: dark gothic chapel interior with a large rose stained-glass window behind (muted violet and amber glass panes with clear 1px leading lines, not a blurry smear). Foreground: a golden longsword laid diagonally from lower left to upper right, crossed behind a silver-and-gold kite shield bearing a winged sword emblem; a few small 4-point sparkles. Light from the upper left: blade and shield rim get crisp pale-gold highlights. Native 1px pixel grid at 144x180, same fine density as l_formation.png and l_land_citadel.png (straight 1px blade edges, no 2-3px stair blocks, no upscaled mosaic). Replace art_catalog/06_성광/마법_함정_지형/l_bless.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. (Exception for this card: the scene background is opaque and fills the frame.)
```
- 같은 내용 (한국어): 144x180 카드 한 장. 어두운 고딕 예배당, 뒤에 1px 납선이 보이는 장미창. 앞에 왼쪽 아래→오른쪽 위 대각선 금빛 장검과 날개 달린 검 문장의 은금 방패. 왼쪽 위 빛. l_formation 수준의 1px 밀도로.

**9. [보류] 성스러운 신전: 거친 블록, 어둡고 탁해 구조가 안 보임** (보통, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_land.png`
- 문제: 평균 2.7px 블록의 확대 모자이크이고, 기둥과 아치가 갈색 계열 얼룩으로 섞여 건축 구조가 잘 안 보인다. 같은 지형 카드 l_land_citadel이 1px로 또렷한 것과 대비된다.
- 함께 본 지적 — 가독성·개성: 빈 신전 내부가 전체적으로 어둡고 중심 대상이 없어 손패 카드 크기(약 50px 폭)에서 무슨 그림인지 알기 어렵고, 성광 속성의 밝은 인상도 약하다. 함정 l_trap_sanctuary와 배경 아치도 비슷하다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 화면 가득 채움), 기준점 화면 가득 채움 (정면 원근 구도)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_land_citadel.png`, `art_catalog/06_성광/마법_함정_지형/l_trap_sanctuary.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw card illustration l_land.png (field card 'Holy Temple'), 144x180 px, single image, full-bleed scene filling the whole canvas with an opaque background. Front-facing one-point perspective of a gothic temple nave: rows of ribbed stone columns and pointed arches receding toward three tall lancet windows at the back glowing warm gold, light shafts falling onto a plain stone altar in the centre, polished floor tiles with soft stepped reflections. Stone in 4-5 flat steps of cool grey-brown, light in pale gold; columns and arch ribs must read as clear separate shapes with 1px edges. Native 1px pixel grid at 144x180, same fine density and clarity as l_land_citadel.png (no 2-3px blocks, no upscaled mosaic, no muddy smears). Replace art_catalog/06_성광/마법_함정_지형/l_land.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. (Exception for this card: the scene background is opaque and fills the frame.)
```
- 같은 내용 (한국어): 144x180 카드 한 장. 정면 소실점 구도의 고딕 신전 회랑으로, 늑골 기둥과 뾰족 아치가 안쪽 금빛 창 세 개로 이어지고 가운데 돌 제단에 빛줄기가 떨어지는 장면. 기둥·아치는 1px 경계로 또렷하게. l_land_citadel과 같은 밀도로.

**10. [보류] 성역의 결계진: 1px 잔도트 — 함정 카드 3장 중 혼자 밀도가 다름** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_trap_sanctuary.png`
- 문제: 같은 함정 줄의 l_trap_mirror·l_trap_revive는 2x2 큰 도트인데 이 장만 1px 잔도트 육각 결계라 세 장을 나란히 보면 혼자 선이 가늘고 흐릿해 보인다.
- 크기 144x180 (72x90 격자를 2배 확대), 배치 한 장, 기준점 전체 화면(카드 일러스트)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_trap_revive.png`, `art_catalog/06_성광/마법_함정_지형/l_trap_mirror.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Full-bleed card illustration for a holy-light trap 'sanctuary barrier': a glowing golden hexagon-lattice dome sitting on a rune circle in a dark cathedral crypt, short gold sparks bursting from its rim, dark stone arches behind, warm glow lighting the floor. Canvas 144x180 px drawn on a 72x90 logical grid and upscaled 2x nearest-neighbour (clean 2x2 blocks), hexagon lines 1 logical pixel thick so they read boldly; same density and dark-background + gold palette as l_trap_revive.png and l_trap_mirror.png. Replace file l_trap_sanctuary.png. Opaque scene filling the whole card. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 육각 결계 돔을 72x90 격자(2배 확대)로 다시 그려 l_trap_revive·l_trap_mirror와 도트 굵기를 맞춘다.

**11. [보류] 천벌의 성광포: 1px 잔도트 — 마법 카드 줄과 밀도 불일치** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/마법_함정_지형/l_judgement.png`
- 문제: 구도와 색은 좋지만 구름·성벽·파편이 1px 잔도트라 같은 마법 카드 l_bless·l_ray(2x2 도트)와 해상도가 달라 보인다.
- 크기 144x180 (72x90 격자를 2배 확대), 배치 한 장, 기준점 전체 화면(카드 일러스트)
- 맞출 파일: `art_catalog/06_성광/마법_함정_지형/l_ray.png`, `art_catalog/06_성광/마법_함정_지형/l_bless.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Full-bleed card illustration for a holy-light spell 'judgement cannon': a huge golden halo ring with radial spikes in a stormy dark sky firing one thick vertical beam of white-gold light straight down onto a dark castle wall, stone debris and gold sparks exploding outward at the impact. Keep the current composition but redraw it on a 72x90 logical grid upscaled 2x nearest-neighbour (clean 2x2 blocks) so clouds, wall and debris use large readable shapes; same density and palette as l_ray.png and l_bless.png. Canvas 144x180 px. Replace file l_judgement.png. Opaque scene filling the whole card. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 현재 구도(하늘의 금빛 고리 → 성벽 직격 광선)를 유지하고 72x90 격자(2배 확대) 큰 도트로 다시 그려 l_ray·l_bless와 맞춘다.

**12. [보류] 근위창병·시종·천마기병 공격 이펙트가 냉기색(푸른 흰빛)** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_전투모션/lancer_light.png`
- 문제: lancer_light·squire_light·pegasus_light의 공격 프레임 이펙트가 #9CB2D6/#E0ECFF 푸른 흰빛이라 냉기 속성 이펙트처럼 보인다. 같은 폴더 paladin·valkyrie·wisp는 금색(#FFE278/#E6A832) 이펙트라 폴더 안에서도 갈린다.
- 크기 360x92 (기본 시트), 1280x384 (_moves), 배치 기본: 3칸x1줄, 칸 120x92 (3번째 칸이 공격+이펙트) / _moves: 8칸x4줄, 칸 160x96, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/06_성광/생물_전투모션/paladin.png`, `art_catalog/06_성광/생물_전투모션/paladin_moves.png`, `art_catalog/06_성광/생물_전투모션/valkyrie.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour only the attack effect pixels (slash crescents and lance-thrust streaks) in the battle sheets of three holy-light units, keeping the character pixels, poses and frame positions exactly as they are. Units face right. Replace the icy blue-white effect tones (#9CB2D6, #E0ECFF, #FFFFFF) with the folder's gold light ramp used in paladin.png: #FFFDEB core, #FFE278 mid, #E6A832 edge, darkest #9A6A1E, keeping the same shapes and 1px #080911 outline. Files to fix: lancer_light.png and squire_light.png and pegasus_light.png (360x92, 3 frames in 1 row, 120x92 per frame, effect in frame 3) and their _moves.png sheets (1280x384, 8 columns x 4 rows, 160x96 per frame), anchor at feet centre. Match paladin.png / paladin_moves.png and valkyrie.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 근위창병·시종·천마기병 기본 시트와 _moves 시트의 공격 이펙트만 푸른 흰빛 → 성기사와 같은 금빛 단계로 바꾼다. 캐릭터 도트와 칸 위치는 그대로.

**13. [보류] 백은 방패 시종: 몸 색이 회청색 강철 + 남색 천으로 성광 팔레트에서 벗어남** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_스탠딩/squire_light.png`
- 문제: 다른 성광 유닛은 흰색·크림·금색이 주색인데 시종은 회청색 갑옷과 남색 천이 대부분이고 금색이 거의 없어 냉기 쪽 유닛처럼 읽힌다. 같은 계열 lancer_light도 푸른 깃털이 있지만 몸통은 금 장식이 있어 시종만 튄다.
- 함께 본 지적 — 가독성·개성: 회색 철모, 은갑옷, 파란 포인트, 방패라서 근위창병(lancer_light)과 색 구성이 같고 성기사(paladin)와도 '방패 든 기사'로 겹친다. 전투 칸에서는 세 기사 중 누가 시종인지 알아보기 어렵다.
- 크기 45x55, 배치 한 장 (전투 시트 squire_light.png 360x92 3칸, squire_light_moves.png 1280x384 8칸x4줄 칸 160x96도 같은 색으로), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/06_성광/생물_스탠딩/paladin.png`, `art_catalog/06_성광/생물_스탠딩/archer_light.png`, `art_catalog/06_성광/생물_스탠딩/lancer_light.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Young squire in a round steel helmet holding a large kite shield and a short sword, chibi proportions with a visible face, facing right in 3/4 view, same pose and silhouette as the current squire_light.png. Recolour to the holy-light faction palette: armour in silver-white steel (#F3F1E7 to #8C8A96) instead of blue-grey, gold trim on helmet rim, shield border and belt (#FFE278 / #E6A832), cream tabard with a small gold cross instead of navy cloth; keep only a tiny blue accent if needed. Light from upper left. Size 45x55 px, anchor at feet centre, transparent background. Apply the same recolour to squire_light.png battle sheet (360x92, 3 frames of 120x92) and squire_light_moves.png (1280x384, 8x4 frames of 160x96). Match paladin.png, archer_light.png. Replace file squire_light.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 시종의 회청색 갑옷·남색 천을 은백색 갑옷 + 금 장식 + 크림색 겉옷으로 바꿔 성광 팔레트에 맞춘다. 45x55, 전투 시트 2개도 같은 색으로.

**14. [보류] 성광의 집행동자: 발키리와 실루엣·색이 거의 같음** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_스탠딩/wisp_cherub.png`
- 문제: 금발, 흰 날개 두 쌍, 금색 무기, 날개 덩어리 실루엣이 발키리(valkyrie.png)와 거의 같아서 전투 칸에서 둘을 헷갈린다. 아기 천사라는 작고 둥근 인상과 활 사수 역할이 잘 안 보인다.
- 크기 58x56, 배치 한 장 (스탠딩). 같은 디자인으로 생물_전투모션/wisp_cherub.png(3칸x1줄, 칸 120x92)와 wisp_cherub_moves.png(8칸x4줄, 칸 160x96)도 맞춰야 함, 기준점 발밑 가운데(떠 있는 몸 아래 그림자 기준)
- 맞출 파일: `art_catalog/06_성광/생물_스탠딩/wisp.png`, `art_catalog/06_성광/생물_스탠딩/valkyrie.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Small cherub archer spirit sprite, side view facing right, floating, drawing a short golden bow with a glowing arrow nocked, 58x56 px canvas but the body occupies only about 36x40 px so it reads clearly smaller than valkyrie.png, single frame, anchor at bottom centre under the floating body. Redraw wisp_cherub.png with chubby round toddler proportions (head about half of body height), short curly pale-gold hair, a single pair of small round wings (not two pairs), soft rose-white tunic with a pale pink sash, bright gold halo; the bow arc and arrow must stick out to the right as the clearest shape. Avoid long hair, armour or spears so it never resembles valkyrie.png. Light from upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽 보는 아기 천사 궁수. 캔버스 58x56이지만 몸은 36x40 정도로 작게, 머리가 몸의 절반인 통통한 비율, 짧은 곱슬머리, 작은 날개 한 쌍, 장밋빛 흰 옷. 활과 화살이 오른쪽으로 튀어나와 가장 먼저 보이게. 긴 머리·갑옷·창 금지(발키리와 구분).

**15. [보류] 빛의 위습: 날개 달린 등불이라 생물보다 물건으로 보임** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_스탠딩/wisp.png`
- 문제: 후광+날개+등불 구성이라 전투 칸에서 소환된 정령보다 아이템이나 장식처럼 읽힌다. 신전의 수녀(cleric)가 든 등불과도 같은 모양이라 둘이 연결돼 보인다.
- 함께 본 지적 — 통일감: 화염·냉기·어둠 위습은 모두 얼굴이 있는 정령 생물인데 성광 위습만 날개 달린 등불(물건)이다. 등불 모티프는 cleric과 07_어둠 wisp_undead도 들고 있어 겹친다.
- 크기 51x48, 배치 한 장 (스탠딩). 같은 디자인으로 생물_전투모션/wisp.png(3칸x1줄, 칸 120x92)와 wisp_moves.png(8칸x4줄, 칸 160x96)도 맞춰야 함, 기준점 발밑 가운데(떠 있는 몸 아래 그림자 기준)
- 맞출 파일: `art_catalog/06_성광/생물_스탠딩/wisp_cherub.png`, `art_catalog/06_성광/생물_스탠딩/cleric.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Light wisp spirit creature sprite, floating, facing right, 51x48 px, single frame, anchor at bottom centre under the floating body. Redraw wisp.png as a living spirit, not an object: a round glowing core orb about 18 px across in white with warm gold rings, two simple dark eyes and a tiny mouth so it has a face, a flame-like tail trailing to the lower left, two small feather wings and a thin gold halo above. Keep a dark bronze outer rim on the orb so it holds against a pale floor. No lantern frame, no cage, no handle, so it does not resemble the lantern held by cleric.png. Light from upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 떠 있는 빛 정령 51x48, 오른쪽 봄. 등불 대신 지름 18px쯤의 빛나는 구슬 몸에 눈·입으로 얼굴, 왼쪽 아래로 불꽃 꼬리, 작은 날개와 후광. 구슬 가장자리는 짙은 청동으로 밝은 바닥 대비. 등불 틀·손잡이 금지(수녀 등불과 구분).

**16. [보류] 전장의 발키리: 몸통·장비 디테일이 노이즈처럼 지저분함** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_스탠딩/valkyrie.png`
- 문제: 외곽선과 팔레트 규칙은 지키지만, 가슴·허리·다리 쪽에 금·갈·은색 1px 점이 어지럽게 흩어져 갑옷 형태가 뭉개진다. 창 두 자루와 날개가 겹쳐 실루엣이 복잡하다. 같은 폴더의 paladin·squire_light처럼 큰 면과 분명한 명암 덩어리가 부족하다.
- 크기 65x59, 배치 한 장 (스탠딩). 전투 시트 valkyrie.png(3칸 120x92)와 valkyrie_moves.png(8칸x4줄, 칸 160x96, 29칸 사용)도 같은 디자인으로 맞춰야 함, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/06_성광/생물_스탠딩/paladin.png`, `art_catalog/06_성광/생물_스탠딩/squire_light.png`, `art_catalog/06_성광/생물_스탠딩/wisp_cherub.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Clean up the standing sprite valkyrie.png ('Valkyrie of the Battlefield'), chibi proportions like paladin.png, facing right in 3/4 view, canvas 65x59 px, anchor at bottom centre under the feet. Long blonde hair, winged silver helm, small white wings behind the shoulders, silver breastplate over a brown-gold skirt, holding one golden spear diagonally (drop the second crossing spear or tuck it behind so the silhouette reads clearly). Simplify the torso and legs into large readable armour plates with 4-5 clear tone steps (silver: dark grey to white; gold: dark ochre to pale yellow; cloth: dark brown to tan), light from the upper left, no scattered single-pixel speckles. Keep the same colours and identity as the current file. After approval, apply the same design to the battle sheets valkyrie.png (3 frames of 120x92) and valkyrie_moves.png (8 columns x 4 rows of 160x96 cells, 29 used, feet on y=87-88). Replace art_catalog/06_성광/생물_스탠딩/valkyrie.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 65x59 발키리 스탠딩, 오른쪽 3/4 시점, 발밑 가운데 기준. 금발·날개 투구·작은 흰 날개·은 흉갑·갈금 치마·금창 한 자루. 몸통과 다리를 큰 갑옷 면으로 정리해 흩어진 1px 점을 없애고, 왼쪽 위 빛으로 명암 4~5단계(전체 색 수는 기존 파일 수준 유지) 명암. 확정 후 전투 시트 두 장도 같게.

**17. [보류] 심판의 성좌 집정관: 주변 떠다니는 작은 금색 화살이 잡티처럼 보임** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/06_성광/생물_스탠딩/mage_light.png`
- 문제: 몸 주변에 흩어진 작은 금색 화살·단검 조각들이 전투 칸 크기에서 점 찌꺼기처럼 보이고, 흰머리·흰 로브 얼굴이 수녀·성기사와 비슷해 '심판관' 개성이 약하다.
- 크기 58x56, 배치 한 장 (스탠딩). 같은 디자인으로 생물_전투모션/mage_light.png(3칸x1줄, 칸 120x92)와 mage_light_moves.png(8칸x4줄, 칸 160x96)도 맞춰야 함, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/06_성광/생물_스탠딩/paladin.png`, `art_catalog/06_성광/생물_스탠딩/cleric.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Holy archon judge mage sprite, side view facing right, standing, raising a tall golden staff topped with a balance-scale emblem, 58x56 px, single frame, anchor at bottom centre between the feet. Redraw mage_light.png with a clean silhouette: replace the many tiny floating arrows with one large floating ring of three bright gold sword-shaped runes behind the shoulders (each at least 3 px wide), tall mitre-like white-and-gold hood with a dark navy inner lining, stern older face, long white robe with deep gold trim and a dark navy underlayer so the figure has a dark core. Light from upper left. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 오른쪽 보는 심판관 마법사 58x56. 흩어진 작은 화살 대신 어깨 뒤에 큰 금색 검 모양 룬 3개 고리(각 3px 이상), 저울 장식 지팡이, 높은 흰·금 두건과 짙은 남색 안감, 엄한 얼굴. 남색 속옷으로 몸 중심을 어둡게.

### 07_어둠 — 7.2점
그림 품질 7.4 · 통일감 6.8 · 가독성·개성 7.3
- 그림 품질: 생물 스탠딩 13종과 전투 시트(3칸 120x92, 8칸x4줄 160x96)는 외곽선이 100% #080911 1px이고 반투명·흐림 픽셀이 없으며 칸 잘림도 없어 품질이 좋다(사망 프레임만 회전 때문에 살짝 거칠다). 문제는 마법·함정·지형 카드 9장이다. d_destroy·d_drain·d_land·d_trap_abyss·d_trap_curse 5장은 2x2 픽셀 덩어리(실제 72x90)로, 나머지 4장(1px 네이티브 144x180)과 다른 폴더 카드 대부분과 도트 밀도가 다르다. 또 d_drain과 d_trap_abyss는 명암 대비가 낮고 노이즈가 많아 형태가 뭉개진다.
- 통일감: 생물 스탠딩·전투 시트는 크기(약 35~71px), 1px 외곽선, 치비 비율이 다른 속성 폴더와 잘 맞는다. 하지만 어둠 속성 색이 보라·진홍·청록·갈색으로 갈라져 있고, 특히 청록 빛(백골혼·송장 사냥개·처형기사·초롱망령·사신의 선고)이 냉기 폴더 색과 겹친다. 마법/함정/지형 카드 9장 중 5장은 2~3px 덩어리로 키운 거친 도트이고 4장은 1px 고운 도트라서 같은 세트로 보이지 않는다. 화염(빨강 하나)·성광(금·흰색 하나)처럼 한 가지 색으로 묶인 폴더보다 뚜렷하게 덜 정돈돼 보인다.
- 가독성·개성: 뱀파이어·박쥐·처형기사·해골병처럼 실루엣이 뚜렷한 유닛은 전투 칸(약 50px)에서도 잘 읽히고, 카드 그림 9장도 손패 크기에서 주제가 대체로 보인다. 하지만 영혼 수확자와 초롱망령이 전장에서 거의 같은 그림으로 보이고, 암살자·그림자마는 어두운 바닥에 묻혀 보라 포인트만 남는다. 백골혼·송장 사냥개의 청록 불꽃은 냉기 유닛과 겹쳐 어둠 속성 색 정체성(보라·진홍)이 흐려진다.

**1. [보류] 영혼 흡수 카드: 2x 덩어리 픽셀 + 손 형태가 뭉개짐** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/마법_함정_지형/d_drain.png`
- 문제: 그림 전체가 2x2 픽셀 덩어리(실제 72x90)라 1px 카드들과 밀도가 다르다. 아래쪽 손이 어두운 보라 노이즈에 묻혀 무엇인지 알아보기 어렵고, 영혼 소용돌이와 배경의 명암 대비도 약하다.
- 함께 본 지적 — 통일감: 2~3px 블록 도트라 같은 폴더의 고운 카드와 밀도가 다르다. 청록·분홍이 섞인 소용돌이는 어둠 속성 보라 계열에서 벗어난다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체 채움)
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_land_pact.png`, `art_catalog/07_어둠/마법_함정_지형/d_soul_offering.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration 'Soul Drain' for a dark-element spell, 144x180 px, single image, full-bleed (no frame, no border), drawn at native 1px pixel density (no 2x2 pixel doubling). Composition: a clawed undead hand in dark armour gauntlet rising from the lower third, palm up, pulling a spiralling stream of pale cyan and violet souls down from the upper area; two or three small ghost faces visible inside the spiral near the top. Strong value separation: the hand is mid-tone grey-violet with clear highlights from the upper left, the soul stream is the brightest element, the background is a deep near-black violet void with a few faint motes. Readable silhouette of the hand and the spiral at small card size. Match the palette and density of d_land_pact.png and d_soul_offering.png. Replace file d_drain.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 한 장, 1px 밀도로 다시. 아래에서 올라온 언데드 손바닥이 위쪽의 청록·보라 영혼 소용돌이(작은 유령 얼굴 2~3개)를 빨아들이는 구도. 손은 중간 톤+왼쪽 위 하이라이트, 영혼이 가장 밝게, 배경은 거의 검은 보라. d_land_pact·d_soul_offering 밀도·색에 맞춤.

**2. [보류] 심연의 저주 함정 카드: 너무 어둡고 대비가 낮음 + 2x 밀도** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/마법_함정_지형/d_trap_abyss.png`
- 문제: 2x2 픽셀 덩어리(실제 72x90)라 밀도가 다르고, 화면 대부분이 #0C0B15~#24162F 같은 비슷한 어두운 보라라 눈 주변 촉수·손이 배경과 구분되지 않는다. 가운데 눈 말고는 형태를 읽기 어렵다.
- 함께 본 지적 — 통일감: 눈알과 촉수가 2~3px 블록으로 뭉개져 있어서 같은 폴더의 1px 카드와 나란히 놓으면 해상도가 낮은 그림처럼 보인다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체 채움)
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_trap_grave.png`, `art_catalog/07_어둠/마법_함정_지형/d_land_pact.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration 'Abyssal Curse' for a dark-element trap, 144x180 px, single image, full-bleed, drawn at native 1px pixel density (no 2x2 pixel doubling). Composition: a huge slit-pupiled magenta eye opening in the centre of a cracked black stone floor, seen slightly from above; six to eight shadow tentacles and clawed shadow hands reach out from the eye's rim toward the card edges. Clear value plan: the eye iris is the brightest area (magenta to pale pink highlight, catchlight upper left), tentacles are mid-dark violet with a one-pixel rim light on their upper-left edges so they separate from the floor, the floor is the darkest layer with visible crack lines. Keep at least three clearly different value bands so the shapes read at small size. Match the palette and density of d_trap_grave.png. Replace file d_trap_abyss.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 한 장, 1px 밀도. 금 간 검은 돌바닥 가운데 세로동공 자홍 눈, 테두리에서 그림자 촉수·손 6~8개가 뻗어 나옴. 눈이 가장 밝고, 촉수는 중간 어둠+왼쪽 위 1px 테두리광, 바닥이 가장 어둡게 — 명암 3단 이상 분리. d_trap_grave 밀도·색에 맞춤.

**3. [보류] 사신의 선고 카드: 거친 도트 + 냉기처럼 보이는 청록색** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/마법_함정_지형/d_destroy.png`
- 문제: 2~3px 덩어리로 키운 도트라 같은 폴더의 d_trap_grave·d_abyss_contract(1px 고운 도트)와 밀도가 다르다. 청록·하늘색이 화면을 채워서 냉기 카드(w_icebolt 등)와 헷갈린다.
- 함께 본 지적 — 그림 품질: 그림은 깔끔하지만 전체가 2x2 픽셀 덩어리(실제 72x90)라 같은 폴더의 1px 카드(d_land_pact, d_soul_offering, d_trap_grave)와 나란히 보면 픽셀이 두 배로 커 보인다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체)
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_trap_grave.png`, `art_catalog/07_어둠/마법_함정_지형/d_abyss_contract.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw card illustration d_destroy.png, 144x180 px, single image filling the whole frame (no border). Subject: 'Reaper's Verdict' - a giant dark scythe slashing diagonally from upper right to lower left across a cracked hourglass with a grinning skull inside, sand turning to violet smoke. Palette: deep violet and near-black background, bone-white skull, crimson accent on the blade edge, soft violet glow; no cyan, no ice blue. Native 1px pixel density across the whole image (each art pixel = 1 image pixel, no upscaled 2x/3x blocks), same detail level and dark-purple mood as d_trap_grave.png and d_abyss_contract.png. Light from upper left. Replace d_destroy.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 사신의 선고 카드 144x180을 1px 고운 도트로 다시 그림. 큰 낫이 해골 모래시계를 베는 장면, 보라·검정 바탕에 뼈 흰색과 진홍 포인트, 청록은 빼기. d_trap_grave·d_abyss_contract와 밀도·분위기를 맞추고 빛은 왼쪽 위.

**4. [보류] 저주의 족쇄 카드: 거친 도트, 형태가 뭉개짐** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/마법_함정_지형/d_trap_curse.png`
- 문제: 마법진·사슬·해골 자물쇠가 2~3px 블록이라 흐릿하고, 1px 도트인 같은 폴더 카드들과 그림체가 따로 논다.
- 함께 본 지적 — 그림 품질: 전체가 2x2 픽셀 덩어리(실제 72x90)라 1px 카드들보다 거칠고, 마법진 선이 2px 두께로 뭉툭하다.
- 함께 본 지적 — 가독성·개성: 자홍 마법진 한가운데 해골이라 같은 자홍 톤의 d_trap_abyss(눈)와 손패 크기(약 48x60)에서 거의 같은 보라 원으로 보인다. 제목의 '족쇄'가 그림에서 잘 안 보인다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체)
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_trap_grave.png`, `art_catalog/07_어둠/마법_함정_지형/d_soul_offering.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw trap card illustration d_trap_curse.png, 144x180 px, single image filling the whole frame. Subject: 'Shackles of Curse' - a glowing violet rune circle on a dark stone floor, four heavy black iron chains crossing in an X and locked at the center by a skull-shaped padlock. Palette: near-black stone, dark iron grey, violet rune glow, bone-white skull. Native 1px pixel density everywhere (no upscaled blocks), crisp chain links, detail level matching d_trap_grave.png and d_soul_offering.png. Light from upper left. Replace d_trap_curse.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 저주의 족쇄 카드를 1px 도트로 다시 그림. 보라 마법진 위에서 X자로 교차한 사슬을 해골 자물쇠가 잠그는 장면. d_trap_grave·d_soul_offering과 밀도를 맞춤.

**5. [보류] 묘지기 초롱망령: 영혼 수확자와 거의 같은 그림** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/생물_스탠딩/wisp_undead.png`
- 문제: 후드 쓴 해골 얼굴·푸른 눈·검은 누더기 로브·지팡이까지 reaper와 같아서 전투 칸에 나란히 서면 둘을 구분할 수 없다. 초롱이라는 개성이 작은 소품에 머문다.
- 크기 55x52 (스탠딩), 전투 기본 360x92, 전투 모션 1280x384, 배치 스탠딩 한 장 / 전투 기본 3칸x1줄, 칸 120x92 / 전투 모션 8칸x4줄, 칸 160x96, 기준점 발밑(꼬리 끝) 가운데
- 맞출 파일: `art_catalog/07_어둠/생물_스탠딩/reaper.png`, `art_catalog/07_어둠/생물_스탠딩/token.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redesign the 'graveyard lantern wraith' creature so it no longer resembles the hooded skull reaper. Facing right (3/4 view), chibi proportions. Silhouette: a tall, narrow, hunched floating wraith with a long tattered tail instead of a robe hem, no visible skull; its head is a large iron grave lantern held in place of a face, with a pale violet-white ghost flame inside forming two eye holes. One long thin arm holds a second small hanging lantern on a chain. Palette: cold slate grey-blue cloth with violet shadows, lantern iron in dark bronze, flame pale violet with a white core (no cyan). The lantern glow must be the brightest spot of the sprite so it reads at 50px. Standing sprite 55x52 px, anchor bottom centre at tail tip. Also redraw battle base sheet 360x92 (3 frames of 120x92: idle, idle-bob, attack casting a violet flame bolt) and motion sheet 1280x384 (8 columns x 4 rows, 160x96 cells, same frame order and anchor as art_catalog/07_어둠/생물_전투모션/wisp_undead_moves.png). Match scale and outline of reaper.png and token.png. Replace: art_catalog/07_어둠/생물_스탠딩/wisp_undead.png, 생물_전투모션/wisp_undead.png, 생물_전투모션/wisp_undead_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 해골 얼굴을 없애고 머리 자체를 큰 묘지 초롱(보랏빛 흰 불꽃 눈구멍)으로 바꾼 길고 가는 떠다니는 망령. 로브 대신 찢긴 꼬리, 사슬 초롱 하나 더. 불꽃이 가장 밝은 점. 스탠딩 55x52, 전투 기본 3칸 120x92, 모션 8x4 160x96, 발밑 가운데.

**6. [보류] 그림자 암살자: 어두운 바닥에 몸이 묻힘** (급함, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/생물_스탠딩/assassin.png`
- 문제: 몸 전체가 거의 검정에 가까운 남보라 한 덩어리라 전투 바닥 위에서는 보라 단검과 눈만 보이고 자세·실루엣이 사라진다. 다른 어둠 유닛보다 명도 대비가 가장 낮다.
- 함께 본 지적 — 그림 품질: 외곽선·밀도는 정상이지만 몸통·다리 톤이 #080911 외곽선과 매우 가까운 검남색이라 팔다리 경계와 옷 주름이 거의 안 보인다(같은 시트 assassin.png, assassin_moves.png도 동일).
- 크기 66x52 (스탠딩), 전투 기본 360x92, 전투 모션 1280x384, 배치 스탠딩 한 장 / 전투 기본 3칸x1줄, 칸 120x92 / 전투 모션 8칸x4줄, 칸 160x96, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/07_어둠/생물_스탠딩/vampire.png`, `art_catalog/07_어둠/생물_스탠딩/reaper.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'shadow assassin' creature with much stronger value contrast while keeping the same pose and design: crouched hooded ninja-like assassin, facing right (3/4 view), twin curved daggers trailing violet shadow flames. Raise the cloth to mid-dark grey-violet (not near-black) with clear lighter top-left highlights on hood, shoulders and knees; add a long bright violet-magenta scarf flowing behind as a readable silhouette accent; glowing violet eye slit; daggers with a pale steel edge plus violet glow. The figure must stay readable on a dark stone floor at 50px. Standing sprite 66x52 px, anchor bottom centre between feet. Apply the same palette change to battle base sheet 360x92 (3 frames of 120x92) and motion sheet 1280x384 (8 columns x 4 rows, 160x96 cells), keeping existing frame order and anchor of art_catalog/07_어둠/생물_전투모션/assassin_moves.png. Match scale of vampire.png and reaper.png. Replace: art_catalog/07_어둠/생물_스탠딩/assassin.png, 생물_전투모션/assassin.png, 생물_전투모션/assassin_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 자세·디자인은 그대로, 옷을 중간 어두운 회보라로 올리고 왼쪽 위 하이라이트를 분명히, 뒤로 휘날리는 밝은 보라 스카프를 추가해 어두운 바닥에서도 실루엣이 보이게. 스탠딩 66x52, 전투 시트 두 장도 같은 색으로.

**7. [보류] 망자의 묘지 지형 카드: 2x 픽셀 덩어리로 밀도 불일치** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/마법_함정_지형/d_land.png`
- 문제: 전체가 2x2 픽셀 덩어리(실제 72x90)라, 같은 지형 카드인 d_land_pact(1px)와 짝으로 보일 때 밀도 차이가 크게 드러난다.
- 함께 본 지적 — 통일감: 약 2px 블록 도트라 같은 지형 카드 d_land_pact(1px)보다 거칠다. 달빛과 도깨비불이 청록이라 보라·진홍인 d_land_pact와 짝으로 보이지 않는다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체 채움)
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_land_pact.png`, `art_catalog/07_어둠/마법_함정_지형/d_land.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw terrain card illustration 'Graveyard of the Dead' for the dark element at 144x180 px, single image, full-bleed, native 1px pixel density (no 2x2 pixel doubling), keeping the current composition of d_land.png: a pale full moon in the upper left behind drifting grey-violet clouds, a broken iron cemetery fence across the middle, leaning tombstones and dead trees, two small cyan ghost-flames floating among the graves, a dirt path leading into the scene. Light comes from the moon at upper left; tombstones get highlights on their upper-left edges. Cool desaturated teal-violet palette, moon and ghost-flames are the brightest values. Match density and palette of d_land_pact.png. Replace file d_land.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 지금 구도(왼쪽 위 보름달, 부서진 철 울타리, 비석·마른 나무, 청록 도깨비불 2개, 흙길)를 유지해 144x180 1px 밀도로 다시. 달빛은 왼쪽 위에서. d_land_pact 밀도·색에 맞춤.

**8. [보류] 백골혼: 몸 전체가 청록 불꽃이라 냉기 유닛처럼 보임** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/생물_스탠딩/bone_soul.png`
- 문제: 어둠 생물 중 혼자 하늘색·청록 일색이라 냉기 폴더의 wisp_water와 같은 색군으로 읽힌다. 같은 토큰 계열인 token(보라 망령)과도 색이 맞지 않는다.
- 함께 본 지적 — 가독성·개성: 몸 전체가 시안·하늘색 유령이라 냉기 폴더의 물 정령·슬라임과 같은 색 무리에 들어가 속성이 헷갈린다. 어둠 토큰인데 어둠 색(보라·진홍)이 하나도 없다.
- 크기 35x46, 배치 한 장(스탠딩). 같은 디자인으로 생물_전투모션/bone_soul.png(360x92, 3칸, 칸 120x92)와 bone_soul_moves.png(1280x384, 8칸x4줄, 칸 160x96)도 다시 칠해야 함, 기준점 발밑(꼬리 끝) 가운데
- 맞출 파일: `art_catalog/07_어둠/생물_스탠딩/token.png`, `art_catalog/07_어둠/생물_스탠딩/skeleton_pawn.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolor and redraw the standing sprite bone_soul.png (Bone Soul token), 35x46 px, single image, anchor at bottom centre (tail tip). Subject: a small floating skeleton spirit, front view slightly turned right, ribcage and skull visible, lower body trailing into a ghostly wisp. Keep the current silhouette and size. Change the glow from cyan to the dark-element palette: bone-white/ivory bones, violet ghost flame with crimson-violet core in the eye sockets, matching the violet spirit of token.png and the bone colour of skeleton_pawn.png. Light from upper left. Apply the same recolor to units/bone_soul.png (360x92, 3 frames of 120x92) and bone_soul_moves.png (1280x384, 8 columns x 4 rows, 160x96 cells, same anchors). Replace bone_soul.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 백골혼 35x46의 실루엣은 그대로 두고 청록 불꽃을 보라 영혼불(눈은 진홍빛 보라)로, 뼈는 상아색으로 바꿈. token·skeleton_pawn 색에 맞추고, 전투 시트 두 장도 같은 색으로 바꿈.

**9. [보류] 송장 사냥개: 등에 난 하늘색 불꽃이 냉기 색** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/생물_스탠딩/wolf_undead.png`
- 문제: 몸은 뼈색인데 등 갈기와 눈이 하늘색 불꽃이라 냉기 속성으로 오해된다. 전투 모션의 공격 이펙트도 청록이다.
- 함께 본 지적 — 가독성·개성: 뼈 개 실루엣은 좋지만 갈기와 눈의 청록 불꽃이 가장 눈에 띄는 색이라 냉기 늑대처럼 읽힌다. 대지의 늑대(wolf_forest)·화염 늑대와 같은 동물 실루엣이라 색이 속성을 대신 말해 줘야 한다.
- 크기 58x45, 배치 한 장(스탠딩). 생물_전투모션/wolf_undead.png(360x92, 3칸, 칸 120x92)와 wolf_undead_moves.png(1280x384, 8칸x4줄, 칸 160x96)도 같은 색으로, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/07_어둠/생물_스탠딩/reaper.png`, `art_catalog/07_어둠/생물_스탠딩/vampire_usurer.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolor the standing sprite wolf_undead.png (Grave Hound), 58x45 px, single image, facing right, anchor at bottom centre between the paws. Keep the current pose and silhouette: an emaciated undead hound with exposed ribs and spine. Replace the ice-blue mane flames and eye glow with violet soul-fire (dark violet base, bright lilac tips) and crimson-violet eyes; keep bones ivory and decayed flesh dark grey-brown. Make it read clearly as dark element, matching the violet accents of reaper.png and vampire_usurer.png. Light from upper left. Apply the same recolor to units/wolf_undead.png (360x92, 3 frames of 120x92) and wolf_undead_moves.png (1280x384, 8 columns x 4 rows, 160x96 cells), including the attack slash effect (violet instead of cyan). Replace wolf_undead.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 송장 사냥개의 하늘색 갈기 불꽃과 눈을 보라 영혼불·진홍빛 보라 눈으로 바꿈. 자세와 크기는 그대로 두고 전투 시트와 공격 이펙트도 보라로.

**10. [보류] 처형기사·사신 공격 이펙트가 청록 초승달** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/생물_전투모션/knight_undead_moves.png`
- 문제: knight_undead와 reaper의 공격 칸 베기 이펙트가 밝은 청록 초승달이다. 같은 폴더의 skeleton·skeleton_pawn(보라)이나 bat·vampire(진홍)와 이펙트 색이 다르고, 냉기 공격처럼 보인다. 처형기사 눈빛도 청록이다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96 (+ knight_undead.png 360x92, 3칸, 칸 120x92). reaper_moves.png·reaper.png도 같은 수정, 기준점 발밑 가운데(기존 칸 기준점 유지)
- 맞출 파일: `art_catalog/07_어둠/생물_전투모션/skeleton_moves.png`, `art_catalog/07_어둠/생물_전투모션/skeleton_pawn_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolor the battle sheets knight_undead_moves.png (1280x384, 8 columns x 4 rows, 160x96 cells) and knight_undead.png (360x92, 3 frames of 120x92) for the Bone Executioner Knight, facing right, anchor at bottom centre of each cell; keep every pose, frame position and timing unchanged. Change the cyan crescent slash effect to a violet crescent (dark violet edge, lilac core, small crimson spark), and the cyan eye/visor glow to violet, matching the slash colour already used in skeleton_moves.png and skeleton_pawn_moves.png. Apply the same slash recolor to reaper_moves.png and reaper.png (same sheet layouts). Light from upper left. Replace knight_undead_moves.png, knight_undead.png, reaper_moves.png, reaper.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 처형기사와 사신 전투 시트의 청록 초승달 베기와 처형기사의 청록 눈빛을 보라로 바꿈. 동작과 칸 배치는 그대로 두고, 해골병 시트의 보라 이펙트에 맞춤.

**11. [보류] 혈계약 그림자마: 작고 어두워 뒷줄에서 거의 안 보임** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/생물_스탠딩/imp_dark.png`
- 문제: 탁한 보라 몸이 바닥 색과 비슷하고 크기도 작아 뒷줄 칸에서는 두루마리만 보인다. 화염 임프와 같은 포즈·실루엣이라 색 말고는 구분점이 약하다.
- 크기 46x48 (스탠딩), 전투 기본 360x92, 전투 모션 1280x384, 배치 스탠딩 한 장 / 전투 기본 3칸x1줄, 칸 120x92 / 전투 모션 8칸x4줄, 칸 160x96, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/04_화염/생물_스탠딩/imp.png`, `art_catalog/07_어둠/생물_스탠딩/bat.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'blood pact shadow imp' creature for readability, facing right (3/4 view), chibi. Make the silhouette distinct from the fire imp: long curled ram horns, a thin whip tail ending in a spade, tattered bat wings folded upward, and a long unrolled blood-red contract scroll trailing to the ground with a glowing crimson seal. Body in medium violet-grey with clear top-left highlights (lighter than the current dark purple), belly and wing membranes deep crimson, eyes and seal glowing bright red. Fill the canvas more so the imp reads at 45px in the back row. Standing sprite 46x48 px, anchor bottom centre between feet. Also redraw battle base sheet 360x92 (3 frames of 120x92: idle, idle-bob, attack flicking a red seal bolt) and motion sheet 1280x384 (8 columns x 4 rows, 160x96 cells), same frame order and anchor as art_catalog/07_어둠/생물_전투모션/imp_dark_moves.png. Match scale of bat.png and imp.png (fire). Replace: art_catalog/07_어둠/생물_스탠딩/imp_dark.png, 생물_전투모션/imp_dark.png, 생물_전투모션/imp_dark_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 화염 임프와 다르게 말린 숫양 뿔·가시 꼬리·위로 접은 박쥐 날개, 바닥까지 늘어진 핏빛 계약서와 빛나는 붉은 인장. 몸은 밝은 회보라, 날개막 진홍. 캔버스를 더 채움. 스탠딩 46x48, 전투 시트 두 장.

**12. [보류] 피의 찬탈 카드: 잔 노이즈가 많아 중심이 흐림** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/마법_함정_지형/d_abyss_contract.png`
- 문제: 1px 밀도는 맞지만 두루마리·칼·사슬·보라 연기·핏방울이 모두 비슷한 크기의 잔 점으로 흩어져 있어 중심 물체(칼에 꿰인 계약서)가 바로 안 읽힌다. 점묘 노이즈가 많아 색 단계도 명암 4~5단계(전체 색 수는 기존 파일 수준 유지)보다 많아 보인다.
- 크기 144x180, 배치 한 장, 기준점 없음(카드 일러스트 전체 채움)
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_land_pact.png`, `art_catalog/07_어둠/마법_함정_지형/d_soul_offering.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw card illustration 'Blood Usurpation' for a dark-element spell at 144x180 px, single image, full-bleed, native 1px pixel density. Composition: an unrolled parchment contract in the centre pierced vertically by an ornate gold dagger, a red wax-and-blood seal bursting where the blade enters, a small gold crown tilted at the upper right, one thick violet smoke ribbon and one red chain curving around the contract. Simplify: large clean shapes, clustered shading instead of scattered speckle noise, no more than 4-5 shading steps per material, the blood seal and gold dagger as the brightest focal point, dark near-black violet background with only a few red sparks. Light from upper left. Match density and palette of d_land_pact.png. Replace file d_abyss_contract.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 1px. 가운데 계약서를 금 단검이 세로로 꿰뚫고 피 봉인이 터짐, 오른쪽 위 작은 금관, 보라 연기 띠 1개·붉은 사슬 1개. 흩뿌린 점 노이즈를 줄이고 큰 덩어리 명암, 색당 명암 4~5단계(전체 색 수는 기존 파일 수준 유지), 단검·봉인이 초점. d_land_pact 밀도에 맞춤.

**13. [보류] 망자의 진혼곡: 성광 카드처럼 보임** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/마법_함정_지형/d_soul_offering.png`
- 문제: 아치형 성당 안 제단 위 펼친 책과 푸른 불꽃이라 성광 속성(성당·제단) 카드로 오인되기 쉽고, '망자'와 '진혼곡'의 느낌이 약하다.
- 크기 144x180, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/07_어둠/마법_함정_지형/d_land.png`, `art_catalog/07_어둠/마법_함정_지형/d_drain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for the dark-element spell 'Requiem of the Dead', 144x180 px portrait. A black stone crypt altar with an open bone-bound hymn book; rising from its pages, a spiral of pale violet ghost faces and souls singing upward, swirling into a violet-magenta vortex; tall black candles with violet flames on both sides; cracked tombstones in the dim background. Palette: deep violet, magenta and bone white with dark grey stone, no cyan and no warm gold, so it never reads as holy. Light from top-left. Main shape readable at 48x60. Match framing and detail density of d_land.png and d_drain.png. Replace: art_catalog/07_어둠/마법_함정_지형/d_soul_offering.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 검은 납골 제단 위 뼈 장정 찬송책에서 보랏빛 유령 얼굴들이 노래하며 소용돌이쳐 오름, 양옆 보라 불꽃 검은 초, 뒤에 무너진 묘비. 보라·자홍·뼈색, 시안·금색 금지. 144x180.

**14. [보류] 심연의 영혼징수관: 평범한 인간 귀족처럼 보임** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/07_어둠/생물_스탠딩/vampire_usurer.png`
- 문제: 전투 칸에서는 검은 머리 인간 귀족으로만 보여 어둠 속성·고위 유닛의 위압감이 약하고, 옆의 진홍 뱀파이어와 역할(징수관) 차이가 저울 소품에만 의존한다.
- 크기 53x55 (스탠딩), 전투 기본 360x92, 전투 모션 1280x384, 배치 스탠딩 한 장 / 전투 기본 3칸x1줄, 칸 120x92 / 전투 모션 8칸x4줄, 칸 160x96, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/07_어둠/생물_스탠딩/vampire.png`, `art_catalog/07_어둠/생물_스탠딩/reaper.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'abyssal soul collector' creature with a stronger dark silhouette, facing right (3/4 view), chibi, same height as vampire.png. A pale-skinned vampire tax collector in a tall high-collared black-violet coat with gold trim, a tall stiff collar framing the face, glowing violet eyes, and a large golden balance scale held out whose pans hold small glowing violet soul flames; three small violet soul wisps orbit him; a long ledger chain hangs from his belt. Pale grey skin (not warm), dark violet hair slicked back with small horns. The scale and soul wisps must be the brightest accents. Standing sprite 53x55 px, anchor bottom centre between feet. Also redraw battle base sheet 360x92 (3 frames of 120x92) and motion sheet 1280x384 (8 columns x 4 rows, 160x96 cells), same frame order and anchor as art_catalog/07_어둠/생물_전투모션/vampire_usurer_moves.png. Replace: art_catalog/07_어둠/생물_스탠딩/vampire_usurer.png, 생물_전투모션/vampire_usurer.png, 생물_전투모션/vampire_usurer_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 창백한 피부·작은 뿔·보라 눈의 흡혈귀 징수관. 높은 깃의 흑보라 코트, 영혼불이 담긴 큰 황금 저울, 주위를 도는 보라 영혼 셋, 허리의 장부 사슬. 스탠딩 53x55, 전투 시트 두 장.

### 08_대지 — 7.0점
그림 품질 7.0 · 통일감 7.0 · 가독성·개성 6.9
- 그림 품질: 생물 스탠딩 12종은 1px #080911 외곽선, 공용 26색 팔레트, 반투명 0으로 기술적으로 깔끔하고 전투 시트도 칸(160x96, 120x92)·발밑 기준선(y=87~88)·빈 칸 배치가 다른 속성 폴더와 정확히 같다. 약점은 카드 그림 9장의 도트 밀도가 둘로 갈린 것(덩어리 5장: bloom·land·quake·trap_bark·trap_thorn / 세밀 4장)과, 공격 이펙트(청록 갈래선·외곽선 없는 X)가 몸체보다 확연히 조잡한 점이다. 일부 스탠딩(vine_beast·beast·paladin_forest)은 잔점이 많아 작게 보면 형태가 흐리다.
- 통일감: 생물 스탠딩은 외곽선·크기(약 45~64px)·오른쪽 바라보기·왼쪽 위 빛이 다른 속성 폴더와 잘 맞고, 시트 규격(기본 360x92, 모션 160x96 8x4)도 일치한다. 다만 독안개 흑표범(남색·청록)과 독포자 버섯(보라 갓·밝은 크림 몸)이 대지 팔레트에서 이탈하고, 바위비늘 드레이크·가시수풀 늑대·바위 수호자는 회갈색이 강해 다른 속성처럼 뚜렷한 색 정체성은 약하다. 카드 그림은 2px 격자 5장과 1px 격자 4장이 섞여 있고, g_land(남색 하늘 단독 나무)와 g_trap_thorn(검남색+형광 격자)은 구성·배경색이 혼자 다르다.
- 가독성·개성: 엘프 사수·야수 군주·사마귀·린드부름·새싹 정령·파수기사는 실루엣과 역할이 또렷하고 녹색·나무 색으로 대지 속성이 잘 보인다. 반면 흑표범(어둠처럼 보임)·버섯(보라 갓)은 속성 색이 어긋나고, 늑대·드레이크·골렘·덩굴수는 회갈색 진흙 톤이라 실제 전투 돌바닥 위에서 묻히고 서로 비슷하게 뭉친다. 카드 그림은 대체로 좋지만 가시포자 파종은 주황 빛 때문에 화염 카드로 보이고, 포자림·포자 폭풍은 픽셀이 너무 잘아 손패 크기에서 뭉개진다.

**1. [보류] 대지 균열 카드: 도트가 2~4px 덩어리로 뭉개짐** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_quake.png`
- 문제: 같은 폴더의 g_briar_seed·g_land_mire보다 픽셀 덩어리가 2배 이상 크고(평균 색 변화 간격 3.9px vs 1.6~1.9px) 바위 조각 모양이 블록 노이즈처럼 보인다. 균열에서 솟는 초록 빛줄기도 계단 모양으로 끊겨 중심이 흐릿하다.
- 크기 144x180, 배치 한 장, 기준점 해당 없음(카드 전면 그림)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_briar_seed.png`, `art_catalog/08_대지/마법_함정_지형/g_land_mire.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth spell 'ground fissure': a cracked stone forest floor splitting open in the centre, jagged rock slabs tilting outward in a radial burst, bright green earth energy and amber light rising from the crack in a few clean vertical rays, small rock chips flying upward, dark mossy cave-forest background. Front view, slight high angle, crack and light source in the lower-middle third, light from upper left on the rock faces. Size 144x180 px, single image. Use true 1px pixel detail at the same density as g_briar_seed.png and g_land_mire.png (no 2x2 or 3x3 blocks), dark outlines on the main rock slabs, 4-5 shading steps per rock and per glow colour, no dithering noise. Replace g_quake.png. Full-bleed card illustration, so the background is painted edge to edge instead of transparent; keep that one exception. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 갈라지는 숲 바닥, 바위판이 방사형으로 들림, 균열에서 초록·호박색 빛줄기. 144x180 한 장, g_briar_seed와 같은 1px 밀도로, 덩어리 픽셀 금지. g_quake.png 교체.

**2. [보류] 가시 덩굴 덫 카드: 바닥이 초록 노이즈 덩어리, 가시가 점으로만 보임** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_trap_thorn.png`
- 문제: 아래 절반이 형태 없는 초록 노이즈(마법진인지 풀인지 알 수 없음)이고, 덩굴은 1~2단계 색의 굵은 곡선에 가시가 분홍 점으로 흩뿌려져 있어 '덫'으로 읽히지 않는다. 다른 카드보다 픽셀 덩어리도 크다(간격 3.5px).
- 함께 본 지적 — 통일감: 검남색 빈 배경에 형광 초록 격자 바닥과 분홍 가시점이라, 숲 장면으로 그린 다른 대지 카드와 그림체·배경색이 다르다. 형광 격자는 다른 속성 카드에도 없는 표현이다.
- 크기 144x180, 배치 한 장, 기준점 해당 없음(카드 전면 그림)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_briar_seed.png`, `art_catalog/08_대지/마법_함정_지형/g_trap_spore.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth trap 'thorn vine snare': three thick dark-green briar vines erupting from a faintly glowing green rune circle on a dark forest floor, coiling upward into hooked loops ready to snap shut, each vine with clearly drawn sharp curved thorns (bone-white tips, dark red base) along its length, a few torn leaves and dust in the air. Front view, vines centred, rune circle in perspective on the lower third, light from upper left. Size 144x180 px, single image. True 1px pixel detail at the density of g_briar_seed.png, vines with 4-5 green tone steps and dark outlines, rune circle as thin clean lines not noise. Replace g_trap_thorn.png. Full-bleed card illustration, so the background is painted edge to edge instead of transparent; keep that one exception. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 어두운 숲 바닥의 옅은 초록 룬진에서 굵은 가시덩굴 세 줄기가 솟아 갈고리처럼 감김, 가시는 흰 끝·검붉은 뿌리로 또렷하게. 144x180, g_briar_seed 밀도. g_trap_thorn.png 교체.

**3. [보류] 수호의 껍질 카드: 방패 두 개가 겹쳐 형태가 깨지고 문양이 글자처럼 보임** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_trap_bark.png`
- 문제: 은테 방패와 나무 방패가 어긋나게 겹쳐 외곽이 이중으로 보이고, 나무판의 빛나는 문양이 알파벳(K·P 등)처럼 읽힌다. 픽셀 덩어리도 커서(간격 3.3px) 세밀한 카드들과 섞이면 저해상도로 보인다.
- 크기 144x180, 배치 한 장, 기준점 해당 없음(카드 전면 그림)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_briar_seed.png`, `art_catalog/08_대지/마법_함정_지형/g_land_mire.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth trap 'guardian bark': one single heater-shaped shield made of living tree bark with a thin weathered stone rim, thick roots and vines wrapping around it and anchoring it into the forest floor, soft green light glowing from cracks in the bark (abstract leaf-vein patterns only, no letters or rune glyphs that look like writing), a few fireflies, dark forest background. Front view, shield centred and filling about 70% of the height, light from upper left. Size 144x180 px, single image. True 1px pixel detail at the density of g_briar_seed.png, bark with 4-5 brown tone steps, clear dark outline around the shield silhouette. Replace g_trap_bark.png. Full-bleed card illustration, so the background is painted edge to edge instead of transparent; keep that one exception. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 나무껍질로 된 방패 하나(이중 겹침 금지), 뿌리·덩굴이 감아 땅에 고정, 갈라진 틈에서 잎맥 모양 초록빛(글자처럼 보이는 문양 금지). 144x180, g_briar_seed 밀도. g_trap_bark.png 교체.

**4. [보류] 독안개 흑표범: 남색·청록이라 대지가 아니라 어둠/냉기처럼 보임** (급함, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_스탠딩/panther_forest.png`
- 문제: 몸이 남색-검정, 반점이 청록색이라 대지 폴더의 이끼초록·나무갈색 팔레트에서 혼자 튄다. 전투 칸에서 냉기·어둠 유닛과 헷갈린다.
- 함께 본 지적 — 가독성·개성: 남색·검정 몸에 청록 무늬라 어둠 속성 짐승으로 읽히고, 실제 전투 화면(어두운 돌바닥)에서 몸 윤곽이 거의 사라진다. 대지(독·숲) 속성 표시가 색에서 전혀 안 보인다.
- 크기 57x43, 배치 스탠딩 한 장 + 전투 기본 시트 360x92(3칸 120x92) + 모션 시트 1280x384(8칸x4줄, 칸 160x96) 같이 고침, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/08_대지/생물_스탠딩/wolf_forest.png`, `art_catalog/08_대지/생물_스탠딩/mantis_forest.png`, `art_catalog/08_대지/생물_스탠딩/vine_beast.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Poison-mist black panther creature of the earth/forest element, crouched prowling pose facing right, 57x43 px, anchor at bottom centre between the paws. Recolour away from navy/blue: body is a green-black (very dark olive) fur with 4-5 shading steps, moss-green and sickly lime-green rosette spots and a thin wisp of lime poison mist trailing from the mouth, small moss tufts on shoulders like wolf_forest.png, glowing lime eyes. Light from the upper left. Keep the same silhouette and size so it still fits the existing sheets; also redo the battle base sheet panther_forest.png in 생물_전투모션 (360x92, 3 frames of 120x92) and the motion sheet panther_forest_moves.png (1280x384, 8 columns x 4 rows, 160x96 cells, same frame order and feet line at y=376) with the new colours. Match wolf_forest.png and vine_beast.png. Replace 생물_스탠딩/panther_forest.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 흑표범을 남색 대신 짙은 올리브-검정 털 + 이끼/라임 독반점 + 라임 독안개로 다시 칠한다. 실루엣·크기 유지, 스탠딩·기본 시트·모션 시트 모두 같이.

**5. [보류] 독포자 버섯: 보라·남색 갓과 밝은 크림 몸이 폴더 색감에서 이탈** (급함, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_스탠딩/mushroom.png`
- 문제: 갓이 보라빛 남색, 몸이 밝은 크림색이라 평균 밝기가 폴더에서 가장 높고 대지 색이 거의 없다. 어둠 속성 유닛처럼 읽히고 다른 대지 생물들과 한 세트로 안 보인다.
- 함께 본 지적 — 가독성·개성: 갓이 보라·남색에 청록 점이라 대지 생물 사이에서 혼자 어둠·냉기 색으로 보인다. 독 버섯이라는 역할은 보이지만 속성 색이 어긋난다.
- 크기 51x48, 배치 스탠딩 한 장 + 전투 기본 시트 360x92(3칸 120x92) + 모션 시트 1280x384(8칸x4줄, 칸 160x96) 같이 고침, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/08_대지/생물_스탠딩/sprout.png`, `art_catalog/08_대지/마법_함정_지형/g_land_mire.png`, `art_catalog/08_대지/생물_스탠딩/vine_beast.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Poison-spore mushroom creature of the earth/forest element, standing, facing right, puffing a small cloud of spores to the right, 51x48 px, anchor at bottom centre of the feet. Recolour: cap in earthy ochre/rust-brown to olive with pale lime-green glowing spots (like the glowing mushrooms in g_land_mire.png), stalk body in muted beige-tan (darker and less saturated than now, close to sprout.png body), small moss patches at the base, spore cloud in sickly lime-green instead of teal. No purple, no navy. Light from the upper left. Keep the same silhouette and size; also redo the battle base sheet mushroom.png in 생물_전투모션 (360x92, 3 frames of 120x92) and mushroom_moves.png (1280x384, 8 columns x 4 rows, 160x96 cells, same frame order and feet line). Replace 생물_스탠딩/mushroom.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 버섯 갓을 보라·남색에서 황토·녹갈색 + 라임 발광 점으로, 몸은 톤 다운한 베이지로, 포자는 라임색으로. 크기·실루엣 유지, 시트 셋 다 같이.

**6. [보류] 고대의 세계수림: 남색 밤하늘 단색 배경 + 2px 격자, 혼자 다른 구성** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_land.png`
- 문제: 남색 단색 배경 위에 나무 한 그루만 덩그러니 있는 구성이라 다른 대지 카드(꽉 찬 숲 장면, 초록-갈색 배경)와 다르고, 남색이 냉기 지형 카드 w_land와 비슷해 보인다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 72x90 도트를 2배 확대한 2px 격자), 기준점 그림 전체(카드 창 가득)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_bloom.png`, `art_catalog/08_대지/마법_함정_지형/g_land_mire.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth/nature element card, file g_land.png, final size 144x180 px, drawn as 72x90 logical pixels and upscaled exactly 2x with nearest-neighbour so every pixel is a clean 2x2 block (same pixel density as g_bloom.png, g_quake.png, g_trap_bark.png). Subject: the Ancient World-Tree Grove terrain card - a colossal ancient tree with a wide mossy canopy and huge roots spreading across the ground, seen from the front, filling the frame, surrounded by smaller trees, hanging moss and drifting lime-green firefly motes; ground of roots, moss and cracked earth in the lower third. Dark-fantasy forest mood: deep moss-green and bark-brown background tones (no navy or blue-black sky), lime-green glow as the single magic accent, light coming from the upper left, full-bleed scene filling the whole frame with a soft dark vignette at the edges like g_bloom.png. Replace g_land.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 세계수 지형 카드를 남색 하늘 대신 짙은 이끼초록·갈색 숲 배경으로 꽉 채워 다시 그린다. 2px 격자(72x90 확대), 왼쪽 위 빛, 라임 반딧불 강조.

**7. [보류] 가시수풀 늑대: 회색 진흙색이라 개성·속성이 안 보임** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_스탠딩/wolf_forest.png`
- 문제: 회갈색 몸에 어두운 이끼 갈기뿐이라 화염 늑대(불꽃 갈기)나 어둠 늑대에 비해 속성 표시가 약하고, 전투 바닥색과 거의 같아 작게 보면 덩어리로 뭉친다. 이름의 '가시수풀'이 안 보인다.
- 크기 54x45, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/08_대지/생물_스탠딩/panther_forest.png`, `art_catalog/04_화염/생물_스탠딩/wolf.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redesign the standing sprite of a bramble-thicket wolf, snarling, mid-stride, facing right, 54x45 px single image, anchored at bottom centre of the feet. Bark-brown coat with a warm tan underside, and a big mane of thorny bramble vines with bright fresh-green leaves and pale thorn tips running from the head down the spine to the tail, so the earth element reads instantly at small size. Amber-green glowing eyes, light from the upper left with a clear light rim on the mane. Keep the overall silhouette size of the current file; make the bramble mane the strongest shape, the way the fire wolf uses its flame mane. Match the style of the existing fire wolf wolf.png and the earth creatures. Replace wolf_forest.png (then redraw units/wolf_forest.png and wolf_forest_moves.png). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 늑대 등줄기에 밝은 연두 잎과 흰 가시 끝이 달린 가시덩굴 갈기를 크게, 몸은 나무껍질 갈색+황갈 배. 화염 늑대의 불꽃 갈기처럼 한눈에 대지 속성. 54x45, 발밑 기준.

**8. [보류] 가시덩굴수 공격 이펙트: 청록 번개 같은 납작한 선** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_전투모션/vine_beast_moves.png`
- 문제: 공격 프레임(3줄 1~4칸)의 덩굴 채찍이 1~2단계 청록색 가는 갈래선이라 몸체 도트보다 품질이 확연히 낮고 냉기·번개 효과처럼 보인다. 같은 이펙트가 lindwurm_moves·sprout_moves 공격 칸과 각 기본 시트 3번째 칸에도 그대로 쓰였다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96 (3줄째 1~4칸이 공격, 4줄째 6~8칸 비움 유지), 기준점 발밑 가운데(바닥 y=87~88 유지)
- 맞출 파일: `art_catalog/08_대지/생물_전투모션/beast_moves.png`, `art_catalog/08_대지/생물_전투모션/golem_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw only the attack effect in vine_beast_moves.png (sheet 1280x384, 8 columns x 4 rows, 160x96 cells; attack frames are row 3, columns 1-4) and the third 120x92 frame of vine_beast.png. Keep the creature body pixels and its foot position (bottom centre, ground at y=87-88) unchanged. Replace the thin teal branching lines with a thick thorned vine whip lashing forward to the right from the creature's chest: frame 1 vine coils back, frame 2 whips out about 40 px, frame 3 full extension with a small green leaf-and-splinter burst at the tip, frame 4 vine retracts. Vine in earthy greens and brown (4-5 shading steps), bone-white thorn tips, dark outline, no cyan or teal. Facing right. Apply the same new vine-whip effect to the matching attack frames of lindwurm_moves.png, lindwurm.png, sprout_moves.png and sprout.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 몸은 그대로 두고 공격 칸(3줄 1~4칸, 기본 시트 3번째 칸)의 청록 갈래선을 가시 박힌 굵은 덩굴 채찍(녹갈색 명암 4~5단계(전체 색 수는 기존 파일 수준 유지), 흰 가시끝, 검정 외곽선)으로 교체. lindwurm·sprout 공격 칸도 같은 이펙트로.

**9. [보류] 비취낫 사마귀 공격 이펙트: 외곽선 없는 가는 X자** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_전투모션/mantis_forest_moves.png`
- 문제: 공격 칸의 베기 이펙트가 외곽선 없는 1px 청록 직선 X자라 몸체(외곽선·4단계 음영)와 밀도가 맞지 않고, 작게 보면 거의 사라진다.
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96 (3줄째 1~4칸이 공격), 기준점 발밑 가운데(바닥 y=87~88 유지)
- 맞출 파일: `art_catalog/08_대지/생물_전투모션/beast_moves.png`, `art_catalog/08_대지/생물_전투모션/paladin_forest_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw only the attack slash effect in mantis_forest_moves.png (sheet 1280x384, 8 columns x 4 rows, 160x96 cells; attack frames are row 3, columns 1-4) and the third 120x92 frame of mantis_forest.png. Keep the mantis body pixels and its foot position (bottom centre, ground at y=87-88) unchanged. Replace the thin 1px teal X with two crossing crescent scythe slashes in jade green, each crescent 3-5 px thick at the middle tapering to points, 4 tone steps from pale jade core to dark green edge, dark outline, matching the weight of the crescent slash in beast_moves.png: frame 1 first crescent appears, frame 2 second crescent crosses it, frame 3 both fade into a few leaf fragments, frame 4 clear. Facing right. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 사마귀 몸은 그대로, 공격 칸의 1px 청록 X자를 두께 3~5px 비취색 초승달 베기 두 줄(4단계, 외곽선)로 교체. beast_moves의 초승달 베기 굵기에 맞춤.

**10. [보류] 만개하는 포자 폭풍 카드: 회화를 줄인 듯한 노이즈, 중심 실루엣 약함** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_nature_wrath.png`
- 문제: 1px 점이 고르게 흩어진 회화풍 축소 이미지라 화면 전체가 같은 밝기의 잡음으로 보이고, 주제인 회오리가 배경 나무와 분리되지 않는다. 같은 폴더의 덩어리 큰 카드들과도 밀도 차이가 크다.
- 함께 본 지적 — 통일감: 이 폴더 카드 9장 중 5장(g_bloom·g_land·g_quake·g_trap_bark·g_trap_thorn)은 2x2 도트 격자인데 이 그림은 1px 격자라 나란히 놓으면 도트 크기가 절반으로 보인다. 손패에서 카드끼리 그림체가 갈린다.
- 크기 144x180, 배치 한 장, 기준점 해당 없음(카드 전면 그림)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_briar_seed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth spell 'blooming spore storm': a tall spiralling vortex of glowing yellow-green spores and torn leaves twisting up from the right-centre of a dark forest clearing, thorned vines bending toward it, dark tree silhouettes in the background kept simple and low-contrast so the vortex stands out. Front view, vortex occupying the middle 60% of the height, light from upper left plus the vortex's own glow. Size 144x180 px, single image. Clean 1px pixel clusters at the density of g_briar_seed.png, deliberate shapes instead of scattered single-pixel noise, 4-5 shading steps per material, vortex bands with dark outlines on their shadow side. Replace g_nature_wrath.png. Full-bleed card illustration, so the background is painted edge to edge instead of transparent; keep that one exception. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 어두운 숲 공터에서 빛나는 황록 포자·잎 회오리가 솟음, 배경 나무는 단순·저대비로 눌러 회오리를 분리. 흩뿌린 1px 잡음 대신 정리된 덩어리. 144x180, g_briar_seed 밀도. g_nature_wrath.png 교체.

**11. [보류] 약육강식의 포자림: 1px 고밀도라 2px 격자 카드들과 도트 크기가 다름** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_land_mire.png`
- 문제: 이 폴더 카드 9장 중 5장(g_bloom·g_land·g_quake·g_trap_bark·g_trap_thorn)은 2x2 도트 격자인데 이 그림은 1px 격자라 나란히 놓으면 도트 크기가 절반으로 보인다. 손패에서 카드끼리 그림체가 갈린다.
- 함께 본 지적 — 가독성·개성: 다른 카드(g_land, g_bloom)보다 훨씬 잔 픽셀로 그려져 72x90 크기에서는 갈색·녹색 숲 잡음이 되고 중심 대상이 없다. g_nature_wrath도 같은 문제(덜 심함).
- 크기 144x180, 배치 한 장 (카드 일러스트, 72x90 도트를 2배 확대한 2px 격자), 기준점 그림 전체(카드 창 가득)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_bloom.png`, `art_catalog/08_대지/마법_함정_지형/g_quake.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth/nature element card, file g_land_mire.png, final size 144x180 px, drawn as 72x90 logical pixels and upscaled exactly 2x with nearest-neighbour so every pixel is a clean 2x2 block (same pixel density as g_bloom.png, g_quake.png, g_trap_bark.png). Subject: Spore Grove of the Strong terrain card - a murky swamp forest with giant glowing pale-orange mushrooms, twisted mangrove roots and still dark water, small carnivorous plants at the edges; keep the current composition of g_land_mire.png, only rebuild it at the coarser 2x2 pixel grid. Dark-fantasy forest mood: deep moss-green and bark-brown background tones (no navy or blue-black sky), lime-green glow as the single magic accent, light coming from the upper left, full-bleed scene filling the whole frame with a soft dark vignette at the edges like g_bloom.png. Replace g_land_mire.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 포자림 지형 카드를 지금 구성 그대로 72x90 도트 → 2배(2px 격자)로 다시 찍어 다른 대지 카드와 도트 크기를 맞춘다.

**12. [보류] 가시포자 파종: 1px 고밀도라 2px 격자 카드들과 도트 크기가 다름** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_briar_seed.png`
- 문제: 이 폴더 카드 9장 중 5장(g_bloom·g_land·g_quake·g_trap_bark·g_trap_thorn)은 2x2 도트 격자인데 이 그림은 1px 격자라 나란히 놓으면 도트 크기가 절반으로 보인다. 손패에서 카드끼리 그림체가 갈린다.
- 함께 본 지적 — 가독성·개성: 꽃봉오리 속이 주황·노랑으로 타오르고 위로 연기가 올라 손패 크기에서는 불꽃 카드로 읽힌다. 화염 카드와 나란히 있으면 헷갈린다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 72x90 도트를 2배 확대한 2px 격자), 기준점 그림 전체(카드 창 가득)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_bloom.png`, `art_catalog/08_대지/마법_함정_지형/g_quake.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth/nature element card, file g_briar_seed.png, final size 144x180 px, drawn as 72x90 logical pixels and upscaled exactly 2x with nearest-neighbour so every pixel is a clean 2x2 block (same pixel density as g_bloom.png, g_quake.png, g_trap_bark.png). Subject: Briar-Spore Sowing spell card - a large thorny seed pod bursting open on cracked earth with glowing golden-green seeds inside, smaller pods behind, green spore smoke rising; keep the current composition of g_briar_seed.png, only rebuild it at the coarser 2x2 pixel grid. Dark-fantasy forest mood: deep moss-green and bark-brown background tones (no navy or blue-black sky), lime-green glow as the single magic accent, light coming from the upper left, full-bleed scene filling the whole frame with a soft dark vignette at the edges like g_bloom.png. Replace g_briar_seed.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 가시포자 파종 카드를 지금 구성 그대로 2px 격자로 다시 찍는다.

**13. [보류] 바위비늘 드레이크: 회갈색 한 덩어리라 바닥에 묻히고 늑대·골렘과 비슷** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_스탠딩/drake_forest.png`
- 문제: 몸 전체가 어두운 회갈색 한 톤이라 전투 돌바닥 위에서 윤곽이 흐려지고, 늑대·골렘과 같은 칙칙한 색 덩어리로 섞인다. 드래곤다운 형태(뿔·등판)가 작게 보면 안 읽힌다.
- 크기 64x54, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/08_대지/생물_스탠딩/lindwurm.png`, `art_catalog/08_대지/생물_스탠딩/golem.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redesign the standing sprite of a rock-scaled ground drake, a heavy wingless four-legged dragon in a low ready stance facing right, 64x54 px single image, anchored at bottom centre of the feet. Warm sandstone-ochre and slate scales with clearly lighter plates on top, a row of large moss-covered back spikes in bright green, a pale ochre belly, two big curved horns, glowing green eye. Strong value contrast: lightest tones on the back and head from the upper left, darkest under the belly, so it stands out from a dark grey stone floor and reads differently from the grey golem and the brown wolf. Match the style of lindwurm.png. Replace drake_forest.png (then redraw units/drake_forest.png and drake_forest_moves.png). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 드레이크를 따뜻한 사암 황토+청회 비늘, 밝은 이끼 녹색 등가시 줄, 연황토 배, 큰 뿔로. 위는 밝고 배는 어둡게 명암 차를 키워 바닥·골렘·늑대와 구분. 64x54, 발밑 기준.

**14. [보류] 가시덩굴수: 갈색 실타래 같은 실루엣, 무엇인지 안 읽힘** (보통, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_스탠딩/vine_beast.png`
- 문제: 가는 갈색 덩굴이 엉킨 모양이라 실루엣이 들쭉날쭉하고 머리·다리 구분이 안 된다. 전투 바닥 위에서는 갈색 잡음처럼 보여 토큰 생물인 줄 알아보기 어렵다.
- 함께 본 지적 — 그림 품질: 고립 픽셀 비율이 47.6%로 폴더에서 가장 높아(평균 약 38%) 나무껍질·이끼 무늬가 잡음처럼 보이고 머리와 앞다리 경계가 묻힌다. 전투 시트(vine_beast.png, vine_beast_moves.png)도 같은 몸을 쓰므로 함께 정리해야 한다.
- 크기 44x45, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/08_대지/생물_스탠딩/wolf_forest.png`, `art_catalog/08_대지/생물_스탠딩/sprout.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redesign the standing sprite of a small thorn-vine beast token, a compact four-legged creature woven from thick vines, facing right, 44x45 px single image, anchored at bottom centre of the feet. Give it a clear simple silhouette: a rounded head with a jaw of thorns, a solid barrel body, four sturdy vine legs, a short curling tail. Use thick braided vines (2-3 px wide) in bark brown, with bright green leaves at the shoulders and head and a glowing yellow-green core visible between the vines on the chest. Light from the upper left. Avoid thin one-pixel tendrils sticking out. Match the style of sprout.png and the earth creatures. Replace vine_beast.png (then redraw units/vine_beast.png and vine_beast_moves.png). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 덩굴 짐승을 굵게 땋은 덩굴로 된 단순한 네발 짐승 실루엣(둥근 머리·가시 턱·통통한 몸·짧은 꼬리)으로, 어깨·머리 연두 잎, 가슴에 연두 빛 핵. 1px 잔덩굴은 빼기. 44x45, 발밑 기준.

**15. [보류] 대지의 축복 카드: 덩어리 픽셀로 성배가 뭉개짐** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_bloom.png`
- 문제: 픽셀 간격 3.4px로 큰 블록이 섞여 성배 받침과 배경 벽의 경계가 흐릿하고, 빛 입자가 네모 덩어리로 보인다. 세밀한 카드(g_land_mire 등)와 나란히 놓이면 해상도가 낮아 보인다.
- 크기 144x180, 배치 한 장, 기준점 해당 없음(카드 전면 그림)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_briar_seed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth blessing spell: an ancient carved stone chalice on a mossy stone floor inside a dark forest grotto, overflowing with bright green life energy, small leaves and glowing seed motes spiralling up from it, soft green rim light on surrounding roots. Front view, chalice centred in the lower half, light from the chalice and from upper left. Size 144x180 px, single image. True 1px pixel detail at the density of g_briar_seed.png (no 2x2 or larger blocks), clear dark outline on the chalice, 4-5 grey tone steps on the stone and 4-5 green steps on the glow. Replace g_bloom.png. Full-bleed card illustration, so the background is painted edge to edge instead of transparent; keep that one exception. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 숲 동굴 속 이끼 낀 돌 성배에서 초록 생명력이 넘쳐 잎·씨앗 빛이 소용돌이침. 144x180, g_briar_seed와 같은 1px 밀도, 성배 외곽선 또렷. g_bloom.png 교체.

**16. [보류] 기생 포자 만개: 1px 고밀도라 2px 격자 카드들과 도트 크기가 다름** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/마법_함정_지형/g_trap_spore.png`
- 문제: 이 폴더 카드 9장 중 5장(g_bloom·g_land·g_quake·g_trap_bark·g_trap_thorn)은 2x2 도트 격자인데 이 그림은 1px 격자라 나란히 놓으면 도트 크기가 절반으로 보인다. 손패에서 카드끼리 그림체가 갈린다.
- 크기 144x180, 배치 한 장 (카드 일러스트, 72x90 도트를 2배 확대한 2px 격자), 기준점 그림 전체(카드 창 가득)
- 맞출 파일: `art_catalog/08_대지/마법_함정_지형/g_bloom.png`, `art_catalog/08_대지/마법_함정_지형/g_quake.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for an earth/nature element card, file g_trap_spore.png, final size 144x180 px, drawn as 72x90 logical pixels and upscaled exactly 2x with nearest-neighbour so every pixel is a clean 2x2 block (same pixel density as g_bloom.png, g_quake.png, g_trap_bark.png). Subject: Parasitic Spore Bloom trap card - a fallen horned knight's armour overgrown by glowing lime-green mushrooms and vines in a dark forest; keep the current composition of g_trap_spore.png, only rebuild it at the coarser 2x2 pixel grid. Dark-fantasy forest mood: deep moss-green and bark-brown background tones (no navy or blue-black sky), lime-green glow as the single magic accent, light coming from the upper left, full-bleed scene filling the whole frame with a soft dark vignette at the edges like g_bloom.png. Replace g_trap_spore.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 기생 포자 카드를 지금 구성 그대로 2px 격자로 다시 찍는다.

**17. [보류] 바위 수호자: 회색이 바닥과 같고 가슴 룬이 작게 보면 사라짐** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/08_대지/생물_스탠딩/golem.png`
- 문제: 회색 바위 몸이 전투 돌바닥과 같은 색이라 윤곽이 약하고, 정체성인 가슴 녹색 룬이 전투 크기에서 거의 안 보인다. 그래도 실루엣은 뚜렷해 급하지는 않다.
- 크기 64x58, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/08_대지/생물_스탠딩/drake_forest.png`, `art_catalog/08_대지/생물_스탠딩/paladin_forest.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Refine the standing sprite of a stone guardian golem, broad shoulders, huge fists, standing guard facing right, 64x58 px single image, anchored at bottom centre of the feet. Shift the stone from cool grey to warm sandstone and mossy brown-grey, enlarge the moss patches on shoulders and head in bright green, and make the glowing chest rune larger (about 8x8 px) and brighter yellow-green with a small light spill on nearby stones. Stronger highlight on the upper-left planes of each rock. Keep the current silhouette. Match the style of paladin_forest.png and drake_forest.png. Replace golem.png (then update units/golem.png and golem_moves.png). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 골렘 돌을 찬 회색→따뜻한 사암·이끼 회갈색, 어깨·머리 이끼를 밝은 녹색으로 크게, 가슴 룬을 약 8x8로 키우고 더 밝게. 실루엣 유지. 64x58, 발밑 기준.

### 09_무속성 — 6.8점
그림 품질 6.9 · 통일감 6.8 · 가독성·개성 6.6
- 그림 품질: 유닛 6종은 1px #080911 외곽선, 반투명 픽셀 0, 시트 칸 정렬(160x96 8x4, 120x92 3칸, 발밑 y=87 고정)까지 기술적으로 깔끔하다. 다만 내부가 단색 단계 없이 얼룩 같은 낱픽셀 잡음으로 채워져 형태와 빛 방향이 잘 안 읽히고(특히 가고일룡·흑랑기병), 사망 줄 5칸은 원본을 눌러 늘린 리샘플이라 속이 뭉개진다. 마법 카드는 3장이 2x 픽셀(실제 72x90)인데 n_trap_ambush만 1x 픽셀에 회색 잡음이라 밀도가 어긋난다.
- 통일감: 유닛 6종은 팔레트 26~33색, 1px 검정 외곽선, 2등신 비율이 다른 속성 폴더와 같아 기본 틀은 맞고, 회색·갈색 톤도 무속성답게 정리돼 있다. 하지만 흑랑 유격기병은 거의 단색 검회색(채도 7)이라 다른 유닛 옆에서 혼자 뭉개지고, 공성포병은 화염 포병을 색만 바꾼 듯 같은 자세에 크기도 가장 작다. 카드는 강철 마름쇠 진이 다른 함정 카드(주인공 사물 하나를 굵은 덩어리로)와 달리 잔잔한 풍경 묘사라 결이 다르고, 종말의 파동은 보라+금빛이라 어둠·성광 카드처럼 읽힌다.
- 가독성·개성: 사냥매·대장·카드의 두루마리·영약은 실제 크기에서도 무엇인지 잘 읽힌다. 하지만 무속성 유닛 대부분이 회색·검정 계열이라 전투 화면의 어두운 돌바닥에 묻히고(특히 흑랑 유격기병·성벽 가고일룡), 흑랑 기병은 어둠 속성, 가고일룡은 대지 드레이크, 용병은 주인공 카인과 헷갈린다. 종말의 파동은 금빛+보라라 성광/어둠 카드처럼 보이고, 마름쇠 진은 카드 크기에서 내용이 안 보인다.

**1. [보류] 강철 마름쇠 진: 픽셀 밀도 불일치 + 회색 잡음** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/마법_함정/n_trap_ambush.png`
- 문제: 같은 폴더 n_elixir·n_nova·n_scroll은 2x2 픽셀 블록(실해상도 72x90)인데 이 카드만 1x 픽셀이라 혼자 너무 잘고, 화면 전체가 비슷한 회색 낱픽셀로 덮여 마름쇠 실루엣과 바닥이 구분되지 않는다.
- 함께 본 지적 — 통일감: 다른 함정 카드(f_trap_caltrop, d_trap_grave)는 주인공 사물 하나를 굵은 픽셀 덩어리로 크게 보여 주는데, 이 카드는 먼 철책·안개·자잘한 마름쇠가 화면 전체에 흩어진 넓은 풍경이라 점이 잘고 지저분해 보이며 채도 13으로 회색에 묻힌다. 카드 크기에서는 무엇인지 안 읽힌다.
- 함께 본 지적 — 가독성·개성: 넓은 전장 풍경에 작은 마름쇠가 흩어져 있어 손패 카드 크기(약 58x72)에서는 회색 진흙 덩어리로만 보인다. 같은 개념의 화염 함정 f_trap_caltrop보다 주제가 약하다.
- 크기 144x180 (2x2 픽셀 블록으로 그린 72x90), 배치 한 장, 기준점 가운데 (카드 일러스트 전체 채움)
- 맞출 파일: `art_catalog/09_무속성/마법_함정/n_scroll.png`, `art_catalog/09_무속성/마법_함정/n_elixir.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card illustration for a trap card: a field of large four-pointed steel caltrops scattered on cracked dark stone ground in a ruined arena, three or four big caltrops in the foreground clearly separated from the ground, faint amber glints on their points, broken iron fence silhouettes in the background, three-quarter top-down view. Paint at 72x90 px and upscale 2x nearest-neighbour to 144x180 px (every art pixel is a 2x2 block), full-bleed opaque dark background, single image. Keep large flat shapes with clear value separation: steel in cool grey 4-5 steps lit from top-left, ground in dark brown-grey 3-4 steps, no speckle noise. Match the pixel scale and lighting of n_scroll.png and n_elixir.png. Replace file n_trap_ambush.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 72x90으로 그려 2배 확대(144x180). 큼직한 강철 마름쇠 3~4개를 금 간 돌바닥 위에 또렷이, 왼쪽 위 빛, 잡음 없이 넓은 면. n_scroll·n_elixir와 같은 픽셀 크기. 카드라 배경은 꽉 채움.

**2. [보류] 흑랑 유격기병 스탠딩: 단색 검회색이라 기수와 늑대가 한 덩어리** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/lancer_neutral.png`
- 문제: 평균 밝기 64, 채도 7로 폴더에서 혼자 거의 무채색 암흑이라 갑옷·늑대·망토가 구분되지 않고, 같은 폴더 대장·용병의 갈색/적갈색 포인트나 다른 폴더 창기병(lancer_fire, lancer)의 또렷한 명암 대비와 어긋난다. 왼쪽 위 빛도 거의 안 보인다.
- 함께 본 지적 — 가독성·개성: 검은 갑옷 기수+검은 늑대라 전투 칸 실제 크기에서 어두운 돌바닥과 구분이 거의 안 되고, 노란 눈빛 투구 때문에 07_어둠의 백골 처형기사(d_bone_knight)와 같은 진영으로 읽힌다. 공격 프레임의 창 궤적도 옅은 하늘색이라 냉기처럼 보인다.
- 함께 본 지적 — 그림 품질: 기수 갑옷·망토·늑대 털이 모두 비슷한 어두운 회색 낱픽셀로 채워져 명암 단계가 없고, 기수와 늑대 경계와 창이 거의 안 읽힌다. 전투 시트(lancer_neutral.png, lancer_neutral_moves.png)에 그대로 퍼진다.
- 크기 64x58, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/captain.png`, `art_catalog/09_무속성/생물_토큰_스탠딩/sellsword.png`, `art_catalog/04_화염/생물_스탠딩/lancer_fire.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw lancer_neutral.png: a neutral light-cavalry raider in a dark steel helmet with a spear, riding a black wolf, facing right, 64x58 px single image, anchor at bottom-center between the wolf's paws. Keep the chibi proportions and silhouette size of captain.png and sellsword.png. Separate rider and wolf by value: rider armour mid steel grey with a clear top-left highlight, a worn rust-brown or dark red cloth sash and scarf as an accent colour, wolf charcoal fur one step darker with a lighter muzzle and belly rim lit from the top-left, amber eyes on the wolf only, bright steel spear tip. Leave a 1px gap of contrast between the rider's legs and the wolf's back so the two read as two shapes. Overwrite lancer_neutral.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 늑대 탄 창기병, 오른쪽, 64x58, 발밑 가운데. 기수는 중간 회색 강철+녹슨 적갈색 천 포인트, 늑대는 한 단계 더 어둡게, 왼쪽 위 빛 하이라이트로 둘을 분리. 대장·용병 비율에 맞춤.

**3. [보류] 흑랑 유격기병 전투 시트: 스탠딩과 같은 단색 뭉개짐** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/생물_토큰_전투모션/lancer_neutral_moves.png`
- 문제: 전투 기본 시트와 32프레임 모션 모두 채도 8의 검회색이라 전투 칸 어두운 배경에서 윤곽이 사라지고, 같은 줄의 다른 무속성 유닛보다 한눈에 어둡다. 스탠딩을 고치면 같이 맞춰야 한다.
- 크기 1280x384 (기본 시트 lancer_neutral.png 360x92도 함께), 배치 모션: 8칸x4줄, 칸 160x96 / 기본: 3칸x1줄, 칸 120x92, 기준점 각 칸 발밑 가운데(기존 시트 위치 유지)
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_전투모션/captain_moves.png`, `art_catalog/09_무속성/생물_토큰_스탠딩/lancer_neutral.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Recolour and redraw the battle sheets for the neutral wolf-riding raider so they match the fixed lancer_neutral.png standing sprite: rider in mid steel grey armour with a rust-brown or dark red sash accent, wolf one value step darker charcoal with a top-left rim light, amber wolf eyes, bright steel spear tip, facing right. lancer_neutral_moves.png: 1280x384, 8 columns x 4 rows, cells 160x96, 29 frames used in the same order and poses as the current file (idle, hop, spear thrust with a short pale steel streak, recoil, low lunge), last 3 cells empty. lancer_neutral.png: 360x92, 3 cells of 120x92 (idle, idle alt, attack). Anchor every frame at the bottom-center of the cell at the same baseline as captain_moves.png. Overwrite both files. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 고친 스탠딩 색(강철 회색 기수+적갈색 포인트, 더 어두운 늑대)으로 모션 1280x384(8x4, 칸 160x96)와 기본 360x92(3칸 120x92)를 다시 그림. 프레임 순서·발밑 기준선은 기존 그대로.

**4. [보류] 성벽 가고일룡: 바닥과 같은 회갈색, 대지 드레이크와 실루엣이 겹침** (급함, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/golem_neutral.png`
- 문제: 회갈색 몸이 전투 바닥 돌 색과 거의 같아 윤곽이 녹고, 날개 편 네발 용 자세가 08_대지의 바위비늘 드레이크(drake_forest)와 같은 칸에 서면 같은 계열로 보인다. '성벽' 가고일이라는 개성(석상, 성벽 돌)이 드러나지 않는다.
- 함께 본 지적 — 그림 품질: 몸 전체가 밝고 어두운 회색 낱픽셀이 뒤섞인 얼룩이라 머리·날개·다리 덩어리의 명암 단계와 왼쪽 위 빛이 안 보인다. 실제 전투 칸 크기에서는 회색 덩어리로 보인다.
- 크기 61x57 (스탠딩), 시트 360x92 / 1280x384, 배치 스탠딩 한 장 + 전투 기본 3칸x1줄(칸 120x92) + 모션 8칸x4줄(칸 160x96), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/griffin_neutral.png`, `art_catalog/08_대지/생물_스탠딩/drake_forest.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw 'golem_neutral.png': a small gargoyle-dragon made of castle wall stone, crouched upright on its haunches like a rooftop statue (not walking on four legs), facing right, 61x57 px. Body in light warm sandstone/limestone tones (clearly lighter than a dark grey dungeon floor) with visible square masonry block seams and mortar lines across chest and shoulders, a crenellated battlement ridge running down its back, short bat wings folded up high behind it like stone fins, blunt curled horns, and chipped edges. Eyes as small dull amber dots, no glow. Keep moss and green completely off it so it does not read as an earth unit; one or two iron rivets or a broken iron chain on the wrist as the only accent. Its attack effect should be falling stone chips in pale grey, not gold. Match the outline and size feel of 'griffin_neutral.png'. Also redraw the matching battle sheets with the same design: base sheet 360x92 (3 frames of 120x92 in one row: idle, idle-breath, attack with effect) and motion sheet 1280x384 (8 columns x 4 rows, cells 160x96, same frame order and timing as the current file), character anchored bottom-centre of each cell, feet on the same baseline in every frame. Replace art_catalog/09_무속성/생물_토큰_스탠딩/golem_neutral.png, 생물_토큰_전투모션/golem_neutral.png and 생물_토큰_전투모션/golem_neutral_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 성벽 돌로 된 가고일 용, 지붕 석상처럼 앉은 자세(오른쪽 향함, 61x57). 밝은 사암색에 벽돌 이음선, 등에 성가퀴 모양 능선, 위로 접은 돌 날개, 뭉툭한 뿔. 이끼·초록 금지, 쇠 리벳·끊긴 사슬만 포인트. 공격은 회색 돌조각(금색 금지). 전투 시트 2장도 같은 디자인.

**5. [움직임] 사망 줄(4번째 줄 5칸): 눌러 늘린 리샘플로 속이 뭉개짐** (보통, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/09_무속성/생물_토큰_전투모션/captain_moves.png`
- 문제: 사망 프레임이 새로 그린 쓰러짐 포즈가 아니라 서 있는 그림을 기울이고 세로로 눌러 리샘플한 것이라 픽셀이 30%쯤 사라지고 얼굴·갑옷이 얼룩이 된다. archer_neutral·golem_neutral·griffin_neutral·lancer_neutral·sellsword의 _moves.png 사망 줄도 똑같다(다른 속성 폴더도 같은 방식).
- 크기 1280x384, 배치 8칸x4줄, 칸 160x96 (4번째 줄 1~5칸 사망, 6~8칸 비움), 기준점 발밑 가운데, 바닥선 y=87 (칸 기준)
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_전투모션/captain_moves.png (1~3번째 줄)`, `art_catalog/09_무속성/생물_토큰_스탠딩/captain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in captain.png and rows 1-3 of captain_moves.png (and of each other sheet you fix); do not redraw or simplify; only add/redraw the listed motion frames. New frames must match captain.png and rows 1-3 of captain_moves.png (and of each other sheet you fix) in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw only the death row (row 4, frames 1-5) of a battle sheet for a veteran horned-helmet captain with round wooden shield and double-bladed axe, facing right, chibi proportions identical to the existing idle frames. Five hand-drawn frames: 1) recoil stagger backwards, 2) knees buckle, 3) falling sideways, 4) lying on the ground on his back with axe dropped beside him, 5) same lying pose (hold frame). Redraw each pose at full pixel resolution, do not squash, rotate or rescale the standing sprite; keep the same pixel count of detail as the idle frames. Sheet 1280x384, 8 columns x 4 rows, cells 160x96; frames 6-8 of row 4 stay empty; rows 1-3 unchanged. Anchor: feet / body contact bottom-centre on baseline y=87 inside each cell, body centre around x=60-70. Match captain_moves.png rows 1-3 and captain.png palette. Fix file captain_moves.png, then apply the same method to archer_neutral_moves.png, golem_neutral_moves.png, griffin_neutral_moves.png, lancer_neutral_moves.png, sellsword_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 대장 사망 줄 5칸(비틀→무릎→옆으로 쓰러짐→누움→누움 유지)을 확대/회전 없이 새로 그린다. 칸 160x96, 바닥선 y=87. 나머지 다섯 유닛 사망 줄도 같은 방식으로.

**6. [보류] 마공학 공성포병 스탠딩: 화염 포병 색만 바꾼 복제 + 가장 작음** (보통, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/archer_neutral.png`
- 문제: 고글 투구·대포 든 자세가 archer_fire.png와 거의 같아 팔레트만 바꾼 것처럼 보이고, 44x55(불투명 1419px)로 폴더 유닛 중 가장 작아 대장·용병 옆에 서면 한 단계 작아 보인다.
- 함께 본 지적 — 가독성·개성: 고글 투구+어깨에 멘 대포 자세가 archer_fire, archer_light와 거의 같아 색만 다른 복제로 보이고, 무속성 유닛으로서 개성이 약하다. 작은 크기(44x55)라 다른 유닛보다 존재감도 적다.
- 크기 44x55, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/captain.png`, `art_catalog/09_무속성/생물_토큰_스탠딩/sellsword.png`, `art_catalog/04_화염/생물_스탠딩/archer_fire.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw archer_neutral.png: a neutral magitech siege gunner, chibi proportions, facing right, about 52x56 px single image (match the body height of captain.png and sellsword.png), anchor at bottom-center between the feet. Make it clearly different from archer_fire.png: brass-and-iron shoulder-mounted long cannon resting on the shoulder instead of held at the hip, a leather cap with a single monocle lens instead of goggles, grey-white hair, worn brown leather coat with brass buckles, a small ammo pouch on the belt. Neutral palette of brass, dull iron grey and brown leather, top-left light. Overwrite archer_neutral.png and keep the same canvas size used by the battle sheets. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 공성포병, 오른쪽, 약 52x56, 발밑 가운데. 대포를 어깨에 메고 외눈 렌즈 가죽모자로 바꿔 화염 포병과 구분, 키는 대장·용병에 맞춤. 놋쇠·쇠 회색·갈색 가죽.

**7. [보류] 종말의 파동 카드: 보라+금빛이라 어둠·성광 카드처럼 보임** (보통, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/마법_함정/n_nova.png`
- 문제: 검보라 구체와 금빛 번개는 어둠(보라)·성광(금빛) 카드의 대표 색이라 무속성 카드로 읽히지 않고, 빛살이 여러 단계로 부드럽게 퍼져 다른 카드보다 흐릿한 글로우 느낌이다.
- 함께 본 지적 — 가독성·개성: 금빛 번개와 보라 구체 조합이 06_성광의 심판(l_judgement)과 07_어둠 카드 색을 그대로 섞어, 무속성 카드인데 속성 카드처럼 보인다.
- 함께 본 지적 — 그림 품질: 가운데 구체 주변 빛이 2x 픽셀 위에 여러 밝기로 촘촘히 번져 흐림·그라데이션 느낌이 나고, 번개 가지 끝도 낱픽셀이 흩어져 있다. 다른 2장(n_elixir, n_scroll)보다 도트 느낌이 약하다.
- 크기 144x180, 배치 한 장, 기준점 화면 가운데
- 맞출 파일: `art_catalog/09_무속성/마법_함정/n_scroll.png`, `art_catalog/06_성광/마법_함정_지형/l_ray.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the spell card art n_nova.png (Doom Wave), 144x180 px single image, full-bleed card illustration. A colourless shockwave: a pale white-grey core sphere in the centre with three hard-edged concentric shock rings expanding outward, cracked stone debris flying out, dust streaks radiating to the edges. Neutral palette only: white, pale silver, cool grey and charcoal background, with a tiny touch of warm parchment yellow in the debris to tie it to n_scroll.png. No purple, no gold lightning. Rings and rays must be drawn with stepped hard-edged bands (3-4 flat tones), not soft glow. Overwrite n_nova.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 144x180 카드. 가운데 흰회색 구체+딱딱한 동심 충격파 고리 3개, 돌 파편과 먼지 줄기. 흰·은·회색만, 보라·금빛 금지, 글로우 대신 계단식 단색 띠.

**8. [보류] 떠돌이 용병: 주인공 카인과 헷갈림** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/sellsword.png`
- 문제: 검은 머리·어두운 코트·붉은 목도리·한손검 조합이 주인공 카인과 같아, 카인 바로 옆 칸에 서면 어느 쪽이 영웅인지 한눈에 갈리지 않는다. 몸도 어두워 바닥에 묻힌다.
- 크기 60x55 (스탠딩), 시트 360x92 / 1280x384, 배치 스탠딩 한 장 + 전투 기본 3칸x1줄(칸 120x92) + 모션 8칸x4줄(칸 160x96), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/captain.png`, `art_catalog/01_주인공`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw 'sellsword.png': a wandering mercenary swordsman, chibi proportions like the other unit sprites, facing right, 60x55 px. Make him clearly different from the dark-haired red-scarfed main hero: sandy-brown messy hair tied with an olive bandana, a stubble jaw, a patched olive-green travelling cloak over a tan gambeson and brown leather bracers, a coin pouch and a rolled bedroll on the hip, holding a notched broad sword with a plain cross guard resting on the shoulder. No red scarf, no black coat. Mid-value colours so the figure stands out on a dark grey stone floor. Sword slash effect in white-silver. Match 'captain.png' for head size, outline and shading. Also redraw the matching battle sheets with the same design: base sheet 360x92 (3 frames of 120x92 in one row: idle, idle-breath, attack with effect) and motion sheet 1280x384 (8 columns x 4 rows, cells 160x96, same frame order and timing as the current file), character anchored bottom-centre of each cell, feet on the same baseline in every frame. Replace art_catalog/09_무속성/생물_토큰_스탠딩/sellsword.png, 생물_토큰_전투모션/sellsword.png and 생물_토큰_전투모션/sellsword_moves.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 떠돌이 용병 검사(오른쪽 향함, 60x55). 주인공과 구분되게 모래빛 갈색 머리+올리브 두건, 수염 자국, 기운 올리브 망토, 황갈색 누비옷, 돈주머니·침낭, 이 빠진 넓은 검을 어깨에. 붉은 목도리·검은 코트 금지. 전투 시트 2장도 같은 디자인.

**9. [보류] 잿빛 사냥매 공격 칸: 파란 줄기가 냉기 속성처럼 보임** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/생물_토큰_전투모션/griffin_neutral.png`
- 문제: 공격 프레임의 할퀴기 효과가 하늘색 줄이라 냉기 유닛으로 오해되고, 같은 폴더 다른 유닛의 효과(금빛·흰색 초승달)와도 색이 다르다. 몸도 밝기 102로 폴더에서 가장 밝고 깃털 점이 잘아 다른 유닛보다 흐릿하다.
- 크기 360x92 (모션 griffin_neutral_moves.png 1280x384도 같은 효과 색), 배치 기본: 3칸x1줄, 칸 120x92 / 모션: 8칸x4줄, 칸 160x96, 기준점 각 칸 발밑(발톱) 가운데, 기존 위치 유지
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_전투모션/sellsword.png`, `art_catalog/09_무속성/생물_토큰_전투모션/captain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Fix the attack frames of the neutral ash hawk battle sheets griffin_neutral.png (360x92, 3 cells of 120x92: idle, idle alt, attack) and griffin_neutral_moves.png (1280x384, 8 columns x 4 rows, cells 160x96, same frame order as now). Hawk faces right. Replace the pale blue claw streaks with three short hard-edged white-to-silver talon slash arcs, the same colour family as the crescent slash in sellsword.png. Also slightly deepen the body: ash grey feathers with 4 clear tone steps, darker wingtip bars, cream belly, top-left highlight, fewer single-pixel speckles so the wing shapes read as clean clusters. Keep each frame at its current position, anchored at the talons, bottom-center of the cell. Overwrite both files. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 사냥매 기본(3칸 120x92)·모션(8x4, 칸 160x96)의 공격 효과를 하늘색→흰·은색 발톱 베기로 바꿈(용병 효과와 같은 색). 깃털 잔점 줄이고 4단계 회색으로 정리, 위치 유지.

**10. [보류] 잿빛 사냥매: 공격 궤적이 하늘색이라 냉기처럼 보임** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/09_무속성/생물_토큰_전투모션/griffin_neutral_moves.png`
- 문제: 매 디자인 자체는 성광 그리핀과 색이 갈려 잘 읽히지만, 공격 프레임의 할퀴기 궤적이 옅은 하늘색이라 냉기 공격처럼 보인다.
- 크기 1280x384 (+ 기본 시트 360x92), 배치 모션 8칸x4줄(칸 160x96) + 전투 기본 3칸x1줄(칸 120x92), 기준점 발밑 가운데(발톱 아래 기준)
- 맞출 파일: `art_catalog/09_무속성/생물_토큰_스탠딩/griffin_neutral.png`, `art_catalog/09_무속성/생물_토큰_전투모션/captain_moves.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Edit only the attack effect frames of the grey hunting hawk 'griffin_neutral_moves.png' (1280x384, 8 columns x 4 rows, cells 160x96) and the third frame of 'griffin_neutral.png' (360x92, 3 cells of 120x92): keep the hawk body, pose, position and frame order exactly as they are, and recolour the three claw-slash streaks from light blue to plain white with silver-grey edges and a single ash-grey trailing pixel row, so the attack reads as colourless rather than ice. Hawk faces right, anchored bottom-centre of each cell. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 잿빛 사냥매 모션 시트(8x4, 칸 160x96)와 기본 시트 셋째 칸에서 매는 그대로 두고, 할퀴기 궤적 색만 하늘색에서 흰색+은회색 가장자리로 바꿈.

### 10_장비 — 6.6점
그림 품질 6.3 · 통일감 7.3 · 가독성·개성 6.3
- 그림 품질: 기본은 탄탄하다. 외곽선은 모두 1px #080911이고, 반투명·안티에일리어싱 픽셀은 0개이며, 96x96 칸(7칸x6줄)과 바닥 80x28 칸(6칸x3줄)도 어긋남 없이 정렬돼 있다. 문제는 날개와 왕관 안쪽이다. 안쪽 픽셀의 56~66%가 상하좌우 이웃과 색이 다른 '외톨이 점'이고, 한 칸에 37~53색을 쓴다. 손으로 찍은 덩어리가 아니라 축소한 그림처럼 자글자글하고, 기본 단계 왕관(특히 대지·어둠)과 어둠 날개는 형태가 뭉개진다. 반면 바닥 소환진은 외톨이 점이 4%뿐인 깔끔한 평면 도트라 밀도 차가 크고, 전설 단계 금테는 2단계 띠 같은 명암에 테두리 밖으로 튄 점까지 있다. 덧붙여 폴더 맨 위의 gear_spritesheet_576x576.png와 wings_spritesheet_576x288.png는 README에도 없고 코드 어디서도 쓰이지 않는 옛 미리보기 시트로 보인다.
- 통일감: 날개와 왕관은 6속성 × 3단계 모두 같은 손맛(1px #080911 외곽선, 비슷한 디테일 밀도, 같은 크기 규칙)으로 맞춰져 있고, 6명 아틀라스는 같은 그림을 머리 위치에 맞춰 옮긴 것이라 영웅 사이 통일감도 좋다. 어긋나는 것은 바닥 소환진이다. 넓고 평평한 면에 색 단계가 적고, 1·2단계 테두리가 밝은 은백색이라 어두운 판타지 색감에서 혼자 튀고, 캐릭터보다 먼저 눈에 들어온다. 또 1단계 왕관끼리 단계 표현이 맞지 않는다(성광만 금색에 후광이 있어 전설처럼 보이고, 어둠·대지는 거의 검정·흙색이라 묻힌다). 참고로 gear_spritesheet_576x576.png·wings_spritesheet_576x288.png는 README에도 런타임에도 없는 미리보기용 시트라 평가에서 뺐다. 몸체 외곽선(#16101E)이 장비 외곽선(#080911)보다 조금 밝은 차이도 있지만 이건 01_주인공 쪽 문제다.
- 가독성·개성: 왕관은 속성마다 실루엣(불꽃·얼음 가시·후광·뿔)이 달라 전투 크기에서도 잘 읽히고, 전설 단계 금 장식은 확실히 눈에 띈다. 그러나 날개는 6속성이 같은 깃털 모양을 색만 바꾼 것이라 개성이 약하고, 어둠 날개·왕관은 검은 판과 녹스 위에서 거의 사라지며, 바닥 소환진은 속성 색이 1px 선뿐이라 실제 화면에서 회색(전설은 금색) 원판으로만 보인다. 폴더 안 gear_spritesheet_576x576.png·wings_spritesheet_576x288.png는 README와 코드 어디에도 쓰이지 않는 미리보기 시트다.

**1. [보류] 기본 단계 왕관 6종(2번째 줄): 너무 작고 뭉개져 형태가 안 읽힘** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/10_장비/날개_왕관_아틀라스/kain.png`
- 문제: 2번째 줄(기본 왕관)은 약 24x13px 안에 잡음 같은 점이 가득해서, 대지(갈색·초록 덩어리)와 어둠(검보라 덩어리)은 왕관으로 보이지 않는다. 성광 왕관은 고리가 막대 위에 떠 있어 '램프'처럼 보인다. 나머지 5개 아틀라스(chloe·erin·nox·roan·sera)의 같은 줄도 똑같다.
- 함께 본 지적 — 그림 품질: 어둠 날개(1·3·5번째 줄의 6번째 칸)는 안쪽 색이 외곽선 #080911과 거의 같은 검남색이라 깃털 형태가 사라지고 자글거리는 점만 남는다. 어두운 전투 배경 위에서는 실루엣까지 묻힌다. 6개 아틀라스가 모두 같다.
- 함께 본 지적 — 그림 품질: 전설 날개는 한 칸에 53색을 쓰고, 안쪽 픽셀의 64%가 외톨이 점이다. 깃털 결 대신 잡음처럼 보이고, 어깨 쪽 금장식은 형태 없는 갈색 얼룩이 된다. 좌우 폭이 84px까지 커서 칸 가장자리와의 여백도 4px뿐이다.
- 함께 본 지적 — 그림 품질: 기본 날개는 안쪽 픽셀의 66%가 외톨이 점이고 칸마다 37~45색을 쓴다. 대지 날개는 초록과 갈색 점이 섞여 이끼처럼 보이고, 무속성 날개는 회색 모래처럼 보인다. 바닥 소환진의 깔끔한 덩어리 도트와 나란히 놓으면 밀도 차가 바로 드러난다.
- 함께 본 지적 — 그림 품질: 고급과 전설 왕관도 안쪽의 약 60%가 외톨이 점이라 금속 면이 모래처럼 보인다. 전설 단계의 무속성과 대지 왕관은 둘 다 흐린 금갈색 덩어리라 서로 구분이 안 되고, 대지 왕관은 고급 단계에서도 초록 점이 흩어져 곰팡이처럼 보인다.
- 함께 본 지적 — 통일감: 2번째 줄(기본 왕관) 가운데 성광 왕관만 밝은 금색에 후광까지 달려 있어 3단계 전설 왕관과 겹쳐 보인다. 반대로 어둠 왕관은 거의 검정, 대지 왕관은 탁한 흙색이라 머리카락에 묻힌다. 같은 단계 안에서 밝기·크기·장식 수준이 들쭉날쭉해 단계 규칙이 무너진다. 6명 아틀라스 모두 같은 그림을 위치만 옮겨 넣었으므로 6개 파일을 함께 고쳐야 한다.
- 함께 본 지적 — 통일감: 줄 0(기본)과 줄 2(고급) 날개는 크기가 몇 px 다를 뿐 깃 개수·모양이 거의 같아서, 단계가 올라도 보상감이 약하다. 3단계 전설은 금장식과 폭이 확실히 달라서 1→2단계만 단계 규칙이 약하다.
- 크기 672x576 (칸 96x96, 왕관 그림 약 26x16), 배치 7칸x6줄, 칸 96x96. 고칠 곳: 2번째 줄(y 96~191)의 1~6칸, 순서 무속성·화염·냉기·대지·성광·어둠, 기준점 칸 기준 가로 가운데(x 47), 왕관 밑변 y 39. 7번째 칸 몸 그림의 머리 위에 얹히는 자리
- 맞출 파일: `art_catalog/10_장비/날개_왕관_아틀라스/kain.png (3번째 줄 고급 왕관 / 6번째 줄 전설 왕관)`, `art_catalog/10_장비/날개_왕관_아틀라스/chloe.png`, `art_catalog/10_장비/날개_왕관_아틀라스/erin.png`, `art_catalog/10_장비/날개_왕관_아틀라스/nox.png`, `art_catalog/10_장비/날개_왕관_아틀라스/roan.png`, `art_catalog/10_장비/날개_왕관_아틀라스/sera.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the six basic-tier crowns (simple circlets, front view, slightly seen from above) in row 2 (y 96-191) of a 672x576 hero gear atlas made of 96x96 cells (7 columns x 6 rows). Order, columns 1-6: neutral grey iron circlet with three blunt points; fire circlet of dark bronze with three small orange flame tips; ice circlet of pale blue crystal spikes; earth circlet of brown wood twigs with two green leaf buds; light circlet of pale gold with a small round halo resting directly on the centre point (no stem); dark circlet of black iron with three curved horn spikes and a tiny violet gem. Each crown about 26x16 px, centred at x 47 of its cell, bottom edge on y 39, lit from the upper left. Draw the band and points as clear 2-3 px clusters with one highlight row and one shadow row, no single-pixel speckle, the same overall colour count as the existing file (do not reduce it). Keep every other cell untouched. Match the higher-tier crowns in rows 4 and 6 of kain.png so the three tiers read as a clear upgrade. Fix file: kain.png, then repeat the same crowns at each atlas's existing crown position in chloe.png, erin.png, nox.png, roan.png and sera.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 96x96 칸 아틀라스의 2번째 줄 기본 왕관 6개(무속성·화염·냉기·대지·성광·어둠)를 약 26x16px로 다시 그린다. 칸 가로 가운데, 밑변 y 39, 왼쪽 위 빛. 2~3px 덩어리로 찍고 왕관당 5색 이하, 외톨이 점은 쓰지 않는다. 성광 왕관 고리는 막대 없이 가운데 뾰족한 곳에 바로 얹는다. kain을 고친 뒤 나머지 5개 아틀라스에도 같은 자리로 넣는다.

**2. [보류] 바닥 소환진: 평평하고 밝은 은백색 테두리가 날개·왕관·몸체 그림체와 어긋남** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/10_장비/바닥_소환진/floor.png`
- 문제: 칸이 80x28인데 넓은 단색 면이 많고 색 단계가 적어서, 디테일이 촘촘한 날개·왕관·몸체 옆에 두면 혼자 단순한 벡터 그림처럼 보인다. 1단계 회청색·2단계 거의 흰색 테두리는 장면에서 가장 밝은 부분이 되어 '흑요석 룬 바닥'이라는 설정과도, 다크 판타지 색감과도 맞지 않고 캐릭터보다 먼저 눈에 띈다.
- 함께 본 지적 — 가독성·개성: 속성은 가운데 검은 판 위 1px 룬 선으로만 나타나서, 실제 전투 크기에선 모두 회색(전설은 모두 금색) 타원으로 보인다. 무속성(흰 선)과 성광(연노랑 선), 고급 단계의 무속성·냉기(둘 다 흰빛)가 특히 구분되지 않는다.
- 함께 본 지적 — 그림 품질: 세 단계 모두 테두리가 밝은 윗면과 어두운 아랫면, 이렇게 2개의 넓은 단색 띠로 반씩 나뉘어 있어 플라스틱처럼 납작하다(전설 금테는 #fff0a4 한 색이 넓게 깔림). 전설 단계는 외곽선 밖에 반짝이 한 점짜리가 떠 있어 찌꺼기 픽셀로 보인다. 날개·왕관(외톨이 점 60%대)과 렌더 방식이 정반대라 같은 캐릭터 밑에 놓이면 이질적이다.
- 크기 480x84, 배치 6칸x3줄, 칸 80x28 (가로: 무속성·화염·냉기·대지·성광·어둠, 세로: 기본·고급·전설), 기준점 칸 가운데, 발 기준선은 칸 위에서 18px (게임에서 x-40, feet-18에 그림)
- 맞출 파일: `art_catalog/10_장비/날개_왕관_아틀라스/kain.png`, `art_catalog/10_장비/날개_왕관_아틀라스/sera.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw floor.png: a summoning-circle floor emblem seen from a low three-quarter top view, a flat ellipse lying on the ground under a chibi hero. Sheet 480x84, 6 columns x 3 rows, each cell 80x28, ellipse centred in its cell, the hero's feet line is 18 px from the top of the cell. Columns left to right are elements neutral, fire, ice, earth, holy, dark; rows top to bottom are tiers basic, advanced, legendary. The base is dark obsidian stone (near-black blue-violet, 4-5 shading steps, top-left light: a thin cool rim highlight on the upper-left edge and a darker shade on the lower-right), never pale silver or white. Element colour lives only in the inner rune ring and glyph lines: neutral grey-white, fire orange-red, ice cyan-blue, earth green, holy warm gold, dark violet. Tier shown by the rim trim: basic = plain dark stone with a dim element-coloured rune ring; advanced = a thin cold-iron trim and brighter rune ring with small glyph marks; legendary = a narrow dull antique-gold trim (not a wide bright yellow band) plus a few tiny glowing rune sparks. Keep the brightest pixels inside the rune ring so the emblem never outshines the hero standing on it. Match the detail density, chipped stone texture and outline of the wings and crowns in kain.png and sera.png. Replaces art_catalog/10_장비/바닥_소환진/floor.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 480x84, 80x28 칸 6x3(속성 × 단계). 받침은 어두운 흑요석 돌(명암 4~5단계(전체 색 수는 기존 파일 수준 유지), 왼쪽 위 빛)로, 은백색은 쓰지 않는다. 속성 색은 안쪽 룬 고리에만 넣는다. 단계는 테두리로 구분한다(기본: 맨돌, 고급: 얇은 무쇠, 전설: 좁고 탁한 고금색). 가장 밝은 픽셀은 룬 고리 안에만 두어 캐릭터보다 튀지 않게 하고, 날개·왕관과 같은 디테일 밀도로 그린다.

**3. [보류] 어둠 날개·왕관: 검은 판과 어두운 주인공 위에서 사라짐** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/10_장비/날개_왕관_아틀라스/(6개 모두) kain.png 외 5장 — 어둠 칸(6번째 칸, x 480~575)`
- 문제: 어둠 날개와 왕관이 거의 검은 남색 한 덩어리라 실제 전투 칸(어두운 돌판·용암 판)에서 윤곽이 안 보이고, 녹스(어두운 로브)에 끼우면 날개와 왕관이 아예 묻힌다. 기본 단계 어둠 왕관은 얼룩 몇 점으로만 보여 왕관인지 알 수 없다.
- 크기 칸 96x96, 날개는 기본 약 64x23 / 고급 약 66x25 / 전설 약 84x30, 왕관은 기본 약 22x12 / 고급 27x15 / 전설 29x17, 배치 한 장 672x576 / 7칸x6줄, 칸 96x96. 줄 0·2·4 = 기본·고급·전설 날개, 줄 1·3·5 = 같은 단계 왕관. 칸 순서 무속성·화염·냉기·대지·성광·어둠, 7번째 칸(줄 0) = 몸. 고칠 칸: 6번째 칸(어둠)의 줄 0~5 여섯 칸, 기준점 몸 기준점 = 칸 안 x46, 발밑 y86. 날개 붙는 자리 = 등(칸 x46, y약 52), 왕관 아랫변 = y39에 맞춤(지금 자리 그대로)
- 맞출 파일: `art_catalog/10_장비/날개_왕관_아틀라스/kain.png (같은 줄의 화염·냉기 칸 크기와 자리)`, `art_catalog/10_장비/날개_왕관_아틀라스/nox.png`, `art_catalog/10_장비/바닥_소환진/floor.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the DARK element column (6th column, cells x=480..575) of a hero gear atlas 672x576 made of 96x96 cells, 7 columns x 6 rows; rows 0/2/4 are back wings for tiers basic/advanced/legendary, rows 1/3/5 are crowns for the same tiers; keep every other cell untouched. Wings: a pair of spread demonic wings seen from the front, symmetric left and right of the spine at cell x=46, y~52, sizes basic ~64x23, advanced ~66x25, legendary ~84x30 px, same footprint as the fire and ice wings in the same rows. Give them a clearly different silhouette from feathered wings: bat-like membrane wings with 3-4 bony finger spars and ragged, torn trailing edges. Colour: deep violet-black body (#1a1030 to #3a2160) but with a bright violet rim light along the top edge and spars (#8a5cff, #c9a6ff highlight, light from the upper left) so the shape stays readable on a near-black stone floor; advanced tier adds a thin silver bone trim and 2-3 glowing violet runes on the membrane; legendary adds gold-trimmed spars, a glowing amethyst at each wing root and wisps of purple smoke at the tips. Crowns (sit on the head, bottom edge on cell y=39, centred on x=46): basic ~22x12 a jagged black iron circlet with three thorn spikes and ONE bright violet gem in the centre plus a 1px lilac highlight along the band; advanced ~27x15 five curved horn spikes with silver rim and violet gem; legendary ~29x17 tall horned crown, gold edging, large glowing amethyst and two smaller gems. Every dark piece must keep a lit edge of #8a5cff or lighter on at least its top outline. Files to replace: the dark column in kain.png, sera.png, nox.png, roan.png, erin.png, chloe.png (same pieces, same cell positions). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 어둠 칸 6개(날개 3단계·왕관 3단계)를 다시 그린다. 날개는 깃털 대신 박쥐형 막날개(뼈대 3~4개, 찢긴 끝)로 실루엣부터 다르게, 몸통은 검보라지만 윗변·뼈대에 밝은 보라 테두리 빛(#8a5cff~#c9a6ff)을 넣어 검은 판 위에서도 보이게. 고급은 은 뼈대·보라 룬, 전설은 금 뼈대·자수정·보라 연기. 왕관은 기본도 가운데 밝은 보라 보석 1개와 연보라 띠 하이라이트를 넣어 얼룩이 아니라 왕관으로 읽히게. 크기·자리는 지금과 같게, 6개 아틀라스 모두 적용.

**4. [보류] 어둠 1·2단계 날개: 거의 검정이라 다른 속성 날개와 명도 규칙이 다름** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/10_장비/날개_왕관_아틀라스/nox.png`
- 문제: 1단계 어둠 날개(줄 0 칸 5)는 남색에 가까운 검정 덩어리라서 다른 5속성 기본 날개처럼 중간 톤과 하이라이트가 없다. 녹스의 어두운 로브·후드와 겹치면 실루엣이 사라지고, 같은 줄의 다른 날개보다 한 단계 덜 그린 것처럼 보인다. 2단계(줄 2 칸 5)도 어둡고, 3단계에서 갑자기 선명한 보라로 바뀐다.
- 크기 672x576 중 줄 0·2의 칸 5 (각 96x96, 날개 폭 약 64~70px), 배치 7칸x6줄, 칸 96x96. 고칠 곳은 줄 0 칸 5(기본 어둠 날개), 줄 2 칸 5(고급 어둠 날개), 기준점 발밑 가운데(x46, y86) 기준 칸. 날개 위치·폭은 같은 줄 다른 속성 날개와 똑같이
- 맞출 파일: `art_catalog/10_장비/날개_왕관_아틀라스/nox.png`, `art_catalog/10_장비/날개_왕관_아틀라스/kain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the dark-element back wings for the basic tier (row 0, column 5) and the advanced tier (row 2, column 5) of the hero gear atlas, a 672x576 sheet of 96x96 cells, 7 columns x 6 rows, hero feet at x46, y86. A pair of small feathered wings seen from behind the hero, spreading left and right at shoulder height, exactly the same position, span and silhouette as the other elements' wings in the same row (basic about 64 px span, advanced about 70 px). Colour: a deep violet ramp, not near-black: darkest violet-black, dark violet, mid violet, muted lilac highlight on the upper-left feather edges (top-left light), so the value range matches the fire, ice and earth wings in the same row. Advanced tier adds a few slightly brighter violet feather tips and one small amethyst glint at the wing joint, still clearly simpler than the legendary dark wings in row 4. The wings must stay readable against a dark hooded robe. Fix the same cells in all six hero atlases (nox.png, kain.png, sera.png, roan.png, erin.png, chloe.png) at each one's existing offset. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 어둠 날개 기본(줄0 칸5)·고급(줄2 칸5)을 검정 덩어리에서 보라 명암 4~5단계(전체 색 수는 기존 파일 수준 유지)(검보라→보라→중간 보라→라일락 하이라이트, 왼쪽 위 빛)로 바꾼다. 다른 속성 날개와 명도 폭을 맞추고, 위치·폭·실루엣은 같은 줄과 똑같이 둔다. 고급에는 깃 끝과 자수정 반짝임을 조금 더한다. 6명 아틀라스 모두 고친다.

**5. [보류] 날개: 6속성이 같은 깃털 모양을 색만 바꾼 것이라 개성이 약함** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/10_장비/날개_왕관_아틀라스/(6개 모두) kain.png 외 5장 — 화염·냉기·대지·성광 날개 칸(줄 0·2·4, 칸 2~5)`
- 문제: 날개는 단계마다 실루엣이 완전히 같고 색만 다르다. 화염 날개에 불꽃이, 냉기 날개에 얼음 결정이, 대지 날개에 잎이 없어 색을 못 가리는 순간(작은 화면, 비슷한 색 배경) 속성이 안 읽히고, 꾸미기 상품으로서 갖고 싶은 개성이 부족하다(왕관은 속성마다 모양이 달라 잘 읽힘).
- 크기 칸 96x96, 날개 기본 약 64x23 / 고급 약 70x25 / 전설 약 84x30, 배치 한 장 672x576 / 7칸x6줄, 칸 96x96. 줄 0·2·4 = 기본·고급·전설 날개, 줄 1·3·5 = 같은 단계 왕관. 칸 순서 무속성·화염·냉기·대지·성광·어둠, 7번째 칸(줄 0) = 몸. 고칠 칸: 줄 0·2·4의 2~5번째 칸(화염·냉기·대지·성광) 12칸, 기준점 등 가운데(칸 x46, y약 52) 좌우 대칭, 발밑 y86 기준은 그대로
- 맞출 파일: `art_catalog/10_장비/날개_왕관_아틀라스/kain.png (같은 줄 무속성 날개 크기와 자리)`, `art_catalog/10_장비/날개_왕관_아틀라스/kain.png (왕관 줄의 속성별 모양: 불꽃·얼음 가시·후광)`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the back-wing cells for four elements in a hero gear atlas 672x576 of 96x96 cells, 7 columns x 6 rows: rows 0/2/4 = wings for tiers basic/advanced/legendary; columns 1..4 (x=96..479) = fire, ice, earth, holy. Leave the neutral column (feathered grey wings), the dark column, all crown rows and the body cell unchanged. Each wing pair is front-facing, symmetric about the spine at cell x=46, y~52, behind a chibi hero, with the same footprint as the neutral wings in the same row (basic ~64x23, advanced ~70x25, legendary ~84x30 px). Give each element its own silhouette so it reads even in greyscale: fire = wings made of layered flame tongues, tips flicking upward, red-orange-yellow with a bright yellow core near the root; ice = angular faceted crystal shards fanning out, pale cyan to white with hard blue facet shadows, no soft feathers; earth = overlapping broad leaves and vines with a few small flowers, leaf green with moss-brown stems; holy = long smooth swan feathers in warm white and gold with a thin gold halo arc behind them and 2-3 star sparkles. Light from the upper left. Advanced tier keeps the same shape with a silver trim band at the wing root; legendary adds a gold trim band, a gem of the element colour at each root and a larger, more elaborate outline. Files to replace: these 12 cells in kain.png, sera.png, nox.png, roan.png, erin.png, chloe.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 화염·냉기·대지·성광 날개 12칸(3단계×4속성)을 다시 그린다. 화염은 불꽃 혀가 겹친 날개, 냉기는 각진 얼음 결정 조각, 대지는 잎·덩굴·작은 꽃, 성광은 긴 백금 깃털+뒤쪽 금 후광 호와 별빛. 흑백으로 봐도 구분되는 실루엣. 고급은 날개 뿌리에 은 띠, 전설은 금 띠+속성 보석. 크기·자리는 무속성 날개와 같게, 6개 아틀라스 모두.

**6. [보류] 기본·고급 무속성/대지 왕관: 어두운 머리 위에서 흙덩이처럼 보임** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/10_장비/날개_왕관_아틀라스/(6개 모두) kain.png 외 5장 — 무속성·대지 왕관 칸(줄 1·3, 칸 1과 4)`
- 문제: 기본 무속성 왕관은 어두운 회색이라 카인·녹스의 검은 머리와 붙어 안 보이고, 대지 왕관(기본·고급)은 탁한 올리브 덩어리라 잎 관이 아니라 흙덩이로 읽힌다.
- 크기 기본 약 22x12, 고급 약 27x15, 배치 한 장 672x576 / 7칸x6줄, 칸 96x96. 줄 0·2·4 = 기본·고급·전설 날개, 줄 1·3·5 = 같은 단계 왕관. 칸 순서 무속성·화염·냉기·대지·성광·어둠, 7번째 칸(줄 0) = 몸. 고칠 칸: 줄 1과 줄 3의 1번째 칸(무속성)·4번째 칸(대지) 4칸, 기준점 왕관 아랫변 칸 y39, 가로 가운데 x46(지금 자리)
- 맞출 파일: `art_catalog/10_장비/날개_왕관_아틀라스/kain.png (같은 줄 냉기·화염 왕관 크기)`, `art_catalog/10_장비/날개_왕관_아틀라스/kain.png (줄 5 전설 대지 왕관의 초록 보석)`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw four crown cells in a hero gear atlas 672x576 of 96x96 cells, 7 columns x 6 rows (rows 1/3/5 = crowns for tiers basic/advanced/legendary; column 0 = neutral at x=0..95, column 3 = earth at x=288..383). Cells to redraw: row 1 and row 3 of column 0 and column 3. Each crown is front-facing, worn on a chibi hero's head, bottom edge on cell y=39, centred on x=46; basic ~22x12 px, advanced ~27x15 px, same footprint as the ice and fire crowns in the same row. Neutral basic: a plain steel circlet with three short points, mid-to-light grey (#9a9aa8 band, #d8d8e0 top highlight) so it separates from black hair; neutral advanced: polished silver crown with five points and one small clear crystal. Earth basic: a ring of 5-6 bright leaf-green leaves (#3f8a3a, #7cc95a highlight) on a thin brown twig band with one tiny pink or white flower; earth advanced: taller laurel of pointed leaves on a silver band with a small emerald in the centre. Leaves must be individually readable at 1x, no muddy olive mass. Light from the upper left. Files to replace: these four cells in kain.png, sera.png, nox.png, roan.png, erin.png, chloe.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 무속성·대지 왕관의 기본·고급 4칸을 다시 그린다. 무속성 기본은 밝은 회색 강철 서클릿(검은 머리와 분리), 고급은 은빛 다섯 뾰족+작은 수정. 대지 기본은 밝은 초록 잎 5~6장+가는 갈색 띠+작은 꽃, 고급은 은 띠 월계관+에메랄드. 잎이 한 장씩 보이게, 탁한 올리브 덩어리 금지. 크기·자리는 같은 줄 왕관과 같게.

**7. [보류] 기본↔고급 날개 차이가 작아 300G 강화가 눈에 안 띔** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/10_장비/날개_왕관_아틀라스/(6개 모두) kain.png 외 5장 — 고급 날개 줄(줄 2)`
- 문제: 고급 날개는 기본보다 몇 px 크고 약간 밝을 뿐 모양이 같아 전투 크기에서 거의 구분되지 않는다. 전설(금 테두리)은 확실히 다르지만, 고급 단계의 보상감이 약하다.
- 크기 고급 날개 약 70x25 (기본 64x23, 전설 84x30 사이), 배치 한 장 672x576 / 7칸x6줄, 칸 96x96. 줄 0·2·4 = 기본·고급·전설 날개, 줄 1·3·5 = 같은 단계 왕관. 칸 순서 무속성·화염·냉기·대지·성광·어둠, 7번째 칸(줄 0) = 몸. 고칠 칸: 줄 2의 6칸(무속성~어둠), 기준점 등 가운데(칸 x46, y약 52), 지금 자리
- 맞출 파일: `art_catalog/10_장비/날개_왕관_아틀라스/kain.png (줄 0 기본 날개, 줄 4 전설 날개)`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw row 2 (advanced-tier back wings, y=192..287) of a hero gear atlas 672x576 made of 96x96 cells, 7 columns x 6 rows; six cells, columns = neutral, fire, ice, earth, holy, dark. Keep each element's colours and the base wing shape of the basic row 0 in the same column, but make the advanced tier clearly richer at 1x: span about 74x27 px (between basic ~64x23 and legendary ~84x30), one extra outer row of longer feathers or spikes, a 2px polished silver trim band along the wing root and leading edge, and one small white sparkle pixel cluster on each wing. It must sit visibly between basic (plain) and legendary (gold trim, gems) in a three-step upgrade. Wings are front-facing and symmetric about the spine at cell x=46, y~52, behind a chibi hero. Light from the upper left. Files to replace: row 2 in kain.png, sera.png, nox.png, roan.png, erin.png, chloe.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 고급 날개 줄 6칸을 다시 그린다. 속성 색과 기본 모양은 유지하되 약 74x27로 키우고, 바깥 깃(가시) 한 줄 추가, 날개 뿌리·앞변에 2px 은 테두리, 날개마다 흰 반짝임 점. 기본(맨) → 고급(은) → 전설(금·보석)이 1배 크기에서 한눈에 구분되게.

### 11_스킬_전투이펙트 — 7.2점
그림 품질 7.6 · 통일감 7.3 · 가독성·개성 6.8
- 그림 품질: 42개 모두 1px #080911 외곽선과 딱딱한 픽셀이 지켜지고 시트 칸 폭도 코드(fxSprites.ts)와 정확히 맞아 기술적 완성도는 높다. 다만 eclipse_greatsword의 무지개 띠 그라데이션, great_wave의 평평한 큰 면, ward_dome의 체크 디더, ward/ice 오버레이의 반투명 알파, 몇몇 칸 가장자리 잘림(roan_banner·puff·shadow_bolt)이 완성도를 깎는다.
- 통일감: 42개 중 대부분은 1px #080911 외곽선, 5~8색, 칸당 32~64px 덩어리로 같은 손맛이라 묶였을 때 잘 어울린다(blast/soul_blast, puff/soul_puff, wave/great_wave, burn_loop/poison_loop처럼 짝도 잘 맞음). 다만 eclipse_greatsword가 평평한 무지개 띠 그림이라 혼자 붕 뜨고, 보호막(ward.png 육각 그물 vs ward_dome.png 흰 유리)과 얼음(ice.png 반투명 vs ice_crystal_burst 불투명)이 같은 대상을 두 가지 그림체로 그리고 있다. ice_meteor의 바둑판 디더 꼬리와 대지 속박의 갈색 나무(roots/root) vs 초록 덩굴(root_vines/root_snare_burst/briar_mine) 갈림도 통일감을 깎는다.
- 가독성·개성: 화염(blast·burn_loop·flame_slash·kain_issen)·대지(뿌리류)·물(wave·great_wave) 이펙트는 실루엣이 크고 색이 분명해 작은 전투 칸에서도 잘 읽힌다. 하지만 성광 빛기둥(star_pillar)은 보라, 어둠 혼불(soul_blast·soul_puff)은 하늘색, 무속성 충격파(nova_ring)는 보라라서 속성 색 규칙이 뒤섞이고, 혼불은 냉기 이펙트와 헷갈린다. 빙결·보호막 오버레이는 유닛 몸을 너무 가려 어떤 유닛이 걸렸는지 알아보기 어렵다.

**1. [보류] 일식 대검 참격: 초승달이 무지개 띠 그라데이션** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/eclipse_greatsword.png`
- 문제: 192x64 큰 칸에 보라·하늘·연보라·금색 띠가 바깥선과 평행하게 6~7겹 깔려 있어 사실상 계단식 그라데이션이다. 색 단계 4~5 규칙을 넘고 끝부분이 1px 실처럼 가늘어져 다른 이펙트보다 밀도가 떨어져 보인다.
- 함께 본 지적 — 통일감: 보라·연보라·하늘·주황·노랑이 같은 굵기의 평평한 띠로 나란히 깔려 있고 외곽선이 끊겨 있어, 같은 일식 계열인 eclipse_slash·eclipse_sweep(초승달 덩어리에 1px 외곽선, 왼쪽 위 밝은 테두리)과 다른 게임 그림처럼 보인다. 1152px 시트 전체에서 가장 크게 보이는 그림이라 바로 눈에 띈다.
- 크기 1152x64, 배치 6칸x1줄, 칸 192x64, 기준점 칸 가운데(왼쪽 끝이 손잡이 쪽, 오른쪽으로 휘두름)
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/eclipse_slash.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/eclipse_sweep.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/eclipse_sun.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the eclipse greatsword sweep effect: a huge crescent slash arc opening to the right (blade swings left to right), dark void core edged by a violet body and a thin gold rim, with 2-3 small star sparkles. 6-frame horizontal sheet, each cell 192x64, total 1152x64, effect centred in each cell: frame 1 small thin crescent appearing, frames 2-3 full-size arc, frame 4 arc starting to thin, frame 5 arc breaking into fragments, frame 6 a few fading sparkles. Use only one colour ramp per material: void (2 tones: #080911-adjacent near-black and deep purple), violet body (3 tones), gold rim (2 tones), no cyan stripe, no parallel rainbow bands. Keep the arc tips at least 3px thick before they end in a clean point. Match the palette and stroke weight of eclipse_slash.png, eclipse_sweep.png and eclipse_sun.png. File to replace: art_catalog/11_스킬_전투이펙트/전투이펙트_FX/eclipse_greatsword.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 일식 대검 6칸(칸 192x64) 다시 그림. 오른쪽으로 휘두르는 초승달, 검은 핵+보라 몸통 3단+금 테두리 2단만 쓰고 하늘색·무지개 띠 제거, 끝도 3px 이상 두께 유지. eclipse_slash/sweep/sun 색과 맞춤.

**2. [보류] 보호막 오버레이: ward_dome과 전혀 다른 그림(육각 그물·회청색·매우 투명)** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/상태이상_필드오버레이/ward.png`
- 문제: ward.png는 알파 26~76짜리 회청색 육각 그물에 금 장식이 붙은 방패꼴인데, 같은 보호막을 나타내는 ward_dome.png는 흰 테두리 유리 반구에 하늘색 빛줄기다. 같은 전투에서 두 보호막이 다른 물건처럼 보이고, 알파가 너무 낮아 다른 이펙트의 또렷한 도트 느낌과도 어긋난다.
- 함께 본 지적 — 그림 품질: 돔 픽셀 대부분(2206개 중 1946개)이 7가지 반투명 알파로 칠해져 있어 단단한 도트가 아니라 흐린 막처럼 보이고, 같은 보호막 이펙트 ward_dome.png와 표현 방식이 다르다.
- 함께 본 지적 — 가독성·개성: 보호막 유닛 위에 56x62 돔이 벌집 무늬로 꽉 채워져(불투명도 0.76) 유닛이 흐려지고 어두워진다. 같은 보호막인 ward_dome(흰 유리 돔)과 모양도 달라 같은 효과로 읽히지 않는다.
- 크기 56x62, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/ward_dome.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the standing ward overlay that sits over a unit on the battlefield: a tall glass shield dome, front view, 56x62 pixels, single image, anchored at bottom centre. Use the same look as frame 1 of ward_dome.png: a thick white and pale cyan rim, two or three pale cyan light streaks on the upper-left side (light from upper left), and an interior filled with a regular 1-pixel checker dither of pale cyan so the unit behind shows through, instead of a hexagon mesh. Interior pixels may use one fixed partial opacity (about 55%) like ward_dome.png; rim and outline fully opaque. Small flat oval base line at the bottom, no gold studs. Replace ward.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): ward.png를 ward_dome 1칸과 같은 흰·하늘색 유리 반구로 다시 그리기: 56x62 한 장, 발밑 가운데 기준. 육각 그물·금 장식 빼고 바둑판 디더 속(약 55% 한 단계 투명), 테두리는 불투명, 왼쪽 위 빛줄기.

**3. [보류] 빛기둥(star_pillar): 성광인데 보라·하늘색이라 어둠으로 읽힘** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/star_pillar.png`
- 문제: 세라의 '성광의 축복'과 성광 결전 기술(빛기둥 집결)에 쓰이는데, 기둥 몸통이 보라색(#b36bff 계열)이고 금색은 밑받침뿐이다. 성광 색(#ffd562 금색)이 아닌 어둠 색이 주인공이라 작은 전투 칸에서 '적의 어둠 마법'처럼 보인다.
- 크기 44x76, 배치 한 장(단일 칸), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/blast.png`, `art_catalog/11_스킬_전투이펙트/상태이상_필드오버레이/rays.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
A holy pillar of light rising straight up from the ground, seen from the front, 44x76 px, single frame. Core is a narrow white-hot beam (#ffffff to pale cream), wrapped in layered golden light (#ffd562 main, darker gold #c9962a and deep amber #694d10 for the shadow side), with a soft halo edge drawn as hard stepped pixels. Small four-point white and gold sparkles float at the sides, and a flat golden rune ring sits at the base. No purple, no violet, no cyan anywhere: it must read as the light element at a glance, even at 1x scale on a dark stone battlefield. Top-left light source. Anchor: bottom centre (the base ring touches the bottom edge). Replace file star_pillar.png; match the silhouette scale of blast.png and the gold palette of rays.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 44x76 한 장, 발밑 가운데 기준. 흰 심지 + 금색(#ffd562) 빛기둥, 금색 룬 고리 받침, 흰·금 반짝이. 보라·하늘색 완전히 빼서 한눈에 성광으로 보이게.

**4. [보류] 혼불 폭발(soul_blast): 어둠 보스 기술인데 하늘색이라 냉기로 읽힘** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/soul_blast.png`
- 문제: 흑일식 보스의 일식 베기·봉인, 수호자의 혼불에 쓰이는데 색이 하늘색·흰색·파랑이다. 냉기 속성(#4ec0ff)과 같은 색이라 플레이어가 '얼음 공격'으로 착각하고, 바로 옆의 ice_crystal_burst·splash와 구분되지 않는다.
- 크기 37x64, 배치 한 장(단일 칸), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/blast.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/shadow_bolt.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/eclipse_seal.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
A rising column of dark soul fire bursting up from the ground, front view, 37x64 px, single frame, same flame silhouette and proportions as blast.png (tall licking tongues, wide base). Palette is the dark element: violet #b36bff main, light lilac #e2c4ff highlights on the left edge, deep purple #3e1663 and near-black #140a22 shadow on the right, with a small pale lilac-white hot core at the base. A few tiny gold eclipse sparks (#ffd562) at the tips to tie it to the eclipse boss. No cyan, no sky blue, no white-blue gradient: it must never be mistaken for ice. Top-left light source. Anchor: bottom centre. Replace file soul_blast.png; match blast.png shape and shadow_bolt.png / eclipse_seal.png purple tones. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 37x64 한 장, 발밑 가운데. blast.png와 같은 불꽃 모양을 보라(#b36bff)·진보라(#3e1663)로, 끝에 작은 금 불티. 하늘색 금지 — 냉기와 안 헷갈리게.

**5. [보류] 빙결 오버레이(ice): 얼음벽이 유닛을 통째로 가림** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/상태이상_필드오버레이/ice.png`
- 문제: 빙결된 유닛 위에 52x38 얼음 덩어리가 거의 불투명하게 덮여 실제 화면에서 어떤 유닛이 얼었는지 몸이 안 보인다(대지 유닛은 잎만 남음). 냉기 유닛 위에서는 같은 하늘색이라 섞여 버린다.
- 함께 본 지적 — 통일감: ice.png는 알파 175~245가 섞인 흐린 회청색 얼음 벽이라, 바로 앞에 터지는 ice_crystal_burst.png(불투명, 진한 파랑~흰색 4단계, 또렷한 외곽선)와 같은 얼음으로 안 보인다. 빙결 상태가 터짐 이펙트보다 한 톤 바랜 느낌.
- 함께 본 지적 — 그림 품질: 얼음 결정 1278픽셀 중 510개가 반투명 알파 5단계로 칠해져 다른 이펙트(모두 불투명 1단계)와 달리 흐릿하게 섞인다.
- 크기 52x38, 배치 한 장(단일 칸), CSS로 유닛 발밑에 깔림(보스는 98x70로 늘어남), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/ice_crystal_burst.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/root_vines.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
A frozen-status overlay that encases the lower body of a unit: a ring of jagged ice crystals around the feet, seen from a slight top-down isometric angle, 52x38 px, single frame. Crystals are tallest at the left and right edges (up to 34 px) and low in the middle front (about 12 px), so the unit's torso and face stay visible through the gap. Crystal faces use clear ice tones with strong contrast: white #ffffff rim highlights, pale #bfe9ff, mid #4ec0ff, deep #123e68 on the shadow side, and a thick dark navy outline so the ice stays readable on top of blue water units. Leave the interior mostly empty (transparent) with only a few thin frost streaks, no filled block. Top-left light source. Anchor: bottom centre, the crystal ring's base sits on the bottom edge like root_vines.png. Replace file ice.png; match ice_crystal_burst.png crystal style. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 52x38 한 장, 발밑 가운데. 꽉 찬 얼음벽 대신 발 둘레 얼음 고리 — 양옆은 높고 앞 가운데는 낮게 비워 몸·얼굴이 보이게. 진한 남색 외곽선으로 냉기 유닛 위에서도 구분.

**6. [보류] 대해일: 큰 칸에 비해 면이 평평하고 물보라가 밋밋함** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/great_wave.png`
- 문제: 칸이 192x96으로 폴더에서 가장 큰데 파도 몸통이 큰 평면 다각형 3~4색뿐이고 흰 물보라 꼭대기는 음영이 전혀 없어 덩어리로 뭉개진다. 바닥 거품 띠도 같은 모양이 반복돼 도장 찍은 느낌이다.
- 크기 1536x96, 배치 8칸x1줄, 칸 192x96, 기준점 바닥 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/wave.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/splash.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the great tidal wave effect seen from the side, rolling from left to right. 8-frame horizontal sheet, each cell 192x96, total 1536x96, anchor bottom centre, wave base sitting on the bottom row: frames 1-3 the wave rises, frames 4-6 a tall curling crest breaks forward with spray droplets, frames 7-8 the wave freezes into faceted ice with sparkles. Give the water body 4-5 blue tones with readable inner curl shading and light from the upper left; give the white foam crest its own 3 tones (white, pale blue, mid blue shadow) with clumped foam lumps instead of a flat white shape; vary the foam strip along the base so no segment repeats. Match the colours and outline of wave.png and splash.png. File to replace: art_catalog/11_스킬_전투이펙트/전투이펙트_FX/great_wave.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 대해일 8칸(칸 192x96, 바닥 가운데) 다시 그림. 몸통 파란 4~5단, 흰 물보라에도 3단 음영, 바닥 거품은 반복 없이. 마지막 2칸은 얼음으로 굳음. wave/splash와 색 맞춤.

**7. [보류] 보호막 돔: 체크 디더 채움과 흰 외곽선** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/ward_dome.png`
- 문제: 1~3칸 돔 안쪽을 1px 체크무늬 디더로 채워 확대하면 지글거리고, 테두리가 흰색 두꺼운 띠라 검정 외곽선 비율이 21~25%에 그친다. 같은 보호막인 ward.png는 반투명 알파를 써서 방식도 서로 다르다.
- 크기 192x48, 배치 4칸x1줄, 칸 48x48, 기준점 바닥 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/상태이상_필드오버레이/ward.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/mirror_plate.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the hero ward hemisphere effect: a glassy blue dome shield seen from the front. 4-frame horizontal sheet, each cell 48x48, total 192x48, anchor bottom centre: frame 1 intact dome flashing, frame 2 first crack lines, frame 3 heavy cracks, frame 4 the dome shattered into a ring of small glass shards. Draw the dome as a clean 1px #080911 outline, a 2px pale-blue rim, and a few vertical highlight streaks and one curved shine at the upper left; leave the interior mostly transparent instead of a checkerboard dither fill. Cracks are white with a 1px mid-blue edge. Match the blue palette of ward.png and the glass shading of mirror_plate.png. File to replace: art_catalog/11_스킬_전투이펙트/전투이펙트_FX/ward_dome.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 보호막 돔 4칸(칸 48x48, 바닥 가운데) 다시 그림. 검정 1px 외곽선+옅은 파랑 테두리, 속은 체크 디더 대신 비워 두고 하이라이트 줄 몇 개만. 금 가는 2칸, 마지막은 유리 파편. ward.png·mirror_plate와 맞춤.

**8. [움직임] 로안 깃발: 4·5칸 깃발 끝이 칸 오른쪽에 잘림** (보통, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/roan_banner.png`
- 문제: 4·5번째 칸에서 펄럭이는 깃발 끝이 40px 칸 오른쪽 끝에 닿아 외곽선이 끊겨 있다. 재생할 때 깃발 끝이 한 줄씩 잘려 보인다.
- 크기 240x72, 배치 6칸x1줄, 칸 40x72, 기준점 깃대 발밑(칸 왼쪽에서 약 9px, 바닥)
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/roan_banner.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in roan_banner.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match roan_banner.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw the war banner rising effect: a steel spear pole with a dark navy flag bearing a white double-chevron emblem, flag waving to the right. 6-frame horizontal sheet, each cell 40x72, total 240x72, anchor at the pole foot on the bottom row, pole placed about 9px from the left edge of each cell: frame 1 spear tip emerging, frames 2-3 pole rising with flag unfurling, frames 4-6 flag fully waving. Keep at least 2px of empty margin between every flag tip and the right and top edges of each cell so no outline is cut; shorten or curl the flag tail if needed. Keep the existing navy and steel colours and emblem. File to replace: art_catalog/11_스킬_전투이펙트/전투이펙트_FX/roan_banner.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 로안 깃발 6칸(칸 40x72, 깃대 발밑) 다시 그림. 깃발 끝이 칸 오른쪽·위에서 2px 이상 떨어지게 해 외곽선이 잘리지 않게. 색·문양은 그대로.

**9. [보류] 얼음 운석: 바둑판 디더 꼬리·흐린 광점이라 puff/soul_puff와 그림체 다름** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/ice_meteor.png`
- 문제: 꼬리가 1px 바둑판 디더로 풀어져 외곽선이 없고 머리의 흰 광점이 번진 원처럼 보여, 같은 투사체인 puff.png(불덩이)·soul_puff.png의 단단한 외곽선·덩어리 명암과 다르다.
- 크기 192x48, 배치 6칸x1줄, 칸 32x48, 기준점 칸 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/puff.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/soul_puff.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/ice_crystal_burst.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the ice meteor projectile falling diagonally toward the lower left. Sheet 192x48, 6 frames in one row, each frame 32x48, anchored at the frame centre; the head sits in the lower-left of each frame and the tail rises to the upper right. The head is a faceted ice chunk about 14x14 px with a white highlight on its upper-left facet, mid and deep blue on the lower right; the tail is a solid tapering comet trail made of 3 stepped blue bands (light cyan near the head to deep blue at the tip), closed by the outline, plus 3-4 single-pixel frost specks around it that shift between frames to suggest flicker. No checker dither and no soft glow disc; build it with flat tone blocks like puff.png. Use the blue palette of ice_crystal_burst.png. Replace ice_meteor.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): ice_meteor.png 다시 그리기: 192x48, 32x48 6칸, 칸 가운데 기준, 왼쪽 아래로 낙하. 각진 얼음 머리(왼쪽 위 흰 면)+3단 파랑 꼬리를 외곽선으로 닫고, 디더·번진 광점 없이 puff처럼 단단한 덩어리. 서리 점만 칸마다 바뀜.

**10. [보류] 무속성 충격파(nova_ring): 보라색이라 어둠으로 보임** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/nova_ring.png`
- 문제: 무속성 주문 전체 충격파에 쓰이지만 보라·흰색 고리라 어둠 속성(#b36bff)과 똑같이 보인다. 무속성 색(#c5bfd9 회보라·은색)으로 구분되어야 한다.
- 크기 384x48, 배치 4칸x1줄, 칸 96x48, 기준점 가운데(centred)
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/roan_banner.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/mirror_plate.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
A neutral-element shockwave ring expanding flat on the ground, seen from a top-down isometric angle (ellipse twice as wide as tall), sprite sheet of 4 frames in one row, each frame 96x48 px, total 384x48. Frame 1: small bright ring about 32x14. Frame 2: 56x24 thick ring. Frame 3: 78x34 ring starting to thin. Frame 4: 90x40 broken thin ring breaking into dashes. Palette is silver and pale grey-lilac only: white #ffffff leading edge, #e4e0ef, #c5bfd9 main, #8a849c and #3c374c on the inner shadow side. No saturated purple or violet, so it never reads as the dark element. Each ring centred in its frame. Anchor: centre of each frame. Replace file nova_ring.png; match the silver steel tones of roan_banner.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 96x48 4칸 한 줄(384x48), 가운데 기준. 바닥에 퍼지는 타원 고리, 점점 커지다 끊김. 은색·회보라(#c5bfd9)만 사용, 진한 보라 금지.

**11. [보류] 혼불 탄(soul_puff): 하늘색 혜성이라 ice_meteor와 헷갈림** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/soul_puff.png`
- 문제: 어둠 보스·수호자의 혼불 발사체인데 하늘색 머리에 파란 꼬리라 냉기 얼음 운석(ice_meteor)과 실루엣·색이 거의 같다. 적이 무슨 속성으로 치는지 읽히지 않는다.
- 크기 26x28, 배치 한 장(단일 칸), 코드가 날아가는 방향으로 회전, 기준점 가운데(centred)
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/puff.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/shadow_bolt.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
A small flying soul-fire wisp projectile, 26x28 px, single frame, same layout as puff.png: round glowing head at the lower-left, tail streaming toward the upper-right. Head is a pale lilac-white core (#f3e6ff) inside a violet flame (#b36bff), tail breaks into two or three wavy ghostly flame tongues in deep purple #3e1663 with tiny dark sparks, so the shape reads as a ghost flame, not a comet. No cyan or sky blue. Top-left light source. Anchor: centre of the canvas (the code rotates it toward the target). Replace file soul_puff.png; match puff.png silhouette and shadow_bolt.png purple palette. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 26x28 한 장, 가운데 기준. puff.png 배치 그대로(머리 왼쪽 아래, 꼬리 오른쪽 위). 연보라 흰 심지 + 보라 불꽃 + 진보라 갈래 꼬리로 유령불처럼. 하늘색 금지.

**12. [보류] 맹독 지속(poison_loop): 보라가 주색이라 어둠 저주처럼 보임** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/poison_loop.png`
- 문제: 맹독 상태 아이콘·poison_bubble·poison_spore는 모두 초록인데 지속 이펙트만 보라 촉수가 주인공이고 초록은 점 몇 개뿐이다. 유닛 발밑에서 어둠 속성 저주나 어둠 유닛 오라로 오해된다.
- 크기 160x44, 배치 4칸x1줄, 칸 40x44 (CSS로 42x46에 늘어남), 기준점 발밑 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/poison_bubble.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/poison_spore.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/burn_loop.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
A looping poison-status effect around a unit's feet, slight top-down isometric view, sprite sheet of 4 frames in one row, each frame 40x44 px, total 160x44. A bubbling toxic puddle (ellipse about 34x10 at the bottom) in toxic green (#b8ff6a highlight, #65d46e main, #2f8a3a, #123d1c shadow) with dark violet (#3e1663) only as thin rim accents. Above it, two or three green toxic vapour tendrils curl up to about 30 px high and green bubbles rise and pop; each frame shifts bubbles up by 3-4 px so the 4 frames loop smoothly. Green must cover most of the coloured pixels so it matches the green poison icon. Keep the middle open so the unit's body stays visible. Top-left light source. Anchor: bottom centre of each frame. Replace file poison_loop.png; match poison_bubble.png / poison_spore.png greens and the frame layout of burn_loop.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 40x44 4칸 한 줄(160x44), 발밑 가운데. 초록 독 웅덩이 + 초록 독기 촉수 + 올라가는 거품, 보라는 테두리 포인트만. 가운데는 비워 유닛이 보이게.

**13. [움직임] 지뢰 폭발: 5칸 모양이 뭉개지고 검은 찌꺼기 점** (여유, 지적: 그림 품질)
- **움직임 항목 (남김):** 디자인과 그림 품질은 지금 그대로(색 수·도트 밀도·외곽선 두께 같게) 두고 프레임만 더하거나 다시 그려요. 프롬프트 맨 앞의 "Keep the existing…" 문장을 지우지 마세요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/mine_burst.png`
- 문제: 5번째 칸 불덩이가 모래시계처럼 가운데가 잘록하게 갈라져 형태가 불분명하고, 불꽃 위에 #080911이 아닌 거의 검은 점들이 흩어져 찌꺼기 픽셀처럼 보인다.
- 크기 288x64, 배치 6칸x1줄, 칸 48x64, 기준점 바닥 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/blast.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/giant_fall_dust.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Keep the existing character design, palette and colour count exactly as in mine_burst.png; do not redraw or simplify; only add/redraw the listed motion frames. New frames must match mine_burst.png in colour count, pixel density and outline thickness (count the colours of that file first and stay at that level). Redraw the ground mine explosion effect. 6-frame horizontal sheet, each cell 48x64, total 288x64, anchor bottom centre: frame 1 a cracked dark mine plate glowing on the ground, frame 2 a small flame burst, frames 3-4 a tall fire column with rock debris, frame 5 the column breaking into a rising rounded fireball with clear outline (no pinched hourglass shape), frame 6 dark smoke puffs and a few embers. Debris rocks must be clean grey clusters of at least 2x2 pixels with the #080911 outline, never single near-black dots on top of the flame. Fire uses the same 5-tone orange ramp as blast.png; smoke matches giant_fall_dust.png. File to replace: art_catalog/11_스킬_전투이펙트/전투이펙트_FX/mine_burst.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 지뢰 폭발 6칸(칸 48x64, 바닥 가운데) 다시 그림. 5칸 불덩이를 둥글고 또렷하게, 파편은 2x2 이상 회색 돌로, 불 위 검은 점 제거. 불은 blast, 연기는 giant_fall_dust 색.

**14. [보류] 불덩이 투사체: 꼬리가 칸 오른쪽에 잘림** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/puff.png`
- 문제: 26x28 칸의 오른쪽 위 꼬리 끝이 칸 경계에 닿아 외곽선이 끊겨 있다. 같은 모양의 soul_puff.png는 잘리지 않아 둘이 어긋난다.
- 크기 26x28, 배치 한 장, 기준점 칸 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/soul_puff.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/blast.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the small fireball projectile flying toward the lower left: a round bright core (white-yellow) at the lower left with a flaming tail streaming to the upper right. Single image 26x28, centred. Keep at least 1px of empty margin on every side so the tail tip has a complete #080911 outline. Fire uses the 5-tone orange ramp of blast.png; shape and proportions match soul_puff.png. File to replace: art_catalog/11_스킬_전투이펙트/전투이펙트_FX/puff.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 불덩이 투사체 한 장(26x28) 다시 그림. 꼬리 끝까지 외곽선이 닫히게 사방 1px 여백. 색은 blast, 모양은 soul_puff와 맞춤.

**15. [보류] 대지 뿌리: 갈색 마른 나무라 초록 덩굴 계열과 갈림** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/roots.png`
- 문제: 대지 속박 이펙트 중 roots.png·root.png는 짙은 갈색 나무 기둥에 초록 줄만 살짝 있고, root_vines.png·root_snare_burst.png·briar_mine.png는 밝은 연두 덩굴에 빨간 가시다. 같은 속성이 두 가지 재료로 보여 묶음감이 약하다. 크기가 가장 큰 roots.png부터 맞추면 효과가 크다.
- 크기 68x74, 배치 한 장, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/root_snare_burst.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/root_vines.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/root.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the large earth-root eruption: five or six thick twisted roots bursting up out of a dirt mound and curling inward like grasping fingers, front view, 68x74 pixels, single image, anchored at bottom centre. Keep the current silhouette and size, but make the roots living green vines like root_snare_burst.png and root_vines.png: dark green shadow, mid green, light lime highlight on the upper-left side of each root (light from upper left), a few small red thorn pixels, and only the base mound and inner shadows in dark brown. Same line weight and density as root_snare_burst.png. Replace roots.png (root.png should follow the same palette afterwards). Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): roots.png를 실루엣·크기 그대로 두고 초록 덩굴 색(짙은 초록~연두, 왼쪽 위 빛, 빨간 가시)으로 다시 그리기: 68x74 한 장, 발밑 가운데 기준. 갈색은 흙더미와 안쪽 그늘에만. 이후 root.png도 같은 색으로 맞춤.

**16. [보류] 주인공 쓰러짐(hero_ko_burst): 회색 돌무더기라 giant_fall_dust와 구분 안 됨** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/hero_ko_burst.png`
- 문제: 주인공이 쓰러지는 결정적 순간인데 회색 바위 덩어리와 작은 반짝이뿐이라 거대 몬스터 착지 먼지(giant_fall_dust)와 거의 같다. 패배·승리 순간이 화면에서 눈에 띄지 않는다.
- 크기 384x64, 배치 6칸x1줄, 칸 64x64, 기준점 발밑 가운데
- 맞출 파일: `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/mine_burst.png`, `art_catalog/11_스킬_전투이펙트/전투이펙트_FX/giant_fall_dust.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
A hero knockout burst on the ground, front view, sprite sheet of 6 frames in one row, each frame 64x64 px, total 384x64. Frame 1: a bright white-gold flash star (about 24 px) at the bottom centre. Frame 2: a tall white-gold light flare (up to 50 px high) with a ring of candle-flame sparks. Frame 3: the flare breaks into a crown of warm candle embers (#ffd562, #ff9a3d, #6d1b14) and a few white soul motes flying up and out. Frame 4: embers fall and fade, a thin smoke ring (#8a849c, #3c374c) spreads on the ground. Frame 5: scattered embers and smoke wisps. Frame 6: three or four last tiny embers. Keep it clearly different from grey dust: warm light and embers dominate, very little grey. Top-left light source. Anchor: bottom centre of each frame. Replace file hero_ko_burst.png; match the frame timing of mine_burst.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 64x64 6칸 한 줄(384x64), 발밑 가운데. 흰·금 섬광 → 촛불 불티 왕관과 흰 혼 입자 → 떨어지는 불티와 얇은 연기 고리 → 소멸. 회색 먼지와 확실히 다르게 따뜻한 빛 위주.

### 12_아이콘 — 7.1점
그림 품질 6.6 · 통일감 7.3 · 가독성·개성 7.4
- 그림 품질: 스킬·스탯·속성 20px 아이콘과 14~16px 화면 UI 아이콘은 1px 외곽선, 명암 4~5단계(전체 색 수는 기존 파일 수준 유지) 음영, 반투명 픽셀 0개로 깔끔하다. 다만 외곽선이 순수 #080911이 아니라 갈색·보라 등 색이 섞인 어두운 색인 파일이 많고, key·repeat·pencil 등 몇 개는 외곽선이 조금 끊긴다. 가장 큰 문제는 보스 두상 9종이다. 26~30색 잡점이 깔린, 큰 그림을 줄인 것 같은 그림이라 형태가 안 읽힌다. summon_altar는 2배로 키운 도트라 픽셀 밀도가 다르다.
- 통일감: 스킬·스탯 20px 세트와 화면 UI 14/16px 세트는 각각 안에서는 잘 맞는다. 외곽선은 거의 검정이고 빛은 왼쪽 위에서 오며 색은 6~13색이다. UI 세트는 금색+남색 두 가지 색으로 묶여 있고, 진영 문장 7종도 같은 틀을 쓴다. 가장 크게 어긋나는 것은 보스 두상 32px 아이콘이다. dragon·fenrir·treant·leviathan은 스탠딩 초상화를 줄인 듯 26~30색 잡음 질감이어서, 깔끔한 평면 도트인 다른 아이콘과 같은 세트의 demon·skadi·sol과도 따로 논다. 같은 물건(gear·lock·gem·gold·star·sword)이 두 가지 그림체로 두 벌씩 있다. 코드가 20px 스킬 아이콘을 10~15px로 정수배가 아닌 비율로 줄여 14px UI 아이콘 옆에 놓기 때문에, 화면에서 픽셀 크기가 서로 달라 보인다(코드 쪽 문제이므로 기록만 함).
- 가독성·개성: 스킬·스탯 아이콘 대부분(검·하트·방패·해골·화염·눈꽃·달·해)은 전투 화면 12px 크기에서도 모양과 색으로 바로 읽히고, 속성 아이콘 6종도 색이 겹치지 않아 구분이 된다. 다만 원거리(활)는 원 안에 사선 하나로 보여 정체를 알 수 없고, 빈 마나는 어두운 바탕에 묻히며, 투구 계열(armor·helm·chivalry)과 파란 계열(freeze·mana·gem), 금색 방사형(move·light·star)이 작은 크기에서 서로 헷갈린다. 보스 두상 아이콘은 질감 노이즈가 많아 32px에서 실루엣이 흐리고, 같은 화염 계열인 드래곤과 수르트가 비슷하게 보인다.

**1. [보류] 펜리르 보스 두상: 노이즈 덩어리라 늑대로 안 읽힘** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_fenrir.png`
- 문제: 큰 그림을 줄인 듯한 회색·초록 잡점이 28색으로 흩어져 있어 주둥이·귀·눈 형태가 없다. 다른 아이콘의 깔끔한 덩어리 도트와 전혀 다르다.
- 크기 32x32, 배치 한 장, 기준점 가운데 (두상이 32x32 안에 1px 여백으로 들어감)
- 맞출 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/skull.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_demon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss selection head icon 'boss_fenrir.png': a giant frost-grey wolf head with snarling muzzle, two pointed ears, glowing green eyes and a few green rune marks, three-quarter view facing left, 32x32 px single image, head centred with 1px transparent margin on every side, built from clear large shapes (max 3 materials, each with 4-5 shading steps, light from top-left), readable eyes as 2-3 px bright pixels, no single-pixel noise or speckle texture, the same overall colour count as the existing file (do not reduce it). Match the clean shape language of menu_boss.png and skull.png and the size of the other boss_*.png icons. Replace boss_fenrir.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 펜리르 늑대 두상을 32x32로 다시: 왼쪽 3/4 방향, 회색 털 명암 4~5단계(전체 색 수는 기존 파일 수준 유지) + 초록 눈·룬, 잡점 없이 큰 덩어리, 16색 이하, 1px #080911 외곽선.

**2. [보류] 트렌트 보스 두상: 이끼·나무 잡점뿐, 얼굴 없음** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_treant.png`
- 문제: 초록·갈색 점이 30색으로 뒤섞여 얼굴이 안 보이고 왼쪽 위가 네모로 잘린 듯한 윤곽이다. 아이콘 크기에서 그냥 얼룩으로 보인다.
- 크기 32x32, 배치 한 장, 기준점 가운데 (두상이 32x32 안에 1px 여백으로 들어감)
- 맞출 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/skull.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_demon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss selection head icon 'boss_treant.png': an ancient tree-spirit face of brown bark with deep eye hollows glowing amber, a crown of leafy branches and moss patches, three-quarter view facing left, 32x32 px single image, head centred with 1px transparent margin on every side, built from clear large shapes (max 3 materials, each with 4-5 shading steps, light from top-left), readable eyes as 2-3 px bright pixels, no single-pixel noise or speckle texture, the same overall colour count as the existing file (do not reduce it). Match the clean shape language of menu_boss.png and skull.png and the size of the other boss_*.png icons. Replace boss_treant.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 트렌트 두상을 32x32로 다시: 갈색 나무껍질 얼굴, 호박색 눈, 머리 위 잎 가지, 이끼 몇 덩어리. 네모 잘림 없이 둥근 실루엣, 16색 이하.

**3. [보류] 드래곤 보스 두상: 붉은·검은 잡점으로 형태 붕괴** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_dragon.png`
- 문제: 30색 잡점이 흩어져 뿔·주둥이·눈이 구분되지 않는다. 줄인 그림 티가 강하다.
- 크기 32x32, 배치 한 장, 기준점 가운데 (두상이 32x32 안에 1px 여백으로 들어감)
- 맞출 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/skull.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_demon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss selection head icon 'boss_dragon.png': a fire dragon head with two swept-back horns, dark charcoal scales, molten orange cracks, an open jaw and one glowing yellow eye, three-quarter view facing left, 32x32 px single image, head centred with 1px transparent margin on every side, built from clear large shapes (max 3 materials, each with 4-5 shading steps, light from top-left), readable eyes as 2-3 px bright pixels, no single-pixel noise or speckle texture, the same overall colour count as the existing file (do not reduce it). Match the clean shape language of menu_boss.png and skull.png and the size of the other boss_*.png icons. Replace boss_dragon.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 드래곤 두상을 32x32로 다시: 숯색 비늘 + 주황 용암 균열, 뒤로 뻗은 뿔 2개, 벌린 입, 노란 눈. 잡점 없이 정리, 16색 이하.

**4. [보류] 리바이어던 보스 두상: 파란 잡점, 머리 형태 없음** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_leviathan.png`
- 문제: 파랑·청록 점이 30색으로 섞여 뿔과 머리 윤곽이 안 읽힌다.
- 크기 32x32, 배치 한 장, 기준점 가운데 (두상이 32x32 안에 1px 여백으로 들어감)
- 맞출 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/skull.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_demon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss selection head icon 'boss_leviathan.png': a sea-serpent head with deep-blue scales, cyan fin crests, two tan horns, a long snout and a glowing cyan eye, three-quarter view facing left, 32x32 px single image, head centred with 1px transparent margin on every side, built from clear large shapes (max 3 materials, each with 4-5 shading steps, light from top-left), readable eyes as 2-3 px bright pixels, no single-pixel noise or speckle texture, the same overall colour count as the existing file (do not reduce it). Match the clean shape language of menu_boss.png and skull.png and the size of the other boss_*.png icons. Replace boss_leviathan.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 리바이어던 두상을 32x32로 다시: 짙은 파란 비늘, 청록 지느러미 볏, 황갈색 뿔 2개, 긴 주둥이, 청록 눈. 16색 이하.

**5. [보류] 수르트 보스 두상: 어두운 잡점과 흐린 주황선** (급함, 지적: 그림 품질, 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_surt.png`
- 문제: 검은 갑옷 위 잡점과 끊긴 주황 테두리 때문에 투구·얼굴 경계가 흐리다.
- 함께 본 지적 — 통일감: #21181b~#5a4a49 같은 비슷한 어두운 갈색 26색이 섞여 투구 형태가 흐릿하다. 깔끔한 demon·skadi와 비교하면 질감 밀도가 다르다.
- 함께 본 지적 — 가독성·개성: 검은 바위에 주황 균열 무늬가 얼굴 전체에 흩어져 32px에서 눈·뿔·입이 구분되지 않고, 같은 검정+주황 색인 boss_dragon과 나란히 놓으면 어느 쪽인지 알기 어렵다.
- 크기 32x32, 배치 한 장, 기준점 가운데 (두상이 32x32 안에 1px 여백으로 들어감)
- 맞출 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/skull.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_demon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss selection head icon 'boss_surt.png': a fire-giant head in a black horned helmet with a glowing orange visor slit, ember cracks on the metal and a burning beard, three-quarter view facing left, 32x32 px single image, head centred with 1px transparent margin on every side, built from clear large shapes (max 3 materials, each with 4-5 shading steps, light from top-left), readable eyes as 2-3 px bright pixels, no single-pixel noise or speckle texture, the same overall colour count as the existing file (do not reduce it). Match the clean shape language of menu_boss.png and skull.png and the size of the other boss_*.png icons. Replace boss_surt.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 수르트 두상을 32x32로 다시: 검은 뿔 투구, 주황으로 빛나는 눈구멍, 금속의 불씨 균열, 불타는 수염. 16색 이하.

**6. [보류] 보스 두상 아이콘 4종: 초상화를 줄인 듯한 잡음 질감이 세트와 어긋남** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_dragon.png, boss_fenrir.png, boss_treant.png, boss_leviathan.png`
- 문제: 26~30색에 한두 픽셀짜리 얼룩이 가득해 형태가 뭉개진다. 평면 단계 명암인 boss_demon·boss_skadi·boss_sol은 물론 폴더 전체의 깔끔한 아이콘체와도 다른 그림체로 보인다. 소환 화면에서 9개가 나란히 놓이므로 바로 눈에 띈다.
- 크기 32x32, 배치 한 장씩 4개 파일, 기준점 두상 가운데, 아래쪽 1px 여백
- 맞출 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_demon.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_skadi.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_sol.png`, `art_catalog/03_보스/스탠딩_초상화/dragon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw four 32x32 boss head-bust icons as separate files: boss_dragon.png (horned fire dragon, dark charcoal scales with glowing orange lava cracks, orange eye), boss_fenrir.png (giant grey wolf head with bared fangs, toxic green crystal spikes on the mane, green eye), boss_treant.png (ancient tree-giant face of brown bark with mossy green crown and glowing amber eyes), boss_leviathan.png (sea serpent head with deep blue scales, teal fins and pale belly). Each head faces three-quarter to the left, fills the canvas with the chin sitting 1px above the bottom edge, and has a thin partial arc of its element colour behind the head, like boss_demon.png and boss_skadi.png. Use large, readable shapes: the same overall colour count as the existing file (do not reduce it), flat 4-step shading bands per material, light coming from the upper left, and no single-pixel speckle texture. Character design follows the matching standing portraits in art_catalog/03_보스/스탠딩_초상화 (dragon.png, fenrir.png, leviathan.png, treant), simplified for icon size. Replace art_catalog/12_아이콘/화면_UI_아이콘/boss_dragon.png, boss_fenrir.png, boss_treant.png, boss_leviathan.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 보스 두상 4종(용·펜리르·트렌트·리바이어던)을 32x32로 다시 그린다. 왼쪽을 보는 3/4 각도, 뒤에 속성색 호, 12색 이하, 평면 4단 명암, 왼쪽 위 빛, 점 잡음 없이. demon·skadi 아이콘과 같은 정도로 깔끔하게.

**7. [보류] 원거리(활): 원 안에 사선 하나로 보여 활로 읽히지 않음** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/ranged.png`
- 문제: 실제 전투 화면(스카디 옆 약 12px)에서 금색 원에 사선이 그어진 '금지' 표시처럼 보여 원거리 능력인지 알 수 없다. 활 시위와 화살촉이 보이지 않는다.
- 크기 20x20, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/sword.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/pierce.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'ranged' keyword icon as a 20x20 single image, centered. Show a wooden recurve bow drawn vertically on the left half (warm brown wood with gold tips, a clear thin light-grey bowstring) and one arrow nocked horizontally pointing right, with a bright steel arrowhead that pokes out past the right edge of the bow and small red fletching on the left. The bow must read as a 'D' shape, not a ring: leave a clear transparent gap between bow and string. Keep strong contrast so it reads at 12px on a dark teal battle floor. Same size, lighting (top-left light) and palette weight as sword.png and pierce.png. Replace ranged.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 20x20, 세로로 세운 활(갈색 나무+금색 끝, 밝은 시위)과 오른쪽을 향한 화살(쇠촉이 활 밖으로 튀어나옴, 빨간 깃). 활과 시위 사이를 비워 고리 모양이 아니라 D자로 읽히게. sword·pierce와 같은 크기감. ranged.png 교체.

**8. [보류] 빈 마나: 어두운 바탕에 거의 안 보임** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/manaEmpty.png`
- 문제: 짙은 남색·검정만으로 칠해져 게임의 어두운 UI 바탕과 명도가 같아 형태가 사라진다. 빈 칸이 몇 개인지 세기 어렵다.
- 크기 20x20, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/mana.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'empty mana' icon as a 20x20 single image, centered, with exactly the same crystal silhouette and pixel footprint as mana.png. Make it an empty glass crystal: a mid slate-blue-grey rim (light grey-blue highlight on the top-left edge, darker blue-grey on the bottom-right) around a hollow dark interior, plus one small pale highlight pixel cluster top-left. The rim must be clearly brighter than a #1a1826 dark background so the empty slot is countable at 10-12px, while staying obviously dimmer and less saturated than the full blue mana.png. Replace manaEmpty.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): mana.png와 똑같은 크리스털 외형으로, 속이 빈 유리 크리스털. 테두리를 중간 밝기 회청색으로 올려 어두운 바탕에서 칸이 보이게 하되, 꽉 찬 파란 마나보다는 확실히 어둡고 탁하게. manaEmpty.png 교체.

**9. [보류] 설정 톱니바퀴(메뉴): 외곽선 끊김·갈색 외곽선** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/gear.png`
- 문제: 왼쪽 위 밝은 픽셀이 외곽선 없이 투명과 바로 맞닿고 외곽선이 갈색(#140C06)이다. 톱니 크기와 간격도 들쭉날쭉하다.
- 함께 본 지적 — 통일감: 홈·전투 화면의 설정 버튼에 쓰이는데 금색 단색에 갈색 외곽선(#140c06)이다. 같은 화면의 다른 UI 아이콘과 icons/gear.png는 모두 금색 테두리+남색 속+검정 외곽선 체계라 혼자 따로 놀아 보인다.
- 크기 26x26, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/화면_UI_아이콘/gear.png`, `art_catalog/12_아이콘/소울젬_메뉴아이콘/bell.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the settings gear menu icon: a gold cog with 8 evenly spaced square teeth and a round hole in the middle, front view, 26x26 px single image, centred with 1px transparent margin, symmetric teeth, gold in 4-5 shading steps lit from top-left, closed outline all the way round. Match the gold palette of bell.png and the shape of 화면_UI_아이콘/gear.png. Replace 소울젬_메뉴아이콘/gear.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 26x26 금색 톱니바퀴를 다시: 톱니 8개 균등, 가운데 구멍, 외곽선을 빈틈없이 #080911로, bell.png 금색 팔레트.

**10. [보류] 소환 제단: 2배 확대 도트라 픽셀 밀도가 다름** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/summon_altar.png`
- 문제: 128x128 캔버스에 64px 그림을 2배로 키워 넣어 다른 아이콘보다 픽셀이 두 배 굵다. 색도 면마다 1~2단계뿐이라 평평하다.
- 크기 128x128, 배치 한 장, 기준점 받침 아래 가운데
- 맞출 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_star.png`, `art_catalog/12_아이콘/화면_UI_아이콘/summon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the summon altar: a round dark-navy stone altar with a gold rim, a glowing cyan magic circle on its top, four tall candles at the rim, and a gold-framed card floating above the centre with a cyan star, slight top-down front view, 128x128 px canvas drawn at native 1:1 pixel density (no 2x upscaling), artwork about 96x100 px, anchored bottom-centre with transparent margins, 4-5 shading steps per material lit from top-left. Match the palette of menu_star.png and summon.png. Replace summon_altar.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 소환 제단을 128x128에 1:1 픽셀 밀도로 다시(2배 확대 금지): 남색 돌 제단 + 금 테두리, 청록 마법진, 양초 4개, 위에 뜬 카드. 재질마다 명암 4~5단계(전체 색 수는 기존 파일 수준 유지).

**11. [보류] 솔 보스 두상: 황금 머리장식이 잡점으로 뭉개짐** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/boss_sol.png`
- 문제: 얼굴은 보이지만 왕관·머리카락 부분이 27색 잡점이라 흐리게 보인다. boss_skadi·boss_demon·boss_seraph도 같은 문제가 약하게 있다.
- 크기 32x32, 배치 한 장, 기준점 가운데 (두상이 32x32 안에 1px 여백으로 들어감)
- 맞출 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/skull.png`, `art_catalog/12_아이콘/화면_UI_아이콘/boss_demon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the boss selection head icon 'boss_sol.png': a sun-goddess head with warm blonde hair, a radiant gold sun crown with clear spikes, calm amber eyes, three-quarter view facing left, 32x32 px single image, head centred with 1px transparent margin on every side, built from clear large shapes (max 3 materials, each with 4-5 shading steps, light from top-left), readable eyes as 2-3 px bright pixels, no single-pixel noise or speckle texture, the same overall colour count as the existing file (do not reduce it). Match the clean shape language of menu_boss.png and skull.png and the size of the other boss_*.png icons. Replace boss_sol.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 솔 두상을 32x32로 다시: 금발, 뾰족한 태양 왕관, 호박색 눈. 머리장식 잡점 제거, 16색 이하. (skadi·demon·seraph도 같은 방식으로 정리 권장)

**12. [보류] clock: 20px 세트에서 혼자 16x16** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/clock.png`
- 문제: 스킬·스탯 아이콘 42종 가운데 clock만 16x16이다. 같은 칸에 놓이면 작게 보이거나 다른 배율로 늘어나 픽셀 크기가 달라진다.
- 크기 20x20 (현재 16x16), 배치 한 장, 기준점 가운데, 위쪽 붙임(다른 20px 아이콘처럼 0~2px 여백)
- 맞출 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/turnEnd.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/crown.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw a 20x20 pocket-watch icon for the skill and stat icon set: a round gold watch case with a small crown loop on top, a deep navy face with two cream clock hands pointing to about four o'clock, viewed straight on and filling the canvas like the other 20x20 icons (content from the top edge down to about y=18). Gold uses 4 steps with light from the upper left, matching turnEnd.png and crown.png. Replace art_catalog/12_아이콘/스킬_스탯_속성_아이콘/clock.png at 20x20. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 회중시계 아이콘을 20x20으로 다시 그린다. 금색 케이스, 남색 판, 크림색 바늘, 다른 20px 아이콘과 같은 꽉 찬 배치.

**13. [보류] 갑옷: 뿔 달린 동물 얼굴처럼 보이고 투구 아이콘들과 겹침** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/armor.png`
- 문제: 회색 가슴판에 금색 어깨 장식이 위로 솟아 작은 크기에서 뿔 달린 머리처럼 읽힌다. helm·chivalry와 같은 회색 금속 덩어리라 전투 화면에서 셋을 구분하기 어렵다.
- 크기 20x20, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/shield.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/helm.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'armor' keyword icon as a 20x20 single image, centered, front view. Show a clear torso-shaped steel breastplate: wide flat shoulder pauldrons that point sideways (not upward), a tapered waist, a visible neck opening at the top, a vertical centre ridge, and two horizontal riveted plate bands across the belly. Use cool steel grey with a warm bronze trim on the edges so it differs in colour from the all-grey helm.png. The silhouette must read as a chest piece, wider than tall at the top, with no shapes that could look like horns or a face. Same lighting (top-left) and size weight as shield.png. Replace armor.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 20x20 정면 가슴판. 어깨는 옆으로 넓게(위로 솟지 않게), 목 구멍·가운데 능선·배 쪽 가로 판 2줄. 강철 회색+청동 테두리로 helm과 색을 다르게. 뿔이나 얼굴처럼 보이는 모양 금지. armor.png 교체.

**14. [보류] 투구: chivalry(기사도)와 거의 같은 그림** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/helm.png`
- 문제: helm과 chivalry 모두 정면 회색 투구에 금색 T자 바이저라, 빨간 깃털 유무만 다르다. 12px에서는 깃털이 점 하나라 두 능력을 구분할 수 없다.
- 크기 20x20, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/chivalry.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/armor.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'helm' keyword icon as a 20x20 single image, centered, shown in three-quarter side view facing right (chivalry.png stays front view, so the two must differ in silhouette). Draw a rounded open-face steel cap helmet with a long nose guard and a wide flared neck guard at the back, dark steel blue-grey metal with one bright highlight band on the top-left of the dome, and a single row of bronze rivets along the rim. No plume, no T-shaped visor, no gold crossbar, so it cannot be confused with chivalry.png. Keep the same size weight and top-left lighting as armor.png. Replace helm.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 20x20, 오른쪽을 보는 3/4 측면 투구(코 가리개+뒤로 벌어진 목 가리개), 짙은 청회색 강철에 청동 리벳 한 줄. 깃털·T자 바이저·금색 가로대 없음으로 정면 투구인 chivalry와 실루엣부터 다르게. helm.png 교체.

**15. [보류] 빙결: 파란 덩어리로 보여 마나·보석과 헷갈림** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/freeze.png`
- 문제: 뾰족한 하늘색 결정 덩어리가 작은 크기에서는 둥근 파란 얼룩이 되어 mana(파란 물방울 결정)·gem(파란 보석)과 색·크기가 겹친다. '얼어서 못 움직임' 상태라는 뜻이 보이지 않는다.
- 크기 20x20, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/water.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/frostbite.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'freeze' status icon as a 20x20 single image, centered. Show a square block of ice (slightly tilted cube with visible flat top face and two side faces) with a small dark silhouette of a trapped sword or claw visible inside it, so it reads as 'something locked in ice'. Use very pale icy white-cyan for the top face, light cyan for the left face, deeper teal-blue for the right face, plus 2-3 white glint pixels on the top-left corner and a few short crack lines. The block must have hard straight edges and a squared silhouette, clearly different from the round blue drop of mana.png and the faceted diamond of gem.png. Match palette with water.png and frostbite.png. Replace freeze.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 20x20, 비스듬한 네모 얼음 덩어리 안에 검·발톱 실루엣이 갇힌 모습. 윗면 흰하늘색, 옆면 하늘색/짙은 청록, 왼쪽 위 반짝임과 금 몇 줄. 각진 네모 실루엣으로 둥근 mana·마름모 gem과 확실히 다르게. freeze.png 교체.

**16. [보류] 이동: 금색 십자 화살이 성광(해)·별과 비슷** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/move.png`
- 문제: 금색 네 방향 화살이 가운데 빨간 점과 함께 퍼져 있어 작은 크기에서 light(해)와 star, revive 같은 금색 방사형 아이콘과 겹친다. 이동 능력인지 바로 알기 어렵다.
- 크기 20x20, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/swift.png`, `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/light.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'move' keyword icon as a 20x20 single image, centered, side view facing right. Show a leather boot (warm brown with a darker sole and a lighter top-left highlight) stepping forward, with two or three short horizontal pale-cyan speed lines trailing behind it on the left and one small cyan arrow pointing right in front of the toe. Avoid gold and avoid any radial or four-way symmetric shape, so it cannot be mistaken for light.png (golden sun) or star.png. Keep size weight and top-left lighting consistent with swift.png. Replace move.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 20x20, 오른쪽으로 내딛는 갈색 가죽 장화 + 뒤쪽 하늘색 속도선 + 앞쪽 작은 하늘색 화살표. 금색과 사방 대칭 모양을 피해 해(light)·별과 헷갈리지 않게. move.png 교체.

**17. [보류] 자물쇠 두 벌: 스킬 lock(금 몸통)과 UI lock(남색 몸통)의 색이 반대** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/스킬_스탯_속성_아이콘/lock.png`
- 문제: pxIcon('lock') 쪽 20px은 금 몸통에 남색 열쇠구멍이고, 화면 UI의 14px lock은 남색 몸통에 금 고리다. 같은 '잠김'이 화면마다 다른 그림으로 나온다.
- 크기 20x20, 배치 한 장, 기준점 가운데, 위쪽 붙임
- 맞출 파일: `art_catalog/12_아이콘/화면_UI_아이콘/lock.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw a 20x20 padlock icon: a navy blue lock body (4 steps, #212d4f to #5d76ad) with a gold rim and a gold keyhole, under a gold shackle arch (4 gold steps), front view, filling the canvas from the top edge down to about y=18. It must read as the same object as the 14x14 lock.png in the screen UI icon set, only larger. Light from the upper left. Replace art_catalog/12_아이콘/스킬_스탯_속성_아이콘/lock.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 20px 자물쇠를 UI 14px lock과 같은 남색 몸통+금 고리 색 배치로 다시 그린다.

**18. [보류] 보스 픽업 메뉴 아이콘: 남색 용이 붉은 화염 용 보스와 색이 안 맞음** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png`
- 문제: 보스 픽업 고룡을 나타내는데 몸이 남색이다. boss_dragon 아이콘과 보스 초상화의 용은 검붉은 용암색이라 같은 보스로 이어지지 않는다.
- 크기 28x28, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/03_보스/스탠딩_초상화/dragon.png`, `art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_deck.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw a 28x28 menu icon of a crowned dragon head in side profile facing right: dark charcoal-red scales with orange lava cracks, an orange eye, short horns, and a small gold crown on top, with a gold collar band at the neck base like the gold trim on menu_deck.png. Light from the upper left. The dragon must match the fire dragon boss in art_catalog/03_보스/스탠딩_초상화/dragon.png. Replace art_catalog/12_아이콘/소울젬_메뉴아이콘/menu_boss.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 보스 메뉴 아이콘의 용을 남색에서 검붉은 용암 용으로 바꿔 보스 초상화와 맞춘다. 금 왕관과 목 장식은 그대로.

**19. [보류] 강화 반지: 눈알이나 모자로 보여 뜻을 알 수 없음** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/12_아이콘/화면_UI_아이콘/upgrade_ring.png`
- 문제: 금색 테 안에 어두운 반원이 있어 16px에서 눈·모자·종처럼 보이고 '강화'라는 뜻이 전혀 전달되지 않는다.
- 크기 16x16, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/12_아이콘/화면_UI_아이콘/plus_rune.png`, `art_catalog/12_아이콘/화면_UI_아이콘/reward_medal.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the 'upgrade' UI icon as a 16x16 single image, centered. Show a gold ring seen at a slight top-down angle (clear oval band with a transparent hole in the middle) with a single bright cyan gem on top, and a bold upward-pointing green-cyan chevron arrow overlapping the lower right of the ring to signal 'level up'. The hole of the ring must be fully transparent so it reads as a ring and not an eye. Gold palette and outline weight like reward_medal.png, cyan accent like plus_rune.png. Replace upgrade_ring.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 16x16, 살짝 위에서 본 금반지(가운데 구멍은 투명)+위쪽 하늘색 보석+오른쪽 아래에 겹친 위쪽 화살표(강화 표시). 눈알로 안 보이게 구멍을 비울 것. upgrade_ring.png 교체.

### 13_지도 — 7.0점
그림 품질 7.0 · 통일감 6.6 · 가독성·개성 7.3
- 그림 품질: 18개 모두 1배 원본 픽셀이고 반투명·안티에일리어싱 픽셀은 0개라 기본기는 깨끗하다. 세계지도·섬·깃발·탑·봉인석 대부분은 외곽선 #080911과 명암 4~5단계(전체 색 수는 기존 파일 수준 유지) 음영을 잘 지킨다. 다만 지역 배경(240x424) 여러 장에 그라데이션을 색 수만 줄여 찍은 띠·덩어리 자국(화염 중앙 얼룩, 어둠 V자 띠, 숲 계단 빛줄기, 냉기 사선 띠)이 남아 있고, 숲·냉기 봉인석은 잡티 같은 픽셀과 흐린 문양 때문에 다른 비석보다 확실히 거칠다.
- 통일감: 봉인석·깃발·탑은 1px #080911 외곽선의 아이콘풍으로 서로 잘 맞고, 지역 배경 6장도 위에서 본 길 구도로 대체로 묶이지만 star.png는 혼자 정면 시점·평면 채색이고, 세계지도 위의 isle.png는 world.png와 밀도가 크게 달라 한 화면에서 그림체가 갈린다. 빛 방향(forest는 오른쪽 위, light는 위 가운데)과 성광 지역 색(light.png 이끼 폐허 vs 세계지도·전장의 흰 대성당)이 어긋나고, stone_forest만 돌이 아닌 흙 원통이다. 참고: 지역 배경(240x424)은 화면에서 약 1.6~2배로 늘어나 1배로 그려지는 봉인석·깃발보다 픽셀이 굵게 보여 도트 크기가 섞인다(해상도 규격이 고정이라 그림 교체가 아니라 표시 방식에서 정할 문제).
- 가독성·개성: 실제 지도·지역 길 화면(390x844)에서 봉인석 7종은 윗면 무늬(벽돌·보라 고리·용암 균열·잔디·금빛 원·별자리·얼음)로 속성이 잘 갈리고, 지역 바닥 그림도 색만으로 어느 지역인지 바로 알 수 있다. 하지만 화염 바닥 가운데의 지워진 듯한 납작한 얼룩, 성좌 바닥에 박힌 갈색 원(눌러야 할 표식처럼 보임), 같은 계열 색 바닥 위에서 묻히는 성광·냉기·화염 봉인석, 세계지도에서 만년설 요새와 백은 대성당이 둘 다 흰 회색이라 헷갈리는 점이 눈에 띈다. 시련의 탑 아이콘은 32px 칩에서 보이긴 하지만 '성좌의 탑'다운 개성이 없다.

**1. [보류] 화염 지역 배경: 중앙 바닥에 네모난 얼룩 덩어리** (급함, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/fire.png`
- 문제: 길 중앙(대략 x40~200, y80~200)에 그라데이션을 색 수만 줄여 찍은 듯한 각진 어두운 얼룩판이 여러 겹 겹쳐 있어, 갈라진 바닥 무늬가 끊기고 압축 잡음처럼 보인다. 지역 화면 전체에 깔려서 바로 눈에 띈다.
- 함께 본 지적 — 가독성·개성: 길 가운데(대략 x60~160, y80~170)에 갈라진 땅 무늬가 지워진 듯한 납작한 검붉은 덩어리와 세로 직사각형 띠가 있어, 지역 길 화면 7~9관문 사이에서 깨진 그림처럼 보인다. 바닥도 전체가 어두운 갈색이라 어두운 화염 봉인석이 묻힌다.
- 크기 240x424, 배치 한 장, 기준점 화면 전체(왼쪽 위 0,0)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/light.png`, `art_catalog/13_지도/세계지도_지역/star.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw fire.png, a 240x424 portrait full-frame region background for a dark fantasy volcanic area, seen from a high top-down angle looking along a path that runs from the bottom to the top of the frame. Centre: a wide cracked basalt floor of dark grey-brown polygonal plates with crisp 1px dark crack lines, evenly detailed from top to bottom, with no blotchy shadow patches; any shading on the floor uses clean hand-placed tone shapes (3-4 tones) or ordered dithering, never posterized blobs. Both side edges: glowing lava rivers (4 tones from deep red to pale yellow) hugging jagged rock spires, a few thin smoke plumes drawn as stepped pixel shapes, tiny ember specks. Light from the top left. Keep the composition, palette and level of detail of the existing fire.png sides, and match the clean floor rendering of light.png and star.png. Output file name: fire.png, 240x424. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 240x424 세로 화염 지역 배경 다시 그리기. 중앙 현무암 바닥은 균일한 갈라짐 무늬와 손으로 찍은 3~4단 음영만, 얼룩 덩어리 금지. 양옆 용암 강(4단)과 바위 첨탑·연기는 유지. 왼쪽 위 빛, light/star 배경 수준의 깔끔한 바닥.

**2. [보류] 숲 봉인석: 잡티 이끼와 튀는 연두색** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/지역_봉인석/stone_forest.png`
- 문제: 윗면 이끼가 무작위 점을 흩뿌린 잡음 픽셀이고, 연두색이 형광에 가까워 다른 6개 비석의 어두운 톤에서 혼자 튄다. 나이테 고리도 모서리가 뭉개져 문양이 읽히지 않는다.
- 함께 본 지적 — 통일감: 다른 6개 봉인석은 모두 벽돌·돌 옆면의 원형 단 위에 속성 문양을 새긴 같은 형태인데, stone_forest만 잔디 윗면+흙 옆면이라 '봉인 비석' 세트에서 혼자 다른 물건처럼 보인다. 색 수도 15색으로 가장 많다.
- 크기 88x64, 배치 한 장 (내용은 x3~85, y18~64), 기준점 아래 가운데
- 맞출 파일: `art_catalog/13_지도/지역_봉인석/stone_fire.png`, `art_catalog/13_지도/지역_봉인석/stone_star.png`, `art_catalog/13_지도/지역_봉인석/stone_dark.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw stone_forest.png: a round seal pedestal for the forest region, seen from the same 3/4 top-down angle as the other region seal stones, 88x64 canvas with the pedestal occupying x3-85 and y18-64 exactly like stone_fire.png, anchored at bottom centre, transparent above. Shape: a thick tree-stump disc; top face shows clean concentric growth rings in 3 warm brown tones forming a readable glowing rune ring in muted moss green, with a few small moss clumps drawn as solid clustered shapes (not scattered single pixels); side wall is dark bark with vertical grooves and a short mossy overhang along the rim. Use a muted, deep forest-green palette (4 tones) that sits with the dark tones of stone_fire.png, stone_dark.png and stone_star.png; no neon lime. Light from the top left: left side lit, right side in shadow. Output file name: stone_forest.png, 88x64. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 88x64 숲 봉인석 다시 그리기(내용 위치 x3~85·y18~64, 아래 가운데 기준). 나무 그루터기 원판, 윗면 나이테 3단 + 차분한 이끼색 룬 고리, 이끼는 덩어리로만. 형광 연두 대신 깊은 숲색 4단, 왼쪽 위 빛.

**3. [보류] 영혼의 성좌 지역 배경: 혼자 정면 시점·평평한 채색** (급함, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/star.png`
- 문제: 다른 6개 지역 배경은 모두 위에서 내려다본 길(양옆 지형, 가운데 길) 구도에 거친 질감 채색인데, star.png만 정면 시점(지평선·산·하늘)에 단색 면 위주의 단순한 채색이라 지역을 넘길 때 다른 게임 그림처럼 튄다. 바닥의 원형 궤도선도 장식 없이 밋밋해 같은 폴더 밀도(44색)가 가장 낮다.
- 함께 본 지적 — 가독성·개성: 아래쪽에 단색 갈색 이중 원(점 4개)이 그려져 있어 바로 옆에 놓인 성좌 봉인석(금빛 원)과 겹쳐 보이고, 누를 수 있는 표식이나 덜 그린 자리처럼 읽힌다. 바닥색도 보라라서 망자의 계곡(dark.png)과 색이 비슷하다.
- 크기 240x424, 배치 한 장, 기준점 전체 화면(가운데 기준, 세로형 cover로 늘려 씀)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/dark.png`, `art_catalog/13_지도/세계지도_지역/light.png`, `art_catalog/13_지도/세계지도_지역/border.png`, `art_catalog/13_지도/세계지도_지역/world.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Full-frame vertical region backdrop for the 'Constellation Sanctum' region, 240x424 px, seen from the same high top-down three-quarter camera as the other region backdrops: a stone path runs from the bottom edge up to the top edge through the middle third of the frame, framed on both sides by terrain. Terrain: dark violet-blue rock ledges with broken star-marked stone pillars and small floating rock shards on the left and right edges; the path is worn indigo flagstones with faint inlaid gold star-chart lines and a few glowing pale-cyan star points; at the top of the frame the path reaches a low stair toward a distant shrine (only its first steps visible, no sky, no horizon). Keep the central path area calm and mid-dark so pads and character sprites read on top of it. Light from the upper left; shadows fall to the lower right. Palette: deep indigo #1a1932, violet #3b3566, slate blue, muted gold accents, pale cyan stars; detail density and texture roughness matching dark.png and border.png (the same overall colour count as the existing file (do not reduce it)). Replace art_catalog/13_지도/세계지도_지역/star.png, same size. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 영혼의 성좌 배경을 다른 지역처럼 위에서 본 세로 길 구도로 다시 그림. 양옆은 별 문양 바위·부서진 기둥, 가운데는 금빛 별자리 선이 박힌 남보라 돌길, 위쪽은 신전 계단 시작만. 하늘·지평선 없음, 빛은 왼쪽 위, dark/border와 같은 밀도. 240x424.

**4. [보류] 성좌의 섬: 세계지도 위에서 혼자 단순한 아이콘풍** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/isle.png`
- 문제: 세계지도(world.png)는 128색의 촘촘한 질감·잔디·절벽 묘사인데, 그 바로 위에 뜨는 isle.png는 18색 평면 채색의 아이콘 그림이라 한 화면 안에서 그림체가 둘로 갈린다. 섬 바닥 절벽도 world.png의 갈색 층진 절벽과 전혀 다른 매끈한 회보라색이다.
- 함께 본 지적 — 그림 품질: 세계지도(world.png) 위에 겹쳐 쓰이는데, world는 잔 디테일이 많은 고밀도 묘사인 반면 isle은 큰 면 위주 3~4색 단순 음영이라 같은 화면에서 픽셀 밀도가 달라 보인다. 바위 아랫면도 큰 사각 면 반복이라 성의 없어 보인다.
- 크기 90x123, 배치 한 장, 기준점 섬 바닥 뾰족 끝 기준 가운데(현재 bbox 4,3–85,119 유지)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/world.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Floating sky island for the world map, 90x123 px, same high top-down three-quarter view and the same rendering density as world.png (textured grass tufts, layered rock strata, small highlight pixels, the same overall colour count as the existing file (do not reduce it)). Top: a small round plateau with a white-marble domed shrine of six columns in the centre, a ring of short broken pillars around the rim, a faint gold star-circle inlaid in the floor, and a hovering pale-gold diamond crystal above the dome. Underside: an inverted rocky cone with layered strata in the same brown-grey and slate tones as the cliffs of world.png, cut by a thin glowing cyan vein spiralling down, with a few small rock shards floating beside it. Light from the upper left, shadow side on the lower right. Keep the overall silhouette and footprint of the current file so it sits in the same spot above the world map. Replace art_catalog/13_지도/세계지도_지역/isle.png, same size. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 세계지도 위 성좌의 섬을 world.png와 같은 밀도(질감 잔디·층진 절벽, 50~60색)로 다시 그림. 위는 흰 대리석 원형 신전과 금빛 별 원, 아래는 world.png 절벽색의 바위 원뿔에 청록 빛줄기. 실루엣·크기 90x123 유지.

**5. [보류] 어둠 지역 배경: 길 위 V자 색 띠** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/dark.png`
- 문제: 길 한가운데 보랏빛 바닥에 그라데이션을 몇 단계로 끊은 넓은 V자·세로 띠가 선명하게 남아 있어, 안개 표현이 아니라 색 단계 깨짐으로 보인다.
- 크기 240x424, 배치 한 장, 기준점 화면 전체(왼쪽 위 0,0)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/star.png`, `art_catalog/13_지도/세계지도_지역/border.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw dark.png, a 240x424 portrait full-frame region background for a haunted graveyard area, seen from a high top-down angle along a path running from bottom to top. Centre: a dusty violet dirt path with scattered pebbles, dead leaves and thin dark root cracks; the mist over the path is drawn as a few soft-edged but hard-pixel cloud shapes or ordered dithering, never as wide straight or V-shaped colour bands. Both sides: twisted leafless trees, leaning tombstones, broken iron fence, small pale cyan wisp lights with tiny pixel halos. Palette: 4-5 shading steps of violet and blue-grey plus a pale cyan accent. Light from the top left. Keep the existing layout and props of dark.png. Output file name: dark.png, 240x424. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 240x424 어둠(묘지) 지역 배경 다시 그리기. 길 위 안개는 구름 모양 덩어리나 규칙 디더로만, V자·세로 색 띠 금지. 양옆 마른 나무·비석·철책·청록 도깨비불은 유지, 보라 4~5단, 왼쪽 위 빛.

**6. [보류] 숲 지역 배경: 계단 모양 빛줄기와 텅 빈 길** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/forest.png`
- 문제: 길 위 햇빛 줄기가 각진 계단형 다각형으로 끊겨 있고, 길 자체는 거의 한 색 덩어리라 양옆의 촘촘한 풀·뿌리 묘사와 밀도 차이가 크다.
- 함께 본 지적 — 통일감: 게임 규칙은 왼쪽 위 빛인데 forest.png의 큰 빛줄기 두 개는 오른쪽 위에서 왼쪽 아래로 비스듬히 떨어진다. 같은 폴더 water.png는 왼쪽 위에서 들어와 두 지역의 빛 방향이 서로 반대다.
- 크기 240x424, 배치 한 장, 기준점 화면 전체(왼쪽 위 0,0)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/light.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw forest.png, a 240x424 portrait full-frame region background for an ancient deep forest, seen from a high top-down angle along a mossy dirt path running from bottom to top. Centre path: packed earth with small stones, fallen leaves, moss patches and faint footprints so it carries the same detail density as the sides. Light shafts: 2-3 diagonal sunbeams from the top left drawn with straight clean edges and one lighter tone step (or a sparse ordered dither), not jagged stair-stepped polygons. Both sides: huge gnarled roots, ferns, mushrooms with pale caps, firefly specks. Palette: 4-5 deep greens, 3 earth browns. Keep the existing layout of forest.png. Output file name: forest.png, 240x424. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 240x424 숲 지역 배경 다시 그리기. 가운데 흙길에 돌·잎·이끼를 채워 양옆과 밀도 맞춤. 빛줄기는 왼쪽 위에서 오는 곧은 2~3줄, 한 단계 밝은 색만(계단형 금지). 뿌리·고사리·버섯·반딧불 유지.

**7. [보류] 냉기 지역 배경: 바닥 전체의 사선 줄무늬 띠** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/water.png`
- 문제: 얼음 바닥 전체에 넓은 사선 띠가 일정 간격으로 반복돼 빛 표현이 아니라 색 단계 띠처럼 보이고, 얼음 결·균열 묘사를 덮어 버린다.
- 함께 본 지적 — 통일감: 다른 지역 배경은 외곽선 없이 질감으로 형태를 잡는데 water.png만 바위·얼음에 굵은 남색 선을 두르고 바닥 전체에 같은 간격의 빛 줄무늬를 깔아 만화 컷처럼 보인다. 지역을 넘길 때 그림체 차이가 느껴진다.
- 크기 240x424, 배치 한 장, 기준점 화면 전체(왼쪽 위 0,0)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/light.png`, `art_catalog/13_지도/세계지도_지역/star.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw water.png, a 240x424 portrait full-frame region background for a frozen canyon, seen from a high top-down angle along an icy floor running from bottom to top between cracked blue stone cliffs with hanging icicles. Floor: frosted pale-blue ice with clear crack lines, a few frozen puddles showing deeper blue, scattered snow pebbles and small ice crystal clusters; brightness falls off from the top left using hand-placed tone shapes, with at most one or two broad light beams, never repeating evenly spaced diagonal stripes. Palette: 5 blues from near-navy to near-white. Keep the existing cliffs and crystal props of water.png. Output file name: water.png, 240x424. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 240x424 냉기(얼음 협곡) 배경 다시 그리기. 얼음 바닥은 균열·얼어붙은 웅덩이·결정으로 채우고, 빛은 왼쪽 위에서 손으로 찍은 명암, 빛줄기는 많아야 1~2줄. 반복 사선 띠 금지. 파랑 5단.

**8. [보류] 냉기 봉인석: 윗면이 얼룩지고 문양이 안 읽힘** (보통, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/지역_봉인석/stone_water.png`
- 문제: 윗면이 크고 작은 파랑 얼룩 덩어리로만 채워져 가운데 룬 고리가 거의 보이지 않고, 흰 테두리와 밝은 하늘색이 붙어 형태가 흐릿하다. 다른 비석처럼 고리 문양이 또렷해야 한다.
- 함께 본 지적 — 가독성·개성: 몸통 전체가 연하늘·흰색이라 만년설 요새 바닥(water.png)의 연한 얼음색과 겹쳐 외곽선 말고는 구분이 약하다.
- 크기 88x64, 배치 한 장 (내용은 x3~85, y18~64), 기준점 아래 가운데
- 맞출 파일: `art_catalog/13_지도/지역_봉인석/stone_star.png`, `art_catalog/13_지도/지역_봉인석/stone_dark.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw stone_water.png: a round seal pedestal for the frost region, same 3/4 top-down angle, same silhouette and placement as stone_star.png (88x64 canvas, pedestal at x3-85 and y18-64, anchored at bottom centre, transparent above). Top face: smooth frozen ice in 3 blues with a clearly readable double rune ring in near-white with a few small rune ticks, framed by a darker blue rim so the ring stands out; one or two crisp crack lines. Side wall: blue stone blocks with short icicles hanging from the rim, left side lit and right side in shadow (light from the top left). Keep strong value contrast between rim, top face and ring. Output file name: stone_water.png, 88x64. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 88x64 냉기 봉인석 다시 그리기(stone_star와 같은 형태·위치). 윗면은 3단 파랑 얼음에 흰색 이중 룬 고리를 또렷하게, 진한 파랑 테두리로 대비. 옆면 푸른 돌+고드름, 왼쪽 위 빛.

**9. [보류] 백은 대성당 배경: 흐린 이끼 폐허라 세계지도·전장과 색이 다름** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/light.png`
- 문제: 세계지도의 성광 지역은 흰·연보라 설산과 하얀 대성당, 전장 배경 light_tall.png는 흰 대리석+금 무늬인데, light.png는 누런 이끼가 덮인 어두운 회갈색 폐허라 같은 지역으로 안 읽힌다. 빛도 화면 위 가운데에서 둥글게 번져 왼쪽 위 규칙과 어긋난다.
- 크기 240x424, 배치 한 장, 기준점 전체 화면
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/light_tall.png`, `art_catalog/13_지도/세계지도_지역/world.png`, `art_catalog/13_지도/세계지도_지역/border.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Full-frame vertical region backdrop for the 'White Silver Cathedral' holy-light region, 240x424 px, high top-down three-quarter view like the other region backdrops: a wide processional path of pale cream-white marble flagstones runs from the bottom edge to the top edge through the middle, with thin inlaid gold lines and a small gold sun emblem every so often; on both sides, white marble colonnades, kneeling angel statues and low balustrades, with patches of light snow at the edges; at the top of the frame the first steps of a cathedral stair. Light from the upper left as one or two flat stepped bands of warm pale light (hard edges, no radial glow), shadows in cool lavender-grey on the lower right. Palette: white #e8e4dc, cream, lavender-grey shadows, muted gold #c8a24a accents, no mossy yellow-brown. Keep the central path calm so pads and sprites read on top. Detail density like border.png. Replace art_catalog/13_지도/세계지도_지역/light.png, same size. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 백은 대성당 배경을 흰 대리석+금 무늬 행렬길로 다시 그림. 양옆 흰 기둥·천사상·눈, 위쪽 대성당 계단. 빛은 왼쪽 위 단단한 띠, 그림자는 연보라 회색. 누런 이끼·둥근 빛 번짐 없앰. light_tall·세계지도 색과 맞춤.

**10. [보류] 성광 봉인석: 밝은 돌바닥 위에서 묻힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/지역_봉인석/stone_light.png`
- 문제: 크림색 몸통이 백은 대성당 바닥(light.png)의 밝은 돌길과 거의 같은 밝기라, 길 화면에서 관문 자리가 잘 안 보인다.
- 크기 88x64, 배치 한 장, 기준점 아래 가운데(받침 바닥)
- 맞출 파일: `art_catalog/13_지도/지역_봉인석/stone_border.png`, `art_catalog/13_지도/지역_봉인석/stone_star.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the holy light region stage platform: a short round stone pedestal seen from a three-quarter top view, 88x64 px, single image, anchored at the bottom centre, same shape, ellipse proportions and thickness as stone_border.png and stone_star.png. Top face: polished ivory marble with a bright gold ring and a small glowing golden sun disc in the centre, as now. Side wall: change it to a much darker warm bronze-brown band (dark value) with small gold rivet dots, and add a 1-2 px dark shadow line under the top rim, so the platform separates clearly from a pale cream cobblestone ground. Light from the upper left. Replace file stone_light.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): stone_light.png(88x64, 아래 가운데 기준). 윗면 상아 대리석+금빛 고리+해 무늬는 유지, 옆면을 짙은 청동 갈색 띠로 바꾸고 윗테 아래 그림자 줄을 넣어 밝은 돌바닥 위에서 떠 보이게.

**11. [보류] 화염 봉인석: 어두운 용암 바닥에 묻힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/지역_봉인석/stone_fire.png`
- 문제: 검은 현무암 몸통이 용암 화구의 어두운 갈색 바닥과 밝기가 같아, 용암 균열 몇 줄만 보이고 관문 자리 모양이 잘 안 잡힌다.
- 크기 88x64, 배치 한 장, 기준점 아래 가운데(받침 바닥)
- 맞출 파일: `art_catalog/13_지도/지역_봉인석/stone_dark.png`, `art_catalog/13_지도/지역_봉인석/stone_border.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the fire region stage platform: a short round pedestal seen from a three-quarter top view, 88x64 px, single image, anchored at the bottom centre, same shape, ellipse proportions and thickness as stone_border.png and stone_dark.png. Top face: dark basalt with branching glowing lava cracks, as now, but add a continuous 1-2 px bright orange-to-yellow glowing rim along the whole top edge of the ellipse and a lighter grey-brown highlight on the upper-left part of the top face, so the platform silhouette stands out on a dark brown volcanic ground. Side wall: dark basalt with a few short vertical lava seams. Light from the upper left. Replace file stone_fire.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): stone_fire.png(88x64, 아래 가운데 기준). 현무암+용암 균열은 유지하되 윗면 둘레 전체에 밝은 주황·노랑 테를 두르고 윗면 왼쪽 위에 밝은 하이라이트를 넣어 어두운 용암 바닥에서 모양이 보이게.

**12. [보류] 세계지도: 만년설 요새와 백은 대성당이 둘 다 흰 회색** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/world.png`
- 문제: 위쪽 왼편(냉기)과 오른편(성광) 구역이 둘 다 흰 눈산+회색 건물이라 이름표를 가리면 어느 쪽이 성광인지 구분이 안 된다. 다른 구역(초록 숲·붉은 화산·보라 계곡)처럼 색만으로 속성이 보여야 한다.
- 크기 384x367, 배치 한 장, 기준점 아래 가운데(섬 밑동), 지역 위치는 코드의 퍼센트 좌표에 맞춰 그대로
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/light.png`, `art_catalog/13_지도/세계지도_지역/water.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Revise the world map island, 384x367 px, single image, round floating island seen from a three-quarter top view, transparent outside the island. Keep every region in exactly the same place and size as in the current world.png: frost fortress on snowy mountains at upper left, holy cathedral town at upper right, ancient forest at left, volcano at right, haunted purple valley at bottom, the small border village with farm fields in the centre, and the dirt roads joining them. Change only the upper-right holy region: recolour its mountains and ground to warm ivory and pale gold, give the cathedral white walls with gold roofs and a soft golden halo of light rays above it, and add small golden banners, so it reads warm gold. Push the upper-left frost region to cooler icy blue and cyan with blue-shadowed snow, so the two top regions are clearly different by colour alone. Light from the upper left. Replace file world.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): world.png(384x367) 구역 배치는 그대로 두고, 오른쪽 위 성광 구역을 따뜻한 상아·금색(금빛 지붕, 빛줄기, 금 깃발)으로, 왼쪽 위 냉기 구역은 더 차가운 얼음 파랑으로 옮겨 색만으로 두 구역을 구분.

**13. [보류] 변경 마을 배경: 등불 빛무리가 격자 점 모양** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/세계지도_지역/border.png`
- 문제: 등불 주변 노란 빛무리가 둥근 그라데이션을 색 수만 줄인 결과라 격자형 점무늬로 깨져 있고, 길 바닥에도 흐릿한 점 노이즈가 넓게 깔려 있다.
- 크기 240x424, 배치 한 장, 기준점 화면 전체(왼쪽 위 0,0)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/light.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw border.png, a 240x424 portrait full-frame region background for a frontier village at dusk, seen from a high top-down angle along a wide dirt road running from bottom to top. Keep the existing layout: wooden houses with slate roofs at the corners, low dry-stone walls along both road edges, broken wooden fences, a cart, iron street lamps. Lamp glow: each pool of light is 2-3 concentric hard-edged tone rings of warm amber (or a clean ordered dither), never a grid of scattered dots. Road: packed brown earth with wheel ruts, small stones and dry grass tufts drawn deliberately, no blurry dot noise. Palette: 4-5 warm browns, 3 slate greys, 3 amber tones. Light from the top left plus local lamp light. Output file name: border.png, 240x424. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 240x424 변경 마을 배경 다시 그리기(배치 유지). 등불 빛무리는 2~3겹 딱 떨어지는 호박색 고리나 규칙 디더로, 격자 점 금지. 흙길은 바퀴자국·돌·마른 풀을 의도적으로 찍고 흐린 점 잡음 제거.

**14. [보류] 시련의 탑: 흔한 성탑이라 '성좌의 탑' 느낌이 없음** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/13_지도/시련의탑/tower.png`
- 문제: 홈 화면 칩(높이 32px, 작은 화면 26px)에서 회색 돌탑+빨간 깃발로만 보여, 일반 성 아이콘과 다를 바 없고 지역 클리어 깃발(flag.png)의 빨강과도 겹친다.
- 크기 40x56, 배치 한 장, 기준점 아래 가운데(탑 밑동)
- 맞출 파일: `art_catalog/13_지도/세계지도_지역/isle.png`, `art_catalog/13_지도/세계지도_지역/flag.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the trial tower icon: a tall, narrow, slightly tapering stone spire seen from the front, 40x56 px, single image, anchored at the bottom centre. Dark slate-blue stone with clearly stacked tiers separated by thin gold bands (suggesting many floors), two or three glowing pale-gold windows, and at the very top a floating four-point gold star crystal instead of a flag, with 2-3 tiny silver sparkle pixels around it, echoing the gold crystal above isle.png. No red anywhere, so it never looks like the red clear flag flag.png. The silhouette must stay readable when shown at 32 px high: keep the outline bold and the tier bands simple. Light from the upper left. Replace file tower.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): tower.png(40x56, 아래 가운데 기준). 짙은 청회색 층층 탑, 층마다 금띠, 금빛 창, 꼭대기는 빨간 깃발 대신 떠 있는 금빛 별 결정(isle.png와 맞춤). 빨강은 빼서 클리어 깃발과 안 겹치게, 32px에서도 실루엣이 읽히게.

### 14_카드_카드일러스트 — 6.5점
그림 품질 5.8 · 통일감 7.0 · 가독성·개성 6.6
- 그림 품질: 카드 배경 74장은 모두 144x180 불투명 전체 화면 그림인데, 65장은 72x90을 2배 키운 2x2 도트이고 9장(f_mage·f_vanguard·f_wyvern·f_cinder·l_cherub·l_guard·d_stag·w_wyrm·n_raider)은 1px 원본 해상도의 매끈한 그라데이션 그림이라 도트 밀도가 섞여 있다. 2x 쪽도 색 수를 줄이며 생긴 체크무늬 디더가 화면 전체에 깔려 탁하고, #080911 외곽선은 어디에도 없다(배경이라 큰 문제는 아님). 카드 뒷면·미발견·팩 12장은 58색 안쪽으로 깔끔하고 딱딱한 도트라 품질이 좋다. 참고: f_cerberus/f_imp/f_wolf, w_cannon/w_glacier/w_knight, l_paladin/l_squire/l_cleric처럼 거의 같은 구도의 변형본이 많다(통일감·개성 관점 몫).
- 통일감: 속성별 색 구성(화염 적갈·냉기 남청·대지 녹색·성광 남색+금·어둠 청록/자홍)과 카드팩 8종의 퀼팅·금테 디자인은 한 세트로 잘 묶여 있다. 그러나 카드 배경 86장 중 77장은 2x2 픽셀 덩어리(실제 72x90)인데 9장(l_cherub, f_mage, d_stag, l_guard, w_wyrm, n_raider, f_vanguard, f_cinder, f_wyvern)은 1px 촘촘한 도트라 같은 속성 안에서도 그림체가 둘로 갈리고, l_cherub(대낮 크림색)·f_mage(회색 서재)는 색감까지 세트에서 벗어난다. 참고로 같은 구도를 거의 그대로 재사용한 배경이 많아(예: w_cannon/w_glacier/w_knight, g_drake/g_golem/g_lindwurm, f_phoenix/f_whelp) 통일감은 높지만 단조롭다.
- 가독성·개성: 카드팩 8종·뒷면·미발견 그림은 속성 색과 문양(불꽃·나무·삼지창·사슴뿔 등)이 뚜렷해 작게 봐도 잘 구분되고, UR 보스 배경 10장도 개성이 강하다. 반면 생물 카드 배경은 같은 구도를 2~3장씩 돌려 쓰는 경우가 많고(냉기 성벽 3장, 대지 유적 3장, 어둠 묘지 3장, 성광 어두운 성당 3장 등), 크리처와 같은 색·같은 밝기의 배경이 가운데를 채워 실제 손패 크기(약 94x110)에서 크리처 윤곽이 배경에 녹는다. 성광 배경 절반이 어두운 남회색이라 어둠 카드와, 무속성 n_cannon은 화염 카드와 색으로 헷갈린다.

**1. [보류] 화염 술사 배경: 도트 밀도 2배 + 매끈한 그림 + 화염 느낌 없음** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/화염/f_mage.png`
- 문제: 다른 카드 배경 65장은 72x90을 2배 키운 2x2 도트인데 이 그림만 144x180 원본 1px 해상도로, 부드러운 빛줄기·그라데이션이 섞인 사진 같은 그림이라 옆 카드와 나란히 두면 바로 튄다. 화면도 회색 대성당이라 화염 속성 색이 거의 없다.
- 함께 본 지적 — 통일감: 화염 카드 배경은 모두 붉은 용암·잿빛 하늘인데 이 그림만 회색 고딕 서재에 흰 빛줄기라 속성 색이 안 맞고, 도트도 1px 촘촘한 방식이라 2x2 덩어리인 다른 화염 배경과 밀도가 다르다.
- 크기 144x180, 배치 한 장, 기준점 해당 없음(전체 화면 배경)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/화염/f_cerberus.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/화염/f_knight.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card background for a fire-element battle mage: a dark volcanic sanctum interior, basalt pillars on both sides, a glowing orange-red rune circle on a cracked stone floor in the lower centre, two braziers, embers drifting, deep red-brown and charcoal palette with orange-yellow lava highlights, front-facing symmetrical view. Canvas: author at 72x90 px, then scale exactly 2x with nearest-neighbour to the final 144x180 px (every logical pixel must be a clean 2x2 block, same density as the other card backgrounds). Single image, no sheet. Keep the lower-centre third relatively calm and mid-dark because a creature sprite is drawn on top of it; light comes from the upper left. Use limited dithering only on small transition bands, never a full-frame checkerboard. Replace file: f_mage.png. Match: f_cerberus.png, f_knight.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 화염 술사용 화산 성소 배경을 72x90으로 그려 2배(2x2 도트)로 144x180에 맞춘다. 붉은 갈색·숯색 + 주황 용암 강조, 바닥 가운데 룬 원, 아래 가운데는 차분하게, 빛은 왼쪽 위. f_mage.png 교체.

**2. [보류] 칠흑성좌 신왕(UR) 배경: 도트 밀도 2배·매끈한 그라데이션** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/보스_UR/d_stag.png`
- 문제: 보스 UR 10장 중 이 그림만 1px 원본 해상도라 다른 보스 배경(2x2 도트)보다 디테일이 두 배 촘촘하고 일식 빛무리·별가루가 부드러운 그라데이션으로 그려져 있다. 가장 눈에 띄는 UR 카드라 우선 수정.
- 함께 본 지적 — 통일감: 다른 보스 UR 배경 9장은 2x2 픽셀 덩어리인데 d_stag만 1px 단위로 세밀해, 보스 카드를 나란히 놓으면 이 카드만 해상도가 두 배인 다른 그림체로 보인다.
- 크기 144x180, 배치 한 장, 기준점 해당 없음(전체 화면 배경)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/보스_UR/d_demon.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/보스_UR/l_sol.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
UR boss card background for a dark-element star-crowned stag king: a black eclipse with a thin pale-gold corona high in the centre, concentric faint star rings, gothic obsidian arches on both sides, a reflective dark marble floor with scattered star specks, near-black navy and violet palette with pale gold accents, front-facing symmetrical view. Render the corona as 3-4 hard colour bands, not a soft glow. Canvas: author at 72x90 px, then scale exactly 2x with nearest-neighbour to the final 144x180 px (every logical pixel must be a clean 2x2 block, same density as the other card backgrounds). Single image, no sheet. Keep the lower-centre third relatively calm and mid-dark because a creature sprite is drawn on top of it; light comes from the upper left. Use limited dithering only on small transition bands, never a full-frame checkerboard. Replace file: d_stag.png. Match: d_demon.png, l_sol.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 검은 일식과 금빛 테두리, 흑요석 아치, 반사 바닥을 72x90으로 그려 2배로 맞춘다. 빛무리는 3~4단 딱딱한 색띠로. d_stag.png 교체.

**3. [보류] 성좌궁 근위창병·집행동자 배경: 도트 밀도 2배** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_guard.png`
- 문제: l_guard.png와 l_cherub.png 두 장이 1px 원본 해상도의 매끈한 그림이라 다른 성광 배경 9장(2x2 도트, 디더 질감)과 밀도·질감이 다르다. 은하·대리석 반사·구름이 그라데이션으로 칠해져 있다.
- 함께 본 지적 — 통일감: 은하가 보이는 성좌궁 홀 그림으로 색은 맞지만 1px 촘촘한 도트라 2x2 덩어리인 다른 성광 배경(l_archon, l_wisp 등) 옆에서 선명도가 확 달라 보인다.
- 크기 144x180, 배치 한 장(같은 규칙으로 l_cherub.png도 다시 그림), 기준점 해당 없음(전체 화면 배경)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_archon.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_griffin.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Two light-element card backgrounds, drawn separately with identical rules. (1) l_guard.png: a celestial palace colonnade at night, navy-blue banners with gold trim hanging between pillars, a starry sky with a band of galaxy, polished blue marble floor with thin gold inlay lines. (2) l_cherub.png: a sunlit white-marble balcony above golden clouds, gilded arches on both sides, a distant cloud castle in the centre. Both front-facing and symmetrical, palette of navy, ivory and gold. Canvas: author at 72x90 px, then scale exactly 2x with nearest-neighbour to the final 144x180 px (every logical pixel must be a clean 2x2 block, same density as the other card backgrounds). Single image, no sheet. Keep the lower-centre third relatively calm and mid-dark because a creature sprite is drawn on top of it; light comes from the upper left. Use limited dithering only on small transition bands, never a full-frame checkerboard. Replace files: l_guard.png, l_cherub.png. Match: l_archon.png, l_griffin.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): l_guard(밤하늘 성좌궁 회랑)와 l_cherub(구름 위 흰 대리석 발코니)를 각각 72x90으로 그려 2배로 맞춘다. 남색·상아·금색. 두 파일 교체.

**4. [보류] 성광의 집행동자 배경: 혼자 대낮처럼 밝고 도트가 촘촘함** (급함, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_cherub.png`
- 문제: 다른 카드 배경 77장은 2x2 픽셀 덩어리(실제 72x90 해상도)인데 이 그림은 1px 단위로 촘촘하고, 평균 밝기가 176으로 나머지(45~112)보다 훨씬 밝은 크림·흰색이라 성광 세트 안에서도 다른 게임 그림처럼 튄다.
- 크기 144x180, 배치 한 장 (풀프레임 카드 배경), 기준점 캔버스 전체 (가운데 아래가 생물 서는 자리)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_pegasus.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_griffin.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_archon.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card background illustration for the holy-light creature 'cherub executor' (file to replace: l_cherub.png), front view, 144x180 px, single image. Scene: a marble sky balcony with gilded arches and balustrades looking out over a sea of clouds at dusk, a faint far-off celestial castle, warm gold light from behind the clouds, but kept in the dark fantasy holy palette of the other light cards: deep navy and violet sky, muted ivory stone, gold accents, overall mid-dark value (similar brightness to l_pegasus.png and l_griffin.png), never a bright white daytime scene. Paint it on a 72x90 pixel grid and scale it up exactly 2x with nearest-neighbour to 144x180, so every art pixel is a clean 2x2 block like the other 77 card backgrounds; no single-pixel detail. Empty centre stage area in the lower-middle for the creature sprite, symmetrical framing, soft light from the back-centre with a slight upper-left key. Match l_pegasus.png, l_griffin.png and l_archon.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): l_cherub 교체: 구름 위 대리석 발코니는 유지하되 남색·보라 하늘과 금빛 포인트로 어둡게(l_pegasus 밝기 수준). 72x90으로 그려 2배 확대한 2x2 도트 덩어리로 맞춤.

**5. [보류] 빙하 골렘 배경: 골렘이 배경에 녹아 사라짐** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_glacier.png`
- 문제: 얼음색 골렘이 같은 얼음색 눈 덮인 성벽 위에 놓여 손패 크기(약 94x110)에서 몸 윤곽이 배경과 섞인다. 게다가 w_cannon·w_knight와 거의 같은 성벽 그림이라 세 카드가 구분되지 않는다.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데 아래(크리처가 서는 바닥)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_cannon.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_knight.png`, `art_catalog/05_냉기/생물_스탠딩/glacier.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "glacier golem" (w_glacier). Scene: the inside of a deep glacier crevasse at night, two tall jagged ice walls framing the left and right edges, a narrow strip of dark starry sky at the top, a flat packed-snow floor in the lower third. Colour plan: the centre behind the creature must be DARK deep navy and slate (#10182a to #1e2c48 range) so a pale icy-blue golem reads clearly; keep bright cyan highlights only on the ice wall edges and a few falling snow pixels. No castle walls or battlements (those belong to w_cannon and w_knight). Light from the upper left. Match the colour family of w_cannon.png and w_knight.png but make the composition clearly different. Replace file: w_glacier.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 빙하 골렘 카드 배경을 새로 그린다. 밤의 빙하 틈새, 좌우 얼음벽, 위쪽 좁은 별하늘, 아래 눈바닥. 가운데는 어두운 남색으로 비워 연한 얼음 골렘이 또렷이 보이게 하고, 성벽은 넣지 않는다(w_cannon·w_knight와 구분).

**6. [보류] 바위 수호자 배경: 회색 골렘이 회색 돌 유적에 묻힘** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/대지/g_golem.png`
- 문제: 회색 바위 골렘이 회색 돌 아치·돌바닥 위에 서서 손패에서 형체가 거의 안 보인다. g_drake·g_lindwurm과 같은 유적 그림이라 대지 카드 셋이 같은 배경을 나눠 쓴다.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데 아래(크리처가 서는 바닥)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/대지/g_drake.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/대지/g_archer.png`, `art_catalog/08_대지/생물_스탠딩/golem.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "rock guardian" (g_golem). Scene: a sunlit mountain quarry clearing inside the forest, a few big mossy boulders and broken standing stones at the far left and right edges, green canopy leaves at the top corners, packed earth floor in the lower third. Colour plan: the area behind the creature is a WARM bright olive-and-ochre haze (light yellow-green sky gap) so the grey stone golem stands out as a darker silhouette; avoid grey stone in the centre. No ruined arches or stone stairs (those belong to g_drake and g_lindwurm). Light from the upper left. Replace file: g_golem.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 바위 수호자 카드 배경. 숲속 채석장 공터, 좌우 끝에만 이끼 바위, 위 모서리에 잎. 가운데는 밝은 황록빛으로 비워 회색 골렘이 어두운 실루엣으로 보이게 한다. 아치·계단 유적은 쓰지 않는다.

**7. [보류] 묘지 해골졸병 배경: 회색 해골이 회색 안개에 묻힘** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/어둠/d_bone_pawn.png`
- 문제: 회색 해골병이 회색·청록 안개 묘지 위에 서서 손패 크기에서 뼈 윤곽이 배경과 섞인다. d_grave_hound·d_skeleton과 같은 묘지 그림이라 어둠 카드 셋이 구분되지 않는다.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데 아래(크리처가 서는 바닥)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/어둠/d_skeleton.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/어둠/d_grave_hound.png`, `art_catalog/07_어둠/생물_스탠딩/skeleton_pawn.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "graveyard bone pawn" (d_bone_pawn). Scene: an open burial pit at the bottom of a sunken crypt yard, crooked wooden grave markers and a broken shovel at the left and right edges, a low stone wall and one leaning dead tree at the top, a large pale sickly-green full moon partly hidden by clouds in the upper right. Floor: dark churned soil in the lower third. Colour plan: the centre behind the creature is very dark violet-black soil and shadow so the bone-white skeleton pops; keep the misty teal only in the sky band. No iron gate or tombstone row (those belong to d_skeleton and d_grave_hound). Light from the upper left. Replace file: d_bone_pawn.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 묘지 해골졸병 카드 배경. 가라앉은 묘역의 구덩이, 좌우 나무 묘표와 부서진 삽, 오른쪽 위 병든 초록 달. 가운데는 아주 어두운 흙색으로 비워 흰 뼈가 튀게 한다. 철문·묘비 줄은 쓰지 않는다.

**8. [보류] 적염 창기병·와이번·잿불 정령 배경: 도트 밀도 2배** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/화염/f_vanguard.png`
- 문제: f_vanguard.png, f_wyvern.png, f_cinder.png 세 장이 1px 원본 해상도라 같은 화염 폴더의 f_cerberus·f_imp 등(2x2 도트)보다 훨씬 촘촘하고 연기·빛줄기에 부드러운 그라데이션이 섞여 있다.
- 함께 본 지적 — 통일감: 화염 배경 11장 중 f_vanguard(성문 다리)·f_cinder(용암 동굴)·f_wyvern(뼈 아치)이 1px 촘촘한 도트이고 나머지 8장은 2x2 덩어리라, 같은 속성 카드끼리 그림체가 둘로 갈린다. 세 장 모두 같은 방식으로 다시 그려야 한다.
- 크기 144x180, 배치 한 장(같은 규칙으로 f_wyvern.png, f_cinder.png도 다시 그림), 기준점 해당 없음(전체 화면 배경)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/화염/f_cerberus.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/화염/f_knight.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Three fire-element card backgrounds, drawn separately with identical rules. (1) f_vanguard.png: a burning fortress gate with a raised portcullis glowing orange, braziers lining a stone causeway. (2) f_wyvern.png: a volcanic valley framed by giant curved bone ribs, a lava river and an erupting volcano far away. (3) f_cinder.png: a dark lava cave with glowing cracks and rising smoke. All front-facing, red-brown and charcoal palette with orange-yellow lava, smoke drawn as 3 flat grey tones. Canvas: author at 72x90 px, then scale exactly 2x with nearest-neighbour to the final 144x180 px (every logical pixel must be a clean 2x2 block, same density as the other card backgrounds). Single image, no sheet. Keep the lower-centre third relatively calm and mid-dark because a creature sprite is drawn on top of it; light comes from the upper left. Use limited dithering only on small transition bands, never a full-frame checkerboard. Replace files: f_vanguard.png, f_wyvern.png, f_cinder.png. Match: f_cerberus.png, f_knight.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 불타는 성문·뼈 협곡·용암 동굴 세 장을 72x90으로 그려 2배로 맞춘다. 연기는 회색 3단 평면. 세 파일 교체.

**9. [보류] 해류 비룡·흑랑 유격기병 배경: 도트 밀도 2배** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_wyrm.png`
- 문제: w_wyrm.png와 n_raider.png가 1px 원본 해상도의 매끈한 그림이라 각각 냉기·무속성 폴더의 다른 배경(2x2 도트)과 밀도가 다르다. 물속 빛줄기, 흙먼지 하늘이 그라데이션으로 칠해져 있다.
- 함께 본 지적 — 통일감: 다른 냉기 배경은 어두운 남청색 바다·얼음인데 이 그림은 밝은 모래 해저에 청록 톤이 강하고 1px 도트라, 냉기 세트 안에서 색감과 밀도가 모두 따로 논다.
- 크기 144x180, 배치 한 장(같은 규칙으로 무속성/n_raider.png도 다시 그림), 기준점 해당 없음(전체 화면 배경)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_crab.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/무속성/n_captain.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Two card backgrounds, drawn separately with identical rules. (1) w_wyrm.png (water/ice element): an underwater rocky canyon, teal light shafts from the surface drawn as 3 hard bands, pale coral on both sides, sandy floor in the lower centre, deep teal and navy palette. (2) n_raider.png (neutral element): a war camp road between sharpened wooden palisades, two burning braziers, tattered banners, dusty brown sky, cracked hexagonal flagstones. Both front-facing. Canvas: author at 72x90 px, then scale exactly 2x with nearest-neighbour to the final 144x180 px (every logical pixel must be a clean 2x2 block, same density as the other card backgrounds). Single image, no sheet. Keep the lower-centre third relatively calm and mid-dark because a creature sprite is drawn on top of it; light comes from the upper left. Use limited dithering only on small transition bands, never a full-frame checkerboard. Replace files: w_wyrm.png, n_raider.png. Match: w_crab.png, n_captain.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 물속 협곡(w_wyrm)과 목책 진영 길(n_raider)을 72x90으로 그려 2배로 맞춘다. 빛줄기는 3단 딱딱한 띠. 두 파일 교체.

**10. [보류] 2x 배경 전반: 화면 전체를 덮는 체크무늬 디더로 탁함 (대표 w_kraken·w_undine)** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_kraken.png`
- 문제: 2x2 도트 배경 65장 대부분이 색 수를 줄이면서 생긴 체크무늬 디더가 하늘·물·안개 전면에 깔려 있어 4배 확대하면 모래알처럼 지글거리고 형태가 흐릿하다. 특히 w_kraken·w_undine은 형태 없이 파란 디더 소용돌이뿐이라 가장 심하다.
- 크기 144x180, 배치 한 장(같은 규칙으로 냉기/w_undine.png도 다시 그림), 기준점 해당 없음(전체 화면 배경)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_crab.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_acolyte.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Two water-element card backgrounds, drawn separately with identical rules. (1) w_kraken.png: a deep ocean trench seen from inside, a dark whirlpool spiralling above, rocky trench walls with clear shapes on both sides, a few bubbles, faint tentacle silhouettes in the far dark. (2) w_undine.png: a spiralling vortex of water around a calm circular pool on a stone ledge in the lower centre. Navy and teal palette in 5 flat tone steps; shapes defined by flat colour areas and clean edges, dithering only in narrow 2-3 pixel transition bands. Canvas: author at 72x90 px, then scale exactly 2x with nearest-neighbour to the final 144x180 px (every logical pixel must be a clean 2x2 block, same density as the other card backgrounds). Single image, no sheet. Keep the lower-centre third relatively calm and mid-dark because a creature sprite is drawn on top of it; light comes from the upper left. Use limited dithering only on small transition bands, never a full-frame checkerboard. Replace files: w_kraken.png, w_undine.png. Match: w_crab.png, w_acolyte.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 크라켄 해구·운디네 소용돌이를 평면 5단 색으로 형태가 보이게 다시 그린다. 디더는 좁은 경계에만. 72x90→2배. 두 파일 교체. 다른 2x 배경도 같은 기준으로 점검 필요.

**11. [보류] 흑랑 유격기병 배경: 무속성 세트 중 혼자 1px 촘촘한 도트** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/무속성/n_raider.png`
- 문제: 말뚝 방책·화로가 있는 전쟁 야영지 그림으로 색감은 비슷하지만 1px 도트라 2x2 덩어리인 n_captain·n_merc와 나란히 보면 선명도가 다르다.
- 크기 144x180, 배치 한 장 (풀프레임 카드 배경), 기준점 캔버스 전체 (가운데 아래가 생물 서는 자리)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/무속성/n_captain.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/무속성/n_merc.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card background illustration for the neutral creature 'black wolf raider' (file to replace: n_raider.png), front view, 144x180 px, single image. Scene: a war camp road at dusk, sharpened wooden palisades and torn banners on both sides, two burning braziers, a cracked dirt and flagstone path leading to the centre, dusty brown-grey smoke sky; muted brown, ash grey and ember orange palette. Paint it on a 72x90 pixel grid and scale it up exactly 2x with nearest-neighbour to 144x180, so every art pixel is a clean 2x2 block like the other 77 card backgrounds; no single-pixel detail. Empty centre stage area in the lower-middle for the creature sprite, symmetrical framing, soft light from the back-centre with a slight upper-left key. Match n_captain.png and n_merc.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): n_raider 교체: 방책 야영지 구도 유지, 72x90→2배 확대 2x2 도트로.

**12. [보류] 백은 방패 시종 배경: 성광인데 어둡고, 회색 기사가 묻힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_squire.png`
- 문제: 어두운 회색 성당 안이라 성광(밝음·금빛) 속성이 색으로 읽히지 않고 어둠 카드처럼 보인다. 은갑 시종이 같은 회색 바닥에 묻히고, l_cleric·l_paladin과 같은 그림이다.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데 아래(크리처가 서는 바닥)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_cherub.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_griffin.png`, `art_catalog/06_성광/생물_스탠딩/squire_light.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "silver shield squire" (l_squire). Scene: a bright morning training yard of a white-stone holy citadel, white marble columns with gold caps at the left and right edges, hanging cream banners with a simple gold sun emblem (no letters), pale blue sky with soft cream clouds at the top, a polished light sandstone floor in the lower third. Colour plan: overall bright cream, ivory and warm gold so the card reads as the holy-light element at a glance; behind the creature use a slightly darker warm sand tone (mid value) so the silver-armoured squire keeps a dark outline against it. Not a dark cathedral interior (that is l_cleric and l_paladin). Light from the upper left. Match the brightness of l_cherub.png. Replace file: l_squire.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 백은 방패 시종 카드 배경. 밝은 아침의 흰 돌 성채 훈련장, 좌우 금장식 대리석 기둥, 크림색 깃발, 하늘색 하늘. 전체를 밝은 크림·금빛으로 해 성광으로 보이게 하고, 가운데는 중간 밝기 모래색으로 은갑이 보이게 한다.

**13. [보류] 빛의 위습 배경: 어둠 카드(초롱망령)와 헷갈림** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_wisp.png`
- 문제: 어두운 남회색 아치 방에 작은 금빛 점만 있어 d_lantern_wraith·tok_soul(어두운 청록 아치)과 작게 보면 구별이 어렵고 성광으로 읽히지 않는다. l_archon과도 같은 그림이다.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데(공중에 뜨는 크리처)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_cherub.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/성광/l_seraph.png`, `art_catalog/06_성광/생물_스탠딩/wisp.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "wisp of light" (l_wisp). Scene: a quiet sunlit meadow chapel garden at dawn, a small white stone shrine arch far in the background at the centre-top, tall pale grass and white lilies at the left and right edges, many tiny warm-gold floating light motes, soft peach-and-cream sky. Floor: light grass path in the lower third. Colour plan: bright and warm overall (cream, pale gold, soft green); the centre where the floating winged lantern creature sits is a calm mid-value warm peach so its gold glow and dark outline both read. No dark stone interior, no teal or cyan (those belong to the dark element d_lantern_wraith and tok_soul). Light from the upper left. Replace file: l_wisp.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 빛의 위습 카드 배경. 새벽 햇살 정원 예배터, 뒤쪽 작은 흰 돌 아치, 좌우 흰 백합, 금빛 빛가루. 밝고 따뜻한 색으로 하고 청록·어두운 석실은 쓰지 않아 어둠 카드와 구분한다.

**14. [보류] 고대 지룡 배경: 레어(★3) 카드인데 일반 카드와 같은 유적 배경** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/대지/g_lindwurm.png`
- 문제: ★3 Lv.3 카드인데 g_drake·g_golem과 같은 돌 유적 배경이라 특별함이 없고, 초록 용이 초록 이끼 배경에 섞여 머리·날개 윤곽이 손패에서 흐려진다.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데 아래(크리처가 서는 바닥)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/보스_UR/g_treant.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/대지/g_drake.png`, `art_catalog/08_대지/생물_스탠딩/lindwurm.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "ancient earth wyrm" (g_lindwurm). Scene: a vast underground root cavern, giant gnarled tree roots coming down from the ceiling and framing the left and right edges, glowing amber crystals embedded in the rock walls, a broken rocky ledge as the floor in the lower third. Colour plan: warm earthy brown and amber with deep umber shadow in the centre so the green-scaled wyrm reads clearly by hue contrast; keep greens only as small moss accents at the edges. Make it feel grander than the common earth backdrops (bigger scale, deeper space) but less ornate than the boss backdrop g_treant.png. No stone arches or stairs. Light from the upper left. Replace file: g_lindwurm.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 고대 지룡 카드 배경. 거대한 지하 뿌리 동굴, 천장에서 내려오는 뿌리, 벽의 호박빛 수정. 가운데는 짙은 갈색으로 해 초록 용이 색 대비로 보이게 한다. 일반 대지 배경보다 웅장하게, 보스 배경보단 수수하게.

**15. [보류] 마공학 공성포병 배경: 무속성인데 화염 카드처럼 보임** (보통, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/무속성/n_cannon.png`
- 문제: 주황 연기와 횃불이 화면 대부분을 덮어 작게 보면 화염 카드 배경(f_cannoneer 등)과 같은 색이다. 무속성은 회색·갈색·청회색 쪽으로 가야 속성이 색으로 구분된다.
- 함께 본 지적 — 그림 품질: 가운데부터 아래까지 베이지색 안개가 디더로 넓게 깔려 바닥과 하늘 경계가 사라지고, 그림 전체가 흐린 사진처럼 보인다. d_pact_imp.png도 가운데 보라 안개가 같은 문제.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데 아래(크리처가 서는 바닥)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/무속성/n_captain.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/무속성/n_raider.png`, `art_catalog/09_무속성/생물_토큰_스탠딩/archer_neutral.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "arcane-engineered siege gunner" (n_cannon). Scene: a siege workshop yard behind a fortress wall on an overcast day, wooden siege frames, stacked iron cannonballs and brass gears at the left and right edges, a grey stone curtain wall with one tower at the top, muddy cobblestone floor in the lower third. Colour plan: neutral palette only (slate blue-grey, weathered wood brown, dull brass), with at most one tiny lantern; no orange haze, no lava, no fire glow (orange belongs to the fire element). Keep the centre a calm mid grey-brown so the gunner sprite reads. Match the palette of n_captain.png and n_raider.png. Light from the upper left. Replace file: n_cannon.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 마공학 공성포병 카드 배경. 흐린 날 성벽 뒤 공성 작업장, 좌우 나무 틀·포탄·황동 톱니. 청회색·나무 갈색·탁한 황동만 쓰고 주황 연기·불빛은 빼 화염 카드와 구분한다.

**16. [보류] 별의 카드팩(개봉됨): 캔버스·팩 크기·밀도가 pack_star와 다름** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/카드외형_뒷면_미발견_카드팩/pack_star_claimed.png`
- 문제: 다른 카드팩은 모두 96x135 캔버스에 팩이 꽉 차는데 이것만 128x128 캔버스에 팩이 75x122로 작게 들어가 있고, 축소된 듯 무늬가 뭉개져 pack_star와 나란히 보면 같은 팩으로 안 보인다.
- 크기 96x135 (현재 128x128), 배치 한 장, 기준점 아래 가운데
- 맞출 파일: `art_catalog/14_카드_카드일러스트/카드외형_뒷면_미발견_카드팩/pack_star.png`, `art_catalog/14_카드_카드일러스트/카드외형_뒷면_미발견_카드팩/pack_water.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Opened version of the star card pack (file to replace: pack_star_claimed.png), front view, upright, same proportions and pixel scale as pack_star.png: navy quilted pack body, gold filigree corners, gold compass ring with the centre star dimmed to a dull teal to show it is used, crimped silver seals top and bottom, the top seal torn open and curled to the right. Canvas 96x135 px like the other packs (if the 128x128 canvas must stay, place the pack at exactly the same 94x133 size as pack_star.png, bottom-centre aligned). Anchor: bottom centre. Match pack_star.png and pack_water.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): pack_star_claimed 교체: pack_star와 같은 크기·도트 밀도로, 윗봉인만 찢기고 가운데 별을 흐리게. 캔버스 96x135(또는 128x128 유지 시 팩 크기 94x133).

**17. [보류] 물방울 슬라임 배경: 하늘색 슬라임이 청록 바닷속에 녹음** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_slime.png`
- 문제: 하늘색 반투명 슬라임이 같은 청록 바닷속 배경 위라 손패에서 윤곽이 약하다. w_crab·w_pikeman과 같은 산호 바닷속 그림을 나눠 쓴다.
- 크기 144x180, 배치 한 장(칸 없음), 세로 카드 배경, 기준점 가운데 아래(크리처가 서는 바닥)
- 맞출 파일: `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_wyrm.png`, `art_catalog/14_카드_카드일러스트/생물_보스_카드배경_일러스트/냉기/w_crab.png`, `art_catalog/05_냉기/생물_스탠딩/slime.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Card backdrop illustration, 144x180 px, single image (no sheet), portrait. A creature sprite is pasted on top at the lower-centre, so keep the centre-lower area (roughly x 30-114, y 60-160) as a calm, low-detail zone with few dither patterns and a clear value contrast against the creature; push detail and props to the edges and top. Same pixel density and perspective (eye-level, floor plane in the lower third) as the other backdrops in the folder. Subject: the backdrop for the card "water-drop slime" (w_slime). Scene: a frozen tide pool on a rocky shore at twilight, dark wet basalt rocks with small icicles at the left and right edges, a deep indigo sky with a few stars at the top, a flat dark ice sheet with faint cracks as the floor in the lower third. Colour plan: the centre behind the creature is dark indigo-black rock and ice so the light cyan translucent slime glows against it; keep cyan only as thin highlights on ice cracks. No underwater light rays or coral (those belong to w_crab and w_pikeman). Light from the upper left. Replace file: w_slime.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 물방울 슬라임 카드 배경. 황혼의 얼어붙은 바위 웅덩이, 좌우 젖은 검은 바위와 고드름, 위 남색 하늘. 가운데는 어두운 남흑색으로 해 하늘색 슬라임이 빛나 보이게 한다. 바닷속 빛줄기·산호는 쓰지 않는다.

### 15_etc — 6.7점
그림 품질 6.6 · 통일감 7.0 · 가독성·개성 6.6
- 그림 품질: UI 패널·버튼·벽돌·타일과 상인 NPC, 4개 속성 전장(dark·fire·forest·light, 각 48색)은 딱딱한 도트와 #080911 외곽선이 잘 지켜졌다. 반면 상점 상품 9개 중 6개(gem1~3·gift·gold·pass)는 64px에 색 380~820개, 외곽선 #120E1C의 얼룩진 질감이라 깔끔한 3개(noads·speed2x·gift_claimed)와 한 화면에서 그림 품질이 갈린다. 배경 중 altar·drill·guild·neutral·store·water는 색 500~1200개에 부드러운 빛 번짐·그라데이션이 섞여 있고(특히 water·altar), neutral은 자글자글한 노이즈, guild 배너에 글자 같은 무늬, guild_tall 왼쪽 위 검은 빈 공간, 상인 아랫도리 망토 얼룩, 보드 타일 안쪽 반투명 단계(12단계)도 작은 흠이다.
- 통일감: 속성 전장(어둠·화염·숲·성광)과 로비 시설(제단·길드·상점·소환·훈련장)은 같은 쿼터뷰 시점, 어두운 다크 판타지 톤, 따뜻한 촛불 광원으로 대체로 잘 맞고, UI 버튼·패널·상인 NPC도 #080911 외곽선으로 한 세트처럼 보인다. 그러나 냉기(water) 전장은 파란 필터를 씌운 듯한 단색·흐린 그림이라 세트에서 확 튀고, 무속성(neutral) 전장도 픽셀이 뭉개져 다른 전장보다 부드럽다. 상점 상품은 64px 6종(외곽선 없음·색 400~800개)과 128px 3종(64px를 2배 확대·#080911 외곽선·38색)으로 두 그림체가 섞여 있다.
- 가독성·개성: 속성 전장 배경은 화염(용암)·냉기(푸른 얼음)·성광(흰 대리석+금)·대지(숲 폐허)가 한눈에 갈려 개성은 좋지만, 실제 전투 화면(390x844, 배경 약 1.96배 확대)에서는 바닥 무늬가 너무 시끄럽고 밝아 6칸 보드 칸(tile_me/tile_foe)이 거의 보이지 않으며, 성광 전장에서는 흰·금색 유닛과 금색 아군 칸이 바닥에 묻힌다. 어둠 전장은 청회색+청록 도깨비불이라 냉기 쪽으로 읽히고, 무속성 전장은 보라 카펫 때문에 어둠처럼 보여 속성 구분이 흐리다. 상점 아이콘은 보석 주머니/골드 주머니/2배속은 잘 읽히나 광고 제거·패스 아이콘은 뜻이 바로 안 들어온다.

**1. [보류] 선물 상자: 받기 전·후 그림체가 다름** (급함, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/상점_상품일러스트/shop_gift.png`
- 문제: shop_gift.png는 색 476개짜리 뿌연 질감에 외곽선 #120E1C인데, 받은 뒤 그림 shop_gift_claimed.png는 색 38개·#080911 외곽선의 깔끔한 도트라 누르면 그림체가 바뀌어 보인다.
- 크기 64x64, 배치 한 장, 기준점 바닥 가운데(물건 밑면이 아래쪽 4px 여백 위)
- 맞출 파일: `art_catalog/15_etc/상점_상품일러스트/shop_noads.png`, `art_catalog/15_etc/상점_상품일러스트/shop_speed2x.png`, `art_catalog/15_etc/상점_상품일러스트/shop_gift_claimed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the shop product icon 'shop_gift.png': a closed navy-purple gift box tied with a gold ribbon and a big bow on top, same box shape, ribbon colours and proportions as the opened box in shop_gift_claimed.png, seen from a slight three-quarter top-down angle facing the viewer, lit from the upper left. Canvas 64x64 px, single image, object centred with its base resting about 4 px above the bottom edge, about 4 px margin on every side. Keep the same overall colour count as the existing file (do not reduce it), flat colour clusters, no noise or speckle texture inside shapes. Match the clean pixel density, outline and gold/navy palette of shop_noads.png, shop_speed2x.png and shop_gift_claimed.png (those are 64 px art stored at 2x; this file stays 64x64). Replace file art_catalog/15_etc/상점_상품일러스트/shop_gift.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 닫힌 남보라 선물 상자+금색 리본, 64x64. 열린 상자 shop_gift_claimed.png와 상자 모양·색·도트 밀도를 맞춰 다시 그림. 색 30~40개, 얼룩 질감 없이.

**2. [보류] 보석 상자(대): 색 818개 얼룩, 외곽선 색 틀림** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/상점_상품일러스트/shop_gem3.png`
- 문제: 64px 안에 색이 818개라 금장식과 보석 표면이 자글자글한 얼룩으로 보이고, 외곽선이 #080911이 아닌 #120E1C다. 같은 화면의 광고 제거·2배속 상품과 나란히 놓이면 흐린 그림처럼 튄다.
- 함께 본 지적 — 통일감: shop_gem1·gem2·gem3은 #080911 외곽선이 없고 색이 560~820개라 부드러운 그라데이션 느낌인데, 같은 상점 화면의 shop_noads·shop_speed2x·shop_gift_claimed는 38색에 #080911 외곽선을 쓴 딱딱한 도트라 나란히 놓이면 그림체가 갈린다.
- 크기 64x64, 배치 한 장, 기준점 바닥 가운데(물건 밑면이 아래쪽 4px 여백 위)
- 맞출 파일: `art_catalog/15_etc/상점_상품일러스트/shop_noads.png`, `art_catalog/15_etc/상점_상품일러스트/shop_speed2x.png`, `art_catalog/15_etc/상점_상품일러스트/shop_gift_claimed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the shop product icon 'shop_gem3.png': a large ornate open treasure chest, dark wood with heavy gold trim, overflowing with blue, cyan and violet crystal gems, two or three tiny 1-2 px white sparkles above, seen from a slight three-quarter top-down angle facing the viewer, lit from the upper left. Canvas 64x64 px, single image, object centred with its base resting about 4 px above the bottom edge, about 4 px margin on every side. Keep the same overall colour count as the existing file (do not reduce it), flat colour clusters, no noise or speckle texture inside shapes. Match the clean pixel density, outline and gold/navy palette of shop_noads.png, shop_speed2x.png and shop_gift_claimed.png (those are 64 px art stored at 2x; this file stays 64x64). Replace file art_catalog/15_etc/상점_상품일러스트/shop_gem3.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 큰 금장식 보물상자 가득 파랑·하늘·보라 보석, 64x64. 색 30~40개, 외곽선 #080911, shop_noads.png 수준으로 깔끔하게.

**3. [보류] 냉기 전장: 파란 단색 필터처럼 보여 다른 전장과 그림체가 다름** (급함, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/water_wide.png`
- 문제: 화면 전체가 파란색 한 계열이고 픽셀이 흐릿하게 뭉개져, 선명한 도트 덩어리와 따뜻한 횃불 포인트가 있는 화염·어둠·숲 전장과 같은 세트로 보이지 않는다. 벽·바닥 돌의 외곽선과 명암 단계도 거의 없다. water_tall.png도 똑같이 고쳐야 한다.
- 함께 본 지적 — 그림 품질: water_wide/tall은 색 800개 가까이, 바닥 전체가 파란 그라데이션으로 덮이고 분수 빛이 부드럽게 번져 다른 전장(fire·dark·forest·light, 각 48색)의 딱딱한 도트와 다르다. water_tall.png도 같이 고쳐야 한다.
- 크기 420x240 (세로판 water_tall.png는 240x430), 배치 한 장, 기준점 화면 전체(쿼터뷰 바닥 마름모가 가운데)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/fire_wide.png`, `art_catalog/15_etc/전장_및_로비시설_배경/dark_wide.png`, `art_catalog/15_etc/전장_및_로비시설_배경/forest_wide.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Frost element battle arena background, isometric three-quarter top-down view, same camera angle and floor diamond placement as fire_wide.png and dark_wide.png: a square stone arena floor in the centre, frozen ruined stone walls with icicles on the back-left and back-right edges, cracked ice sheets and frost-covered flagstones, two small glowing ice crystal clusters, a frozen fountain in the back corner. Palette: deep navy and slate stone in 4-5 clear steps, pale ice-cyan highlights, plus small warm amber torch or brazier accents at the corners so it shares the warm-cold contrast of the other arenas. Light from the upper left. Crisp readable pixel clusters with dark stone edge lines, same pixel density as fire_wide.png (one art pixel = one image pixel). Size 420x240; also make a vertical version 240x430 with the same content recomposed (water_tall.png). Replace water_wide.png and water_tall.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 냉기 전장 420x240(세로 240x430도). 화염·어둠 전장과 같은 쿼터뷰 시점, 얼어붙은 폐허 벽·고드름·얼음 바닥·얼음 결정, 남색·청회색 명암 4~5단계(전체 색 수는 기존 파일 수준 유지) + 얼음빛 하이라이트, 모서리에 따뜻한 화로 포인트, 왼쪽 위 빛, 흐림 없이 선명한 도트.

**4. [보류] 보드 칸 타일: 전투 화면에서 칸이 거의 안 보임** (급함, 지적: 통일감, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장타일_UI패널_버튼/tile_me.png`
- 문제: 1px 얇은 테두리에 어두운 반투명 속이라, 게임이 투명도 0.24로 깔면 화염·대지·성광 바닥 무늬에 완전히 묻혀 어디에 카드를 놓는지 알 수 없다. 금색 아군 칸은 성광 전장의 금 무늬와 같은 색이라 특히 사라진다(tile_foe 청록도 같은 문제).
- 함께 본 지적 — 통일감: tile_me에 반투명 픽셀이 900개 넘게 있어(tile_foe도 같은 구조), 불투명 픽셀만 쓰는 버튼·패널·상인 스프라이트와 처리 방식이 다르고 전장 배경 위에서 경계가 흐려 보인다.
- 크기 68x34, 배치 한 장 (tile_foe.png도 같은 크기로 같이 다시 그림), 기준점 마름모 가운데
- 맞출 파일: `art_catalog/15_etc/전장타일_UI패널_버튼/tile_foe.png`, `art_catalog/15_etc/전장_및_로비시설_배경/light_tall.png`, `art_catalog/15_etc/전장_및_로비시설_배경/fire_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the isometric board slot tile tile_me.png (ally side) and its twin tile_foe.png (enemy side), each 68x34 px, a 2:1 isometric diamond centred on the canvas, anchor at the diamond centre. The tile must stay readable when the game draws it at low opacity over very busy, bright floors (lava grid, mossy stone, white marble with gold inlay). Use a 2px-wide bright rim (outer 1px #080911 dark outline, inner 1px light rim), solid L-shaped corner brackets 6px long at all four corners, and a fill that is a flat mid-dark value (not transparent dots) so it darkens whatever floor is under it. Ally tile: warm amber-orange rim (avoid pale gold so it does not vanish on gold-inlaid floors) with a small centre rune dot. Enemy tile: crimson-magenta rim with the same structure, so ally and enemy differ by hue AND by a centre mark (ally: small circle, enemy: small x). Match the line style of the existing tile_foe.png and tile_me.png; replace both files. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 68x34 마름모 칸을 테두리 2px, 네 귀퉁이 꺾쇠, 불투명한 중간 어두운 속으로 다시 그림. 아군은 호박색(옅은 금 금지)+가운데 원, 적은 진홍색+가운데 x로 색과 모양 둘 다로 구분. tile_foe.png도 함께 교체.

**5. [보류] 성광 전장: 바닥이 너무 밝고 금 무늬가 보드 한가운데를 덮음** (급함, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/light_tall.png`
- 문제: 크림색 대리석과 굵은 금색 태양 만다라가 주인공 칸 바로 밑에 있어, 흰·금색 성광 유닛(근위병 등)과 금색 스탯 글씨·아군 칸이 바닥과 같은 색으로 묻힌다. 확대되면 금 선이 계단처럼 지글거려 더 시끄럽다.
- 크기 240x430 (light_wide.png 420x240도 같은 디자인으로), 배치 한 장, 기준점 없음(화면 꽉 채움)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/water_tall.png`, `art_catalog/15_etc/전장_및_로비시설_배경/fire_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the holy-light element battle arena background light_tall.png (240x430 px, portrait) and its landscape companion light_wide.png (420x240 px) with the same design. Elevated isometric view of a heavenly marble cathedral courtyard floating above clouds, stained-glass arches and angel statues along the top and side edges, light from the upper left. The central play area (the middle 70% of the floor, where a 2x3 grid of units stands on each side) must be calm and mid-value: warm grey-beige marble slabs in 2-3 close tones, low contrast, no strong inlay lines, so white-and-gold characters and pale gold UI read clearly on top. Move the gold sun mandala and gold inlay to the outer border of the floor and to the walls only, thin and muted. Keep the overall image noticeably brighter and warmer than the other arenas so it still reads as the holy-light stage, but keep the floor darker than pure white. Match the perspective, pixel density and wall height of water_tall.png and fire_tall.png; replace light_tall.png and light_wide.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 성광 전장 바닥 가운데를 차분한 회베이지 대리석(낮은 대비)으로 바꾸고, 금 만다라·금 무늬는 가장자리와 벽으로 옮겨 가늘게. 전체는 여전히 가장 밝고 따뜻하게 유지하되 바닥은 순백보다 어둡게. wide도 같은 디자인.

**6. [보류] 보석 상자(중): 얼룩 질감, 외곽선 색 틀림** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/상점_상품일러스트/shop_gem2.png`
- 문제: 색 663개, 외곽선 #120E1C. 나무결과 보석이 노이즈처럼 보여 작게 보이면 뭉개진다.
- 크기 64x64, 배치 한 장, 기준점 바닥 가운데(물건 밑면이 아래쪽 4px 여백 위)
- 맞출 파일: `art_catalog/15_etc/상점_상품일러스트/shop_noads.png`, `art_catalog/15_etc/상점_상품일러스트/shop_speed2x.png`, `art_catalog/15_etc/상점_상품일러스트/shop_gift_claimed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the shop product icon 'shop_gem2.png': a medium open wooden treasure chest with iron bands, half filled with blue and violet crystal gems, smaller and plainer than the large gold chest of shop_gem3, seen from a slight three-quarter top-down angle facing the viewer, lit from the upper left. Canvas 64x64 px, single image, object centred with its base resting about 4 px above the bottom edge, about 4 px margin on every side. Keep the same overall colour count as the existing file (do not reduce it), flat colour clusters, no noise or speckle texture inside shapes. Match the clean pixel density, outline and gold/navy palette of shop_noads.png, shop_speed2x.png and shop_gift_claimed.png (those are 64 px art stored at 2x; this file stays 64x64). Replace file art_catalog/15_etc/상점_상품일러스트/shop_gem2.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 중간 보물상자(철띠 나무)+보석 반쯤, 64x64. gem3보다 작고 소박하게. 색 30~40개, 외곽선 #080911.

**7. [보류] 보석 주머니(소): 얼룩 질감, 외곽선 색 틀림** (보통, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/상점_상품일러스트/shop_gem1.png`
- 문제: 색 564개, 외곽선 #120E1C. 주머니 천 안이 자글자글해 덩어리감이 약하다.
- 크기 64x64, 배치 한 장, 기준점 바닥 가운데(물건 밑면이 아래쪽 4px 여백 위)
- 맞출 파일: `art_catalog/15_etc/상점_상품일러스트/shop_noads.png`, `art_catalog/15_etc/상점_상품일러스트/shop_speed2x.png`, `art_catalog/15_etc/상점_상품일러스트/shop_gift_claimed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the shop product icon 'shop_gem1.png': a small navy cloth pouch tied with a gold cord, its open top showing a few blue and violet crystal gems, seen from a slight three-quarter top-down angle facing the viewer, lit from the upper left. Canvas 64x64 px, single image, object centred with its base resting about 4 px above the bottom edge, about 4 px margin on every side. Keep the same overall colour count as the existing file (do not reduce it), flat colour clusters, no noise or speckle texture inside shapes. Match the clean pixel density, outline and gold/navy palette of shop_noads.png, shop_speed2x.png and shop_gift_claimed.png (those are 64 px art stored at 2x; this file stays 64x64). Replace file art_catalog/15_etc/상점_상품일러스트/shop_gem1.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 남색 천 주머니+금색 끈, 위로 보석 몇 개, 64x64. 색 30~40개, 외곽선 #080911.

**8. [보류] 금화 자루: 얼룩 질감, 외곽선 색 틀림** (보통, 지적: 그림 품질, 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/상점_상품일러스트/shop_gold.png`
- 문제: 색 383개, 외곽선 #120E1C. 금화 더미가 노란 노이즈로 보여 동전 하나하나가 안 읽힌다.
- 함께 본 지적 — 통일감: shop_gold·shop_gift·shop_pass도 #080911 외곽선 없이 380~610색을 써서, 바로 옆의 열린 선물 상자(shop_gift_claimed, 38색·검정 외곽선)와 닫힌 선물 상자(shop_gift)가 서로 다른 그림처럼 보인다.
- 크기 64x64, 배치 한 장, 기준점 바닥 가운데(물건 밑면이 아래쪽 4px 여백 위)
- 맞출 파일: `art_catalog/15_etc/상점_상품일러스트/shop_noads.png`, `art_catalog/15_etc/상점_상품일러스트/shop_speed2x.png`, `art_catalog/15_etc/상점_상품일러스트/shop_gift_claimed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the shop product icon 'shop_gold.png': a bulging brown burlap sack with a stamped gold crown emblem, its open top heaped with clearly readable gold coins (each coin a 3-4 px ellipse with one highlight pixel), seen from a slight three-quarter top-down angle facing the viewer, lit from the upper left. Canvas 64x64 px, single image, object centred with its base resting about 4 px above the bottom edge, about 4 px margin on every side. Keep the same overall colour count as the existing file (do not reduce it), flat colour clusters, no noise or speckle texture inside shapes. Match the clean pixel density, outline and gold/navy palette of shop_noads.png, shop_speed2x.png and shop_gift_claimed.png (those are 64 px art stored at 2x; this file stays 64x64). Replace file art_catalog/15_etc/상점_상품일러스트/shop_gold.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 왕관 문양 갈색 자루 위로 금화 더미, 64x64. 동전마다 3~4px 타원+하이라이트 1점. 색 30~40개, 외곽선 #080911.

**9. [보류] 시즌 패스 문장: 얼룩 질감, 외곽선 색 틀림** (보통, 지적: 그림 품질, 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/상점_상품일러스트/shop_pass.png`
- 문제: 색 612개, 외곽선 #120E1C. 금 장식 별 모양이 흐릿해 가운데 보석 외에는 형태가 잘 안 잡힌다.
- 함께 본 지적 — 가독성·개성: 64x64 안에서 보석 박힌 나침반 별 모양만 작게 있어 보석 상품이나 장식처럼 보이고, 기간 패스/정기 상품이라는 뜻이 없다. 다른 상점 아이콘보다 덩어리도 작아 목록에서 약하다.
- 크기 64x64, 배치 한 장, 기준점 바닥 가운데(물건 밑면이 아래쪽 4px 여백 위)
- 맞출 파일: `art_catalog/15_etc/상점_상품일러스트/shop_noads.png`, `art_catalog/15_etc/상점_상품일러스트/shop_speed2x.png`, `art_catalog/15_etc/상점_상품일러스트/shop_gift_claimed.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the shop product icon 'shop_pass.png': an eight-pointed gold star medallion with a navy disc in the middle holding a single large faceted blue crystal, thin gold filigree ring, seen from a slight three-quarter top-down angle facing the viewer, lit from the upper left. Canvas 64x64 px, single image, object centred with its base resting about 4 px above the bottom edge, about 4 px margin on every side. Keep the same overall colour count as the existing file (do not reduce it), flat colour clusters, no noise or speckle texture inside shapes. Match the clean pixel density, outline and gold/navy palette of shop_noads.png, shop_speed2x.png and shop_gift_claimed.png (those are 64 px art stored at 2x; this file stays 64x64). Replace file art_catalog/15_etc/상점_상품일러스트/shop_pass.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 8각 금색 별 메달+가운데 남색 원판과 큰 파란 보석, 64x64. 색 30~40개, 외곽선 #080911.

**10. [보류] 무속성 전장: 픽셀이 뭉개져 다른 전장보다 흐릿함** (보통, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/neutral_wide.png`
- 문제: 같은 색 픽셀이 이어지는 비율이 가장 낮을 만큼(0.14~0.17) 자잘한 잡티 질감이 많아 페인팅처럼 부드럽게 보이고, 보라 카펫과 회색 벽이 탁하게 섞여 선명한 화염·어둠 전장과 밀도가 맞지 않는다. neutral_tall.png도 같이 고친다.
- 크기 420x240 (세로판 neutral_tall.png는 240x430), 배치 한 장, 기준점 화면 전체(쿼터뷰 바닥 마름모가 가운데)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/dark_wide.png`, `art_catalog/15_etc/전장_및_로비시설_배경/fire_wide.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Neutral (non-elemental) battle arena background, isometric three-quarter top-down view with the same camera angle as dark_wide.png: a grey stone gothic hall with arched doorways on the back walls, a large muted violet carpet with a simple gold border covering the square arena floor, a few candles on the wall ledges, stone stairs at the front edge. Palette: cool grey stone and dusty violet, 4-5 clean tone steps each, small warm candle accents. Light from the upper left. Large clean pixel clusters, flat tone areas, no noisy speckle texture, same pixel density as dark_wide.png. Size 420x240, plus a vertical 240x430 recomposition (neutral_tall.png). Replace neutral_wide.png and neutral_tall.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 무속성 전장 420x240(세로 240x430도). 어둠 전장과 같은 시점의 회색 고딕 홀 + 금테 보라 카펫, 잡티 질감 없이 큰 색 덩어리 명암 4~5단계(전체 색 수는 기존 파일 수준 유지), 왼쪽 위 빛, 촛불 포인트.

**11. [보류] 화염 전장: 바닥 용암 금이 가짜 격자처럼 보여 보드 칸과 충돌** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/fire_tall.png`
- 문제: 보드 전체에 밝은 주황 용암 선이 바둑판처럼 그려져 있어 실제 6칸 보드와 어긋난 두 번째 격자로 읽히고, 화염 유닛·불 이펙트가 같은 주황 선에 섞인다.
- 크기 240x430 (fire_wide.png 420x240도 같은 디자인으로), 배치 한 장, 기준점 없음(화면 꽉 채움)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/water_tall.png`, `art_catalog/15_etc/전장_및_로비시설_배경/light_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the fire element battle arena background fire_tall.png (240x430 px, portrait) and its landscape companion fire_wide.png (420x240 px) with the same design. Elevated isometric view of a basalt fortress platform over a lava moat, burning braziers on the corners, light from the upper left plus warm under-glow from the lava. Keep the bright lava only in the moat around the platform edge and in a few short cracks near the rim; the central floor (middle 70%, where a 2x3 grid of units stands on each side) is dark charcoal basalt slabs in 3 close tones with faint dull-red seams, no bright orange lines crossing it, so it never looks like a second grid and fire creatures stand out. Keep strong red-orange framing so the stage still reads instantly as fire. Match the perspective, pixel density and wall height of water_tall.png; replace fire_tall.png and fire_wide.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 용암은 가장자리 해자와 테두리 근처 짧은 금에만 두고, 가운데 바닥은 어두운 현무암에 탁한 붉은 이음매만. 바닥을 가로지르는 밝은 주황 격자선 제거. 테두리는 강한 주황으로 화염 느낌 유지.

**12. [보류] 어둠 전장: 청회색+청록 불꽃이라 냉기 전장처럼 보임** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/dark_tall.png`
- 문제: 푸른 회색 돌과 청록 도깨비불이 주된 색이라 냉기(water) 전장과 색 계열이 겹치고, 어둠 속성 색(보라·검정)은 바닥의 가는 보라 금 몇 줄뿐이다. 작은 화면에서 어둠/냉기 전장이 헷갈린다.
- 크기 240x430 (dark_wide.png 420x240도 같은 디자인으로), 배치 한 장, 기준점 없음(화면 꽉 채움)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/water_tall.png`, `art_catalog/15_etc/전장_및_로비시설_배경/neutral_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the dark element battle arena background dark_tall.png (240x430 px, portrait) and its landscape companion dark_wide.png (420x240 px) with the same design. Elevated isometric view of a cursed graveyard courtyard: wrought-iron fences, gravestones and a ruined crypt gate along the top and side edges, light from the upper left but very dim. Palette must be clearly violet-black, not blue: near-black plum stone, deep purple shadows, and soul-fire candles and wisps in magenta-violet (no cyan or teal anywhere), so it can never be confused with the icy blue water arena. The central floor (middle 70%, where a 2x3 grid of units stands on each side) is low-contrast dark plum slabs in 3 close tones, with only a few faint violet cracks near the edges, slightly lighter than the walls so dark-coloured units keep a readable silhouette. Match the perspective, pixel density and wall height of water_tall.png; replace dark_tall.png and dark_wide.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 어둠 전장을 청회색이 아닌 보라-검정 계열로. 묘지·철책·지하묘 문은 유지, 도깨비불은 자홍·보라(청록 금지). 가운데 바닥은 벽보다 살짝 밝은 짙은 자두색으로 낮은 대비, 어두운 유닛 실루엣이 보이게.

**13. [보류] 대지 전장: 바닥 전체가 잔무늬라 녹갈색 대지 유닛이 묻힘** (보통, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/forest_tall.png`
- 문제: 이끼 낀 돌바닥이 화면 전체에 자글자글한 녹·갈 반점이라, 같은 녹갈색인 대지 유닛(수인·나무 정령 등)과 아군 소환수의 실루엣이 바닥에 섞이고 칸도 안 보인다.
- 크기 240x430 (forest_wide.png 420x240도 같은 디자인으로), 배치 한 장, 기준점 없음(화면 꽉 채움)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/water_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the earth element battle arena background forest_tall.png (240x430 px, portrait) and its landscape companion forest_wide.png (420x240 px) with the same design. Elevated isometric view of an overgrown ruined stone courtyard in a deep forest: crumbling walls, tree roots, ferns, a few glowing mushrooms along the top and side edges, dappled light from the upper left. Keep heavy moss, leaves and saturated greens on the walls and outer rim only. The central floor (middle 70%, where a 2x3 grid of units stands on each side) is large, clean sandy-grey flagstones in 3 close tones with only thin moss lines in the seams, no speckle noise, and slightly desaturated so green and brown earth creatures pop against it. Match the perspective, pixel density and wall height of water_tall.png; replace forest_tall.png and forest_wide.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 숲 폐허는 유지하되 짙은 이끼·잎·진한 녹색은 벽과 테두리에만. 가운데 바닥은 큼직하고 깨끗한 모래회색 판석(이음매에만 가는 이끼, 잔점 금지), 살짝 탁하게 해서 녹갈 유닛이 튀게.

**14. [보류] 제단 배경: 촛불 빛이 부드러운 그라데이션** (여유, 지적: 그림 품질)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/altar_wide.png`
- 문제: altar_wide/tall은 색 1000개 안팎, 촛불 네 개 둘레 빛이 부드럽게 번지는 그라데이션이라 도트가 아니라 칠한 그림처럼 보인다. altar_tall.png도 같이 고쳐야 한다(가로·세로판 구도도 서로 다름).
- 크기 420x240 (세로판 altar_tall.png 240x430), 배치 한 장(가로판·세로판 두 파일), 기준점 없음(화면 가득)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/summon_wide.png`, `art_catalog/15_etc/전장_및_로비시설_배경/dark_wide.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the altar lobby background: an isometric violet stone chamber with potion and book shelves on the back walls, a round raised stone altar in the centre carved with a rune ring, four lit candle bowls set on the altar, a few loose candles on the floor, lit from the upper left plus warm candle light. Keep the same layout in both versions (the wide and tall files must show the same altar with four candle bowls). Keep the same overall colour count as the existing file (do not reduce it); draw candle light as 2-3 flat stepped rings of colour, no smooth radial glow. Deliver altar_wide.png at 420x240 and altar_tall.png at 240x430. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 보라 석실 제단(룬 원형 제단+촛불 그릇 4개, 선반), 가로·세로판 같은 구도. 64~128색, 촛불 빛은 2~3단 평면 고리로. 420x240·240x430 두 장.

**15. [보류] 성광 전장: 밝기가 너무 높아 다크 판타지 세트에서 튐** (여유, 지적: 통일감)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/light_wide.png`
- 문제: 크림색 바닥과 하늘 구름이 화면 대부분이라 평균 밝기가 다른 전장보다 훨씬 높고, 테두리 어둠이 없어 캐릭터 스프라이트의 밝은 부분이 묻힐 수 있다. 성광 속성다움은 유지하되 가장자리를 어둡게 눌러 세트 명도 범위 안으로 들여야 한다. light_tall.png도 같이.
- 크기 420x240 (세로판 light_tall.png는 240x430), 배치 한 장, 기준점 화면 전체(쿼터뷰 바닥 마름모가 가운데)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/fire_wide.png`, `art_catalog/15_etc/전장_및_로비시설_배경/dark_wide.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Holy light element battle arena background, isometric three-quarter top-down view, same camera and floor diamond as fire_wide.png: a white marble sky temple floor with a gold sun-star inlay in the centre, gothic arched windows on the back walls, balustrade on the front edge, clouds visible beyond. Keep it radiant but lower the overall value: warm ivory floor mid-tones instead of near-white, stone walls in shaded grey-beige, dusk-gold sky, and darker stepped shading toward all four screen edges so the frame matches the darker arenas and characters stay readable on top. Light from the upper left. Same pixel density as fire_wide.png. Size 420x240, plus a vertical 240x430 recomposition (light_tall.png). Replace light_wide.png and light_tall.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 성광 전장 420x240(세로 240x430도). 구성은 유지하고 바닥을 상아색 중간톤으로, 벽은 그늘진 회베이지, 하늘은 황혼 금빛, 화면 네 가장자리를 단계적으로 어둡게 해 다른 전장 명도에 맞춘다.

**16. [보류] 무속성 전장: 보라 카펫 때문에 어둠 전장처럼 보임** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/전장_및_로비시설_배경/neutral_tall.png`
- 문제: 회색 고딕 홀에 큰 보라색 카펫이 깔려 있어 어둠 속성 색으로 읽힌다. 무속성은 특정 속성 색이 없는 중립 톤이어야 다른 전장과 구분된다.
- 크기 240x430 (neutral_wide.png 420x240도 같은 디자인으로), 배치 한 장, 기준점 없음(화면 꽉 채움)
- 맞출 파일: `art_catalog/15_etc/전장_및_로비시설_배경/water_tall.png`, `art_catalog/15_etc/전장_및_로비시설_배경/dark_tall.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the neutral (no element) battle arena background neutral_tall.png (240x430 px, portrait) and its landscape companion neutral_wide.png (420x240 px) with the same design. Elevated isometric view of a grey gothic stone hall with arched doorways and hanging banners along the top and side edges, a few warm candle sconces, light from the upper left. Replace the purple carpet with a worn rust-brown and bone-white woven rug or plain warm-grey flagstones, so the stage carries no element colour (no purple, no blue, no green, no orange glow, no gold inlay). The central floor (middle 70%, where a 2x3 grid of units stands on each side) is mid-grey stone in 3 close tones, low contrast. Match the perspective, pixel density and wall height of water_tall.png; replace neutral_tall.png and neutral_wide.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Exception: this is a full-frame illustration, so the background is opaque and fills the whole canvas.
```
- 같은 내용 (한국어): 보라 카펫을 녹슨 갈색·뼈색 깔개 또는 따뜻한 회색 판석으로 바꿔 속성 색(보라·파랑·초록·주황·금)을 빼고 중립 톤으로. 가운데 바닥은 낮은 대비 중간 회색.

**17. [보류] 광고 제거 아이콘: 지워진 것이 광고인지 알 수 없음** (여유, 지적: 가독성·개성)
- **보류: 디자인 변경 안 함** (2026-12-24 결정). 얼굴·옷·색·팔레트·외곽선을 다시 그리는 항목이라 지금은 하지 않아요. 아래 프롬프트는 기록으로만 남겨요.
- 파일: `art_catalog/15_etc/상점_상품일러스트/shop_noads.png`
- 문제: 방패 위에 빗금 친 회색 사각형이라 '창문/화면 금지'나 방어구처럼 보이고, 광고 제거라는 뜻이 바로 오지 않는다. 출시 때 파는 핵심 상품이라 한눈에 읽혀야 한다.
- 크기 128x128, 배치 한 장, 기준점 가운데
- 맞출 파일: `art_catalog/15_etc/상점_상품일러스트/shop_speed2x.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Redraw the shop product icon shop_noads.png (128x128 px, centred, anchor at centre) for the 'remove ads' purchase. Keep the ornate gold medallion frame language of shop_speed2x.png (gold filigree ring, small wings or crown accent, deep navy inner disc) so the two premium products look like a pair. Inside the disc draw a small pixel video-screen shape with a bold play triangle in the middle, clearly recognisable as a video ad, covered by a thick diagonal crimson prohibition slash with a round crimson ring, the slash 6-8 px wide so it reads at 48 px display size. High contrast between screen (light grey-white) and navy disc. Light from the upper left. Match shop_speed2x.png in size, outline weight and gold palette; replace shop_noads.png. Pixel art matching the existing game sprites: 1px outline in the same colour as the existing file, 4-5 shading steps per material, overall colour count kept at the level of the existing file (do not reduce it), hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text.
```
- 같은 내용 (한국어): 2배속 아이콘과 짝이 되는 금 메달 테두리+남색 원판 안에, 재생 삼각형이 있는 영상 화면을 그리고 굵은 진홍 금지 원+빗금(6~8px)을 덮음. 48px로 줄여도 '광고 없음'으로 읽히게.
