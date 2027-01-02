// Searches studstax's vault and a game's vault, or checks their notes.
//
//   node vault.mjs "slam looks generic" [--game <folder>]    the best notes, with their matching lines
//   node vault.mjs "<words>" --taste [--game <folder>]       the same, then the user's rules for this game and for every game
//   node vault.mjs --check [--game <folder>]                 broken links, missing fields, notes not in the index
//
// Uses only Node, changes nothing and needs no index file.

import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OWN = fileURLToPath(new URL("../vault", import.meta.url));
// The user's own rules, for all their games. Outside the plugin, because an update replaces the plugin.
const PERSONAL = join(process.env.STUDSTAX_HOME || join(homedir(), ".studstax"), "taste.md");
const FIELDS = ["id", "type", "status", "domain", "created", "updated", "sources", "related"];
// Lists and indexes. They need no note fields.
const PLAIN = new Set(["index", "GLOSSARY", "source-registry", "lessons", "taste", "map"]);
const NOTES_SHOWN = 3;
const LINES_SHOWN = 6;
// A note can fit while few of its lines repeat the words. Its first lines then say what it holds.
const LINES_AT_LEAST = 4;

const STOP = new Set(
  "a an and are as at be but by can do does for from get go how i in is it its make me my not of on or our so that the them then there this to too up use want was we what when where which why will with you your".split(" "),
);
// Everyday words and the words the notes use. Each group means roughly the same.
const SAME = [
  "lag laggy slow fps performance hitch stutter freeze",
  "save load progress datastore lost wipe",
  "buy paid robux purchase receipt product gamepass",
  "cheat exploit hack security trust validate",
  "npc enemy bot monster boss",
  "effect vfx particle",
  "phone mobile touch",
  "controller gamepad",
  "ui gui menu button hud",
  "explode explosion blast impact slam",
  "sword blade weapon slash",
  "shake camera",
  "map level zone build",
  "tree bush leaf foliage",
  "duplicate dupe twice doubled double",
  "missing invisible disappear vanish nil",
  "publish release update live",
].map((group) => group.split(" ").map(stem));

function stem(word) {
  for (const [end, put] of [["ies", "y"], ["ing", ""], ["ed", ""], ["es", ""], ["s", ""], ["e", ""]]) {
    if (word.length > end.length + 2 && word.endsWith(end)) return word.slice(0, -end.length) + put;
  }
  return word;
}

// "UpdateAsync" gives updateasync, update and async.
function words(text) {
  return (text.match(/[\p{L}\p{N}]+/gu) ?? [])
    .flatMap((word) => [word, ...(/\p{Ll}\p{Lu}/u.test(word) ? word.split(/(?<=\p{Ll})(?=\p{Lu})/u) : [])])
    .map((word) => word.toLowerCase())
    .filter((word) => word.length > 1 && !STOP.has(word))
    .map(stem);
}

export function readNotes(folder, where) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => file.endsWith(".md") && !/(^|\/)\./.test(file))
    .sort()
    .map((file) => {
      const text = readFileSync(join(folder, file), "utf8").replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
      const head = /^---\n([^]*?)\n---\n/.exec(text);
      // Obsidian writes a list over several lines once it has been edited there.
      const flat = (head?.[1] ?? "").replace(/^(\w+):[ \t]*\n((?:[ \t]*- .*(?:\n|$))+)/gm, (_, key, items) =>
        `${key}: [${items.trim().split(/\n/).map((item) => item.replace(/^[ \t]*- /, "").trim()).join(", ")}]\n`,
      );
      const fields = Object.fromEntries([...flat.matchAll(/^(\w+):[ \t]*(.*)$/gm)].map(([, key, value]) => [key, value.trim()]));
      const body = head ? text.slice(head[0].length) : text;
      const title = /^# (.+)$/m.exec(body)?.[1] ?? basename(file, ".md");
      return { where, folder, file, name: basename(file, ".md"), fields, hasFields: Boolean(head), title, body, text };
    });
}

