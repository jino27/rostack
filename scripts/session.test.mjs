import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { logFolder, study } from "./session.mjs";

const SCRIPT = fileURLToPath(new URL("session.mjs", import.meta.url));
let id = 0;
const said = (text, more = {}) => JSON.stringify({ type: "user", message: { content: text }, ...more });
const call = (name, input, result = "ok", is_error = false) => {
  const use = `t${++id}`;
  return [
    JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id: use, name, input }] } }),
    JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: use, content: result, is_error }] } }),
  ];
};

test("finds what was said, and leaves out what the program wrote", async () => {
  const { said: found } = await study([
    said("make the slam stronger"),
    said("hidden", { isMeta: true }),
    said("summary", { isCompactSummary: true }),
    said("<task-notification>done</task-notification>"),
    said("<command-name>/forge-mode</command-name><command-args>add a dash</command-args>"),
    JSON.stringify({ type: "attachment", attachment: { type: "queued_command", commandMode: "prompt", prompt: [{ type: "text", text: "wait, also sound" }] } }),
    JSON.stringify({ type: "attachment", attachment: { type: "queued_command", commandMode: "task-notification", prompt: "x" } }),
    "not json",
  ]);
  assert.deepEqual(found, ["make the slam stronger", "/forge-mode add a dash", "wait, also sound"]);
});

test("finds failures, also those that end well for the shell, and groups equal ones", async () => {
  const { failed } = await study([
    said("go"),
    ...call("Edit", { file_path: "a.luau" }, "<tool_use_error>String to replace not found in file.</tool_use_error>", true),
    ...call("Edit", { file_path: "a.luau" }, "<tool_use_error>String to replace not found in file.</tool_use_error>", true),
    ...call("Bash", { command: "node check.mjs" }, "ok    lint\nFAIL  types\n"),
    ...call("Read", { file_path: "notes.md" }, "FAIL is only a word in this note"),
  ]);
  assert.equal(failed.get("Edit: String to replace not found in file.").times, 2);
  assert.ok(failed.has("Bash: FAIL types"));
  assert.equal(failed.size, 2);
});

test("finds long searches, repeated edits and large outputs", async () => {
  const lines = [said("go")];
  for (let i = 0; i < 16; i++) lines.push(...call("Grep", { pattern: `p${i}` }));
  for (let i = 0; i < 5; i++) lines.push(...call("Edit", { file_path: "b.luau" }));
  lines.push(...call("Bash", { command: "cat all" }, "x".repeat(20_000)));
  const { searches, edits, large } = await study(lines);
  assert.deepEqual(searches, [{ after: 1, steps: 16, found: "b.luau" }]);
  assert.equal(edits.get("b.luau"), 5);
  assert.equal(large[0].size, 20_000);
});

test("reads the newest session of the folder, and says when there is none", (t) => {
  const home = mkdtempSync(join(tmpdir(), "studstax-session-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const game = join(home, "my game");
  const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args, "--game", game], { encoding: "utf8", env: { ...process.env, CLAUDE_CONFIG_DIR: home } });
  assert.equal(run().status, 1);
  const folder = logFolder(game, home);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "old.jsonl"), said("the old one"));
  writeFileSync(join(folder, "new.jsonl"), said("the new one"));
  utimesSync(join(folder, "old.jsonl"), 1, 1);
  assert.match(run().stdout, /Session new[^]*1\. the new one/);
  assert.match(run("old").stdout, /the old one/);
  assert.match(run("--list").stdout, /new .*\n.*old /);
  assert.equal(run("missing").status, 2);
  assert.equal(run("../secret").status, 2);
});
