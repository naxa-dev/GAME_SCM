/** Phone app only: the system back button steps out of whatever is on top, one layer at a time. */
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { startAds } from './state/ads';

const LAYERS = ['close-modal', 'close-craft-reveal', 'close-pack', 'close-odds', 'close-equip', 'close-briefing', 'close-mission']
  .map(name => `button[data-${name}]`)
  .join();
/** Tried in order once no layer is open */
const STEPS = [
  '[data-act="skipToPackSummary"]',
  '[data-act="speedNo"]',
  '[data-act="stay"]',
  '[data-act="closeBattleMenu"]',
  '.bt-log',
  '.bt-loot:not(.is-open) [data-pick-loot]',
  '.bt-result [data-act="exit"]',
  '[data-act="deselect"]',
  '[data-act="openBattleMenu"]',
  '[data-act="cancelResetSave"]',
  '[data-act="cancelBulkSell"]',
  '[data-act="cancelImport"]',
  '[data-act="settingsMain"]',
  '[data-act="closeSaveRoom"]',
  '[data-act="cancelQuickSwap"]',
  '[data-act="backToWorldMap"]',
  'button[data-nav="home"]',
];

export function backTarget(): HTMLElement | null {
  // A scene is about to start: nothing to step out of yet
  if (document.querySelector('[inert]') && !document.querySelector('.cine')) return document.createElement('i');
  for (const scene of ['.cine', '[data-vn-close-log]', '[data-vn-act="skip"]']) {
    const el = document.querySelector<HTMLElement>(scene);
    if (el) return el;
  }
  const layer = [...document.querySelectorAll<HTMLElement>(LAYERS)].pop();
  if (layer) return layer;
  for (const step of STEPS) {
    const el = document.querySelector<HTMLElement>(step);
    if (el) return el;
  }
  return null;
}

if (Capacitor.isNativePlatform()) {
  void App.addListener('backButton', () => {
    const el = backTarget();
    if (el) el.click();
    else void App.minimizeApp();
  });
  // Consent first (where it is needed), so the first rewarded ad does not wait on it
  void startAds();
}
