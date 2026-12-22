import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getCard } from '../src/data/cards';
import {
  claimCollectionMilestone,
  COLLECTION_MILESTONES,
  getCollectionProgress,
  getMilestoneProgressValue,
  milestoneGoalLabel,
} from '../src/data/crafting';
import { createDefaultSave, isCardDiscovered, normalizeLoadedSave } from '../src/state/storage';
import { backTarget, PAUSED_SCREEN } from '../src/ui/back';
import { cardSourcePlaces, cardSourceShort, renderMysteryCardModalHtml } from '../src/ui/cardHtml';

function stubStorage() {
  const data = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

/**
 * A page small enough to hold in a test: elements with a tag, classes and attributes, and a matcher for
 * the selector forms back.ts uses (lists, descendants, tag, .class, [attr], [attr="v"], :not(...)).
 */
interface El {
  tag: string;
  cls: string[];
  attrs: Record<string, string>;
  parent: El | null;
  kids: El[];
  contains(other: El): boolean;
  getClientRects(): unknown[];
}
function el(tag: string, cls: string[] = [], attrs: Record<string, string> = {}, kids: El[] = []): El {
  const me: El = {
    tag,
    cls,
    attrs,
    parent: null,
    kids,
    contains(other) {
      for (let at: El | null = other; at; at = at.parent) if (at === me) return true;
      return false;
    },
    getClientRects: () => [{}],
  };
  kids.forEach(k => (k.parent = me));
  return me;
}
function compound(e: El, part: string): boolean {
  let rest = part;
  const tag = /^[a-z]+/.exec(rest)?.[0];
  if (tag) {
    if (e.tag !== tag) return false;
    rest = rest.slice(tag.length);
  }
  while (rest) {
    let m: RegExpExecArray | null;
    if ((m = /^\.([\w-]+)/.exec(rest))) {
      if (!e.cls.includes(m[1])) return false;
    } else if ((m = /^\[([\w-]+)(?:="([^"]*)")?\]/.exec(rest))) {
      if (!(m[1] in e.attrs) || (m[2] !== undefined && e.attrs[m[1]] !== m[2])) return false;
    } else if ((m = /^:not\(([^)]*)\)/.exec(rest))) {
      if (m[1].split(',').some(p => compound(e, p.trim()))) return false;
    } else throw new Error(`selector part not handled: ${rest}`);
    rest = rest.slice(m[0].length);
  }
  return true;
}
function matches(e: El, sel: string): boolean {
  return splitList(sel).some(one => {
    const parts = one.trim().split(/\s+(?![^(]*\))/);
    if (!compound(e, parts[parts.length - 1])) return false;
    let at = e.parent;
    for (let i = parts.length - 2; i >= 0; i--) {
      while (at && !compound(at, parts[i])) at = at.parent;
      if (!at) return false;
      at = at.parent;
    }
    return true;
  });
}
function splitList(sel: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of sel) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  return [...out, cur];
}
function usePage(root: El) {
  const all: El[] = [];
  const walk = (e: El) => {
    all.push(e);
    e.kids.forEach(walk);
  };
  walk(root);
  (globalThis as { document?: unknown }).document = {
    querySelector: (s: string) => all.find(e => matches(e, s)) ?? null,
    querySelectorAll: (s: string) => all.filter(e => matches(e, s)),
    createElement: (tag: string) => el(tag),
  };
}
const home = () => el('button', ['hp-link'], { 'data-nav': 'home' });

describe('codex: back on every page', () => {
  afterEach(() => {
    delete (globalThis as { document?: unknown }).document;
  });

  it('the rewards page goes home: nothing on it pauses the screen', () => {
    const btn = home();
    usePage(el('div', ['app'], {}, [el('div', ['screen', 'deck-screen', 'codex-screen'], {}, [btn, el('p', ['cx-rsum'])])]));
    expect(backTarget()).toBe(btn);
  });

  it('a part of a screen made inert never stops back: only a whole screen does', () => {
    const btn = home();
    usePage(el('div', ['app'], {}, [el('div', ['screen', 'codex-screen'], {}, [btn, el('div', ['cx-filter'], { inert: '' })])]));
    expect(backTarget()).toBe(btn);
    // Craft pauses its whole screen while the cards fly together: back waits
    usePage(el('div', ['app'], {}, [el('div', ['screen', 'cf-screen'], { inert: '' }, [home()])]));
    expect((backTarget() as unknown as El).tag).toBe('i');
    expect(PAUSED_SCREEN).toContain('.screen');
  });

  it('a reward reveal on the rewards page closes first', () => {
    const close = el('button', ['hp-go'], { 'data-close-craft-reveal': '1' });
    usePage(
      el('div', ['app'], {}, [
        el('div', ['screen', 'codex-screen'], { inert: '', 'data-modal-inert': '' }, [home()]),
        el('div', ['modal-backdrop'], { role: 'dialog', 'aria-modal': 'true' }, [close]),
      ])
    );
    expect(backTarget()).toBe(close);
  });

  it('the search row closes before the codex is left', () => {
    const close = el('button', [], { 'data-act': 'closeCodexFind' });
    usePage(el('div', ['app'], {}, [el('div', ['screen', 'codex-screen'], {}, [home(), el('form', ['cx-find'], {}, [close])])]));
    expect(backTarget()).toBe(close);
  });

  it('back from a trip the codex offered lands in the codex', () => {
    const link = el('button', ['cf-backlink'], { 'data-nav': 'collection' });
    usePage(el('div', ['app'], {}, [el('div', ['screen', 'sm-screen'], {}, [home()]), link]));
    expect(backTarget()).toBe(link);
  });
});

