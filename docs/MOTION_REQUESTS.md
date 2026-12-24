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

### 2. 지뢰 폭발 (함정 「작열의 지뢰」) (2026-12-24 6회차)
- 어디: 함정 카드 「작열의 지뢰」(f_trap_mine, motif trap_flame)가 발동해 공격자 발밑에서 불이 솟을 때.
- 지금 문제: 지금은 일반 폭발 그림을 다시 써서 '땅에서 터지는 지뢰'로 읽히지 않습니다. 띠 그림 `r6_e3/12c_trap_mine_390x844_strip.png`.
- 필요한 것: **6프레임, 한 칸 48×64px**, 시트 288×64(가로 한 줄), 기준점 아래 가운데(발밑), 아래에서 위로 솟음.
- 파일 이름: `public/assets/fx/mine_burst.png`. 넣으면 `src/ui/fxSprites.ts` 크기 표(48, 64)와 프레임 수 표(6)에 한 줄씩.
- 비슷한 기존 파일: `public/assets/fx/blast.png`(37×64), `public/assets/fx/flame_slash.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: a buried fire mine exploding under an attacker's feet in a card battle (trap card "Blazing Mine"). First a cracked glowing plate on the ground, then a column of fire and rock bursting straight up. Orange, red and yellow fire with dark rock chips, matching the colours of public/assets/fx/blast.png. 6 frames in one horizontal row, each cell 48x64 px, sheet 288x64 px, anchor at the bottom centre (the attacker's feet), front view. Frame order: 1 small glowing crack on the ground, 2 ground plate lifts with sparks, 3 fire column bursts up to half height with rock chips, 4 full-height fire column, 5 column breaks into flames and falling chips, 6 smoke wisps and embers fading. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: mine_burst.png.
```
- 같은 내용 (한국어): 함정 「작열의 지뢰」: 공격자 발밑의 지뢰가 터져 불기둥과 돌조각이 위로 솟음. 6프레임 가로 한 줄, 칸 48×64(시트 288×64), 기준점 아래 가운데. 순서: 땅의 빛나는 금 → 판이 들리며 불티 → 반 높이 불기둥 → 최고 높이 → 불꽃·돌조각 흩어짐 → 연기·불씨. blast.png 색. 파일 mine_burst.png.

### 3. 독 포자 탄 (2026-12-24 6회차)
- 어디: 독 포자를 쏘는 기술과 생물(카드 「가시 포자 씨앗」 g_briar_seed, 에린 기술·결전 기술, 숲 계열 원거리 생물).
- 지금 문제: 지금은 코드로 그린 작은 네모라 포자로 보이지 않습니다(`pixelVfx.ts`의 poisonSpore 그리기). 띠 그림 `r6_e3/` 에린 기술 장면.
- 필요한 것: **4프레임(굴러가며 회전), 한 칸 16×16px**, 시트 64×16, 기준점 가운데, 방향 없음.
- 파일 이름: `public/assets/fx/poison_spore.png`. 넣으면 `src/ui/fxSprites.ts` 크기 표(16, 16)와 프레임 수 표(4)에 한 줄씩.
- 비슷한 기존 파일: `public/assets/fx/poison_bubble.png`, `public/assets/fx/poison_arrow.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Projectile sprite sheet: a flying poison spore pod. A round lumpy spore ball with a green body, purple spots and a bumpy outline, leaving no trail (the code adds one). 4 frames in one horizontal row showing it tumbling (rotating a quarter turn each frame), each cell 16x16 px, sheet 64x16 px, anchor at the centre, no facing direction. Colours match public/assets/fx/poison_bubble.png. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: poison_spore.png.
```
- 같은 내용 (한국어): 독 포자 탄: 초록 몸통에 보라 점, 울퉁불퉁한 둥근 포자. 4프레임 가로 한 줄(한 번에 1/4 바퀴 굴러감), 칸 16×16(시트 64×16), 기준점 가운데. poison_bubble.png 색. 파일 poison_spore.png.

