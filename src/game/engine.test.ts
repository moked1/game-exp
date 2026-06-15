import { describe, it, expect } from 'vitest';
import { createGame, placeBet } from './engine';
import { initialHonorValues } from './deck';
import { GAME_CONFIG } from './config';
import type { GameState, Tile } from './types';
import { honorTile, numberTile, seededRng } from '../test/testUtils';

/** Build a minimal "playing" state with a known current hand and draw pile. */
function makeState(
  overrides: Partial<GameState> & { current: GameState['current']; drawPile: Tile[] },
): GameState {
  return {
    status: 'playing',
    discardPile: [],
    honorValues: initialHonorValues(),
    history: [],
    score: 0,
    round: 1,
    drawPileExhaustions: 0,
    gameOverReason: null,
    ...overrides,
  };
}

describe('createGame', () => {
  it('deals an opening hand and leaves the rest in the draw pile', () => {
    const game = createGame(seededRng(1));
    expect(game.status).toBe('playing');
    expect(game.current.tiles).toHaveLength(GAME_CONFIG.handSize);
    expect(game.current.bet).toBeNull();
    expect(game.score).toBe(0);
    expect(game.round).toBe(1);
    // Every honor starts on its base value.
    expect(new Set(Object.values(game.honorValues))).toEqual(new Set([GAME_CONFIG.honorBaseValue]));
  });
});

describe('placeBet — outcomes', () => {
  // current total = 3 (three 1s); next total = 23 (9 + 9 + red dragon at base 5).
  const baseState = () =>
    makeState({
      current: { tiles: [numberTile(1), numberTile(1), numberTile(1)], bet: null, outcome: null },
      drawPile: [numberTile(9), numberTile(9), honorTile('red')],
    });

  it('wins when the bet matches the direction, scaling honor tiles up', () => {
    const next = placeBet(baseState(), 'higher');
    expect(next.current.outcome).toBe('win');
    expect(next.honorValues.red).toBe(GAME_CONFIG.honorBaseValue + 1);
    expect(next.score).toBe(23);
    expect(next.round).toBe(2);
    // Old hand retired to history + discard pile.
    expect(next.history).toHaveLength(1);
    expect(next.discardPile).toHaveLength(3);
  });

  it('loses when the bet is wrong, scaling honor tiles down', () => {
    const next = placeBet(baseState(), 'lower');
    expect(next.current.outcome).toBe('lose');
    expect(next.honorValues.red).toBe(GAME_CONFIG.honorBaseValue - 1);
    expect(next.score).toBe(0);
  });

  it('pushes on an exact tie, leaving honor values and score untouched', () => {
    // current total = 10 (3+3+4); next total = 10 (2+4+4).
    const state = makeState({
      current: { tiles: [numberTile(3), numberTile(3), numberTile(4)], bet: null, outcome: null },
      drawPile: [numberTile(2), numberTile(4), numberTile(4)],
    });
    const next = placeBet(state, 'higher');
    expect(next.current.outcome).toBe('push');
    expect(next.honorValues).toEqual(initialHonorValues());
    expect(next.score).toBe(0);
  });

  it('only scales honor tiles, never number tiles', () => {
    const next = placeBet(baseState(), 'higher');
    // The revealed hand was [9, 9, red]; only red should have moved.
    const moved = Object.entries(next.honorValues).filter(([, v]) => v !== GAME_CONFIG.honorBaseValue);
    expect(moved).toEqual([['red', GAME_CONFIG.honorBaseValue + 1]]);
  });
});

describe('placeBet — game over conditions', () => {
  it('ends when an honor tile reaches the ceiling (10)', () => {
    const state = makeState({
      current: { tiles: [numberTile(1), numberTile(1), numberTile(1)], bet: null, outcome: null },
      drawPile: [numberTile(9), numberTile(9), honorTile('red')],
      honorValues: { ...initialHonorValues(), red: 9 },
    });
    const next = placeBet(state, 'higher'); // win -> red 9 -> 10
    expect(next.status).toBe('over');
    expect(next.gameOverReason).toBe('tile-ceiling');
  });

  it('ends when an honor tile reaches the floor (0)', () => {
    const state = makeState({
      current: { tiles: [numberTile(9), numberTile(9), numberTile(9)], bet: null, outcome: null },
      drawPile: [numberTile(1), numberTile(1), honorTile('white')],
      honorValues: { ...initialHonorValues(), white: 1 },
    });
    const next = placeBet(state, 'higher'); // next total lower -> lose -> white 1 -> 0
    expect(next.status).toBe('over');
    expect(next.gameOverReason).toBe('tile-floor');
  });

  it('ends when the draw pile runs out for the final time', () => {
    const state = makeState({
      current: { tiles: [numberTile(2), numberTile(2), numberTile(2)], bet: null, outcome: null },
      drawPile: [],
      discardPile: [],
      drawPileExhaustions: GAME_CONFIG.maxDrawPileExhaustions - 1,
    });
    const next = placeBet(state, 'higher', seededRng(5));
    expect(next.status).toBe('over');
    expect(next.gameOverReason).toBe('draw-pile-exhausted');
  });
});

describe('placeBet — guards', () => {
  it('is a no-op once the game is over', () => {
    const over: GameState = {
      ...makeState({
        current: { tiles: [numberTile(1), numberTile(1), numberTile(1)], bet: null, outcome: null },
        drawPile: [numberTile(2), numberTile(3), numberTile(4)],
      }),
      status: 'over',
      gameOverReason: 'tile-floor',
    };
    expect(placeBet(over, 'higher')).toBe(over);
  });
});
