import { cpSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const framework = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const tooling = join(framework, "kernel", "bootstrap");
const toolbox = join(framework, "kernel", "toolbox", "src");
const dependencies = {
  board: ["types"],
  decide: ["types"],
  econ: [],
  flow: ["types"],
  harness: [],
  outcome: ["types"],
  rng: [],
  session: ["rng"],
  simultaneous: ["types"],
  solo: ["session"],
  types: [],
  zones: ["rng"],
};

const usage = [
  "Usage: node scripts/bootstrap.mjs <target-directory> <game-slug> [modules|all]",
  "Supply comma-separated module names, all, or omit modules for tooling only.",
  `Modules: ${Object.keys(dependencies).join(", ")}`,
].join("\n");

function bootstrap([destination, slug, selection, ...extra]) {
  if (!destination || !slug || extra.length > 0) throw new Error(usage);
  if (slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("The game slug must use lowercase letters, numbers and single hyphens.");
  }

  const requested = selection === "all" ? Object.keys(dependencies) : selection?.split(",") ?? [];
  const selected = new Set();
  function include(name) {
    if (!Object.hasOwn(dependencies, name)) throw new Error(`Unknown toolbox module: ${name}`);
    if (selected.has(name)) return;
    selected.add(name);
    dependencies[name].forEach(include);
  }
  requested.forEach(include);

  const path = resolve(destination);
  const parent = realpathSync(dirname(path));
  let target;
  try {
    target = realpathSync(path);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    target = join(parent, relative(dirname(path), path));
  }

  const local = relative(framework, target);
  if (local === "" || (!isAbsolute(local) && local !== ".." && !local.startsWith(`..${sep}`))) {
    throw new Error("The target must be outside BG-Prototypes.");
  }

  try {
    mkdirSync(target);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    if (readdirSync(target).length !== 0) throw new Error("The target directory must be empty.");
  }

  for (const name of [".github", "scripts", "src", "tests", "index.html", "tsconfig.json", "vite.config.ts"]) {
    cpSync(join(tooling, name), join(target, name), { recursive: true, errorOnExist: true, force: false });
  }
  cpSync(join(tooling, "gitignore"), join(target, ".gitignore"));
  for (const name of ["package.json", "package-lock.json"]) {
    const manifest = JSON.parse(readFileSync(join(tooling, name), "utf8"));
    manifest.name = slug;
    if (manifest.packages) manifest.packages[""].name = slug;
    writeFileSync(join(target, name), `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });
  }

  if (selected.size > 0) mkdirSync(join(target, "src", "kernel"));
  for (const name of selected) {
    cpSync(join(toolbox, `${name}.ts`), join(target, "src", "kernel", `${name}.ts`));
  }
  console.log(`Created ${slug} in ${target}`);
  if (selected.size > 0) console.log(`Copied modules: ${[...selected].sort().join(", ")}`);
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--help") {
  console.log(usage);
} else {
  try {
    bootstrap(args);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
