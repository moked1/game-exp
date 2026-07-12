/**
 * Top-5 leaderboard backed by localStorage.
 *
 * Persistence is intentionally tiny and defensive: any read/write can fail
 * (private mode, quota, corrupted JSON) and the hook simply falls back to an
 * empty board rather than crashing the app.
 */

import { useCallback, useState } from 'react';

export interface ScoreEntry {
  name: string;
  score: number;
  date: string; // ISO timestamp
}

const STORAGE_KEY = 'penny-mahjong.leaderboard';
const MAX_ENTRIES = 5;

function readStorage(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScoreEntry[]) : [];
  } catch {
    return [];
  }
}

function writeStorage(entries: ScoreEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Persistence is best-effort; ignore storage failures.
  }
}

/** Sort high-to-low — ties go to whoever scored first — and keep the top entries. */
function rank(entries: ScoreEntry[]): ScoreEntry[] {
  return [...entries]
    .sort((a, b) => b.score - a.score || a.date.localeCompare(b.date))
    .slice(0, MAX_ENTRIES);
}

export interface UseLeaderboard {
  scores: ScoreEntry[];
  /** True if `score` would earn a spot — a tie doesn't bump the earlier holder. */
  qualifies: (score: number) => boolean;
  /** Add a score and persist the new top-5. */
  submit: (name: string, score: number) => void;
}

export function useLeaderboard(): UseLeaderboard {
  const [scores, setScores] = useState<ScoreEntry[]>(() => rank(readStorage()));

  const qualifies = useCallback(
    (score: number) => score > 0 && (scores.length < MAX_ENTRIES || score > scores[scores.length - 1].score),
    [scores],
  );

  const submit = useCallback((name: string, score: number) => {
    setScores((previous) => {
      const entry: ScoreEntry = {
        name: name.trim() || 'Anonymous',
        score,
        date: new Date().toISOString(),
      };
      const next = rank([...previous, entry]);
      writeStorage(next);
      return next;
    });
  }, []);

  return { scores, qualifies, submit };
}
