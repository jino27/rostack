// Adds studstax's files to a game folder. It only ever creates files that are missing.
//
//   node arise.mjs [game folder]            show the plan, change nothing
//   node arise.mjs [game folder] --apply    create the files in the plan
//
// A folder with no code gets the whole template. A folder with code gets only the files
// studstax itself needs, because the rest would change how the game is built.

import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, dirname, join, parse, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const TEMPLATE = join(ROOT, "templates", "game");
// Kept apart, because Git ignores every .obsidian folder, studstax's own included.
const OBSIDIAN = join(ROOT, "templates", "obsidian");
const OBSIDIAN_HOME = "vault/.obsidian/";
const STUDSTAX_FILES = new Set([
  "CLAUDE.md",
  "HANDOFF.md",
  ".claude/rules/studstax-models.md",
  ".claude/settings.json",
  "vault/GLOSSARY.md",
  "vault/index.md",
  "vault/lessons.md",
  "vault/notes.base",
  "vault/taste.md",
]);
const NAMED_FILES = new Set(["CLAUDE.md", "default.project.json", "src/shared/GameInfo.luau", "vault/index.md"]);
// Written last, so a run that stops halfway still counts as "no code yet" next time.
const CODE_FILES = /^(src|tests)\/|^default\.project\.json$/;
const NOT_THE_GAMES_CODE = new Set([".git", "node_modules", "types"]);

function stop(message) {
  console.error(message);
  process.exit(1);
}

function stat(path) {
  try {
    return lstatSync(path, { throwIfNoEntry: false });
  } catch (error) {
    // macOS and Linux say this, instead of "missing", when a parent of the path is a file.
    if (error.code === "ENOTDIR") return undefined;
    throw error;
  }
}

function contains(parent, child) {
  const path = relative(parent, child);
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && parse(path).root === "");
}

function templateFiles() {
  return readdirSync(TEMPLATE, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(TEMPLATE, join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
    .sort((a, b) => CODE_FILES.test(a) - CODE_FILES.test(b) || (a < b ? -1 : 1));
}

// Returns the first sign of game code, or null.
function findCode(folder) {
  const entries = readdirSync(folder, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile() && /\.luau?$|\.project\.json$|^wally\.toml$/i.test(entry.name)) return join(folder, entry.name);
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || NOT_THE_GAMES_CODE.has(entry.name)) continue;
    const found = findCode(join(folder, entry.name));
    if (found) return found;
  }
  return null;
}

function findGit(folder) {
  for (let at = folder; ; at = dirname(at)) {
    if (existsSync(join(at, ".git"))) return at;
    if (at === dirname(at)) return null;
  }
}

// A link or a file where a folder belongs could send the write somewhere else.
function blockedBy(game, file) {
  const parts = file.split("/").slice(0, -1);
  let at = game;
  for (const part of parts) {
    at = join(at, part);
    const found = stat(at);
    if (!found) return null;
    if (!found.isDirectory()) return relative(game, at);
  }
  return null;
}

function contents(file, name) {
  if (file.startsWith(OBSIDIAN_HOME)) return readFileSync(join(OBSIDIAN, file.slice(OBSIDIAN_HOME.length)));
  const source = readFileSync(join(TEMPLATE, file));
  return NAMED_FILES.has(file) ? source.toString("utf8").replaceAll("my-game", () => name) : source;
}

function missingRules(game) {
  const path = ".claude/settings.json";
  const wanted = JSON.parse(readFileSync(join(TEMPLATE, path), "utf8")).permissions;
  let current;
  try {
    current = JSON.parse(readFileSync(join(game, path), "utf8").replace(/^\uFEFF/, ""))?.permissions ?? {};
  } catch (error) {
    return [`could not be read: ${error.message}`];
  }
  return Object.entries(wanted).flatMap(([kind, rules]) => {
    const present = Array.isArray(current[kind]) ? current[kind] : [];
    return rules.filter((rule) => !present.includes(rule)).map((rule) => `${kind}: ${rule}`);
  });
}

function missingIgnores(game) {
  const lines = (path) => readFileSync(path, "utf8").split(/\r?\n/).map((line) => line.trim());
  const present = new Set(lines(join(game, ".gitignore")));
  return lines(join(TEMPLATE, ".gitignore")).filter((line) => line && !line.startsWith("#") && !present.has(line));
}

