import { STAR_GEAR, STARTER_UNLOCKED_EQUIP, TOWER_GEAR } from './equipment';
import { getWorldRegion, WORLD_REGIONS } from './worldMap';

/** Where a gear piece is won, in words for the gear room */
export function equipSourceText(id: string): string {
  if (STARTER_UNLOCKED_EQUIP.includes(id)) return '처음부터 가지고 있어요';
  for (const r of WORLD_REGIONS)
    for (const st of r.stages) {
      const where = `${getWorldRegion(st.regionId).name} ${st.stageNo}관문`;
      if (st.bossRewardEquipId === id) return `${where}을 처음 깨면 얻어요`;
      if (STAR_GEAR[st.id] === id) return `${where}을 별 3개로 깨면 얻어요`;
    }
  const floor = Object.keys(TOWER_GEAR).find(f => TOWER_GEAR[Number(f)] === id);
  if (floor) return `시련의 탑 ${floor}층을 오르면 얻어요`;
  return '';
}
