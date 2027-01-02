import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("route.mjs", import.meta.url));
function folder(t, ...files) {
  const made = mkdtempSync(join(tmpdir(), "studstax-route-"));
  t.after(() => rmSync(made, { recursive: true, force: true }));
  for (const file of files) {
    mkdirSync(join(made, file, ".."), { recursive: true });
    writeFileSync(join(made, file), "{}");
  }
  return made;
}
function run(input, project = "") {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT], { input, encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: project } });
  assert.equal(status, 0, stderr);
  return stdout;
}
const ask = (cwd, prompt) => run(JSON.stringify({ cwd, prompt }));

test("a game gets the reminder, and every skill in it exists", (t) => {
  for (const file of ["default.project.json", "vault/taste.md"]) assert.match(ask(folder(t, file), "add a dash"), /studstax:forge-mode/);
  const names = new Set([...ask(folder(t, "a.project.json"), "x").matchAll(/studstax:([\w-]+)/g)].map(([, name]) => name));
  assert.ok(names.size >= 2);
  for (const name of names) assert.ok(existsSync(join(SCRIPT, "..", "..", "skills", name, "SKILL.md")), name);
});

test("other folders and typed commands get nothing", (t) => {
  assert.equal(ask(folder(t, "package.json"), "add a dash"), "");
  assert.equal(ask(folder(t, "default.project.json"), "  /studstax:forge-learn"), "");
});

test("the project folder counts, not the folder a command moved to", (t) => {
  assert.match(run(JSON.stringify({ cwd: folder(t), prompt: "x" }), folder(t, "default.project.json")), /forge-mode/);
});

test("bad input never stops the session", () => {
  for (const input of ["", "null", "not json", '{"cwd":"/nowhere/at/all","prompt":"x"}']) assert.equal(run(input), "");
});
