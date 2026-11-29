# Sol board game prototyping framework

Build a standalone digital game around the tabletop decisions you want to
playtest. New games open on Setup and default to one human playing against
game-specific bots. Each game owns its rules, interface, assets, tests and
deployment in a dedicated repository.

## Create a game

1. Write a design brief using the [spec template](.claude/skills/board-game-prototype/references/spec-template.md).
   Identify the first playtest question, the decisions that test it, and the
   information a player needs to make them.
2. Read [AGENTS.md](AGENTS.md), the [prototyping playbook](.claude/skills/board-game-prototype/SKILL.md)
   and the [player experience standard](docs/PLAYER_EXPERIENCE.md).
3. From this repository, scaffold a new directory beside it. This example selects
   session history and bot scheduling. Use [the toolbox list](kernel/toolbox/README.md)
   to select the primitives your design needs.

```bash
node scripts/bootstrap.mjs ../your-game your-game session,solo
cd ../your-game
git init -b main
npm ci
npx playwright install chromium
npm run verify
```

Use Node 22.12 or later. On Windows, use cmd.exe if PowerShell blocks npm scripts.
The target directory must be new or empty, with an existing parent outside
BG-Prototypes. Omit the list for tooling alone or pass `all` to copy the entire
toolbox. `node scripts/bootstrap.mjs --help` lists the module names.

Build the game's Setup screen, rules, components and bot policies from the
brief. Replace the production-document smoke check with the game's human/bot
journey. Capture actual browser and seeded simulation results in the game
repository. See [AUTOMATION.md](AUTOMATION.md) for repository setup and publishing.

## Verify the framework

```bash
npm ci
npm exec --yes --package playwright@1.62.1 -- playwright install chromium
npm run verify
```

Verification type-checks the toolbox, runs the focused tests and mechanism
fixtures, and builds fresh bootstraps with and without game modules. It opens
the clean production build in Chromium. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`
to use an existing Chromium installation.

## Existing prototypes

The [playtest catalog](https://mbancha.github.io/BG-Prototypes/) hosts
[GALAX](games/galax/README.md) and [SPYPUNK](games/spypunk/README.md). These
games use their own existing build commands. Run npm commands from the
respective game folder. Pushing `main` publishes both to their existing Pages
URLs. See each game's `ARCHITECTURE.md` and `DECISIONS.md` before editing it.
