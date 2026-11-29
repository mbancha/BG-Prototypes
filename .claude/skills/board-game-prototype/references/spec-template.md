# Game design brief

## 1. First playtest question

Describe the game, intended playtime and what this build should help decide.
Name a representative choice that exercises that question. List the
information the player must see together, the actions they can take, and the
consequences they need to compare. State what you will observe or count.

## 2. Components and rules

List the components the design uses, their quantity, their identity and the
data printed on each. Include exact unique text where it already exists.
Describe how the game starts, how state changes, legal targets and costs,
interrupts, simultaneous commitments and when each rule matters. State the
end condition, how the outcome is determined and how ties are handled.

## 3. Setup

List legal player counts and the intended test count. State the default
lineup as one human plus a specific number of bots. For games with roles,
teams or factions, document seat assignments and constraints. If optional
multiplayer is in scope, describe its alternative setup.

For every setting that changes play, give its in-game label, effective default,
units, allowed values and dependencies. Identify an observable result of
changing it. Include a reproducible seed and choose a sensible default.
Describe how compatible saves should appear on Setup.

## 4. Decisions and bots

For each decision, specify the phase, actor, legal options, what the actor can
see, and when play can advance automatically. Include interactive setup, turns,
optional spends, targeting, reactions, simultaneous choices and endgame
decisions where applicable. Separate forced passes from voluntary choices.

Describe each bot's strategic priorities against the game's objectives and
any differences by role or team. Give a situation and expected choice that
test each priority. Identify private information to vary in a seeded test with
the same permitted observation.

## 5. Interface and evidence

Use the [player experience standard](../../../../docs/PLAYER_EXPERIENCE.md).
Sketch a representative decision at desktop and tablet sizes. List the
component identities that need artwork, and the live data displayed with
them. Describe direct actions, inspectable information and the source and
destination of visible changes.

Define an ordinary and a crowded browser checkpoint. Cover Setup, a changed
setting, automated bot responses, mouse/keyboard/tap inspection, Undo and
Resume. Record screenshot sizes, build results, simulation and replay seeds,
stalls or loops, and observed bot weaknesses.

## 6. Open design details

Identify unanswered questions and the defaults easiest to test and revise.
Record each implemented default, its rationale and the associated playtest
question in the game's `DECISIONS.md`. Keep alternative settings in the
game's config or component data where the designer can change them.
