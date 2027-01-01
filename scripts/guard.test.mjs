// Run: node --test scripts/guard.test.mjs

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { reasonToAsk } from "./guard.mjs";

const guard = fileURLToPath(new URL("./guard.mjs", import.meta.url));
const shell = (command, tool_name = "Bash", cwd = "/game") => ({ tool_name, tool_input: { command }, cwd });
const luau = (datamodel_type, code) => ({
  tool_name: "mcp__Roblox_Studio__execute_luau",
  tool_input: { studio_id: "1", datamodel_type, code },
});

const ASKS = [
  shell("rm vault/note.md"),
  shell("rtk rm -rf ./vault"),
  shell("cd vault && rm note.md"),
  shell("rm note.md", "Bash", "C:\\game\\vault"),
  shell("find vault -name '*.md' -delete"),
  shell("git rm vault/note.md"),
  shell("git -C . clean -fd"),
  shell("Remove-Item -Recurse .\\vault", "PowerShell"),
  shell("del vault\\note.md", "PowerShell"),
  shell("cp backup.rbxl game.rbxl"),
  shell('mv "my map.rbxm" old.rbxm'),
  shell("rm game.rbxlx"),
  shell("echo hi > game.rbxl"),
  shell("rojo build --output game.rbxl"),
  shell('"C:/Users/me/.rokit/bin/rojo.exe" build -o game.rbxl'),
  shell("Set-Content game.rbxmx 'x'", "PowerShell"),
  shell("curl -o model.rbxm https://example.com"),
  luau("Edit", "workspace.Part:Destroy()"),
  luau("edit", "print(1)"),
  luau(undefined, "print(1)"),
  luau("Server", 'game:GetService("AssetService"):SavePlaceAsync()'),
  luau("Server", 'game:GetService("DataStoreService"):GetDataStore("x")'),
  luau("Server", 'game:GetService("MemoryStoreService")'),
  luau("Client", 'AssetService:CreateAssetAsync(part, Enum.AssetType.Model)'),
  luau("Server", 'svc["Save" .. "PlaceAsync"](svc)'),
  luau("Server", "svc['Publish' .. 'Async'](svc)"),
];

const ALLOWS = [
  shell("ls vault"),
  shell("grep -rn cooldown vault"),
  shell("rm build/old.txt"),
  shell("git clean -nd"),
  shell("git status"),
  shell("git push"), // An ask rule covers this, not the guard.
  shell("ls -la game.rbxl"),
  shell("ls game.rbxl 2>/dev/null"),
  shell("Get-Item game.rbxl 2>$null", "PowerShell"),
  shell("git check-ignore game.rbxl"),
  shell("rojo serve"),
  shell("node scripts/check.mjs"),
  shell("npm run format"),
  shell("Get-ChildItem vault", "PowerShell"),
  luau("Server", "return #game.Players:GetPlayers()"),
  luau("Client", "print(workspace.CurrentCamera.CFrame)"),
  { tool_name: "mcp__Roblox_Studio__script_read", tool_input: { path: "game.DataStore" } },
  { tool_name: "Read", tool_input: { file_path: "vault/note.md" } },
];

for (const call of ASKS) {
  test(`asks: ${call.tool_name} ${JSON.stringify(call.tool_input)}`, () => assert.ok(reasonToAsk(call)));
}
for (const call of ALLOWS) {
  test(`allows: ${call.tool_name} ${JSON.stringify(call.tool_input)}`, () => assert.equal(reasonToAsk(call), null));
}

const run = (input) => spawnSync(process.execPath, [guard], { input, encoding: "utf8" });

test("as a hook, prints an ask decision", () => {
  const { status, stdout } = run(JSON.stringify(shell("rm vault/note.md")));
  assert.equal(status, 0);
  assert.equal(JSON.parse(stdout).hookSpecificOutput.permissionDecision, "ask");
});
test("as a hook, stays silent for a safe call", () => {
  const { status, stdout } = run(JSON.stringify(shell("git status")));
  assert.deepEqual([status, stdout], [0, ""]);
});
test("as a hook, blocks when it cannot read its input", () => {
  for (const input of ["", "not json", "null"]) assert.equal(run(input).status, 2);
});
