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

## 전투 움직임 (2026-12-24 평가, 코드로 고칠 것)
전투 움직임 23개 항목을 새 평가자 4명이 다시 봤어요(그림 요청서 1~13번이 들어간 `fa0cce3` 기준). 33개 움직임 평균 **6.45점**(지난 3회차 6.53, 목표 9). 이번에는 코드를 고치지 않고 할 일만 적었어요. 줄 번호는 `fa0cce3` 기준이라 조금 밀려 있을 수 있어요. 새 그림이 필요한 것은 이 절 끝 '그림이 필요한 것'(그림 프롬프트 포함)과 `docs/MOTION_REQUESTS.md`에 있어요.
낮은 움직임: 상태 효과 틱 4.6, 지역 보스 쓰러짐 5.0, 무효화 5.25, 광역 주문 5.6, 함정 5.9, 결전 기술(로안 5.4·녹스 5.6·세라 5.9), 주인공 기술(녹스·로안 5.75).

### 버그 (먼저)
- **분노한 지역 보스가 포즈를 못 씀:** 분노(체력 절반) 뒤 준비·때리기·맞기·쓰러짐 그림이 하나도 안 나와 늘 선 채로 져요. `battle.css:2159` `.iso-cell.enraged .sd-unit.is-master .field-unit { animation: rageGlow }`가 `battle.css:1752~1754`의 포즈 애니메이션을 덮어요. → 빛나는 효과를 `filter`만 바꾸는 별도 층(::after 또는 부모 `.sd-body`)으로 옮기기. 쓰러진 뒤 가라앉는 `is-ko`(`battle.css:2177`)도 `battle.css:1779` `.sd-body.idle-ground:has(.moves):not([class*='anim-']) { animation:none }`에 밀려 안 먹어요 → 선택자를 `.sd-unit.is-ko .sd-body.idle-ground`로 올리기.
- **이겨도 "위험" 표가 남음:** `battleView.ts:3313~3315`가 `.dia-danger`만 지워요. `.warn-tag`와 `.is-warned`도 지우기(표는 `battleView.ts:4179`에서 생김).
- **결과가 연출보다 먼저 보임:** Lv.3 용이 나오기 전에 적에게 화상 고리가 켜지고, 녹스 결전 기술은 피해 숫자가 영혼보다 먼저 떠요. `battleView.ts:3446~3447` `hideArrivals()` 뒤 `render()`가 새 상태(상태 효과·새 토큰)를 바로 그려서예요. → 피해처럼 상태 효과와 새 토큰도 연출이 끝날 때까지 이전 값으로 보이게 붙잡기.
- **세라 결전 기술 찌꺼기:** 자기에게 쏘는 빛줄기(같은 점 → 같은 점)가 옆으로 삐죽 나간 노란 획으로 남아요. `battleView.ts:2447` `spawnDetailedProjectile(fromPos, fromPos, 'holyBeam')` → 하늘에서 세라 위로 내려오는 빛기둥(`star_pillar` 재사용)으로 바꾸기.
- **상대 바하무트 불길 방향(세로 화면):** 아래로 뿜는 그림(`dragon_atk_down.png`)을 쓰는 조건이 좌우를 안 봐서, 바로 아래 대상에게도 왼쪽 아래 그림을 써 불길이 100px 왼쪽 위로 나가요. `battleView.ts:1996` 조건에 `toPos.x < fromPos.x - 15`를 더하고, 바로 아래면 기존 'strike' 포즈 + 불덩이만. 바로 아래 그림은 요청서 1번.

