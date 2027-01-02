// Runs the evaluation: every case with studstax and without it, on the same starting files.
//
//   node evals/run.mjs --dry-run                 free: a local script plays the model. Tests the setup, not studstax
//   node evals/run.mjs --paid --tag core ...     uses your Claude plan. Ask before running
//
// Options: --tag <core|small|criterion5> (repeatable), --case <name>, --runs <n>, --model <name>,
//          --judge-model <name>, --max-cost-usd <n>, -j <n>
//
// Reports stay on this computer. Results go to evals/results/<time>/. Then run evals/score.mjs on that folder.

import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const EVALS = fileURLToPath(new URL(".", import.meta.url));
const ROOT = join(EVALS, "..");
const { values: options } = parseArgs({
  options: {
    "dry-run": { type: "boolean", default: false },
    paid: { type: "boolean", default: false },
    tag: { type: "string", multiple: true, default: [] },
    case: { type: "string" },
    runs: { type: "string", default: "3" },
    model: { type: "string", default: "sonnet" },
    "judge-model": { type: "string", default: "sonnet" },
    "max-cost-usd": { type: "string" },
    concurrency: { type: "string", short: "j", default: "2" },
  },
});
const dry = options["dry-run"];
if (dry === options.paid) {
  console.error("Choose one: --dry-run (free) or --paid (uses your Claude plan).");
  process.exit(2);
}
if (options.paid && !options["max-cost-usd"]) {
  console.error("A paid run needs --max-cost-usd.");
  process.exit(2);
}

// The copy holds only what a user of the plugin gets, plus the cases. The side with studstax can
// read the whole plugin folder, so docs/ and the reference solutions must not be in it.
function stage() {
  const folder = mkdtempSync(join(tmpdir(), "studstax-stage-"));
  const copy = (path) => cpSync(join(ROOT, path), join(folder, path), { recursive: true, filter: (source) => !source.endsWith(".test.mjs") });
  for (const path of [".claude-plugin", "skills", "agents", "hooks", "scripts", "templates", "vault", "evals/fixtures"]) copy(path);
  cpSync(join(EVALS, "cases"), join(folder, "evals", "cases"), { recursive: true });
  return folder;
}

// --- The scripted model for --dry-run ---------------------------------------------------------

const REFERENCES = { "slam-server": "slam", "slam-effects": "vfx", "heal-beginner": "heal", "heal-expert": "heal" };
function listFiles(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}
function script(text, withPlugin) {
  const name = readdirSync(join(EVALS, "cases")).find((entry) => {
    const prompt = readFileSync(join(EVALS, "cases", entry, "prompt.md"), "utf8").replaceAll("\r\n", "\n").split("\n---\n")[1].trim();
    return text.includes(prompt);
  });
  const calls = withPlugin && name !== "tiny-edit" ? [["Skill", { skill: "studstax:forge-mode" }]] : [];
  if (REFERENCES[name]) {
    const reference = join(EVALS, "reference", `${REFERENCES[name]}-${withPlugin ? "a" : "b"}`);
    for (const file of listFiles(reference)) {
      const path = file.slice(reference.length + 1).replaceAll("\\", "/");
      calls.push(["Read", { file_path: path }], ["Write", { file_path: path, content: readFileSync(file, "utf8") }]);
    }
  } else if (name === "slam-review") calls.push(["Write", { file_path: "REVIEW.md", content: "1. A finding\n2. Another\n" }]);
  else {
    const edit = name === "tiny-edit" ? ["cooldown = 5", "cooldown = 6"] : ["radius = 12", "radius = 14"];
    const file_path = "src/shared/SlamSettings.luau";
    calls.push(["Read", { file_path }], ["Edit", { file_path, old_string: edit[0], new_string: edit[1] }]);
  }
  return calls;
}
function startModel() {
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    if (!request.url.startsWith("/v1/messages") || request.url.includes("count_tokens")) return response.writeHead(404).end("{}");
    const { messages, tools, model } = JSON.parse(body);
    const parts = messages.flatMap((message) => (Array.isArray(message.content) ? message.content : [{ type: "text", text: message.content }]));
    const done = parts.filter((part) => part.type === "tool_result").length;
    const text = parts.filter((part) => part.type === "text").map((part) => part.text).join("\n");
    const call = tools?.length ? script(text, text.includes("studstax:forge-mode"))[done] : undefined;
    const usage = { input_tokens: 1, output_tokens: 1 };
    const block = call ? { type: "tool_use", id: `toolu_${done}`, name: call[0], input: {} } : { type: "text", text: "" };
    const delta = call ? { type: "input_json_delta", partial_json: JSON.stringify(call[1]) } : { type: "text_delta", text: "PASS" };
    response.writeHead(200, { "content-type": "text/event-stream" });
    for (const event of [
      { type: "message_start", message: { id: `msg_${done}`, type: "message", role: "assistant", model, content: [], stop_reason: null, usage } },
      { type: "content_block_start", index: 0, content_block: block },
      { type: "content_block_delta", index: 0, delta },
      { type: "content_block_stop", index: 0 },
      { type: "message_delta", delta: { stop_reason: call ? "tool_use" : "end_turn", stop_sequence: null }, usage },
      { type: "message_stop" },
    ])
      response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
    response.end();
  });
  return new Promise((ready) => server.listen(0, "127.0.0.1", () => ready(server)));
}

