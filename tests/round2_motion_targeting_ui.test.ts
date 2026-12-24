import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STARTER_DECK } from '../src/data/stages';
import {
  applyAction,
  getMasterSkillTargets,
  getUltimateTargets,
  newGame,
} from '../src/engine/gameEngine';
import type { Action, GameState, MasterDef, MasterStyle } from '../src/types';
import { BattleController, getEffectiveBodyScale } from '../src/ui/battleView';

type MasterId = MasterDef['id'];

function createControllerHarness(state: GameState) {
  const executed: Action[] = [];
  const ctrl = Object.create(BattleController.prototype) as any;
  ctrl.state = state;
  ctrl.sel = { kind: 'none' };
  ctrl.busy = false;
  ctrl.denyCell = null;
  ctrl.modalCardId = null;
  ctrl.message = '';
  ctrl.dragEndAt = -1e9;
  ctrl.arriving = new Set<string>();
  ctrl.dying = new Map();
  ctrl.pending = new Map<string, number>();
  ctrl.firstSeen = new Map<number, number>();
  ctrl.shatteredSlots = new Set<string>();
  ctrl.snaredSlots = new Set<string>();
  ctrl.landed = new WeakSet();
  ctrl.vfxPlayed = new WeakSet();
  ctrl.guardian = null;
  ctrl.layoutMode = 'portrait';
  ctrl.px = 2;
  ctrl.origin = { x: 40, y: 120 };
  ctrl.faceOff = { x: 0, y: 0, dx: 80, dy: 22, cx: 62, cy: 23 };
  ctrl.shellSize = { w: 390, h: 844 };
  ctrl.prevSelectedHandIdx = -1;
  ctrl.handRenderGen = 1;
  ctrl.cardDraggingIdx = -1;
  ctrl.cardDropOrigin = null;
  ctrl.cfg = {
    playerName: 'Player',
    playerMaster: state.p[0].masterId,
    playerStyle: state.p[0].masterStyle,
    playerDeck: STARTER_DECK,
    enemyName: 'Enemy',
    enemyMaster: state.p[1].masterId,
    enemyDeck: STARTER_DECK,
    difficulty: 'normal',
  };
  ctrl.render = () => {};
  ctrl.executePlayerAction = (action: Action) => {
    executed.push(action);
  };
  return { ctrl, executed };
}

function seedBoardForSkillTests(masterId: MasterId, style: MasterStyle): GameState {
  const { state } = newGame({
    players: [
      { name: 'Player', masterId, masterStyle: style, deck: STARTER_DECK, noShuffle: true },
      { name: 'Enemy', masterId: 'kain', deck: STARTER_DECK, noShuffle: true },
    ],
    seed: 42,
    first: 0,
  });
  state.p[0].mana = 10;
  state.p[0].hp = 20;
  state.p[0].ultCharge = 100;

  // Summon a friendly Lv.1 wolf on slot 0
  state.p[0].hand[0] = 'f_wolf';
  applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [] });
  state.p[0].mana = 10;

  // Place enemy creatures on front slot 0 and back slot 5 (master is on slot 4)
  state.cur = 1;
  state.p[1].mana = 10;
  state.p[1].hand[0] = 'f_wolf';
  state.p[1].hand[1] = 'w_slime';
  applyAction(state, { type: 'playCreature', handIdx: 0, slot: 0, sacrifices: [] });
  applyAction(state, { type: 'playCreature', handIdx: 0, slot: 5, sacrifices: [] });
  state.cur = 0;
  state.p[0].mana = 10;
  state.p[0].skillUsed = false;
  state.p[0].ultUsed = false;
  state.p[0].ultCharge = 100;
  return state;
}