### 0.8초 규칙과 턴 리듬
- **근접 일반 공격 0.84~0.86초(1280x800 1.03초, 슬라임 1.14초):** 돌아오기 `retMs` 155→120(`battleView.ts:2178`), 때린 뒤 `delay(60)`→30(`2174`), 웅크림 135/115→120/100(`2138`). 합계 약 −80ms.
- **포격 0.82초:** 준비 `delay(100+windTime)`→70(`battleView.ts:2025`), 끝 `delay(90)`→50(2050 부근).
- **세계수 일반 공격 0.88초:** 뿌리 간격 `i*62`→45(`bossFx.ts:163`), `wait(400)`→300(`bossFx.ts:171`), 준비 `delay(120)`→90(`battleView.ts:2001`).
- **반격·쓰러짐이 붙으면 1.2~1.4초:** 반격 숫자를 본 공격 숫자 120ms 뒤 바로 띄우고, Lv.1 쓰러짐 대기 440→300ms(`battleView.ts:3184`), killFlash 멈춤 120→80ms(`1849`).
- **신왕 기본 공격 준비 1.07초:** 일반 공격일 때만 준비를 0.6배로(`battleView.ts:1944`). 큰 보스 기술(`3271`)은 그대로.
- **보스 기술이 "상대 차례" 띠 밑에서 터짐:** `battleView.ts:3268`의 320ms 대기를 띠가 사라질 때까지(최대 800ms)로.
- **1배속 상대 턴 4~7초:** 행동 사이 쉬는 시간 0.7→0.4초, 같은 종류 연속(생물 여러 번 공격)은 0.25초(`playAiTurn` 대기값). 촛불봉인 뒤 묘지기 소환까지 0.7초 빈 시간도 이것으로 줄어요.
- **최종 보스 쓰러진 뒤 1.5초 정지:** `battleView.ts:3317` `beat(fall()+700)`→`+250`. 승리 띠도 `beat(900)`→600(`3324`).
- **마지막 별 기둥이 남았는데 "내 차례" 띠가 겹침:** 상대 턴 끝 처리 전에 남은 효과를 최대 300ms 기다리기.
- **2배속 보스 기술:** 준비 0.6→0.45배, 효과 속도 0.55→0.7(`bossFx.ts:493`, `battleView.ts:3272`).

### 맞기·피해 숫자·글씨
- **반격이 늦고 맞은 쪽이 안 움직임:** 반격 숫자가 공격자가 돌아온 뒤 0.4초 늦게 혼자 떠요. 접촉 직후(`battleView.ts:2166~2169`) 반격 피해가 있으면 맞은 쪽을 공격자 쪽으로 70ms 찌르게 하고 `landHits(events, side, action.from)`를 바로 부르기. 반격하는 쪽 몸을 8px 튀기는 짧은 찌르기도.
- **큰 피해 숫자가 맞은 생물을 가림:** 숫자 시작 위치를 `-50u`→`-(72 + stack*24)u`, 충격 원보다 60ms 늦게. 같은 칸에 쌓이면 위로 쌓지 말고 좌우 번갈아(±18u)(`battleView.ts:1513~1519`).
- **광역 숫자 겹침:** 한 번에 3곳 이상 맞으면 글씨 0.65배, 칸마다 30ms 엇갈려 띄우기(`showFloat`, `battleView.ts:1509~1527`). 충격 원은 광역이면 `heavy=false`로(`1611`, `2228`).
- **광역 뒤 "격파!" 알약 4~5개 겹침:** 3명 이상 죽으면 가운데 큰 "N체 격파!" 하나로(`battleView.ts:3165`).
- **내가 받은 숫자가 폭발에 묻힘:** 내 쪽 최소 크기 22→26, `float-pop.on-me`를 충격 원보다 위 z-index, 위치 `-64u`(`battleView.ts:1524`).
- **맞는 순간 순백 실루엣:** 피해 3 미만이면 `brightness(1.8)` 정도로 약하게(`battleView.ts:1806~1809` 'struck', `battle.css:262`). 여러 칸이 동시에 하얘지면 덩어리처럼 보여요.
- **2배속에서 글씨가 오래 남음:** "격파!" 알약(`battleView.ts:1499` 1100ms), 집중선·`bt-ko`(`1442~1447` 700/620/900ms) 시간을 2배속이면 0.6배.
- **Lv.1과 Lv.2가 비슷해 보임:** 집중선을 피해량 대신 '공격자 Lv.2 이상 또는 주인공'일 때만(`battleView.ts:1453`), Lv.2 돌진 105→115ms + 착지 먼지 2배(`2144`), hitStop Lv.1 54→45 / Lv.2 80→90(`2173`).
- **주인공 일반 공격이 Lv.1 늑대보다 약해 보임:** 위 집중선 조건에 주인공 넣기.
- **세로 화면에서 기사가 대상에 포개짐:** 세로 이동이 클 때(|dy|>|dx|) 돌진 거리 0.76→0.62(`battleView.ts:2134~2135`).

