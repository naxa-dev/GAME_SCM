/**
 * What "back" means right now, for the phone back button and for Esc alike:
 * the cutscene or story scene on top, else the top layer's close button, else the next step out.
 */
// Inside a layer, its pending question (the gear room's second tap) comes after its close button in the page, so it is pressed first
const LAYERS = ['close-modal', 'close-craft-reveal', 'close-pack', 'close-odds', 'close-equip', 'cancel-equip-ask', 'close-briefing', 'close-mission', 'close-decklist', 'close-gift']
  // Only the plain close (value 1): a layer may hold other buttons with the same attribute,
  // like the craft result's "다음 재료 채우기", which back must never press
  .map(name => `button[data-${name}="1"]`)
  .join();
/** Tried in order once no layer is open */
const STEPS = [
  '[data-act="skipToPackSummary"]',
  // The last card of a pull: back goes on to the results page, never out of the summon
  '.turn-room .hm-go [data-act="nextSpotCard"]',
  '[data-act="speedNo"]',
  // The save warning floating on top closes first
  '[data-act="dismissSaveWarn"]',
  '[data-act="stay"]',
  '[data-act="closeBattleMenu"]',
  '.bt-log',
  // Result screen: back is 나가기, which asks for a card first when one is still to be picked (never picks one itself)
  '.bt-result [data-act="exit"]',
  '[data-act="deselect"]',
  '[data-act="openBattleMenu"]',
  '[data-act="cancelResetSave"]',
  '[data-act="cancelBulkSell"]',
  // The rating ask: back means 나중에, never 다시 묻지 않기
  '[data-act="laterRating"]',
  '[data-act="closeDaily"]',
  '[data-act="closeTower"]',
  '[data-act="cancelImport"]',
  '[data-act="settingsMain"]',
  // The rules' table of contents closes first
  '[data-act="toggleRuleToc"][aria-expanded="true"]',
  // Rules opened from settings step back to settings
  '[data-act="guideBack"]',
  '[data-act="closeSaveRoom"]',
  '[data-act="cancelQuickSwap"]',
  // Craft: the bulk sheet and the odds table close, a pending second tap is called off
  '[data-act="cancelBulkCraft"]',
  '[data-act="closeCraftOdds"]',
  '[data-act="cancelCraftAsk"]',
  // Deck screen layers, innermost first: an open filter, the new-deck row, the rename bar, the hero panel, the big deck view
  '[data-act="cancelAutoDeck"]',
  '[data-act="toggleDeckFilter"][aria-expanded="true"]',
  '[data-act="cancelNewDeck"]',
  '[data-act="cancelDeckRename"]',
  '.dk-back[data-act="toggleDeckInfo"]',
  '.dk-pick-open',
  // A road opened by home's 이어하기 steps back home; one reached from the map steps back to it
  '.rg-home',
  '[data-act="backToWorldMap"]',
  // Codex: the name search closes before anything else
  '[data-act="closeCodexFind"]',
  // A deck opened from a gate or 자유 대전 (or a lost battle): back returns there
  '[data-act="deckDeployBack"]',
  // Came from craft or summon: back goes there, not home
  '.cf-backlink',
  '.app-bar .ab-back',
  'button[data-nav="home"]',
];

/** A whole screen paused by its own code, never by the dialog rule */
export const PAUSED_SCREEN = '.screen[inert]:not([data-modal-inert])';

export function backTarget(): HTMLElement | null {
  // A scene is about to start (a whole screen paused, like craft while its cards fly together): nothing to step out of yet.
  // A screen made inert behind an open dialog does not count, nor does a part of a screen
  if (document.querySelector(PAUSED_SCREEN) && !document.querySelector('.cine')) return document.createElement('i');
  for (const scene of ['.cine', '[data-vn-close-log]', '[data-vn-act="skip"]']) {
    const el = document.querySelector<HTMLElement>(scene);
    if (el) return el;
  }
  const layer = [...document.querySelectorAll<HTMLElement>(LAYERS)].pop();
  if (layer) return layer;
  // With a dialog open, back may only press something inside it: a button of the screen behind it
  // (홈, say) would throw away what the dialog shows, like the results of a pull
  const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]');
  const dialog = dialogs.length ? dialogs[dialogs.length - 1] : null;
  let behind = false;
  for (const step of STEPS) {
    // A deck control the layout hides (완료 on a wide screen) is not a step anyone can see
    const all = [...document.querySelectorAll<HTMLElement>(step)].filter(e =>
      step.includes('dk-') || step.includes('Deck') ? (e.checkVisibility?.() ?? e.getClientRects().length > 0) : true
    );
    const el = all.find(e => !dialog || dialog.contains(e));
    if (el) return el;
    if (all.length) behind = true;
  }
  // Only steps behind the dialog were found: back does nothing, rather than act on the hidden screen
  if (behind) return document.createElement('i');
  return null;
}
