/**
 * Development only: http://localhost:5173/?boss=dragon opens a battle with that boss ready to act,
 * so its arrival, backdrop and attack can be checked without playing up to it.
 * Values: dragon, leviathan, treant, seraph, demon, stag. Never reads or writes the save.
 */
import { STAGES, STARTER_DECK } from '../data/stages';
import type { GameState } from '../types';
import { BattleController } from '../ui/battleView';

const BOSS_CARD: Record<string, string> = {
  dragon: 'f_dragon', leviathan: 'w_leviathan', treant: 'g_treant', seraph: 'l_seraph', demon: 'd_demon',
};

export function openShowcase(root: HTMLElement, boss: string) {
  root.classList.add('in-battle');
  const stage = STAGES[STAGES.length - 1];
  const card = BOSS_CARD[boss];
  const battle = new BattleController(root, {
    playerName: '카인',
    playerMaster: 'kain',
    playerDeck: card ? [card, card, 'f_wolf', 'l_paladin', 'f_fireball', ...STARTER_DECK.slice(0, 19)] : STARTER_DECK,
    enemyName: card ? '견습 기사 레온' : stage.name,
    enemyMaster: stage.masterId,
    enemySprite: card ? 'leon' : undefined,
    enemyDeck: stage.deck,
    enemyHp: 38,
    difficulty: 'normal',
    guardian: card ? undefined : 'stag',
    onFinish: () => ({ rewardGold: 0, firstClearBonus: 0 }),
    onExit: () => location.assign('/'),
  });
  const game = battle as unknown as { state: GameState; render(): void; busy: boolean };
  // Lets layout checks in the browser fill the board directly
  (window as unknown as { __battle: unknown }).__battle = battle;
  if (!card) return;
  const P = game.state.p[0];
  game.state.cur = 0;
  game.busy = false;
  P.mana = P.maxMana = 9;
  P.hand = [card, 'f_wolf', 'f_imp', 'l_paladin', 'f_fireball'];
  game.render();
}
