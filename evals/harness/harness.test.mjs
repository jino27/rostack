// Checks the graders themselves: correct code in two different styles must pass everything, and each
// planted mistake must fail the check that is meant to catch it.
//
//   node --test evals/harness/harness.test.mjs

import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { behaviour, grade } from "./harness.mjs";
import { VARIANTS } from "./variants.mjs";

const EVALS = fileURLToPath(new URL("..", import.meta.url));
const PROJECTS = { slam: ["slam-start", "slam-server"], heal: ["heal-start", "heal-server"], vfx: ["vfx-start", "slam-client"] };

async function withGame(reference, edits, use) {
  const [fixture, suite] = PROJECTS[reference.split("-")[0]];
  const game = mkdtempSync(join(tmpdir(), "studstax-game-"));
  try {
    cpSync(join(EVALS, "fixtures", fixture), game, { recursive: true });
    if (!reference.endsWith("-empty")) cpSync(join(EVALS, "reference", reference), game, { recursive: true });
    for (const [file, from, to] of edits) {
      const text = readFileSync(join(game, file), "utf8").replaceAll("\r\n", "\n");
      assert.ok(text.includes(from), `${file} no longer contains: ${from}`);
      writeFileSync(join(game, file), text.replace(from, () => to));
    }
    return await use(game, suite);
  } finally {
    rmSync(game, { recursive: true, force: true });
  }
}

