# 04_화염 — 화염 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)

총 **42개** 파일이 포함되어 있습니다. 이 폴더 안의 이미지를 동일 파일명·해상도 규격으로 덮어쓴 뒤 `npm run art:apply`를 실행하면 실제 게임(`public/assets/`)에 즉시 반영됩니다.

| 카탈로그 내 경로 | 설명 (카드/캐릭터명) | 실제 런타임 경로 (`public/assets/`) |
| :--- | :--- | :--- |
| `마법_함정_지형/f_charge_cmd.png` | [마법] 홍련의 돌격령 (f_charge_cmd) | `public/assets/cards/f_charge_cmd.png` |
| `마법_함정_지형/f_detonate.png` | [마법] 염라의 기폭인 (f_detonate) | `public/assets/cards/f_detonate.png` |
| `마법_함정_지형/f_fireball.png` | [마법] 파이어 볼 (f_fireball) | `public/assets/cards/f_fireball.png` |
| `마법_함정_지형/f_land_arena.png` | [지형] 적염의 연병장 (f_land_arena) | `public/assets/cards/f_land_arena.png` |
| `마법_함정_지형/f_land.png` | [지형] 작열의 화산 (f_land) | `public/assets/cards/f_land.png` |
| `마법_함정_지형/f_meteor.png` | [마법] 화염 폭풍 (f_meteor) | `public/assets/cards/f_meteor.png` |
| `마법_함정_지형/f_trap_caltrop.png` | [함정] 홍염 마름쇠 진 (f_trap_caltrop) | `public/assets/cards/f_trap_caltrop.png` |
| `마법_함정_지형/f_trap_ember.png` | [함정] 복수의 불꽃 (f_trap_ember) | `public/assets/cards/f_trap_ember.png` |
| `마법_함정_지형/f_trap_mine.png` | [함정] 작열의 지뢰 (f_trap_mine) | `public/assets/cards/f_trap_mine.png` |
| `생물_스탠딩/archer_fire.png` | 염라 화포수(f_cannoneer) — 스탠딩 도트 | `public/assets/sprites/archer_fire.png` |
| `생물_스탠딩/cerberus.png` | 업화의 마수 케르베로스(f_cerberus) — 스탠딩 도트 | `public/assets/sprites/cerberus.png` |
| `생물_스탠딩/imp.png` | 불꽃 임프(f_imp) — 스탠딩 도트 | `public/assets/sprites/imp.png` |
| `생물_스탠딩/knight.png` | 홍련의 기사(f_knight) — 스탠딩 도트 | `public/assets/sprites/knight.png` |
| `생물_스탠딩/lancer_fire.png` | 적염 창기병(f_vanguard) — 스탠딩 도트 | `public/assets/sprites/lancer_fire.png` |
| `생물_스탠딩/mage.png` | 화염 술사(f_mage) — 스탠딩 도트 | `public/assets/sprites/mage.png` |
| `생물_스탠딩/phoenix.png` | 불사조 이그니스(f_phoenix) — 스탠딩 도트 | `public/assets/sprites/phoenix.png` |
| `생물_스탠딩/whelp_fire.png` | 화산 새끼용(f_whelp) — 스탠딩 도트 | `public/assets/sprites/whelp_fire.png` |
| `생물_스탠딩/wisp_fire.png` | 잿불 정령(f_cinder) — 스탠딩 도트 | `public/assets/sprites/wisp_fire.png` |
| `생물_스탠딩/wolf.png` | 적염 늑대(f_wolf) — 스탠딩 도트 | `public/assets/sprites/wolf.png` |
| `생물_스탠딩/wyvern_fire.png` | 적염 와이번(f_wyvern) — 스탠딩 도트 | `public/assets/sprites/wyvern_fire.png` |
| `생물_전투모션/archer_fire_moves.png` | 염라 화포수(f_cannoneer) — 32프레임 전투 모션 | `public/assets/units/archer_fire_moves.png` |
| `생물_전투모션/archer_fire.png` | 염라 화포수(f_cannoneer) — 전투 기본 시트 | `public/assets/units/archer_fire.png` |
| `생물_전투모션/cerberus_moves.png` | 업화의 마수 케르베로스(f_cerberus) — 32프레임 전투 모션 | `public/assets/units/cerberus_moves.png` |
| `생물_전투모션/cerberus.png` | 업화의 마수 케르베로스(f_cerberus) — 전투 기본 시트 | `public/assets/units/cerberus.png` |
| `생물_전투모션/imp_moves.png` | 불꽃 임프(f_imp) — 32프레임 전투 모션 | `public/assets/units/imp_moves.png` |
| `생물_전투모션/imp.png` | 불꽃 임프(f_imp) — 전투 기본 시트 | `public/assets/units/imp.png` |
| `생물_전투모션/knight_moves.png` | 홍련의 기사(f_knight) — 32프레임 전투 모션 | `public/assets/units/knight_moves.png` |
| `생물_전투모션/knight.png` | 홍련의 기사(f_knight) — 전투 기본 시트 | `public/assets/units/knight.png` |
| `생물_전투모션/lancer_fire_moves.png` | 적염 창기병(f_vanguard) — 32프레임 전투 모션 | `public/assets/units/lancer_fire_moves.png` |
| `생물_전투모션/lancer_fire.png` | 적염 창기병(f_vanguard) — 전투 기본 시트 | `public/assets/units/lancer_fire.png` |
| `생물_전투모션/mage_moves.png` | 화염 술사(f_mage) — 32프레임 전투 모션 | `public/assets/units/mage_moves.png` |
| `생물_전투모션/mage.png` | 화염 술사(f_mage) — 전투 기본 시트 | `public/assets/units/mage.png` |
| `생물_전투모션/phoenix_moves.png` | 불사조 이그니스(f_phoenix) — 32프레임 전투 모션 | `public/assets/units/phoenix_moves.png` |
| `생물_전투모션/phoenix.png` | 불사조 이그니스(f_phoenix) — 전투 기본 시트 | `public/assets/units/phoenix.png` |
| `생물_전투모션/whelp_fire_moves.png` | 화산 새끼용(f_whelp) — 32프레임 전투 모션 | `public/assets/units/whelp_fire_moves.png` |
| `생물_전투모션/whelp_fire.png` | 화산 새끼용(f_whelp) — 전투 기본 시트 | `public/assets/units/whelp_fire.png` |
| `생물_전투모션/wisp_fire_moves.png` | 잿불 정령(f_cinder) — 32프레임 전투 모션 | `public/assets/units/wisp_fire_moves.png` |
| `생물_전투모션/wisp_fire.png` | 잿불 정령(f_cinder) — 전투 기본 시트 | `public/assets/units/wisp_fire.png` |
| `생물_전투모션/wolf_moves.png` | 적염 늑대(f_wolf) — 32프레임 전투 모션 | `public/assets/units/wolf_moves.png` |
| `생물_전투모션/wolf.png` | 적염 늑대(f_wolf) — 전투 기본 시트 | `public/assets/units/wolf.png` |
| `생물_전투모션/wyvern_fire_moves.png` | 적염 와이번(f_wyvern) — 32프레임 전투 모션 | `public/assets/units/wyvern_fire_moves.png` |
| `생물_전투모션/wyvern_fire.png` | 적염 와이번(f_wyvern) — 전투 기본 시트 | `public/assets/units/wyvern_fire.png` |
