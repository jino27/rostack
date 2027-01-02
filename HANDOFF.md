# Handoff

Updated 2027-01-02.

## Goal and status

studstax is a Claude Code plugin for Roblox games: 11 skills, one reviewer, three hooks, 18 workflows and a searchable vault. All of it is built. What is missing is proof in Roblox Studio and on stronger models than Haiku.

| Success criterion | State |
|---|---|
| 1. Pilot built and proven | Partly. Feel and Reduced Motion are `PENDING_HUMAN` (T7 and T8) |
| 2. Better than plain Claude Code | `UNVERIFIED`. Do not claim it |
| 3. A fresh session resumes | Passed on Haiku, without Studio |
| 4. Syncing loses nothing | Passed |
| 5. Works for beginner and expert | `UNVERIFIED` |

## Completed and verified

- Live sessions on Haiku, with a blind comparison of long and short skill texts: `docs/research/06-live-evaluation.md`.
- `/forge-map` opened in Obsidian with a sample game: cards, colors, links and the "Features" table work.
- Last run 2027-01-02, all passing: `scripts/*.test.mjs`, `evals/harness/`, `guard-live.mjs`, `vault.mjs --check`, `check.mjs ../slam-pilot`, and `claude plugin validate .` with warnings.

## Key decisions

- An unclear request gets an in-depth reading and several questions at once. A clear one is built with named defaults.
- Installs, Studio connection, uploads, publishing and paid runs always ask. Normal steps do not.
- Models: Haiku for simple work, Sonnet for general work and animation, Opus for planning and critique. Per game in `.claude/rules/studstax-models.md`.
- Every ability gets a wind-up, easing and layered effects.
- No paid evaluation runs (user, 2027-01-01). Live tests use Haiku.
- Nothing is used from `particle and model kit.rbxm` or `ui_skill.zip`.
- Skill text stays short. Before adding more, compare with and without it.

## Active context

- Branch `main`, public at https://github.com/jino27/studstax. License MIT.
- Renamed from rostack on 2027-01-02. The owner's local folder is still called `rostack`, and paths on that computer point to it.
- The owner's computer loads studstax from this folder, through `.claude-plugin/marketplace.json`.
- `slam-pilot` has uncommitted setup files from studstax. Its `Workspace.Dummies` may be unsaved in Studio.
- Keep shared files in `templates/game/` and `slam-pilot` the same.

## Unverified

The open tests are in [docs/testing.md](docs/testing.md). Most important: T7, T8, T12 and T14 in Studio.

## Exact next step

Build one real feature in `slam-pilot` with Studio open, then run `/forge-map` there.
