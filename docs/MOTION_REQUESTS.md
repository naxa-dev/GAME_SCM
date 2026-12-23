# 그림 작업 요청서 — 전투 움직임

전투 움직임 평가(2026-12-24)에서 나온, **코드로는 고칠 수 없고 새 그림이 필요한 것**만 모았습니다.
다른 컴퓨터에서 이 파일만 보고 작업할 수 있게 적었습니다. 띠 그림 경로는 평가한 컴퓨터의 임시 폴더라 없을 수 있으니, 설명과 기존 파일 이름을 기준으로 보세요.

## 공통 규칙
- 도트 스타일은 기존 그림과 같게: 1px 검정(#080911) 외곽선, 색 4~5단계, 흐림·그라데이션 없음, 배경 투명 PNG.
- 여러 프레임은 **가로 한 줄 시트**(왼쪽 → 오른쪽 순서). 칸 크기는 모두 같게.
- 지금 `public/assets/fx/*.png` 효과는 한 장짜리 그림을 코드가 키우고 돌려서 움직입니다(`src/ui/fxSprites.ts`의 크기 표 `FX`). 여러 프레임 시트를 넣으면 코드에 프레임 넘기기 연결이 조금 필요합니다. 한 장짜리로 그려도 되는 항목은 "한 장도 가능"이라고 적었습니다.
- 캐릭터 모션 시트(`*_moves.png`)는 8칸 × 4줄(서기·공격·맞기·쓰러짐 줄)입니다. 같은 배치를 지켜 주세요.

## 급한 순서

### 1. 칠흑성좌의 일식신황 등장 그림 (최종 보스, 검은 촛불 모드)
- 어디: 최종 관문 star_5를 검은 촛불 모드로 열 때 나오는 보스 등장 장면(`showBossArrival`, `src/ui/battleView.ts` 생성자 안).
- 지금 문제: 이름은 「칠흑성좌의 일식신황」인데 그림은 보통 모드의 신왕 정지 그림(`public/assets/boss/stag.png`)을 그대로 씁니다. 평가 띠 그림 `r1_e4/arrival_star_5_hard_390x844_strip.png` #6~#13.
- 필요한 것: 정지 그림 1장, **258×260px**(기존 `boss/stag.png`와 같은 크기), 정면에서 약간 왼쪽을 봄, 기준점 발밑 가운데. 디자인은 2페이즈 모션 `public/assets/battle/stag_true_moves.png`(276×192 칸)의 첫 프레임(여섯 날개, 일식 왕관, 대검)과 같게.
- 파일 이름: `public/assets/boss/stag_true.png`. 넣은 뒤 코드에서 검은 촛불일 때 이 파일을 쓰도록 한 줄 연결.
- 비슷한 기존 파일: `public/assets/boss/stag.png`, `public/assets/battle/stag_true_moves.png`.

### 2. 바하무트(상대 쪽)가 아래로 불을 뿜는 공격 프레임
- 어디: 카드 「염제 바하무트」(motif `dragon`, Lv.3 UR)와 화염 수호자 보스. 상대 쪽(화면 위)에서 내 쪽(아래)을 공격할 때.
- 지금 문제: 공격 줄 그림의 불숨이 옆(왼쪽)으로 뿜어져 세로 화면에서는 화면 밖을 향하고, 실제 불덩이는 아래로 떨어져 방향이 어긋납니다. 띠 그림 `r1_e1/foe_melee_lv3_dragon_strip.png` #5~#13.
- 필요한 것: 공격 줄(2번째 줄)을 대신할 **아래쪽(화면 앞쪽)으로 불을 뿜는** 8프레임, 한 칸 **240×155px**, 기준점 발밑 가운데(기존과 같은 위치). 바라보는 방향: 앞쪽 아래 대각선.
- 시트: 8칸 가로 한 줄(1920×155px) 따로 파일, 예 `public/assets/units/dragon_atk_down.png`.
- 비슷한 기존 파일: `public/assets/units/dragon_moves.png`(1920×620, 8×4).

### 3. 성좌의 촛불봉인 사슬 (최종 보스 기술 `astralSeal`)
- 어디: 최종 보스 기술 「성좌의 촛불봉인」(`src/ui/bossFx.ts`의 `playFinalBossSkillVfx`, astralSeal 부분).
- 지금 문제: 설명은 "사슬로 봉인 + 화상"인데 화면에는 파란 기둥과 봉인 원만 있어 다른 두 일식 기술과 똑같아 보입니다. 처음 보는 사람이 "봉인"을 알아보지 못했습니다. 띠 그림 `r1_e4/final_astralSeal_390x844_strip.png` #7~#11.
- 필요한 것: 위에서 내려와 대상을 묶는 사슬 1줄, **6프레임, 한 칸 16×96px**(세로로 긴 칸), 기준점 아래쪽 가운데(사슬 끝이 대상 발밑에 닿음). 색은 `public/assets/fx/soul_puff.png`와 같은 보라·청록 영혼 팔레트에 금색 고리.
- 파일 이름: `public/assets/fx/astral_chain.png`(96×96 시트). 코드가 한 대상에 4줄씩 겹쳐 씁니다.
- 비슷한 기존 파일: `public/assets/fx/eclipse_seal.png`, `public/assets/fx/root_vines.png`(묶는 모양 참고).

### 4. 카인 주인공 기술 「선봉 화염참」 불꽃 베기
- 어디: 주인공 카인의 기술(A형). `src/ui/battleView.ts`의 masterSkill, kain 부분.
- 지금 문제: 이름은 "참(베기)"인데 작은 불덩이가 날아가는 모양이라 베기로 보이지 않습니다. 띠 그림 `r1_e3/skill_kain_strip.png` #8~#11.
- 필요한 것: 검으로 크게 벤 불꽃 궤적, **6프레임, 한 칸 64×64px**, 오른쪽 위로 비스듬히 베는 방향(코드가 뒤집어 씀), 기준점 가운데. 한 장도 가능(궤적이 가장 넓을 때 1장).
- 파일 이름: `public/assets/fx/flame_slash.png`.
- 비슷한 기존 파일: `public/assets/fx/eclipse_slash.png`(64×68, 같은 크기·느낌), `public/assets/fx/puff.png`(불 색).

### 5. 주인공 결계 반구
- 어디: 주인공이 장비 결계로 피해를 막을 때(내 주인공, 상대 주인공 모두). `src/ui/battleView.ts`의 landHits, shieldBlock 부분.
- 지금 문제: 결계가 피해를 막아도 막는 모양이 없어 "왜 안 아프지?" 하게 됩니다. 띠 그림 `r1_e2/07b_ward_full_strip.png` #7~#21.
- 필요한 것: 주인공을 덮는 반투명 반구가 번쩍였다 금 가는 모양, **4프레임, 한 칸 48×48px**, 기준점 아래 가운데(발밑). 하늘색·흰색 테두리.
- 파일 이름: `public/assets/fx/ward_dome.png`(192×48 시트).
- 비슷한 기존 것: 생물 보호막 `.shield-dome`(CSS로 그린 돔), `spawnWardCrest`(코드로 그린 문장).

### 6. 일식신황의 종언 — 검은 해 (선택)
- 어디: 최종 보스 기술 「일식신황의 종언」(`eclipseApocalypse`).
- 지금: 코드로 둥근 검은 해와 코로나 점을 그리도록 고쳤습니다(1회차). 더 좋게 하려면 그림이 필요합니다. 띠 그림 `r1_e4/final_eclipseApocalypse_1280x800_strip.png` #7~#12.
- 필요한 것: 검은 원판 + 금빛 다이아몬드 링이 열렸다 닫히는 **6프레임, 한 칸 64×64px**, 기준점 가운데.
- 파일 이름: `public/assets/fx/eclipse_sun.png`.
- 비슷한 기존 파일: `public/assets/fx/eclipse_seal.png`(52×52).

### 7. 결전 기술 컷인 상반신 6장 (2회차 추가)
- 어디: 결전 기술을 쓸 때 화면 위쪽에 나오는 이름 띠(`.bt-ult-call`, `src/ui/battleView.ts` masterUltimate).
- 지금: 2회차에서 대화용 작은 전신 그림(`public/assets/sprites/<주인공>.png`, 약 50×55px)을 띠 옆에 키워 넣었습니다. 작게 키운 그림이라 거칠고, 여섯 결전 기술의 기대감이 아직 약하다는 평가입니다. 띠 그림 `r2_e3/ult_*_390x844_strip.png` #2~#7.
- 필요한 것: 주인공 6명(kain sera nox roan erin chloe) 각각 기술 쓰는 상반신 포즈 1장, **320×200px**(도트 한 칸 2px), 오른쪽을 봄(상대 쪽은 코드가 좌우 뒤집음), 기준점 아래 가운데.
- 파일 이름: `public/assets/sprites/ult_<주인공>.png`.
- 비슷한 기존 파일: `public/assets/sprites/kain.png`(색·옷 기준), `public/assets/gear/<주인공>_moves.png`.

### 8. 칠흑일식 참격 가로 베기 (2회차 추가)
- 어디: 최종 보스 기술 「칠흑일식 참격」(`eclipseCleave`, `src/ui/bossFx.ts` playFinalBossSkillVfx).
- 지금 문제: "가로줄 전체 베기"인데 칸마다 파란 수정 기둥이 솟아 세 일식 기술이 비슷해 보이고, 처음 보는 사람이 베기로 알아보지 못했습니다. 띠 그림 `r2_e4/e19_h390_eclipseCleave_strike/08.jpg`.
- 필요한 것: 왼쪽에서 오른쪽으로 휩쓰는 검은 초승달 칼빛, **6프레임, 한 칸 64×32px**, 기준점 왼쪽 끝 가운데. 금빛 테두리 + 검보라 안쪽.
- 파일 이름: `public/assets/fx/eclipse_sweep.png`(384×32 시트).
- 비슷한 기존 파일: `public/assets/fx/eclipse_slash.png`.

### 9. Lv.3 생물 쓰러짐 프레임 (2회차 추가)
- 어디: 모션 시트(`*_moves.png`)가 없는 Lv.3 생물이 죽을 때.
- 지금 문제: 쓰러지는 그림 없이 먼지로만 사라져, 큰 생물이 작은 생물과 같은 죽음처럼 보입니다(먼지는 2.5배로 키웠음). 띠 그림 `r2_e2/` 큰 생물 죽음 장면.
- 필요한 것: 모션 시트가 없는 Lv.3 생물마다 쓰러짐 4프레임, 칸 크기는 그 생물 정지 그림과 같게, 기준점 발밑 가운데. 가능하면 8×4 모션 시트 전체로 만들어 다른 생물과 맞추기.
- 비슷한 기존 파일: `public/assets/units/dragon_moves.png`의 4번째 줄(쓰러짐).

### 10. 독 거품 / 무속성 파동 고리 (선택, 2회차 추가)
- 독: 독이 걸리는 순간 위로 떠오르는 초록 거품 **3프레임, 16×24px**, 기준점 아래 가운데. 독이 화상·얼음·뿌리보다 눈에 덜 띈다는 평가. 비슷한 파일 `public/assets/fx/poison_loop.png`. 파일 `public/assets/fx/poison_bubble.png`.
- 파동: 「종말의 파동」(n_nova) 고리 **4프레임, 96×48px** 납작한 타원, 보라-흰색, 바깥으로 커짐, 기준점 가운데. 지금은 코드로 그린 고리. 비슷한 파일 `public/assets/fx/wave.png`. 파일 `public/assets/fx/nova_ring.png`.

### 11. 떨어지는 얼음·무속성 유성 (선택)
- 어디: 광역 주문의 "떨어지는 비" 효과(`src/ui/pixelVfx.ts` meteorRain). 카드 「눈보라」류, 클로에·카인 결전 기술.
- 지금: 불은 기존 불덩이 그림(`puff.png`)으로, 다른 속성은 코드로 그린 창·구슬로 바꿨습니다(1회차). 무속성 「종말의 파동」은 퍼지는 고리로 바꿨습니다.
- 필요한 것: 얼음 유성 머리 1장(또는 6프레임), **32×48px**, 오른쪽 위에서 왼쪽 아래로 떨어지는 방향, 기준점 머리 끝 가운데.
- 파일 이름: `public/assets/fx/ice_meteor.png`.
- 비슷한 기존 파일: `public/assets/fx/puff.png`(불 유성), `public/assets/fx/ice_crystal_burst.png`(색).

### 12. 포격 탄 (선택)
- 어디: 뒷줄 포격 생물(「염라 화포수」, 「빙해 수룡포」 등)의 포탄.
- 지금: 코드로 그린 포탄을 2배로 키웠습니다(1회차).
- 필요한 것: 포탄 4프레임(굴러가며 반짝), **16×16px**, 기준점 가운데. 속성 색은 코드가 입힘(회색 바탕).
- 파일 이름: `public/assets/fx/shell.png`.
