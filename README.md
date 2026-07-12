# Hand Betting Game

_by Miqdad_

A web-based **higher-or-lower betting game** played with Mahjong tiles. Each
round deals a hand of tiles; you call whether the *next* hand's total will be
higher or lower. Dragons and Winds change value as you win and lose, and pushing
any of them to the edge ends the game.

Built with React + TypeScript + Vite. The whole rules engine is pure and
unit-tested, so the UI stays a thin shell over it — which is exactly what makes
the game easy to extend.

---

## How to play

- **New Game** from the landing page deals your first hand of three tiles.
- The hand shows each tile's current value and a running **total**.
- Choose **Bet Higher** or **Bet Lower** for the next hand:
  - Guess the direction of the next total correctly → **win** the round.
  - Guess wrong → **lose** the round.
  - Exact tie → **push** (nothing changes).
- The **History** strip keeps the previous hands and how each one resolved.
- **Exit** returns you to the landing page at any time (it asks first — leaving
  abandons the run). Refreshing mid-game resumes where you left off.

### Tile values

| Tile | Value |
| --- | --- |
| Number tiles (1–9) | Their face value — never changes. |
| Dragons & Winds (honor tiles) | Start at **5**. |

**Dynamic scaling:** when a bet resolves, every honor tile in the hand you bet
on goes up by 1 on a win and down by 1 on a loss. The change is tracked per
honor type (e.g. every Red Dragon shares one value), so the board shifts as
you play.

### How the game ends

- Any honor tile's value reaches **0** or **10**, or
- The draw pile runs out for the **3rd** time.

When the draw pile empties (1st and 2nd time) the discard pile is shuffled into
a fresh draw pile, so the pool stays at one 136-tile deck — never more than 4
copies of a tile in play. The third time ends the game.

### Scoring

A correct bet adds the revealed hand's total to your score, so bigger swings —
and inflated honor tiles — are worth more. The top 5 scores are kept on a local
leaderboard; tied scores share a rank, and the earlier score keeps the higher
spot.

---

## Tech stack

- **React 19 + TypeScript** — typed components and game state.
- **Vite** — dev server and build.
- **Vitest + Testing Library** — unit tests for the rules engine.
- **Tailwind CSS v4** — utility-first styling, with the design tokens, theme,
  and keyframes defined once in `src/styles/globals.css`.

No state-management library and no backend: game state lives in a hook over a
pure engine, and the leaderboard persists to `localStorage`.

---

## Project structure

```
src/
  game/                 # Pure, framework-free game logic (fully unit-tested)
    config.ts           # Every tunable rule in one place
    types.ts            # Domain types
    deck.ts             # Build / shuffle / value / draw + reshuffle
    engine.ts           # createGame + placeBet — the two state transitions
    tileDisplay.ts      # Tile glyphs, names, colours (presentation only)
    *.test.ts           # Vitest suites
  hooks/
    useGame.ts          # React binding over the engine
    useLeaderboard.ts   # localStorage-backed top 5
  components/
    Tile, Hand, BetControls, PileCounter, ValuesPanel,
    HistoryStrip, Leaderboard         # Presentational components (Tailwind)
    screens/            # Landing / Game / GameOver
  styles/
    globals.css         # Tailwind import + theme tokens, keyframes, base
  App.tsx               # Routes between the three screens
```

The guiding rule: **logic never imports React, and components never reinvent
logic.** To add a feature you usually touch `engine.ts` (a new transition) plus
one component to surface it. Styling is Tailwind utilities in the components,
with shared tokens (colours, radii, shadows, animations) centralised in
`globals.css` so the whole theme is tunable from one file.

### Why it's built to extend

- **One config file.** Hand size, honor base value, the 0/10 bounds, the
  reshuffle limit, and the scoring formula all live in `config.ts`.
- **Pure transitions.** `createGame` and `placeBet` take state in and return new
  state out, with randomness injected — trivial to test and reason about.
- **Data-driven tiles.** Adding a new tile type or restyling tiles is a change
  to `tileDisplay.ts`, not the rules.

---

## Getting started

Requires Node 18+.

```bash
npm install      # install dependencies
npm run dev      # start the dev server (prints a local URL)
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm test         # run the unit tests
```

---

## Assumptions & rule interpretations

The brief leaves a few details open. These are the assumptions I made (all easy
to change in `config.ts` / `engine.ts`):

- **Hand size is 3 tiles.** The brief refers to a hand's *tiles* and *total*, so
  a hand is several tiles summed. Configurable.
- **A "deck"** is the standard 136-tile set: three number suits (1–9 ×4) plus
  four Winds and three Dragons (×4 each). No flowers/seasons.
- **Honor scaling applies to the hand you bet on.** The round belongs to the
  hand on the table when the bet is placed, so that hand's honor tiles scale
  (and can end the game) — the newly revealed hand is next round's table.
- **Ties are a push** — neither a win nor a loss, so no scaling and no points.
- **Score** is the sum of the totals of the hands you bet correctly on.

---

## What I wrote vs. where I used AI

To be upfront: I used AI as a coding assistant throughout, which the brief
allows. Here's how the work actually split.

The thinking was mine. I chose to keep all the game rules in a pure,
framework-free engine and treat React as a thin layer on top, because I knew the
onsite would involve extending the code and I wanted the logic easy to reason
about and test. The stack, the way the state is modelled, the calls where the
brief was vague (hand size, treating ties as a push, how scoring works), and the
visual direction were all my decisions.

AI helped me move faster on the parts that are mostly typing — scaffolding the
components, writing the Tailwind classes, and drafting the unit tests from cases
I described. I went back over all of it, restructured and renamed things to
match how I wanted the project organised, and rewrote anything that didn't read
the way I would write it.

I verified the result myself: `npm run build`, `npm run lint`, and `npm test`
all pass, and I played through the win, lose, reshuffle, and both game-over
paths to confirm they match the brief.