### 보호막·결계
- **"방어!"가 흰 조각 위에서 안 읽힘:** "방어!"를 120ms 늦게 `-80u` 높이에, 막힌 공격에는 순백 단계 빼기.
- **결계가 전부 막으면 "결계 -N"이 안 나옴:** shieldBlock 갈래에서도 주인공 칸이면 `equipWardLeft` 차이로 "결계 -N"(`battleView.ts:1604`, `1615~1625`).
- **결계 반구가 주황 충격 원에 묻힘:** 결계가 흡수한 공격은 작은 충격 원, 또는 반구를 위 z-index로(`battleView.ts:1586~1591`, `1610~1611`).
- **막았는데 화면 아래가 붉게 물듦(성광의 거울):** 막은 경우 `bt-ouch` 생략.

### 죽음·마무리 일격
- **큰 생물 죽음이 맥 빠짐:** 쓰러진 몸이 720ms 남은 뒤에야 입자가 나와요. 쓰러짐 300ms 뒤 `is-ko`와 `spawnDeathDissolve`를 같이, 쓰러지는 순간 hitStop 90ms + 큰 흔들림(`battleView.ts:3180~3192`). 흙먼지 그림은 요청서 3번.
- **유언 피해가 죽는 쪽을 가림:** 죽음 뒤에 생긴 피해는 쓰러짐이 끝난 뒤 보여 주기.
- **마무리 일격에서 공격자까지 어두워짐:** `.is-final .battle-scene` 필터(`battle.css:1493~1494`)가 판 전체에 걸려 0.7초 동안 때리는 생물도 안 보여요(내가 질 때도 같음). → 바닥·배경 층에만 어둡게, 조명 구멍을 공격자–목표 중간으로. 내가 질 때는 쓰러짐을 어두운 동안 시작.
- **마무리 일격 준비가 김:** `stageBlow` beat 340→220ms(`battleView.ts:791`). 가로 화면 `bt-ko` top을 `max(12%, cam-y - 22%)`(`battle.css:2273`).
- **누운 최종 보스가 위 HUD를 덮음:** 쓰러지는 동안 z-index를 HUD 아래로.

### 공격 연출
- **엘프 숲사수가 초록 네모를 쏨:** `g_archer`는 화살(`'arrow'`)로 쏘고 맞을 때만 독 거품(`battleView.ts:2083~2091`).
- **독 포자·화살 탄이 6~8px로 작음:** 1.5배 + 꼬리 잔상 3개(`pixelVfx.ts` spawnDetailedProjectile).
- **화포수가 주인공 뒤에 가려짐:** 쏘는 순간 화포수 칸 z-index 올리고 포구 불꽃 1.4배, 포다리 금색 원은 작게(`battleView.ts:2034~2037`). 포탄 꼬리에 속성 색(불 불씨, 물 물방울).
- **녹스 공격 뒤 보라 블록이 0.6초 넘게 남음:** 막대 30→12개, 길이 절반, 유지 620/480→320/260ms(`bossFx.ts:465`).
- **Lv.3 몸이 내 주인공과 대상을 덮음:** 공격하는 동안 다른 칸 50% 투명 또는 Lv.3 몸 `opacity .85`, 대상 칸에 0.15초 붉은 표적 링.
- **신왕 참격 초승달 시작이 흐림:** `eclipse_slash` 첫 키 `sx 0.65→0.9`, `alpha 0.9→1`(`bossFx.ts:44~49`). `eclipse_sweep` 끝 `go 1.05→0.98`(`bossFx.ts:509~512`).

