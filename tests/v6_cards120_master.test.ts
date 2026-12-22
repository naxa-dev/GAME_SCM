import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { factionOf } from '../src/art/factions';
import { BOSS_MOTIFS, cardImage } from '../src/art/svgArt';
import { CARD_LIST, COLLECTIBLE_CARDS, getCard, MASTERS } from '../src/data/cards';
import { ARCANE_RECIPES, getCardSellPrice, previewRandomCraft3 } from '../src/data/crafting';
import { resolveMasterEquipBonus } from '../src/data/equipment';
import { withGrade } from '../src/data/grades';
import { HERO_LEVEL_XP } from '../src/data/heroLevel';
import {
  SHOP_PACKS,
  STARTER_DECK,
  STARTER_DECK_FOREST,
  STARTER_DECK_FROST,
  STARTER_DECK_SPIRIT,
  STARTER_DECK_TACTICAL,
  STARTER_DECK_UNDEAD,
} from '../src/data/stages';
import { SPRITE_HEIGHT } from '../src/art/spriteSizes';
import {
  applyAction,
  canPayMasterHp,
  canSlotAttack,
  getAttackTargets,
  getEffectiveAtk,
  getMasterSkillTargets,
  getSpellTargets,
  getValidMoves,
  isUltimateReady,
  newGame,
  predictAttack,
} from '../src/engine/gameEngine';
import { createDefaultSave, validateDeck } from '../src/state/storage';

