import type { MasterDef } from '../types';
import { ALL_HEROES, RELEASED_HEROES } from './heroes';

/** Paid products (user decision, 12/24): exactly these three. Gems and cards are never sold. */
export type ProductId = 'speed2x' | 'noAds' | 'heroPack';

export interface Product {
  id: ProductId;
  name: string;
  /** What it does, in one line */
  gives: string;
  /** What a buyer should know before paying */
  note: string;
  /** Picture in public/assets/ui; the hero pack shows its heroes instead */
  art?: string;
}

/** The heroes who otherwise join when their land's guardian is beaten */
export const PACK_HEROES: MasterDef['id'][] = ALL_HEROES.filter(id => !RELEASED_HEROES.includes(id));

export const PRODUCTS: Product[] = [
  { id: 'speed2x', name: '전투 2배속', gives: '모든 전투를 언제나 2배속으로', note: '광고를 보고 30분씩 쓰던 2배속을 계속 써요', art: 'shop_speed2x' },
  { id: 'noAds', name: '광고 제거', gives: '광고를 보지 않고 보상 바로 받기', note: '하루에 받는 횟수는 같아요. 2배속은 들어 있지 않아요', art: 'shop_noads' },
  { id: 'heroPack', name: `주인공 ${PACK_HEROES.length}명 열기`, gives: '카인, 에린, 클로에, 세라, 녹스를 바로 합류', note: '이야기에서 지역 수호자를 이기면 무료로도 합류해요' },
];

/** Google Play billing comes after the business registration: until then nothing can be bought and no price is shown */
export const BILLING_READY = false;