### 4. 그림자 탄 (2026-12-24 6회차)
- 어디: 어둠 계열 탄(녹스 기술·결전 기술, 카드 「영혼 흡수」 d_drain 등의 shadowBolt).
- 지금 문제: 지금은 코드로 그린 보라 네모라 무엇이 날아가는지 알기 어렵습니다(`pixelVfx.ts`의 shadowBolt 그리기). 띠 그림 `r6_e3/` 녹스 기술·결전 장면.
- 필요한 것: **4프레임, 한 칸 24×16px**, 시트 96×16, 오른쪽을 봄(코드가 날아가는 방향으로 돌림), 기준점 머리 가운데.
- 파일 이름: `public/assets/fx/shadow_bolt.png`. 넣으면 `src/ui/fxSprites.ts` 크기 표(24, 16)와 프레임 수 표(4)에 한 줄씩.
- 비슷한 기존 파일: `public/assets/fx/soul_puff.png`, `public/assets/fx/soul_blast.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Projectile sprite sheet: a shadow bolt, a small violet will-o'-the-wisp with a skull-like head and a flickering flame tail, flying right (the code rotates it toward the target). Deep violet and magenta flame with a pale lilac core, matching public/assets/fx/soul_puff.png. 4 frames in one horizontal row with the tail flickering, each cell 24x16 px, sheet 96x16 px, anchor at the centre of the head (right side of the cell). Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: shadow_bolt.png.
```
- 같은 내용 (한국어): 그림자 탄: 해골 같은 머리에 꼬리 불꽃이 달린 작은 보라 도깨비불, 오른쪽을 봄. 4프레임 가로 한 줄(꼬리가 흔들림), 칸 24×16(시트 96×16), 기준점 머리 가운데. soul_puff.png 색. 파일 shadow_bolt.png.

