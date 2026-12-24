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

- 2026-12-24 6회차 요청 7건(주인공 격파 효과, 지뢰 폭발 (함정 「작열의 지뢰」), 독 포자 탄, 그림자 탄, 로안 깃발 호령, 칠흑성좌의 신왕(보통판) 등장 초상 다시 그리기, 성좌 대검 가로 베기 궤적 (최종 보스 「칠흑일식 참격」)): `08a5f6a`.

## 지금 남은 요청
### 1. 포구 불꽃 (2026-12-24 7회차)
- 어디: 뒷줄 포격 생물(「염라 화포수」 f_cannoneer, 「빙해 수룡포」 등)이 쏠 때(`pixelVfx.ts` spawnMuzzleBlast).
- 지금 문제: 포구 불꽃이 코드로 그린 네모 덩어리라 쏘는 순간이 약합니다. 띠 그림 `r7_e1/` 포격 장면.
- 필요한 것: **4프레임, 한 칸 32×32px**, 시트 128×32, 오른쪽을 봄, 기준점 왼쪽 가운데(포구).
- 파일 이름: `public/assets/fx/muzzle_blast.png`. 넣으면 `src/ui/fxSprites.ts` 크기 표(32, 32)와 프레임 수 표(4)에 한 줄씩.
- 비슷한 기존 파일: `public/assets/fx/blast.png`, `public/assets/fx/puff.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: the muzzle blast of a small field cannon firing to the right (back-row artillery creatures in a card battle). A short cone of fire bursting out of the barrel mouth with a ring of grey smoke and a few sparks; neutral orange-yellow fire so the code can tint it by element. 4 frames in one horizontal row, each cell 32x32 px, sheet 128x32 px, facing right (the code flips it), anchor at the left middle of the cell (the barrel mouth). Frame order: 1 bright white-yellow flash at the mouth, 2 full cone of fire with sparks, 3 fire shrinks into a smoke ring, 4 thin smoke wisps fading. Match the colours of public/assets/fx/blast.png and public/assets/fx/puff.png. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: muzzle_blast.png.
```
- 같은 내용 (한국어): 뒷줄 포격 생물이 쏠 때 포구에서 터지는 불꽃. 짧은 원뿔 불꽃 + 회색 연기 고리 + 불티, 오른쪽을 봄(코드가 뒤집음). 4프레임 가로 한 줄, 칸 32×32(시트 128×32), 기준점 왼쪽 가운데(포구). 순서: 포구의 밝은 섬광 → 불꽃 원뿔과 불티 → 연기 고리 → 옅은 연기. blast.png, puff.png 색. 파일 muzzle_blast.png.

