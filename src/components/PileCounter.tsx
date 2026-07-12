/**
 * Live counts for the Draw and Discard piles, plus how many times the draw
 * pile has emptied (the game ends on the configured limit).
 */

import type { ReactNode } from 'react';
import { GAME_CONFIG } from '../game/config';

interface PileCounterProps {
  drawCount: number;
  discardCount: number;
  exhaustions: number;
}

function Pile({ value, label, danger = false }: { value: ReactNode; label: string; danger?: boolean }) {
  return (
    <div
      className={[
        'flex-1 flex flex-col items-center gap-0.5 min-w-[84px] px-2.5 py-3 rounded-tile border shadow-soft',
        danger ? 'border-lose/45 bg-lose-soft' : 'border-border bg-surface',
      ].join(' ')}
    >
      <span className={`text-2xl font-extrabold leading-none ${danger ? 'text-lose' : 'text-ink'}`}>
        {value}
      </span>
      <span className="text-[11px] tracking-[0.05em] uppercase text-ink-faint">{label}</span>
    </div>
  );
}

export function PileCounter({ drawCount, discardCount, exhaustions }: PileCounterProps) {
  const max = GAME_CONFIG.maxDrawPileExhaustions;
  const danger = exhaustions >= max - 1; // last life before game over

  return (
    <div className="flex gap-2.5 w-full">
      <Pile value={drawCount} label="Draw pile" />
      <Pile value={discardCount} label="Discard pile" />
      <Pile
        value={
          <>
            {exhaustions}
            <span className="text-sm font-semibold text-ink-faint">/{max}</span>
          </>
        }
        label="Pile empties"
        danger={danger}
      />
    </div>
  );
}
