/**
 * The main gameplay interface. Pulls together the hand, bet controls, pile
 * counts, live honor values, and the history strip.
 *
 * The component is "dumb": it receives the full GameState and two callbacks,
 * computes a couple of derived display values, and renders. All rules live in
 * the engine.
 */

import { useEffect, useRef, useState } from 'react';
import type { Bet, GameState } from '../../game/types';
import { handTotal } from '../../game/deck';
import { Hand } from '../Hand';
import { BetControls } from '../BetControls';
import { PileCounter } from '../PileCounter';
import { ValuesPanel } from '../ValuesPanel';
import { HistoryStrip } from '../HistoryStrip';

interface GameScreenProps {
  state: GameState;
  onBet: (bet: Bet) => void;
  onQuit: () => void;
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center min-w-[76px] px-3.5 py-2 bg-surface border border-border rounded-tile shadow-soft">
      <span className="text-[22px] font-extrabold leading-[1.1] text-ink">{value}</span>
      <span className="text-[11px] tracking-[0.06em] uppercase text-ink-faint">{label}</span>
    </div>
  );
}

export function GameScreen({ state, onBet, onQuit }: GameScreenProps) {
  // Briefly lock the controls while a new hand deals in, to avoid double bets.
  const [locked, setLocked] = useState(false);
  const lockTimer = useRef<number | null>(null);

  // Only clean up on unmount — the lock itself is driven by the bet handler.
  useEffect(
    () => () => {
      if (lockTimer.current) window.clearTimeout(lockTimer.current);
    },
    [],
  );

  const handleBet = (choice: Bet) => {
    if (locked) return;
    onBet(choice);
    setLocked(true);
    if (lockTimer.current) window.clearTimeout(lockTimer.current);
    lockTimer.current = window.setTimeout(() => setLocked(false), 450);
  };

  const total = handTotal(state.current.tiles, state.honorValues);

  return (
    <main className="max-w-[1040px] mx-auto px-4 min-[480px]:px-6 pt-6 pb-12 flex flex-col gap-6 animate-fade-in">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onQuit}
          className="px-4 py-2.5 text-sm font-semibold text-ink-soft bg-surface border border-border rounded-tile shadow-soft transition-colors duration-200 ease-smooth hover:text-ink hover:bg-surface-sunken"
        >
          ← Exit
        </button>
        <div className="flex gap-2.5">
          <Stat value={state.round} label="Round" />
          <Stat value={state.score} label="Score" />
        </div>
      </header>

      <div className="grid grid-cols-1 min-[860px]:grid-cols-[1fr_300px] gap-6 items-start">
        <section className="flex flex-col items-center gap-7 px-4 py-8 min-[480px]:px-6 min-[480px]:py-9 bg-surface border border-border rounded-card shadow-card">
          <Hand hand={state.current} total={total} honorValues={state.honorValues} />
          <BetControls onBet={handleBet} disabled={locked} />
        </section>

        <aside className="w-full max-w-[420px] mx-auto min-[860px]:max-w-none flex flex-col gap-6 min-[860px]:sticky min-[860px]:top-6">
          <PileCounter
            drawCount={state.drawPile.length}
            discardCount={state.discardPile.length}
            exhaustions={state.drawPileExhaustions}
          />
          <ValuesPanel honorValues={state.honorValues} />
        </aside>
      </div>

      <HistoryStrip history={state.history} />
    </main>
  );
}
