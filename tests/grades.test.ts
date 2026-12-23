import { describe, expect, it } from 'vitest';
import { CARD_LIST, COLLECTIBLE_CARDS, getCard } from '../src/data/cards';
import { baseId, gradeGains, GRADES, PACK_ODDS, rollGrade, withGrade } from '../src/data/grades';
import { SHOP_PACKS, STAGES, STARTER_DECK } from '../src/data/stages';
import { applyAction, newGame } from '../src/engine/gameEngine';
import { buildAutoDeck, createDefaultSave, openCardPack, validateDeck } from '../src/state/storage';

describe('Five card grades', () => {
  it('grade 1 is the original card object, untouched', () => {
    for (const c of CARD_LIST) expect(getCard(withGrade(c.id, 1))).toBe(c);
  });

  it('every grade of every card is at least as good as the one below, and grade 5 beats grade 1', () => {
    for (const base of COLLECTIBLE_CARDS) {
      const power = GRADES.map(g => {
        const c = getCard(withGrade(base.id, g));
        const fx = c.spellFx?.value ?? c.trapFx?.value ?? 0;
        const land = (c.landFx?.allyAtkBonus ?? 0) + (c.landFx?.allyHpBonus ?? 0);
        // (balance stage 4: number-less spells grow by healing the own hero, so that counts too)
        return (c.atk ?? 0) + (c.hp ?? 0) + (c.onSummon?.value ?? 0) + fx + (c.spellFx?.atk ?? 0) + (c.spellFx?.hp ?? 0) + (c.spellFx?.bonusHealMaster ?? 0) + land + (c.skills?.length ?? 0) - c.cost;
      });
      for (let i = 1; i < power.length; i++) expect(power[i], `${base.id} grade ${i + 1}`).toBeGreaterThanOrEqual(power[i - 1]);
      expect(power[4], base.id).toBeGreaterThan(power[0]);
      expect(gradeGains(base, getCard(withGrade(base.id, 5))).length).toBeGreaterThan(0);
    }
  });

  // Balance stage 4: spell numbers grow every grade and a 2-soul spell keeps its cost (fireball 3 → 6 damage at 2 souls)
  it('rules text names the new numbers', () => {
    expect(getCard('f_fireball~5').desc).toContain('6 피해');
    expect(getCard('f_fireball~3').cost).toBe(2);
    expect(getCard('f_dragon~4').desc).toContain('4 피해');
  });

  it('enemy and starter decks stay at grade 1', () => {
    for (const id of [...STARTER_DECK, ...STAGES.flatMap(s => s.deck)]) expect(id).toBe(baseId(id));
  });

  it('a deck holds three copies of a card across all grades', () => {
    const save = createDefaultSave();
    const deck = save.decks[0].cards.slice();
    const at = deck.indexOf('f_fireball');
    save.collection['n_merc~3'] = 2;
    save.collection['n_merc'] = 3;
    deck[at] = 'n_merc~3';
    expect(validateDeck(deck, save.collection).ok).toBe(true);
    deck[deck.indexOf('f_fireball')] = 'n_merc~3';
    expect(validateDeck(deck, save.collection).ok).toBe(false);
    expect(validateDeck(buildAutoDeck(save.collection), save.collection).ok).toBe(true);
  });

  it('packs honour the promised grade and the odds add up', () => {
    for (const odds of Object.values(PACK_ODDS)) expect(odds.reduce((a, b) => a + b)).toBeCloseTo(1);
    expect(rollGrade(PACK_ODDS.basic, () => 0.999)).toBe(5);
    for (const pack of SHOP_PACKS) {
      for (let i = 0; i < 40; i++) {
        const last = openCardPack(pack).pop()!;
        expect(Number(last.split('~')[1] ?? 1)).toBeGreaterThanOrEqual(pack.guaranteedRarity === 'SR' ? 3 : 2);
      }
    }
  });

  it('graded creatures fight with their graded stats', () => {
    const deck = ['f_wolf~5', ...STARTER_DECK.slice(0, 23)];
    const { state } = newGame({
      players: [
        { name: 'A', masterId: 'kain', deck, noShuffle: true },
        { name: 'B', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 1,
      first: 0,
    });
    state.p[0].mana = 5;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 });
    expect(state.p[0].board[0]).toMatchObject({ cardId: 'f_wolf~5', atk: 5, hp: 5 });
  });
});
