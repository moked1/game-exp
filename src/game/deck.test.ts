import { describe, it, expect } from 'vitest';
import {
  buildDeck,
  drawTiles,
  handTotal,
  initialHonorValues,
  shuffle,
  tileValue,
} from './deck';
import { GAME_CONFIG, HONOR_TYPES, NUMBER_SUITS } from './config';
import { honorTile, numberTile, seededRng } from '../test/testUtils';

const DECK_SIZE =
  NUMBER_SUITS.length * (GAME_CONFIG.maxRank - GAME_CONFIG.minRank + 1) * GAME_CONFIG.copiesPerTile +
  HONOR_TYPES.length * GAME_CONFIG.copiesPerTile;

describe('buildDeck', () => {
  it('builds a full deck of the expected size', () => {
    expect(buildDeck()).toHaveLength(DECK_SIZE);
  });

  it('contains the right number of each tile', () => {
    const deck = buildDeck();
    const fives = deck.filter((t) => t.kind === 'number' && t.rank === 5 && t.suit === 'circle');
    const reds = deck.filter((t) => t.kind === 'honor' && t.honor === 'red');
    expect(fives).toHaveLength(GAME_CONFIG.copiesPerTile);
    expect(reds).toHaveLength(GAME_CONFIG.copiesPerTile);
  });
});

describe('shuffle', () => {
  it('is a permutation: same multiset, possibly different order', () => {
    const deck = buildDeck();
    const shuffled = shuffle(deck, seededRng(42));
    expect(shuffled).toHaveLength(deck.length);
    expect(new Set(shuffled.map((t) => t.id))).toEqual(new Set(deck.map((t) => t.id)));
  });

  it('does not mutate the input', () => {
    const deck = buildDeck();
    const copy = [...deck];
    shuffle(deck, seededRng(1));
    expect(deck).toEqual(copy);
  });

  it('is deterministic for a given seed', () => {
    const deck = buildDeck();
    const a = shuffle(deck, seededRng(7)).map((t) => t.id);
    const b = shuffle(deck, seededRng(7)).map((t) => t.id);
    expect(a).toEqual(b);
  });
});

describe('tile values', () => {
  it('values a number tile by its rank', () => {
    expect(tileValue(numberTile(8), initialHonorValues())).toBe(8);
  });

  it('values an honor tile by the dynamic honor value', () => {
    const values = { ...initialHonorValues(), red: 7 };
    expect(tileValue(honorTile('red'), values)).toBe(7);
  });

  it('sums a mixed hand', () => {
    const values = initialHonorValues(); // honors at base 5
    const hand = [numberTile(3), numberTile(9), honorTile('green')];
    expect(handTotal(hand, values)).toBe(3 + 9 + GAME_CONFIG.honorBaseValue);
  });
});

describe('drawTiles', () => {
  it('draws from the front of the pile without touching exhaustions', () => {
    const pile = [numberTile(1), numberTile(2), numberTile(3), numberTile(4)];
    const result = drawTiles(2, pile, [], 0);
    expect(result.tiles.map((t) => (t.kind === 'number' ? t.rank : 0))).toEqual([1, 2]);
    expect(result.drawPile).toHaveLength(2);
    expect(result.exhaustions).toBe(0);
    expect(result.exhausted).toBe(false);
  });

  it('reshuffles the discard pile in when the draw pile empties', () => {
    const discard = [numberTile(5), numberTile(6)];
    const result = drawTiles(1, [], discard, 0, seededRng(3));
    expect(result.exhaustions).toBe(1);
    expect(result.exhausted).toBe(false);
    // Fresh deck + the 2 discards, minus the 1 we drew.
    expect(result.drawPile.length).toBe(DECK_SIZE + discard.length - 1);
    expect(result.discardPile).toHaveLength(0);
  });

  it('signals game over on the final allowed exhaustion', () => {
    const result = drawTiles(1, [], [], GAME_CONFIG.maxDrawPileExhaustions - 1, seededRng(9));
    expect(result.exhausted).toBe(true);
    expect(result.exhaustions).toBe(GAME_CONFIG.maxDrawPileExhaustions);
  });
});
