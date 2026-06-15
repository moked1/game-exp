/**
 * Central place for every tunable rule in the game.
 *
 * I kept all the "magic numbers" here on purpose: when we extend the game
 * onsite (different hand sizes, new win bonuses, alternate decks...), this is
 * the only file that needs to change. The logic modules read from here rather
 * than hard-coding values.
 */

export const NUMBER_SUITS = ['bamboo', 'circle', 'character'] as const;

export const HONOR_TYPES = [
  'east',
  'south',
  'west',
  'north', // Winds
  'red',
  'green',
  'white', // Dragons
] as const;

export const GAME_CONFIG = {
  /** Tiles drawn per hand. The player bets on the *total* of the next hand. */
  handSize: 3,

  /** Honor tiles (Dragons / Winds) all start here and drift from round to round. */
  honorBaseValue: 5,

  /** A tile value reaching either bound ends the game. */
  tileValueFloor: 0,
  tileValueCeiling: 10,

  /** Number tile ranks (inclusive). Their value is simply their rank. */
  minRank: 1,
  maxRank: 9,

  /** How many of each distinct tile a single deck holds. */
  copiesPerTile: 4,

  /** Game over once the Draw Pile has been emptied this many times. */
  maxDrawPileExhaustions: 3,

  /** Points awarded on a correct bet. The hand's total rewards bigger swings. */
  scoreForWin: (handTotal: number) => handTotal,
} as const;
