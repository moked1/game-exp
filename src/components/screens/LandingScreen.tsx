/**
 * Landing page: the entry point into a session, a quick rules primer, and the
 * top-5 leaderboard.
 */

import type { ScoreEntry } from '../../hooks/useLeaderboard';
import { GAME_CONFIG } from '../../game/config';
import { Leaderboard } from '../Leaderboard';

interface LandingScreenProps {
  scores: ScoreEntry[];
  onNewGame: () => void;
}

export function LandingScreen({ scores, onNewGame }: LandingScreenProps) {
  return (
    <main className="max-w-[880px] mx-auto px-6 pt-[72px] pb-12 flex flex-col gap-12 animate-fade-up">
      <div className="flex flex-col items-center text-center gap-4">
        <span className="text-[13px] font-semibold tracking-[0.12em] uppercase text-accent">
          Mahjong · Higher or Lower
        </span>
        <h1 className="m-0 text-[clamp(36px,6vw,56px)] font-extrabold tracking-[-0.02em] text-ink">
          Hand Betting Game
        </h1>
        <p className="m-0 max-w-[520px] text-base leading-relaxed text-ink-soft">
          Each hand deals {GAME_CONFIG.handSize} tiles. Call whether the next hand's total runs
          higher or lower. Dragons and Winds drift in value as you win and lose — push one to{' '}
          {GAME_CONFIG.tileValueFloor} or {GAME_CONFIG.tileValueCeiling} and the game ends.
        </p>
        <button
          type="button"
          onClick={onNewGame}
          className="mt-3 px-10 py-4 text-[17px] font-bold text-white rounded-tile shadow-card bg-linear-to-b from-accent-strong to-accent transition-[transform,box-shadow,filter] duration-200 ease-smooth hover:-translate-y-0.5 hover:shadow-float hover:brightness-105 active:translate-y-0"
        >
          New Game
        </button>
      </div>

      <div className="max-w-[480px] w-full mx-auto">
        <Leaderboard scores={scores} />
      </div>

      <footer className="text-center text-[13px] text-ink-faint">Built by Miqdad</footer>
    </main>
  );
}
