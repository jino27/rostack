# Handoff

Updated 2027-01-01.

## Now

Milestone 1, steps 1 to 3 meet their done-checks. Step 4 is built, and its done-check (a trial task through the whole flow) was **not run**: on 2027-01-01 the user chose to move on and test later. So it is `UNVERIFIED` whether a real model starts `forge-mode` by itself, asks for approval, and uses the reviewer as written. Steps 1 to 4 are committed. Steps 5 and 6 meet their done-checks. Step 7 is reported in `slam-pilot/evidence/step7/results.md`: pilot done-checks 1 to 3 pass and success criterion 4 passes. Done-check 4 still needs the real Reduced Motion setting. Done-check 5 is open: the user said "much better" and put a second feel pass off until later. So success criterion 1 is **not fully met**.

On 2027-01-01 the user asked for every step to start without waiting for a go-ahead. Actions that always ask still ask.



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

- Milestone 1, step 2 (2027-01-01):
  - `hooks/hooks.json`, `scripts/guard.mjs`, `scripts/guard.test.mjs`, `scripts/guard-live.mjs`, and the final rules in `templates/game/.claude/settings.json`, copied to `slam-pilot`.
  - `node --test scripts/guard.test.mjs`: 47 of 47 pass.
  - `node scripts/guard-live.mjs`: 50 of 50 as expected in real Claude Code sessions, with `rtk` active and prompts skipped. With `--baseline` (no rules, no guard) all 50 calls run, so the protection is what stops them.
  - When the guard script is missing, its calls are blocked.
  - Added beyond the architecture's table: ask rules for Studio's `subagent` and `submit_feedback`, a deny rule for `.rbx` files, and the guard asks before `git clean`.

- Milestone 1, step 3, so far (2027-01-01):
  - Quick connect registers Studio for the `slam-pilot` folder only. Work on Studio from a session opened there.
  - Real tool names start with `mcp__Roblox_Studio__`, as the rules assumed. `multi_edit` is removed by the deny rule.
  - Studio has changing tools that its docs do not list. Ask rules added: `request_permission_change`, `create_skill`, `edit_skill`, `segment_mesh`, `auto_setup_avatar`. Live test: 58 of 58, and 58 of 58 with `--baseline`.
  - With the user's approval, `slam-pilot/.claude/settings.local.json` (ignored by Git) runs the guard, because the desktop app does not load the plugin. In the desktop app the guard held a command for four minutes until it was approved.
  - The user confirmed the pilot place: `91583559402139` ("Untitled Experience"). MCP permissions read "custom": 38 of 175 on, with publishing, uploads, generation and network off.

  - `rojo plugin install` 7.8.1 writes `RojoManagedPlugin.rbxm` and does not overwrite an older `Rojo.rbxm`. Two copies would both load, so the old one was moved to `slam-pilot/evidence/Rojo-original.rbxm` (ignored by Git). Putting it back in `%LOCALAPPDATA%/Roblox/Plugins` and removing `RojoManagedPlugin.rbxm` undoes this.

- Milestone 1, step 4, so far (2027-01-01): skills, reviewer, `scripts/handoff.mjs`, `THIRD_PARTY_NOTICES.md` and rostack's own `CLAUDE.md`. Checked on 2.1.322 with a scripted model: both skills and the agent are listed, plain `/forge-mode <text>` works, the path to `check.mjs` is filled in, `HANDOFF.md` appears at session start. About 306 tokens are added to every session.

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
- Rerun `node scripts/guard-live.mjs` after changing a rule or updating Claude Code. It is free and takes under a minute.
- The guard reads text. It misses a script file that does the work, or a tool name held in a variable. It prevents accidents only.
- The terminal `claude` is logged in. Started from inside a desktop session it reports that it is not, because it inherits that session's settings. Auto mode blocks a desktop session from starting its own Claude sessions with a real model, so the user runs those in a terminal.
- `claude plugin eval` publishes results as a private page unless `--no-publish` is used, and refuses shell tasks on native Windows.
- The pilot can use the 28 built-in textures in `rbxasset://textures/particles/`. Rendering is untested.
- Do not build the caption script used in Session 3 into rostack. YouTube's terms may not allow it.
- pstack tells agents to act without asking and to use any MCP tool. Do not carry that over.
- Adapted pstack text needs its MIT notice in `THIRD_PARTY_NOTICES.md`.
- Do not leave `servePlaceIds` at `0`, as the draft in `03-roblox.md` does. Unpublished places are expected to have id 0, so Rojo could sync into the wrong one (`UNVERIFIED` in Studio). Use a stand-in such as `1` until the pilot place id is known.
- `luau.exe` has no `--version` option. `check.mjs` relies on Rokit's versioned folder for that tool.
- luau-lsp's command-line check needs a Roblox type definitions file. Selene downloads its Roblox library when it first runs and refreshes it every 6 hours.

## Next

Milestone 2 in `docs/architecture.md` section 10: `/forge-handoff`, `/forge-mode-arise` and `/forge-grill`. It adds new commands, so show one alignment summary and get a yes first.

- Left over from Milestone 1: the slam's second feel pass (only when the user asks), the real Reduced Motion setting, a gamepad, touch, and the step 4 trial.
- User's rule for every ability: wind-up, easing and layered effects, animation by Sonnet, critic on Opus. It is in `skills/roblox-abilities/references/vfx.md` under "Always".

Found by following `forge-mode` while building the slam: reproducing the reviewer's claims first showed one real defect and one fault in the test itself; the reviewer found what the tests had not. Lessons went into `studio-check.md` and `vfx.md`.

- Still owed from step 4: the trial, run by the user in a throwaway copy of `slam-pilot` with `claude --plugin-dir`. Use a small networked request in beginner wording, and a tiny edit that must not start `forge-mode`.

- Keep `slam-pilot` and `templates/game/` in step when a shared file changes.
- Still ask each time before: installing or updating tools, overwriting the Rojo Studio plugin, connecting to Studio, uploads, publishing and paid evaluation runs.
- Before any public release: a README, a license and an author are missing.