### 소환·주문·함정
- **세로 화면에서 앞줄 생물과 주인공이 겹침:** 무엇이 나왔는지 안 보여요. 앞줄 칸을 10~14px 띄우거나 주인공을 뒤로.
- **소환 띠·출격 피해 순서:** "몸 등장 → 띠 → 출격 피해" 순으로, 출격 효과는 착지 80~120ms 뒤(`battleView.ts:2849`). 띠는 손패 위로.
- **UR 등장 정지 그림 1.1초:** 0.15초 살짝 확대 + 흔들림, 두 번째부터 0.6초 또는 탭하면 넘김(`battleView.ts:706`). 가로 화면에서 그림 높이를 80%로(844x390에서 용 머리 잘림). 최종 보스 등장 그림에도 숨쉬기 2px.
- **판 위 UR 몸이 내 판과 적까지 덮음:** 0.8배.
- **파이어 볼 준비가 김:** 카드 보이기 280→160ms, 시전 원을 카드와 함께(`battleView.ts:2208~2210`). 불덩이 1.5배.
- **종말의 파동이 한 칸 크기 고리:** 적 진영 전체를 덮는 2단 고리(앞줄·뒷줄), 칸마다 0.04초 차례로(`battleView.ts:2266~2272`). 속박 덩굴은 숫자 0.2초 뒤.
- **결전 충전 완료 연출이 피해 순간과 겹침:** 충전 표시를 행동 처리 끝으로.
- **함정 카드가 판을 0.7초 가림, 지뢰 숫자가 0.5초 늦음:** 카드 0.45초로 줄이고 판 바깥(손패 위)에, 숫자는 불기둥 닿는 순간(triggerTrap 갈래 `delay(420)`, 약 2984줄).
- **상대 소환 띠와 함정이 한가운데 겹침:** 함정이 발동하면 소환 띠 생략 또는 0.4초(`battleView.ts:2911`).
- **무효화되는 마법이 4px 주황 네모:** 원래 마법 모양(`projectileStyleForSpell(id)`)으로 날리다 깨지게(`battleView.ts:2217`). 뒤의 얼음 벽은 0.6배.
- **성광의 거울 빛과 피해 숫자 사이 0.6초 빈틈:** 숫자를 빛이 닿는 순간으로.
- **상대 차례인데 내 힌트가 남음:** "손에 낼 수 있는 생물 카드가 없어요"가 상대 행동 중에도 떠 있어요. 상대 행동 중에는 안내 줄 갱신.

### 상태 효과
- **화상·독 틱이 "상대 차례" 띠 밑에서 동시에 뜸(4.6점):** 띠가 빠진 뒤(+450ms) 하나씩 0.15초 간격, 화상은 주황 숫자 + 불씨, 독은 초록 숫자 + 거품.
- **남은 차례 수가 안 보임:** 상태 아이콘 옆에 작은 숫자(`st-fx`에 `data-left`, `battleView.ts:4280` 근처).
- **얼음창이 1~2px 선:** 굵기 3배, 얼면 몸 하늘색 틴트 + 0.1초 멈춤(`pixelVfx.ts` 'iceSpear').
- **지역 보스 분노의 "내 생물 모두 화상"이 작은 아이콘만:** 엔진이 이벤트 없이 `m.burn`만 올려요(`gameEngine.ts:1536`). 생물마다 burn 이벤트를 내고 불꽃 붙는 연출. 촛불봉인의 화상도 같아요(`gameEngine.ts:4573~4577`).

