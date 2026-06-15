/**
 * Thin React binding over the pure engine.
 *
 * The hook owns nothing but the current GameState and an injected `rng`.
 * Every transition delegates to the engine, so the component tree never
 * touches game rules directly. `state === null` means "no game in progress"
 * (i.e. we're on the landing page).
 */

import { useCallback, useState } from 'react';
import type { Bet, GameState } from '../game/types';
import { createGame, placeBet } from '../game/engine';

export interface UseGame {
  state: GameState | null;
  newGame: () => void;
  bet: (bet: Bet) => void;
  quit: () => void;
}

export function useGame(rng: () => number = Math.random): UseGame {
  const [state, setState] = useState<GameState | null>(null);

  const newGame = useCallback(() => setState(createGame(rng)), [rng]);

  const bet = useCallback(
    (choice: Bet) => setState((current) => (current ? placeBet(current, choice, rng) : current)),
    [rng],
  );

  const quit = useCallback(() => setState(null), []);

  return { state, newGame, bet, quit };
}
