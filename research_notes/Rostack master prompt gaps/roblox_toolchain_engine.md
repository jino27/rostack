# Roblox toolchain and engine practice vs. the rostack master prompt

Checked 2027-01-01. Line numbers refer to `C:\Users\santo\Desktop\Gamedev\rostack\MasterPrompt.md`. "Docs" means Roblox Creator Docs (source repo `Roblox/creator-docs`, last push 2026-12-31). Release dates come from the GitHub releases API or the DevForum post timestamp. Nothing was executed in Studio.

Priority order of findings:
1. Studio verification is no longer inherently manual: an official MCP server is built into Studio and supports Claude Code. `PENDING_STUDIO` needs redefinition (L1543, L2038-2045, L2396-2402).
2. The prompt names no test framework, type-check command, CI or cloud execution (sec. 4.5, 14.6, 20, Deliverable 7).
3. The Rojo section is mostly right but leaves out `$path`-dependent defaults, `blockedPlaceIds` and `syncback`. `rojo status` (L1537) does not exist.
4. The engine list (sec. 7, L676-704) misses Server Authority, Input Action System, new type solver, UI styling, UnreliableRemoteEvent, buffers, Actors, Editable APIs and StudioTestService.
5. Live-product topics are missing: age/content eligibility, monetization policy, environments and secrets, analytics, rollout controls.

## Is the Rojo guidance (4.2, 4.6, 4.7, 14.3, 14.4) correct?

### Takeaway
Direction is sound: Roblox docs now recommend partially managed Rojo for most teams using Git, and use the same terms. One item is wrong (`Rojo status`), and the `$ignoreUnknownInstances` advice is under-specified in a way that can either delete content or leave stale scripts.