### 주인공 기술·결전 기술
- **결전 기술 멈춤이 짧음:** 판 어둡게(`ult-dim`)를 0.27초 → 이름 띠 끝까지(0.8초) 유지하고 한 번에 밝히며 발동(`battleView.ts:2421~2424`). 맞는 쪽 모두 120ms 멈춤 + 6px 밀림.
- **가로 화면 결전 이름 띠가 판 위쪽을 1초 가림:** 가로에서는 띠 높이 60%, top 4%, 그림 작게(`battle.css:2240` `.bt-ult-call`).
- **카인 "홍염 일섬"이 불덩이 + 운석비:** 카인에서 대상 세로줄 끝까지 긴 불꽃 베기(`flame_slash` 세로로 늘려 재사용) 0.25초 → 앞뒤 동시 폭발(`battleView.ts:2428~2444`). 전용 그림은 요청서 5번.
- **녹스 결전 순서:** 영혼 소환(빈 칸마다 0.08초) → 영혼들이 상대 주인공에게 날아가며 하나씩 피해.
- **로안 결전이 세라와 같은 파란 기둥:** 기둥을 회색-금색으로(`rallyPillars`의 `star_pillar`를 원소별로), 깃발 드는 몸짓 + 카드 2장 날아오기.
- **클로에 "극야의 대해일"에 파도가 없음:** 화면을 쓸고 가는 파도(`wave.png` 가로 2배) 0.35초 동안 적 앞뒤가 미끄러지듯 바뀌고 → 얼음(`battleView.ts:2501~2512`). 물 기술인데 보라 'abyss' 효과(`2993`)도 바꾸기. 전용 그림은 요청서 6번.
- **클로에 기술 자리 바꾸기가 순간 이동:** 두 몸이 서로 지나가는 180ms 이동.
- **세라 기술 띠가 적 얼굴을 가림, 강화 글이 겹침:** 아군 대상 기술은 띠를 화면 아래로, 강화 글은 큰 흰 "+1 / +2" 하나로.
- **녹스 기술 영혼이 작아 소환으로 안 보임:** 빈 칸에 보라 원 0.15초 먼저, 영혼은 바닥에서 솟게(`battleView.ts:2355~2365`).
- **로안·에린 기술 강화가 몸으로 안 보임:** 대상에 붉은 오라 0.3초 + 능력치 숫자 튀기(`battleView.ts:2374~2382`).
- **ShowTier가 전투에 안 쓰임:** `cinema.ts` ShowTier(0~3)는 뽑기에만 쓰여요. 소환·결전 기술의 길이·흔들림도 같은 표로 맞추기.

### 보스
- **지역 보스 등장이 일반 VS 화면:** 보스 관문(`cfg.isBossStage`)이면 `showBossArrival`(그림자 → 빛 → 이름)을 쓰기(`battleView.ts:420~425`).
- **지역 보스 예고 때 아무 동작 없음:** 예고(`battleView.ts:3253~3261`)에서 신왕이 아니면 'wind' 포즈 240ms + 보스에서 빨간 칸으로 작은 불씨. 전용 그림은 요청서 4번.
- **최종 보스 분노 띠가 막 변한 몸을 가림, 이름도 옛 이름:** 띠를 아래(손패 위)로, 1.65→1.2초(`battleView.ts:2795~2802`), 이름은 「칠흑성좌의 일식신황」.
- **일식신황 날개가 위 HUD를 덮음(세로):** 진신 크기 0.85배 또는 HUD 아래로(`stagGuardian.ts:260` 근처).
- **종언의 검은 해가 보스 몸을 가림(세로):** 해 위치를 대상과 보스 중간으로, 또는 크기 1.55→1.3(`bossFx.ts:608~623`). "+2" 회복 숫자 1.3배.
- **촛불봉인 준비 동안 변화가 적음:** 준비 중 빨간 칸을 두 번 밝게 맥박.
- **손패 바꾸기 창이 최종 보스 등장 위로 바로 덮임:** 등장 끝나고 150ms 비운 뒤.

### 휴대폰 성능
- **큰 연출마다 66~167ms 끊김(CPU 4배 느리게):** 신왕 그림을 매 프레임 픽셀로 다시 칠해요(`stagGuardian.ts:262~311`). 촛불 단계 × 프레임 조합을 처음 한 번 그린 뒤 `ImageBitmap`으로 보관해 `drawImage`만. 큰 기술 중에는 `render()`를 효과 끝난 뒤 한 번으로.

