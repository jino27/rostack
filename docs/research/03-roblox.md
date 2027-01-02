# Session 3: Roblox engine, toolchain and references

Checked 2027-01-01. Status: **complete, waiting for the user's review**.

Labels: **Observed** was read or run here. **Inferred** is a conclusion. **Proposed** needs approval in Session 4. `UNVERIFIED` was not checked. Nothing was connected to Studio or tested in it.

Most engine facts come from Roblox's own docs source, [Roblox/creator-docs](https://github.com/Roblox/creator-docs) at `589c6d4` (2026-12-31). VFX findings and the video notes are in `docs/research/03-vfx.md`. Every source and its status is in `vault/source-registry.md`.

## 1. What matters most

1. **The pilot needs no uploads.** Built-in particle textures replace the kit's textures, and Studio can play an unpublished animation through a temporary id.
2. **Studio's MCP server can confirm the open place and send real key presses.** It has no tool for running two clients.
3. **The two-player check may need one click from the user.** An automated route exists, but whether MCP is allowed to use it is `UNVERIFIED`.
4. **Nobody documents that an animation marker fires on other players' screens.** Done-check 2 depends on it, so test it first in Milestone 1.
5. **Do not use Server Authority for the pilot.** A validated remote is enough for one ability with a cooldown.
6. **Pin Rojo 7.8.1, not 7.7.1.** It adds a place-switch guard and a crash fix.

## 2. Claims the pilot relies on

