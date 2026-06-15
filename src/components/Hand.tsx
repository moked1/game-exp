/**
 * The hand currently on the table: the tiles, their running total, and a
 * banner showing how the most recent bet resolved. Tiles deal in with a small
 * staggered animation each time the hand changes (keyed by tile id).
 */

import type { ActiveHand, HonorValues, Outcome } from '../game/types';
import { GAME_CONFIG } from '../game/config';
import { tileValue } from '../game/deck';
import { Tile } from './Tile';

interface HandProps {
  hand: ActiveHand;
  total: number;
  honorValues: HonorValues;
}

/** An honor tile one step from a game-ending bound deserves a visual warning. */
function isAtRisk(value: number, isHonor: boolean): boolean {
  if (!isHonor) return false;
  return value <= GAME_CONFIG.tileValueFloor + 1 || value >= GAME_CONFIG.tileValueCeiling - 1;
}

const RESULT_TEXT: Record<Outcome, string> = {
  win: 'You won that round',
  lose: 'You lost that round',
  push: 'Push — totals tied',
};

const RESULT_STYLE: Record<Outcome, string> = {
  win: 'text-win bg-win-soft',
  lose: 'text-lose bg-lose-soft',
  push: 'text-ink-soft bg-surface-sunken',
};

export function Hand({ hand, total, honorValues }: HandProps) {
  const outcome = hand.outcome;

  return (
    <section className="flex flex-col items-center gap-[18px]" aria-label="Current hand">
      {outcome && (
        <div
          className={`inline-flex items-center gap-2.5 px-4 py-[7px] text-sm font-semibold rounded-full animate-banner-in ${RESULT_STYLE[outcome]}`}
          role="status"
        >
          {hand.bet && <span className="capitalize font-bold opacity-70">Bet {hand.bet}</span>}
          {RESULT_TEXT[outcome]}
        </div>
      )}

      <div className="flex gap-3.5 min-h-[124px]">
        {hand.tiles.map((tile, index) => {
          const value = tileValue(tile, honorValues);
          return (
            <div key={tile.id} className="animate-deal-in" style={{ animationDelay: `${index * 70}ms` }}>
              <Tile tile={tile} value={value} size="lg" atRisk={isAtRisk(value, tile.kind === 'honor')} />
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-0.5">
        <span className="text-xs tracking-[0.08em] uppercase text-ink-faint">Hand total</span>
        <span className="text-[44px] font-extrabold leading-none text-ink">{total}</span>
      </div>
    </section>
  );
}