### 그림이 필요한 것 (그림 프롬프트 포함)
아래 7건은 코드만으로는 안 되고 새 그림이 필요해요. 더 자세한 배경은 `docs/MOTION_REQUESTS.md`의 같은 번호를 보세요. 그림을 넣은 뒤에는 `src/ui/fxSprites.ts`의 크기 표와 프레임 수 표에 한 줄씩 더하고 위의 해당 코드 항목에서 연결해요.

**1. 바하무트가 바로 아래로 뿜는 공격 시트** (연결: 위 '버그'의 바하무트 불길 방향)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Sprite sheet for a giant red-and-black fire dragon boss ("Flame Emperor Bahamut", motif dragon), attacking a target directly below it on a portrait phone screen. The dragon is seen from the same 3/4 top-down isometric angle and has exactly the same design, size, colours and foot position as public/assets/units/dragon_atk_down.png and the attack row of public/assets/units/dragon_moves.png. The head and neck bend straight down toward the viewer and the fire breath goes straight down (south, toward the bottom of the cell), not diagonally left. 8 frames in one horizontal row, each cell 240x155 px, sheet 1920x155 px, anchor at the feet centre in the same pixel position as dragon_atk_down.png. Frame order: 1 rear back and inhale, 2 chest glows orange, 3 head snaps down, 4 jaws open with a spark, 5 thick breath column starts straight down, 6 breath at full length reaching the bottom edge of the cell, 7 breath thins, 8 recover to the wind-up pose. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: dragon_atk_down_s.png.
```
- 같은 내용 (한국어): 바하무트(dragon)가 세로 화면에서 바로 아래 칸을 칠 때 쓰는 공격 시트. dragon_atk_down.png와 같은 디자인·크기·발 위치, 머리와 불길만 정면 아래로. 8프레임 가로 한 줄, 칸 240×155(시트 1920×155), 기준점 발 가운데. 순서: 뒤로 젖히며 숨 들이쉼 → 가슴 빛남 → 머리 아래로 → 입 벌림 → 불길 시작 → 칸 아래 끝까지 → 가늘어짐 → 준비 자세로. 파일 dragon_atk_down_s.png.

**2. 촛불봉인 사슬 끝 촛불 점화** (연결: '상태 효과'의 촛불봉인 화상)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: a cursed candle flame igniting at the tip of a spectral star chain and dropping onto the target as a burn ember, for the final boss skill "Astral Candle Seal". Colours from the eclipse palette: deep violet, soul cyan and gold (match public/assets/fx/astral_chain.png and public/assets/fx/soul_puff.png). 6 frames in one horizontal row, each cell 32x48 px, sheet 192x48 px, anchor at the bottom centre where the chain tip touches the target's feet. Frame order: 1 tiny gold spark at the bottom, 2 small violet flame, 3 tall flame with gold core, 4 flame flickers wide with 2 floating sparks, 5 flame collapses into a falling ember, 6 small burning ember on the ground (this leads into the burn status icon). Front view, symmetric. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: seal_candle.png.
```
- 같은 내용 (한국어): 최종 보스 「성좌의 촛불봉인」에서 사슬 끝에 촛불이 붙어 대상 발밑에 불씨로 떨어지는 효과. 보라·청록·금(astral_chain.png, soul_puff.png 색). 6프레임 가로 한 줄, 칸 32×48(시트 192×48), 기준점 아래 가운데. 순서: 금 불티 → 작은 보라 불꽃 → 금 심지 큰 불꽃 → 넓게 흔들림 → 불씨로 떨어짐 → 바닥의 작은 불씨. 정면 대칭. 파일 seal_candle.png.

