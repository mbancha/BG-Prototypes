# Sol toolbox

Select the modules the design needs through [the bootstrap command](../../README.md#create-a-game).
Imports resolve within the game's own `src/kernel/`. The framework has no
runtime imports into games.

| Module | Responsibilities | Dependencies |
|---|---|---|
| `types` | Seat identifiers and serializable event records | None |
| `rng` | Seeded state, dice, shuffles and picks | None |
| `board` | Square/hex grids, graphs, tracks, adjacency, paths and region algorithms | `types` |
| `zones` | Ordered containers, dealing, drawing, reshuffle and supply counts | `rng` |
| `econ` | Resource pools, costs, income, caps and transfers | None |
| `flow` | Turn order, phases, rounds, passing, extra turns and awaiting seats | `types` |
| `decide` | Pending choices and frame stacks for effects | `types` |
| `simultaneous` | Sealed commitments, individual choices and joint reveal | `types` |
| `outcome` | Ranking, ties, explicit winners, co-op outcomes and score breakdowns | `types` |
| `harness` | Seeded random-legal fuzzing, invariant checks and replay | None |
| `session` | Validated setup, state snapshots, undo, save, replay, policy and simulation | `rng` |
| `solo` | Cancelable scheduling of decisions owed by bots or forced actions | `session` |

## Solo play

Supply a `GameRules` object to `GameSession.start` in the browser and to
`simulate` in headless tests. The game validates and resolves every setup
setting, role, seat and seed in `setup`. Return the same resolved
configuration when parsing a saved setup. Use a seed in the range
0–4294967295. Store any rule RNG in the state.

Return the actor and legal actions from `decision`, including when a seat
other than the current turn owner must react. Use `forced` for an automatic
action, including a pass with no legal response. Use ordinary legal actions
for voluntary choices, even when there is only one option. Return `null`
when play ends. For simultaneous play, return a seat with a choice still due,
project only that actor's information, and reveal commitments when the rules
permit them.

Render a seat's `observe` result and submit decisions through
`session.submit`. Bot policies also use `observe` and receive the seat's
legal actions and a separate deterministic RNG. They should return one of
those actions. The session checks that it was offered and applies the game's
validation to a draft. Treat live state as read-only outside the rules.

Call `SoloScheduler.sync` after each accepted action or change to speed or
pause. Call `cancel` when leaving play, restarting, resuming or undoing.
Use the callback to submit the action and enqueue any public component
changes. A paused scheduler still resolves forced bookkeeping. The game owns
presentation timing and controls.

## Persistence and checks

Read compatible saves when entering Setup. Save only after Start, accepted
actions or Undo. Resume restores a versioned record of resolved configuration
and actions. Bump the rules version when changes invalidate existing records.
Undo rewinds through automatic consequences to the previous human decision.
If the design restricts rewinding after a reveal, enforce that rule in the UI
before invoking Undo.

Use `playtestExport` to attach game-specific telemetry to the replay record.
Replay actions can contain private decisions, so expose full exports only
where appropriate for designers. Use `simulate` with the game's policy to run
all seats headlessly. Use `harness.fuzz` for coverage with random legal actions.
The preserved [mechanism fixtures](tests/mechanisms.test.ts) exercise the
primitives without bringing a playable game into the creation workflow.
