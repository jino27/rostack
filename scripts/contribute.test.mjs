import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { scan } from "./contribute.mjs";

const SCRIPT = fileURLToPath(new URL("contribute.mjs", import.meta.url));
const kinds = (text, names) => scan(text, names).map(({ kind }) => kind);
const run = (args, cwd) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8" });
  return { status, output: stdout + stderr };
};
function folder(t) {
  const made = mkdtempSync(join(tmpdir(), "rostack-contribute-"));
  t.after(() => rmSync(made, { recursive: true, force: true }));
  return made;
}
// Put together here, so that no scanner takes this file for a leak.
const KEY = `${"gh"}p_${"a1B2".repeat(9)}`;

test("private data is found", () => {
  for (const text of [
    `token ${KEY}`,
    "_|WARNING:-DO-NOT-SHARE-THIS",
    "password = hunter2hunter2",
    "write to jane.doe@mail.test.io",
    "C:\\Users\\jane\\Desktop\\game",
    '"C:\\\\Users\\\\jane\\\\game"',
    "/home/jane/game",
    "/c/Users/jane/game",
    `https://discord.com/${"api"}/webhooks/123456/abc`,
    "-----BEGIN RSA PRIVATE KEY-----",
  ]) assert.equal(kinds(text).length, 1, `${text}: ${kinds(text)}`);
  assert.deepEqual(kinds("made by Jane-Doe here", [["name", "jane-doe"]]), ["name"]);
});

test("ordinary report text is not flagged", () => {
  for (const text of [
    "C:\\Users\\you\\game and /home/<name>/game and ~/game",
    "1+someone@users.noreply.github.com",
    "The password field is empty. Secret rooms are fun.",
    "Use `@human` in the text, and mail@example.com",
    "see https://create.roblox.com/docs/home/page",
    "`[docs]` 5ed90bf4acbcb49909df8471e15f7bb12870fe37",
    "janedoeish",
  ]) assert.deepEqual(kinds(text, [["name", "jane"]]), [], text);
});

test("an @name is flagged, except in code", () => {
  assert.equal(kinds("thanks @jane")[0], "an @name, which notifies that person");
  assert.deepEqual(kinds("```\n@jane\n```\n`@jane`"), []);
});

test("a scan names the line, not the secret", (t) => {
  const file = join(folder(t), "report.md");
  writeFileSync(file, `fine\n${KEY}\n${homedir()}\n`);
  const { status, output } = run(["--scan", file]);
  assert.equal(status, 1);
  assert.match(output, /report\.md:2: a login key or token/);
  assert.match(output, /report\.md:3: a path with a user name/);
  assert.ok(!output.includes(KEY));
});

test("commits are scanned: added lines, email and other files", (t) => {
  const at = folder(t);
  const git = (...args) => execFileSync("git", ["-c", "user.name=T", "-c", "commit.gpgsign=false", ...args], { cwd: at, stdio: "ignore" });
  git("init", "-b", "main");
  writeFileSync(join(at, "old.md"), "/home/jane/old\n");
  git("add", ".");
  git("-c", "user.email=a@users.noreply.github.com", "commit", "-m", "start");
  git("checkout", "-b", "fix");
  writeFileSync(join(at, "new.md"), "fine\n");
  git("add", ".");
  git("-c", "user.email=a@users.noreply.github.com", "commit", "-m", "clean");
  assert.equal(run(["--scan-diff", "main"], at).status, 0);
  writeFileSync(join(at, "new.md"), "fine\n/home/jane/new\n");
  writeFileSync(join(at, "shot.png"), Buffer.from([0x89, 0x50, 0, 1, 2, 0]));
  git("add", ".");
  git("-c", "user.email=jane@mail.test.io", "commit", "-m", "leaky");
  const { status, output } = run(["--scan-diff", "main"], at);
  assert.equal(status, 1);
  assert.match(output, /new\.md:2: a path/);
  assert.match(output, /commit \w+: your email/);
  assert.match(output, /shot\.png: not a text file/);
  assert.doesNotMatch(output, /old\.md|jane@/);
  assert.equal(run(["--scan-diff", "nowhere"], at).status, 2);
});

test("facts hold versions and pass their own scan", (t) => {
  const { status, output } = run(["--facts"]);
  assert.equal(status, 0);
  assert.match(output, /- rostack: \d+\.\d+\.\d+/);
  const file = join(folder(t), "facts.md");
  writeFileSync(file, output);
  assert.equal(run(["--scan", file]).status, 0);
});

test("wrong use is refused", () => {
  for (const args of [[], ["--scan"], ["--scan", "missing.md"], ["--scan-diff"], ["--send"]]) assert.equal(run(args).status, 2, args.join(" "));
});
