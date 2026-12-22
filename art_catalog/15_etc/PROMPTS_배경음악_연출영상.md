# 15_etc — 배경음악 · 연출 영상 제작 프롬프트

결과물은 아래 파일 이름 그대로 이 폴더(`art_catalog/15_etc/`)의 각 하위 폴더에 넣으면 됩니다.

- 배경음악 → `배경음악_BGM/`
- 연출 영상 → `시네마틱_영상/`

---

## 🎵 배경음악

### 공통 규칙

- 가사 없는 연주곡. 가사 칸에는 `[instrumental]`만 입력
- 길이 2~3분, 끝과 처음이 자연스럽게 이어지게(반복 재생)
- mp3, 128kbps 내외
- 새 곡(②⑥⑦⑧)은 코드에 곡 이름을 추가해야 재생됨

| # | 파일 | 쓰이는 곳 | 구분 |
| :-- | :-- | :-- | :-- |
| ① | `home.mp3` | 홈 · 메뉴 | 기존 곡 교체 |
| ② | `story.mp3` | 스토리 대화 · 월드맵 | 새 곡 |
| ③ | `battle.mp3` | 일반 전투 | 기존 곡 교체 |
| ④ | `boss.mp3` | 지역 보스전 | 기존 곡 교체 |
| ⑤ | `stag.mp3` | 최종 보스 촛불 사슴왕 | 기존 곡 교체 |
| ⑥ | `hard.mp3` | 어려움 모드(검은 촛불) 전투 | 새 곡 |
| ⑦ | `ending.mp3` | 보통 모드 엔딩 | 새 곡 |
| ⑧ | `true_ending.mp3` | 어려움 모드 진 엔딩 | 새 곡 |

### ① home.mp3

```
dark fantasy, medieval, calm, melancholic, candlelit tavern at night, solo cello, soft harp, music box, warm low strings, gentle choir pad, slow tempo 70 bpm, D minor, cozy but lonely, seamless loop, instrumental, no vocals
```

### ② story.mp3

```
dark fantasy adventure, journey theme, wandering through ancient lands, acoustic guitar, flute, light frame drum, strings swelling, hopeful yet mysterious, medium tempo 90 bpm, A minor, storytelling, seamless loop, instrumental, no vocals
```

### ③ battle.mp3

```
dark fantasy battle, tactical card duel, driving taiko and frame drums, staccato strings, low brass stabs, harpsichord arpeggios, tense and focused, tempo 128 bpm, E minor, energetic but not chaotic, seamless loop, instrumental, no vocals
```

### ④ boss.mp3

```
epic dark fantasy boss battle, orchestral, heavy percussion, pounding timpani, aggressive brass, fast tremolo strings, Latin choir chanting (no words), pipe organ hits, menacing, tempo 140 bpm, C minor, huge and threatening, seamless loop, instrumental, no vocals
```

### ⑤ stag.mp3

```
final boss, gothic dark fantasy, cathedral pipe organ, massive choir (no words), church bells, war drums, dissonant strings, ghostly high soprano vocalise, candle and soul theme, tragic and overwhelming, tempo 150 bpm, B minor, climactic, seamless loop, instrumental, no vocals
```

### ⑥ hard.mp3

```
corrupted dark fantasy battle, the same world fallen into darkness, distorted low strings, industrial metallic percussion, eerie bell tolls, reversed choir, deep sub bass, oppressive and cursed, tempo 132 bpm, F minor, darker and heavier than a normal battle, seamless loop, instrumental, no vocals
```

### ⑦ ending.mp3

```
dark fantasy ending theme, bittersweet victory, candles going out at dawn, solo piano, warm strings, soft choir, gentle harp, slowly rising to a hopeful climax, tempo 72 bpm, D major, emotional and peaceful, 2-3 minutes, instrumental, no vocals
```

### ⑧ true_ending.mp3

```
true ending, triumphant dark fantasy finale, full orchestra and choir (no words), main theme in a major key, soaring strings, bright brass, bells ringing, sunrise after eternal night, tempo 84 bpm, D major, grand and cathartic, 2-3 minutes, instrumental, no vocals
```

> 출시 전 확인: 기존 곡은 ACE-Step(인공지능 음악 생성)으로 만들어졌습니다. 사용한 모델과 도구의 상업적 사용 조건을 확인하세요.

---

## 🎬 연출 영상

### 공통 규칙

- 가로 영상만 제작 (화면 가로 고정이므로 세로 `_tall` 영상은 필요 없음)
- 크기 832×480 (기존 416×240의 2배), 길이 3초, 소리 없음, mp4
- 빛 색은 흰색과 은색만 사용. 게임이 영상 위에 등급 색(파랑 · 보라 · 금색)을 직접 입힘
- 빛이 모이고 터지는 지점은 화면 정중앙 (게임이 그 위치에 카드를 띄움)
- 처음과 끝 0.2초는 어둡게 (자연스럽게 나타나고 사라지게)

| # | 파일 | 쓰이는 곳 |
| :-- | :-- | :-- |
| ① | `summon_wide.mp4` | 카드 소환 |
| ② | `legend_wide.mp4` | 전설 카드 · 보스 카드가 나올 때 |
| ③ | `craft_wide.mp4` | 3장 조합 |

### 공통 스타일 (모든 영상 프롬프트 앞에 붙이기)

```
Pixel art animation, HD-2D dark fantasy style, crisp chunky pixels (each art pixel 2x2 on screen), no anti-aliasing, limited palette, 832x480, 3 seconds, 24 fps, no text, no characters' faces, no sound. All magic light must be pure WHITE and SILVER only — no colored light (color is added later by the game). The focal point is exactly at the center of the frame. First and last 0.2 seconds fade from/to near black.
```

### ① summon_wide.mp4

```
A dark stone summoning chamber seen from a low angle. A rune circle on the floor ignites ring by ring, white sparks spiral inward from all sides, a sealed card-shaped glyph rises from the circle to the center, trembles, then bursts into a blinding white flash that fills the screen at 2.6 seconds.
```

### ② legend_wide.mp4

```
Same chamber but more dramatic: the camera shakes slightly, cracks of white light split the floor, a towering pillar of silver light shoots up through the center to the sky, giant feather-like shards and candle flames swirl around it, a large ornate halo forms behind the center, then an enormous white burst at 2.6 seconds.
```

### ③ craft_wide.mp4

```
An ancient alchemy altar seen from the front. Three glowing card-shaped glyphs float above the altar in a triangle, orbit faster and faster, are pulled together into the center, melt into one bright silver orb with rune rings spinning around it, then flash white at 2.6 seconds.
```

> 영상 크기가 2배가 되므로, 넣은 뒤 화면 맞춤은 코드에서 확인이 필요합니다.