### 5. 로안 깃발 호령 (2026-12-24 6회차)
- 어디: 주인공 로안(motif master_roan)의 기술과 결전 기술(아군 강화).
- 지금 문제: 지금은 세라와 같은 빛기둥을 써서 두 주인공의 기술이 거의 똑같아 보입니다(로안 결전 5.5점). 띠 그림 `r6_e3/16_ult_roan_390x844_strip.png`.
- 필요한 것: **6프레임, 한 칸 40×72px**, 시트 240×72, 기준점 아래 가운데(주인공 발밑), 위로 솟아 펄럭임.
- 파일 이름: `public/assets/fx/roan_banner.png`. 넣으면 `src/ui/fxSprites.ts` 크기 표(40, 72)와 프레임 수 표(6)에 한 줄씩.
- 비슷한 기존 파일: `public/assets/fx/star_pillar.png`(44×76, 세라 금빛 기둥과 구분할 것)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: a war banner rising behind the grey tactician hero Roan and snapping open as he rallies his troops. A tall silver pole with a navy-blue and silver pennant bearing a simple chevron emblem (no letters), seen from the front. Silver, steel grey and navy colours so it is clearly different from a gold pillar of light. 6 frames in one horizontal row, each cell 40x72 px, sheet 240x72 px, anchor at the bottom centre (the hero's feet). Frame order: 1 pole tip appears at the ground, 2 pole rises to half height, 3 pole at full height with the cloth furled, 4 banner snaps open, 5 banner waves to the right, 6 banner waves back with a small sparkle at the tip. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: roan_banner.png.
```
- 같은 내용 (한국어): 로안 기술·결전: 로안 뒤에서 은색 장대와 남색·은색 군기가 솟아 펄럭임(글자 없는 갈매기 문양). 세라의 금빛 기둥과 구분되는 은·남색. 6프레임 가로 한 줄, 칸 40×72(시트 240×72), 기준점 아래 가운데. 순서: 장대 끝 나타남 → 반쯤 솟음 → 다 솟고 깃발 말림 → 확 펼침 → 오른쪽으로 펄럭 → 되돌아오며 끝이 반짝. 파일 roan_banner.png.

### 6. 칠흑성좌의 신왕(보통판) 등장 초상 다시 그리기 (2026-12-24 6회차)
- 어디: 최종 관문 star_5(보통 모드)를 열 때 나오는 보스 등장 장면(`showBossArrival`, 파일 `public/assets/boss/stag.png`).
- 지금 문제: 등장 초상은 은빛 갑옷인데 전투 중 모습(`public/assets/units/stag_moves.png`, 검은 여섯 날개)과 디자인이 달라 같은 보스인지 헷갈립니다(1회차에 들어온 그림을 다시 고침). 띠 그림 `r6_e4/arrive_star5_390`.
- 필요한 것: 정지 그림 1장, **258×260px**(지금 `boss/stag.png`와 같은 크기), 정면에서 약간 왼쪽을 봄, 기준점 발밑 가운데.
- 파일 이름: `public/assets/boss/stag.png`. 같은 이름으로 덮어쓰면 코드 변경 없이 바로 쓰입니다.
- 비슷한 기존 파일: `public/assets/units/stag_moves.png`(전투 중 디자인 기준), `public/assets/boss/stag_true.png`(일식신황 등장 초상, 같은 크기·구도)
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Single standing portrait of the final boss "God-King of the Obsidian Constellation" (normal mode, before his eclipse awakening): a tall winged humanoid king with six black feathered wings spread wide, dark obsidian armour with violet constellation lines, a crown of small soul candles, holding a long greatsword point-down. No antlers, no animal features. Same design, colours and wing shape as his battle sprite sheet public/assets/units/stag_moves.png, and the same framing, size and pose style as public/assets/boss/stag_true.png (his awakened form, which keeps the eclipse crown; this one has a plain candle crown). Facing front, turned slightly to the left. Canvas 258x260 px, anchor at the feet centre near the bottom edge. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: stag.png (replaces the old portrait).
```
- 같은 내용 (한국어): 보통 모드 최종 보스 「칠흑성좌의 신왕」 등장 초상을 전투 중 모습과 같게 다시: 검은 여섯 날개, 보라 성좌 무늬의 흑요석 갑옷, 작은 영혼 촛불 왕관, 아래로 짚은 대검. 사슴 요소 없음. stag_moves.png 디자인, stag_true.png와 같은 구도·크기. 정면에서 약간 왼쪽, 258×260, 기준점 발밑 가운데. 파일 stag.png(교체).

### 7. 성좌 대검 가로 베기 궤적 (최종 보스 「칠흑일식 참격」) (2026-12-24 6회차)
- 어디: 최종 보스 기술 「칠흑일식 참격」(`eclipseCleave`, `src/ui/bossFx.ts` playFinalBossSkillVfx).
- 지금 문제: 지금 칼빛(`eclipse_sweep.png`, 64×32)이 작아 '대검으로 줄 전체를 벤다'로 읽히지 않고 연필이나 화살처럼 보입니다. 띠 그림 `r6_e4/end_n_5/12.jpg`.
- 필요한 것: **6프레임, 한 칸 192×64px**, 시트 1152×64, 왼쪽에서 오른쪽으로, 기준점 왼쪽 가운데.
- 파일 이름: `public/assets/fx/eclipse_greatsword.png`. 넣으면 `src/ui/fxSprites.ts` 크기 표(192, 64)와 프레임 수 표(6)에 한 줄씩.
- 비슷한 기존 파일: `public/assets/fx/eclipse_sweep.png`, `public/assets/fx/eclipse_slash.png`
- 그림 프롬프트 (영어, 그대로 붙여 넣기):
```text
Effect sprite sheet: the trail of a huge greatsword sweeping horizontally across a whole row of enemies, for the final boss skill "Obsidian Eclipse Cleave". A wide crescent arc of black-violet energy with a gold leading edge and a few star sparks, wide and heavy so it clearly reads as a giant blade, not an arrow. Colours from the eclipse palette (black violet, gold, pale cyan stars), matching public/assets/fx/eclipse_slash.png. 6 frames in one horizontal row, each cell 192x64 px, sheet 1152x64 px, moving left to right, anchor at the left middle of the cell. Frame order: 1 thin gold line appears on the left, 2 the arc widens and races to the middle, 3 full-width crescent at its thickest, 4 the leading edge reaches the right end with sparks, 5 the arc thins and breaks into star sparks, 6 last fading sparks. Pixel art matching the existing game sprites: 1px pure outline in #080911, 4-5 tone steps per colour, hard pixels only, no blur, no anti-aliasing, no gradients, transparent background, no text. File name: eclipse_greatsword.png.
```
- 같은 내용 (한국어): 최종 보스 「칠흑일식 참격」: 줄 전체를 가로로 휩쓰는 거대한 대검 궤적. 검보라 초승달 + 금빛 날, 별 불티. 화살처럼 보이지 않게 넓고 무겁게. 6프레임 가로 한 줄, 칸 192×64(시트 1152×64), 왼→오, 기준점 왼쪽 가운데. 순서: 왼쪽 금선 → 넓어지며 가운데로 → 가장 두꺼운 초승달 → 오른쪽 끝에 닿으며 불티 → 가늘어져 흩어짐 → 사라짐. 파일 eclipse_greatsword.png.

### 8. 포구 불꽃 (2026-12-24 7회차)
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

### 9. 바하무트 쓰러짐 줄 다시 그리기 (2026-12-24 7회차)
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

### 10. 주인공 6명 승리 자세 (2026-12-24 7회차)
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