// --- The run -----------------------------------------------------------------------------------

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const results = join(EVALS, "results", `${stamp}${dry ? "-dry" : ""}`);
mkdirSync(results, { recursive: true });
const plugin = stage();
const model = dry ? await startModel() : undefined;
// Start clean, so that a surrounding Claude Code session does not change the result.
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(CLAUDE|ANTHROPIC)/i.test(key)));
if (dry) {
  env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${model.address().port}`;
  env.ANTHROPIC_API_KEY = "stand-in";
  env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = "1";
}
const output = join(results, "eval.json");
const args = [
  ...["plugin", "eval", plugin, "--ablation", "with-without", "--no-publish", "--trust-plugin", "--scaffold", "--keep-temp"],
  ...["--model", options.model, "--judge-model", options["judge-model"], "--runs", options.runs, "-j", options.concurrency],
  ...["--allow-tools", "Write", "Edit", "--threshold", "0", "--report", join(results, "report.html"), "--output-dir", results],
  ...options.tag.flatMap((tag) => ["--tag", tag]),
  ...(options.case ? ["--case", options.case] : []),
  ...(options["max-cost-usd"] ? ["--max-cost-usd", options["max-cost-usd"]] : []),
  ...["--json", output],
];
console.log(`claude ${args.join(" ")}`);
const exit = await new Promise((done) => {
  const child = spawn("claude", args, { cwd: plugin, env, stdio: ["ignore", "inherit", "inherit"], windowsHide: true });
  child.on("error", (error) => done(String(error)));
  child.on("close", done);
});
model?.close();

// Keep each run's files under a label that does not say which side it was. key.json has the answer.
if (existsSync(output)) {
  const key = {};
  for (const { name, arms } of JSON.parse(readFileSync(output, "utf8")).cases) {
    const runs = Object.entries(arms).flatMap(([side, list]) => list.map((run, index) => ({ side, index, run })));
    for (let i = runs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [runs[i], runs[j]] = [runs[j], runs[i]];
    }
    runs.forEach(({ side, index, run }, n) => {
      const label = `${name}-${n + 1}`;
      key[label] = { case: name, side, index };
      if (!run.tracePath) return;
      const temp = dirname(dirname(run.tracePath));
      if (!basename(temp).startsWith("claude-eval-")) return;
      const work = join(temp, "home", "cwd");
      if (existsSync(work)) cpSync(work, join(results, "files", label), { recursive: true });
      if (existsSync(run.tracePath)) cpSync(run.tracePath, join(results, "traces", `${label}.jsonl`));
      rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    });
  }
  writeFileSync(join(results, "key.json"), JSON.stringify(key, null, 2));
}
rmSync(plugin, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(`\nExit code ${exit}. Next: node evals/score.mjs ${results}`);