| # | Claim | Status | Source |
|---|---|---|---|
| 1 | `AnimationTrack:GetMarkerReachedSignal(name)` fires when the named marker is hit and passes its parameter string | Documented | [Events](https://create.roblox.com/docs/animation/events) |
| 2 | An animation started by a player on their own character replicates to the server and other clients, if the server created the `Animator` | Documented | [Animator](https://create.roblox.com/docs/reference/engine/classes/Animator) |
| 3 | The marker signal also fires on the server and on other clients | `UNVERIFIED`. The docs show only the local player | |
| 4 | `KeyframeSequenceProvider:RegisterKeyframeSequence()` gives a temporary id for testing an animation, and it works only in Studio | Documented | [KeyframeSequenceProvider](https://create.roblox.com/docs/reference/engine/classes/KeyframeSequenceProvider) |
| 5 | That temporary id works for every client in a two-player Studio test | `UNVERIFIED` | |
| 6 | The server can find targets with `WorldRoot:GetPartBoundsInRadius(position, radius, overlapParams)` | Documented | [WorldRoot](https://create.roblox.com/docs/reference/engine/classes/WorldRoot) |
| 7 | Parts with `CanQuery` false are never returned, but the setting works only when `CanCollide` is off | Documented | [BasePart](https://create.roblox.com/docs/reference/engine/classes/BasePart) |
| 8 | `Humanoid:TakeDamage()` does nothing to a target protected by a `ForceField`, which includes spawn protection | Documented, except the spawn case, which is inferred | [Humanoid](https://create.roblox.com/docs/reference/engine/classes/Humanoid) |
| 9 | `UnreliableRemoteEvent` may drop or reorder messages, and drops any over 1,000 bytes | Documented | [UnreliableRemoteEvent](https://create.roblox.com/docs/reference/engine/classes/UnreliableRemoteEvent), [Remotes](https://create.roblox.com/docs/scripting/events/remote) |
| 10 | `GuiService.ReducedMotionEnabled` reports the player's Reduce Motion setting. It is read-only, with no script restriction listed | Documented | [GuiService](https://create.roblox.com/docs/reference/engine/classes/GuiService) |
| 11 | It sends a changed signal while the game is running | `UNVERIFIED`. Read it at each slam instead | |
| 12 | `RenderPriority.Camera` is 200 and `Character` is 300, so shake can run just after the camera update | Documented | [RenderPriority](https://create.roblox.com/docs/reference/engine/enums/RenderPriority) |
| 13 | `ParticleEmitter:Emit(count)` releases a burst at once | Documented | [ParticleEmitter](https://create.roblox.com/docs/reference/engine/classes/ParticleEmitter) |
| 14 | The Input Action System covers keyboard, gamepad and touch with `InputContext`, `InputAction` and `InputBinding` | Documented | [Input Action System](https://create.roblox.com/docs/input/input-action-system) |
| 15 | `rbxasset://textures/particles/` has 28 files that ship with Studio and the player | Observed on this computer: same file list in both, and the four files compared were identical. Mobile and console are `UNVERIFIED` | Local install |

## 3. Proposed pilot design facts for Session 4

These are inputs, not decisions.

- **Input:** use the Input Action System, with keyboard, gamepad and touch bindings.
- **Request:** the client sends only "slam", with no position, target or damage.
- **Server:** check the character is alive, the cooldown has passed and the rate is sane. Then wait a fixed wind-up time from shared settings, find targets around the server's copy of the character, and apply damage.
- **Why a fixed time on the server:** the server must not trust a client's marker. The marker times what players see; the server constant times damage. A check should confirm that the two agree.
- **Effects:** each client plays VFX and shake when the marker fires on the slamming character. If test 3 below fails, other clients start from a server event instead. That changes done-check 2, so it needs the user's approval.
- **Cooldown icon:** show the server's end time. Correct the client's guess if the server refuses.
- **Remote type:** use a normal `RemoteEvent` for the request and result. Use an unreliable one only for effects that may be lost.
- **Reduced motion:** turn shake down when the setting is on, and keep dust and damage feedback.

### Why not Server Authority yet

[Server Authority](https://create.roblox.com/docs/projects/server-authority) predicts on the client and corrects it from the server. For the pilot it costs more than it gives:

- It switches five other Workspace settings on.
- Its docs say cached animation tracks can become invalid after a correction, which affects the marker connection.
- Effects may need to be undone when a prediction was wrong.
- The same docs advise a short delay before big area effects. The slam's wind-up already hides most of the delay.

Reconsider it for fast competitive combat.

### Tests to run first in Milestone 1

| # | Test | If it fails |
|---|---|---|
| 1 | A built-in texture renders in the test place | Make original textures; uploads need approval |
| 2 | A temporary animation id plays for both players | Ask to upload one private animation |
| 3 | The marker fires on a second client | Start remote effects from a server event, with approval |
| 4 | MCP can start a two-client test | The user starts it from Studio's Test tab |
| 5 | Camera shake returns exactly to rest | Switch to the other method in `03-vfx.md` section 5 |
| 6 | Rojo leaves a Studio-made object in `Content` alone | Stop; do not sync artist content |

### Results, 2027-01-01

Run in the private test place with Studio 0.751. Slams were scripted, not real key presses. Raw numbers are in `slam-pilot/evidence/step3/results.md`, which Git ignores.

| # | Result | What it means for the slam |
|---|---|---|
| 1 | **Pass.** Five built-in textures render; a missing file shows nothing | No uploads needed. `explosion01_smoke_main` and `fire_sparks_main` look dark and ignore most tint |
| 2 | **Pass, with a condition.** Both players see the animation only if each client registers it. If only the attacker does, the other player sees no slam | Register it in shared client code. Identical animations get the same id |
| 3 | **Pass, with the same condition.** The marker fires on the second client. Once steady, both screens show it at 0.31 to 0.35 s for a 0.35 s mark | Done-check 2 stands. No server-event fallback needed |
| 4 | **Pass.** `execute_luau` in Edit mode can call `ExecuteMultiplayerTestAsync`, and the server returns its report | The user approves each run through the guard. Test scripts must be added to the place first and deleted afterwards |
| 5 | **Pass with one method.** Removing the last offset before the camera update returns exactly to rest, also after 20 s and while walking. Adding only drifted 0.5 studs in 4 s | Use "remove, then add", and remove the last offset when the shake ends |
| 6 | **Pass** on Rojo 7.8.1, plugin and server. A marked model in `Content` stayed the same object with the same properties through live edits, a Rojo restart and a reconnect. A control folder in `Shared` was deleted on reconnect | Keep artist work in `Content`. Anything made by hand in a code folder is lost at the next connect, not at once |

- **The server sees no marker.** The track has length 0 there. This supports timing damage with the shared constant.
- **The first two slams were late**, by 0.2 to 0.35 s with preloading and by up to about 1.6 s without. The cause is `UNVERIFIED`; it may be the test clients still starting. Preload the animation, and measure again in step 6.
- **Connect to the marker once per track.** A reused track keeps old connections, so connecting on every slam would play effects several times.
- **Installing the plugin needs a Studio restart.** Until then Studio keeps running the old version. `list_plugin_guis` shows the version in use.
- R15 joints are now AnimationConstraints, and from 2027-02-18 every R15 game gets them, per Studio's own guidance. The test animation used poses by part name and worked.

## 4. Studio through MCP

Source: [Studio MCP docs](https://create.roblox.com/docs/studio/mcp). `StudioMCP.exe` is installed with Studio 0.751 here; it was not run.

| Question from Session 2 | Answer |
|---|---|
| Can it confirm the open place? | Yes. `list_roblox_studios` returns each window's name, Studio id and place id. A place never saved to Roblox has only a name |
| Does each call name its target? | Yes. Every call takes a `studio_id`, which can change after a place closes |
| Can it send real input? | Yes. `user_keyboard_input`, `user_mouse_input` and `character_navigation` |
| Can it run two clients? | No documented tool. `start_stop_play` starts one client |
| Can it check timing? | Partly. `screen_capture` can record video in a playtest. Limits are not stated |
| Does console output separate server and client? | Not stated |

**Two clients.** `StudioTestService:ExecuteMultiplayerTestAsync(numPlayers, args)` starts one server and 1 to 8 clients, and returns the value the server passes to `EndTest`. It needs plugin-level access. Whether MCP's `execute_luau` has that access is `UNVERIFIED`. The docs also say simulated input fails while another client owns the input, so two clients pressing keys at once may not work. A scripted request on each client is the likely substitute, and it must be reported as scripted, not as real input.

**Safety rules for the verification skill (proposed):**

1. Save the pilot place to Roblox as a private place, so that it has a place id to check. Creating it needs the user.
2. Before every call that changes anything, list the open Studios and compare the place id. Stop on any mismatch.
3. Check the play state first. Never stop a playtest that the user started.
4. If a call fails with an unclear error, read the state before trying again. One reference repository reports that failed calls may still have run.
5. Back up Studio content before deleting it. The same repository reports that Undo through MCP may not restore deleted objects.
6. Keep MCP permissions at Safe. Roblox's default is Balanced, which one reference says includes asset creation.

Rules 4 to 6 rest partly on [roblox-brain](https://github.com/TabooHarmony/roblox-brain) and [roblox-skills](https://github.com/EL4CTEO/roblox-skills), which were not independently checked.

**Connection.** The [official plugin](https://github.com/Roblox/roblox-studio-agent-plugin) contains only settings and instructions. The alternative is Studio's Quick connect, which supports Claude Code. Quick connect is enough for the pilot; either one needs approval.

## 5. Rojo

Mode stays Partially Managed.

- **Deletion rule (observed in Rojo's source):** the plugin removes an unknown Studio object unless its direct parent sets `ignoreUnknownInstances`. With no setting recorded, it deletes. The protection does not pass down to deeper folders.
- **Roblox's recommended layout:** code under `$path`, and a sibling `Content` folder with `"$ignoreUnknownInstances": true`.
- **Place guard:** list only the pilot place in `servePlaceIds`. From 7.8.1 the plugin disconnects if the open place changes to one that is not allowed.
- **MeshParts:** still in conflict. Roblox says Rojo cannot sync them. Rojo says 7.6.0 can, by deleting and recreating the object, which breaks references. Keep meshes in `Content`.
- **Folder deletion crash:** 7.8.0 fixes a frequent crash when a folder is removed before its contents. vfxmith reports hitting a similar crash on 7.7.
- **Version match:** the plugin here is now 7.8.1 (2027-01-01). It was 7.7.1. `rojo plugin install` writes `RojoManagedPlugin.rbxm` and leaves an older `Rojo.rbxm` in place, so remove that one or both will load.

Draft for the pilot, not created or tested:

```json
{
  "name": "slam-pilot",
  "servePlaceIds": [0],
  "tree": {
    "$className": "DataModel",
    "ReplicatedStorage": {
      "Shared": { "$path": "src/shared" },
      "Content": { "$className": "Folder", "$ignoreUnknownInstances": true }
    },
    "ServerScriptService": {
      "Server": { "$path": "src/server" }
    },
    "StarterPlayer": {
      "StarterPlayerScripts": {
        "Client": { "$path": "src/client" }
      }
    }
  }
}
```

Replace `0` with the pilot place id before serving.

## 6. Toolchain

| Tool | Here | Latest release | Proposed pin |
|---|---|---|---|
| Rojo | 7.7.1 | 7.8.1 (2026-12-19) | 7.8.1 |
| Selene | 0.31.0 | 0.33.0 (2026-11-30) | 0.33.0 |
| StyLua | Stored, not active | 2.7.0 (2026-12-13) | 2.7.0 |
| luau-lsp | Missing | 1.71.0 (2026-12-13) | 1.71.0 |
| Lune | Missing | 0.11.2 (2026-11-30) | Only if tests use it |
| Wally | 0.3.2 | 0.3.2 | Only if a package is needed |

**Making the pins count.** Cargo's `rojo` and `selene` still come first on PATH. Proposed: studstax's check script finds each tool through Rokit, compares its version with `rokit.toml` and stops on a mismatch. That needs no change to the user's PATH. The user must still run `rojo serve` through the pinned copy.

**Tests.**

- TestEZ is archived, so `roblox-dev`'s testing advice is out of date on this point.
- Roblox's maintained option is [Jest Roblox](https://github.com/Roblox/jest-roblox). One reference repository still recommends an older community port.
- **Proposed for the pilot:** put cooldown and range rules in plain Luau modules and test them without Studio. Add Jest Roblox when tests need the engine. Session 4 chooses the runner.

## 7. Reference repositories

Depth varies, and is recorded in the registry. Nothing was installed or run.

| Repository | Most useful to studstax | Avoid or check |
|---|---|---|
| [roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith) | See `03-vfx.md` | See `03-vfx.md` |
| [vfxskill](https://github.com/adnvli/vfxskill) | Capture at set moments; camera and crater values | Uploads are permanent |
| [Willikk/Roblox](https://github.com/Willikk/Roblox) | Structure: validate, then send small effect records; includes a ground slam demo | **No license: ideas only, copy nothing** |
| [effekseer-vfx-skill](https://github.com/kanaworksai-hue/effekseer-vfx-skill) | A reviewer who sees only the frames and scores a fixed list | Not for Roblox |
| [roblox-skills (EL4CTEO)](https://github.com/EL4CTEO/roblox-skills) | Studio MCP loop; testing overview | Its test advice names the older Jest port |
| [roblox-brain](https://github.com/TabooHarmony/roblox-brain) | Short "symptom, cause, fix" skills; a benchmark method for Session 4 | Field claims are its author's own |
| [Official Studio plugin](https://github.com/Roblox/roblox-studio-agent-plugin) | Setup and a list of read-only versus changing tools | It can install Studio; not needed here |
| [roblox-skills (RoDesigner)](https://github.com/RoDesignerAI/roblox-skills) | A good model for crediting sources | Vendor service |
| [v2-vault](https://github.com/lihfolk-cy/v2-vault) | Vault layout, to compare in Session 4 | Its hook runs PowerShell with `-ExecutionPolicy Bypass` after each edit |
| [roblox-dev-skills](https://github.com/ohzw/roblox-dev-skills) | Checks after building objects | No VFX; not needed for the pilot |
| [blender-skills](https://github.com/EL4CTEO/blender-skills) | Later asset work | Not needed for the pilot |
| [AntB08/Roblox](https://github.com/AntB08/Roblox/tree/claude/roblox-knowledge-base) | Links to original sources | **No root license: copy nothing** |

roblox-brain claims that agents passed 79% of 85 cases with its skills and 52% without, and that agents skipped installed skills in 6 of 30 prompts. These are its own unverified figures. They support testing whether studstax's skills actually load, not only what they say.

## 8. Not verified

- Everything in section 3's test table.
- Most reference skills were not read in full. No full security audit was done.
- Whether the old type solver is being removed. Strict code should state which solver it targets.
- Session 1's question about permission controls in `bypassPermissions` mode is for Session 4.
