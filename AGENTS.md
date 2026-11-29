# Instructions for digital prototype work

Read [CLAUDE.md](CLAUDE.md) for architecture and the
[prototyping playbook](.claude/skills/board-game-prototype/SKILL.md) for the
implementation workflow. These instructions apply to human developers and
coding assistants.

For a new game, start with the [spec template](.claude/skills/board-game-prototype/references/spec-template.md),
then use [the bootstrap command](README.md#create-a-game) to create a dedicated
repository outside BG-Prototypes. Copy the toolbox modules the design needs.
Keep the game's source, assets, tests, print tooling and deployment in that
repository. Record sensible defaults for open design details in its
`DECISIONS.md`.

The [player experience standard](docs/PLAYER_EXPERIENCE.md) applies to new
games and changed UI flows. Start from Setup with a valid solo lineup,
protect private information, build bots alongside the rules, and verify the
human journey in a browser. Keep acceptance evidence in the game repository.

For an existing game, read its `ARCHITECTURE.md` and `DECISIONS.md` before
editing. Keep games standalone. Changes to migration or print outputs require
explicit scope.
