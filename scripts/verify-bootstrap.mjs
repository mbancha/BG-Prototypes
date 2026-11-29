import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const command = fileURLToPath(new URL("./bootstrap.mjs", import.meta.url));
const root = mkdtempSync(join(tmpdir(), "sol-bootstrap-"));
const npm = process.env.npm_execpath;

function run(args, cwd) {
  const result = spawnSync(process.execPath, args, { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `Command failed: ${args.join(" ")}`);
}

try {
  const clean = join(root, "clean");
  run([command, clean, "clean-bootstrap"]);
  assert.deepEqual(readdirSync(join(clean, "src")), ["main.tsx"]);
  assert.ok(existsSync(join(clean, ".github", "workflows", "deploy.yml")));
  run([npm, "ci", "--no-audit", "--no-fund"], clean);
  run([npm, "run", "verify"], clean);

  const selected = join(root, "selected");
  run([command, selected, "module-bootstrap", "board,zones,solo"]);
  assert.deepEqual(readdirSync(join(selected, "src", "kernel")).sort(), [
    "board.ts", "rng.ts", "session.ts", "solo.ts", "types.ts", "zones.ts",
  ]);
  run([npm, "ci", "--no-audit", "--no-fund"], selected);
  run([npm, "run", "build"], selected);

  const invalid = join(root, "invalid");
  const rejection = spawnSync(process.execPath, [command, invalid, "invalid-bootstrap", "unknown"], { encoding: "utf8" });
  assert.equal(rejection.status, 1);
  assert.match(rejection.stderr, /Unknown toolbox module/);
  assert.equal(existsSync(invalid), false);
} finally {
  rmSync(root, { recursive: true, force: true });
}
