# 생물 27종 동작 에셋 (게임에 넣었음: `public/assets/units/`, `svgArt.ts`의 `MOVING_UNITS_160`)

`<이름>_moves.png`
- 자주 나오는 14종: imp, wolf, mage, knight, phoenix, sprout, mushroom, archer, golem, beast, slime, crab, siren, glacier (`preview.gif`)
- 나머지 13종: wisp, cleric, griffin, paladin, valkyrie, bat, skeleton, assassin, vampire, reaper, mercenary, sellsword, token (`preview_2.gif`)

형식은 `art/rivals`와 같음
- 가로 8 x 세로 4칸, 한 칸 160x96, 발 위치 (78, 88), 오른쪽을 봄
- 0-7 숨쉬기, 8-12 공격 준비, 13-15 자세 되돌리기, 16-19 공격, 20-23 맞기, 24-28 쓰러지기
- phoenix, wisp, griffin, bat, token은 떠 있고, 쓰러질 때만 바닥에 내려옴
- sellsword는 mercenary에서 색만 바꾼 것
- 넣을 곳: 게임의 `src/art/svgArt.ts` (보스의 `MOVING_BOSSES`와 같은 방식) 와 `battle.css`의 `.field-unit.moves`
- 다시 만들기: `SCM_ART` 폴더에서 `mob`과 `mob2`의 `jobs.py`, `build.py`, 그리고 `wan2.mjs`
