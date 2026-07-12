/**
 * End-of-game summary: final score, why it ended, an optional name entry when
 * the score makes the top 5, and the leaderboard itself.
 */

import { useMemo, useState } from 'react';
import type { GameOverReason, GameState } from '../../game/types';
import type { UseLeaderboard } from '../../hooks/useLeaderboard';
import { Leaderboard } from '../Leaderboard';

interface GameOverScreenProps {
  state: GameState;
  leaderboard: UseLeaderboard;
  onPlayAgain: () => void;
  onHome: () => void;
}

const REASON_TEXT: Record<GameOverReason, string> = {
  'tile-floor': 'An honor tile dropped to 0.',
  'tile-ceiling': 'An honor tile climbed to 10.',
  'draw-pile-exhausted': 'The draw pile ran out for the last time.',
};

export function GameOverScreen({ state, leaderboard, onPlayAgain, onHome }: GameOverScreenProps) {
  const { scores, qualifies, submit } = leaderboard;
  const score = state.score;

  const [name, setName] = useState('');
  const [saved, setSaved] = useState<{ name: string; score: number } | null>(null);

  // Whether the score earns a spot is decided once, before any new submission.
  const eligible = useMemo(() => qualifies(score), [qualifies, score]);

  const handleSave = () => {
    const finalName = name.trim() || 'Anonymous';
    submit(finalName, score);
    setSaved({ name: finalName, score });
  };

  const showForm = eligible && !saved;

  const leave = (action: () => void) => {
    if (!showForm || window.confirm('Your score has not been saved. Leave anyway?')) action();
  };

  return (
    <main className="max-w-[520px] mx-auto px-6 pt-16 pb-12 flex flex-col gap-8 animate-fade-up">
      <div className="flex flex-col items-center text-center gap-[18px] px-8 py-10 bg-surface border border-border rounded-card shadow-card">
        <span className="text-[13px] font-bold tracking-[0.14em] uppercase text-ink-faint">
          Game over
        </span>
        <div className="flex flex-col items-center">
          <span className="text-[72px] font-extrabold leading-none text-accent">{score}</span>
          <span className="text-[13px] tracking-[0.08em] uppercase text-ink-faint">final score</span>
        </div>
        <p className="m-0 max-w-[360px] text-[15px] leading-relaxed text-ink-soft">
          {state.gameOverReason ? REASON_TEXT[state.gameOverReason] : ''} You lasted {state.round}{' '}
          {state.round === 1 ? 'round' : 'rounds'}.
        </p>

        {showForm && (
          <form
            className="w-full"
            onSubmit={(event) => {
              event.preventDefault();
              handleSave();
            }}
          >
            <p className="m-0 mb-3 text-sm font-semibold text-win">
              You made the leaderboard! Add your name:
            </p>
            <div className="flex gap-2.5">
              <input
                className="flex-1 px-3.5 py-3 text-[15px] text-ink bg-surface border border-border-strong rounded-tile outline-none transition-[border-color,box-shadow] duration-200 ease-smooth focus:border-accent focus:shadow-[0_0_0_3px_var(--color-accent-soft)]"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                maxLength={20}
                autoFocus
              />
              <button
                type="submit"
                className="px-[22px] py-3 text-[15px] font-bold text-white bg-accent rounded-tile transition-[filter] duration-200 ease-smooth hover:brightness-105"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="flex gap-3 w-full mt-1">
          <button
            type="button"
            onClick={() => leave(onHome)}
            className="flex-1 px-5 py-3.5 text-[15px] font-bold rounded-tile text-ink-soft bg-surface border border-border transition-colors duration-200 ease-smooth hover:bg-surface-sunken"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => leave(onPlayAgain)}
            className="flex-1 px-5 py-3.5 text-[15px] font-bold rounded-tile text-white bg-linear-to-b from-accent-strong to-accent shadow-soft transition-[transform,filter] duration-200 ease-smooth hover:-translate-y-0.5 hover:brightness-105"
          >
            Play again
          </button>
        </div>
      </div>

      <div className="w-full">
        <Leaderboard scores={scores} highlight={saved} />
      </div>
    </main>
  );
}