export function search(notes, query) {
  const asked = [...new Set(words(query))];
  const pool = notes.filter((note) => note.name !== "index" && note.name !== "source-registry" && note.fields.status !== "deprecated");
  const indexed = pool.map((note) => ({
    note,
    strong: new Set(words(`${note.name} ${note.title} ${note.fields.tags ?? ""} ${note.fields.aliases ?? ""} ${note.fields.domain ?? ""}`)),
    weak: new Set(words(note.body)),
  }));
  // A word found in few notes says more than one found everywhere.
  const rarity = (word) => Math.log(1 + pool.length / (1 + indexed.filter((entry) => entry.strong.has(word) || entry.weak.has(word)).length));
  const terms = new Map();
  for (const word of asked) {
    for (const group of SAME) {
      if (group.includes(word)) for (const other of group) terms.set(other, Math.max(terms.get(other) ?? 0, 0.5 * rarity(other)));
    }
  }
  for (const word of asked) terms.set(word, rarity(word));
  const worth = (line) => {
    const found = new Set(words(line));
    return [...terms].reduce((sum, [word, weight]) => sum + (found.has(word) ? weight : 0), 0);
  };

  return indexed
    .map(({ note, strong, weak }) => ({
      note,
      score: [...terms].reduce((sum, [word, weight]) => sum + weight * ((strong.has(word) ? 2 : 0) + (weak.has(word) ? 1 : 0)), 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || (a.note.file < b.note.file ? -1 : 1))
    .map(({ note, score }) => ({
      note,
      score,
      lines: note.body
        .split("\n")
        .filter((line) => line.trim() && !/^(#|\|[-| ]+\|?$)/.test(line))
        .map((line, at) => ({ line: line.trim(), at, value: worth(line) }))
        .sort((a, b) => b.value - a.value || a.at - b.at)
        .filter(({ value }, rank) => rank < (value > 0 ? LINES_SHOWN : LINES_AT_LEAST))
        .sort((a, b) => a.at - b.at)
        .map(({ line }) => line),
    }));
}

export function check(notes) {
  const faults = [];
  // Links to tables, maps and pictures keep their ending.
  const others = notes.length > 0 ? readdirSync(notes[0].folder, { recursive: true }).map((file) => basename(file)) : [];
  const names = new Set([...notes.map((note) => note.name), ...others]);
  const index = notes.find((note) => note.file === "index.md");
  // The map lists the features, so the index needs to name only the map.
  const map = notes.find((note) => note.file === "map.md");
  const listed = new Set([...(index ? links(index) : []), ...(map ? links(map) : [])]);
  if (notes.length > 0 && !index) faults.push("index.md is missing");
  const seen = new Map();
  for (const note of notes) {
    for (const link of links(note)) if (!names.has(link)) faults.push(`${note.file}: [[${link}]] leads nowhere`);
    if (seen.has(note.name)) faults.push(`${note.file}: same name as ${seen.get(note.name)}`);
    seen.set(note.name, note.file);
    if (PLAIN.has(note.name)) continue;
    if (!listed.has(note.name) && !note.file.startsWith("_archive/")) faults.push(`${note.file}: not in index.md`);
    if (!note.hasFields) {
      faults.push(`${note.file}: no fields at the top`);
      continue;
    }
    for (const field of FIELDS) if (!(field in note.fields)) faults.push(`${note.file}: no "${field}"`);
    for (const tag of list(note.fields.tags)) {
      if (!/^(?=.*[^\d/])[\p{L}\p{N}_/-]+$/u.test(tag)) faults.push(`${note.file}: "${tag}" is not a valid Obsidian tag`);
    }
    if (note.fields.id && note.fields.id !== note.name) faults.push(`${note.file}: id is "${note.fields.id}"`);
    if ((note.fields.status === "deprecated") !== note.file.startsWith("_archive/")) {
      faults.push(`${note.file}: deprecated notes, and only those, belong in _archive/`);
    }
  }
  return faults;
}

// The rules in a taste file: each "- " line with the indented lines below it.
function rules(file) {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8").split(/\r?\n/).filter((line) => /^(- |\s+\S)/.test(line));
}

function printTaste(gameVault) {
  for (const [title, file] of [["Taste in this game", join(gameVault, "taste.md")], ["Taste in every game", PERSONAL]]) {
    const found = rules(file);
    console.log(`\n## ${title} (${file.replaceAll("\\", "/")})`);
    console.log(found.length > 0 ? found.join("\n") : "No rules yet.");
  }
  console.log("\nThe first version must pass these checks.");
}

function list(value = "") {
  return value.replace(/^\[|\]$/g, "").split(",").map((item) => item.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
}

function links(note) {
  const text = note.text.replace(/```[^]*?```|`[^`\n]*`/g, "");
  return [...text.matchAll(/\[\[([^\]|#]+)/g)].map(([, name]) => basename(name.trim()));
}

function main(args) {
  const at = args.indexOf("--game");
  const game = at === -1 ? "." : args[at + 1];
  const rest = args.filter((_, index) => at === -1 || (index !== at && index !== at + 1));
  const unknown = rest.filter((arg) => arg.startsWith("--") && arg !== "--check" && arg !== "--taste");
  const query = rest.filter((arg) => !arg.startsWith("--")).join(" ");
  if (!game || unknown.length > 0 || (!query && !rest.includes("--check"))) {
    console.error('Use: node vault.mjs "<words>" [--game <folder>]   or   node vault.mjs --check [--game <folder>]');
    return 2;
  }
  const gameVault = resolve(game, "vault");
  const own = readNotes(OWN, "studstax");
  const same = existsSync(gameVault) && realpathSync(gameVault) === realpathSync(OWN);
  const games = same ? [] : readNotes(gameVault, "game");

  if (rest.includes("--check")) {
    const faults = [...check(own).map((fault) => `studstax: ${fault}`), ...check(games).map((fault) => `game: ${fault}`)];
    console.log(faults.length > 0 ? faults.join("\n") : `No faults in ${own.length + games.length} files.`);
    return faults.length > 0 ? 1 : 0;
  }

  const found = search([...games, ...own], query).slice(0, NOTES_SHOWN);
  if (found.length === 0) console.log("No note matches. Say so, and look in Roblox's docs.");
  for (const { note, lines } of found) {
    console.log(`\n## ${note.title} (${note.where})\n${relative(process.cwd(), join(note.folder, note.file)).replaceAll("\\", "/")}`);
    for (const line of lines) console.log(line.length > 400 ? `${line.slice(0, 400)}…` : line);
  }
  if (rest.includes("--taste")) printTaste(gameVault);
  if (found.length > 0) console.log("\n[reported] lines were not checked by studstax. Open a note before relying on a number in it.");
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2));
}
