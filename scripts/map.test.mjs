import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { affected, looseEnds, path, readGame, withoutComments } from "./map.mjs";

const SCRIPT = fileURLToPath(new URL("map.mjs", import.meta.url));
const VAULT = fileURLToPath(new URL("vault.mjs", import.meta.url));
const GAME = {
  "src/shared/DashSettings.luau": "--!strict\nreturn {\n\tspeed = 60, -- studs\n\tcooldown = 1.5,\n\tunused = 1,\n}\n",
  "src/shared/DashEvent.model.json": '{ "className": "RemoteEvent" }',
  "src/shared/LostEvent.model.json": '{ "className": "RemoteEvent" }',
  "src/server/DashServer.luau": 'local Shared = game.ReplicatedStorage.Shared\nlocal DashSettings = require(Shared.DashSettings)\n-- require(Shared.NotReally)\nShared.DashEvent.OnServerEvent:Connect(function() print(DashSettings.cooldown) end)\nlocal store = S:GetDataStore("Coins")\n',
  "src/client/DashClient.luau": 'local Shared = R:WaitForChild("Shared")\nlocal DashSettings = require(Shared:WaitForChild("DashSettings"))\nlocal Shake = require(script.Parent:WaitForChild("Shake"))\nlocal dash = Shared:WaitForChild("DashEvent") :: RemoteEvent\nif key == Enum.KeyCode.Q then dash:FireServer() print(DashSettings.speed) end\n',
  "src/client/SlamClient.luau": 'local Shake = require(script.Parent.Shake)\nlocal lost = Shared:WaitForChild("LostEvent")\nlost:FireServer()\nlocal dummies = workspace:WaitForChild("Dummies")\n',
  "src/client/Shake.luau": "return {}\n",
  "src/client/Main.client.luau": "require(script.Parent.DashClient)\nrequire(script.Parent.SlamClient)\n",
  "src/server/Main.server.luau": "require(script.Parent.DashServer)\n",
  "tests/DashSettings.spec.luau": 'local DashSettings = require("../src/shared/DashSettings")\n',
  "vault/index.md": "# Vault\n\n- [[map]]\n",
};

function folder(t, files = GAME) {
  const made = mkdtempSync(join(tmpdir(), "studstax-map-"));
  t.after(() => rmSync(made, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(made, name)), { recursive: true });
    writeFileSync(join(made, name), text);
  }
  return made;
}
const run = (at, ...args) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, ...args, "--game", at], { encoding: "utf8" });
  return { status, output: stdout + stderr };
};
const read = (at, name) => readFileSync(join(at, name), "utf8");

test("features, remotes, settings, keys and objects are found", (t) => {
  const { nodes, edges, features } = readGame(folder(t));
  assert.deepEqual([...features.keys()], ["Dash", "Slam"]);
  const has = (from, to, how) => assert.ok(edges.some((edge) => edge.from.endsWith(from) && edge.to.endsWith(to) && edge.how === how), `${from} ${how} ${to}`);
  has("DashClient.luau", "remote:DashEvent", "sends to the server");
  has("DashServer.luau", "remote:DashEvent", "listens on the server");
  has("DashServer.luau", "setting:DashSettings.cooldown", "reads");
  has("DashClient.luau", "input:Q", "reacts to");
  has("DashServer.luau", "saved data:Coins", "opens");
  has("SlamClient.luau", "studio object:Workspace.Dummies", "needs");
  assert.ok(nodes.get("file:src/client/Shake.luau").shared);
});

test("loose ends are real, and comments are not code", (t) => {
  const found = looseEnds(readGame(folder(t)));
  assert.ok(found.includes("LostEvent is sent, but the server never listens"));
  assert.ok(found.includes("DashSettings.unused is never read"));
  assert.ok(found.includes("Slam has no test"));
  assert.ok(!found.some((text) => /DashEvent|DashSettings\.speed|Dash has/.test(text)), found.join("\n"));
  assert.equal(withoutComments('a --[[ b\n ]] c "--d" --e').replace(/ +/g, " "), 'a \n c "--d" ');
});

test("a path crosses from a key to the server", (t) => {
  const { steps } = path(readGame(folder(t)), "Q", "Coins");
  assert.ok(steps.some((step) => step.to === "remote:DashEvent" || step.to.startsWith("setting:") || step.to.endsWith("DashSettings.luau")));
  assert.equal(steps.at(-1).to, "saved data:Coins");
});

test("a change in something shared reaches every feature that uses it", (t) => {
  const at = folder(t);
  const names = (file) => [...affected(readGame(at), [file]).reached.keys()];
  assert.ok(names("src/client/Shake.luau").some((id) => id.endsWith("SlamClient.luau")));
  assert.ok(names("src/client/Shake.luau").some((id) => id.endsWith("DashClient.luau")));
  assert.ok(!names("src/client/SlamClient.luau").some((id) => id.endsWith("DashClient.luau")));
  assert.match(run(at, "affected", "src/client/Shake.luau").output, /Dash: [^]*Slam: /);
});

