# 해야 할 일 (나중에)

평가에서 나왔지만 이번에는 하지 않은 큰 작업입니다. 위에 있을수록 효과가 커요. (2026-12-22 정리: 끝난 일은 지우고, 덱 화면 항목을 한곳으로 모았어요.)

## 직접 해야 할 일 (출시 전, 2026-12-23 정리)
코드로는 할 수 없고 직접 결정하거나 콘솔·웹에서 처리해야 하는 일이에요.
- **개인정보처리방침 공개 주소:** 초안 `docs/PRIVACY_POLICY.md`의 빈칸(운영자 이름, 시행일)을 채워 웹에 올리고, 그 주소를 알려 주세요. 앱의 `PRIVACY_URL`(src/ui/screens.ts)에 넣으면 설정 화면에 링크가 보여요. 광고를 쓰는 앱은 플레이 스토어 등록에도 이 주소가 필요해요.
- **문의 이메일 확인:** `support@cardroad.game`이 실제로 메일을 받는지 확인하기. 설정 › 문의하기가 이 주소로 메일을 열어요.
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
- **유닛 움직임 프레임:** 아래 "유닛 프레임 목록"을 보세요.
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

### 유닛 프레임 목록
지금 전투 유닛 그림(`public/assets/units`)은 한 장에 3칸이 가로로 붙어 있어요: 서기, 준비, 때리기.
- 일반 유닛: 칸 하나가 120×92, 한 장이 360×92. 발 위치는 (60, 84).
- 보스: 칸 하나가 184×150, 한 장이 552×150. 발 위치는 (92, 142).

목표는 한 장에 7칸이에요. 칸 크기와 발 위치는 그대로 두어서 지금 화면 배치가 그대로 맞게 해요.

| 칸 | 이름 | 쓰는 때 |
|---|---|---|
| 1 | 서기 1 | 가만히 있을 때 (숨쉬기 앞) |
| 2 | 서기 2 | 가만히 있을 때 (숨쉬기 뒤). 1과 번갈아 0.6초마다 |
| 3 | 준비 | 공격하기 직전 (지금 칸 2) |
| 4 | 때리기 1 | 공격이 닿는 순간 (지금 칸 3) |
| 5 | 때리기 2 | 공격 뒤 따라 나가는 동작 |
| 6 | 맞음 | 피해를 받을 때 0.2초 |
| 7 | 쓰러짐 | 죽을 때 마지막 장면 (그 뒤 사라짐) |

- 일반 유닛 한 장: 840×92. 보스 한 장: 1288×150.
- 코드에서는 `battle.css`의 `data-pose` 위치값(지금 0%, 50%, 100%)을 7칸에 맞게 바꾸면 돼요.
- 보스 모습 변화(`dragon_2`, `dragon_3`, `treant_1`, `treant_3`)도 같은 7칸으로 그려요.
- 상대 주인공 색 바꾼 그림(`kain_alt`, `sera_alt`, `nox_alt`)도 같이 그려요.

**진행 상황 (2026-12-20):**
- 끝남: 카인(숨쉬기, 공격, 맞기, 쓰러지기), 사슴왕(맞기, 분노, 쓰러지기), 보스 다섯(바하무트, 레비아탄, 세계수, 미카엘, 루시퍼: 숨쉬기, 공격, 맞기, 쓰러지기).
- 사슴왕 진짜 모습(`stag_true`)은 그림 한 장이에요. 움직임을 만들고, 곰 발처럼 보이는 발을 발굽으로 바꿔야 해요.
- 루시퍼는 공격할 때 불 대신 다리가 보여요.
- 카인과 사슴왕은 위의 7칸 방식이 아니라 동작마다 여러 장을 쓰는 방식으로 만들었어요. 나머지도 이 방식을 따라요. 보스는 `units/<이름>_moves.png`(240×155 칸, 가로 8 × 세로 4)를 만들고 `svgArt.ts`의 `MOVING_BOSSES`에 이름을 넣으면 돼요. 만드는 방법은 `D:/groot/2026/AI/SCM_ART/mv`(`build.py`)에 있어요.

그릴 순서 (위부터):
1. 주인공 3명: kain, sera, nox (+ 각 `_alt`)
2. 보스 6명: stag(사슴왕), treant(+_1, _3), dragon(+_2, _3), leviathan, seraph, demon
3. 관문 상대(정예): gawain, morgan, leon, erin, chloe, draco, twins, captain, lancer
4. 자주 나오는 생물: imp, wolf, mage, knight, phoenix, sprout, mushroom, archer, golem, beast, slime, crab, siren, glacier
5. 나머지 생물: wisp, cleric, griffin, paladin, valkyrie, bat, skeleton, assassin, vampire, reaper, mercenary, sellsword, token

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
