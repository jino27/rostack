// node --test scripts/arise.test.mjs
// Every folder is a new temporary one.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("arise.mjs", import.meta.url));
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TEMPLATE = join(ROOT, "templates", "game");

function folder(t, files = {}, name = "sky-race") {
  const temp = mkdtempSync(join(realpathSync(tmpdir()), "studstax-arise-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const game = join(temp, name);
  mkdirSync(game);
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(game, file)), { recursive: true });
    writeFileSync(join(game, file), text);
  }
  return game;
}

function arise(...args) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
  return { status, output: stdout + stderr };
}

// Path to contents and time changed, so a rewrite with the same text is noticed too.
function snapshot(game) {
  const files = readdirSync(game, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  return Object.fromEntries(
    files.map((entry) => {
      const path = join(entry.parentPath, entry.name);
      return [relative(game, path).replaceAll("\\", "/"), `${statSync(path).mtimeMs} ${readFileSync(path, "latin1")}`];
    }),
  );
}

const names = (game) => Object.keys(snapshot(game)).sort();
const OBSIDIAN = ["app.json", "core-plugins.json", "graph.json"].map((file) => `vault/.obsidian/${file}`);

test("the plan changes nothing", (t) => {
  const game = folder(t);
  const { status, output } = arise(game);
  assert.equal(status, 0, output);
  assert.match(output, /Will create:[^]*default\.project\.json/);
  assert.deepEqual(readdirSync(game), []);
});

test("an empty folder gets the whole template, with its own name", (t) => {
  const game = folder(t);
  const { status, output } = arise(game, "--apply");
  assert.equal(status, 0, output);
  assert.deepEqual(names(game), [...names(TEMPLATE), ...OBSIDIAN].sort());
  for (const file of OBSIDIAN) JSON.parse(readFileSync(join(game, file), "utf8"));
  assert.equal(JSON.parse(readFileSync(join(game, "default.project.json"), "utf8")).name, "sky-race");
  for (const file of names(game)) assert.doesNotMatch(readFileSync(join(game, file), "utf8"), /my-game/, file);
});

test("a second run changes nothing", (t) => {
  const game = folder(t);
  arise(game, "--apply");
  const before = snapshot(game);
  const { status, output } = arise(game, "--apply");
  assert.equal(status, 0, output);
  assert.match(output, /Nothing was created/);
  assert.deepEqual(snapshot(game), before);
});

test("files that exist are never changed", (t) => {
  const mine = Object.fromEntries([...names(TEMPLATE), "vault/.obsidian/app.json"].map((file) => [file, `mine: ${file}`]));
  const game = folder(t, mine);
  const before = snapshot(game);
  arise(game, "--apply");
  assert.deepEqual(snapshot(game), before);
});

test("a folder with notes and a place file but no code gets only what is missing", (t) => {
  const game = folder(t, { "README.md": "notes", "CLAUDE.md": "my rules", "map.rbxl": "place", ".gitignore": "/build/\n" });
  const before = snapshot(game);
  const { output } = arise(game, "--apply");
  const after = snapshot(game);
  for (const file of Object.keys(before)) assert.equal(after[file], before[file], file);
  assert.ok(after["src/server/Main.server.luau"]);
  assert.match(output, /map\.rbxl/);
  assert.match(output, /\.gitignore lacks these lines:[^]*\/evidence\//);
});

test("a folder with code gets only studstax's own files", (t) => {
  const game = folder(t, { "game.project.json": "{}", "code/init.luau": "return 1" });
  const { output } = arise(game, "--apply");
  assert.deepEqual(names(game), [
    ".claude/rules/studstax-models.md",
    ".claude/settings.json",
    "CLAUDE.md",
    "HANDOFF.md",
    "code/init.luau",
    "game.project.json",
    ...OBSIDIAN,
    "vault/GLOSSARY.md",
    "vault/index.md",
    "vault/lessons.md",
    "vault/notes.base",
    "vault/taste.md",
  ]);
  assert.match(output, /Not added[^]*rokit\.toml/);
});

test("programs are listed as found or not found", (t) => {
  const { output } = arise(folder(t));
  for (const program of ["Git", "Rokit", "Obsidian", "Blender"]) assert.match(output, new RegExp(`^  (found    |not found) ${program} `, "m"));
});

test("every role is named in the table and has a line in each choice", () => {
  const roles = (file) => [...readFileSync(join(ROOT, file), "utf8").matchAll(/^\| (\w+) \|/gm)].map(([, role]) => role).filter((role) => role !== "Role");
  const table = roles("templates/game/.claude/rules/studstax-models.md");
  assert.deepEqual(table, roles("skills/forge-mode-arise/references/models.md"));
  assert.ok(table.includes("review"));
});

test("settings without the safety rules are reported, not changed", (t) => {
  const settings = '{"permissions":{"deny":["mcp__*__multi_edit"]}}';
  const game = folder(t, { ".claude/settings.json": settings });
  const { output } = arise(game, "--apply");
  assert.equal(readFileSync(join(game, ".claude/settings.json"), "utf8"), settings);
  assert.match(output, /ask: Bash\(\*git\* push\*\)/);
  assert.doesNotMatch(output, /deny: mcp__\*__multi_edit/);
});

test("a name with unsafe characters still makes valid files", (t) => {
  const game = folder(t, {}, "it's {my} $& game");
  arise(game, "--apply");
  assert.equal(JSON.parse(readFileSync(join(game, "default.project.json"), "utf8")).name, "its my  game");
  assert.match(readFileSync(join(game, "src/shared/GameInfo.luau"), "utf8"), /name = "its my  game"/);
});

test("nothing is written through a link, or over a file where a folder belongs", (t) => {
  const outside = folder(t);
  const game = folder(t, { src: "a file" });
  symlinkSync(outside, join(game, ".claude"), "junction");
  const { status, output } = arise(game, "--apply");
  assert.equal(status, 1);
  assert.match(output, /Cannot create:[^]*settings\.json/);
  assert.deepEqual(readdirSync(outside), []);
  assert.equal(readFileSync(join(game, "src"), "utf8"), "a file");
});

test("studstax, the user folder, a missing folder and a wrong option are refused", (t) => {
  for (const args of [[ROOT], [join(ROOT, "docs")], [dirname(join(ROOT, "."))], [homedir()], [join(folder(t), "missing")], [folder(t), "--force"]]) {
    const { status, output } = arise(...args);
    assert.equal(status, 1, `${args}: ${output}`);
    assert.doesNotMatch(output, /Will create/);
  }
});
