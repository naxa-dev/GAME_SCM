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

## [12/24] 아트 카탈로그 평가 — 남은 코드 메모
아트 카탈로그 평가의 디자인 항목과 움직임 항목 13개는 지웠어요(12/24 결정). 그림은 지금 디자인과 품질 그대로 둬요. 아래는 그림이 아니라 코드로 볼 것만 남겼어요.

**코드 쪽 메모(그림 아님):**
- 지역 바닥(240px)과 전장 배경이 화면에서 1.6~2배로 정수가 아니게 늘어나 도트 크기가 고르지 않아요. 표시 배율을 정수로 맞추기.
- 스킬 아이콘 20px을 10~15px로 줄여 그리는 곳이 있어요. 정수 배율로 맞추기.
- 쓰이지 않는 파일: `01_주인공/전투유닛_및_미러전/heroes_360x552_normal_rival.png`, `10_장비/gear_spritesheet_576x576.png`, `10_장비/wings_spritesheet_576x288.png`(README·코드에 없음). 지워도 되는지 확인.
