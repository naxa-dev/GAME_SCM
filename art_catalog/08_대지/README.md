# 08_대지 — 대지 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)

총 **45개** 파일이 포함되어 있습니다. 이 폴더 안의 이미지를 동일 파일명·해상도 규격으로 덮어쓴 뒤 `npm run art:apply`를 실행하면 실제 게임(`public/assets/`)에 즉시 반영됩니다.

| 카탈로그 내 경로 | 설명 (카드/캐릭터명) | 실제 런타임 경로 (`public/assets/`) |
| :--- | :--- | :--- |
| `마법_함정_지형/g_bloom.png` | [마법] 대지의 축복 (g_bloom) | `public/assets/cards/g_bloom.png` |
| `마법_함정_지형/g_briar_seed.png` | [마법] 가시포자 파종 (g_briar_seed) | `public/assets/cards/g_briar_seed.png` |
| `마법_함정_지형/g_land_mire.png` | [지형] 약육강식의 포자림 (g_land_mire) | `public/assets/cards/g_land_mire.png` |
| `마법_함정_지형/g_land.png` | [지형] 고대의 세계수림 (g_land) | `public/assets/cards/g_land.png` |
| `마법_함정_지형/g_nature_wrath.png` | [마법] 만개하는 포자 폭풍 (g_nature_wrath) | `public/assets/cards/g_nature_wrath.png` |
| `마법_함정_지형/g_quake.png` | [마법] 대지 균열 (g_quake) | `public/assets/cards/g_quake.png` |
| `마법_함정_지형/g_trap_bark.png` | [함정] 수호의 껍질 (g_trap_bark) | `public/assets/cards/g_trap_bark.png` |
| `마법_함정_지형/g_trap_spore.png` | [함정] 기생 포자 만개 (g_trap_spore) | `public/assets/cards/g_trap_spore.png` |
| `마법_함정_지형/g_trap_thorn.png` | [함정] 가시 덩굴 덫 (g_trap_thorn) | `public/assets/cards/g_trap_thorn.png` |
| `생물_스탠딩/archer.png` | 엘프 숲사수(g_archer) — 스탠딩 도트 | `public/assets/sprites/archer.png` |
| `생물_스탠딩/beast.png` | 야수의 군주(g_beast) — 스탠딩 도트 | `public/assets/sprites/beast.png` |
| `생물_스탠딩/drake_forest.png` | 바위비늘 드레이크(g_drake) — 스탠딩 도트 | `public/assets/sprites/drake_forest.png` |
| `생물_스탠딩/golem.png` | 바위 수호자(g_golem) — 스탠딩 도트 | `public/assets/sprites/golem.png` |
| `생물_스탠딩/lindwurm.png` | 고대 지룡 린드부름(g_lindwurm) — 스탠딩 도트 | `public/assets/sprites/lindwurm.png` |
| `생물_스탠딩/mantis_forest.png` | 비취낫 사마귀(g_mantis) — 스탠딩 도트 | `public/assets/sprites/mantis_forest.png` |
| `생물_스탠딩/mushroom.png` | 독포자 버섯(g_shroom) — 스탠딩 도트 | `public/assets/sprites/mushroom.png` |
| `생물_스탠딩/paladin_forest.png` | 세계수 파수기사(g_warden) — 스탠딩 도트 | `public/assets/sprites/paladin_forest.png` |
| `생물_스탠딩/panther_forest.png` | 독안개 흑표범(g_panther) — 스탠딩 도트 | `public/assets/sprites/panther_forest.png` |
| `생물_스탠딩/sprout.png` | 새싹 정령(g_sprout) — 스탠딩 도트 | `public/assets/sprites/sprout.png` |
| `생물_스탠딩/vine_beast.png` | 가시덩굴수(tok_vine_beast) — 스탠딩 도트 | `public/assets/sprites/vine_beast.png` |
| `생물_스탠딩/wolf_forest.png` | 가시수풀 늑대(g_wolf) — 스탠딩 도트 | `public/assets/sprites/wolf_forest.png` |
| `생물_전투모션/archer_moves.png` | 엘프 숲사수(g_archer) — 32프레임 전투 모션 | `public/assets/units/archer_moves.png` |
| `생물_전투모션/archer.png` | 엘프 숲사수(g_archer) — 전투 기본 시트 | `public/assets/units/archer.png` |
| `생물_전투모션/beast_moves.png` | 야수의 군주(g_beast) — 32프레임 전투 모션 | `public/assets/units/beast_moves.png` |
| `생물_전투모션/beast.png` | 야수의 군주(g_beast) — 전투 기본 시트 | `public/assets/units/beast.png` |
| `생물_전투모션/drake_forest_moves.png` | 바위비늘 드레이크(g_drake) — 32프레임 전투 모션 | `public/assets/units/drake_forest_moves.png` |
| `생물_전투모션/drake_forest.png` | 바위비늘 드레이크(g_drake) — 전투 기본 시트 | `public/assets/units/drake_forest.png` |
| `생물_전투모션/golem_moves.png` | 바위 수호자(g_golem) — 32프레임 전투 모션 | `public/assets/units/golem_moves.png` |
| `생물_전투모션/golem.png` | 바위 수호자(g_golem) — 전투 기본 시트 | `public/assets/units/golem.png` |
| `생물_전투모션/lindwurm_moves.png` | 고대 지룡 린드부름(g_lindwurm) — 32프레임 전투 모션 | `public/assets/units/lindwurm_moves.png` |
| `생물_전투모션/lindwurm.png` | 고대 지룡 린드부름(g_lindwurm) — 전투 기본 시트 | `public/assets/units/lindwurm.png` |
| `생물_전투모션/mantis_forest_moves.png` | 비취낫 사마귀(g_mantis) — 32프레임 전투 모션 | `public/assets/units/mantis_forest_moves.png` |
| `생물_전투모션/mantis_forest.png` | 비취낫 사마귀(g_mantis) — 전투 기본 시트 | `public/assets/units/mantis_forest.png` |
| `생물_전투모션/mushroom_moves.png` | 독포자 버섯(g_shroom) — 32프레임 전투 모션 | `public/assets/units/mushroom_moves.png` |
| `생물_전투모션/mushroom.png` | 독포자 버섯(g_shroom) — 전투 기본 시트 | `public/assets/units/mushroom.png` |
| `생물_전투모션/paladin_forest_moves.png` | 세계수 파수기사(g_warden) — 32프레임 전투 모션 | `public/assets/units/paladin_forest_moves.png` |
| `생물_전투모션/paladin_forest.png` | 세계수 파수기사(g_warden) — 전투 기본 시트 | `public/assets/units/paladin_forest.png` |
| `생물_전투모션/panther_forest_moves.png` | 독안개 흑표범(g_panther) — 32프레임 전투 모션 | `public/assets/units/panther_forest_moves.png` |
| `생물_전투모션/panther_forest.png` | 독안개 흑표범(g_panther) — 전투 기본 시트 | `public/assets/units/panther_forest.png` |
| `생물_전투모션/sprout_moves.png` | 새싹 정령(g_sprout) — 32프레임 전투 모션 | `public/assets/units/sprout_moves.png` |
| `생물_전투모션/sprout.png` | 새싹 정령(g_sprout) — 전투 기본 시트 | `public/assets/units/sprout.png` |
| `생물_전투모션/vine_beast_moves.png` | 가시덩굴수(tok_vine_beast) — 32프레임 전투 모션 | `public/assets/units/vine_beast_moves.png` |
| `생물_전투모션/vine_beast.png` | 가시덩굴수(tok_vine_beast) — 전투 기본 시트 | `public/assets/units/vine_beast.png` |
| `생물_전투모션/wolf_forest_moves.png` | 가시수풀 늑대(g_wolf) — 32프레임 전투 모션 | `public/assets/units/wolf_forest_moves.png` |
| `생물_전투모션/wolf_forest.png` | 가시수풀 늑대(g_wolf) — 전투 기본 시트 | `public/assets/units/wolf_forest.png` |
