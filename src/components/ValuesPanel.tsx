/**
 * Live values of every honor tile (Dragons + Winds). This is where the
 * dynamic-scaling mechanic becomes legible: each tile shows how close it is to
 * the 0 / 10 bounds that end the game.
 */

import type { HonorValues } from '../game/types';
import { GAME_CONFIG, HONOR_TYPES } from '../game/config';
import { HONOR_META } from '../game/tileDisplay';

interface ValuesPanelProps {
  honorValues: HonorValues;
}

export function ValuesPanel({ honorValues }: ValuesPanelProps) {
  const { tileValueFloor: floor, tileValueCeiling: ceiling } = GAME_CONFIG;

  return (
    <section
      className="bg-surface border border-border rounded-tile shadow-soft px-[18px] py-4"
      aria-label="Honor tile values"
    >
      <h2 className="mb-3 text-xs tracking-[0.08em] uppercase text-ink-faint">Honor values</h2>
      <ul className="list-none m-0 p-0 flex flex-col gap-2.5">
        {HONOR_TYPES.map((honor) => {
          const value = honorValues[honor];
          const meta = HONOR_META[honor];
          const percent = ((value - floor) / (ceiling - floor)) * 100;
          const atRisk = value <= floor + 1 || value >= ceiling - 1;

          return (
            <li key={honor} className="grid grid-cols-[22px_84px_1fr_24px] items-center gap-2.5">
              <span className="text-xl font-semibold text-center" style={{ color: meta.accent }}>
                {meta.glyph}
              </span>
              <span className="text-[13px] text-ink-soft whitespace-nowrap">{meta.name}</span>
              <span className="h-[7px] rounded-full bg-surface-sunken overflow-hidden" aria-hidden="true">
                <span
                  className="block h-full rounded-full transition-[width,background] duration-200 ease-smooth"
                  style={{ width: `${percent}%`, background: atRisk ? 'var(--color-warn)' : meta.accent }}
                />
              </span>
              <span
                className={`text-sm font-bold text-right tabular-nums ${atRisk ? 'text-warn' : 'text-ink'}`}
              >
                {value}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
