// Lists the vault notes whose Roblox docs pages changed since the note was checked.
//
//   node docs-changed.mjs [--game <folder>]                          which notes to check
//   node docs-changed.mjs --diff [note ...] [--game <folder>]        the same, with the changed lines
//   node docs-changed.mjs --done <commit> <note>... [--game <folder>]  mark notes as checked
//
// A note names its pages in "docs" and the version it was checked against in "docs_commit".
// Git already keeps a fingerprint of every page, so unchanged pages are never read.
// Needs the internet, no account. Only --done writes, and only those two dates. Exit code: 0 nothing changed, 1 something did, 2 no answer.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readNotes } from "./vault.mjs";

const OWN = fileURLToPath(new URL("../vault", import.meta.url));
const REPO = "Roblox/creator-docs";
const ROOT = "content/en-us/";
const DIFF_LINES = 150;

export function pagesOf(note) {
  return (note.fields.docs ?? "").replace(/^\[|\]$/g, "").split(",").map((page) => page.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
}

// "then" and "now" give a page's fingerprint, or undefined when the page does not exist.
export function compare(notes, then, now) {
  return notes.flatMap((note) =>
    pagesOf(note).flatMap((page) => {
      const before = then(note.fields.docs_commit, page);
      const after = now(page);
      if (!before) return [{ note, page, change: "not found at docs_commit: wrong name?" }];
      if (!after) return [{ note, page, change: "moved or deleted" }];
      return before === after ? [] : [{ note, page, change: "changed" }];
    }),
  );
}

async function ask(path) {
  const response = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    headers: { accept: "application/vnd.github+json", "user-agent": "docs-changed" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
  return response.json();
}

async function fingerprints(commit) {
  const { tree, truncated } = await ask(`git/trees/${commit}?recursive=1`);
  if (truncated) throw new Error("GitHub sent only part of the list, so pages could be missed");
  return new Map(tree.filter((entry) => entry.type === "blob").map((entry) => [entry.path, entry.sha]));
}

async function text(commit, page) {
  const response = await fetch(`https://raw.githubusercontent.com/${REPO}/${commit}/${ROOT}${page}`, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${page}`);
  return response.text();
}

// Only the lines that differ, with a little around them. Whole pages are too long to read.
function difference(before, after) {
  const folder = mkdtempSync(join(tmpdir(), "docs-changed-"));
  try {
    writeFileSync(join(folder, "before"), before);
    writeFileSync(join(folder, "after"), after);
    const { stdout, error } = spawnSync("git", ["diff", "--no-index", "--no-color", "-U1", "before", "after"], { cwd: folder, encoding: "utf8", maxBuffer: 1e8 });
    if (error) throw new Error("Git is needed to show what changed");
    const lines = stdout.split("\n").slice(4).map((line) => (line.length > 600 ? `${line.slice(0, 600)}…` : line));
    return lines.length > DIFF_LINES ? [...lines.slice(0, DIFF_LINES), `CUT: ${lines.length - DIFF_LINES} more lines. Open the page before deciding.`] : lines;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

// Marks a note as checked against one version of the docs.
export function stamp(source, commit, day) {
  const head = /^---\r?\n[^]*?\n---\r?\n/.exec(source)?.[0] ?? "";
  const put = (at, field, value) => at.replace(new RegExp(`^${field}:.*?(\r?)$`, "m"), `${field}: ${value}$1`);
  if (!/^docs_commit:/m.test(head)) throw new Error("the note has no docs_commit");
  return put(put(head, "docs_commit", commit), "verified_on", day) + source.slice(head.length);
}

async function main(args) {
  const at = args.indexOf("--game");
  const game = at === -1 ? "." : args[at + 1];
  const [mode, ...rest] = args.filter((_, index) => at === -1 || (index !== at && index !== at + 1));
  const [commit, ...names] = rest;
  const wrong = mode === "--done" ? !/^[0-9a-f]{7,40}$/.test(commit ?? "") || names.length === 0 : (mode && mode !== "--diff") || rest.some((name) => name.startsWith("--"));
  if (!game || wrong) {
    console.error("Use: node docs-changed.mjs [--diff [note ...]] [--game <folder>]   or   node docs-changed.mjs --done <commit> <note>... [--game <folder>]");
    return 2;
  }
  const folder = resolve(game, "vault");
  const same = existsSync(folder) && realpathSync(folder) === realpathSync(OWN);
  const all = [...readNotes(OWN, "studstax"), ...(same ? [] : readNotes(folder, "game"))];

  if (mode === "--done") {
    // An installed studstax is replaced by its next update, so only the vault in the working folder is written.
    const mine = all.filter((note) => note.where === "game" || same);
    const chosen = names.map((name) => mine.find((note) => note.name === name) ?? name);
    const missing = chosen.filter((note) => typeof note === "string" || !note.fields.docs_commit);
    if (missing.length > 0) {
      console.error(`Nothing was changed. Not in this folder's vault, or without docs_commit: ${missing.map((note) => note.name ?? note).join(", ")}`);
      return 2;
    }
    for (const note of chosen) {
      const file = join(note.folder, note.file);
      writeFileSync(file, stamp(readFileSync(file, "utf8"), commit.slice(0, 10), new Date().toLocaleDateString("sv")));
    }
    console.log(`${chosen.length} notes marked as checked against ${commit.slice(0, 10)}.`);
    return 0;
  }

  const notes = all.filter((note) => pagesOf(note).length > 0 && note.fields.status !== "deprecated" && (rest.length === 0 || rest.includes(note.name)));
  const unknown = rest.filter((name) => !notes.some((note) => note.name === name));
  if (unknown.length > 0) {
    console.error(`No such note with a "docs" field: ${unknown.join(", ")}`);
    return 2;
  }
  const { sha } = await ask("commits/main");
  const commits = [...new Set([...notes.map((note) => note.fields.docs_commit), sha])];
  const lists = new Map(await Promise.all(commits.map(async (commit) => [commit, await fingerprints(commit)])));
  const found = compare(
    notes,
    (commit, page) => lists.get(commit).get(ROOT + page),
    (page) => lists.get(sha).get(ROOT + page),
  );
  for (const note of new Set(found.map((entry) => entry.note))) {
    console.log(`\n## ${note.name} (${note.where}, ${relative(process.cwd(), join(note.folder, note.file)).replaceAll("\\", "/")})`);
    if (mode === "--diff") for (const line of note.body.split("\n").filter((line) => line.includes("[docs]"))) console.log(line);
    for (const { page, change } of found.filter((entry) => entry.note === note)) {
      console.log(`\n### ${page}: ${change}`);
      if (change !== "changed" || mode !== "--diff") continue;
      const [before, after] = await Promise.all([text(note.fields.docs_commit, page), text(sha, page)]);
      console.log(difference(before, after).join("\n"));
    }
  }
  const pages = new Set(notes.flatMap(pagesOf)).size;
  console.log(`\n${found.length === 0 ? "Nothing changed" : `${found.length} to check`}: ${pages} pages in ${notes.length} notes, against ${sha}.`);
  return found.length > 0 ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await main(process.argv.slice(2)).catch((error) => {
    console.error(`Could not check: ${error.message}. This says nothing about the notes.`);
    return 2;
  });
}
