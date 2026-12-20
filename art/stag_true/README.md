# 사슴왕 진짜 모습 에셋 (아직 게임에 넣지 않음)

- `stag_true_moves.png`: 가로 8 x 세로 4칸, 한 칸 276x192, 발 위치 (138, 188), 왼쪽을 봄
  - 0-7 숨쉬기, 8-12 공격 준비, 13-15 자세 되돌리기, 16-19 공격, 20-23 맞기, 24-28 쓰러지기
- `stag_true_moves_lv.png`: 같은 크기. 촛불 불꽃마다 번호(밝기 = 번호 x 16, 왼쪽부터 1-10). 체력에 따라 촛불을 끌 때 씀
- `stag_true_still.png`: 발굽으로 바꾼 서 있는 그림, 230x180. 게임의 `public/assets/battle/stag_true.png`와 같은 크기
- `preview.gif`: 미리보기
- 다시 만들기: `SCM_ART` 폴더에서 `stagking/hoof.py`, `stagking/moves.py`
- 넣을 곳: 게임의 `src/ui/stagGuardian.ts` 안 `drawTrue`
