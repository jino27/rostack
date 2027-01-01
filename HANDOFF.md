# Handoff

Updated 2027-01-01.

## Now

Milestone 1, step 1 (set up) is complete and committed in both folders. Step 2 has not started; the user says when to begin.

## Done

- Session 1: `docs/research/01-inventory.md`. Section 1 there holds the user's answers and the confirmed success criteria. It overrides the TODO fields in `MasterPrompt.md`.
- Session 2: `docs/research/02-pstack.md`. It covers all 93 pstack components and recommends one option.
- Session 3: `docs/research/03-roblox.md`, `docs/research/03-vfx.md` and `vault/source-registry.md`. Every supplied source has a status.
- Session 4: `docs/architecture.md`. Ten decisions are listed in its section 1.

- Milestone 1, step 1 (2027-01-01):
  - `.claude-plugin/plugin.json`, `scripts/check.mjs`, `templates/game/`, and `slam-pilot` made from that template.
  - Installed through Rokit with approval: Rojo 7.8.1, Selene 0.33.0, luau-lsp 1.71.0, Luau 0.751.0. StyLua 2.7.0 was already there. Roblox type definitions are in `slam-pilot/types/`, ignored by Git.
  - `check.mjs` passes on the clean pilot and failed on all 13 planted faults: format, lint, four kinds of type error, broken behavior, bad project path, no tests, no definitions, tool not installed, tool not pinned, wrong version.
  - `claude plugin validate` passes with one warning (no author). With `--strict` it fails on that warning.
  - In `slam-pilot`, `claude --plugin-dir` lists `rostack@inline` 0.1.0; without the option it is absent. Terminal version 2.1.322 only. The plugin has no skills yet, so skill listing and the desktop app are `UNVERIFIED`.

## Decisions from the user

- Architecture approved 2027-01-01, with all ten decisions in its section 1.
- rostack is for everyone: beginner to expert, solo or team.
- Each session stops when its done-checks pass.
- Study all 16 supplied videos in Session 3, with a cheaper model or a script.
- The existing VFX system is https://github.com/Frxctured/roblox-vfxmith. Audit it in Session 3.
- Both asset files are reference only. The pilot uses nothing from them.
- pstack: re-derive only the parts the pilot needs. Do not install or fork it. Approved 2027-01-01 as the basis for Session 4. The matrix in `docs/research/02-pstack.md` lists the parts (4 adopt, 25 adapt); Session 4 settles the final set.
- Five success criteria are confirmed. The fifth is that rostack works for a beginner and an expert.

## Watch out for

- Both folders are Git repositories with no remote. Git ignores both asset files; keep it that way.
- Cargo's `rojo` and `selene` come before Rokit's on PATH. `check.mjs` avoids them, but `rojo serve` must be started as `~/.rokit/bin/rojo serve`.
- User settings default to `bypassPermissions`. Deny and ask rules still work in that mode; allow rules and plan mode do not protect anything.
- The user's `rtk` hook rewrites shell commands, which can stop permission rules from matching.
- `claude plugin eval` publishes results as a private page unless `--no-publish` is used, and refuses shell tasks on native Windows.
- The pilot can use the 28 built-in textures in `rbxasset://textures/particles/`. Rendering is untested.
- It is undocumented whether an animation marker fires on other players' screens. Done-check 2 depends on it.
- Studio's MCP server has no two-client tool. The user may have to start that test.
- Do not build the caption script used in Session 3 into rostack. YouTube's terms may not allow it.
- pstack tells agents to act without asking and to use any MCP tool. Do not carry that over.
- Adapted pstack text needs its MIT notice in `THIRD_PARTY_NOTICES.md`.
- Do not leave `servePlaceIds` at `0`, as the draft in `03-roblox.md` does. Unpublished places are expected to have id 0, so Rojo could sync into the wrong one (`UNVERIFIED` in Studio). Use a stand-in such as `1` until the pilot place id is known.
- `luau.exe` has no `--version` option. `check.mjs` relies on Rokit's versioned folder for that tool.
- luau-lsp's command-line check needs a Roblox type definitions file. Selene downloads its Roblox library when it first runs and refreshes it every 6 hours.

## Next

Milestone 1, step 2 (guard) in `docs/architecture.md` section 10. The shell and file rules already in `templates/game/.claude/settings.json` are untested drafts. Rules for Studio's MCP tools are not written, because the exact tool names are unknown.

- Keep `slam-pilot` and `templates/game/` in step when a shared file changes.
- Still ask each time before: installing or updating tools, overwriting the Rojo Studio plugin, connecting to Studio, uploads, publishing and paid evaluation runs.
- Before any public release: a README, a license and an author are missing.
