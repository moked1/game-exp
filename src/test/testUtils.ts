/**
 * Small helpers shared by the test suites: tile builders and a deterministic
 * RNG so shuffles and draws can be asserted exactly.
 */

import type { HonorTile, HonorType, NumberSuit, NumberTile } from '../game/types';

let testId = 0;

export function numberTile(rank: number, suit: NumberSuit = 'bamboo'): NumberTile {
  testId += 1;
  return { id: `t-${testId}`, kind: 'number', suit, rank };
}

export function honorTile(honor: HonorType): HonorTile {
  testId += 1;
  return { id: `t-${testId}`, kind: 'honor', honor };
}

/** mulberry32 — a tiny seeded PRNG for repeatable tests. */
export function seededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
