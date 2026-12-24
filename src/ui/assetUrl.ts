/**
 * The assets folder as a full address. A url() kept in a CSS custom property (--tall, --wide) is read where the
 * property is used, in the built stylesheet under /assets/, so a page-relative './assets/…' there turned into
 * '/assets/assets/…' and every scene behind a screen went black in the app. A full address reads the same anywhere.
 */
export const ASSET = typeof document === 'undefined' ? './assets/' : new URL('./assets/', document.baseURI).href;