describe('Round 2 Motion, Hero Targeting, VFX & Responsive UI', () => {
  const prevDoc = (globalThis as any).document;
  const prevWin = (globalThis as any).window;

  beforeEach(() => {
    (globalThis as any).document = { hidden: true };
    (globalThis as any).window = {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
      getComputedStyle: () => ({ scale: '1' }),
    };
  });

  afterEach(() => {
    (globalThis as any).document = prevDoc;
    (globalThis as any).window = prevWin;
  });

  it('matches engine valid targets 100% across all 6 heroes x Style A/B and never falsely lights dia-summon', () => {
    const heroes: MasterId[] = ['kain', 'sera', 'nox', 'roan', 'erin', 'chloe'];
    const styles: MasterStyle[] = ['A', 'B'];

    for (const hero of heroes) {
      for (const style of styles) {
        const st = seedBoardForSkillTests(hero, style);
        const { ctrl } = createControllerHarness(st);
        ctrl.sel = { kind: 'masterSkill' };

        const engineTargets = getMasterSkillTargets(st, 0).filter(
          (t): t is { side: 0 | 1; slot: number } => t !== null
        );
        expect(engineTargets.length).toBeGreaterThan(0);

        for (const side of [0, 1] as const) {
          for (let slot = 0; slot < 6; slot++) {
            const expected = engineTargets.some(t => t.side === side && t.slot === slot);
            expect(ctrl.isValidSkillHighlightCell(side, slot)).toBe(expected);

            const html: string = ctrl.renderIsoCell(side, slot);
            const hasTgtHit = html.includes('tgt-hit');
            expect(hasTgtHit).toBe(expected);

            // Empty friendly slots must ONLY get dia-summon for Nox Style A
            const isEmptyFriendly = side === 0 && !st.p[0].board[slot] && slot !== st.p[0].masterSlot;
            if (isEmptyFriendly) {
              if (hero === 'nox' && style === 'A') {
                expect(html).toContain('dia-summon');
              } else {
                expect(html).not.toContain('dia-summon');
              }
            }

            // Friendly occupied buff targets (Roan A, Sera A, Erin A) use dia-ally, never dia-summon
            const isOccupiedFriendly = side === 0 && (Boolean(st.p[0].board[slot]) || slot === st.p[0].masterSlot);
            if (isOccupiedFriendly && expected) {
              expect(html).toContain('dia-ally');
              expect(html).not.toContain('dia-summon');
            }
          }
        }
      }
    }
  });

  it('prioritizes Roan 전술 재정비 and Chloe 빙결 역류진 clicks over unit selection and card detail modal', () => {
    // 1. Roan Style A (전술 재정비): clicking Roan or friendly wolf casts masterSkill instead of unit selection
    const roanSt = seedBoardForSkillTests('roan', 'A');
    const roanH = createControllerHarness(roanSt);
    roanH.ctrl.sel = { kind: 'masterSkill' };

    roanH.ctrl.handleCellClick(0, 0); // Friendly wolf
    expect(roanH.executed).toEqual([{ type: 'masterSkill', target: { side: 0, slot: 0 } }]);
    expect(roanH.ctrl.sel.kind).not.toBe('unit');

    roanH.executed.length = 0;
    roanH.ctrl.sel = { kind: 'masterSkill' };
    roanH.ctrl.handleCellClick(0, roanSt.p[0].masterSlot); // Roan himself
    expect(roanH.executed).toEqual([{ type: 'masterSkill', target: { side: 0, slot: roanSt.p[0].masterSlot } }]);
    expect(roanH.ctrl.sel.kind).not.toBe('unit');

    // Clicking an invalid enemy creature while Roan Style A is active keeps masterSkill and never opens modalCardId
    roanH.executed.length = 0;
    roanH.ctrl.sel = { kind: 'masterSkill' };
    roanH.ctrl.handleCellClick(1, 0);
    expect(roanH.executed).toHaveLength(0);
    expect(roanH.ctrl.modalCardId).toBeNull();
    expect(roanH.ctrl.sel.kind).toBe('masterSkill');

    // 2. Chloe Style A (빙결 역류진): clicking an enemy creature casts masterSkill instead of opening enemy card modal
    const chloeSt = seedBoardForSkillTests('chloe', 'A');
    const chloeH = createControllerHarness(chloeSt);
    chloeH.ctrl.sel = { kind: 'masterSkill' };

    chloeH.ctrl.handleCellClick(1, 0); // Enemy creature at slot 0
    expect(chloeH.executed).toEqual([{ type: 'masterSkill', target: { side: 1, slot: 0 } }]);
    expect(chloeH.ctrl.modalCardId).toBeNull();

    // Clicking enemy Master (invalid for Chloe Style A) or friendly wolf keeps masterSkill and never hijacks selection
    chloeH.executed.length = 0;
    chloeH.ctrl.sel = { kind: 'masterSkill' };
    chloeH.ctrl.handleCellClick(1, chloeSt.p[1].masterSlot);
    expect(chloeH.executed).toHaveLength(0);
    expect(chloeH.ctrl.sel.kind).toBe('masterSkill');

    chloeH.ctrl.handleCellClick(0, 0);
    expect(chloeH.executed).toHaveLength(0);
    expect(chloeH.ctrl.sel.kind).toBe('masterSkill');
  });

  it('handles Kain targeted masterUltimate column highlights & click priority, plus instant ultimates for the other 5 heroes', () => {
    const kainSt = seedBoardForSkillTests('kain', 'A');
    const kainH = createControllerHarness(kainSt);
    kainH.ctrl.sel = { kind: 'masterUltimate' };

    // Enemy has unit at col 0 (slot 0), Master at col 1 (slot 4), unit at col 2 (slot 5)
    // Empty enemy slot 2 (front of col 2) must NOT highlight as a unit target, while slot 5 DOES highlight
    expect(kainH.ctrl.isValidUltHighlightCell(1, 0)).toBe(true);
    expect(kainH.ctrl.isValidUltHighlightCell(1, 2)).toBe(false);
    expect(kainH.ctrl.isValidUltHighlightCell(1, 5)).toBe(true);
    expect(kainH.ctrl.isValidUltHighlightCell(0, 0)).toBe(false);

    // Clicking friendly unit while Kain ultimate is active never hijacks into unit move/attack
    kainH.ctrl.handleCellClick(0, 0);
    expect(kainH.executed).toHaveLength(0);
    expect(kainH.ctrl.sel.kind).toBe('masterUltimate');

    // Clicking enemy creature in col 2 resolves to col 2's ultimate target
    kainH.ctrl.handleCellClick(1, 5);
    expect(kainH.executed).toEqual([{ type: 'masterUltimate', target: { side: 1, slot: 5 } }]);

    for (const hero of ['sera', 'nox', 'roan', 'erin', 'chloe'] as MasterId[]) {
      const st = seedBoardForSkillTests(hero, 'A');
      const tgts = getUltimateTargets(st, 0);
      expect(tgts.length).toBe(1);
    }
  });

  it('computes getEffectiveBodyScale accurately and eliminates duplicate .pk-tag strip in hand cards', () => {
    const prevWin = (globalThis as any).window;
    try {
      let mockScale = '1.38';
      (globalThis as any).window = {
        getComputedStyle: () => ({ scale: mockScale }),
      };
      const fakeEl = {} as HTMLElement;
      expect(getEffectiveBodyScale(fakeEl)).toBeCloseTo(1.38, 3);
      mockScale = '0.74';
      expect(getEffectiveBodyScale(fakeEl)).toBeCloseTo(0.74, 3);
      mockScale = 'none';
      expect(getEffectiveBodyScale(fakeEl)).toBe(1);
      expect(getEffectiveBodyScale(null)).toBe(1);
    } finally {
      (globalThis as any).window = prevWin;
    }

    const st = seedBoardForSkillTests('kain', 'A');
    const { ctrl } = createControllerHarness(st);
    const cardHtml: string = ctrl.renderPeekHandCard(st.p[0].hand[0], 0, null);
    expect(cardHtml).toContain('peek-card');
    expect(cardHtml).toContain('tcg-name');
    expect(cardHtml).not.toContain('pk-tag');
  });

  it('enforces CSS, 3D tilt unification, and motion gallery native gear preset contracts', () => {
    const battleCss = readFileSync(resolve(process.cwd(), 'src/styles/battle.css'), 'utf8');
    const mainCss = readFileSync(resolve(process.cwd(), 'src/styles/main.css'), 'utf8');
    const screensTs = readFileSync(resolve(process.cwd(), 'src/ui/screens.ts'), 'utf8');
    const cardTiltTs = readFileSync(resolve(process.cwd(), 'src/ui/cardTilt.ts'), 'utf8');
    const showcaseTs = readFileSync(resolve(process.cwd(), 'src/dev/showcase.ts'), 'utf8');

    // Status overlay opacities & dark-mirror rival HUD portrait
    expect(battleCss).toMatch(/\.shield-dome\s*\{[^}]*opacity:\s*0\.76/);
    expect(battleCss).toMatch(/\.st-ice\s*\{[^}]*opacity:\s*0\.85/);
    expect(battleCss).toMatch(/\.st-burn\s*\{[^}]*opacity:\s*0\.88/);
    expect(battleCss).toContain('.bt-foe.is-rival-mirror');
    expect(battleCss).toContain('.scm-battle.is-card-dragging .bt-dock');
    expect(battleCss).not.toContain('moveIdle 1.15s step-end infinite alternate');

    // Mobile 390x844 gear-room 3-col grid & minmax(0, 1fr) dock
    expect(mainCss).toMatch(/\.hp-dock\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    expect(mainCss).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');

    // Dead bindHoloTilt removed; cardTilt uses 11deg showcase / 7deg battle + touchmove
    expect(screensTs).not.toContain('bindHoloTilt');
    expect(cardTiltTs).toContain('SHOWCASE_MAX_TILT_DEG = 11');
    expect(cardTiltTs).toContain('BATTLE_MAX_TILT_DEG = 7');
    expect(cardTiltTs).toContain("addEventListener('touchmove'");

    // Motion gallery defaults each hero to native element gear set
    expect(showcaseTs).toContain('NATIVE_HERO_GEAR');
    expect(showcaseTs).toContain('customGearPresetIdx: number | null = null');
  });

  it('Round 3: resolves front-row small unit clicks ahead of back-row hero across portrait and desktop geometries', () => {
    const st = seedBoardForSkillTests('erin', 'A');
    // Place front-row Wisp on slot 1 directly ahead of back-row Erin on masterSlot (slot 4), plus slot 0 ahead of slot 4 in desktop
    st.p[0].hand[0] = 'l_wisp';
    applyAction(st, { type: 'playCreature', handIdx: 0, slot: 1, sacrifices: [] });

    const { ctrl } = createControllerHarness(st);
    ctrl.battleShell = {
      getBoundingClientRect: () => ({ left: 0, top: 0, width: ctrl.shellSize.w, height: ctrl.shellSize.h }),
    };

    // 1. Portrait geometry (390x844): slot 4 (Erin) is below-left of slot 1 (Wisp)
    ctrl.layoutMode = 'portrait';
    ctrl.shellSize = { w: 390, h: 844 };
    ctrl.px = 1.75;
    ctrl.origin = { x: 40, y: 260 };

    const wispTile = ctrl.isoPos(0, 1);
    const wispX = (wispTile.x / 100) * 390;
    const wispY = (wispTile.y / 100) * 844;
    // Even if DOM rawSlot reported back-row Erin (slot 4), clicking Wisp's tile center or sprite body resolves to slot 1!
    expect(ctrl.resolveBoardSlotAtPoint(0, 4, wispX, wispY)).toBe(1);
    expect(ctrl.resolveBoardSlotAtPoint(0, 4, wispX, wispY - 14 * ctrl.px)).toBe(1);

    const erinTile = ctrl.isoPos(0, 4);
    const erinX = (erinTile.x / 100) * 390;
    const erinY = (erinTile.y / 100) * 844;
    expect(ctrl.resolveBoardSlotAtPoint(0, 4, erinX, erinY - 12 * ctrl.px)).toBe(4);

    // 2. Desktop geometry (827x800): slot 4 (Erin) is below-left of slot 0 (front wolf)
    ctrl.layoutMode = 'desktop';
    ctrl.shellSize = { w: 827, h: 800 };
    ctrl.px = 1.875;
    ctrl.faceOff = { x: 51, y: 205, dx: 65.5, dy: 20, cx: 50.8, cy: 21 };

    const front0 = ctrl.isoPos(0, 0);
    const f0x = (front0.x / 100) * 827;
    const f0y = (front0.y / 100) * 800;
    expect(ctrl.resolveBoardSlotAtPoint(0, 4, f0x, f0y)).toBe(0);
    expect(ctrl.resolveBoardSlotAtPoint(0, 4, f0x, f0y - 15 * ctrl.px)).toBe(0);
  });

  it('Round 3: prevents Chloe ultimate pre-action choreography from firing shatters or numbers on empty post-swap tiles', async () => {
    const st = seedBoardForSkillTests('chloe', 'A');
    // Enemy has unit ONLY at front slot 0 (back slot 3 is empty; enemy master is at slot 4; clear slot 5)
    st.p[1].board[5] = null;
    st.p[1].board[0]!.hp = 6;
    st.p[1].board[0]!.maxHp = 6;
    expect(st.p[1].board[0]).not.toBeNull();
    expect(st.p[1].board[3]).toBeNull();

    const before = structuredClone(st);
    const events = applyAction(st, { type: 'masterUltimate', target: { side: 0, slot: st.p[0].masterSlot } }, true);
    // Engine swapped enemy wolf from slot 0 -> slot 3 and logged dmg/freeze on post-swap slot 3
    expect(st.p[1].board[0]).toBeNull();
    expect(st.p[1].board[3]).not.toBeNull();
    expect(events.some(e => e.kind === 'dmg' && e.side === 1 && e.slot === 3)).toBe(true);

    const { ctrl } = createControllerHarness(before);
    ctrl.fastMode = true;
    const shatteredAt: { x: number; y: number }[] = [];
    const hitAnimatedSlots: number[] = [];
    const landedCalls: number[] = [];
    ctrl.vfx = {
      syncSize: () => {},
      spawnCastCircle: () => {},
      spawnDetailedProjectile: async () => {},
      spawnIceShatter: (x: number, y: number) => shatteredAt.push({ x, y }),
    };
    ctrl.camera = () => {};
    ctrl.masterCast = async () => {};
    ctrl.triggerShake = () => {};
    ctrl.hitStop = async () => {};
    ctrl.playBodyAnim = (_side: 0 | 1, slot: number, cls: string) => {
      if (cls === 'anim-hit') hitAnimatedSlots.push(slot);
    };
    ctrl.landHits = () => {
      landedCalls.push(1);
    };

    await ctrl.playPreActionChoreography(
      { type: 'masterUltimate', target: { side: 0, slot: before.p[0].masterSlot } },
      before,
      events
    );

    const preSwapPos0 = ctrl.isoPos(1, 0);
    expect(hitAnimatedSlots).toEqual([0]);
    expect(shatteredAt).toHaveLength(1);
    expect(shatteredAt[0].x).toBeCloseTo(preSwapPos0.x, 4);
    expect(shatteredAt[0].y).toBeCloseTo(preSwapPos0.y, 4);
    // Post-swap dmg events must NOT be landed on pre-swap DOM (where slot 3 is empty)
    expect(landedCalls).toHaveLength(0);
  });

  it('Round 3: routes enemy debuffs, spore mines, and royal swap buffs to thematic VFX instead of green spawnHeal', async () => {
    const st = seedBoardForSkillTests('nox', 'B');
    const { ctrl } = createControllerHarness(st);
    const heals: number[] = [];
    const darkCircles: number[] = [];
    const roots: number[] = [];
    const wards: string[] = [];
    const callouts: { text: string; tone: string }[] = [];

    ctrl.vfx = {
      syncSize: () => {},
      spawnHeal: () => heals.push(1),
      spawnCastCircle: (_x: number, _y: number, el: string) => {
        if (el === 'dark') darkCircles.push(1);
      },
      spawnRootSnare: () => roots.push(1),
      spawnWardCrest: (_x: number, _y: number, el: string) => wards.push(el),
    };
    ctrl.showTacticalCallout = (_side: 0 | 1, _slot: number, text: string, tone: string) => {
      callouts.push({ text, tone });
    };
    ctrl.showFloat = () => {};

    await ctrl.handleEvents([
      { kind: 'buff', side: 1, slot: 0, text: 'ATK -1 갈취' },
      { kind: 'buff', side: 1, slot: 2, text: '가시포자 매설' },
      { kind: 'buff', side: 0, slot: 0, text: '왕의 교대: 돌격!' },
    ]);

    expect(heals).toHaveLength(0);
    expect(darkCircles).toHaveLength(1);
    expect(roots).toHaveLength(1);
    expect(wards).toEqual(['light']);
    expect(callouts).toEqual([
      { text: '공격력 -1 갈취', tone: 'undead' },
      { text: '포자덫 매설!', tone: 'forest' },
      { text: '왕의 교대: 돌격!', tone: 'light' },
    ]);
  });

  it('Round 3: supports Lv.3 drag-drop first-sacrifice transition, Sera Style B donor ward discharge & column highlight, and hero-aware ult hints', async () => {
    // 1. Lv.3 creature drag-drop onto 3 Lv.1 sacrifices (balance stage 3: a boss card needs three; a Lv.2 counts two)
    const st = seedBoardForSkillTests('kain', 'A');
    // Put Lv.1 creatures on friendly slots 1 and 2, and a Lv.3 dragon in hand[0] with exact cost mana (no soul-summon surplus)
    st.p[0].hand[0] = 'l_wisp';
    applyAction(st, { type: 'playCreature', handIdx: 0, slot: 1, sacrifices: [] });
    st.p[0].hand[0] = 'l_wisp';
    applyAction(st, { type: 'playCreature', handIdx: 0, slot: 2, sacrifices: [] });
    st.p[0].hand[0] = 'f_dragon';
    st.p[0].mana = 6; // f_dragon cost is 6; soulSummonExtra(3) needs +6 = 12, so 3 sacrifices are required

    const { ctrl } = createControllerHarness(st);
    const firstDrop = ctrl.resolveCreatureCardDropSlot(0, 0);
    expect(firstDrop).toEqual({ kind: 'sac1', slot: 0 });

    ctrl.applyFirstSacrificeDrop(0, 0);
    expect(ctrl.sel).toEqual({ kind: 'hand', handIdx: 0, sacPicked: [0] });
    expect(ctrl.message).toBe('제물 1 / 3 · 내 생물 칸을 더 눌러요 (Lv.1 둘이나 Lv.2 하나)');

    expect(ctrl.resolveCreatureCardDropSlot(0, 1)).toEqual({ kind: 'sac1', slot: 1 });
    ctrl.applyFirstSacrificeDrop(0, 1);
    expect(ctrl.sel).toEqual({ kind: 'hand', handIdx: 0, sacPicked: [0, 1] });
    expect(ctrl.message).toBe('제물 2 / 3 · 내 Lv.1 생물 칸을 하나 더 눌러요. 마지막으로 고른 칸에 나타나요');

    const thirdDrop = ctrl.resolveCreatureCardDropSlot(0, 2);
    expect(thirdDrop).toEqual({
      kind: 'play',
      action: { type: 'playCreature', handIdx: 0, slot: 2, sacrifices: [0, 1, 2] },
    });

    // 2. Sera Style B occupied column highlight consistency & donor shield discharge VFX
    const seraSt = seedBoardForSkillTests('sera', 'B');
    // Give friendly wolf at slot 0 a shield, and occupy BOTH front (slot 0) and back (slot 3) in enemy col 0
    seraSt.p[0].board[0]!.shield = true;
    seraSt.cur = 1;
    seraSt.p[1].mana = 10;
    seraSt.p[1].hand[0] = 'l_wisp';
    applyAction(seraSt, { type: 'playCreature', handIdx: 0, slot: 3, sacrifices: [] });
    seraSt.cur = 0;

    const seraH = createControllerHarness(seraSt);
    seraH.ctrl.sel = { kind: 'masterSkill' };
    expect(seraH.ctrl.isValidSkillHighlightCell(1, 0)).toBe(true);
    expect(seraH.ctrl.isValidSkillHighlightCell(1, 3)).toBe(true);
    expect(seraH.ctrl.resolveSkillTarget(1, 3)).toEqual({ side: 1, slot: 0 });

    const wardPositions: { x: number; y: number }[] = [];
    seraH.ctrl.fastMode = true;
    seraH.ctrl.vfx = {
      syncSize: () => {},
      spawnCastCircle: () => {},
      spawnWardCrest: (x: number, y: number) => wardPositions.push({ x, y }),
      spawnDetailedProjectile: async () => {},
    };
    seraH.ctrl.getCellEl = () => null;
    seraH.ctrl.masterCast = async () => {};
    seraH.ctrl.playBodyAnim = () => {};
    seraH.ctrl.landHits = () => {};

    const beforeSera = structuredClone(seraSt);
    const seraEvs = applyAction(seraSt, { type: 'masterSkill', target: { side: 1, slot: 0 } }, true);
    await seraH.ctrl.playPreActionChoreography(
      { type: 'masterSkill', target: { side: 1, slot: 0 } },
      beforeSera,
      seraEvs
    );
    const donorPos = seraH.ctrl.isoPos(0, 0);
    expect(wardPositions.some(p => Math.abs(p.x - donorPos.x) < 1e-4 && Math.abs(p.y - donorPos.y) < 1e-4)).toBe(true);

    // 3. Hero-aware invalid ultimate target hint (never hardcoded to Kain's column hint for other heroes)
    const noxSt = seedBoardForSkillTests('nox', 'A');
    // Fill all friendly slots so Nox's ultimate has 0 valid targets
    for (let s = 0; s < 6; s++) {
      if (s !== noxSt.p[0].masterSlot && !noxSt.p[0].board[s]) {
        noxSt.p[0].board[s] = structuredClone(noxSt.p[0].board[0]);
      }
    }
    const noxH = createControllerHarness(noxSt);
    noxH.ctrl.sel = { kind: 'masterUltimate' };
    noxH.ctrl.handleCellClick(1, 0);
    expect(noxH.ctrl.message).toContain('망령 군단');
    expect(noxH.ctrl.message).not.toContain('세로줄');
  });

  it('Round 3: enforces responsive cqw/layout, --rest-y lift, relative asset URLs, feathered summon beam, and showcase full-width contracts', () => {
    const battleCss = readFileSync(resolve(process.cwd(), 'src/styles/battle.css'), 'utf8');
    const mainCss = readFileSync(resolve(process.cwd(), 'src/styles/main.css'), 'utf8');
    const battleViewTs = readFileSync(resolve(process.cwd(), 'src/ui/battleView.ts'), 'utf8');
    const fxSpritesTs = readFileSync(resolve(process.cwd(), 'src/ui/fxSprites.ts'), 'utf8');
    const screensTs = readFileSync(resolve(process.cwd(), 'src/ui/screens.ts'), 'utf8');
    const vnPlayerTs = readFileSync(resolve(process.cwd(), 'src/ui/vnPlayer.ts'), 'utf8');
    const pixelVfxTs = readFileSync(resolve(process.cwd(), 'src/ui/pixelVfx.ts'), 'utf8');
    const showcaseTs = readFileSync(resolve(process.cwd(), 'src/dev/showcase.ts'), 'utf8');

    // 1. Unconditional #app.in-battle max-width: none + container-type: inline-size + 100cqw hand sizing
    expect(mainCss).toMatch(/#app\.in-battle[\s\S]*?\{\s*max-width:\s*none;\s*\}/);
    expect(mainCss).toContain('@media (max-width: 859px), (orientation: portrait)');
    expect(mainCss).not.toContain('.face-erin img');
    expect(mainCss).not.toContain('.face-chloe img');

    expect(battleCss).toContain('container-type: inline-size;');
    expect(battleCss).toContain('width: clamp(270px, 27cqw, 350px)');
    expect(battleCss).not.toContain('translateY(calc(var(--fan-y, 0px)');
    expect(battleCss).toContain('translateY(calc(var(--rest-y, 0px) - 18px))');
    expect(battleCss).toContain('translateY(calc(var(--rest-y, 0px) - 11px))');
    expect(battleCss).toMatch(/\.tag-lead\s*\{\s*display:\s*none;\s*\}/);
    expect(battleCss).toContain('.bt-vs section:nth-child(2).is-rival-mirror');

    // 2. Relative ./assets/ URLs across JS templates
    expect(fxSpritesTs).not.toContain("url('/assets/");
    expect(battleViewTs).not.toContain("url('/assets/");
    expect(screensTs).not.toContain("url('/assets/");
    expect(vnPlayerTs).not.toContain("url('/assets/");

    // 3. Feathered summon beam bottom base & showcase metadata/full-width
    expect(pixelVfxTs).toContain('baseDepth');
    expect(pixelVfxTs).toContain('ringSteps');
    expect(showcaseTs).toContain("id: 'kain', name: '적염의 검사 카인', sub: '주인공 · 160×96 32프레임");
    expect(showcaseTs).toContain('.dg-motion-layout { width: 100%;');
    expect(showcaseTs).toContain('.dg-unit-grid { width: 100%;');
  });
});
