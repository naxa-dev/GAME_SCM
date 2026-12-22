# 관문 상대 9명 동작 에셋 (게임에 넣었음: `public/assets/units/`, `svgArt.ts`의 `MOVING_UNITS_160`)

`<이름>_moves.png`: leon, erin, chloe, gawain, morgan, draco, twins, captain, lancer
- 가로 8 x 세로 4칸, 한 칸 160x96, 발 위치 (78, 88), 오른쪽을 봄
- 0-7 숨쉬기, 8-12 공격 준비, 13-15 자세 되돌리기, 16-19 공격, 20-23 맞기, 24-28 쓰러지기
- 칸 순서는 게임의 `src/art/moves.ts`와 같고, 지금 유닛 그림 칸(120x92, 발 60,84)보다 왼쪽 18, 오른쪽 22, 위 4가 더 넓음
- 넣을 곳: 게임의 `src/art/svgArt.ts` (보스의 `MOVING_BOSSES`와 같은 방식) 와 `battle.css`의 `.field-unit.moves`
- `preview.gif`: 아홉 명이 함께 움직이는 미리보기
- 다시 만들기: `SCM_ART` 폴더에서 `elite/jobs.py`, `wan2.mjs`, `elite/build.py`