### Cited Findings
**Version**
- Latest stable Rojo is v7.8.1 (released 2026-12-19 UTC). v7.8.0 was 2026-12-16, v7.7.1 2026-10-02, v7.7.0 2026-07-02. Not archived. — [releases](https://github.com/rojo-rbx/rojo/releases)
- 7.8.0 changed the API key scopes `rojo upload` needs (publishing a place needs `universe:publish` on a user-owned key; models need `asset:write`). 7.7.1 fixed Windows bugs, including `rojo serve` silently ceasing to sync. — [changelog](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md)

**`servePlaceIds` (L295, L1497): RIGHT, incomplete**
- Optional list of place IDs the project may live-sync to; default `null`. — [project format](https://rojo.space/docs/v7/project-format/)
- `blockedPlaceIds` (a denylist) has existed since 7.5.0. Since 7.8.1 the plugin also disconnects if the open place or game ID changes to a disallowed one. — [changelog](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md)
- Roblox docs give `servePlaceIds` as the fix for "Code synced into the wrong place". — [Rojo, Roblox Docs](https://create.roblox.com/docs/projects/rojo)

**`$ignoreUnknownInstances` (L296, L1498): RIGHT, missing the default rule**
- Default is `false` if `$path` is specified, otherwise `true`. — [project format](https://rojo.space/docs/v7/project-format/); confirmed in [project.rs](https://github.com/rojo-rbx/rojo/blob/master/src/snapshot_middleware/project.rs)
- The plugin decides deletion from each instance's own metadata; missing metadata means delete. — [diff.lua](https://github.com/rojo-rbx/rojo/blob/master/plugin/src/Reconciler/diff.lua)
- It can be set on filesystem folders through `.meta.json`. — [sync details](https://rojo.space/docs/v7/sync-details/)
- Roblox's recommended pattern is a `Content` folder node with `"$className": "Folder"` and `"$ignoreUnknownInstances": true`, beside a code `$path`. Git-owned data lives in `ManagedContent/`. — [Partially managed Rojo](https://create.roblox.com/docs/projects/rojo/partially-managed)
- Roblox's troubleshooting table also suggests `true` "on the services that both Rojo and artists use", which matches L296. — [Rojo, Roblox Docs](https://create.roblox.com/docs/projects/rojo)

**"Partially Managed" / "Fully Managed" (L303-L316): RIGHT, established terms**
- Rojo's own workflow page defines both; its Fully Managed section is still marked "TODO". — [Rojo workflows](https://rojo.space/docs/v7/workflows/)
- Roblox docs define three modes: Studio-native (Script Sync), Partially managed, Fully managed. Chooser: Studio-native for under five creators on a single-place game; partially managed for multiple places or five or more creators; fully managed only if models and other content also need review and history. Most teams don't need fully managed. — [Compare file-based workflows](https://create.roblox.com/docs/projects/file-based-workflows)

**`rojo plugin install` (L324, L1507): RIGHT**
- Installs the plugin bundled in that Rojo binary and overwrites the existing plugin file. `rojo plugin uninstall` also exists. — [plugin.rs](https://github.com/rojo-rbx/rojo/blob/master/src/cli/plugin.rs)
- The plugin is also on the Creator Store. — [Rojo, Roblox Docs](https://create.roblox.com/docs/projects/rojo)

**"Run Rojo status" (L1537): WRONG**
- Subcommands are `init`, `serve`, `build`, `upload`, `sourcemap`, `fmt-project`, `doc`, `plugin`, `syncback`. No `status`. — [cli/mod.rs](https://github.com/rojo-rbx/rojo/blob/master/src/cli/mod.rs)

**Syncback and two-way sync: OMITTED**
- `rojo syncback` appeared in 7.7.0-rc.1 (2025-11-27) and reached stable in 7.7.0 (2026-07). It pulls instances from a Roblox file into the project, controlled by `syncbackRules`. — [changelog](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md)
- Roblox describes it as a one-time snapshot import, not continuous two-way sync. It can delete or rewrite repository files; run it on a clean, disposable branch and preview. — [Syncback](https://create.roblox.com/docs/projects/rojo/syncback)
- The plugin's live two-way sync toggle was labelled "EXPERIMENTAL!". No changelog entry found promotes it to stable. — [changelog](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md)

**Model files, meshes, sourcemaps: OMITTED**
- `.rbxm` and `.rbxmx` are supported in the source tree. Live sync cannot set every property; Rojo lists Terrain/CSG binary data and `MeshPart.MeshId` as common limits. — [sync details](https://rojo.space/docs/v7/sync-details/)
- CONFLICT: Rojo 7.6.0 (2025-10) added a delete-and-recreate fallback that "should make it possible to sync MeshParts and Unions", warning that references Rojo does not know about will break. — [changelog](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md). Roblox's guide still says Rojo can't sync MeshParts. — [Partially managed](https://create.roblox.com/docs/projects/rojo/partially-managed). Test on the pinned version.
- `.rbxmx` is recommended over binary `.rbxm` for readable diffs. — [Partially managed](https://create.roblox.com/docs/projects/rojo/partially-managed)
- luau-lsp resolves the instance tree from a sourcemap: `rojo sourcemap --watch default.project.json --output sourcemap.json`. — [luau-lsp README](https://github.com/JohnnyMorganz/luau-lsp)
- New format: Roblox Archives (`.rbx`, built on ZIP and JSONL), announced 2026-12-11 as early access for local saves. Cloud saves are planned to default to archives from mid-January 2027, with models in January-February. Tools that download places must support it. — [DevForum](https://devforum.roblox.com/t/introducing-roblox-archives-rbx/5027517)

### Inferences
- L296 should say: service nodes without `$path` already default to `true`. The danger is a node that has `$path`, where the default is `false` and Studio-only children are deleted on sync.
- From the per-instance check, the flag covers unknown children of that instance only. It does not cascade into deeper `$path` folders, so setting it on a service does not protect art placed inside a synced folder.
- Cost the prompt omits: with `true` on a code `$path`, scripts deleted or renamed on disk while disconnected can survive in Studio as unknown instances, giving duplicate or stale code. Use `false` for code folders and `true` for content folders. Inferred from source; test it.
- L1475 should recognize `.rbxm`, `.rbxmx` and `.rbx`, not only `.rbxl`/`.rbxlx`. Any pipeline that downloads places is at near-term risk from `.rbx`.
- `/forge-mode-arise` should compare the resolved tool path and version against `rokit.toml`, not just check presence (L1486, L326), since another copy on PATH can shadow the pin.

### Gaps
- A GitHub search found no Rojo or rbx-dom issue about `.rbx` support; status unknown.
- Plugin deletion behavior was read from source, not exercised.

## Does official Studio Script Sync undermine the locked Rojo decision?

### Takeaway
No, but it changes the justification. Script Sync is an official two-way script sync and the documented default for small single-place teams. Rojo remains the documented choice when Git is the source of truth.

### Cited Findings
- Public beta since 2025-11-12. Supports folders, up to 10,000 scripts per top-level instance, 128 top-level instances, and Team Create. — [DevForum](https://devforum.roblox.com/t/studio-script-sync-now-in-beta/4065468)
- The announcement says Roblox has no plans to replace Rojo; a quoted Rojo maintainer says Rojo explicitly does not support Team Create. — [DevForum](https://devforum.roblox.com/t/studio-script-sync-now-in-beta/4065468)
- The docs page carries no beta label in the parts read. Only scripts and folders sync; models, parts, attributes and tags are not in Git. — [Script Sync](https://create.roblox.com/docs/scripting/sync)
- Roblox says it is "working toward first-party, file-based workflows". — [Compare file-based workflows](https://create.roblox.com/docs/projects/file-based-workflows)

### Inferences
- Keep Rojo locked (L190, L218), but record it as an ADR with a review trigger: first-party file workflows, or the `.rbx` rollout.
- `/forge-mode-arise` (L1470-1478) should detect an active Script Sync folder. Running Script Sync and Rojo over the same scripts creates two writers.

### Gaps
- No full-release announcement for Script Sync was found. Treat status as "public beta at last announcement; docs unlabelled".

## Is there an official Roblox Studio MCP server, and what can it do?

### Takeaway
Yes. It is built into Studio, supports Claude Code directly, and can run Luau, playtest, read the console, send input, and capture screenshots and video. This is the largest technical gap in the prompt.

### Cited Findings
**Status**
- Built into Studio since 2026-03-05, and the recommended way to connect external AI tools. — [DevForum](https://devforum.roblox.com/t/assistant-updates-studio-built-in-mcp-server-and-playtest-automation/4474643)
- The older separate server is archived (final release tagged "END", 2026-04-03). — [studio-rust-mcp-server](https://github.com/Roblox/studio-rust-mcp-server)
- Setup: Assistant > Manage MCP Servers > Enable Studio as MCP server. Quick connect lists Claude Code. Windows command: `cmd.exe /c %LOCALAPPDATA%\Roblox\mcp.bat`; transport is stdio. — [Studio MCP](https://create.roblox.com/docs/studio/mcp)

**Tools relevant to rostack**, all from [Studio MCP](https://create.roblox.com/docs/studio/mcp)
- Code: `execute_luau` (Edit, Client or Server data model), `script_read`, `script_grep`, `script_search`, `multi_edit`.
- Playtest: `start_stop_play`, `get_console_output`, `get_studio_state`, `character_navigation`, `user_keyboard_input`, `user_mouse_input`.
- Vision: `screen_capture` takes screenshots with an optional camera position, and can record video in a playtest to check motion and timing.
- Inspection: `search_game_tree`, `inspect_instance`, and `subagent` with `explore` and `playtest` types.
- Assets: `search_asset`, `insert_asset`, `upload_image`, `generate_mesh`, `generate_material`, `generate_procedural_model`, `generate_animation`.
- Places: `list_place`, `open_place`, `save_place` (never publishes), `close_place`. Each call takes a `studio_id`, so several Studio instances can be driven.

**Playtest subagent**
- Announced as a Studio Beta 2026-04-09. Returns Pass, Fail, Inconclusive or Error. Known limits: false passes, a 50-turn cap, a daily cap, and no real-time reflexes, so hard combat or vehicle steering may fail. Roblox says not to rely solely on it. — [DevForum](https://devforum.roblox.com/t/studio-beta-studio-assistant-mcp-playtest-agent/4566767)

**Headless Studio**
- Early Access Program since 2026-12-18. Runs Studio with no window, driven over MCP, for editing, playtesting and saving. Needs acceptance into the program, a special channel build and a signed-in user. Stated limits include a fixed 1920x1080 screen, no device emulator, 30-second recordings and no undo. — [DevForum](https://devforum.roblox.com/t/early-access-program-headless-roblox-studio-mcp/5038555)

**Security and permissions**
- MCP clients can read and modify any place the user can open in Studio, not only the open one. — [Studio MCP](https://create.roblox.com/docs/studio/mcp)
- `open_cloud_invoke` calls Open Cloud without exposing a key. Access levels are Safe, Balanced (the per-game default), Full access and Custom. Full access includes scopes that can cost Robux, affect players or publish live. — [Open Cloud with Studio MCP](https://create.roblox.com/docs/studio/mcp-open-cloud)
- An agent can publish through `execute_luau` calling `AssetService:SavePlaceAsync({SaveWithoutPublish = false})`, per a 2026-12-25 staff update. — [DevForum](https://devforum.roblox.com/t/studio-updates-better-studio-performance-and-new-mcp-capabilities/5035671)

### Inferences
- L262 rejects MCP only as a hard dependency for the vault, so it does not conflict. L19, L63 and L2266 mention MCP or integrations generically; the prompt never names the Studio server.
- Rewrite 21.3 and 14.6 as a ladder: (1) static checks, (2) cloud-run Luau tests, (3) agent-driven Studio playtest through MCP with evidence (console log, capture, tool result), (4) human review. `PENDING_STUDIO` applies only when rung 3 is unavailable. Suggested extra label: `PENDING_HUMAN` for feel, visual quality, real devices and real latency.
- L1541 becomes checkable: after `rojo serve`, use `script_read` or `inspect_instance` to confirm the synced source matches disk.
- Needs a source-of-truth rule: agents must not use `multi_edit` or `execute_luau` to change Rojo-managed scripts, because the next sync overwrites them. Use MCP for reading, testing and Studio-owned content.
- Needs a permission rule: start at Safe; require explicit user approval for publishing, asset upload and live data. This matters for "autonomous execution" (L1449).
- Video capture makes VFX timing checks (sec. 8.3, step 11) and visual comparison (L628) partly automatable.

### Gaps
- The connection was not tested. Whether the playtest subagent is still a beta toggle is unconfirmed; the docs list it without a label.

## Which verification can run without a human?

### Takeaway
Static analysis, builds, unit tests and server-side engine tests can run unattended today in CI. Multi-client and visual tests can be automated, but need a Studio process on a signed-in machine.

### Cited Findings
| Method | Status 2027-01-01 | Unattended? | Source |
|---|---|---|---|
| StyLua (format) | v2.7.0, 2026-12-13, active | Yes, CI | [releases](https://github.com/JohnnyMorganz/StyLua/releases) |
| Selene (lint) | 0.33.0, 2026-11-30, active | Yes, CI | [releases](https://github.com/Kampfkarren/selene/releases) |
| `luau-lsp analyze` (types) | 1.71.0, 2026-12-13, active; standalone for CI with Rojo resolution and API types | Yes, CI | [README](https://github.com/JohnnyMorganz/luau-lsp) |
| `rojo build` | v7.8.1; Roblox's guide says CI should run a test build on every PR | Yes, CI | [Fully managed](https://create.roblox.com/docs/projects/rojo/fully-managed) |
| Lune | v0.11.2, 2026-11-30, active; standalone runtime for build, deploy and automation | Yes, but it is not the Roblox engine | [releases](https://github.com/lune-org/lune/releases), [Docs](https://create.roblox.com/docs/projects/file-based-workflows) |
| Open Cloud Luau Execution | Endpoints marked Stable; runs Luau in a place on Roblox servers; documented for running tests from CI | Yes, needs API key | [API](https://create.roblox.com/docs/cloud/reference/features/luau-execution), [Docs](https://create.roblox.com/docs/projects/file-based-workflows) |
| Game Server API | Beta, 2026-12-17; starts a Team Test or Team Create server without Studio, runs scripts, returns logs; max five Team Test servers per place | Yes, needs API key | [DevForum](https://devforum.roblox.com/t/beta-game-server-apis-for-team-test-and-team-create/5035788) |
| StudioTestService | Released 2025-12-04; multiplayer added 2026-05-28, up to 8 simulated clients, join/leave control | Automated, needs Studio | [intro](https://devforum.roblox.com/t/introducing-studiotestservice/4116257), [testing APIs](https://devforum.roblox.com/t/new-studio-testing-apis-and-assistant-improvements/4657854) |
| StudioDeviceSimulatorService, VirtualInput | Shipped 2026-05-28 | Automated, needs Studio | [testing APIs](https://devforum.roblox.com/t/new-studio-testing-apis-and-assistant-improvements/4657854) |
| Studio MCP playtest and capture | Released | Agent-driven, needs Studio | [Studio MCP](https://create.roblox.com/docs/studio/mcp) |

**Test frameworks**
- TestEZ is archived (last push 2024-03). — [Roblox/testez](https://github.com/Roblox/testez)
- `jsdotlua/jest-lua` has had no push since 2024-12-23. — [GitHub](https://github.com/jsdotlua/jest-lua)
- The active option is `Roblox/jest-roblox`: 3.21.0 on 2026-11-09, on Wally as `roblox/jest`. It supports running through Open Cloud Luau Execution in CI. — [README](https://github.com/Roblox/jest-roblox), [changelog](https://github.com/Roblox/jest-roblox/blob/main/CHANGELOG.md)

**Luau Execution limits**
- Documented rate limits per API key owner vary by endpoint, including 5, 45 and 200 per minute. Scopes are `universe.place.luau-execution-session:read` and `:write`. — [API reference](https://create.roblox.com/docs/cloud/reference/features/luau-execution.md)
- A developer reports timeouts configurable from 1 to 300 seconds (community source, seen in search results only). — [DevForum](https://devforum.roblox.com/t/allow-setting-a-timeout-for-open-cloud-luau-execution-tasks/3420987/2)

### Inferences
- Deliverable 7 (L2298 "Build and validation workflow") should require a named pipeline: `stylua --check`, `selene`, `rojo sourcemap`, `luau-lsp analyze`, `rojo build`, Jest Roblox through Luau Execution, then Studio tests. GitHub Actions with Rokit-pinned tools fits.
- L735 "Test with multiple simulated clients" should name `StudioTestService:ExecuteMultiplayerTestAsync`.
- Sec. 20 covers evaluating rostack's own prompts but not testing the game code it produces. Both are needed. Roblox's open-source OpenGameEval benchmark could inform the first. — mentioned in [DevForum](https://devforum.roblox.com/t/assistant-updates-mesh-generation-new-mcp-server-tools-screenshot-tool-and-more/4527258)
- The levels at L2396-2402 are good; add "cloud-executed tests passed" and "agent playtested" before "Studio verified".

### Gaps
- Not confirmed: whether Luau Execution supports simulated players or clients. Treat as server-side only until tested.
- Hosted CI runners cannot be assumed to run Studio.

## Are Rokit and Wally maintained, and what are the alternatives?

### Takeaway
Both remain in Roblox's documented toolset. Rokit is quiet but stable. Wally's stable release is from 2023, though development resumed in 2026. The prompt's choices hold.

### Cited Findings
- Rokit v1.2.0 (2025-09-30) is latest; last push 2026-09-27; not archived. — [Rokit](https://github.com/rojo-rbx/rokit)
- Wally stable is v0.3.2 (2023-06-05). Pre-releases v0.4.0-alpha.0 (2026-09-26) and alpha.1 (2026-10-12) show renewed work. — [Wally releases](https://github.com/UpliftGames/wally/releases)
- pesde is the more active alternative: v0.7.6 on 2026-11-28, last push 2026-12-27. — [pesde](https://github.com/pesde-pkg/pesde). It can also use Wally and Git packages. — [lib.rs](https://lib.rs/crates/pesde)
- Roblox docs list Rokit, Wally, Lune, selene, StyLua, luau-lsp, Tarmac and rbx-merge as community tools, noting they are not maintained by Roblox. — [Compare file-based workflows](https://create.roblox.com/docs/projects/file-based-workflows)
- Jest Roblox says it also publishes to a "Luau Package Manager (LPM)". — [changelog](https://github.com/Roblox/jest-roblox/blob/main/CHANGELOG.md)

### Inferences
- L279-280 should name StyLua and Selene, and add luau-lsp. The prompt asks for `--!strict` (L712) but lists no type checker.
- Roblox's sample pins lag (docs show Rojo 7.7.1 and Lune 0.10.4), so take pins from releases, not docs.

### Gaps
- No official announcement explaining LPM was found. Do not adopt it on current evidence.

## Which current engine features does section 7 miss?

### Takeaway
Two are architectural and should be decided at project start: Server Authority and the Input Action System. Both shipped fully in 2026. The prompt mentions prediction only generically (L594) and input only generically (L696).

### Cited Findings
| Feature | Status | Why it matters | Source |
|---|---|---|---|
| Server Authority (prediction, rollback, resimulation) | Full release 2026-07-09, opt-in | Setting `Workspace.AuthorityMode` to Server also sets NextGenerationReplication, PlayerScriptsUseInputActionSystem, Deferred signals, UseFixedSimulation and StreamingEnabled | [DevForum](https://devforum.roblox.com/t/full-release-ship-fair-and-competitive-games-with-server-authority/4727993), [Docs](https://create.roblox.com/docs/projects/server-authority) |
| Input Action System | Fully released by 2026-06-11; visual Input Action Manager released 2026-10-29 | Cross-device actions, bindings, contexts; required by Server Authority | [IAS](https://devforum.roblox.com/t/client-beta-input-action-system-is-now-available-to-publish-in-experiences/3890979), [Manager](https://devforum.roblox.com/t/full-release-input-action-manager/4965021) |
| New Luau type solver | General release 2025-11-20; default for nocheck and nonstrict; strict users opt in; old solver kept available through 2026 | `--!strict` does not by itself mean the new solver | [DevForum](https://devforum.roblox.com/t/4084991) |
| UI Styling (StyleSheets, tokens, themes, queries) | Full release 2026-01-20; Transitions released 2026-07-27 | Design tokens instead of per-script styling | [Styling](https://devforum.roblox.com/t/4275082), [Transitions](https://devforum.roblox.com/t/full-release-styling-transitions/4646870) |
| UnreliableRemoteEvent | Documented, no beta label | For short-lived effects. Payloads over 1000 bytes are dropped. About 500 client-to-server requests/s per client, shared per remote type | [API](https://create.roblox.com/docs/reference/engine/classes/UnreliableRemoteEvent) |
| `buffer` library | Documented, no beta label checked | Compact network and save data | [API](https://create.roblox.com/docs/reference/engine/libraries/buffer) |
| Parallel Luau (Actors) | Documented, no beta label | Multi-threaded NPCs, raycasts | [Docs](https://create.roblox.com/docs/scripting/multithreading) |
| Require-by-string aliases (`.config`) | Available 2026-12-07 | Shared code between Roblox and external Luau tools | [DevForum](https://devforum.roblox.com/t/require-by-string-aliases-now-available/5022154) |
| EditableMesh / EditableImage | Usable in published games, off until the "Mesh / Image APIs" toggle is on; EditableMesh has strict client memory budgets; only one displayed EditableImage updates per frame | Relevant to "procedural geometry" (L614, L777) | [EditableMesh](https://create.roblox.com/docs/reference/engine/classes/EditableMesh), [EditableImage](https://create.roblox.com/docs/reference/engine/classes/EditableImage) |
| Particle flipbooks | Documented: 2x2, 4x4, 8x8 and Custom layouts; max 30 fps; `OneShot` timing derives from particle lifetime; clients disable them when low on memory | Direct input to flipbook specs (L776) | [Docs](https://create.roblox.com/docs/effects/particle-emitters) |
| Particle detail, warp, alpha erosion | Studio Beta 2026-12-04; does not display in published games yet | Could replace many flipbooks later | [DevForum](https://devforum.roblox.com/t/5016333) |
| UI Particles | Full release 2026-11-19 (title only read) | UI VFX | [DevForum](https://devforum.roblox.com/t/4996850) |
| StreamingEnabled | On by default for new Studio places; not settable by script | Client code must not assume Workspace instances exist. Listed at L693 without guidance | [Docs](https://create.roblox.com/docs/workspace/streaming) |

**DataStore limits (L687 gives no guidance)**, all from the [limits page](https://create.roblox.com/docs/cloud-services/data-stores/error-codes-and-limits)
- 4,194,304 characters per key; per-key throughput 25 MB/min read and 4 MB/min write.
- Experience-wide per minute: reads 300 + 40 x concurrent users; writes 300 + 20 x concurrent users. Server-level limits are separate and configurable.
- Storage: 500 MB + 1 MB x lifetime users, counting compressed latest versions only.
- A failed write call does not guarantee the write did not happen.

**Asset permissions and upload**
- Images, Decals and Meshes are created Open Use by default; opt-in Asset Privacy makes new ones Restricted. Open Use is irreversible, and a game's granted access cannot be revoked. An asset without permission will not load. Audio, video, models and animations have their own defaults. — [Asset privacy](https://create.roblox.com/docs/projects/assets/privacy)
- `CreateAssetAsync` and `CreateAssetVersionAsync` left beta 2026-12-16 for plugins, MCP and Luau Execution. MCP needs the `asset:write` permission. Roblox stresses users are responsible for assets uploaded on their behalf. — [DevForum](https://devforum.roblox.com/t/full-release-luau-asset-creation-apis-for-plugins-mcp-open-cloud/5035325)

### Inferences
- L594 should become: evaluate built-in Server Authority first, and record an ADR if rejecting it. Custom netcode is the fallback.
- Under rollback, cosmetic code placed inside resimulated logic may replay, so `client-only-juice` (L830-840) needs a rule about this. Check the docs' techniques page before writing the skill.
- DataStore retries must be idempotent, given the ambiguous-failure rule.
- Engine notes need `released | client beta | studio beta` and a last-verified date in frontmatter (L1792), because features moved monthly in 2026.
- The asset workflow (L757) needs fields for owner (user or group), privacy state, license and moderation result. Some of these choices are irreversible.

### Gaps
- No formal "full release" post for the base EditableMesh/EditableImage APIs was found.
- Whether the old type solver is being removed now that 2026 has ended is unverified.
- Moderation timing and appeals were not researched.

## Are section 8.4's seven craft principles correct?

### Takeaway
The APIs named are right. The main problems are an unqualified rotation-only rule, an offset-removal rule that depends on who writes the camera, unsourced durations, and no named accessibility API.

### Cited Findings
- **1. marker-driven-timing (L822-828): RIGHT.** `KeyframeMarker` is the class, parented to a `Keyframe`. — [KeyframeMarker](https://create.roblox.com/docs/reference/engine/classes/KeyframeMarker). `AnimationTrack:GetMarkerReachedSignal()` returns the event that fires when the named marker is hit. — [AnimationTrack](https://create.roblox.com/docs/reference/engine/classes/AnimationTrack). The Animation Editor calls these event markers. — [Animation events](https://create.roblox.com/docs/animation/events)
- **4. non-drifting-camera-shake (L850-859):** the trauma model is an established technique associated with Squirrel Eiserloh's GDC 2016 talk. — [GDC Vault](https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing). A common implementation raises decaying trauma to a power of 2-3. — [KidsCanCode](https://kidscancode.org/godot_recipes/3.x/2d/screen_shake/)
- Rotation-only has one secondhand account in support: jittering camera translation can put it inside a wall. — [attendee notes](https://blogs.jccc.edu/dpatter/2016/03/15)
- **6. juice-importance-tiers (L884):** `GuiService.ReducedMotionEnabled` mirrors the player's Reduce Motion setting; docs say to reduce or remove UI motion when true. — [Accessibility](https://create.roblox.com/docs/production/publishing/accessibility)

### Inferences
- Principle 1 needs limits: markers live in the animation asset, so they need a naming contract and a fallback if the animation fails to load. Connect before playing. Server hit decisions should not rely on a client-reported marker.
- Principle 4: rotation-only is a sound default for first-person. In close third-person, rotation moves the background more than the subject. Say "rotation-first; allow small, collision-checked translation by camera type". Engineering judgment, not sourced.
- L857 "remove the previous frame's applied offset" assumes the offset persists. If the camera script rewrites `Camera.CFrame` each frame, subtracting the old offset would itself cause error. Better: apply the offset after the camera update on a fresh base CFrame, and subtract only when nothing else rewrites it. Needs a Studio test.
- Principle 5 (L863) should name examples where linear is right: projectiles, scrolling, looping spin.
- Principle 7 timings (L896-902): no source was found. The prompt already calls them starting points (L904); also mark them "house defaults, unsourced". Anticipation of 0.10-0.15 s suits responsive player actions but is likely too short for readable enemy telegraphs. Split the row.
- L884 should require reading `ReducedMotionEnabled`, plus an in-game shake/flash setting, since documented behavior covers motion, not flashing.
- Principles 2 and 3 are sound practice; no authoritative source was sought for them.

### Gaps
- The GDC talk was not viewed, so its exact advice on rotation versus translation is unconfirmed.
- No Roblox guidance on flashing limits turned up in the accessibility page.

## Which production topics are absent, and which matter most?

### Takeaway
The prompt covers building but not operating a game. "Deployment and release preparation" (L147) is never defined. Audience eligibility, environments and secrets, and monetization policy matter most, because they constrain design and can block release.

### Cited Findings (ranked)
1. **Audience eligibility and content ratings.** Accounts are tiered as Roblox Kids (5-8), Roblox Select (9-15) and Roblox (16+). Reaching under-16s requires identity or age verification, 2FA, the full questionnaire, a refundable fee or subscription, and an evaluation including 100 unique plays by highly engaged, age-checked 16+ users within 60 days. — [Kids and Select](https://create.roblox.com/docs/production/publishing/kids-and-select). Otherwise a new game starts with age-checked 16+ users only. — [Publishing](https://create.roblox.com/docs/production/publishing/publish-games-and-places). Ratings are moving to IARC. — [Content ratings](https://create.roblox.com/docs/production/promotion/content-ratings)
2. **Environments, secrets and CI publishing.** Roblox recommends separate games, not just places, per environment, because data stores and secrets are scoped to the game. — [Compare file-based workflows](https://create.roblox.com/docs/projects/file-based-workflows). Publishing needs a user-owned API key with `universe:publish`. — [Partially managed](https://create.roblox.com/docs/projects/rojo/partially-managed). Keep it as a CI secret. — [Fully managed](https://create.roblox.com/docs/projects/rojo/fully-managed). Runtime secrets have a dedicated store. — [Secrets](https://create.roblox.com/docs/cloud-services/secrets)
3. **Monetization policy.** Paid random items include those bought indirectly with paid in-game currency, and requirements vary by country. — [Paid random items](https://create.roblox.com/docs/production/monetization/paid-random-items). `PolicyService:GetPolicyInfoForPlayerAsync` returns flags such as `ArePaidRandomItemsRestricted` and `IsPaidItemTradingAllowed`. — [PolicyService](https://create.roblox.com/docs/reference/engine/classes/PolicyService)
4. **Analytics and playtest metrics.** Docs cover retention, engagement, crashes, error reports, and custom, funnel and economy events. — [Analytics](https://create.roblox.com/docs/production/analytics)
5. **Live operations.** Configs and Experiments are built in. — [Configs](https://create.roblox.com/docs/production/configs), [Experiments](https://create.roblox.com/docs/production/experiments)
6. **Accessibility.** Players can set preferred transparency, text size and reduced motion; UI should accommodate each. — [Accessibility](https://create.roblox.com/docs/production/publishing/accessibility)
7. **Data privacy.** Erasure handling for stored player data. — [Right to be forgotten](https://create.roblox.com/docs/cloud-services/data-stores/right-to-be-forgotten)
8. **Localization.** Automatic and manual translation, plus scripting support. — [Localization](https://create.roblox.com/docs/production/localization)

### Inferences
- Items 1-3 belong in `/forge-grill` as early questions: target age tier, monetization model, and which game is production.
- `servePlaceIds` should list only dev places, and production should go in `blockedPlaceIds`. That turns the environment rule into an enforced guard.
- Items 4-8 can be optional skills in a "Production and Live Ops" layer in 6.1, so the prompt does not bloat.
- Add a hard rule: API keys never go in the repo, vault or `HANDOFF.md`. The sections read contain no secrets rule.

### Gaps
- Fee amounts, creator payouts and ads rules were not researched. Items 4, 5, 7 and 8 were confirmed mainly from doc titles and index, not read in depth.

## Suggested line-level corrections

### Takeaway
One line is factually wrong; the rest are omissions or need qualification.

### Cited Findings
| Lines | Verdict | Change | Source |
|---|---|---|---|
| 1537 | Wrong | Replace "Run Rojo status" with `rojo --version`, `rojo sourcemap`, then an MCP read-back from Studio | [CLI source](https://github.com/rojo-rbx/rojo/blob/master/src/cli/mod.rs) |
| 296, 1498 | Incomplete | State the `$path` default and the code/content folder split | [project format](https://rojo.space/docs/v7/project-format/) |
| 295, 1497 | Incomplete | Add `blockedPlaceIds` for production | [changelog](https://github.com/rojo-rbx/rojo/blob/master/CHANGELOG.md) |
| 301-316 | Right | Mention the third official mode, Studio-native, and cite Roblox's chooser | [comparison](https://create.roblox.com/docs/projects/file-based-workflows) |
| 314 | Incomplete | Name `rojo syncback` and its deletion risk | [Syncback](https://create.roblox.com/docs/projects/rojo/syncback) |
| 274-281 | Vague | Name StyLua, Selene, luau-lsp, Jest Roblox; exclude TestEZ | [jest-roblox](https://github.com/Roblox/jest-roblox), [TestEZ archived](https://github.com/Roblox/testez) |
| 1543-1545, 2038-2045 | Outdated | Studio MCP first; `PENDING_STUDIO` as fallback | [Studio MCP](https://create.roblox.com/docs/studio/mcp) |
| 594 | Outdated | Evaluate Server Authority first | [Server authority](https://create.roblox.com/docs/projects/server-authority) |
| 696 | Vague | Name the Input Action System | [IAS](https://create.roblox.com/docs/input/input-action-system) |
| 712 | Incomplete | Say which type solver strict code targets | [type solver](https://devforum.roblox.com/t/4084991) |
| 704, 735 | Vague | Name StudioTestService multiplayer tests | [testing APIs](https://devforum.roblox.com/t/new-studio-testing-apis-and-assistant-improvements/4657854) |
| 826 | Right | Keep; add naming contract and fallback | [AnimationTrack](https://create.roblox.com/docs/reference/engine/classes/AnimationTrack) |
| 147, 1274 | Undefined | Define release: environments, ratings, keys, rollback | [Publishing](https://create.roblox.com/docs/production/publishing/publish-games-and-places) |

### Inferences
- L855 and L857: make shake rotation-first and apply it on a fresh base CFrame. L896-902: label as house defaults and split player and enemy anticipation.
- Do not hardcode version numbers in the prompt. Require a dated check at Milestone 0, since several items above changed within the last month.

### Gaps
- All engine behavior here comes from documentation, announcements or source code, not from testing.
