/**
 * The History view: smaller versions of previous hands with their totals and
 * how each round resolved. Most recent first.
 */

import type { HistoryEntry, Outcome } from '../game/types';
import { Tile } from './Tile';

interface HistoryStripProps {
  history: HistoryEntry[];
}

const OUTCOME_MARK: Record<Outcome, string> = { win: 'Won', lose: 'Lost', push: 'Push' };
const OUTCOME_STYLE: Record<Outcome, string> = {
  win: 'text-win bg-win-soft',
  lose: 'text-lose bg-lose-soft',
  push: 'text-ink-soft bg-border',
};

export function HistoryStrip({ history }: HistoryStripProps) {
  return (
    <section
      className="bg-surface border border-border rounded-tile shadow-soft px-[18px] py-4"
      aria-label="Hand history"
    >
      <h2 className="mb-3 text-xs tracking-[0.08em] uppercase text-ink-faint">History</h2>

      {history.length === 0 ? (
        <p className="m-0 text-[13px] text-ink-faint">Previous hands will appear here.</p>
      ) : (
        <ol className="list-none m-0 px-0.5 pt-1 pb-2 flex gap-3.5 overflow-x-auto">
          {history.map((entry) => (
            <li
              key={entry.round}
              className="flex-none flex flex-col items-center gap-2 p-2.5 bg-surface-sunken rounded-sm animate-slide-in"
            >
              <div className="flex gap-1">
                {entry.tiles.map(({ tile, value }) => (
                  <Tile key={tile.id} tile={tile} value={value} size="sm" />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-ink">{entry.total}</span>
                {entry.outcome && (
                  <span
                    className={`text-[10px] font-bold uppercase tracking-[0.04em] px-[7px] py-0.5 rounded-full ${OUTCOME_STYLE[entry.outcome]}`}
                  >
                    {OUTCOME_MARK[entry.outcome]}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
