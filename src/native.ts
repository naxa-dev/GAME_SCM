/** Phone app only: the system back button steps out of whatever is on top, one layer at a time. */
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { startAds } from './state/ads';
import { backTarget } from './ui/back';

if (Capacitor.isNativePlatform()) {
  void App.addListener('backButton', () => {
    const el = backTarget();
    if (el) el.click();
    else void App.minimizeApp();
  });
  // Back from the background: the page may have slept through midnight, so the screens check the day again
  void App.addListener('resume', () => window.dispatchEvent(new Event('app-resume')));
  // Consent first (where it is needed), so the first rewarded ad does not wait on it
  void startAds();
}
