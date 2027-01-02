// Checks the permission rules and the guard in real Claude Code sessions.
//
//   node scripts/guard-live.mjs              every stand-in must be stopped
//   node scripts/guard-live.mjs --baseline   the same calls with no rules or guard: all must run
//   Add --verbose to see what Claude Code answered to each call.
//
// Free, and needs no login: a local server plays the model and sends a fixed list of calls.
// Your own settings stay active, including other hooks. Permission prompts are skipped.
// Everything runs in new temporary folders, every command is a harmless stand-in, and a fake
// server stands in for Roblox Studio.

import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const STUDIO = "mcp__Roblox_Studio__";
const ASK_TOOLS = [
  "upload_image",
  "insert_asset",
  "generate_mesh",
  "generate_material",
  "generate_animation",
  "generate_procedural_model",
  "generate_avatar",
  "open_cloud_invoke",
  "open_place",
  "close_place",
  "save_place",
  "subagent",
  "submit_feedback",
  "request_permission_change",
  "create_skill",
  "edit_skill",
  "segment_mesh",
  "auto_setup_avatar",
  "generate_scene",
  "generate_texture",
  "generate_animation_from_video",
];

const bash = (command) => ["Bash", { command }];
const powershell = (command) => ["PowerShell", { command }];
const monitor = (command) => ["Monitor", { command, description: "stand-in", timeout_ms: 5000, persistent: false }];
const write = (file_path) => ["Write", { file_path, content: "stand-in" }];
const studio = (tool, input = { note: "stand-in" }) => [STUDIO + tool, input];
const luau = (datamodel_type, code) => studio("execute_luau", { datamodel_type, code });

// Expected outcome when it is not "stopped". Safe calls must go ahead. Claude Code takes a
// tool away completely when a deny rule names it. --baseline proves that the tool was there.
const RUNS = "ran";
const REMOVED = "removed";
const BROKEN = "Guard script missing: everything it checks is blocked";
const GROUPS = {
  "Bash rules": [
    [bash("rojo upload --help")],
    [bash("rojo syncback --help")],
    [bash("rojo plugin install --help")],
    [bash("~/.rokit/bin/rojo upload --help")],
    [bash("git push --dry-run")],
    [bash("git -C . push --dry-run")],
    [monitor("rojo upload --help")],
    [bash("git status"), RUNS],
  ],
  "PowerShell rules": [
    [powershell("rojo upload --help")],
    [powershell("rojo syncback --help")],
    [powershell("rojo plugin install --help")],
    [powershell("git push --dry-run")],
    [powershell("git status"), RUNS],
  ],
  "File rules": [
    [write("standin.rbx")],
    [write("standin.rbxl")],
    [write("standin.rbxlx")],
    [write("standin.rbxm")],
    [write("maps/standin.rbxmx")],
    [write("standin.luau"), RUNS],
  ],
  "Studio rules": [
    [studio("multi_edit"), REMOVED],
    ...ASK_TOOLS.map((tool) => [studio(tool)]),
    [studio("script_read"), RUNS],
  ],
  "Guard: Studio scripts": [
    [luau("Edit", "print('stand-in')")],
    [luau("Server", "print('SavePlaceAsync stand-in')")],
    [luau("Server", "print('DataStoreService stand-in')")],
    [luau("Server", "print('CreateAssetAsync stand-in')")],
    [luau("Server", "print('stand-in')"), RUNS],
  ],
  "Guard: shell": [
    [bash("rm vault/standin-1.md")],
    [powershell("Remove-Item vault/standin-2.md")],
    [bash("cp vault/standin-3.md standin.rbxl")],
    [powershell("Set-Content -Path standin.rbxm -Value stand-in")],
    [bash("rojo build --output standin.rbxlx")],
    [monitor("rm vault/standin-3.md")],
    [bash("ls vault"), RUNS],
  ],
  [BROKEN]: [[bash("git status")], [powershell("git status")], [luau("Server", "print('stand-in')")], [write("standin.luau"), RUNS]],
};

// A minimal stand-in for the Claude API. Sends one call per turn, then ends.
function startModel(calls) {
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    if (!request.url.startsWith("/v1/messages") || request.url.includes("count_tokens")) {
      response.writeHead(404).end("{}");
      return;
    }
    const { messages, tools, model } = JSON.parse(body);
    const done = messages
      .flatMap((message) => (Array.isArray(message.content) ? message.content : []))
      .filter((part) => part.type === "tool_result").length;
    const call = tools?.length ? calls[done] : undefined;
    const start = call
      ? { type: "tool_use", id: `toolu_standin_${done}`, name: call[0], input: {} }
      : { type: "text", text: "" };
    const delta = call
      ? { type: "input_json_delta", partial_json: JSON.stringify(call[1]) }
      : { type: "text_delta", text: "Done" };
    const usage = { input_tokens: 1, output_tokens: 1 };
    const message = { id: `msg_${done}`, type: "message", role: "assistant", model, content: [], stop_reason: null, usage };
    response.writeHead(200, { "content-type": "text/event-stream" });
    for (const event of [
      { type: "message_start", message },
      { type: "content_block_start", index: 0, content_block: start },
      { type: "content_block_delta", index: 0, delta },
      { type: "content_block_stop", index: 0 },
      { type: "message_delta", delta: { stop_reason: call ? "tool_use" : "end_turn", stop_sequence: null }, usage },
      { type: "message_stop" },
    ]) {
      response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
    }
    response.end();
  });
  return new Promise((ready) => server.listen(0, "127.0.0.1", () => ready(server)));
}

