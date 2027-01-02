import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { compare, pagesOf, stamp } from "./docs-changed.mjs";
import { readNotes } from "./vault.mjs";

const note = (docs) => ({ file: "a.md", fields: { docs, docs_commit: "old" } });
const old = { "same.md": "1", "edited.md": "1", "gone.md": "1" };
const now = { "same.md": "1", "edited.md": "2" };
const run = (docs) => compare([note(docs)], (_, page) => old[page], (page) => now[page]).map(({ page, change }) => [page, change]);

test("only pages that differ are reported", () => {
  assert.deepEqual(run('["same.md", "edited.md", "gone.md"]'), [["edited.md", "changed"], ["gone.md", "moved or deleted"]]);
});

test("a misspelled page is not taken for an unchanged one", () => {
  assert.match(run('["typo.md"]')[0][1], /wrong name/);
});

test("every studstax note with a [docs] line names its pages and version", () => {
  const notes = readNotes(fileURLToPath(new URL("../vault", import.meta.url)), "studstax").filter((entry) => entry.name !== "index" && entry.body.includes("[docs]"));
  assert.ok(notes.length > 10);
  assert.deepEqual(notes.filter((entry) => pagesOf(entry).length === 0 || !/^[0-9a-f]{7,40}$/.test(entry.fields.docs_commit ?? "")).map((entry) => entry.file), []);
});

const TEXT = '---\nid: a\nverified_on: 2026-01-01\ndocs: ["x.md"]\ndocs_commit: 1111111\n---\n\nA fact. docs_commit: stays. [docs]\n';

test("a stamp changes only its two fields", () => {
  const expected = TEXT.replace("2026-01-01", "2027-01-02").replace("1111111", "2222222222");
  assert.equal(stamp(TEXT, "2222222222", "2027-01-02"), expected);
  assert.equal(stamp(TEXT.replaceAll("\n", "\r\n"), "2222222222", "2027-01-02"), expected.replaceAll("\n", "\r\n"));
  assert.throws(() => stamp("# No fields\n", "2222222222", "2027-01-02"));
});

test("--done writes notes of this folder only, and all or none", (t) => {
  const game = mkdtempSync(join(tmpdir(), "studstax-docs-"));
  t.after(() => rmSync(game, { recursive: true, force: true }));
  mkdirSync(join(game, "vault"));
  const file = join(game, "vault", "a.md");
  writeFileSync(file, TEXT);
  const done = (...args) => spawnSync(process.execPath, [fileURLToPath(new URL("docs-changed.mjs", import.meta.url)), "--done", ...args, "--game", game], { encoding: "utf8" }).status;
  assert.equal(done("2222222222", "a", "streaming"), 2);
  assert.equal(done("not-a-commit", "a"), 2);
  assert.equal(readFileSync(file, "utf8"), TEXT);
  assert.equal(done("2222222222", "a"), 0);
  assert.match(readFileSync(file, "utf8"), /docs_commit: 2222222222\n/);
});
