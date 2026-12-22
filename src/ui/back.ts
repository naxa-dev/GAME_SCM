/**
 * What "back" means right now, for the phone back button and for Esc alike:
 * the cutscene or story scene on top, else the top layer's close button, else the next step out.
 */
const LAYERS = ['close-modal', 'close-craft-reveal', 'close-pack', 'close-odds', 'close-equip', 'close-briefing', 'close-mission']
  // Only the plain close (value 1): a layer may hold other buttons with the same attribute,
  // like the craft result's "다음 재료 채우기", which back must never press
  .map(name => `button[data-${name}="1"]`)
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
  '[data-act="dismissRating"]',
  '[data-act="closeDaily"]',
  '[data-act="closeTower"]',
  '[data-act="cancelImport"]',
  '[data-act="settingsMain"]',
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
  '[data-act="backToWorldMap"]',
  'button[data-nav="home"]',
];

export function backTarget(): HTMLElement | null {
  // A scene is about to start: nothing to step out of yet
  // (a screen made inert behind an open dialog does not count)
  if (document.querySelector('[inert]:not([data-modal-inert])') && !document.querySelector('.cine')) return document.createElement('i');
  for (const scene of ['.cine', '[data-vn-close-log]', '[data-vn-act="skip"]']) {
    const el = document.querySelector<HTMLElement>(scene);
    if (el) return el;
  }
  const layer = [...document.querySelectorAll<HTMLElement>(LAYERS)].pop();
  if (layer) return layer;
  for (const step of STEPS) {
    // A deck control the layout hides (완료 on a wide screen) is not a step anyone can see
    const el = step.includes('dk-') || step.includes('Deck')
      ? [...document.querySelectorAll<HTMLElement>(step)].find(e => e.checkVisibility?.() ?? e.getClientRects().length > 0)
      : document.querySelector<HTMLElement>(step);
    if (el) return el;
  }
  return null;
}
