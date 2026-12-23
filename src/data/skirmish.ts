/** Free duel: how each level plays and pays. One table the screen, the battle and the payout all read. */
export const SKIRMISH_LEVELS = {
  easy: { name: '쉬움', hp: 24, manaBonus: 0, gold: 35 },
  normal: { name: '보통', hp: 28, manaBonus: 0, gold: 55 },
  hard: { name: '어려움', hp: 32, manaBonus: 1, gold: 80 },
} as const;

export type SkirmishLevel = keyof typeof SKIRMISH_LEVELS;

/** The final boss joins the free duel only once the story has beaten it */
export const SKIRMISH_FINALE_STAGE = 'star_5';
