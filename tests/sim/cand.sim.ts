/** Tries stage changes in memory only. V = JSON {label regex: {ai,hp,hpx,mana,g}}; MIX = share of the player's moves made by the easy AI; COUR = extra player HP */
import { appendFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { baselinePlayer } from './baseline';
import { battleLabel, firstFor, listBattles, setupBattle } from './gateHarness';
import { mulberry, type HeroId } from './simCore';
import { applyAction, newGame } from '../../src/engine/gameEngine';
import { applyTwist } from '../../src/engine/setup';
import { chooseAiAction } from '../../src/ai/aiPlayer';
import { baseId, gradeOf, withGrade } from '../../src/data/grades';
it('cand', () => {
  const E = process.env, V = Object.entries(JSON.parse(E.V ?? '{}')) as [string, any][], N = +(E.N ?? 40), mix = +(E.MIX ?? 0), cour = +(E.COUR ?? 0);
  const set = (E.SET ?? 'world').split(','), re = new RegExp(E.FILTER ?? '.');
  writeFileSync(E.OUT!, '');
  for (const b of listBattles().filter(b => set.includes(b.kind === 'world' ? (b.hard ? 'hard' : 'world') : b.kind) && re.test(battleLabel(b)))) {
    const label = battleLabel(b), ch = Object.assign({}, ...V.filter(([k]) => new RegExp(k).test(label)).map(x => x[1]));
    for (const hero of (E.HERO ?? 'roan,kain,nox,erin,chloe,sera').split(',') as HeroId[]) {
      const pl = baselinePlayer(b, hero); let w = 0, r = 0;
      for (let k = 0; k < N; k++) {
        const s = setupBattle(b, pl), seed = +(E.SEED ?? 900001) + k * 7919, P = s.players as any[];
        const boss = s.isBossStage; if (ch.only === 'gate' && boss || ch.only === 'boss' && !boss) Object.assign(ch, {}); else {
          if (ch.hp) P[1].hp = ch.hp; if (ch.hpx) P[1].hp = Math.round(P[1].hp * ch.hpx); if (ch.mana !== undefined) P[1].manaBonus = ch.mana;
          if (ch.g) P[1].deck = P[1].deck.map((c: string) => withGrade(baseId(c), Math.max(1, gradeOf(c) + ch.g) as any)); if (ch.ai) (s as any).difficulty = ch.ai;
        }
        P[0].equip.bonusHp += cour;
        const { state } = newGame({ players: s.players, seed, first: firstFor(seed), terrain: s.terrain, isBossStage: s.isBossStage }); applyTwist(state, s.twist);
        const rng = mulberry(seed ^ 0x9e3779b9), pick = mulberry(seed ^ 0x1234567); let g = 0;
        while (state.winner === null && g++ < 600) applyAction(state, chooseAiAction(state, state.cur === 0 ? (pick() < mix ? 'easy' : 'normal') : s.difficulty, rng), true);
        if (state.winner === 0) w++; r += state.turnNo;
      }
      appendFileSync(E.OUT!, JSON.stringify({ label, hero, win: (w / N) * 100, boss: setupBattle(b, pl).isBossStage, rounds: r / N / 2 }) + '\n');
    }
  }
});
