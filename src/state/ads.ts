/**
 * Rewarded ads. In the phone app they come from AdMob; in a browser there is no ad, and the
 * reward is simply given, as it was before ads were wired in.
 */
import { Capacitor } from '@capacitor/core';
import { ADMOB_IDS, TEST_ADS } from './platformServices';

export type AdOutcome = 'rewarded' | 'cancelled' | 'failed';

let started: Promise<boolean> | null = null;
/** The ad consent choice must stay changeable in settings (EEA, UK): known once the consent check has run */
let privacyOptionsNeeded = false;
export const adPrivacyOptionsNeeded = (): boolean => privacyOptionsNeeded;

/** Opens Google's form to change the ad consent choice */
export async function showAdPrivacyOptions(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const { AdMob } = await admob();
    await AdMob.showPrivacyOptionsForm();
    return true;
  } catch {
    return false;
  }
}
let showing = false;
/** How long an ad may take to load before the tap counts as failed */
const AD_LOAD_TIMEOUT_MS = 15000;

const admob = () => import('@capacitor-community/admob');

/** Asks for consent where the law needs it (EEA, UK), then starts the SDK. Safe to call more than once. */
export function startAds(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return Promise.resolve(false);
  started ??= (async () => {
    try {
      const { AdMob, AdmobConsentStatus, MaxAdContentRating } = await admob();
      let info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) {
        info = await AdMob.showConsentForm();
      }
      privacyOptionsNeeded = String(info.privacyOptionsRequirementStatus) === 'REQUIRED';
      if (!info.canRequestAds) return false;
      // The game is for ages 13 and up (not child-directed): ads stay at the Teen rating or below
      await AdMob.initialize({
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: false,
        maxAdContentRating: MaxAdContentRating.Teen,
      });
      return true;
    } catch {
      return false;
    }
  })().then(ok => {
    // Ask again next time rather than giving up on ads for the whole session
    if (!ok) started = null;
    return ok;
  });
  return started;
}

/** Plays one rewarded ad. The reward is due only on 'rewarded': closing the ad early gives 'cancelled'. */
export async function playRewardedAd(): Promise<AdOutcome> {
  if (!Capacitor.isNativePlatform()) return 'rewarded';
  if (showing) return 'failed';
  showing = true;
  const timers: number[] = [];
  let closedHandle: { remove: () => Promise<void> } | null = null;
  try {
    if (!(await startAds())) return 'failed';
    const { AdMob, RewardAdPluginEvents } = await admob();
    // A slow network gives up after a while instead of holding every gift button
    await Promise.race([
      AdMob.prepareRewardVideoAd({ adId: ADMOB_IDS.rewarded, isTesting: TEST_ADS }),
      new Promise((_, reject) => timers.push(window.setTimeout(() => reject(new Error('ad load timeout')), AD_LOAD_TIMEOUT_MS))),
    ]);
    // The reward arrives while the ad is still on screen: wait for it to close, so the game's reveal and sound are seen and heard
    const closed = new Promise<void>(resolve => {
      void AdMob.addListener(RewardAdPluginEvents.Dismissed, () => resolve()).then(h => (closedHandle = h));
    });
    await AdMob.showRewardVideoAd();
    await Promise.race([closed, new Promise(resolve => timers.push(window.setTimeout(resolve, 5000)))]);
    failedInRow = 0;
    return 'rewarded';
  } catch (err) {
    const code = (err as { code?: unknown } | null)?.code;
    return code === 'REWARDED_AD_CANCELLED' ? 'cancelled' : 'failed';
  } finally {
    showing = false;
    timers.forEach(t => window.clearTimeout(t));
    void (closedHandle as { remove: () => Promise<void> } | null)?.remove();
  }
}

/** Failed ad loads in a row; a rewarded ad resets it */
let failedInRow = 0;

export function adOutcomeNote(outcome: AdOutcome): string {
  if (outcome === 'cancelled') return '광고를 끝까지 보면 보상을 받을 수 있어요';
  failedInRow++;
  // Twice in a row: say what the player can check
  return failedInRow >= 2
    ? `광고를 불러오지 못했어요. 인터넷 연결을 확인해 주세요${privacyOptionsNeeded ? ' · 광고 설정은 설정 › 광고 개인정보 선택에서 바꿀 수 있어요' : ''}`
    : '지금은 광고를 불러올 수 없어요. 잠시 뒤에 다시 해 주세요';
}