### 2. 바하무트 쓰러짐 줄 다시 그리기 (2026-12-24 7회차)
- 어디: 카드 「염제 바하무트」(motif dragon, Lv.3 UR)와 화염 수호자 보스가 쓰러질 때(모션 시트 4번째 줄, `battle.css`의 moveFall).
- 지금 문제: 지금 쓰러짐은 짧아 큰 용이 무너지는 무게가 약합니다(큰 생물 죽음 7.4점, 다른 장면보다 다듬기가 낮음). 띠 그림 `r7_e2/` 큰 생물 죽음 장면.
- 필요한 것: `dragon_moves.png`의 4번째 줄(쓰러짐)을 다시 그린 **8프레임, 한 칸 240×155px**, 줄 크기 1920×155, 기준점 발 가운데 아래(다른 줄과 같은 위치), 내 쪽 기본 방향(적 쪽은 코드가 뒤집음).
- 파일 이름: `public/assets/units/dragon_moves.png (4번째 줄만 교체)`. 같은 파일을 덮어쓰면 코드 변경 없이 바로 쓰입니다(줄 프레임 수가 5에서 8로 늘면 `battle.css` moveFall만 고침).
- 비슷한 기존 파일: `public/assets/units/dragon_moves.png`(1920×620, 8×4)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Replace only the bottom row (the fall row) of the sprite sheet public/assets/units/dragon_moves.png: a giant red-and-black fire dragon boss ("Flame Emperor Bahamut") collapsing. Keep exactly the same design, scale, colours, 3/4 top-down angle, facing and foot position as the other rows of that sheet. 8 frames in one horizontal row, each cell 240x155 px, row 1920x155 px, anchor at the feet centre at the same pixel position as the other rows. Frame order: 1 hit and recoil with the head thrown back, 2 knees buckle, 3 wings sag and the lava cracks on its body dim, 4 it tips over to one side, 5 the body hits the ground with a burst of embers, 6 lying on the ground, wings spread flat, 7 last embers fade from its body, 8 still, half sunk in dust and smoke. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. Deliver the full 1920x620 sheet with only the bottom row changed.
```
- 같은 내용 (한국어): dragon_moves.png의 4번째 줄(쓰러짐)만 다시: 맞고 뒤로 젖힘 → 무릎 꺾임 → 날개 처지고 몸의 용암 금이 어두워짐 → 옆으로 기욺 → 땅에 부딪히며 불씨 → 날개 펼친 채 누움 → 불씨 사라짐 → 먼지에 반쯤 묻혀 멈춤. 8프레임, 칸 240×155, 다른 줄과 같은 디자인·방향·발 위치. 4번째 줄만 바꾼 1920×620 시트로.

### 3. 주인공 6명 승리 자세 (2026-12-24 7회차)
- 어디: 전투에서 이긴 뒤 내 주인공이 서 있는 동안(결과 화면이 뜨기 전, `battleView.ts` handleEvents의 win 처리). 카인 kain, 세라 sera, 녹스 nox, 로안 roan, 에린 erin, 클로에 chloe.
- 지금 문제: 지금은 이겨도 주인공이 서기 자세 그대로라 승리의 보람이 약합니다(승리 7.75점). 띠 그림 `r7_e2/` 승리 장면.
- 필요한 것: 주인공마다 **4프레임, 한 칸 160×96px**(기존 `public/assets/gear/<주인공>_moves.png`와 같은 칸), 시트 640×96, 기준점 발 가운데(같은 위치), 같은 방향. 앞 2프레임은 무기 들어 올리기, 뒤 2프레임은 반복(망토·머리카락 휘날림).
- 파일 이름: `public/assets/gear/<주인공>_win.png (예: kain_win.png)`. 넣으면 코드에서 이긴 뒤 이 시트를 재생하도록 연결(칸 160, 96).
- 비슷한 기존 파일: `public/assets/gear/<주인공>_moves.png`(1280×384, 8×4)의 준비(wind) 프레임
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Sprite sheet: a short victory pose for one chibi pixel-art hero of a card battle game; make one sheet for each of the six heroes (Kain the crimson-flame swordsman, Sera the radiant priestess, Nox the abyss summoner, Roan the grey tactician, Erin the ancient-forest beast tamer, Chloe the eternal-frost mage). Each must keep exactly that hero's design, outfit, weapon, colours, scale, facing and foot position from public/assets/gear/<hero>_moves.png. 4 frames in one horizontal row, each cell 160x96 px, sheet 640x96 px, anchor at the feet centre at the same pixel position as the moves sheet. Frame order: 1 weapon starts rising, 2 weapon held high in triumph, 3 hold with the cape and hair blowing, 4 hold with the cape blowing the other way (frames 3-4 loop). Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File names: kain_win.png, sera_win.png, nox_win.png, roan_win.png, erin_win.png, chloe_win.png.
```
- 같은 내용 (한국어): 주인공 6명(카인·세라·녹스·로안·에린·클로에) 각자 승리 자세. 기존 <주인공>_moves.png와 같은 디자인·크기·방향·발 위치. 4프레임 가로 한 줄, 칸 160×96(시트 640×96). 순서: 무기 들기 시작 → 높이 들어 올림 → 망토·머리카락 휘날림 → 반대로 휘날림(3~4 반복). 파일 <주인공>_win.png.

공격 방향에 대한 원칙: 공격 그림은 **자세만** 보여 주고, 불길·탄 같은 공격 효과는 코드가 캐릭터의 입(또는 무기 끝)에서 목표 칸으로 쏩니다. 그래서 목표 방향마다 따로 그린 공격 그림은 새로 요청하지 않습니다. 때리기 그림 안에 그려진 효과가 목표와 어긋나면, 그 그림은 숨기거나 짧게 보이고 코드 효과를 씁니다(바하무트는 세로 화면에서 준비 자세 + 코드 불길). 새 요청이 필요하면 아래 형식으로 적습니다: 어느 캐릭터·움직임(카드 이름, motif), 지금 문제(띠 그림), 필요한 것(프레임 수, 한 칸 px, 시트 배치, 방향, 기준점), 비슷한 기존 파일, 그림 프롬프트(영어 코드 블록 + 한국어 요약).
