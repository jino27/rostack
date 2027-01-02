// node --test scripts/vault.test.mjs
// Game vaults are made in new temporary folders.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readNotes, search } from "./vault.mjs";

const SCRIPT = fileURLToPath(new URL("vault.mjs", import.meta.url));

function vault(...args) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
  return { status, output: stdout + stderr };
}

function game(t, files = {}) {
  const folder = mkdtempSync(join(tmpdir(), "studstax-vault-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, "vault", file)), { recursive: true });
    writeFileSync(join(folder, "vault", file), text);
  }
  return folder;
}

const note = (id, body, status = "active") =>
  `---\nid: ${id}\ntype: research\nstatus: ${status}\ndomain: test\ncreated: 2027-01-02\nupdated: 2027-01-02\nsources: []\nrelated: []\n---\n\n# ${id}\n\n${body}\n`;

test("studstax's own vault has no faults", (t) => {
  const { status, output } = vault("--check", "--game", game(t));
  assert.equal(status, 0, output);
});

test("questions in everyday words find the right note first", () => {
  const notes = readNotes(fileURLToPath(new URL("../vault", import.meta.url)), "studstax");
  const expected = {
    "my slam looks generic": /^## (Impacts|Effect layers)/m,
    "game is laggy on phones": /^## What costs performance/m,
    "players lose their progress when the server closes": /^## Data stores/m,
    "the npc stops walking halfway": /^## Pathfinding/m,
    "someone is cheating with a remote": /^## Remotes and trust/m,
    "other players cannot see my attack animation": /^## Animation playback/m,
    "leaves have black outlines": /^## Stylized props/m,
    "I fixed it but players still have the bug": /^## Publishing/m,
    "paid robux but got nothing": /^## Purchases/m,
    "xbox controller buttons": /^## Input/m,
    "my punch animation looks weak and stiff": /^## Attack animation/m,
    "what color should a successful parry be": /^## Parry combat/m,
    "how do I make wall running": /^## Wall running/m,
  };
  for (const [question, title] of Object.entries(expected)) {
    assert.match(`## ${search(notes, question)[0]?.note.title}`, title, question);
  }
});

test("a result stays small", (t) => {
  const { output } = vault("slam explosion effect layers glow", "--game", game(t));
  assert.ok(output.length < 6000, `${output.length} characters`);
});

test("the game's notes are found too, and deprecated ones are not", (t) => {
  const folder = game(t, {
    "index.md": "- [[zeppelin-drift]]\n",
    "zeppelin-drift.md": note("zeppelin-drift", "- The zeppelin drifts because its rudder is not anchored."),
    "_archive/zeppelin-old.md": note("zeppelin-old", "- The zeppelin drifts because of wind.", "deprecated"),
  });
  const { status, output } = vault("zeppelin drifts", "--game", folder);
  assert.equal(status, 0, output);
  assert.match(output, /zeppelin-drift \(game\)[^]*rudder/);
  assert.doesNotMatch(output, /wind/);
});

test("lists that Obsidian has rewritten are still read", (t) => {
  const text = note("kraken", "- It sinks.").replace("domain: test", "domain: test\ntags:\n  - octopus\n  - deep-sea");
  const folder = game(t, { "index.md": "- [[kraken]]\n- [[list.base]]\n", "kraken.md": text, "list.base": "" });
  assert.match(vault("octopus", "--game", folder).output, /kraken \(game\)/);
  const { status, output } = vault("--check", "--game", folder);
  assert.equal(status, 0, output);
});

test("tags that Obsidian cannot read are reported", (t) => {
  const text = note("kraken", "Text.").replace("domain: test", "domain: test\ntags: [deep sea, 2027]");
  const { output } = vault("--check", "--game", game(t, { "index.md": "- [[kraken]]\n", "kraken.md": text }));
  assert.match(output, /"deep sea" is not a valid/);
  assert.match(output, /"2027" is not a valid/);
});

test("--taste adds the rules of this game and of every game", (t) => {
  const folder = game(t, { "taste.md": "# Taste\n\n## Effects\n\n- **Dust spreads.** lean. Check: a.\n  More about it.\n" });
  const home = mkdtempSync(join(tmpdir(), "studstax-home-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const taste = () => spawnSync(process.execPath, [SCRIPT, "slam", "--taste", "--game", folder], { encoding: "utf8", env: { ...process.env, STUDSTAX_HOME: home } }).stdout;
  assert.match(taste(), /Taste in this game[^]*Dust spreads[^]*More about it[^]*Taste in every game[^]*No rules yet/);
  writeFileSync(join(home, "taste.md"), "- **Always a light.** rule. Check: b.\n");
  assert.match(taste(), /Taste in every game[^]*Always a light/);
  assert.doesNotMatch(vault("slam", "--game", folder).output, /Taste in/);
});

test("no match is said plainly", (t) => {
  assert.match(vault("qwertyuiop", "--game", game(t)).output, /No note matches/);
});

test("each kind of fault is found", (t) => {
  const folder = game(t, {
    "index.md": "- [[good]]\n- [[renamed]]\n- [[bare]]\n- [[retired]]\n",
    "good.md": note("good", "See [[gone]]. Not a link: `[[example]]`."),
    "hidden.md": note("hidden", "Nobody lists this."),
    "renamed.md": note("other-id", "Text."),
    "bare.md": "# Bare\n",
    "retired.md": note("retired", "Old.", "deprecated"),
  });
  const { status, output } = vault("--check", "--game", folder);
  assert.equal(status, 1);
  assert.match(output, /good\.md: \[\[gone\]\] leads nowhere/);
  assert.match(output, /hidden\.md: not in index\.md/);
  assert.match(output, /renamed\.md: id is "other-id"/);
  assert.match(output, /bare\.md: no fields/);
  assert.match(output, /retired\.md: deprecated notes/);
  assert.doesNotMatch(output, /example/);
});

test("the starter vault for new games has no faults", () => {
  const { status, output } = vault("--check", "--game", fileURLToPath(new URL("../templates/game", import.meta.url)));
  assert.equal(status, 0, output);
});

test("wrong use is refused", () => {
  for (const args of [[], ["--gaem", "x"], ["words", "--game"]]) assert.equal(vault(...args).status, 2, args.join(" "));
});
