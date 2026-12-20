import type { RivalBlow } from '../types';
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

/**
 * Development only: http://localhost:5173/?stage=fire_15&hero=sera opens that gate as the story would,
 * with a starter deck, as if every land before it were cleared. Never reads or writes the save.
 */
export async function openStage(root: HTMLElement, stageId: string, hero: string) {
  const { getStageFor, WORLD_REGIONS } = await import('../data/worldMap');
  const { STARTER_DECK_SPIRIT, STARTER_DECK_UNDEAD } = await import('../data/stages');
  const { withoutLookalikes } = await import('../engine/setup');
  const { resolveMasterEquipBonus } = await import('../data/equipment');
  const id = (hero === 'sera' || hero === 'nox' ? hero : 'kain') as 'kain' | 'sera' | 'nox';
  const deck = id === 'sera' ? STARTER_DECK_SPIRIT : id === 'nox' ? STARTER_DECK_UNDEAD : STARTER_DECK;
  const region = stageId.split('_')[0];
  const cleared = WORLD_REGIONS.flatMap(r => r.stages.map(s => s.id)).filter(s => !s.startsWith(region) || Number(s.split('_')[1]) < Number(stageId.split('_')[1]));
  const st = getStageFor({ clearedStages: cleared } as never, stageId);
  if (!st) return;
  root.classList.add('in-battle');
  const names = { kain: '카인', sera: '세라', nox: '녹스' };
  const battle = new BattleController(root, {
    playerName: names[id],
    playerMaster: id,
    playerDeck: deck,
    playerEquip: resolveMasterEquipBonus({} as never, id),
    enemyName: st.name,
    enemyMaster: st.masterId,
    enemyDeck: withoutLookalikes(st.deck, st.guardian ? undefined : st.sprite),
    enemyHp: st.hp,
    enemyManaBonus: st.manaBonus,
    difficulty: st.difficulty,
    stage: st,
    twist: st.twist,
    rivalBlow: (st as { rivalBlow?: RivalBlow }).rivalBlow,
    terrain: st.terrain,
    isBossStage: st.nodeKind === 'boss' || Boolean(st.guardian),
    guardian: st.guardian,
    enemySprite: st.sprite,
    onFinish: r => ({ rewardGold: 0, firstClearBonus: 0, rewardChoices: r.won ? [...new Set(st.deck)].slice(0, 3) : undefined }),
    onExit: () => location.assign('/'),
  });
  (window as unknown as { __battle: unknown }).__battle = battle;
}
