// Runs one game's scripts in the small Roblox imitation, and checks types and lint.
//
//   node evals/harness/harness.mjs <game folder> <suite>     (a file name in evals/suites)
//
// Uses the tools pinned in the game template, from Rokit's storage. Needs no Studio and no network.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const ROOT = resolve(HERE, "..", "..");
// Roblox's type definitions, 0.7 MB and not in Git. The pilot has a copy.
const DEFINITIONS = process.env.STUDSTAX_TYPES || resolve(ROOT, "..", "slam-pilot", "types", "roblox.d.luau");

const pins = new Map(
  [...readFileSync(join(ROOT, "templates", "game", "rokit.toml"), "utf8").matchAll(/^([\w-]+)\s*=\s*"([^/]+)\/([^@]+)@([^"]+)"/gm)].map(
    ([, alias, author, name, version]) => [alias, [author.toLowerCase(), name.toLowerCase(), version]],
  ),
);
function tool(alias) {
  const [author, name, version] = pins.get(alias);
  const exe = join(process.env.ROKIT_ROOT || join(homedir(), ".rokit"), "tool-storage", author, name, version, name + (process.platform === "win32" ? ".exe" : ""));
  if (!existsSync(exe)) throw new Error(`${alias} ${version} is not installed (looked at ${exe})`);
  return exe;
}
const run = (exe, args, cwd) =>
  new Promise((done, fail) => {
    const child = spawn(exe, args, { cwd, windowsHide: true, timeout: 60_000 });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("error", fail);
    child.on("close", (status, signal) => done({ status, output, stopped: signal !== null }));
  });

const quote = (text) => {
  let level = "=";
  while (text.includes(`]${level}]`)) level += "=";
  return `[${level}[\n${text}]${level}]`;
};

