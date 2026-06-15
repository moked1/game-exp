/**
 * Presentation metadata for tiles: the glyph, readable name, and accent colour
 * each tile face uses. Kept separate from the rules so the engine stays free of
 * any UI concerns and designers can restyle tiles without touching logic.
 */

import type { HonorType, NumberSuit, Tile } from './types';

interface SuitMeta {
  glyph: string; // traditional suit mark
  name: string;
  accent: string; // CSS colour
}

export const SUIT_META: Record<NumberSuit, SuitMeta> = {
  bamboo: { glyph: '索', name: 'Bamboo', accent: '#2f9e6b' },
  circle: { glyph: '筒', name: 'Circle', accent: '#2f74c0' },
  character: { glyph: '萬', name: 'Character', accent: '#c2410c' },
};

interface HonorMeta {
  glyph: string;
  name: string;
  accent: string;
  group: 'wind' | 'dragon';
}

export const HONOR_META: Record<HonorType, HonorMeta> = {
  east: { glyph: '東', name: 'East Wind', accent: '#5b6470', group: 'wind' },
  south: { glyph: '南', name: 'South Wind', accent: '#5b6470', group: 'wind' },
  west: { glyph: '西', name: 'West Wind', accent: '#5b6470', group: 'wind' },
  north: { glyph: '北', name: 'North Wind', accent: '#5b6470', group: 'wind' },
  red: { glyph: '中', name: 'Red Dragon', accent: '#dc2626', group: 'dragon' },
  green: { glyph: '發', name: 'Green Dragon', accent: '#16a34a', group: 'dragon' },
  white: { glyph: '白', name: 'White Dragon', accent: '#64748b', group: 'dragon' },
};

/** A short human label for a tile, handy for tooltips and aria-labels. */
export function tileLabel(tile: Tile): string {
  return tile.kind === 'number'
    ? `${tile.rank} of ${SUIT_META[tile.suit].name}`
    : HONOR_META[tile.honor].name;
}

/** The accent colour for a tile's face. */
export function tileAccent(tile: Tile): string {
  return tile.kind === 'number' ? SUIT_META[tile.suit].accent : HONOR_META[tile.honor].accent;
}

/** The central glyph for a tile's face. */
export function tileGlyph(tile: Tile): string {
  return tile.kind === 'number' ? SUIT_META[tile.suit].glyph : HONOR_META[tile.honor].glyph;
}
