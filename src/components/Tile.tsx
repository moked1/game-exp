/**
 * A single Mahjong tile face.
 *
 * Stateless and presentational: it's handed a tile plus the value it should
 * show, and it renders accordingly. The current value lives in a corner pill
 * because the whole game revolves around what each tile is worth right now.
 *
 * Layout/spacing come from Tailwind utilities; the few genuinely dynamic
 * colours (driven by each tile's accent) are computed inline.
 */

import type { CSSProperties } from 'react';
import type { Tile as TileModel } from '../game/types';
import { tileAccent, tileGlyph, tileLabel } from '../game/tileDisplay';

export type TileSize = 'lg' | 'md' | 'sm';

interface TileProps {
  tile: TileModel;
  value: number;
  size?: TileSize;
  /** Visually flag a tile whose value is one step from ending the game. */
  atRisk?: boolean;
}

const SIZE = {
  lg: { box: 'w-[92px] h-[124px] rounded-tile', glyph: 'text-[52px]', rank: 'text-[46px]', suit: 'text-[18px]', pill: 'top-[5px] right-[6px] min-w-[18px] px-1.5 text-xs' },
  md: { box: 'w-[66px] h-[90px] rounded-tile', glyph: 'text-[38px]', rank: 'text-[34px]', suit: 'text-[14px]', pill: 'top-[5px] right-[6px] min-w-[18px] px-1.5 text-xs' },
  sm: { box: 'w-10 h-[54px] rounded-sm', glyph: 'text-[22px]', rank: 'text-[20px]', suit: 'text-[10px]', pill: 'top-0.5 right-0.5 min-w-[14px] px-[3px] text-[9px]' },
} as const;

export function Tile({ tile, value, size = 'md', atRisk = false }: TileProps) {
  const accent = tileAccent(tile);
  const faceColor = atRisk ? 'var(--color-warn)' : accent;
  const s = SIZE[size];

  const boxStyle: CSSProperties = {
    color: accent,
    borderBottom: `${size === 'sm' ? 2 : 3}px solid color-mix(in srgb, ${faceColor} 35%, var(--color-border))`,
    borderColor: atRisk ? 'color-mix(in srgb, var(--color-warn) 55%, var(--color-border))' : undefined,
  };

  const pillStyle: CSSProperties = {
    color: faceColor,
    background: `color-mix(in srgb, ${faceColor} ${atRisk ? 16 : 12}%, var(--color-surface))`,
  };

  return (
    <div
      className={[
        'relative flex items-center justify-center select-none bg-surface border border-border shadow-soft',
        'transition-[transform,box-shadow] duration-200 ease-smooth',
        s.box,
        atRisk ? 'animate-risk-pulse' : '',
      ].join(' ')}
      style={boxStyle}
      role="img"
      aria-label={`${tileLabel(tile)}, value ${value}`}
      title={`${tileLabel(tile)} · ${value}`}
    >
      <span
        className={`absolute font-bold leading-snug text-center rounded-full ${s.pill}`}
        style={pillStyle}
      >
        {value}
      </span>

      {tile.kind === 'number' ? (
        <span className="flex flex-col items-center gap-0.5">
          <span className={`font-bold leading-none ${s.rank}`}>{tile.rank}</span>
          <span className={`font-semibold opacity-70 ${s.suit}`}>{tileGlyph(tile)}</span>
        </span>
      ) : (
        <span className={`font-semibold leading-none ${s.glyph}`}>{tileGlyph(tile)}</span>
      )}
    </div>
  );
}
