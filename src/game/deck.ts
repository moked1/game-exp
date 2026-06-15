/**
 * Deck mechanics: building tiles, shuffling, valuing, and drawing.
 *
 * Everything here is a pure function. Randomness is always injected as an
 * `rng` argument (defaulting to Math.random) so tests can pass a deterministic
 * generator and assert exact outcomes.
 */

import type { HonorValues, Tile } from './types';
import { GAME_CONFIG, HONOR_TYPES, NUMBER_SUITS } from './config';

/**
 * Monotonic id source. Ids only need to be unique for React keys, never for
 * game logic, so a simple counter is enough and keeps tiles easy to track.
 */
let idCounter = 0;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

/** Build one fresh, ordered deck (caller is expected to shuffle it). */
export function buildDeck(): Tile[] {
  const tiles: Tile[] = [];

  for (const suit of NUMBER_SUITS) {
    for (let rank = GAME_CONFIG.minRank; rank <= GAME_CONFIG.maxRank; rank++) {
      for (let copy = 0; copy < GAME_CONFIG.copiesPerTile; copy++) {
        tiles.push({ id: nextId('n'), kind: 'number', suit, rank });
      }
    }
  }

  for (const honor of HONOR_TYPES) {
    for (let copy = 0; copy < GAME_CONFIG.copiesPerTile; copy++) {
      tiles.push({ id: nextId('h'), kind: 'honor', honor });
    }
  }

  return tiles;
}

/** Honor values at the start of a game: every Dragon/Wind on its base value. */
export function initialHonorValues(): HonorValues {
  return HONOR_TYPES.reduce((acc, honor) => {
    acc[honor] = GAME_CONFIG.honorBaseValue;
    return acc;
  }, {} as HonorValues);
}

/** Non-mutating Fisher–Yates shuffle. */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** The value a tile shows right now: rank for numbers, dynamic for honors. */
export function tileValue(tile: Tile, honorValues: HonorValues): number {
  return tile.kind === 'number' ? tile.rank : honorValues[tile.honor];
}

/** Sum of a hand's tile values under the given honor values. */
export function handTotal(tiles: Tile[], honorValues: HonorValues): number {
  return tiles.reduce((sum, tile) => sum + tileValue(tile, honorValues), 0);
}

export interface DrawResult {
  tiles: Tile[];
  drawPile: Tile[];
  discardPile: Tile[];
  exhaustions: number;
  /** True if the draw pile emptied for the final allowed time (game over). */
  exhausted: boolean;
}

/**
 * Draw `count` tiles, reshuffling the discard pile in when the draw pile runs
 * dry. Each time the pile empties we bump the exhaustion counter; once it hits
 * the configured maximum we stop and signal game over instead of reshuffling.
 *
 * Reshuffle rule (from the brief): add a fresh deck, combine it with the
 * discard pile, shuffle, and keep drawing.
 */
export function drawTiles(
  count: number,
  sourceDraw: Tile[],
  sourceDiscard: Tile[],
  exhaustions: number,
  rng: () => number = Math.random,
): DrawResult {
  let drawPile = [...sourceDraw];
  let discardPile = [...sourceDiscard];
  let nextExhaustions = exhaustions;
  const drawn: Tile[] = [];

  for (let i = 0; i < count; i++) {
    if (drawPile.length === 0) {
      nextExhaustions += 1;

      if (nextExhaustions >= GAME_CONFIG.maxDrawPileExhaustions) {
        return {
          tiles: drawn,
          drawPile,
          discardPile,
          exhaustions: nextExhaustions,
          exhausted: true,
        };
      }

      drawPile = shuffle([...buildDeck(), ...discardPile], rng);
      discardPile = [];
    }

    drawn.push(drawPile.shift()!);
  }

  return {
    tiles: drawn,
    drawPile,
    discardPile,
    exhaustions: nextExhaustions,
    exhausted: false,
  };
}
