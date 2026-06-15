/**
 * The two primary actions. Will the next hand total be higher or lower than
 * the current one? Disabled while a result is animating in.
 */

import type { Bet } from '../game/types';

interface BetControlsProps {
  onBet: (bet: Bet) => void;
  disabled?: boolean;
}

const BASE =
  'flex-1 inline-flex items-center justify-center gap-2.5 px-5 py-4 text-base font-bold text-white ' +
  'rounded-tile shadow-soft transition-[transform,box-shadow,filter,opacity] duration-200 ease-smooth ' +
  'disabled:opacity-45 disabled:cursor-not-allowed ' +
  'enabled:hover:-translate-y-0.5 enabled:hover:shadow-card enabled:hover:brightness-105 ' +
  'enabled:active:translate-y-0 enabled:active:brightness-95';

export function BetControls({ onBet, disabled = false }: BetControlsProps) {
  return (
    <div className="flex gap-3.5 w-full max-w-[420px]" role="group" aria-label="Place your bet">
      <button
        type="button"
        className={`${BASE} bg-linear-to-b from-[#ef5b5b] to-lose`}
        onClick={() => onBet('lower')}
        disabled={disabled}
      >
        <span className="text-xl leading-none" aria-hidden="true">↓</span>
        Bet Lower
      </button>
      <button
        type="button"
        className={`${BASE} bg-linear-to-b from-[#2bb673] to-win`}
        onClick={() => onBet('higher')}
        disabled={disabled}
      >
        <span className="text-xl leading-none" aria-hidden="true">↑</span>
        Bet Higher
      </button>
    </div>
  );
}