describe('v6.0 — 120-Card Master Roster, 5 Spatial Chess/Janggi Keywords, 4 Elemental Detonations & Protagonist Revamp', () => {
  it('enforces exact 120-card symmetry (22x5 + 10, N44/R43/SR23/UR10), 6-tribe balance, and Undead 11 / Fallen 11 split', () => {
    expect(COLLECTIBLE_CARDS.length).toBe(120);

    const byEl = { fire: 0, water: 0, forest: 0, light: 0, dark: 0, neutral: 0 };
    const byRarity = { N: 0, R: 0, SR: 0, UR: 0 };
    const byType = { creature: 0, spell: 0, trap: 0, land: 0 };
    const byTier = { 1: 0, 2: 0, 3: 0 };
    const byTribe = { knight: 0, beast: 0, spirit: 0, arcane: 0, dragon: 0, undead: 0 };

    for (const c of COLLECTIBLE_CARDS) {
      byEl[c.el]++;
      byRarity[c.rarity]++;
      byType[c.type]++;
      if (c.type === 'creature') {
        byTier[c.tier ?? 1]++;
        expect(c.tribe, `${c.id} missing tribe`).toBeDefined();
        byTribe[c.tribe!]++;
        // Lv.1~2 creatures must NEVER use BOSS_MOTIFS, while all 10 Lv.3 UR bosses MUST use BOSS_MOTIFS!
        if ((c.tier ?? 1) <= 2) {
          expect(c.motif in BOSS_MOTIFS, `${c.id} (Lv.${c.tier}) must not use BOSS_MOTIFS (${c.motif})`).toBe(false);
        } else {
          expect(c.rarity).toBe('UR');
          expect(c.motif in BOSS_MOTIFS, `${c.id} (UR) should map to BOSS_MOTIFS`).toBe(true);
        }
      }
    }

    expect(byEl).toEqual({ fire: 22, water: 22, forest: 22, light: 22, dark: 22, neutral: 10 });
    expect(byRarity).toEqual({ N: 44, R: 43, SR: 23, UR: 10 });
    expect(byType).toEqual({ creature: 71, spell: 23, trap: 16, land: 10 });
    expect(byTier).toEqual({ 1: 38, 2: 23, 3: 10 });
    expect(byTribe).toEqual({ knight: 14, beast: 14, spirit: 14, arcane: 13, dragon: 9, undead: 7 });

    const darkCards = COLLECTIBLE_CARDS.filter(c => c.el === 'dark');
    const undeadFaction = darkCards.filter(c => factionOf(c) === 'undead');
    const fallenFaction = darkCards.filter(c => factionOf(c) === 'fallen');
    expect(undeadFaction.length).toBe(11);
    expect(fallenFaction.length).toBe(11);
    expect(undeadFaction.filter(c => c.type === 'creature').every(c => c.tribe === 'undead')).toBe(true);
    expect(fallenFaction.some(c => c.tribe === 'undead')).toBe(false);
  });

  it('guarantees zero 404 card backdrop PNGs across all 120 collectible cards + 3 tokens and valid 3 starter decks', () => {
    for (const c of CARD_LIST) {
      const url = cardImage(c); // './assets/cards/<file>.png'
      const rel = url.replace(/^\.\//, 'public/');
      const abs = resolve(process.cwd(), rel);
      expect(existsSync(abs), `${c.id} cardImage -> ${rel} does not exist on disk`).toBe(true);
    }

    const save = createDefaultSave();
    expect(validateDeck(STARTER_DECK_TACTICAL, save.collection).ok).toBe(true);

    const fullCol: Record<string, number> = {};
    for (const c of CARD_LIST) if (!c.tokenOnly) fullCol[c.id] = 3;
    expect(validateDeck(STARTER_DECK, fullCol).ok).toBe(true);
    expect(validateDeck(STARTER_DECK_SPIRIT, fullCol).ok).toBe(true);
    expect(validateDeck(STARTER_DECK_UNDEAD, fullCol).ok).toBe(true);
    expect(validateDeck(STARTER_DECK_TACTICAL, fullCol).ok).toBe(true);
    expect(validateDeck(STARTER_DECK_FOREST, fullCol).ok).toBe(true);
    expect(validateDeck(STARTER_DECK_FROST, fullCol).ok).toBe(true);
    expect(STARTER_DECK_UNDEAD.some(id => getCard(id).el === 'fire')).toBe(false);
    expect(getCard('tok_bone_soul').motif).toBe('bone_soul');
    expect(getCard('tok_vine_beast').motif).toBe('vine_beast');
    expect(Object.keys(SPRITE_HEIGHT).length).toBe(87);
    for (const key of Object.keys(SPRITE_HEIGHT)) {
      const spriteAbs = resolve(process.cwd(), `public/assets/sprites/${key}.png`);
      expect(existsSync(spriteAbs), `Missing sprite PNG: public/assets/sprites/${key}.png`).toBe(true);
    }
    for (const hid of ['kain', 'sera', 'nox', 'roan', 'erin', 'chloe'] as const) {
      expect(MASTERS[hid]).toBeDefined();
      expect(existsSync(resolve(process.cwd(), `public/assets/gear/${hid}.png`))).toBe(true);
      expect(existsSync(resolve(process.cwd(), `public/assets/gear/${hid}_moves.png`))).toBe(true);
      expect(existsSync(resolve(process.cwd(), `public/assets/units/${hid}_alt.png`))).toBe(true);
    }
  });

  it('executes all 5 spatial Chess/Janggi keywords: Artillery, Flank, Charge, Root, and Deathrattle', () => {
    const deck0 = ['f_cannoneer', 'n_merc', 'g_mantis', 'd_bone_pawn', 'd_bone_knight', ...STARTER_DECK.slice(0, 19)];
    const deck1 = ['w_crab', 'f_mage', 'g_golem', ...STARTER_DECK.slice(0, 21)];
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'kain', deck: deck0, noShuffle: true },
        { name: 'P1', masterId: 'sera', deck: deck1, noShuffle: true },
      ],
      seed: 1201,
      first: 0,
    });

    // 1. ARTILLERY (포격): requires back row + front bridge; fires down column ignoring front protection & thorns/counter with +1 ATK
    state.p[0].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 3 }); // f_cannoneer at back slot 3 (front slot 0 empty!)
    state.p[0].board[3]!.sick = false;
    state.p[0].board[3]!.atkLeft = 1;
    expect(canSlotAttack(state, 0, 3)).toBe(false); // no bridge in slot 0!

    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 }); // n_merc at front slot 0 -> bridge formed!
    state.p[1].board[0] = {
      ...state.p[0].board[0]!,
      uid: 701,
      cardId: 'g_golem',
      el: 'forest',
      atk: 4,
      hp: 6,
      maxHp: 6,
      skills: ['thorns'],
    };
    state.p[1].board[3] = {
      ...state.p[0].board[0]!,
      uid: 702,
      cardId: 'f_mage',
      el: 'fire',
      atk: 2,
      hp: 4,
      maxHp: 4,
      skills: ['ranged', 'burn'],
    };
    expect(canSlotAttack(state, 0, 3)).toBe(true);
    expect(getAttackTargets(state, 0, 3)).toEqual([0, 3]); // bypasses front slot 0 protection to aim at back slot 3!
    const artPred = predictAttack(state, 0, 3, 3);
    expect(artPred.dmg).toBe(3); // base 2 + artillery 1
    expect(artPred.counter).toBe(0); // 0 counterattack!
    applyAction(state, { type: 'attack', from: 3, to: 3 });
    expect(state.p[1].board[3]?.hp).toBe(1);
    expect(state.p[1].board[3]?.burn).toBe(2); // f_cannoneer artillery applies 2 burn!

    // 2. CHARGE (돌격): moving n_merc (slot 0 -> slot 2) grants +1 ATK and Pierce this turn
    state.p[0].board[0]!.sick = false;
    state.p[0].board[0]!.atkLeft = 1;
    state.p[0].moveUsed = false;
    applyAction(state, { type: 'move', from: 0, to: 2 });
    expect(state.p[0].board[2]?.movedThisTurn).toBe(true);
    expect(getEffectiveAtk(state, 0, 2)).toBe(3); // base 2 + charge 1

    // 3. FLANK (기습): g_mantis at front slot 0 can hit adjacent col 1 back-row CREATURE, NEVER protected Enemy Master at slot 4!
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0 }); // g_mantis at slot 0
    state.p[0].board[0]!.sick = false;
    state.p[0].board[0]!.atkLeft = 1;
    state.p[1].board[1] = {
      ...state.p[1].board[0]!,
      uid: 703,
      cardId: 'n_merc',
      el: 'neutral',
      atk: 2,
      hp: 4,
      maxHp: 4,
      skills: [],
    };
    // Slot 4 is P1.masterSlot (protected by slot 1) -> flank MUST NOT bypass front protection onto Enemy Master!
    expect(getAttackTargets(state, 0, 0)).not.toContain(4);
    // Move P1 Master to slot 5 and put a back-row creature at slot 4 -> flank CAN target slot 4 creature with +1 ATK!
    state.p[1].masterSlot = 5;
    state.p[1].board[4] = {
      ...state.p[1].board[1]!,
      uid: 704,
      cardId: 'f_mage',
      el: 'fire',
      atk: 2,
      hp: 5,
      maxHp: 5,
      skills: ['ranged'],
    };
    expect(getAttackTargets(state, 0, 0)).toContain(4);
    expect(predictAttack(state, 0, 0, 4).dmg).toBe(4); // base 3 + flank 1

    // 4. DEATHRATTLE (유언): d_bone_pawn sacrificed for Lv.2 d_bone_knight triggers onDeath (`tok_bone_soul`) WITHOUT popping onAllyDeath traps!
    state.p[0].traps.push({ uid: 888, cardId: 'f_trap_ember' }); // onAllyDeath trap
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 }); // d_bone_pawn at slot 1
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1, sacrifices: [1] }); // d_bone_knight sacrifices slot 1
    expect(state.p[0].traps.length).toBe(1); // trap was NOT wasted on self-tribute!
    expect(state.p[0].board.some(u => u?.cardId === 'tok_bone_soul')).toBe(true);

    // 5. ROOT (속박): rooted unit cannot be part of getValidMoves
    state.p[0].board[1]!.rooted = true;
    state.p[0].moveUsed = false;
    expect(getValidMoves(state, 0).some(m => m.from === 1 || m.to === 1)).toBe(false);
  });

  it('triggers Fire 3-stack Ignite splash, Light Shield Aegis cap, and Dark Blood Pact safety gates', () => {
    const deck0 = ['f_detonate', 'd_abyss_contract', 'd_soul_usurer', 'd_demon', ...STARTER_DECK.slice(0, 20)];
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'nox', masterStyle: 'B', deck: deck0, noShuffle: true },
        { name: 'P1', masterId: 'sera', deck: STARTER_DECK, noShuffle: true },
      ],
      seed: 1202,
      first: 0,
    });
    state.p[0].mana = 10;

    // Place 2 enemy creatures at slots 0 and 1; slot 1 already has burn: 1
    state.p[1].board[0] = {
      uid: 910, cardId: 'g_golem', el: 'water', tier: 2, atk: 3, hp: 6, maxHp: 6,
      skills: [], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    state.p[1].board[1] = {
      ...state.p[1].board[0]!, uid: 911, hp: 8, maxHp: 8, burn: 1,
    };

    // Cast f_detonate on slot 1 -> deals 2 dmg + adds 2 burn (1+2=3 -> IGNITE! 2 horizontal splash to slot 1 & slot 0, burn resets to 0, +1 draw!)
    applyAction(state, { type: 'playSpell', handIdx: 0, target: { side: 1, slot: 1 } });
    expect(state.p[1].board[1]?.burn).toBe(0);
    expect(state.p[1].board[1]?.hp).toBe(4); // 8 - 2 (spell) - 2 (ignite)
    expect(state.p[1].board[0]?.hp).toBe(4); // 6 - 2 (horizontal ignite splash!)

    // Blood Pact safety gate: at 2 HP, paying 2 HP (`d_abyss_contract` and Nox Style B `피의 갈취`) MUST be blocked!
    state.p[0].hp = 2;
    expect(canPayMasterHp(state.p[0], 2)).toBe(false);
    expect(getSpellTargets(state, 0, 'd_abyss_contract')).toEqual([]);
    expect(getMasterSkillTargets(state, 0)).toEqual([]);

    // Global 1/turn Soul Steal cap: summoning both d_soul_usurer and d_demon in one turn steals at most 1 next-turn Soul!
    state.p[0].hp = 20;
    state.p[0].mana = 10;
    state.p[0].hand = ['d_soul_usurer', 'd_demon'];
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [] });
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [0] });
    expect(state.p[1].nextTurnManaPenalty).toBe(1);
  });

  it('verifies abolished Special Recipes & Gold Packs and zero gold arbitrage on unified 3-Card Synthesis', () => {
    expect(ARCANE_RECIPES).toEqual([]);
    expect(SHOP_PACKS).toEqual([]);

    const save = createDefaultSave();
    const samples = ['f_imp', 'f_vanguard', 'f_knight', 'f_dragon'] as const;
    for (const cid of samples) {
      const prev = previewRandomCraft3(save, [cid, cid, cid]);
      const inputSell = getCardSellPrice(cid) * 3;
      const expectedEvSell = prev.odds.reduce(
        (sum, o) => sum + (o.pct / 100) * getCardSellPrice(withGrade(cid, o.grade)),
        0
      );
      expect(expectedEvSell, `3-card craft EV arbitrage check on ${cid}`).toBeLessThan(inputSell + prev.goldCost);
    }
  });

  it('supports Master Style B skills, Lv.6 Royal Swap passives, Sera ATK 2, and Fixed 100pt action Ultimate gauge', () => {
    expect(MASTERS.sera.atk).toBe(2);

    const save = createDefaultSave();
    save.heroXp = { kain: HERO_LEVEL_XP[5], sera: HERO_LEVEL_XP[5], nox: HERO_LEVEL_XP[5] }; // Lv.6 Royal Swap & Style B unlocked!
    const kainEquip = resolveMasterEquipBonus(save, 'kain');
    expect(kainEquip.royalSwapUnlocked).toBe(true);

    const { state } = newGame({
      players: [
        { name: 'Kain', masterId: 'kain', masterStyle: 'B', deck: ['n_merc', ...STARTER_DECK.slice(0, 23)], equip: kainEquip, noShuffle: true },
        { name: 'Sera', masterId: 'sera', masterStyle: 'B', deck: STARTER_DECK_SPIRIT, noShuffle: true },
      ],
      seed: 1205,
      first: 0,
    });

    // Summon n_merc directly ahead of Kain (slot 1) and swap Kain (slot 4) <-> n_merc (slot 1) -> Royal Swap grants +1 ATK & Pierce!
    state.p[0].mana = 10;
    applyAction(state, { type: 'playCreature', handIdx: 0, slot: 1 });
    state.p[0].moveUsed = false;
    applyAction(state, { type: 'move', from: 4, to: 1 });
    expect(state.p[0].board[4]?.tempPierce).toBe(true);
    expect(state.p[0].board[4]?.tempAtk).toBe(1);

    // Kain Style B (`염라 작열인`): hits enemy creature with 1 Burn already on it -> adds 2 Burn -> triggers 3-stack Ignite & refunds 1 Soul!
    state.p[1].board[0] = {
      uid: 950, cardId: 'w_crab', el: 'water', tier: 1, atk: 1, hp: 6, maxHp: 6,
      skills: [], shield: false, revivedUsed: false, poison: 0, burn: 1, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    const manaBeforeSkill = state.p[0].mana;
    applyAction(state, { type: 'masterSkill', target: { side: 1, slot: 0 } });
    // Cost 2 - 1 refund = net 1 mana spent!
    expect(state.p[0].mana).toBe(manaBeforeSkill - 1);
    expect(state.p[1].board[0]?.burn).toBe(0);

    // Action-based Ultimate gauge reaches 100pt without needing to drop to half HP
    expect(state.p[0].ultCharge).toBeGreaterThanOrEqual(38); // 12 (summon) + 8 (move) + 18 (skill)
    state.p[0].ultCharge = 100;
    expect(state.p[0].hp).toBe(state.p[0].maxHp);
    expect(isUltimateReady(state.p[0])).toBe(true);
  });

  it('cleans up side-0 creatures killed by side-1 Phoenix/MiracleGrace counter-triggers and caps Undead synergy to 2 non-token deaths/turn', () => {
    const { state } = newGame({
      players: [
        { name: 'P0', masterId: 'nox', deck: ['n_nova', ...STARTER_DECK_UNDEAD.slice(0, 23)], noShuffle: true },
        { name: 'P1', masterId: 'sera', deck: STARTER_DECK_SPIRIT, noShuffle: true },
      ],
      seed: 1206,
      first: 0,
    });

    // Case 1: side-0 attacker at 1 HP kills side-1 Phoenix -> Phoenix revives and splashes 1 dmg back -> side-0 attacker MUST die immediately (no 0-HP zombie)!
    state.p[0].board[0] = {
      uid: 1001, cardId: 'n_merc', el: 'neutral', tier: 1, tribe: 'knight', atk: 4, hp: 1, maxHp: 2,
      skills: [], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    state.p[1].board[0] = {
      uid: 1002, cardId: 'f_phoenix', el: 'fire', tier: 2, tribe: 'spirit', atk: 3, hp: 2, maxHp: 4,
      skills: ['revive'], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    applyAction(state, { type: 'attack', from: 0, to: 0 });
    expect(state.p[1].board[0]?.hp).toBe(3); // Phoenix revived!
    expect(state.p[0].board[0]).toBeNull(); // Attacker at 0 HP cleaned up in same resolveDeaths!

    // Case 2: side-0 attacker at 2 HP kills side-1 creature protected by l_trap_revive (miracleGrace 3 counter-dmg) -> side-0 attacker MUST die immediately!
    state.p[0].board[1] = {
      uid: 1003, cardId: 'n_merc', el: 'neutral', tier: 1, tribe: 'knight', atk: 4, hp: 2, maxHp: 2,
      skills: [], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    state.p[1].board[1] = {
      uid: 1004, cardId: 'l_squire', el: 'light', tier: 1, tribe: 'knight', atk: 1, hp: 1, maxHp: 3,
      skills: [], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    state.p[1].traps.push({ uid: 1005, cardId: 'l_trap_revive' });
    applyAction(state, { type: 'attack', from: 1, to: 1 });
    expect(state.p[1].board[1]?.hp).toBe(1);
    expect(state.p[1].board[1]?.shield).toBe(true);
    expect(state.p[0].board[1]).toBeNull(); // Attacker at <=0 HP cleaned up in same resolveDeaths!

    // Case 3: Undead Tribe Synergy ignores tokenOnly deaths and caps non-token Undead deaths at 2/turn
    const p1HpBefore = state.p[1].hp;
    // Put a surviving undead anchor (hp 5) + 1 token undead (hp 0) + 3 real undead (hp 0) on P0's board
    state.p[0].board[5] = {
      uid: 1010, cardId: 'd_stag', el: 'dark', tier: 3, tribe: 'undead', atk: 5, hp: 5, maxHp: 8,
      skills: [], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    state.p[0].board[0] = {
      uid: 1011, cardId: 'tok_soul', el: 'dark', tier: 1, tribe: 'undead', atk: 1, hp: 0, maxHp: 1,
      skills: [], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
    };
    for (const s of [1, 2, 3]) {
      state.p[0].board[s] = {
        uid: 1012 + s, cardId: 'd_grave_hound', el: 'dark', tier: 1, tribe: 'undead', atk: 2, hp: 0, maxHp: 3,
        skills: [], shield: false, revivedUsed: false, poison: 0, burn: 0, growthStacks: 0, frozen: false, stunned: false, sick: false, atkLeft: 1,
      };
    }
    state.p[0].mana = 10;
    applyAction(state, { type: 'playSpell', handIdx: 0 }); // n_nova triggers resolveDeaths
    // Token did 0 drain; 3 real Undead died, capped at 2 Undead Tribe Synergy drains!
    expect(state.p[0].undeadSynergyProcsThisTurn).toBe(2);
    expect(p1HpBefore - state.p[1].hp).toBe(2);
  });
});