test("update writes a vault that passes its own check, and links what is shared", (t) => {
  const at = folder(t);
  assert.equal(run(at, "update").status, 0);
  assert.match(read(at, "vault/features/feature-dash.md"), /`Shake` \(file\), shared with \[\[feature-slam\]\]/);
  const { nodes, edges } = JSON.parse(read(at, "vault/map.canvas"));
  assert.ok(nodes.some((node) => node.text.includes("[[feature-dash|Dash]]") && node.text.includes("Keys: Q")) && edges.length === 2);
  const check = spawnSync(process.execPath, [VAULT, "--check", "--game", at], { encoding: "utf8" });
  assert.equal(check.status, 0, check.stdout);
});

test("what a person wrote or moved survives the next update", (t) => {
  const at = folder(t);
  run(at, "update");
  const note = join(at, "vault/features/feature-dash.md");
  writeFileSync(note, readFileSync(note, "utf8").replace("- None known.", "- Mine: fails on ice."));
  const picture = JSON.parse(read(at, "vault/map.canvas"));
  picture.nodes[0].x = 4321;
  picture.nodes.push({ id: "my-card", type: "text", text: "idea", x: 0, y: 0, width: 100, height: 50 });
  picture.edges.push({ id: "my-line", fromNode: "my-card", toNode: picture.nodes[0].id });
  writeFileSync(join(at, "vault/map.canvas"), JSON.stringify(picture));
  writeFileSync(join(at, "src/shared/DashSettings.luau"), "return {\n\tspeed = 99,\n}\n");
  run(at, "update");
  assert.match(read(at, "vault/features/feature-dash.md"), /Mine: fails on ice[^]*`speed` = 99/);
  const after = JSON.parse(read(at, "vault/map.canvas"));
  assert.equal(after.nodes[0].x, 4321);
  assert.ok(after.nodes.some((node) => node.id === "my-card") && after.edges.some((edge) => edge.id === "my-line"));
  writeFileSync(join(at, "vault/map.canvas"), "broken");
  run(at, "update");
  assert.equal(read(at, "vault/map.canvas"), "broken");
});

test("tested needs a filled note, and a later change shows", (t) => {
  const at = folder(t);
  run(at, "update");
  assert.equal(run(at, "tested", "dash").status, 2);
  const note = join(at, "vault/features/feature-dash.md");
  writeFileSync(note, readFileSync(note, "utf8").replace(/^- \?/gm, "- Done:"));
  assert.equal(run(at, "tested", "dash").status, 0);
  assert.match(run(at).output, /Dash \(tested \d{4}/);
  writeFileSync(join(at, "src/server/DashServer.luau"), `${GAME["src/server/DashServer.luau"]}print("new")\n`);
  assert.match(run(at).output, /Dash \(changed since it was tested/);
  run(at, "update");
  assert.match(readFileSync(note, "utf8"), /^state: changed$/m);
});

test("questions find things, and say when nothing is known", (t) => {
  const at = folder(t);
  assert.match(run(at, "query", "how does the dash work?").output, /## Dash[^]*remote: DashEvent/);
  assert.match(run(at, "explain", "cooldown").output, /DashServer\.luau:4 reads/);
  assert.equal(run(at, "query", "xylophone").status, 1);
});

test("watch updates after a change", async (t) => {
  const at = folder(t);
  const child = spawn(process.execPath, [SCRIPT, "watch", "--game", at], { stdio: ["ignore", "pipe", "inherit"] });
  t.after(() => child.kill());
  await new Promise((ready) => child.stdout.on("data", (text) => String(text).includes("Watching") && ready()));
  writeFileSync(join(at, "src/shared/DashSettings.luau"), "return {\n\tspeed = 77,\n}\n");
  for (let i = 0; i < 50 && !read(at, "vault/features/feature-dash.md").includes("`speed` = 77"); i++) await new Promise((next) => setTimeout(next, 100));
  assert.match(read(at, "vault/features/feature-dash.md"), /`speed` = 77/);
});

test("the folder around a game means the game, and any other folder is refused", (t) => {
  const around = folder(t, Object.fromEntries(Object.entries(GAME).map(([name, text]) => [`arena/${name}`, text])));
  const { status, output } = run(around, "query", "dash");
  assert.equal(status, 0);
  assert.match(output, /Using the game in .*arena[^]*## Dash/);
  assert.equal(run(folder(t, { "notes/a.txt": "x" }), "update").status, 2);
});

test("an empty game and wrong use are handled", (t) => {
  const at = folder(t, { "src/server/Main.server.luau": "print(1)\n" });
  assert.match(run(at).output, /No features found/);
  assert.equal(run(at, "update").status, 0);
  assert.ok(existsSync(join(at, "vault/map.md")));
  for (const args of [["path", "a"], ["explain"], ["nonsense", "x"], ["--write"]]) assert.equal(run(at, ...args).status, 2, args.join(" "));
});
