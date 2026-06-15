/**
 * Shared types for the game domain.
 *
 * The whole engine is built around plain data + pure functions, so these
 * types describe everything the UI ever needs to render.
 */

import type { NUMBER_SUITS, HONOR_TYPES } from './config';

export type NumberSuit = (typeof NUMBER_SUITS)[number];
export type HonorType = (typeof HONOR_TYPES)[number];

/** A numbered tile. Its value is always its rank, so it never scales. */
export interface NumberTile {
  id: string;
  kind: 'number';
  suit: NumberSuit;
  rank: number; // 1..9
}

/** A Dragon or Wind. Its value lives in `honorValues`, not on the tile. */
export interface HonorTile {
  id: string;
  kind: 'honor';
  honor: HonorType;
}

export type Tile = NumberTile | HonorTile;

/** The two bets a player can make on the next hand. */
export type Bet = 'higher' | 'lower';

/** Outcome of a single round. A tie ("push") leaves everything untouched. */
export type Outcome = 'win' | 'lose' | 'push';

export type GameOverReason =
  | 'tile-floor' // an honor tile hit 0
  | 'tile-ceiling' // an honor tile hit 10
  | 'draw-pile-exhausted'; // ran out of tiles for the 3rd time

/** Current honor values, keyed by honor type. Numbers never appear here. */
export type HonorValues = Record<HonorType, number>;

/** A tile paired with the value it showed at a given moment in time. */
export interface RenderedTile {
  tile: Tile;
  value: number;
}

/** The hand sitting on the table right now. */
export interface ActiveHand {
  tiles: Tile[];
  /** The bet that revealed this hand (null for the very first dealt hand). */
  bet: Bet | null;
  /** How that bet resolved (null for the first dealt hand). */
  outcome: Outcome | null;
}

/** A frozen snapshot of a past hand, kept for the History view. */
export interface HistoryEntry {
  round: number;
  tiles: RenderedTile[]; // values captured as they were displayed
  total: number;
  bet: Bet | null;
  outcome: Outcome | null;
}

export interface GameState {
  status: 'playing' | 'over';
  drawPile: Tile[];
  discardPile: Tile[];
  honorValues: HonorValues;
  current: ActiveHand;
  history: HistoryEntry[]; // most recent first
  score: number;
  round: number; // hands revealed so far (the first deal counts as round 1)
  drawPileExhaustions: number;
  gameOverReason: GameOverReason | null;
}
