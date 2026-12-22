# 05_냉기 — 냉기 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)

총 **42개** 파일이 포함되어 있습니다. 이 폴더 안의 이미지를 동일 파일명·해상도 규격으로 덮어쓴 뒤 `npm run art:apply`를 실행하면 실제 게임(`public/assets/`)에 즉시 반영됩니다.

| 카탈로그 내 경로 | 설명 (카드/캐릭터명) | 실제 런타임 경로 (`public/assets/`) |
| :--- | :--- | :--- |
| `마법_함정_지형/w_blizzard.png` | [마법] 빙해의 폭풍설 (w_blizzard) | `public/assets/cards/w_blizzard.png` |
| `마법_함정_지형/w_icebolt.png` | [마법] 아이스 랜스 (w_icebolt) | `public/assets/cards/w_icebolt.png` |
| `마법_함정_지형/w_land_trench.png` | [지형] 심해의 해구 (w_land_trench) | `public/assets/cards/w_land_trench.png` |
| `마법_함정_지형/w_land.png` | [지형] 영원의 빙원 (w_land) | `public/assets/cards/w_land.png` |
| `마법_함정_지형/w_riptide.png` | [마법] 역류의 파도 (w_riptide) | `public/assets/cards/w_riptide.png` |
| `마법_함정_지형/w_shatter.png` | [마법] 절대영도 쇄빙 (w_shatter) | `public/assets/cards/w_shatter.png` |
| `마법_함정_지형/w_trap_counter.png` | [함정] 마법 무효화 (w_trap_counter) | `public/assets/cards/w_trap_counter.png` |
| `마법_함정_지형/w_trap_ice.png` | [함정] 빙결의 덫 (w_trap_ice) | `public/assets/cards/w_trap_ice.png` |
| `마법_함정_지형/w_trap_undertow.png` | [함정] 심해의 소용돌이 (w_trap_undertow) | `public/assets/cards/w_trap_undertow.png` |
| `생물_스탠딩/crab.png` | 빙갑 방패게(w_crab) — 스탠딩 도트 | `public/assets/sprites/crab.png` |
| `생물_스탠딩/glacier_cannon.png` | 빙해 수룡포(w_cannon) — 스탠딩 도트 | `public/assets/sprites/glacier_cannon.png` |
| `생물_스탠딩/glacier.png` | 빙하 골렘(w_glacier) — 스탠딩 도트 | `public/assets/sprites/glacier.png` |
| `생물_스탠딩/kraken.png` | 해구 마수 크라켄(w_kraken) — 스탠딩 도트 | `public/assets/sprites/kraken.png` |
| `생물_스탠딩/lancer_aqua.png` | 심해 산호 창병(w_pikeman) — 스탠딩 도트 | `public/assets/sprites/lancer_aqua.png` |
| `생물_스탠딩/lancer.png` | 해일 창기사(w_knight) — 스탠딩 도트 | `public/assets/sprites/lancer.png` |
| `생물_스탠딩/mage_frost.png` | 서리 봉인술사(w_acolyte) — 스탠딩 도트 | `public/assets/sprites/mage_frost.png` |
| `생물_스탠딩/siren.png` | 서리 세이렌(w_siren) — 스탠딩 도트 | `public/assets/sprites/siren.png` |
| `생물_스탠딩/slime.png` | 물방울 슬라임(w_slime) — 스탠딩 도트 | `public/assets/sprites/slime.png` |
| `생물_스탠딩/wisp_water.png` | 소용돌이 운디네(w_undine) — 스탠딩 도트 | `public/assets/sprites/wisp_water.png` |
| `생물_스탠딩/wyrm_water.png` | 해류 비룡(w_wyrm) — 스탠딩 도트 | `public/assets/sprites/wyrm_water.png` |
| `생물_전투모션/crab_moves.png` | 빙갑 방패게(w_crab) — 32프레임 전투 모션 | `public/assets/units/crab_moves.png` |
| `생물_전투모션/crab.png` | 빙갑 방패게(w_crab) — 전투 기본 시트 | `public/assets/units/crab.png` |
| `생물_전투모션/glacier_cannon_moves.png` | 빙해 수룡포(w_cannon) — 32프레임 전투 모션 | `public/assets/units/glacier_cannon_moves.png` |
| `생물_전투모션/glacier_cannon.png` | 빙해 수룡포(w_cannon) — 전투 기본 시트 | `public/assets/units/glacier_cannon.png` |
| `생물_전투모션/glacier_moves.png` | 빙하 골렘(w_glacier) — 32프레임 전투 모션 | `public/assets/units/glacier_moves.png` |
| `생물_전투모션/glacier.png` | 빙하 골렘(w_glacier) — 전투 기본 시트 | `public/assets/units/glacier.png` |
| `생물_전투모션/kraken_moves.png` | 해구 마수 크라켄(w_kraken) — 32프레임 전투 모션 | `public/assets/units/kraken_moves.png` |
| `생물_전투모션/kraken.png` | 해구 마수 크라켄(w_kraken) — 전투 기본 시트 | `public/assets/units/kraken.png` |
| `생물_전투모션/lancer_aqua_moves.png` | 심해 산호 창병(w_pikeman) — 32프레임 전투 모션 | `public/assets/units/lancer_aqua_moves.png` |
| `생물_전투모션/lancer_aqua.png` | 심해 산호 창병(w_pikeman) — 전투 기본 시트 | `public/assets/units/lancer_aqua.png` |
| `생물_전투모션/lancer_moves.png` | 해일 창기사(w_knight) — 32프레임 전투 모션 | `public/assets/units/lancer_moves.png` |
| `생물_전투모션/lancer.png` | 해일 창기사(w_knight) — 전투 기본 시트 | `public/assets/units/lancer.png` |
| `생물_전투모션/mage_frost_moves.png` | 서리 봉인술사(w_acolyte) — 32프레임 전투 모션 | `public/assets/units/mage_frost_moves.png` |
| `생물_전투모션/mage_frost.png` | 서리 봉인술사(w_acolyte) — 전투 기본 시트 | `public/assets/units/mage_frost.png` |
| `생물_전투모션/siren_moves.png` | 서리 세이렌(w_siren) — 32프레임 전투 모션 | `public/assets/units/siren_moves.png` |
| `생물_전투모션/siren.png` | 서리 세이렌(w_siren) — 전투 기본 시트 | `public/assets/units/siren.png` |
| `생물_전투모션/slime_moves.png` | 물방울 슬라임(w_slime) — 32프레임 전투 모션 | `public/assets/units/slime_moves.png` |
| `생물_전투모션/slime.png` | 물방울 슬라임(w_slime) — 전투 기본 시트 | `public/assets/units/slime.png` |
| `생물_전투모션/wisp_water_moves.png` | 소용돌이 운디네(w_undine) — 32프레임 전투 모션 | `public/assets/units/wisp_water_moves.png` |
| `생물_전투모션/wisp_water.png` | 소용돌이 운디네(w_undine) — 전투 기본 시트 | `public/assets/units/wisp_water.png` |
| `생물_전투모션/wyrm_water_moves.png` | 해류 비룡(w_wyrm) — 32프레임 전투 모션 | `public/assets/units/wyrm_water_moves.png` |
| `생물_전투모션/wyrm_water.png` | 해류 비룡(w_wyrm) — 전투 기본 시트 | `public/assets/units/wyrm_water.png` |
