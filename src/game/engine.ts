/**
 * The game engine: the two pure transitions that drive everything.
 *
 *   createGame(rng)            -> a fresh game in the "playing" state
 *   placeBet(state, bet, rng)  -> the next state after one bet resolves
 *
 * Keeping these pure (state in, new state out) means the React layer is a thin
 * shell and the rules can be unit-tested in isolation. To add a new mechanic
 * onsite, this is usually the only file that grows.
 */

import type { Bet, GameOverReason, GameState, HistoryEntry, HonorValues, Outcome, Tile } from './types';
import { GAME_CONFIG } from './config';
import {
  buildDeck,
  drawTiles,
  handTotal,
  initialHonorValues,
  shuffle,
  tileValue,
} from './deck';

/** Deal the opening hand and return a ready-to-play game. */
export function createGame(rng: () => number = Math.random): GameState {
  const drawPile = shuffle(buildDeck(), rng);
  const opening = drawPile.splice(0, GAME_CONFIG.handSize);

  return {
    status: 'playing',
    drawPile,
    discardPile: [],
    honorValues: initialHonorValues(),
    current: { tiles: opening, bet: null, outcome: null },
    history: [],
    score: 0,
    round: 1,
    drawPileExhaustions: 0,
    gameOverReason: null,
  };
}

/** Decide how a bet resolved against the two hand totals. */
function resolveOutcome(bet: Bet, currentTotal: number, nextTotal: number): Outcome {
  if (nextTotal === currentTotal) return 'push';
  const wentHigher = nextTotal > currentTotal;
  const betHigher = bet === 'higher';
  return betHigher === wentHigher ? 'win' : 'lose';
}

/** Apply the win/lose scaling to honor tiles in the revealed hand. */
function applyHonorScaling(
  honorValues: HonorValues,
  revealedTiles: Tile[],
  outcome: Outcome,
): HonorValues {
  if (outcome === 'push') return honorValues;

  const delta = outcome === 'win' ? 1 : -1;
  const next = { ...honorValues };
  for (const tile of revealedTiles) {
    if (tile.kind === 'honor') next[tile.honor] += delta;
  }
  return next;
}

/** Has any honor tile drifted to a game-ending bound? */
function tileBoundReason(honorValues: HonorValues): GameOverReason | null {
  for (const value of Object.values(honorValues)) {
    if (value <= GAME_CONFIG.tileValueFloor) return 'tile-floor';
    if (value >= GAME_CONFIG.tileValueCeiling) return 'tile-ceiling';
  }
  return null;
}

/**
 * Resolve one bet:
 *  1. Draw the next hand (reshuffling if needed).
 *  2. Compare totals to decide win / lose / push.
 *  3. Scale the honor tiles in the revealed hand.
 *  4. Retire the old hand into history + the discard pile.
 *  5. Check every game-over condition.
 */
export function placeBet(state: GameState, bet: Bet, rng: () => number = Math.random): GameState {
  if (state.status !== 'playing') return state;

  // Both hands are compared under the *current* honor values, before scaling.
  const honorValuesAtBet = state.honorValues;
  const currentTotal = handTotal(state.current.tiles, honorValuesAtBet);

  const draw = drawTiles(
    GAME_CONFIG.handSize,
    state.drawPile,
    state.discardPile,
    state.drawPileExhaustions,
    rng,
  );

  // Running out of tiles for the final time ends the game immediately.
  if (draw.exhausted) {
    return {
      ...state,
      status: 'over',
      drawPile: draw.drawPile,
      discardPile: draw.discardPile,
      drawPileExhaustions: draw.exhaustions,
      gameOverReason: 'draw-pile-exhausted',
    };
  }

  const revealed = draw.tiles;
  const nextTotal = handTotal(revealed, honorValuesAtBet);
  const outcome = resolveOutcome(bet, currentTotal, nextTotal);

  // Snapshot the outgoing hand with the values it was actually displayed at.
  const retired: HistoryEntry = {
    round: state.round,
    tiles: state.current.tiles.map((tile) => ({
      tile,
      value: tileValue(tile, honorValuesAtBet),
    })),
    total: currentTotal,
    bet: state.current.bet,
    outcome: state.current.outcome,
  };

  const honorValues = applyHonorScaling(honorValuesAtBet, revealed, outcome);
  const score = outcome === 'win' ? state.score + GAME_CONFIG.scoreForWin(nextTotal) : state.score;

  const nextState: GameState = {
    ...state,
    drawPile: draw.drawPile,
    discardPile: [...draw.discardPile, ...state.current.tiles],
    drawPileExhaustions: draw.exhaustions,
    honorValues,
    current: { tiles: revealed, bet, outcome },
    history: [retired, ...state.history],
    score,
    round: state.round + 1,
  };

  const reason = tileBoundReason(honorValues);
  if (reason) {
    return { ...nextState, status: 'over', gameOverReason: reason };
  }

  return nextState;
}
