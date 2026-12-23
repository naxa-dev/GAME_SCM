import { describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import { dailyCandleFor, dailyStreakCard } from '../src/data/daily';
import { resolveMasterEquipBonus } from '../src/data/equipment';
import { HERO_LEVEL_XP } from '../src/data/heroLevel';
import { ALL_HEROES, HERO_UNLOCK_STAGE, isHeroOpen, openHeroes, RELEASED_HEROES } from '../src/data/heroes';
import { STARTER_DECK, STARTER_DECK_FOREST, STARTER_DECK_FROST, STARTER_DECK_TACTICAL } from '../src/data/stages';
import { applyAction, createCreature, getEffectiveAtk, hasSkill, newGame } from '../src/engine/gameEngine';
import { completePrologueMasterChoice, createDefaultSave, normalizeLoadedSave, validateDeck } from '../src/state/storage';

describe('6-hero roster: Roan neutral starter + 5 boss-clear unlockable elemental heroes', () => {
  it('opens only Roan from launch while locking all 5 elemental companions behind regional boss clears', () => {
    expect(RELEASED_HEROES).toEqual(['roan']);
    expect(ALL_HEROES).toEqual(['roan', 'kain', 'erin', 'chloe', 'sera', 'nox']);

    const save = createDefaultSave();
    expect(openHeroes(save)).toEqual(['roan']);
    expect(save.decks.map(d => d.masterId)).toEqual(['roan']);
    expect(validateDeck(STARTER_DECK_TACTICAL, save.collection).ok).toBe(true);

    completePrologueMasterChoice(save, 'roan', false);
    expect(save.activeDeckIdx).toBe(0);
    expect(save.chosenStarterMaster).toBe('roan');

    expect(isHeroOpen(save, 'erin')).toBe(false);
    expect(isHeroOpen(save, 'chloe')).toBe(false);
    expect(isHeroOpen(save, 'kain')).toBe(false);
    expect(isHeroOpen(save, 'sera')).toBe(false);
    expect(isHeroOpen(save, 'nox')).toBe(false);

    // Clearing regional guardian bosses unlocks each corresponding elemental hero
    save.clearedStages.push(HERO_UNLOCK_STAGE.erin!);
    expect(isHeroOpen(save, 'erin')).toBe(true);
    expect(isHeroOpen(save, 'chloe')).toBe(false);

    save.clearedStages.push(
      HERO_UNLOCK_STAGE.chloe!,
      HERO_UNLOCK_STAGE.kain!,
      HERO_UNLOCK_STAGE.sera!,
      HERO_UNLOCK_STAGE.nox!
    );
    expect(openHeroes(save)).toEqual(['roan', 'kain', 'erin', 'chloe', 'sera', 'nox']);

    // Reload normalization preserves boss-unlocked heroes and decks led by new masters
    save.decks.push({ name: '신록 야수교감', masterId: 'erin', style: 'B', cards: STARTER_DECK_FOREST.slice() });
    save.decks.push({ name: '만년설 빙결마도', masterId: 'chloe', style: 'B', cards: STARTER_DECK_FROST.slice() });
    const reloaded = normalizeLoadedSave(JSON.parse(JSON.stringify(save)));
    expect(openHeroes(reloaded)).toEqual(['roan', 'kain', 'erin', 'chloe', 'sera', 'nox']);
    expect(reloaded.decks.map(d => d.masterId)).toEqual(['roan', 'erin', 'chloe']);
  });

  it('keeps Roan open by default and preserves active elemental hero on legacy experienced saves', () => {
    const old = JSON.parse(JSON.stringify(createDefaultSave()));
    delete old.heroesUnlocked;
    const save = normalizeLoadedSave(old);
    expect(openHeroes(save)).toEqual(['roan']);
    expect(isHeroOpen({ heroesUnlocked: [] }, 'roan')).toBe(true);
    expect(isHeroOpen({ heroesUnlocked: [] }, 'erin')).toBe(false);
    expect(isHeroOpen({ heroesUnlocked: [], clearedStages: ['forest_15'] }, 'erin')).toBe(true);
    expect(isHeroOpen({ heroesUnlocked: [], clearedStages: ['water_15'] }, 'chloe')).toBe(true);

    // Experienced legacy save whose active deck used Kain keeps Kain unlocked
    const legacyKain = JSON.parse(JSON.stringify(createDefaultSave()));
    legacyKain.wins = 5;
    legacyKain.decks = [{ name: '적염', masterId: 'kain', style: 'A', cards: STARTER_DECK.slice() }];
    const migrated = normalizeLoadedSave(legacyKain);
    expect(isHeroOpen(migrated, 'kain')).toBe(true);
  });

  it("today's candle rotates across open heroes and awards matching elemental streak cards", () => {
    const save = createDefaultSave();
    const seenStart = new Set<string>();
    for (let d = 1; d <= 28; d++) seenStart.add(dailyCandleFor(save, `2026-12-${String(d).padStart(2, '0')}`).hero);
    expect([...seenStart].sort()).toEqual(['roan']);

    save.clearedStages.push('forest_15', 'water_15', 'fire_15', 'light_15', 'dark_15');
    const seenAll = new Set<string>();
    for (let d = 1; d <= 60; d++) {
      const month = d <= 30 ? '11' : '12';
      const dayNo = d <= 30 ? d : d - 30;
      seenAll.add(dailyCandleFor(save, `2026-${month}-${String(dayNo).padStart(2, '0')}`).hero);
    }
    expect([...seenAll].sort()).toEqual(['chloe', 'erin', 'kain', 'nox', 'roan', 'sera']);

    expect(getCard(dailyStreakCard('roan', '2026-12-21')).el).toBe('neutral');
    expect(getCard(dailyStreakCard('erin', '2026-12-21')).el).toBe('forest');
    expect(getCard(dailyStreakCard('chloe', '2026-12-21')).el).toBe('water');
  });
});

describe('Roan, Erin, and Chloe — Style A, Style B, Lv.6 Royal Swap, and Ultimate skills', () => {
  it('executes Roan Style A (전술 재정비), Style B (공성 일제사격), Royal Swap, and Ultimate (총력 기동령)', () => {
    const save = createDefaultSave();
    save.heroXp = { roan: HERO_LEVEL_XP[5] }; // Lv.6 (skillPowerBonus +1, royalSwapUnlocked: true)
    const roanEq = resolveMasterEquipBonus(save, 'roan');
    expect(roanEq.royalSwapUnlocked).toBe(true);

    const { state } = newGame({
      players: [
        { name: 'Roan', masterId: 'roan', masterStyle: 'A', deck: STARTER_DECK_TACTICAL, equip: { ...roanEq, skillPowerBonus: 0 }, noShuffle: true },
        { name: 'Foe', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 2001,
      first: 0,
    });
    const P = state.p[0];
    const E = state.p[1];
    P.mana = 10;

    // Place injured front-row ally at slot 1 and back-row ranged ally at slot 3
    const frontAlly = createCreature(state, 'n_merc', 0);
    frontAlly.hp = 1;
    P.board[1] = frontAlly;
    const backRanged = createCreature(state, 'g_archer', 0);
    P.board[3] = backRanged;

    // Royal Swap (slot 4 Roan <-> slot 1 frontAlly): grants shield & +1 tempAtk to swapped ally (now at slot 4)
    applyAction(state, { type: 'move', from: 4, to: 1 });
    expect(P.masterSlot).toBe(1);
    expect(P.board[4]?.shield).toBe(true);
    expect(P.board[4]?.tempAtk).toBe(1);
    P.moveUsed = true;

    // Style A (전술 재정비) on front-row Roan (slot 1): +2 tempMasterAtk, +1 heal, recharges moveUsed!
    P.hp = P.maxHp - 3;
    const hpBefore = P.hp;
    const baseMasterAtk = getEffectiveAtk(state, 0, 1);
    applyAction(state, { type: 'masterSkill', target: { side: 0, slot: 1 } });
    expect(getEffectiveAtk(state, 0, 1)).toBe(baseMasterAtk + 2);
    expect(P.hp).toBe(hpBefore + 1);
    expect(P.moveUsed).toBe(false);

    // Style B (공성 일제사격): 2 base + 1 (back-row ranged at slot 3) + 1 (target debuffed) = 4 neutral damage!
    P.masterStyle = 'B';
    P.skillUsed = false;
    const foeUnit = createCreature(state, 'g_golem', 1);
    foeUnit.hp = 8;
    foeUnit.maxHp = 8;
    foeUnit.rooted = true;
    E.board[0] = foeUnit;
    applyAction(state, { type: 'masterSkill', target: { side: 1, slot: 0 } });
    expect(E.board[0]?.hp).toBe(4);

    // Ultimate (총력 기동령): all ally creatures +1/+1 & shield, moveUsed reset, draw 2 cards
    P.board[4]!.shield = false;
    P.moveUsed = true;
    P.ultCharge = 100;
    const handBefore = P.hand.length;
    const atkBefore = P.board[3]!.atk;
    const hpBefore3 = P.board[3]!.hp;
    applyAction(state, { type: 'masterUltimate', target: { side: 0, slot: P.masterSlot } });
    expect(P.board[3]?.atk).toBe(atkBefore + 1);
    expect(P.board[3]?.hp).toBe(hpBefore3 + 1);
    expect(P.board[3]?.shield).toBe(true);
    expect(P.board[4]?.shield).toBe(true);
    expect(P.moveUsed).toBe(false);
    expect(P.hand.length).toBe(handBefore + 2);
  });

  it('executes Erin Style A (신록의 성장식), Style B (가시덩굴 포박), Royal Swap, and Ultimate (세계수의 대개화)', () => {
    const save = createDefaultSave();
    save.heroXp = { erin: HERO_LEVEL_XP[5] };
    const erinEq = { ...resolveMasterEquipBonus(save, 'erin'), skillPowerBonus: 0 };

    const { state } = newGame({
      players: [
        { name: 'Erin', masterId: 'erin', masterStyle: 'A', deck: STARTER_DECK_FOREST, equip: erinEq, noShuffle: true },
        { name: 'Foe', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 2002,
      first: 0,
    });
    const P = state.p[0];
    const E = state.p[1];
    P.mana = 10;

    const wolf = createCreature(state, 'g_wolf', 0); // beast tribe
    P.board[1] = wolf;
    const foeFront = createCreature(state, 'n_captain', 1);
    E.board[1] = foeFront;
    const foeSide = createCreature(state, 'n_merc', 1);
    foeSide.hp = 6;
    foeSide.maxHp = 6;
    E.board[0] = foeSide;

    // Royal Swap (Erin slot 4 <-> wolf slot 1): wolf grows +1/+1 and opposite col 1 enemy is rooted!
    const wolfAtk0 = wolf.atk;
    const wolfHp0 = wolf.hp;
    applyAction(state, { type: 'move', from: 4, to: 1 });
    expect(wolf.atk).toBe(wolfAtk0 + 1);
    expect(wolf.hp).toBe(wolfHp0 + 1);
    expect(E.board[1]?.rooted).toBe(true);

    // Style A (신록의 성장식) on beast ally at slot 4: beast gets +2/+3 (+1/+2 base + +1/+1 beast/spirit bonus)
    E.board[1]!.rooted = false;
    applyAction(state, { type: 'masterSkill', target: { side: 0, slot: 4 } });
    expect(wolf.atk).toBe(wolfAtk0 + 3);
    expect(wolf.hp).toBe(wolfHp0 + 4);
    expect(E.board[1]?.rooted).toBe(true);

    // Style B (가시덩굴 포박) on empty enemy slot 2 -> plants 2-turn spore mine!
    P.masterStyle = 'B';
    P.skillUsed = false;
    applyAction(state, { type: 'masterSkill', target: { side: 1, slot: 2 } });
    expect(E.briarMines?.[2]).toBe(2);

    // Style B (가시덩굴 포박) on already-rooted enemy creature at slot 1 -> 2 forest dmg + poison 1 + roots + buffs beast ally +1/+1!
    P.skillUsed = false;
    P.mana = 10;
    const wolfAtkBeforeB = wolf.atk;
    const foe1HpBefore = E.board[1]!.hp;
    applyAction(state, { type: 'masterSkill', target: { side: 1, slot: 1 } });
    expect(E.board[1]?.hp).toBe(foe1HpBefore - 2);
    expect(E.board[1]?.poison).toBe(1);
    expect(E.board[1]?.rooted).toBe(true);
    expect(wolf.atk).toBe(wolfAtkBeforeB + 1);

    // Ultimate (세계수의 대개화): Erin heals 4, all allies +1/+2 & pierce, all enemy creatures rooted & +1 poison
    P.hp = P.maxHp - 5;
    P.ultCharge = 100;
    E.board[0]!.rooted = false;
    applyAction(state, { type: 'masterUltimate', target: { side: 0, slot: P.masterSlot } });
    expect(P.hp).toBe(P.maxHp - 1);
    expect(hasSkill(wolf, 'pierce')).toBe(true);
    expect(E.board[0]?.rooted).toBe(true);
    expect(E.board[0]?.poison).toBe(1);
    expect(E.board[1]?.poison).toBe(2);
  });

  it('executes Chloe Style A (빙결 역류진), Style B (절대영도 쇄빙창), Royal Swap, and Ultimate (극야의 대해일)', () => {
    const save = createDefaultSave();
    save.heroXp = { chloe: HERO_LEVEL_XP[5] };
    const chloeEq = { ...resolveMasterEquipBonus(save, 'chloe'), skillPowerBonus: 0 };

    const { state } = newGame({
      players: [
        { name: 'Chloe', masterId: 'chloe', masterStyle: 'A', deck: STARTER_DECK_FROST, equip: chloeEq, noShuffle: true },
        { name: 'Foe', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 2003,
      first: 0,
    });
    const P = state.p[0];
    const E = state.p[1];
    P.mana = 10;

    // Place ally at slot 0 (col 0) and Chloe at slot 3 (col 0); enemy master is at slot 4 (col 1)
    P.masterSlot = 3;
    P.board[0] = createCreature(state, 'w_crab', 0);
    const foeCol0 = createCreature(state, 'n_captain', 1); // neutral 5 HP at front slot 0
    E.board[0] = foeCol0;
    const foeCol1 = createCreature(state, 'n_captain', 1); // neutral 5 HP at front slot 1 (in front of enemy master slot 4!)
    E.board[1] = foeCol1;

    // Royal Swap (Chloe slot 3 <-> ally slot 0): Chloe gains +1 Ward and swaps enemy col 0 (slot 0 -> slot 3)!
    const wardBefore = P.equipWardLeft ?? 0;
    applyAction(state, { type: 'move', from: 3, to: 0 });
    expect(P.equipWardLeft).toBe(wardBefore + 1);
    expect(E.board[0]).toBeNull();
    expect(E.board[3]).toBe(foeCol0);

    // Style A (빙결 역류진) on swappable col 0 (slot 3): 2 cold dmg (balance stage 1: was 1), swaps back to slot 0, freezes!
    applyAction(state, { type: 'masterSkill', target: { side: 1, slot: 3 } });
    expect(E.board[0]).toBe(foeCol0);
    expect(foeCol0.hp).toBe(3);
    expect(foeCol0.frozen).toBe(true);

    // Style A (빙결 역류진) on master-blocked col 1 (slot 1, enemy master at slot 4): cannot swap -> deals 2 + 2 = 4 cold dmg & freezes!
    P.skillUsed = false;
    P.mana = 10;
    applyAction(state, { type: 'masterSkill', target: { side: 1, slot: 1 } });
    expect(E.board[1]).toBe(foeCol1);
    expect(foeCol1.hp).toBe(1); // 5 - 4
    expect(foeCol1.frozen).toBe(true);

    // Style B (절대영도 쇄빙창) on frozen foeCol0 at slot 0 with unfrozen neighbor at slot 2 (adjacent to 1) -> test neighbor at slot 3!
    const foeBack0 = createCreature(state, 'n_merc', 1);
    foeBack0.hp = 5;
    foeBack0.maxHp = 5;
    E.board[3] = foeBack0; // slot 3 is adjacent to slot 0!
    P.masterStyle = 'B';
    P.skillUsed = false;
    P.mana = 10;
    applyAction(state, { type: 'masterSkill', target: { side: 1, slot: 0 } });
    // foeCol0 had 3 HP and was frozen -> takes 4 shatter dmg -> dies, and adjacent slot 3 is frozen!
    expect(E.board[0]).toBeNull();
    expect(foeBack0.frozen).toBe(true);

    // Ultimate (극야의 대해일): swaps all non-master columns (slot 3 -> slot 0) and deals 2 cold dmg + freeze to all enemy creatures
    foeBack0.frozen = false;
    foeCol1.frozen = false;
    foeCol1.hp = 5;
    P.ultCharge = 100;
    applyAction(state, { type: 'masterUltimate', target: { side: 0, slot: P.masterSlot } });
    expect(E.board[0]).toBe(foeBack0);
    expect(foeBack0.hp).toBe(3);
    expect(foeBack0.frozen).toBe(true);
    expect(E.board[1]).toBe(foeCol1); // col 1 blocked by enemy master at slot 4
    expect(foeCol1.hp).toBe(3);
    expect(foeCol1.frozen).toBe(true);
  });
});
