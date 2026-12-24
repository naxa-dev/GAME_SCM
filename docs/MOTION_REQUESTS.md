# 그림 작업 요청서 — 전투 움직임

전투 움직임 평가에서 나온, **코드로는 고칠 수 없고 새 그림이 필요한 것**만 모았습니다. 코드로 고칠 것은 `docs/TODO.md`의 '전투 움직임' 절에 있습니다.
다른 컴퓨터에서 이 파일만 보고 작업할 수 있게 적었습니다. 띠 그림 경로는 평가한 컴퓨터의 임시 폴더라 없을 수 있으니, 설명과 기존 파일 이름을 기준으로 보세요.

## 공통 규칙
- 도트 스타일은 기존 그림과 같게: 1px 검정(#080911) 외곽선, 색 4~5단계, 흐림·그라데이션 없음, 배경 투명 PNG.
- 여러 프레임은 **가로 한 줄 시트**(왼쪽 → 오른쪽 순서). 칸 크기는 모두 같게.
- 효과 그림(`public/assets/fx/*.png`)은 `src/ui/fxSprites.ts`의 크기 표와 프레임 수 표에 이름을 넣으면 시트를 넘겨 가며 그립니다. 새 파일을 넣을 때 이 두 표에 한 줄씩 더해야 합니다.
- 캐릭터 모션 시트(`*_moves.png`)는 8칸 × 4줄(서기·공격·맞기·쓰러짐 줄)입니다. 같은 배치를 지켜 주세요.

## 끝난 요청
- 1~4회차 요청 13건(일식신황 등장 그림, 아래로 뿜는 바하무트 공격 시트, 촛불봉인 사슬, 카인 불꽃 베기, 주인공 결계 반구, 검은 해, 결전 기술 컷인 6장, 칠흑일식 가로 베기, Lv.3 쓰러짐 프레임, 독 거품·무속성 파동 고리, 성광의 거울판, 얼음 유성, 포탄): `fa0cce3`.
- 2026-12-24 재평가 요청 7건(바로 아래로 뿜는 바하무트 `dragon_atk_down_s.png`, 촛불봉인 촛불 `seal_candle.png`, 큰 생물 흙먼지 `giant_fall_dust.png`, 지역 보스 예고 포즈 `<보스>_call.png`, 카인 결전 세로 베기 `kain_issen.png`, 클로에 결전 큰 파도 `great_wave.png`, 독 화살 `poison_arrow.png`): `5084d6c`.

## 지금 남은 요청
### 1. 주인공 격파 효과 (2026-12-24 6회차)
- 어디: 주인공(내 주인공·상대 주인공 모두)이 마무리 일격으로 쓰러지는 순간, 쓰러짐 첫 프레임에 한 번(`battleView.ts` handleEvents의 win 처리).
- 지금 문제: 상대 주인공이 엎드린 채 약 1.2초 그대로 있다가 "승리"가 떠서, 쓰러지는 순간의 마무리 맛이 약합니다(코드로 가라앉기·먼지를 먼저 넣고, 그림이 오면 바꿉니다). 띠 그림 `r6_e2/` 승리 장면.
- 필요한 것: **6프레임, 한 칸 64×64px**, 시트 384×64(가로 한 줄), 기준점 아래 가운데(발밑), 정면(방향 없음).
- 파일 이름: `public/assets/fx/hero_ko_burst.png`. 넣으면 `src/ui/fxSprites.ts` 크기 표(64, 64)와 프레임 수 표(6)에 한 줄씩.
- 비슷한 기존 파일: `public/assets/fx/giant_fall_dust.png`, `public/assets/fx/ward_dome.png`.
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: the burst at the feet of a hero who has just been defeated in a card battle, shared by every hero (the player's and the rival's). A round ring of dust bursts out along the ground (seen from the same 3/4 top-down isometric angle, so the ring is a flat ellipse) while small embers and pale soul fragments drift upward. Neutral grey-brown dust with warm gold embers and pale cyan soul specks, so it suits every hero. 6 frames in one horizontal row, each cell 64x64 px, sheet 384x64 px, anchor at the bottom centre (the hero's feet), front view, symmetric. Frame order: 1 small bright puff at the feet, 2 dust ring spreads wide with the first embers, 3 widest ring with embers and soul specks rising, 4 ring thins while specks rise higher, 5 specks fade and the ring breaks into wisps, 6 last faint wisps almost transparent. Match the anchor and pixel size of public/assets/fx/giant_fall_dust.png and public/assets/fx/ward_dome.png. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: hero_ko_burst.png.
```
- 같은 내용 (한국어): 주인공(나·상대 공용)이 쓰러지는 순간 발밑에서 터지는 효과. 땅 위로 납작한 타원 먼지 고리 + 위로 오르는 금빛 불씨와 옅은 하늘색 영혼 조각. 6프레임 가로 한 줄, 칸 64×64(시트 384×64), 기준점 아래 가운데(발밑), 정면 대칭. 순서: 발밑 작은 밝은 먼지 → 고리 퍼지며 불씨 → 가장 넓은 고리, 불씨·영혼 상승 → 고리 옅어짐 → 흩어짐 → 거의 투명. giant_fall_dust.png, ward_dome.png와 같은 기준점·픽셀 크기. 파일 hero_ko_burst.png.


공격 방향에 대한 원칙: 공격 그림은 **자세만** 보여 주고, 불길·탄 같은 공격 효과는 코드가 캐릭터의 입(또는 무기 끝)에서 목표 칸으로 쏩니다. 그래서 목표 방향마다 따로 그린 공격 그림은 새로 요청하지 않습니다. 때리기 그림 안에 그려진 효과가 목표와 어긋나면, 그 그림은 숨기거나 짧게 보이고 코드 효과를 씁니다(바하무트는 세로 화면에서 준비 자세 + 코드 불길). 새 요청이 필요하면 아래 형식으로 적습니다: 어느 캐릭터·움직임(카드 이름, motif), 지금 문제(띠 그림), 필요한 것(프레임 수, 한 칸 px, 시트 배치, 방향, 기준점), 비슷한 기존 파일, 그림 프롬프트(영어 코드 블록 + 한국어 요약).
