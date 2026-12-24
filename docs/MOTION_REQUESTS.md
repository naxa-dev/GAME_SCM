# 그림 작업 요청서 — 전투 움직임

전투 움직임 평가에서 나온, **코드로는 고칠 수 없고 새 그림이 필요한 것**만 모았습니다. 코드로 고칠 것은 `docs/TODO.md`의 '전투 움직임' 절에 있습니다.
다른 컴퓨터에서 이 파일만 보고 작업할 수 있게 적었습니다. 띠 그림 경로는 평가한 컴퓨터의 임시 폴더라 없을 수 있으니, 설명과 기존 파일 이름을 기준으로 보세요.

## 공통 규칙
- 도트 스타일은 기존 그림과 같게: 1px 검정(#080911) 외곽선, 색 4~5단계, 흐림·그라데이션 없음, 배경 투명 PNG.
- 여러 프레임은 **가로 한 줄 시트**(왼쪽 → 오른쪽 순서). 칸 크기는 모두 같게.
- 효과 그림(`public/assets/fx/*.png`)은 `src/ui/fxSprites.ts`의 크기 표와 프레임 수 표에 이름을 넣으면 시트를 넘겨 가며 그립니다. 새 파일을 넣을 때 이 두 표에 한 줄씩 더해야 합니다.
- 캐릭터 모션 시트(`*_moves.png`)는 8칸 × 4줄(서기·공격·맞기·쓰러짐 줄)입니다. 같은 배치를 지켜 주세요.

## 끝난 요청
1~4회차 요청 13건(일식신황 등장 그림, 아래로 뿜는 바하무트 공격 시트, 촛불봉인 사슬, 카인 불꽃 베기, 주인공 결계 반구, 검은 해, 결전 기술 컷인 6장, 칠흑일식 가로 베기, Lv.3 쓰러짐 프레임, 독 거품·무속성 파동 고리, 성광의 거울판, 얼음 유성, 포탄)은 `fa0cce3`에서 그려 넣고 코드에 연결했습니다. 2026-12-24 다시 평가한 뒤에도 남은 것만 아래에 새로 적었습니다(평가 띠 그림: 평가 컴퓨터 임시 폴더 `motion_eval/r4_e1~e4`).

## 급한 순서

### 1. 바하무트가 바로 아래로 뿜는 공격 프레임 (세로 화면)
- 어디: 카드 「염제 바하무트」(motif `dragon`)와 화염 수호자 보스가 상대 쪽(화면 위)에서 **바로 아래** 칸을 칠 때.
- 지금 문제(1회차에 들어온 그림을 다시 고침): 새로 들어온 `dragon_atk_down.png`는 왼쪽 아래로 뿜는 그림이라, 바로 아래 대상을 칠 때 불길이 대상보다 약 100px 왼쪽 위로 나갑니다(세로 390x844에서만, 1280x800은 맞음). 띠 그림 `r4_e1/foe_lv3_dragon/08.jpg`, `11.jpg`.
- 필요한 것: `dragon_atk_down.png`(8프레임, 칸 240×155, 시트 1920×155)와 같은 배치로, 숨결만 **정면 아래**로 나가는 8프레임. 기준점 발 가운데.
- 파일 이름: `public/assets/units/dragon_atk_down_s.png`. 코드에서 좌우 차이가 작을 때 이 그림을 쓰도록 연결(TODO '버그' 항목).
- 비슷한 기존 파일: `public/assets/units/dragon_atk_down.png`.
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Sprite sheet for a giant red-and-black fire dragon boss ("Flame Emperor Bahamut", motif dragon), attacking a target directly below it on a portrait phone screen. The dragon is seen from the same 3/4 top-down isometric angle and has exactly the same design, size, colours and foot position as public/assets/units/dragon_atk_down.png and the attack row of public/assets/units/dragon_moves.png. The head and neck bend straight down toward the viewer and the fire breath goes straight down (south, toward the bottom of the cell), not diagonally left. 8 frames in one horizontal row, each cell 240x155 px, sheet 1920x155 px, anchor at the feet centre in the same pixel position as dragon_atk_down.png. Frame order: 1 rear back and inhale, 2 chest glows orange, 3 head snaps down, 4 jaws open with a spark, 5 thick breath column starts straight down, 6 breath at full length reaching the bottom edge of the cell, 7 breath thins, 8 recover to the wind-up pose. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: dragon_atk_down_s.png.
```
- 같은 내용 (한국어): 바하무트(dragon)가 세로 화면에서 바로 아래 칸을 칠 때 쓰는 공격 시트. dragon_atk_down.png와 같은 디자인·크기·발 위치, 머리와 불길만 정면 아래로. 8프레임 가로 한 줄, 칸 240×155(시트 1920×155), 기준점 발 가운데. 순서: 뒤로 젖히며 숨 들이쉼 → 가슴 빛남 → 머리 아래로 → 입 벌림 → 불길 시작 → 칸 아래 끝까지 → 가늘어짐 → 준비 자세로. 파일 dragon_atk_down_s.png.

### 2. 성좌의 촛불봉인 — 사슬 끝 촛불 점화
- 어디: 최종 보스 기술 「성좌의 촛불봉인」(`astralSeal`, `src/ui/bossFx.ts` playFinalBossSkillVfx).
- 지금 문제(들어온 사슬 그림에 더함): 사슬(`astral_chain.png`)이 들어와 "묶기"로는 보이지만, 실제 효과인 **화상**이 안 보여 처음 보는 사람이 여전히 틀리게 짐작합니다(직관성 '틀림'). 띠 그림 `r4_e4/19_astralSeal_p_strip.png` #15~#18.
- 필요한 것: 사슬 끝에 붙어 위로 타오르는 보라-금 불꽃 **6프레임, 한 칸 32×48px**, 기준점 아래 가운데. 마지막 2프레임은 대상 발밑에 작은 불씨로 떨어짐(화상 표시로 이어짐). 색은 `bossFx.ts`의 ECLIPSE 팔레트.
- 파일 이름: `public/assets/fx/seal_candle.png`(192×48 시트).
- 비슷한 기존 파일: `public/assets/fx/astral_chain.png`, `public/assets/fx/burn_loop.png`.
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: a cursed candle flame igniting at the tip of a spectral star chain and dropping onto the target as a burn ember, for the final boss skill "Astral Candle Seal". Colours from the eclipse palette: deep violet, soul cyan and gold (match public/assets/fx/astral_chain.png and public/assets/fx/soul_puff.png). 6 frames in one horizontal row, each cell 32x48 px, sheet 192x48 px, anchor at the bottom centre where the chain tip touches the target's feet. Frame order: 1 tiny gold spark at the bottom, 2 small violet flame, 3 tall flame with gold core, 4 flame flickers wide with 2 floating sparks, 5 flame collapses into a falling ember, 6 small burning ember on the ground (this leads into the burn status icon). Front view, symmetric. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: seal_candle.png.
```
- 같은 내용 (한국어): 최종 보스 「성좌의 촛불봉인」에서 사슬 끝에 촛불이 붙어 대상 발밑에 불씨로 떨어지는 효과. 보라·청록·금(astral_chain.png, soul_puff.png 색). 6프레임 가로 한 줄, 칸 32×48(시트 192×48), 기준점 아래 가운데. 순서: 금 불티 → 작은 보라 불꽃 → 금 심지 큰 불꽃 → 넓게 흔들림 → 불씨로 떨어짐 → 바닥의 작은 불씨. 정면 대칭. 파일 seal_candle.png.

### 3. 큰 생물 쓰러질 때 발밑 흙먼지
- 어디: Lv.3 생물(f_dragon, f_surt, w_leviathan, w_skadi, g_treant, g_fenrir, l_seraph, l_sol, d_demon)이 죽을 때 공용.
- 지금 문제: 큰 생물 죽음이 작은 생물과 "격파!" 크기 정도만 달라 무게가 없습니다(6.4점). 띠 그림 `r4_e2/390x844_1x/death_big_strip.png` #21~#33.
- 필요한 것: 쓰러지는 순간 발밑에서 퍼지는 흙먼지 **4프레임, 한 칸 64×32px**, 정면(좌우 대칭), 기준점 아래 가운데(발밑). 회갈색 도트 + 속성 색 테두리 1px.
- 파일 이름: `public/assets/fx/giant_fall_dust.png`(256×32 시트).
- 비슷한 기존 파일: `public/assets/fx/puff.png`, `public/assets/fx/soul_puff.png`.
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: a heavy dust burst at the feet of a giant creature that has just collapsed, shared by all level-3 giants (dragon, surt, leviathan, skadi, treant, fenrir, seraph, sol, demon). Grey-brown dirt pixels with a 1px rim that will be tinted by code (keep the rim pure white so it can be recoloured). Seen from the 3/4 top-down isometric angle, so the cloud spreads as a flat ellipse along the ground. 4 frames in one horizontal row, each cell 64x32 px, sheet 256x32 px, anchor at the bottom centre (the creature's feet). Frame order: 1 low flat puff at the centre, 2 ellipse spreading wide with small rocks flying out, 3 widest ring of dust with a gap in the middle, 4 thin fading wisps at both ends. Symmetric left-right. Match the pixel size of public/assets/fx/puff.png. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: giant_fall_dust.png.
```
- 같은 내용 (한국어): Lv.3 큰 생물이 쓰러질 때 발밑에서 퍼지는 흙먼지(공용). 회갈색, 테두리 1px는 흰색(코드가 속성 색으로 칠함). 땅 위로 납작한 타원으로 퍼짐. 4프레임 가로 한 줄, 칸 64×32(시트 256×32), 기준점 아래 가운데. 순서: 가운데 낮은 먼지 → 넓게 퍼지며 돌 튐 → 가장 넓은 고리 → 양끝 옅게 사라짐. 좌우 대칭, puff.png와 같은 픽셀 크기. 파일 giant_fall_dust.png.

### 4. 지역 보스 예고 포즈 (숨 고르기·포효)
- 어디: 지역 보스(dragon, leviathan, treant, seraph, demon)가 다음 차례 공격을 예고할 때(bossIntent).
- 지금 문제: 예고 때 보스가 아무 동작 없이 칸만 빨개져, 누가 노리는지 이어지지 않습니다. 띠 그림 `r4_e4/18_intent_appear_p_strip.png` #7~#8.
- 필요한 것: 머리를 젖히고 가슴·입에 속성 빛이 모이는 **6프레임**, 한 칸 **240×155px**(기존 `*_moves.png` 칸과 같음), 오른쪽을 봄(뒤집기는 코드), 기준점 기존과 같은 발 위치. 보스마다 1장씩.
- 파일 이름: `public/assets/units/<보스>_call.png`(1440×155, 6칸 가로 한 줄). 예 `dragon_call.png`.
- 비슷한 기존 파일: `public/assets/units/dragon_moves.png` 2번째 줄(준비).
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Sprite sheet for a land guardian boss telegraphing its next attack (a roar / charging breath). Make one sheet per boss: dragon, leviathan, treant, seraph, demon. Each must keep exactly the design, scale, colours and foot position of that boss's existing sheet public/assets/units/<boss>_moves.png (cells 240x155). Facing right (the game flips it). 6 frames in one horizontal row, each cell 240x155 px, sheet 1440x155 px, anchor at the feet centre in the same pixel position as the existing sheet. Frame order: 1 idle stance, 2 head and shoulders lift back, 3 chest or mouth starts glowing in the boss's element colour (dragon orange fire, leviathan cyan water, treant green sap, seraph gold light, demon violet darkness), 4 full roar with the glow brightest, 5 glow held with small particles rising, 6 settle into a tense ready pose. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File names: dragon_call.png, leviathan_call.png, treant_call.png, seraph_call.png, demon_call.png.
```
- 같은 내용 (한국어): 지역 보스(dragon, leviathan, treant, seraph, demon)가 다음 공격을 예고할 때의 포효·기 모으기. 보스마다 1장, 기존 <보스>_moves.png와 같은 디자인·크기·발 위치, 오른쪽을 봄. 6프레임 가로 한 줄, 칸 240×155(시트 1440×155). 순서: 서기 → 머리 젖힘 → 가슴·입에 속성 빛 → 포효(가장 밝음) → 빛 유지, 입자 상승 → 긴장한 준비 자세. 파일 <보스>_call.png.

### 5. 카인 결전 기술 「홍염 일섬」 세로줄 관통 베기
- 어디: 카인 결전 기술(motif master_kain).
- 지금 문제: 이름은 "일섬(한 번 베기)"인데 화면은 불덩이 + 운석비라 이름과 모양이 안 맞습니다. 코드로 `flame_slash.png`를 세로로 늘려 쓰는 방법도 TODO에 적었지만, 늘리면 도트가 깨집니다. 띠 그림 `r4_e3/d16_ult_kain_strip.png` #14~#21.
- 필요한 것: 위에서 아래로 세로줄을 꿰뚫는 불꽃 베기 **6프레임, 한 칸 48×160px**(세로로 긴 칸), 기준점 아래 가운데.
- 파일 이름: `public/assets/fx/kain_issen.png`(288×160 시트).
- 비슷한 기존 파일: `public/assets/fx/flame_slash.png`, `public/assets/fx/eclipse_slash.png`.
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet for the ultimate of Kain, the crimson-flame swordsman: "Crimson Flash", one sword cut that pierces straight down through a whole column of enemies. A tall vertical slash of fire: white-hot core line, orange and red flame edges, black-red sparks, in the same style and colours as public/assets/fx/flame_slash.png. 6 frames in one horizontal row, each cell 48x160 px (tall), sheet 288x160 px, anchor at the bottom centre. Frame order: 1 thin white line appears at the top, 2 the line races down to the bottom, 3 full-length blade of fire at its widest, 4 flames peel off both sides with sparks, 5 the cut splits into two burning edges, 6 embers drifting and fading. Vertical, symmetric. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: kain_issen.png.
```
- 같은 내용 (한국어): 카인 결전 기술 「홍염 일섬」: 세로줄 전체를 위에서 아래로 꿰뚫는 한 번의 불꽃 베기. 흰 심지 + 주황·빨강 불꽃, flame_slash.png와 같은 스타일. 6프레임 가로 한 줄, 칸 48×160(세로로 긴 칸, 시트 288×160), 기준점 아래 가운데. 순서: 위에 가는 흰 선 → 아래까지 내달림 → 가장 넓은 불칼 → 양옆으로 불꽃 벗겨짐 → 두 갈래 불 가장자리 → 불씨 사라짐. 파일 kain_issen.png.

### 6. 클로에 결전 기술 「극야의 대해일」 큰 파도 띠
- 어디: 클로에 결전 기술(motif master_chloe).
- 지금 문제: 이름은 "대해일(큰 파도)"인데 파도 없이 얼음 조각 비만 내립니다. 띠 그림 `r4_e3/d16_ult_chloe_strip.png` #14~#20.
- 필요한 것: 왼쪽에서 오른쪽으로 쓸고 가는 큰 파도 **8프레임, 한 칸 192×96px**, 기준점 아래 가운데. 짙은 남색 + 하늘색 물마루, 끝 2프레임은 얼어붙는 모양.
- 파일 이름: `public/assets/fx/great_wave.png`(1536×96 시트).
- 비슷한 기존 파일: `public/assets/fx/wave.png`, `public/assets/fx/splash.png`.
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet for the ultimate of Chloe, the eternal-frost mage: "Great Tide of the Polar Night", a huge dark wave that sweeps across the enemy rows from left to right and freezes at the end. Deep navy water body, cyan and white foam crest, a few ice shards in the spray; match the colours of public/assets/fx/wave.png and public/assets/fx/ice_crystal_burst.png. Side view of the wave moving right. 8 frames in one horizontal row, each cell 192x96 px, sheet 1536x96 px, anchor at the bottom centre. Frame order: 1 low swell on the left, 2 rising wall of water, 3 tall curling crest, 4 crest breaking forward with foam, 5 wave at full height crashing right, 6 spray and shards flying, 7 the water turns pale and starts to freeze, 8 a frozen ice crest with frost sparkles. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: great_wave.png.
```
- 같은 내용 (한국어): 클로에 결전 기술 「극야의 대해일」: 왼쪽에서 오른쪽으로 적 줄을 쓸고 가다 얼어붙는 큰 파도. 짙은 남색 물, 하늘·흰 물마루, 얼음 조각(wave.png, ice_crystal_burst.png 색). 옆에서 본 모습, 오른쪽으로 진행. 8프레임 가로 한 줄, 칸 192×96(시트 1536×96), 기준점 아래 가운데. 순서: 왼쪽 낮은 너울 → 물벽 솟음 → 말리는 물마루 → 앞으로 부서짐 → 최고 높이로 덮침 → 물보라·얼음 조각 → 하얗게 얼기 시작 → 얼어붙은 물마루와 서리 반짝임. 파일 great_wave.png.

### 7. 독 화살 탄 (선택)
- 어디: 「엘프 숲사수」(g_archer) 원거리 공격. 지금은 활을 들고 초록 네모(독 포자)를 쏩니다. 코드로 일반 화살로 바꾸는 것이 먼저입니다(TODO '공격 연출').
- 필요한 것: 기존 화살 탄 모양에 초록 촉, **3프레임, 16×6px**, 오른쪽을 봄, 기준점 촉 끝.
- 파일 이름: `public/assets/fx/poison_arrow.png`.
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Projectile sprite sheet: a poison arrow shot by the elf forest archer (card g_archer). A short wooden arrow with a bright green toxic arrowhead and a faint green drip, pointing right (the code rotates it). 3 frames in one horizontal row, each cell 16x6 px, sheet 48x6 px, anchor at the arrow tip. Frame order: 1 arrow with a green glint on the tip, 2 the glint moves back along the head, 3 a tiny green drop trails behind. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: poison_arrow.png.
```
- 같은 내용 (한국어): 엘프 숲사수(g_archer)의 독 화살. 짧은 나무 화살 + 밝은 초록 독 촉, 오른쪽을 봄(코드가 돌림). 3프레임 가로 한 줄, 칸 16×6(시트 48×6), 기준점 촉 끝. 순서: 촉에 초록 반짝 → 반짝임이 뒤로 → 뒤에 작은 초록 방울. 파일 poison_arrow.png.