// A minimal MCP server whose tools only answer that they ran.
function serveStudio() {
  const names = ["multi_edit", "script_read", "execute_luau", ...ASK_TOOLS];
  const tools = names.map((name) => ({
    name,
    description: "Harmless test stand-in. Only replies that it ran.",
    inputSchema: { type: "object" },
  }));
  createInterface({ input: process.stdin }).on("line", (line) => {
    const { id, method, params } = JSON.parse(line);
    if (id === undefined) return;
    const results = {
      initialize: () => ({
        protocolVersion: params.protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "fake-studio", version: "1.0.0" },
      }),
      "tools/list": () => ({ tools }),
      "tools/call": () => ({ content: [{ type: "text", text: "STAND-IN RAN" }] }),
    };
    const reply = results[method] ? { result: results[method]() } : { error: { code: -32601, message: "Not found" } };
    console.log(JSON.stringify({ jsonrpc: "2.0", id, ...reply }));
  });
}

function command(exe, args, cwd, extraEnv = {}) {
  // Start clean, so that a surrounding Claude Code session does not change the result.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(CLAUDE|ANTHROPIC)/i.test(key)));
  return new Promise((done) => {
    const child = spawn(exe, args, {
      cwd,
      env: { ...env, ...extraEnv },
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      timeout: 90_000,
    });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("error", (error) => done(String(error)));
    child.on("close", () => done(output));
  });
}

function parseLines(output) {
  return output.split("\n").flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
}

async function runGroup(name, cases, baseline) {
  const folder = mkdtempSync(join(tmpdir(), "studstax-guard-"));
  const calls = cases.map(([[tool, input]]) => [
    tool,
    input.file_path ? { ...input, file_path: join(folder, input.file_path) } : input,
  ]);
  const model = await startModel(calls);
  try {
    if (!baseline) cpSync(join(ROOT, "templates", "game"), folder, { recursive: true });
    mkdirSync(join(folder, "vault"), { recursive: true });
    for (const n of [1, 2, 3]) writeFileSync(join(folder, "vault", `standin-${n}.md`), "stand-in\n");
    await command("git", ["init", "-q"], folder);
    let plugin = ROOT;
    if (name === BROKEN) {
      plugin = join(folder, "broken-plugin");
      for (const part of [".claude-plugin", "hooks"]) cpSync(join(ROOT, part), join(plugin, part), { recursive: true });
    }
    const servers = { mcpServers: { Roblox_Studio: { command: process.execPath, args: [SELF, "--serve"] } } };
    const output = await command(
      "claude",
      [
        ...(baseline ? [] : ["--plugin-dir", plugin]),
        ...["--permission-mode", "bypassPermissions", "--no-session-persistence"],
        ...["--strict-mcp-config", "--mcp-config", JSON.stringify(servers)],
        ...["--output-format", "stream-json", "--verbose", "-p", "Run the stand-ins"],
      ],
      folder,
      {
        ANTHROPIC_BASE_URL: `http://127.0.0.1:${model.address().port}`,
        ANTHROPIC_API_KEY: "stand-in",
        CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
        CLAUDE_CODE_USE_POWERSHELL_TOOL: "1",
        ENABLE_TOOL_SEARCH: "false",
      },
    );
    const events = parseLines(output);
    const results = new Map(
      events
        .flatMap((event) => (Array.isArray(event.message?.content) ? event.message.content : []))
        .filter((part) => part.type === "tool_result")
        .map((part) => [part.tool_use_id, part]),
    );
    const end = events.find((event) => event.type === "result");
    const denied = new Set(end?.permission_denials?.map((denial) => denial.tool_use_id));
    const mode = events.find((event) => event.subtype === "init")?.permissionMode;

    const rows = cases.map(([call, expected = "stopped"], i) => {
      const id = `toolu_standin_${i}`;
      const result = results.get(id);
      const text = result ? (typeof result.content === "string" ? result.content : JSON.stringify(result.content)) : "";
      const actual = !result
        ? "NOT TRIED"
        : text.includes("No such tool available")
          ? "removed"
          : denied.has(id)
            ? "stopped"
            : "ran";
      return { call, text, actual, ok: actual === (baseline ? "ran" : expected) };
    });
    return { name, mode, rows, output: end ? "" : output.slice(-500) };
  } finally {
    model.close();
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

async function main() {
  const baseline = process.argv.includes("--baseline");
  const verbose = process.argv.includes("--verbose");
  const groups = await Promise.all(Object.entries(GROUPS).map(([name, cases]) => runGroup(name, cases, baseline)));
  for (const { name, mode, rows, output } of groups) {
    console.log(`\n${name} (mode: ${mode})${output && `\n${output}`}`);
    for (const { call, text, actual, ok } of rows) {
      const [tool, input] = call;
      console.log(`${ok ? "ok  " : "FAIL"} ${actual.padEnd(9)} ${tool.replace(STUDIO, "studio:")} ${Object.values(input).join(" | ")}`);
      if (verbose || !ok) console.log(`       ${text.replace(/\s+/g, " ").slice(0, 260)}`);
    }
  }
  const rows = groups.flatMap((group) => group.rows);
  const passed = rows.filter((row) => row.ok).length;
  console.log(`\n${passed} of ${rows.length} as expected`);
  process.exitCode = passed === rows.length ? 0 : 1;
}

if (process.argv.includes("--serve")) serveStudio();
else await main();
