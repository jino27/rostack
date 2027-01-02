// Runs every static check on a game with the exact tool versions in its rokit.toml.
//
//   node check.mjs [game folder]     (default: the current folder)
//
// Exit code 0 means every check ran and passed. Anything else is 1.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const TOOLS = ["rojo", "selene", "stylua", "luau-lsp", "luau"];
// The Luau command-line tool cannot print its version.
const NO_VERSION_OPTION = new Set(["luau"]);
const DEFINITIONS = "types/roblox.d.luau";

const game = resolve(process.argv[2] ?? ".");
const rokitHome = process.env.ROKIT_ROOT || join(homedir(), ".rokit");

let failed = false;

function report(name, problem, note = "") {
  if (problem) {
    failed = true;
    console.log(`FAIL  ${name}`);
    console.log(problem.trimEnd().replace(/^/gm, "      "));
  } else {
    console.log(`ok    ${name}${note && ` (${note})`}`);
  }
}

function run(exe, args) {
  const result = spawnSync(exe, args, { cwd: game, encoding: "utf8", windowsHide: true });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  if (result.error) return { ok: false, output: `Could not run ${exe}: ${result.error.message}` };
  if (result.status !== 0) {
    return { ok: false, output: output || `Stopped with exit code ${result.status ?? result.signal}` };
  }
  return { ok: true, output };
}

function check(name, exe, args) {
  const { ok, output } = run(exe, args);
  report(name, ok ? "" : output);
  return ok;
}

// Another copy of a tool may come first on PATH, and Rokit's launcher depends on
// the folder it runs in. So run the pinned version from Rokit's storage directly.
function findTools() {
  const manifest = join(game, "rokit.toml");
  if (!existsSync(manifest)) {
    report("tools", `No rokit.toml in ${game}`);
    return null;
  }
  const pins = new Map();
  const line = /^\s*"?([\w-]+)"?\s*=\s*"([\w.-]+)\/([\w.-]+)@([\w.+-]+)"/gm;
  for (const [, alias, author, name, version] of readFileSync(manifest, "utf8").matchAll(line)) {
    pins.set(alias, { author, name, version });
  }

  const problems = [];
  const found = {};
  const suffix = process.platform === "win32" ? ".exe" : "";
  for (const tool of TOOLS) {
    const pin = pins.get(tool);
    if (!pin) {
      problems.push(`${tool}: not pinned in rokit.toml`);
      continue;
    }
    const name = pin.name.toLowerCase();
    const folder = join(rokitHome, "tool-storage", pin.author.toLowerCase(), name, pin.version);
    const exe = join(folder, name + suffix);
    if (!existsSync(exe)) {
      problems.push(`${tool}: version ${pin.version} is not installed. Run "rokit install" in the game folder.`);
      continue;
    }
    if (!NO_VERSION_OPTION.has(tool)) {
      const { ok, output } = run(exe, ["--version"]);
      const actual = ok ? output.match(/\d+\.\d+\.\d+/)?.[0] : undefined;
      if (actual !== pin.version) {
        problems.push(`${tool}: rokit.toml pins ${pin.version}, but the tool reports ${actual ?? output}`);
        continue;
      }
    }
    found[tool] = { exe, version: pin.version };
  }
  const note = Object.entries(found).map(([tool, { version }]) => `${tool} ${version}`);
  report("tools", problems.join("\n"), note.join(", "));
  return problems.length === 0 ? found : null;
}

function typeCheck(luauLsp, sourcemap) {
  if (!existsSync(join(game, DEFINITIONS))) {
    report(
      "types",
      `Missing ${DEFINITIONS}, Roblox's type definitions. Download them from\n` +
        `https://raw.githubusercontent.com/JohnnyMorganz/luau-lsp/${luauLsp.version}/scripts/globalTypes.None.d.luau`,
    );
    return;
  }
  check("types", luauLsp.exe, [
    "analyze",
    "--platform=roblox",
    "--flag:LuauSolverV2=true",
    `--definitions:@roblox=${DEFINITIONS}`,
    `--sourcemap=${sourcemap}`,
    "src",
    "tests",
  ]);
}

function runTests(luau) {
  const folder = join(game, "tests");
  const specs = existsSync(folder)
    ? readdirSync(folder, { recursive: true }).filter((file) => file.endsWith(".spec.luau")).sort()
    : [];
  if (specs.length === 0) {
    report("tests", "No tests/*.spec.luau files found");
    return;
  }
  const problems = [];
  for (const spec of specs) {
    const { ok, output } = run(luau.exe, [join("tests", spec)]);
    if (!ok) problems.push(`${spec}\n${output}`);
  }
  report("tests", problems.join("\n"), `${specs.length} file${specs.length === 1 ? "" : "s"}`);
}

const tools = findTools();
if (tools) {
  const temp = mkdtempSync(join(tmpdir(), "studstax-check-"));
  try {
    const sourcemap = join(temp, "sourcemap.json");
    check("format", tools.stylua.exe, ["--check", "src", "tests"]);
    check("lint", tools.selene.exe, ["src", "tests"]);
    if (check("sourcemap", tools.rojo.exe, ["sourcemap", "--include-non-scripts", "--output", sourcemap])) {
      typeCheck(tools["luau-lsp"], sourcemap);
    } else {
      report("types", "Not run, because the sourcemap failed");
    }
    runTests(tools.luau);
    check("build", tools.rojo.exe, ["build", "--output", join(temp, "game.rbxl")]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

console.log(failed ? "\nStatic checks FAILED" : "\nStatic checks passed");
process.exitCode = failed ? 1 : 0;
