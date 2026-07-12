/**
 * Thin React binding over the pure engine.
 *
 * The hook owns nothing but the current GameState and an injected `rng`.
 * Every transition delegates to the engine, so the component tree never
 * touches game rules directly. `state === null` means "no game in progress"
 * (i.e. we're on the landing page).
 *
 * State is mirrored to sessionStorage so a refresh resumes the game.
 * sessionStorage on purpose: it survives reloads but clears with the tab,
 * so stale games don't reappear days later.
 */

import { useCallback, useEffect, useState } from 'react';
import type { Bet, GameState } from '../game/types';
import { createGame, placeBet } from '../game/engine';

const STORAGE_KEY = 'penny-mahjong.game';

function readSavedGame(): GameState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && 'status' in parsed ? (parsed as GameState) : null;
  } catch {
    return null;
  }
}

export interface UseGame {
  state: GameState | null;
  newGame: () => void;
  bet: (bet: Bet) => void;
  quit: () => void;
}

export function useGame(rng: () => number = Math.random): UseGame {
  const [state, setState] = useState<GameState | null>(readSavedGame);

  useEffect(() => {
    try {
      if (state) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Persistence is best-effort; ignore storage failures.
    }
  }, [state]);

  const newGame = useCallback(() => setState(createGame(rng)), [rng]);

  const bet = useCallback(
    (choice: Bet) => setState((current) => (current ? placeBet(current, choice, rng) : current)),
    [rng],
  );

  const quit = useCallback(() => setState(null), []);

  return { state, newGame, bet, quit };
}
