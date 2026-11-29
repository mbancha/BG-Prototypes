# Sol repository context

[AGENTS.md](AGENTS.md) and the
[prototyping playbook](.claude/skills/board-game-prototype/SKILL.md) apply to
every new game. Use the [spec template](.claude/skills/board-game-prototype/references/spec-template.md)
and [bootstrap command](README.md#create-a-game) to create the game in its
own repository. The [player experience standard](docs/PLAYER_EXPERIENCE.md)
governs new games and changed UI flows.

## Architecture

[`kernel/toolbox/`](kernel/toolbox/README.md) holds independent TypeScript
primitives and their focused tests. Copy the modules you need into the game's
`src/kernel/`. The game owns its copy and can adapt it. Mechanism examples
live in the toolbox tests.

[`kernel/bootstrap/`](kernel/bootstrap/) holds build, test, browser and
deployment tooling. Each game supplies its own rules, setup fields, bots,
interface and browser journey.

- Keep state, configuration and actions serializable. Store game randomness in
  state. Seed bot tie-breaking separately.
- Give humans and bots the same validated action path. Schedule the seat owing
  the decision and restrict bot observations to information that seat may see.
- Keep tunable values and component data in the game repository. Choose variants
  on Setup so settings travel with saves, replays and simulations.
- Log numbered rulings in the game's `DECISIONS.md` and keep its
  `ARCHITECTURE.md` current with implemented rules and module paths.
- Run the game's checks and review browser evidence before delivery. Root-level
  `npm run verify` checks the framework itself.

## Existing games

Read the game's `ARCHITECTURE.md` and `DECISIONS.md` before changing it.

| Path | Game |
|---|---|
| [`games/galax/`](games/galax/) | GALAX, a 2–4 player space civilization prototype |
| [`games/spypunk/`](games/spypunk/) | SPYPUNK, a 2–4 player domino-placement influence game with a color-groups variant |

Each legacy game runs its npm commands from its game folder. Merges to
`main` publish them through [.github/workflows/deploy.yml](.github/workflows/deploy.yml).