**3. 큰 생물 쓰러질 때 발밑 흙먼지** (연결: '죽음·마무리 일격'의 큰 생물 죽음)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: a heavy dust burst at the feet of a giant creature that has just collapsed, shared by all level-3 giants (dragon, surt, leviathan, skadi, treant, fenrir, seraph, sol, demon). Grey-brown dirt pixels with a 1px rim that will be tinted by code (keep the rim pure white so it can be recoloured). Seen from the 3/4 top-down isometric angle, so the cloud spreads as a flat ellipse along the ground. 4 frames in one horizontal row, each cell 64x32 px, sheet 256x32 px, anchor at the bottom centre (the creature's feet). Frame order: 1 low flat puff at the centre, 2 ellipse spreading wide with small rocks flying out, 3 widest ring of dust with a gap in the middle, 4 thin fading wisps at both ends. Symmetric left-right. Match the pixel size of public/assets/fx/puff.png. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: giant_fall_dust.png.
```
- 같은 내용 (한국어): Lv.3 큰 생물이 쓰러질 때 발밑에서 퍼지는 흙먼지(공용). 회갈색, 테두리 1px는 흰색(코드가 속성 색으로 칠함). 땅 위로 납작한 타원으로 퍼짐. 4프레임 가로 한 줄, 칸 64×32(시트 256×32), 기준점 아래 가운데. 순서: 가운데 낮은 먼지 → 넓게 퍼지며 돌 튐 → 가장 넓은 고리 → 양끝 옅게 사라짐. 좌우 대칭, puff.png와 같은 픽셀 크기. 파일 giant_fall_dust.png.

**4. 지역 보스 예고 포즈** (연결: '보스'의 지역 보스 예고)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Sprite sheet for a land guardian boss telegraphing its next attack (a roar / charging breath). Make one sheet per boss: dragon, leviathan, treant, seraph, demon. Each must keep exactly the design, scale, colours and foot position of that boss's existing sheet public/assets/units/<boss>_moves.png (cells 240x155). Facing right (the game flips it). 6 frames in one horizontal row, each cell 240x155 px, sheet 1440x155 px, anchor at the feet centre in the same pixel position as the existing sheet. Frame order: 1 idle stance, 2 head and shoulders lift back, 3 chest or mouth starts glowing in the boss's element colour (dragon orange fire, leviathan cyan water, treant green sap, seraph gold light, demon violet darkness), 4 full roar with the glow brightest, 5 glow held with small particles rising, 6 settle into a tense ready pose. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File names: dragon_call.png, leviathan_call.png, treant_call.png, seraph_call.png, demon_call.png.
```
- 같은 내용 (한국어): 지역 보스(dragon, leviathan, treant, seraph, demon)가 다음 공격을 예고할 때의 포효·기 모으기. 보스마다 1장, 기존 <보스>_moves.png와 같은 디자인·크기·발 위치, 오른쪽을 봄. 6프레임 가로 한 줄, 칸 240×155(시트 1440×155). 순서: 서기 → 머리 젖힘 → 가슴·입에 속성 빛 → 포효(가장 밝음) → 빛 유지, 입자 상승 → 긴장한 준비 자세. 파일 <보스>_call.png.

**5. 카인 결전 기술 세로줄 관통 베기** (연결: '주인공 기술·결전 기술'의 카인 홍염 일섬)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet for the ultimate of Kain, the crimson-flame swordsman: "Crimson Flash", one sword cut that pierces straight down through a whole column of enemies. A tall vertical slash of fire: white-hot core line, orange and red flame edges, black-red sparks, in the same style and colours as public/assets/fx/flame_slash.png. 6 frames in one horizontal row, each cell 48x160 px (tall), sheet 288x160 px, anchor at the bottom centre. Frame order: 1 thin white line appears at the top, 2 the line races down to the bottom, 3 full-length blade of fire at its widest, 4 flames peel off both sides with sparks, 5 the cut splits into two burning edges, 6 embers drifting and fading. Vertical, symmetric. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: kain_issen.png.
```
- 같은 내용 (한국어): 카인 결전 기술 「홍염 일섬」: 세로줄 전체를 위에서 아래로 꿰뚫는 한 번의 불꽃 베기. 흰 심지 + 주황·빨강 불꽃, flame_slash.png와 같은 스타일. 6프레임 가로 한 줄, 칸 48×160(세로로 긴 칸, 시트 288×160), 기준점 아래 가운데. 순서: 위에 가는 흰 선 → 아래까지 내달림 → 가장 넓은 불칼 → 양옆으로 불꽃 벗겨짐 → 두 갈래 불 가장자리 → 불씨 사라짐. 파일 kain_issen.png.

**6. 클로에 결전 기술 큰 파도** (연결: '주인공 기술·결전 기술'의 클로에 대해일)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet for the ultimate of Chloe, the eternal-frost mage: "Great Tide of the Polar Night", a huge dark wave that sweeps across the enemy rows from left to right and freezes at the end. Deep navy water body, cyan and white foam crest, a few ice shards in the spray; match the colours of public/assets/fx/wave.png and public/assets/fx/ice_crystal_burst.png. Side view of the wave moving right. 8 frames in one horizontal row, each cell 192x96 px, sheet 1536x96 px, anchor at the bottom centre. Frame order: 1 low swell on the left, 2 rising wall of water, 3 tall curling crest, 4 crest breaking forward with foam, 5 wave at full height crashing right, 6 spray and shards flying, 7 the water turns pale and starts to freeze, 8 a frozen ice crest with frost sparkles. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: great_wave.png.
```
- 같은 내용 (한국어): 클로에 결전 기술 「극야의 대해일」: 왼쪽에서 오른쪽으로 적 줄을 쓸고 가다 얼어붙는 큰 파도. 짙은 남색 물, 하늘·흰 물마루, 얼음 조각(wave.png, ice_crystal_burst.png 색). 옆에서 본 모습, 오른쪽으로 진행. 8프레임 가로 한 줄, 칸 192×96(시트 1536×96), 기준점 아래 가운데. 순서: 왼쪽 낮은 너울 → 물벽 솟음 → 말리는 물마루 → 앞으로 부서짐 → 최고 높이로 덮침 → 물보라·얼음 조각 → 하얗게 얼기 시작 → 얼어붙은 물마루와 서리 반짝임. 파일 great_wave.png.

**7. 독 화살 탄 (선택)** (연결: '공격 연출'의 엘프 숲사수)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Projectile sprite sheet: a poison arrow shot by the elf forest archer (card g_archer). A short wooden arrow with a bright green toxic arrowhead and a faint green drip, pointing right (the code rotates it). 3 frames in one horizontal row, each cell 16x6 px, sheet 48x6 px, anchor at the arrow tip. Frame order: 1 arrow with a green glint on the tip, 2 the glint moves back along the head, 3 a tiny green drop trails behind. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: poison_arrow.png.
```
- 같은 내용 (한국어): 엘프 숲사수(g_archer)의 독 화살. 짧은 나무 화살 + 밝은 초록 독 촉, 오른쪽을 봄(코드가 돌림). 3프레임 가로 한 줄, 칸 16×6(시트 48×6), 기준점 촉 끝. 순서: 촉에 초록 반짝 → 반짝임이 뒤로 → 뒤에 작은 초록 방울. 파일 poison_arrow.png.

### 화면 평가 1회차에서 남은 것 (2026-12-24, 전투는 평가에서 잠시 뺌)
1회차에 고친 것: 안내 문구를 '칸을 누르고 붉은 적을 눌러'로, Lv.3 제물 "제물 1 / 3" 숫자, 고른 기술 버튼 금색 테두리(흰 네모 아님), 취소 띠를 소울 줄 위로, Esc로 고른 것 취소, 넓은 화면·가로에서 손패 나란히, 배속·톱니 누르는 영역 44px.
- **공격 전 예상 피해가 없음:** 보호막 2인 적을 쳐서 0 피해에 반격 -2만 받음. 공격 대상 칸에 예상 피해(보호막이면 "방어")를 미리 보여 주기.
- **Lv.3 제물 칸 글자가 작고 겹침:** 칸 위 '제물·대체될·여기 등장' 글자를 키우고 겹치지 않게, 고를 수 있는 내 생물 칸만 강조.
- **상대 생물이 상대 주인공 그림 위에 겹치고 능력치 표가 쌓임(세로):** 상대 앞줄 칸과 주인공 사이를 띄우거나 능력치 표를 좌우로 비키기.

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
