# Handoff

Updated 2027-01-02. Earlier details: `docs/record.md`.

## Goal and status

- **Milestone 1:** built. Success criterion 4 passes. Criterion 1 is not fully met: the feel and the real Reduced Motion setting are open (`slam-pilot/evidence/step7/results.md`).
- **Milestone 2:** `/forge-handoff`, `/forge-mode-arise` and `/forge-grill` are **built, not tested** with a real model. `/forge-mode-arise` now also sets up Obsidian and the model and effort for each subagent role.
- **Craft and workflows (2027-01-02):** the `game-craft` skill (12 disciplines) and 15 new workflows are **written from research, not tried** on a real task.
- **Vault (2027-01-02):** 27 notes and a search. New games get a vault too. Scripts tested; use by Claude **not tried** (test 10).
- **Videos (2027-01-02):** 23 studied: `docs/research/05-videos.md`. New timing **not tried in Studio**.
- **`/forge-learn` (2027-01-02):** saves taste, results and mistakes. Followed by hand once, on the slam. **Not tried** in a fresh session (test 11). Its refresh mode rewrites notes when Roblox's docs change: followed by hand on a copy, **not tried** in a fresh session.
- **`image-to-3d` (2027-01-02):** picture to model. Shape tried by hand on one anvil; **not tried** in Studio, with a generator, or in a fresh session (test 12).
- **`/forge-contribute` (2027-01-02):** issues, test results, lessons and pull requests with proof, and a check for private data. The check is tested; sending is **not tried** (T18).
- **Milestone 3:** closed; the evaluation was never run.

| Success criterion | State |
|---|---|
| 1. Pilot built and proven | Partly. Feel and Reduced Motion are `PENDING_HUMAN` (tests 7 and 8) |
| 2. Better than plain Claude Code | `UNVERIFIED`. Do not claim it |
| 3. A fresh session resumes | `UNVERIFIED` (test 6) |
| 4. Syncing loses nothing | Passed |
| 5. Works for beginner and expert | `UNVERIFIED` |


## Completed and verified

Last run 2027-01-02, all passing:

- All tests in `scripts/` and `evals/harness/`, `check.mjs ../slam-pilot`, and `claude plugin validate .` with warnings.

## Key decisions

- Architecture and Milestone 2 design: approved 2027-01-01.
- Steps start without a go-ahead. Installs, Studio connection, uploads, publishing and paid runs always ask.
- Models: Haiku for simple work, Sonnet for general work and animation, Opus for planning and critique. Per game in `.claude/rules/rostack-models.md`.
- Every ability gets a wind-up, easing and layered effects (`skills/roblox-abilities/references/vfx.md`).
- rostack covers every kind of game work (user, 2027-01-02), with pstack as the model for breadth.
- No paid evaluation runs (user, 2027-01-01). How to run one: `evals/README.md`.
- Nothing is used from `particle and model kit.rbxm` or `ui_skill.zip`.

## Active context

- Branch `main`, public at https://github.com/jino27/rostack.
- `slam-pilot` has a full vault; the slam's code is unchanged. Its place id is 91583559402139. Its `Workspace.Dummies` may be unsaved in Studio.
- Keep shared files in `templates/game/` and `slam-pilot` the same.
- License: MIT, chosen 2027-01-02 at the user's request. Still missing: an icon for the plugin directory.

## Unverified

All open tests, T1 to T18, with their setup, are in [docs/testing.md](docs/testing.md). Others can send results with `/forge-contribute`. Tests named in this file, such as "test 11", are T11 there.

## Exact next step

The user runs T1 to T12 when ready, starting with the setup block. Fix what fails.
