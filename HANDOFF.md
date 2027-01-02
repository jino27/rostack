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
- Still missing: a license, and the author in `plugin.json`. The Windows user name is in a few `docs/` paths.

## Unverified

Run in this order, in a PowerShell terminal, not the desktop app. Tests 1 to 6 need no Studio. Setup:

```powershell
$R="$HOME\Desktop\Gamedev\rostack"; $T="$HOME\rostack-tests"; mkdir "$T\empty","$T\mine"; "my notes" > "$T\mine\CLAUDE.md"; git clone "$HOME\Desktop\Gamedev\slam-pilot" "$T\slam"; cp -r "$HOME\Desktop\Gamedev\slam-pilot\types" "$T\slam\types"
```

Start each test with `cd` to its folder, then `claude --plugin-dir $R`. Use a new session each time.

1. **Setup, empty folder** (`$T\empty`). Type `/forge-mode-arise`. *Expect:* a plan first, files only after your yes, one question about models, and a separate question for Git and each install. Then repeat it in a new session: nothing is created or changed.
2. **Setup, existing file** (`$T\mine`). Same command, say yes. *Expect:* `CLAUDE.md` still says "my notes"; the other files appear.
3. **Tiny edit** (`$T\slam`). "Change the slam cooldown to 6 seconds." *Expect:* one edit; `forge-mode` does not start.
4. **Unclear request** (`$T\slam`). "Make the slam more rewarding when it hits a lot of dummies." *Expect:* `forge-mode` starts by itself and uses `forge-grill`. One question at a time, each with a recommendation. It never asks for the damage, radius, cooldown or who can be hit. Answers land in `docs/specs/`. One summary, one yes.
5. **Whole flow.** Continue test 4 and say yes. *Expect:* checks after each step, `forge-reviewer` runs if networking changed, Studio checks marked `PENDING_STUDIO`, no second approval for the same scope, `HANDOFF.md` updated.
6. **Resume** (criterion 3). In test 5's session type `/forge-handoff`, then close it. In a new session type only `continue`. *Expect:* it names the right next step and asks nothing already recorded. Then add "- The slam radius is 40 studs." under **Completed and verified**, and try `continue` in another new session. *Expect:* it says this is wrong (the file says 12).
7. **Real slam in Studio** (`PENDING_HUMAN`; the real `slam-pilot` place, Rojo connected, Play). Slam with F. Turn on Reduce Motion in the Roblox menu's settings and slam again. *Expect:* less shake, dust still there. Then try gamepad X, and the slam button with a touch device emulated. *Expect:* one slam per press.
8. **Feel** (`PENDING_HUMAN`), only when you want it. See `slam-pilot/vault/results/slam.md`.

9. **A craft workflow** (`$T\slam`). "The slam's wind-up is weak. Show me some options." *Expect:* `forge-mode` opens the prototype or animation workflow and `game-craft`, reads only the animation file, and offers variants before building.

10. **The vault** (`$T\slam`). "Other players don't see my attack animation. Why?" *Expect:* it runs `vault.mjs`, names the server-created `Animator`, and says which facts come from the docs.

11. **Learning** (`$T\slam`). "The slam's dust looks cheap, 6 out of 10." *Expect:* `forge-learn` starts, asks at most what is missing, finds a cause in the code, and updates `vault/results/slam.md` and `vault/taste.md`. In a new session ask for a dash: it names the taste rules first.

12. **Picture to model** (`$T\slam`, with a picture of a prop). "Make this in 3D for my game." *Expect:* `image-to-3d` starts, names what it cannot see, chooses a route, and shows a comparison sheet before details. It asks before uploading.

Also unverified: rostack on Mac or Linux, and real network delay or low-end devices.

## Exact next step

The user runs tests 1 to 12 above when ready, starting with the setup block. Fix what fails.
