---
name: board-game-prototype
description: Build and iterate on standalone digital board games with the Sol toolbox, solo setup, game-specific bots, seeded simulation and browser verification.
---

# Board game prototyping

## Start with the design

1. Read [AGENTS.md](../../../AGENTS.md), [CLAUDE.md](../../../CLAUDE.md) and
   the [player experience standard](../../../docs/PLAYER_EXPERIENCE.md).
   For an existing game, read its `ARCHITECTURE.md` and `DECISIONS.md`.
2. Use the [spec template](references/spec-template.md). Identify the first
   playtest question, the decisions that exercise it and the information the
   player needs together. Record sensible defaults for open design details
   in the game's `DECISIONS.md`.
3. [Bootstrap a dedicated game repository](../../../README.md#create-a-game)
   outside BG-Prototypes. Select modules using the
   [toolbox list](../../../kernel/toolbox/README.md). Keep source, assets, tests,
   print tooling and publishing in that game repository.

## Rules, setup and bots

- Keep state, actions and resolved setup as plain serializable data. Store
  seeded game randomness in state and validate every action at the rule layer.
- Show Setup on first visit, reload and return to a new session. Show a
  valid one-click Start game with one human and the stated default number of
  bots. For variable counts, fill the other seats with bots and validate
  role, team and faction constraints. Make alternative multiplayer explicit.
- Label game settings, units, legal values, dependencies and effective
  defaults. Include a seed. Use the same setup parser for browser sessions
  and headless simulation. Persist resolved settings, lineup and seed in
  the replay. Offer Resume on Setup when a compatible save exists. Editing
  setup fields leaves the save available.
- List every decision with its owner, including setup, interrupts, optional
  spends, simultaneous choices and endgame. Enumerate legal actions for the
  current decision. Advance forced bookkeeping and forced passes
  automatically. Keep consequential responses and voluntary passes explicit.
- Give bots the acting seat's observation and legal actions. Withhold
  opposing hidden components, deck order and sealed choices. Separate bot
  tie-breaking from rule randomness, and use the same validated action
  path for people and bots. Implement policies for the game's objectives,
  roles and teams in the first playable. Keep random legal play for
  fuzzing and a comparison baseline.
- Schedule work by the seat owing a decision. Queue visible changes in
  order. Offer pause and speed controls, and cancel stale schedules on
  undo, resume, restart and game end.

See the [toolbox integration contract](../../../kernel/toolbox/README.md)
for setup, persistence, policy, scheduling and replay APIs.

## Mechanism cookbook

Find your mechanism, use that seam. Every row has a worked, runnable example
in [the mechanism fixtures](../../../kernel/toolbox/tests/mechanisms.test.ts).

| Mechanism | Reach for |
|---|---|
| Tile laying on an open table | `board.openGrid` + `growExtent`/`withinLimit` |
| Fixed printed board | `board.squareGrid(w, h)` |
| N-in-a-row / pattern win | `board.linesIn` + `outcome.finish({winners})` |
| Hex map | `board.hexGrid`, `hexDistance` |
| Point-to-point map, rail/route networks | `board.graph` + `pathTo` / `distances` |
| Rondel, race track, price track | `board.track` |
| Area majority / control | `board.groups` + `board.majority` |
| Enclosure, Go-style liberties, sealed regions | `board.perimeter` / `isSealed` |
| Hand management, decks, discards | `zones` + `drawTo` |
| Deck-building (personal deck + reshuffle) | `zones.draw({ reshuffleFrom, rng })` |
| Market / card row that refills | `zones.refillRow` |
| Trick-taking, follow suit | per-seat zones + legality in `legalActions` |
| Worker placement, blocking | a zone per action space + `flow.passSeat` / `allPassed` |
| Action points | `flow.spend` / `f.actions` |
| Phases in a turn (production, politics…) | `flow.setPhase` |
| Rounds, ages, eras | `flow.beginRound` (+ swap the deck feeding the row) |
| Variable turn order / initiative | `flow.beginRound(f, newOrder)`, `rotated`, `snake` |
| Simultaneous selection, drafting, sealed bids | `simultaneous.beginSealed` / `commitChoice` / `revealChoices` |
| Extra turns, reactions, interrupts | `flow.grantTurn` |
| Player elimination / last one standing | `flow.eliminate` + `survivors` |
| Dice, push-your-luck, random events | `rng.roll` / `rollMany` on `state.rng` |
| Resource economies, production, corruption caps | `econ.pay` / `produce` / `clampTo` |
| Trading between players | `econ.transfer` |
| Auctions and bidding | a frame in `decide` asking each seat, `pending.who` |
| Targeted attacks, "victim discards" | `pending.who` ≠ the active player |
| Chained / multi-step card effects | frames: `pushFrame`, `f.ph`, `setReturn` |
| Co-operative games, solo | `outcome.finish({ coop })` |
| Teams | rank team totals, `winners` = all members |
| Scoring from many sources | `outcome.Breakdown` per player |

The conformance tests use small rules fixtures that play to completion under
the fuzzer. The toolbox tests also cover sealed choices and solo sessions.

## What every prototype must have

| Artifact | Why |
|---|---|
| Game configuration | Tunable values and variant settings in one place. |
| Component data file (`cards.json` etc.) | Data-driven pieces; derive what can be derived (points from symbols, etc.) rather than storing it twice. |
| `legalActions(state)` | The action space. Bots, fuzzing and simulation all depend on it. |
| `ARCHITECTURE.md` | Current rules as built + module map. The next session's context. |
| `DECISIONS.md` | Numbered rulings where the spec was silent, with the reasoning. Keep the active ruling and reasoning; Git retains earlier revisions. |
| Tests | Targeted rules cases, plus `fuzz()` with invariants checked after every action, plus a replay test. |
| Simulation | Seeded headless runs answering balance questions ("does seat 1 win too much?"). |
| Playtest export | Resolved setup, seed, replay actions and counters that answer the playtest question. |
| `scripts/smoke.mjs` | Headless-browser boot-and-play check for UI-visible changes. |

## Working rituals

- **Tune through config/data, not code.** If a request is "make X worth 2",
  it should be a one-line data edit. If it isn't, that's a signal the value
  is hardcoded in the wrong place — fix that first.
- **Variants are runtime toggles, not branches or forks.** The designer
  wants to A/B two scoring rules in one sitting; a setup-screen switch beats
  a git branch every time.
- **Every silent-spec question becomes a `DECISIONS.md` entry** in the same
  edit that implements it.
- **Make illegal states unrepresentable at the rule layer.** Legality
  (protections, limits, supply) belongs in the primitive mutation helpers so
  every effect inherits it, rather than being re-checked per effect.
- **Never park a prompt whose only legal answers are unaffordable.** Filter
  the options when you build the `Pending`, not when the answer arrives.
- **Big mechanic pivots are normal.** When one lands, update
  ARCHITECTURE.md's rule list in the same commit, and fix the tests that
  encoded the old rule rather than working around them.
- **Verify before pushing**: `npm test` and `npm run build` at minimum; for
  UI-visible changes, drive it in a real browser (`npm run smoke`) and
  actually look at the screenshot. Report what you actually ran.

## First playable and acceptance

Sketch the representative decision at ordinary desktop and tablet sizes
before laying out the play screen. Generate coherent raster assets to convey
each meaningful component identity. Reuse the identities through gameplay,
previews, reveals and inspection. Bind mutable values to game data and review
contrast and silhouettes at actual play sizes.

Build the smallest complete loop around the design's decisions and objectives,
with Setup and strategic bots in the first playable. Show the current decision,
its legal targets and important information directly. Provide hover, focus and
single-tap inspectors for other authorized information. Animate consequential
changes at their source and destination. Provide clear reduced-motion feedback.

Verify strategic behavior in seeded positions with expected actions or stated
alternatives. Change unseen information and confirm bot choices stay the same
with the same observation and bot seed. Run complete bot games across supported
counts and representative variants, identifying the seeds, results, stalls,
loops and observed strategy weaknesses.

Extend the production-browser check to verify the default lineup, a setting
that changes play, a human decision and automatic bot responses, inspection,
Undo across a bot move, and save/reload through Setup and Resume. Review
ordinary and crowded screenshots at desktop and tablet sizes and watch rapid
bot moves with the log closed. Record the evidence, replay seed and limitations
in the game repository. See the full
[player experience standard](../../../docs/PLAYER_EXPERIENCE.md).
