import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { withGrade } from '../src/data/grades';
import { DECK_SIZE } from '../src/data/stages';
import { createDefaultSave, upgradeDeckToBestGrades, validateDeck } from '../src/state/storage';
import { renderCardFace } from '../src/ui/cardHtml';

describe('v2.0 Phase 2 — 5-Grade Architectural Ornaments & Deck Best-Grade Auto-Upgrade', () => {
  it('renders differential structural ornaments, cosmos foils, sparkles, and 3D glare across grades g1..g5', () => {
    const html1 = renderCardFace(getCard('f_dragon'));
    expect(html1).toContain('tcg-glare');
    expect(html1).not.toContain('ord-g2');
    expect(html1).not.toContain('ord-g5');

    const html2 = renderCardFace(getCard(withGrade('f_dragon', 2)));
    expect(html2).toContain('ord-g2');
    expect(html2).not.toContain('tcg-foil-rare');

    const html3 = renderCardFace(getCard(withGrade('f_dragon', 3)));
    expect(html3).toContain('ord-g3');
    expect(html3).toContain('tcg-crest-rare');
    expect(html3).toContain('tcg-foil-rare');

    const html4 = renderCardFace(getCard(withGrade('f_dragon', 4)));
    expect(html4).toContain('ord-g4');
    expect(html4).toContain('tcg-wing-corner');
    expect(html4).toContain('tcg-foil-heroic');

    const html5 = renderCardFace(getCard(withGrade('f_dragon', 5)));
    expect(html5).toContain('ord-g5');
    expect(html5).toContain('tcg-crown-crest');
    expect(html5).toContain('tcg-filigree');
    expect(html5).toContain('tcg-mythic-halo');
    expect(html5).toContain('tcg-foil-mythic');
    expect(html5).toContain('tcg-sparkles');

    // Prevents duplicate grade label ("희귀 희귀") when badge already contains the grade name
    const rareMilestoneHtml = renderCardFace(getCard(withGrade('f_phoenix', 3)), { badge: '희귀 획득' });
    expect(rareMilestoneHtml).not.toContain('<em class="tp-grade">희귀</em>');
    expect(rareMilestoneHtml).toContain('<b>희귀 획득</b>');
  });

  it('upgrades deck cards in-place to highest owned grades while preserving 24-card deck validity', () => {
    const save = createDefaultSave();
    const deck = [...save.decks[0].cards];
    expect(deck.length).toBe(DECK_SIZE);

    // Grant higher-grade copies of cards present in Deck 1 (g_wolf x2, n_scout x1 in STARTER_DECK_TACTICAL)
    save.collection['g_wolf~5'] = 1;
    save.collection['g_wolf~3'] = 1;
    save.collection['n_scout~4'] = 1;

    const res = upgradeDeckToBestGrades(deck, save.collection);
    expect(res.upgradedCount).toBe(3);
    expect(res.cards.length).toBe(DECK_SIZE);
    expect(res.cards).toContain('g_wolf~5');
    expect(res.cards).toContain('g_wolf~3');
    expect(res.cards).toContain('n_scout~4');
    expect(validateDeck(res.cards, save.collection).ok).toBe(true);

    // Running again when already optimal reports 0 upgrades
    const second = upgradeDeckToBestGrades(res.cards, save.collection);
    expect(second.upgradedCount).toBe(0);
    expect(second.cards).toEqual(res.cards);
  });
});
