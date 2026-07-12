/**
 * Top-5 high scores. Used on the landing page and the game-over screen.
 */

import type { ScoreEntry } from '../hooks/useLeaderboard';

interface LeaderboardProps {
  scores: ScoreEntry[];
  /** Highlight a freshly added entry (matched by name + score). */
  highlight?: { name: string; score: number } | null;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function Leaderboard({ scores, highlight = null }: LeaderboardProps) {
  return (
    <section className="w-full" aria-label="Leaderboard">
      <h2 className="mb-3 text-xs tracking-[0.08em] uppercase text-ink-faint">Leaderboard</h2>

      {scores.length === 0 ? (
        <p className="m-0 text-sm text-ink-faint">No scores yet — be the first.</p>
      ) : (
        <ol className="list-none m-0 p-0 flex flex-col gap-2">
          {scores.map((entry) => {
            // Competition ranking: tied scores share the higher rank (1, 2, 2, 4...).
            const rank = scores.findIndex((other) => other.score === entry.score) + 1;
            const isNew =
              highlight && highlight.name === entry.name && highlight.score === entry.score;
            return (
              <li
                key={`${entry.name}-${entry.date}`}
                className={[
                  'grid grid-cols-[34px_1fr_auto] items-center gap-3 px-4 py-3 rounded-tile border shadow-soft',
                  'transition-transform duration-200 ease-smooth',
                  isNew ? 'border-accent bg-accent-soft animate-pop' : 'border-border bg-surface',
                ].join(' ')}
              >
                <span className="text-lg font-bold text-center text-ink-soft">
                  {MEDALS[rank - 1] ?? rank}
                </span>
                <span className="text-[15px] font-semibold text-ink overflow-hidden text-ellipsis whitespace-nowrap">
                  {entry.name}
                </span>
                <span className="text-lg font-extrabold text-accent tabular-nums">{entry.score}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
