# 06_성광 — 성광 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)

총 **42개** 파일이 포함되어 있습니다. 이 폴더 안의 이미지를 동일 파일명·해상도 규격으로 덮어쓴 뒤 `npm run art:apply`를 실행하면 실제 게임(`public/assets/`)에 즉시 반영됩니다.

| 카탈로그 내 경로 | 설명 (카드/캐릭터명) | 실제 런타임 경로 (`public/assets/`) |
| :--- | :--- | :--- |
| `마법_함정_지형/l_bless.png` | [마법] 기사단의 서약 (l_bless) | `public/assets/cards/l_bless.png` |
| `마법_함정_지형/l_formation.png` | [마법] 백은의 십자진 (l_formation) | `public/assets/cards/l_formation.png` |
| `마법_함정_지형/l_judgement.png` | [마법] 천벌의 성광포 (l_judgement) | `public/assets/cards/l_judgement.png` |
| `마법_함정_지형/l_land_citadel.png` | [지형] 백은 성벽 연병장 (l_land_citadel) | `public/assets/cards/l_land_citadel.png` |
| `마법_함정_지형/l_land.png` | [지형] 성스러운 신전 (l_land) | `public/assets/cards/l_land.png` |
| `마법_함정_지형/l_ray.png` | [마법] 심판의 섬광 (l_ray) | `public/assets/cards/l_ray.png` |
| `마법_함정_지형/l_trap_mirror.png` | [함정] 성광의 거울 (l_trap_mirror) | `public/assets/cards/l_trap_mirror.png` |
| `마법_함정_지형/l_trap_revive.png` | [함정] 기적의 은총 (l_trap_revive) | `public/assets/cards/l_trap_revive.png` |
| `마법_함정_지형/l_trap_sanctuary.png` | [함정] 성역의 결계진 (l_trap_sanctuary) | `public/assets/cards/l_trap_sanctuary.png` |
| `생물_스탠딩/archer_light.png` | 백은 성좌포수(l_cannon) — 스탠딩 도트 | `public/assets/sprites/archer_light.png` |
| `생물_스탠딩/cleric.png` | 신전의 수녀(l_cleric) — 스탠딩 도트 | `public/assets/sprites/cleric.png` |
| `생물_스탠딩/griffin.png` | 성광 그리핀(l_griffin) — 스탠딩 도트 | `public/assets/sprites/griffin.png` |
| `생물_스탠딩/lancer_light.png` | 성좌궁 근위창병(l_guard) — 스탠딩 도트 | `public/assets/sprites/lancer_light.png` |
| `생물_스탠딩/mage_light.png` | 심판의 성좌 집정관(l_archon) — 스탠딩 도트 | `public/assets/sprites/mage_light.png` |
| `생물_스탠딩/paladin.png` | 성기사 아서(l_paladin) — 스탠딩 도트 | `public/assets/sprites/paladin.png` |
| `생물_스탠딩/pegasus_light.png` | 천마 성창기병(l_pegasus) — 스탠딩 도트 | `public/assets/sprites/pegasus_light.png` |
| `생물_스탠딩/squire_light.png` | 백은 방패 시종(l_squire) — 스탠딩 도트 | `public/assets/sprites/squire_light.png` |
| `생물_스탠딩/valkyrie.png` | 전장의 발키리(l_valkyrie) — 스탠딩 도트 | `public/assets/sprites/valkyrie.png` |
| `생물_스탠딩/wisp_cherub.png` | 성광의 집행동자(l_cherub) — 스탠딩 도트 | `public/assets/sprites/wisp_cherub.png` |
| `생물_스탠딩/wisp.png` | 빛의 위습(l_wisp) — 스탠딩 도트 | `public/assets/sprites/wisp.png` |
| `생물_전투모션/archer_light_moves.png` | 백은 성좌포수(l_cannon) — 32프레임 전투 모션 | `public/assets/units/archer_light_moves.png` |
| `생물_전투모션/archer_light.png` | 백은 성좌포수(l_cannon) — 전투 기본 시트 | `public/assets/units/archer_light.png` |
| `생물_전투모션/cleric_moves.png` | 신전의 수녀(l_cleric) — 32프레임 전투 모션 | `public/assets/units/cleric_moves.png` |
| `생물_전투모션/cleric.png` | 신전의 수녀(l_cleric) — 전투 기본 시트 | `public/assets/units/cleric.png` |
| `생물_전투모션/griffin_moves.png` | 성광 그리핀(l_griffin) — 32프레임 전투 모션 | `public/assets/units/griffin_moves.png` |
| `생물_전투모션/griffin.png` | 성광 그리핀(l_griffin) — 전투 기본 시트 | `public/assets/units/griffin.png` |
| `생물_전투모션/lancer_light_moves.png` | 성좌궁 근위창병(l_guard) — 32프레임 전투 모션 | `public/assets/units/lancer_light_moves.png` |
| `생물_전투모션/lancer_light.png` | 성좌궁 근위창병(l_guard) — 전투 기본 시트 | `public/assets/units/lancer_light.png` |
| `생물_전투모션/mage_light_moves.png` | 심판의 성좌 집정관(l_archon) — 32프레임 전투 모션 | `public/assets/units/mage_light_moves.png` |
| `생물_전투모션/mage_light.png` | 심판의 성좌 집정관(l_archon) — 전투 기본 시트 | `public/assets/units/mage_light.png` |
| `생물_전투모션/paladin_moves.png` | 성기사 아서(l_paladin) — 32프레임 전투 모션 | `public/assets/units/paladin_moves.png` |
| `생물_전투모션/paladin.png` | 성기사 아서(l_paladin) — 전투 기본 시트 | `public/assets/units/paladin.png` |
| `생물_전투모션/pegasus_light_moves.png` | 천마 성창기병(l_pegasus) — 32프레임 전투 모션 | `public/assets/units/pegasus_light_moves.png` |
| `생물_전투모션/pegasus_light.png` | 천마 성창기병(l_pegasus) — 전투 기본 시트 | `public/assets/units/pegasus_light.png` |
| `생물_전투모션/squire_light_moves.png` | 백은 방패 시종(l_squire) — 32프레임 전투 모션 | `public/assets/units/squire_light_moves.png` |
| `생물_전투모션/squire_light.png` | 백은 방패 시종(l_squire) — 전투 기본 시트 | `public/assets/units/squire_light.png` |
| `생물_전투모션/valkyrie_moves.png` | 전장의 발키리(l_valkyrie) — 32프레임 전투 모션 | `public/assets/units/valkyrie_moves.png` |
| `생물_전투모션/valkyrie.png` | 전장의 발키리(l_valkyrie) — 전투 기본 시트 | `public/assets/units/valkyrie.png` |
| `생물_전투모션/wisp_cherub_moves.png` | 성광의 집행동자(l_cherub) — 32프레임 전투 모션 | `public/assets/units/wisp_cherub_moves.png` |
| `생물_전투모션/wisp_cherub.png` | 성광의 집행동자(l_cherub) — 전투 기본 시트 | `public/assets/units/wisp_cherub.png` |
| `생물_전투모션/wisp_moves.png` | 빛의 위습(l_wisp) — 32프레임 전투 모션 | `public/assets/units/wisp_moves.png` |
| `생물_전투모션/wisp.png` | 빛의 위습(l_wisp) — 전투 기본 시트 | `public/assets/units/wisp.png` |
