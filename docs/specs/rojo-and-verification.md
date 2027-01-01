# Roblox, Rojo and verification (Sessions 3 and 4)

Facts were checked on 2027-01-01 against docs, announcements and source code. Nothing was tested in Studio. Recheck versions and release status; several changed within the last month.

## Engine facts to verify for the pilot

Research only the areas the pilot touches. Primary source: https://create.roblox.com/docs

| Area | Starting point |
|---|---|
| Prediction and rollback | Evaluate built-in [Server Authority](https://create.roblox.com/docs/projects/server-authority) first. Custom netcode is the fallback and needs a recorded decision |
| Input | [Input Action System](https://create.roblox.com/docs/input/input-action-system); Server Authority requires it |
| Types | State which Luau type solver strict code targets. Strict scripts must opt in to the new one |
| Effect replication | `UnreliableRemoteEvent` suits short-lived effects. Payloads over 1,000 bytes are dropped |
| Streaming | `StreamingEnabled` is on by default in new Studio places. Client code must not assume Workspace instances exist |
| Saved data | A failed DataStore write may still have happened, so retries must be idempotent |
| Assets | Record owner, license, privacy state and moderation result. Open Use is irreversible |
| UI | UI Styling (StyleSheets, tokens, themes) is released |

Other areas to cover when a task needs them: ModuleScripts and project layout, instance lifecycle and cleanup, yielding and task scheduling, RemoteEvents and RemoteFunctions, replication, network ownership, MemoryStoreService, CollectionService, Attributes, physics, Humanoids, camera, animation, sound, EditableMesh and EditableImage, Parallel Luau, and the MicroProfiler.

## Networking rules

- Never trust the client with game outcomes. Validate each request's type, range, rate, ownership and state on the server.
- Keep cosmetic feedback apart from authoritative simulation, and replicate only what is needed.
- Account for latency, race conditions and network ownership. Document the security implications.
- Test with several simulated clients. Adding RemoteEvents does not turn a single-player design into a multiplayer one.

## Rojo

Mode is locked to Partially Managed. Roblox documents [this setup](https://create.roblox.com/docs/projects/rojo/partially-managed).

- **Place protection:** list only development places in `servePlaceIds`. Put production places in `blockedPlaceIds`.
- **`$ignoreUnknownInstances`:** defaults to `false` on any node with `$path`, and `true` otherwise. With `false`, Studio-only children of that node are deleted on sync.
  - Code folders: `false`, so stale scripts do not survive.
  - Artist content: a separate `Content` folder node set to `true`.
  - It appears not to protect content inside deeper synced folders. Test this on the pinned version.
- **Ownership map:** document which instances are managed by files and which by Studio.
- **`rojo syncback`:** a one-time import that can delete or rewrite repository files. Use it only on a clean, disposable branch, with approval.
- **Studio Script Sync:** detect it during setup. It would be a second writer to the same scripts.
- **MeshParts:** Rojo's changelog and Roblox's guide disagree about syncing them. Keep meshes Studio-managed until tested.
- **File types:** recognize `.rbxl`, `.rbxlx`, `.rbxm`, `.rbxmx` and the new `.rbx` archives. Rojo support for `.rbx` is unverified.
- **Studio plugin:** `rojo plugin install` installs the version bundled with that Rojo binary and overwrites the existing one. Recommend other plugins only for a real need.

There is no `rojo status` command. To check a setup, use `rojo --version`, `rojo sourcemap` and `rojo build`, then confirm in Studio that a synced script matches the file on disk.

## Toolchain

Pin exact versions in `rokit.toml` and record why each tool is needed. Compare the resolved path and version with the pin, since another copy on PATH can shadow it. Do not reinstall tools that are already correct.

| Tool | Purpose |
|---|---|
| Rojo | Sync and build |
| StyLua | Formatting |
| Selene | Linting |
| `luau-lsp analyze` | Type checking |
| [Jest Roblox](https://github.com/Roblox/jest-roblox) | Tests |
| Wally | Packages, only if needed |
| Lune | Scripts outside Roblox, only if needed. It is not the Roblox engine |

Do not use TestEZ; it is archived.

## Verification ladder

1. **Static checks:** `stylua --check`, `selene`, `rojo sourcemap`, `luau-lsp analyze`, `rojo build`. Run them locally and in CI.
2. **Cloud tests:** Jest Roblox through Open Cloud Luau Execution. Needs an API key, stored only as a CI secret.
3. **Agent playtest:** Studio's MCP server, with console output, captures and tool results as evidence. `StudioTestService` simulates up to eight clients.
4. **Human review:** feel, visual quality, real devices and real latency.

Agent playtests can report false passes and lack real-time reflexes, so never treat one as final proof.

## Studio through MCP

Studio has a [built-in MCP server](https://create.roblox.com/docs/studio/mcp) that supports Claude Code. Connect only within the limits in section 1 of `MasterPrompt.md`.

- It can read and change any place the user can open, not only the open one. Confirm the target is the pilot test place before every call that reads or changes a place. If it is not, stop and ask.
- Start at the Safe access level.
- Publishing, asset uploads and live data always need approval. Code run through `execute_luau` can publish, so the rule covers it too.
- Use it to read, test and edit Studio-owned content. Never edit Rojo-managed scripts with it.

## Release (later, not Milestone 0)

A release plan must cover separate development and production games, CI secrets, audience eligibility and content ratings, paid random item rules, rollback, localization, accessibility and analytics.
