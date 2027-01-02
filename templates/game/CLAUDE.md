# my-game

A Roblox game built with studstax. Keep this file under 100 lines and limited to stable facts. The current task goes in `HANDOFF.md`.

## Who owns what

| Owner | Holds |
|---|---|
| Files, synced by Rojo | All scripts in `src/` |
| Roblox Studio | The map, and everything under `ReplicatedStorage/Content` |

- Edit scripts in files only. Rojo overwrites script changes made in Studio.
- Never turn off `$ignoreUnknownInstances` on `Content`. Rojo would delete Studio-made objects there.

## Place

- `servePlaceIds` in `default.project.json` lists the only places Rojo may sync to. It starts as `1`, a stand-in that is not your place. Replace it with this game's place id.
- Do not use `0`. Unpublished places have id 0, so Rojo could sync into the wrong one.

## Commands

Run these in this folder.

- Install the pinned tools (ask first): `rokit install`
- Run every static check: `node <studstax folder>/scripts/check.mjs`
- Start Rojo through Rokit's copy, `~/.rokit/bin/rojo serve`, because another `rojo` may come first on PATH.

The type check needs Roblox's type definitions at `types/roblox.d.luau`. They come from luau-lsp, at the same version as the `rokit.toml` pin. Git ignores them, so a new copy of this repository needs them again. `check.mjs` prints the address when they are missing.

## Code rules

- Start every script with `--!strict`.
- The server decides game outcomes. Check every client request.
- Put rules that do not need the engine in `src/shared`, and test them in `tests/*.spec.luau`.
