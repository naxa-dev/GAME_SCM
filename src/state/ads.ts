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

const admob = () => import('@capacitor-community/admob');

/** Asks for consent where the law needs it (EEA, UK), then starts the SDK. Safe to call more than once. */
export function startAds(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return Promise.resolve(false);
  started ??= (async () => {
    try {
      const { AdMob, AdmobConsentStatus } = await admob();
      let info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) {
        info = await AdMob.showConsentForm();
      }
      privacyOptionsNeeded = String(info.privacyOptionsRequirementStatus) === 'REQUIRED';
      if (!info.canRequestAds) return false;
      await AdMob.initialize();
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
  try {
    if (!(await startAds())) return 'failed';
    const { AdMob } = await admob();
    await AdMob.prepareRewardVideoAd({ adId: ADMOB_IDS.rewarded, isTesting: TEST_ADS });
    await AdMob.showRewardVideoAd();
    return 'rewarded';
  } catch (err) {
    const code = (err as { code?: unknown } | null)?.code;
    return code === 'REWARDED_AD_CANCELLED' ? 'cancelled' : 'failed';
  } finally {
    showing = false;
  }
}

export function adOutcomeNote(outcome: AdOutcome): string {
  return outcome === 'cancelled' ? '광고를 끝까지 보면 보상을 받을 수 있어요' : '지금은 광고를 불러올 수 없어요. 잠시 뒤에 다시 해 주세요';
}