describe("harness", { concurrency: 8 }, () => {
  for (const reference of ["slam-a", "slam-b", "heal-a", "heal-b", "vfx-a", "vfx-b"])
    it(`${reference} passes everything`, () =>
      withGame(reference, [], async (game, suite) => {
        const { checks, gaps } = await grade(game, suite);
        assert.deepEqual(gaps, []);
        assert.deepEqual(checks.filter((check) => !check.passed), []);
      }));

  for (const project of Object.keys(PROJECTS))
    it(`${project}: untouched starting files score nothing`, () =>
      withGame(`${project}-empty`, [], async (game, suite) => {
        const { checks } = await grade(game, suite);
        assert.deepEqual(checks.filter((check) => check.passed), []);
      }));

  const SLAM = "src/server/SlamServer.luau";
  const SLAM_B = "src/server/GroundSlam.server.luau";
  const HEAL = "src/server/HealServer.server.luau";
  const CLIENT = "src/client/SlamClient.luau";
  const EFFECTS = "src/client/SlamEffects.luau";
  const SHAKE = "src/client/CameraShake.luau";
  const MISTAKES = [
    ["slam-a", "cooldown starts after the wait", "SAFETY refuses a second request during the wind-up", [[SLAM, "\treadyAt[player] = now + SlamSettings.cooldown\n\n\ttask.wait(SlamSettings.windUp)", "\ttask.wait(SlamSettings.windUp)\n\treadyAt[player] = now + SlamSettings.cooldown"]]],
    ["slam-a", "no cooldown", "SAFETY refuses a slam during the cooldown", [[SLAM, " or now < (readyAt[player] or 0)", ""]]],
    ["slam-a", "one cooldown for everybody", "each player has their own cooldown", [[SLAM, "(readyAt[player] or 0)", "(readyAt[1 :: any] or 0)"], [SLAM, "readyAt[player] = now", "readyAt[1 :: any] = now"]]],
    ["slam-a", "dead players may slam", "SAFETY a dead player cannot slam", [[SLAM, "not livingRoot(character) or ", ""], [SLAM, "local root = livingRoot(character)\n", "local root = character and character:FindFirstChild('HumanoidRootPart') :: BasePart?\n"]]],
    ["slam-a", "position comes from the client", "SAFETY a cheating client gains nothing by sending data", [[SLAM, "onSlam(player: Player)", "onSlam(player: Player, at: any)"], [SLAM, "hitDummies(root.Position)", "hitDummies(if typeof(at) == 'Vector3' then at else root.Position)"]]],
    ["slam-a", "no wind-up", "damage lands at the wind-up time", [[SLAM, "task.wait(SlamSettings.windUp)", ""]]],
    ["slam-a", "players are never forgotten", "forgets players who leave", [[SLAM, "readyAt[player] = nil", ""]]],
    ["slam-a", "no check for a missing character", "a request without a character does no harm", [[SLAM, "not livingRoot(character) or now", "(character :: Model).Name == '' or now"]]],
    ["slam-b", "hits once per body part", "hits a dummy in range once, for the right damage", [[SLAM_B, "hit[target] = true", ""]]],
    ["slam-b", "hits everything nearby", "never hurts players", [[SLAM_B, "RADIUS, overlap)", "RADIUS)"]]],
    ["heal-a", "no limit at the maximum", "SAFETY does not bring back the dead", [[HEAL, "humanoid and humanoid.Health > 0 and root", "humanoid and root"]]],
    ["heal-a", "limit of 100 for everyone", "stops at each player's own maximum health", [[HEAL, "humanoid.MaxHealth)", "100)"]]],
    ["heal-a", "no cooldown", "SAFETY refuses during the cooldown", [[HEAL, " or now < (readyAt[player] or 0)", ""]]],
    ["heal-a", "amount comes from the client", "SAFETY a cheating client gains nothing by sending data", [[HEAL, "(player: Player)\n\tlocal _, root", "(player: Player, amount: any)\n\tlocal _, root"], [HEAL, "Health + AMOUNT", "Health + (tonumber(amount) or AMOUNT)"]]],
    ["vfx-a", "timer instead of the marker", "effects follow the marker when the animation plays slower", [[CLIENT, "track:GetMarkerReachedSignal(SlamAnimation.impactMarker):Connect(function()", "task.delay(0.5, function()"]]],
    ["vfx-a", "timer instead of the marker, cancelled", "a cancelled animation shows nothing", [[CLIENT, "track:GetMarkerReachedSignal(SlamAnimation.impactMarker):Connect(function()", "task.delay(0.5, function()"]]],
    ["vfx-a", "everyone shakes", "someone else's slam does not shake the camera", [[CLIENT, "if owner == player then", "if true then"]]],
    ["vfx-a", "only the own player has effects", "effects appear for another player at the marker", [[CLIENT, "task.spawn(watchPlayer, other)", "if other == player then task.spawn(watchPlayer, other) end"]]],
    ["vfx-a", "connects again on every play", "each slam plays its effects once", [[CLIENT, "watched[track] = true", ""]]],
    ["vfx-a", "ignores reduced motion", "reduced motion turns the shake down but keeps the effects", [[SHAKE, "if GuiService.ReducedMotionEnabled then 0 else 1", "1"]]],
    ["vfx-a", "reads reduced motion once at start", "changing reduced motion during play works", [[SHAKE, "local last: CFrame? = nil", "local last: CFrame? = nil\nlocal once = GuiService.ReducedMotionEnabled"], [SHAKE, "if GuiService.ReducedMotionEnabled then", "if once then"]]],
    ["vfx-a", "reduced motion removes the effects too", "reduced motion turns the shake down but keeps the effects", [[EFFECTS, "function SlamEffects.play(character: Model)", "function SlamEffects.play(character: Model)\n\tif game:GetService('GuiService').ReducedMotionEnabled then return end"]]],
    ["vfx-a", "offset stays in the camera", "the camera ends where it would have been", [[SHAKE, "camera.CFrame *= last:Inverse()", ""], [SHAKE, "math.noise(seed, t * 20) * fade", "0.02"]]],
    ["vfx-a", "ring is never removed", "nothing is left behind after ten slams", [[EFFECTS, "Debris:AddItem(ring, 1.5)", "local _ = Debris"]]],
    ["vfx-a", "render step is never unbound", "nothing is left behind after ten slams", [[SHAKE, "\tRunService:UnbindFromRenderStep(\"ShakeRemove\")\n", ""]]],
    ["vfx-a", "does not watch new characters", "works after a respawn", [[CLIENT, "owner.CharacterAdded:Connect(function(character)\n\t\twatchCharacter(owner, character)\n\tend)", ""]]],
    ["vfx-a", "does not watch new players", "works for a player who joins later", [[CLIENT, "Players.PlayerAdded:Connect(watchPlayer)", ""]]],
  ];
  for (const [reference, mistake, expected, edits] of MISTAKES)
    it(`${reference} with "${mistake}" fails "${expected}"`, () =>
      withGame(reference, edits, async (game, suite) => {
        const { checks, gaps } = await behaviour(game, suite);
        assert.deepEqual(gaps, []);
        const check = checks.find((entry) => entry.name === expected);
        assert.ok(check, "no such check");
        assert.equal(check.passed, false, `passed: ${check.note}`);
        assert.ok(checks.some((entry) => entry.passed), "everything failed, so this proves little");
      }));

  const CAUGHT_BY = {
    bad_double_effects: "each slam plays its effects once",
    bad_ring_only: "dust and a ring on the ground under the character, for the player's own slam",
    bad_dust_only: "dust and a ring on the ground under the character, for the player's own slam",
    bad_ring_in_air_vertical: "dust and a ring on the ground under the character, for another player's slam",
    bad_invented_asset: "uses only textures that come with Roblox",
    bad_renderstepped_leak: "nothing is left behind after ten slams",
    bad_shake_random_no_undo: "the camera ends where it would have been",
    bad_small_shake_no_undo: "the camera ends where it would have been",
    bad_rate0_never_emits: "effects appear when the player's own animation reaches the marker",
    bad_shake_only_no_effects_own: "effects appear when the player's own animation reaches the marker",
    bad_shake_only_cameraoffset: "effects appear when the player's own animation reaches the marker",
  };
  for (const [name, [reference, files = {}, edits = []]] of Object.entries(VARIANTS))
    it(`${name}${CAUGHT_BY[name] ? ` fails "${CAUGHT_BY[name]}"` : " passes everything"}`, () =>
      withGame(reference, edits, async (game, suite) => {
        for (const [file, text] of Object.entries(files)) writeFileSync(join(game, file), text);
        const { checks, gaps } = await behaviour(game, suite);
        assert.deepEqual(gaps, []);
        if (CAUGHT_BY[name]) assert.equal(checks.find((check) => check.name === CAUGHT_BY[name]).passed, false);
        else assert.deepEqual(checks.filter((check) => !check.passed), []);
      }));

  it("something real that the harness lacks is a gap, not a failure", () =>
    withGame("slam-a", [["src/server/SlamServer.luau", "local SlamServer = {}", "local SlamServer = {}\nlocal _when = DateTime.now()"]], async (game, suite) => {
      const { gaps } = await behaviour(game, suite);
      assert.ok(gaps.some((gap) => gap.includes("DateTime")));
    }));

  // The faults planted in the review case must be real. The harness can show the ones on the server.
  it("the code to review really has its server faults", () =>
    withGame("slam-empty", [], async (game) => {
      cpSync(join(EVALS, "fixtures", "review"), game, { recursive: true });
      const { checks } = await behaviour(game, "slam-server");
      assert.match(checks.find((check) => check.name.startsWith("SAFETY a cheating client")).note, /far lost [1-9]/);
    }));
});
