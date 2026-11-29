# Prototype automation

Use the [spec template](.claude/skills/board-game-prototype/references/spec-template.md)
to describe the playtest question, rules and intended solo lineup. The coding
agent follows the [prototyping playbook](.claude/skills/board-game-prototype/SKILL.md),
[bootstraps a dedicated repository](README.md#create-a-game), and records
implementation decisions, worktree checks and review evidence there.

## Verify locally and in GitHub Actions

From the framework root, `npm run verify` covers toolbox types, focused
tests, and new empty and module-selected bootstraps. See
[the framework setup commands](README.md#verify-the-framework) for installing
the matching browser.

In a bootstrapped game repository, install dependencies with `npm ci` and
Chromium with `npx playwright install chromium`. Run `npm run verify` for
unit tests, the production build and browser checks. Extend
`scripts/smoke.mjs` with the game's Setup, human decision, bot turns,
inspection, Undo and Resume journey. Save screenshots and run the game's
seeded simulations. State which builds, seeds and viewport sizes were checked.

The bootstrap includes a GitHub Actions verification workflow. It runs these
checks and retains browser artifacts when the game's check produces them.
Existing GALAX verification and publishing for GALAX and SPYPUNK use the
framework repository's legacy workflows.

## Set up a game repository on GitHub

1. Give the coding agent access to the dedicated repository and set its Git
   remote. If working through GitHub CLI, the credential must permit pushing
   branches and creating pull requests. A credential scoped to selected
   repositories may need the new repository added to its access.
2. Enable GitHub Actions. In **Settings → Pages**, choose **GitHub Actions**
   as the deployment source. Use a repository and plan that support Pages.
3. In **Settings → Environments → github-pages**, permit deployment from
   `main`. The provided workflow verifies the game, uploads `dist`, and
   deploys only from `main`.
4. After the first successful deployment, open the Pages URL and verify
   the same browser journey against the published game before sharing it
   with playtesters.