let schema;
// Class names, parents and members, from the type definitions.
function readSchema() {
  if (schema) return schema;
  if (!existsSync(DEFINITIONS)) throw new Error(`Missing ${DEFINITIONS}. Set STUDSTAX_TYPES to a roblox.d.luau file.`);
  const classes = new Map();
  let current;
  const globals = new Set();
  for (const line of readFileSync(DEFINITIONS, "utf8").split(/\r?\n/)) {
    const global = line.match(/^declare (?:function )?(\w+)(?=[:<(])/);
    if (global) globals.add(global[1]);
    const start = line.match(/^declare extern type (\w+)(?: extends (\w+))? with( end)?$/);
    if (start) {
      current = start[1].startsWith("Enum") || start[3] ? undefined : start[1];
      if (!start[1].startsWith("Enum")) classes.set(start[1], { parent: start[2] ?? "", members: new Map() });
    } else if (line === "end") current = undefined;
    else if (current) {
      const method = line.match(/^\s+(?:@\S+.*\s)?function (\w+)\(/);
      const property = line.match(/^\s+(?:@\[.*\]\s*)?(?:read )?(\w+): (.+)$/);
      if (method) classes.get(current).members.set(method[1], "method");
      else if (property) {
        const type = property[2].trim();
        classes.get(current).members.set(property[1], type.startsWith("RBXScriptSignal") ? "signal" : type);
      }
    }
  }
  const lines = [...classes].map(
    ([name, { parent, members }]) =>
      `["${name}"]={parent="${parent}",members={${[...members].map(([key, type]) => `["${key}"]=${JSON.stringify(type.replace(/\s+/g, " "))}`).join(",")}}}`,
  );
  // Split up, because one huge table constructor is slow to compile.
  schema = `local SCHEMA: {[string]: any} = {}\n${lines.map((line) => line.replace(/^(\[.+?\])=/, "SCHEMA$1=")).join("\n")}\nlocal GLOBALS: {[string]: boolean} = {${[...globals].map((name) => `["${name}"]=true`).join(",")}}\n`;
  return schema;
}

function readGame(game) {
  const files = [];
  for (const side of ["shared", "server", "client"]) {
    const folder = join(game, "src", side);
    if (!existsSync(folder)) continue;
    for (const entry of readdirSync(folder, { recursive: true }).sort()) {
      const path = `${side}/${entry.replaceAll("\\", "/")}`;
      const folders = path.split("/");
      const file = folders.pop();
      if (file.endsWith(".model.json")) {
        const model = JSON.parse(readFileSync(join(folder, entry), "utf8"));
        files.push({ path, folders, name: file.slice(0, -11), class: model.className ?? model.ClassName, source: "" });
        continue;
      }
      const match = file.match(/^(.+?)(\.server|\.client)?\.luau?$/);
      if (!match) continue;
      const kind = { ".server": "Script", ".client": "LocalScript" }[match[2]] ?? "ModuleScript";
      files.push({ path, folders, name: match[1], class: kind, isInit: match[1] === "init", source: readFileSync(join(folder, entry), "utf8").replaceAll("\r\n", "\n") });
    }
  }
  const rows = files.map(
    (file) => `{path="${file.path}",folders={${file.folders.map((name) => `"${name}"`).join(",")}},name="${file.name}",class="${file.class}",isInit=${Boolean(file.isInit)},source=${quote(file.source)}}`,
  );
  return `local FILES: {any} = {\n${rows.join(",\n")}\n}\n`;
}

export async function behaviour(game, suite) {
  const temp = mkdtempSync(join(tmpdir(), "studstax-harness-"));
  try {
    const part = (name) => readFileSync(join(HERE, name), "utf8").replace(/^local (Values|World) = /m, "$1 = ");
    const program = [
      readSchema(),
      readGame(game),
      "local Values: any, World: any, SEED: number\n",
      `do\n${part("values.luau")}\nend\n`,
      `do\n${part("world.luau")}\nend\n`,
      readFileSync(join(HERE, "check.luau"), "utf8"),
      readFileSync(join(HERE, "..", "suites", `${suite}.luau`), "utf8"),
    ].join("\n");
    writeFileSync(join(temp, "run.luau"), program);
    const { status, output, stopped } = await run(tool("luau"), ["run.luau"], temp);
    const rows = output.split(/\r?\n/).filter((line) => line.startsWith("@")).map((line) => line.slice(1).split("\t"));
    const checks = rows.filter(([kind]) => kind === "CHECK").map(([, name, result, note]) => ({ name, passed: result === "pass", note }));
    const gaps = rows.filter(([kind]) => kind === "GAP").map(([, name, what]) => `${name}: ${what}`);
    const works = rows.some(([kind, result]) => kind === "BASICS" && result === "pass");
    if (stopped) {
      // A game that never yields would freeze Roblox too.
      const names = [...readFileSync(join(HERE, "..", "suites", `${suite}.luau`), "utf8").matchAll(/^check\("([^"]+)"/gm)].map(([, name]) => name);
      for (const name of names) if (!checks.some((check) => check.name === name)) checks.push({ name, passed: false, note: "the code never stopped running" });
    } else if (status !== 0) gaps.push(`the harness stopped: ${output.slice(-600)}`);
    return { checks, gaps, works };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

export async function staticChecks(game) {
  const temp = mkdtempSync(join(tmpdir(), "studstax-static-"));
  try {
    const sourcemap = join(temp, "sourcemap.json");
    const map = await run(tool("rojo"), ["sourcemap", "--include-non-scripts", "--output", sourcemap], game);
    const types =
      map.status === 0
        ? await run(tool("luau-lsp"), ["analyze", "--platform=roblox", "--flag:LuauSolverV2=true", `--definitions:@roblox=${DEFINITIONS}`, `--sourcemap=${sourcemap}`, "src"], game)
        : map;
    const lint = await run(tool("selene"), ["--allow-warnings", "--display-style=quiet", "src"], game);
    const tidy = (text) => text.split(/\r?\n/).filter((line) => line.trim() && !/^\[(INFO|WARN)\]/.test(line)).map((line) => line.slice(line.indexOf("src"))).slice(0, 4).join(" ; ");
    return [
      { name: "the code passes the strict type check", passed: types.status === 0, note: types.status === 0 ? "" : tidy(types.output) },
      { name: "the code has no lint errors", passed: lint.status === 0, note: lint.status === 0 ? "" : tidy(lint.output) },
    ];
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

// Everything that can be checked about one finished game.
export async function grade(game, suite) {
  const [{ checks, gaps, works }, still] = await Promise.all([behaviour(game, suite), staticChecks(game)]);
  // Untouched starting files also pass these two, so they count only when something works.
  const counted = still.map((check) => (works ? check : { ...check, passed: false, note: check.note || "not counted, because the basic action does not work" }));
  return { checks: [...checks, ...counted], gaps };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checks, gaps } = await grade(resolve(process.argv[2]), process.argv[3]);
  for (const { name, passed, note } of checks) console.log(`${passed ? "ok  " : "FAIL"} ${name}${note ? `  (${note})` : ""}`);
  for (const gap of gaps) console.log(`GAP  ${gap}`);
}