describe('codex: rewards and found cards', () => {
  beforeEach(() => stubStorage());
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it('a reward is paid once, whether taken alone or with the rest', () => {
    const save = createDefaultSave();
    const ready = () => {
      const prog = getCollectionProgress(save);
      const done = new Set(save.claimedMilestones ?? []);
      return COLLECTION_MILESTONES.filter(ms => !done.has(ms.id) && getMilestoneProgressValue(ms, prog) >= ms.target).map(ms => ms.id);
    };
    expect(ready()).toContain('ms_15');
    const gold = save.gold;
    expect(claimCollectionMilestone(save, 'ms_15').ok).toBe(true);
    // "모두 받기" right after: the one already taken is not paid again
    for (const id of ['ms_15', ...ready()]) claimCollectionMilestone(save, id);
    expect(save.claimedMilestones!.filter(id => id === 'ms_15')).toHaveLength(1);
    expect(save.gold).toBe(gold + COLLECTION_MILESTONES.find(ms => ms.id === 'ms_15')!.rewardGold);
    expect(claimCollectionMilestone(save, 'ms_15').ok).toBe(false);
  });

  it('a card sold down to none stays found, and the count stays with it', () => {
    const save = createDefaultSave();
    const id = Object.keys(save.collection).find(k => save.collection[k] > 0)!;
    const before = getCollectionProgress(save).uniqueSpecies;
    for (const k of Object.keys(save.collection)) if (k.split('~')[0] === id.split('~')[0]) save.collection[k] = 0;
    expect(isCardDiscovered(save, id)).toBe(true);
    expect(getCollectionProgress(save).uniqueSpecies).toBe(before);
    const loaded = normalizeLoadedSave(JSON.parse(JSON.stringify(save)));
    expect(isCardDiscovered(loaded, id)).toBe(true);
    expect(getCollectionProgress(loaded).uniqueSpecies).toBe(before);
  });

  it('the seen list lives in the save: unknown ids and repeats drop on load, a new save has none', () => {
    expect(createDefaultSave().codexSeen).toBeUndefined();
    const save = createDefaultSave();
    const loaded = normalizeLoadedSave({ ...JSON.parse(JSON.stringify(save)), codexSeen: ['f_imp', 'f_imp~3', 'nope', 7] });
    expect(loaded.codexSeen).toEqual(['f_imp']);
    expect(normalizeLoadedSave(JSON.parse(JSON.stringify(save))).codexSeen).toBeUndefined();
  });

  it('claimed rewards load without repeats', () => {
    const save = createDefaultSave();
    const loaded = normalizeLoadedSave({ ...JSON.parse(JSON.stringify(save)), claimedMilestones: ['ms_15', 'ms_15'] });
    expect(loaded.claimedMilestones).toEqual(['ms_15']);
  });
});

describe('codex: where an unfound card turns up', () => {
  it('the sea stag is only at the story end; legends name a boss when one gives them', () => {
    expect(cardSourcePlaces(getCard('d_stag'))).toEqual(['이야기 끝']);
    expect(cardSourceShort(getCard('d_stag'))).toBe('이야기 끝');
    expect(cardSourceShort(getCard('f_dragon'))).toBe('보스·소환·조합');
    expect(cardSourceShort(getCard('f_surt'))).toBe('소환·조합');
    expect(cardSourceShort(getCard('n_captain'))).toBe('모든 지역');
    expect(cardSourceShort(getCard('f_imp'))).toBe('용암 화구');
  });

  it('a reward card names its goal as the reward list does', () => {
    const ms = COLLECTION_MILESTONES.find(m => m.id === 'ms_15')!;
    expect(milestoneGoalLabel(ms)).toBe('카드 15종');
    expect(renderMysteryCardModalHtml(getCard('f_mage'), 7)).toContain('도감 보상 「카드 15종」');
    expect(milestoneGoalLabel(COLLECTION_MILESTONES.find(m => m.kind === 'rarePlus')!)).toBe('희귀 이상 카드 12장');
  });

  it('summon and craft still shut say when they open', () => {
    const html = renderMysteryCardModalHtml(getCard('f_imp'), 1, false, { shop: '3관문 후', craft: '4관문 후' });
    expect(html).toContain('소환하러 가기, 3관문 후 열림');
    expect(html).toContain('조합하기, 4관문 후 열림');
    expect(renderMysteryCardModalHtml(getCard('n_captain'), 110, true)).toContain('월드맵 가기');
  });
});