// Programs that parts of studstax use. Looked up by place only; nothing is started.
function programs() {
  const env = process.env;
  const on = (...names) => (env.PATH ?? "").split(delimiter).filter(Boolean).some((folder) => names.some((file) => existsSync(join(folder, file))));
  const at = (...paths) => paths.some((path) => path && existsSync(path));
  const under = (base, ...rest) => base && join(base, ...rest);
  const blender = under(env.ProgramFiles, "Blender Foundation");
  return [
    ["Git", on("git", "git.exe"), "undo for every edit"],
    ["Rokit", on("rokit", "rokit.exe") || at(join(homedir(), ".rokit", "bin")), "installs the code tools"],
    [
      "Obsidian",
      on("obsidian", "obsidian.exe") || at(under(env.ProgramFiles, "Obsidian"), under(env.LOCALAPPDATA, "Programs", "Obsidian"), under(env.LOCALAPPDATA, "Obsidian"), "/Applications/Obsidian.app"),
      "optional: read the vault as linked notes",
    ],
    [
      "Blender",
      on("blender", "blender.exe") || (at(blender) && readdirSync(blender).length > 0) || at("/Applications/Blender.app"),
      "optional: 3D models, and image-to-3d",
    ],
  ].map(([program, found, use]) => `${found ? "found    " : "not found"} ${program} (${use})`);
}

function print(title, items) {
  if (items.length === 0) return;
  console.log(`\n${title}`);
  for (const item of items) console.log(`  ${item}`);
}

const args = process.argv.slice(2);
const unknown = args.filter((arg) => arg.startsWith("-") && arg !== "--apply");
const folders = args.filter((arg) => !arg.startsWith("-"));
if (unknown.length > 0) stop(`Unknown option: ${unknown.join(", ")}`);
if (folders.length > 1) stop("Give one game folder. Put quotes around a path with spaces.");

const asked = resolve(folders[0] ?? ".");
if (!statSync(asked, { throwIfNoEntry: false })?.isDirectory()) stop(`Not a folder: ${asked}`);
const game = realpathSync(asked);
if (contains(game, realpathSync(homedir()))) stop(`Refused: ${game} holds your whole user folder. Make a folder for the game.`);
if (contains(ROOT, game) || contains(game, ROOT)) stop(`Refused: ${game} holds studstax itself. Use a separate folder for the game.`);

const name = basename(game).replace(/[^\p{L}\p{N} _.-]/gu, "").trim() || "my-game";
const code = findCode(game);
const git = findGit(game);
const create = [];
const keep = [];
const blocked = [];
const notAdded = [];
for (const file of templateFiles()) {
  const obstacle = blockedBy(game, file);
  if (stat(join(game, file))) keep.push(file);
  else if (code && !STUDSTAX_FILES.has(file)) {
    if (!CODE_FILES.test(file) || file === "default.project.json") notAdded.push(file);
  } else if (obstacle) blocked.push(`${file} (${obstacle} is a link or a file, not a folder)`);
  else create.push(file);
}
// An existing layout is the user's own. Adding to it could change how their vault looks.
if (stat(join(game, OBSIDIAN_HOME))) keep.push(OBSIDIAN_HOME);
else {
  for (const file of readdirSync(OBSIDIAN).sort()) {
    const obstacle = blockedBy(game, OBSIDIAN_HOME + file);
    if (obstacle) blocked.push(`${OBSIDIAN_HOME}${file} (${obstacle} is a link or a file, not a folder)`);
    else create.push(OBSIDIAN_HOME + file);
  }
}

console.log(`Folder: ${game}`);
console.log(code ? `Type: has code (found ${relative(game, code)})` : `Type: no code yet. The game will be named "${name}"`);
console.log(`Git: ${git === null ? "none" : git === game ? "this folder" : `part of ${git}`}`);
print(
  "Place or model files in this folder:",
  readdirSync(game).filter((file) => /\.rbx([lm]x?)?$/i.test(file)),
);

if (args.includes("--apply")) {
  const created = [];
  for (const file of create) {
    const path = join(game, file);
    try {
      mkdirSync(dirname(path), { recursive: true });
      // "wx" fails when the file exists, even if it appeared after the plan was made.
      writeFileSync(path, contents(file, name), { flag: "wx" });
      created.push(file);
    } catch (error) {
      if (error.code === "EEXIST") keep.push(file);
      else blocked.push(`${file} (${error.message})`);
    }
  }
  print("Created:", created);
  if (created.length === 0) console.log("\nNothing was created.");
} else {
  print("Will create:", create);
  if (create.length === 0) console.log("\nNothing to create.");
}
print("Already there, not changed:", keep);
print("Not added, because this folder has code. check.mjs needs them:", notAdded);
print("Cannot create:", blocked);
if (keep.includes(".claude/settings.json")) print(".claude/settings.json lacks these safety rules:", missingRules(game));
if (keep.includes(".gitignore")) print(".gitignore lacks these lines:", missingIgnores(game));
print("On this computer:", programs());
process.exitCode = blocked.length > 0 ? 1 : 0;
