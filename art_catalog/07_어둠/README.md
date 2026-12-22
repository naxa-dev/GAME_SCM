# 07_어둠 — 어둠 속성 (생물 스탠딩 · 전투 모션 · 마법/함정/지형)

총 **48개** 파일이 포함되어 있습니다. 이 폴더 안의 이미지를 동일 파일명·해상도 규격으로 덮어쓴 뒤 `npm run art:apply`를 실행하면 실제 게임(`public/assets/`)에 즉시 반영됩니다.

| 카탈로그 내 경로 | 설명 (카드/캐릭터명) | 실제 런타임 경로 (`public/assets/`) |
| :--- | :--- | :--- |
| `마법_함정_지형/d_abyss_contract.png` | [마법] 피의 찬탈 (d_abyss_contract) | `public/assets/cards/d_abyss_contract.png` |
| `마법_함정_지형/d_destroy.png` | [마법] 사신의 선고 (d_destroy) | `public/assets/cards/d_destroy.png` |
| `마법_함정_지형/d_drain.png` | [마법] 영혼 흡수 (d_drain) | `public/assets/cards/d_drain.png` |
| `마법_함정_지형/d_land_pact.png` | [지형] 핏빛 계약단 (d_land_pact) | `public/assets/cards/d_land_pact.png` |
| `마법_함정_지형/d_land.png` | [지형] 망자의 묘지 (d_land) | `public/assets/cards/d_land.png` |
| `마법_함정_지형/d_soul_offering.png` | [마법] 망자의 진혼곡 (d_soul_offering) | `public/assets/cards/d_soul_offering.png` |
| `마법_함정_지형/d_trap_abyss.png` | [함정] 심연의 저주 (d_trap_abyss) | `public/assets/cards/d_trap_abyss.png` |
| `마법_함정_지형/d_trap_curse.png` | [함정] 저주의 족쇄 (d_trap_curse) | `public/assets/cards/d_trap_curse.png` |
| `마법_함정_지형/d_trap_grave.png` | [함정] 묘혈의 손아귀 (d_trap_grave) | `public/assets/cards/d_trap_grave.png` |
| `생물_스탠딩/assassin.png` | 그림자 암살자(d_assassin) — 스탠딩 도트 | `public/assets/sprites/assassin.png` |
| `생물_스탠딩/bat.png` | 흡혈 박쥐(d_bat) — 스탠딩 도트 | `public/assets/sprites/bat.png` |
| `생물_스탠딩/bone_soul.png` | 백골혼(tok_bone_soul) — 스탠딩 도트 | `public/assets/sprites/bone_soul.png` |
| `생물_스탠딩/imp_dark.png` | 혈계약 그림자마(d_pact_imp) — 스탠딩 도트 | `public/assets/sprites/imp_dark.png` |
| `생물_스탠딩/knight_undead.png` | 백골 처형기사(d_bone_knight) — 스탠딩 도트 | `public/assets/sprites/knight_undead.png` |
| `생물_스탠딩/reaper.png` | 영혼 수확자(d_reaper) — 스탠딩 도트 | `public/assets/sprites/reaper.png` |
| `생물_스탠딩/skeleton_pawn.png` | 묘지 해골졸병(d_bone_pawn) — 스탠딩 도트 | `public/assets/sprites/skeleton_pawn.png` |
| `생물_스탠딩/skeleton.png` | 불사의 해골병(d_skeleton) — 스탠딩 도트 | `public/assets/sprites/skeleton.png` |
| `생물_스탠딩/token.png` | 영혼 토큰(tok_soul) — 스탠딩 도트 | `public/assets/sprites/token.png` |
| `생물_스탠딩/vampire_usurer.png` | 심연의 영혼징수관(d_soul_usurer) — 스탠딩 도트 | `public/assets/sprites/vampire_usurer.png` |
| `생물_스탠딩/vampire.png` | 진홍의 뱀파이어(d_vampire) — 스탠딩 도트 | `public/assets/sprites/vampire.png` |
| `생물_스탠딩/wisp_undead.png` | 묘지기 초롱망령(d_lantern_wraith) — 스탠딩 도트 | `public/assets/sprites/wisp_undead.png` |
| `생물_스탠딩/wolf_undead.png` | 송장 사냥개(d_grave_hound) — 스탠딩 도트 | `public/assets/sprites/wolf_undead.png` |
| `생물_전투모션/assassin_moves.png` | 그림자 암살자(d_assassin) — 32프레임 전투 모션 | `public/assets/units/assassin_moves.png` |
| `생물_전투모션/assassin.png` | 그림자 암살자(d_assassin) — 전투 기본 시트 | `public/assets/units/assassin.png` |
| `생물_전투모션/bat_moves.png` | 흡혈 박쥐(d_bat) — 32프레임 전투 모션 | `public/assets/units/bat_moves.png` |
| `생물_전투모션/bat.png` | 흡혈 박쥐(d_bat) — 전투 기본 시트 | `public/assets/units/bat.png` |
| `생물_전투모션/bone_soul_moves.png` | 백골혼(tok_bone_soul) — 32프레임 전투 모션 | `public/assets/units/bone_soul_moves.png` |
| `생물_전투모션/bone_soul.png` | 백골혼(tok_bone_soul) — 전투 기본 시트 | `public/assets/units/bone_soul.png` |
| `생물_전투모션/imp_dark_moves.png` | 혈계약 그림자마(d_pact_imp) — 32프레임 전투 모션 | `public/assets/units/imp_dark_moves.png` |
| `생물_전투모션/imp_dark.png` | 혈계약 그림자마(d_pact_imp) — 전투 기본 시트 | `public/assets/units/imp_dark.png` |
| `생물_전투모션/knight_undead_moves.png` | 백골 처형기사(d_bone_knight) — 32프레임 전투 모션 | `public/assets/units/knight_undead_moves.png` |
| `생물_전투모션/knight_undead.png` | 백골 처형기사(d_bone_knight) — 전투 기본 시트 | `public/assets/units/knight_undead.png` |
| `생물_전투모션/reaper_moves.png` | 영혼 수확자(d_reaper) — 32프레임 전투 모션 | `public/assets/units/reaper_moves.png` |
| `생물_전투모션/reaper.png` | 영혼 수확자(d_reaper) — 전투 기본 시트 | `public/assets/units/reaper.png` |
| `생물_전투모션/skeleton_moves.png` | 불사의 해골병(d_skeleton) — 32프레임 전투 모션 | `public/assets/units/skeleton_moves.png` |
| `생물_전투모션/skeleton_pawn_moves.png` | 묘지 해골졸병(d_bone_pawn) — 32프레임 전투 모션 | `public/assets/units/skeleton_pawn_moves.png` |
| `생물_전투모션/skeleton_pawn.png` | 묘지 해골졸병(d_bone_pawn) — 전투 기본 시트 | `public/assets/units/skeleton_pawn.png` |
| `생물_전투모션/skeleton.png` | 불사의 해골병(d_skeleton) — 전투 기본 시트 | `public/assets/units/skeleton.png` |
| `생물_전투모션/token_moves.png` | 영혼 토큰(tok_soul) — 32프레임 전투 모션 | `public/assets/units/token_moves.png` |
| `생물_전투모션/token.png` | 영혼 토큰(tok_soul) — 전투 기본 시트 | `public/assets/units/token.png` |
| `생물_전투모션/vampire_moves.png` | 진홍의 뱀파이어(d_vampire) — 32프레임 전투 모션 | `public/assets/units/vampire_moves.png` |
| `생물_전투모션/vampire_usurer_moves.png` | 심연의 영혼징수관(d_soul_usurer) — 32프레임 전투 모션 | `public/assets/units/vampire_usurer_moves.png` |
| `생물_전투모션/vampire_usurer.png` | 심연의 영혼징수관(d_soul_usurer) — 전투 기본 시트 | `public/assets/units/vampire_usurer.png` |
| `생물_전투모션/vampire.png` | 진홍의 뱀파이어(d_vampire) — 전투 기본 시트 | `public/assets/units/vampire.png` |
| `생물_전투모션/wisp_undead_moves.png` | 묘지기 초롱망령(d_lantern_wraith) — 32프레임 전투 모션 | `public/assets/units/wisp_undead_moves.png` |
| `생물_전투모션/wisp_undead.png` | 묘지기 초롱망령(d_lantern_wraith) — 전투 기본 시트 | `public/assets/units/wisp_undead.png` |
| `생물_전투모션/wolf_undead_moves.png` | 송장 사냥개(d_grave_hound) — 32프레임 전투 모션 | `public/assets/units/wolf_undead_moves.png` |
| `생물_전투모션/wolf_undead.png` | 송장 사냥개(d_grave_hound) — 전투 기본 시트 | `public/assets/units/wolf_undead.png` |
