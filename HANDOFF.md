# Handoff

Updated 2027-01-02. Earlier details and the full "Watch out for" list: `docs/record.md`.

## Goal and status

- **Milestone 1:** built. Success criterion 4 passes. Criterion 1 is not fully met: the feel and the real Reduced Motion setting are open (`slam-pilot/evidence/step7/results.md`).
- **Milestone 2:** `/forge-handoff`, `/forge-mode-arise` and `/forge-grill` are **built, not tested** with a real model. None of their done-checks is claimed.
- **Craft and workflows (2027-01-02):** the `game-craft` skill (12 disciplines) and 15 new workflows are **written from research, not tried** on a real task. Background: `docs/research/04-game-craft.md`.
- **Milestone 3:** closed without a measurement. The evaluation is built, and on 2027-01-01 the user chose not to run it. Nothing was removed from rostack, because nothing shows which parts help.

| Success criterion | State |
|---|---|
| 1. Pilot built and proven | Partly. Feel and Reduced Motion are `PENDING_HUMAN` (tests 7 and 8) |
| 2. Better than plain Claude Code | `UNVERIFIED`. Do not claim it |
| 3. A fresh session resumes | `UNVERIFIED` (test 6) |
| 4. Syncing loses nothing | Passed |
| 5. Works for beginner and expert | `UNVERIFIED` |

- The user tests after rostack is finished, so the tests wait under **Unverified**.

## Completed and verified

Milestone 3, stage 1, 2027-01-01 (details in `docs/record.md` and `evals/README.md`):

- `node --test evals/harness/harness.test.mjs`: all pass. Correct code in many styles passes, planted mistakes are caught.
- `node evals/run.mjs --dry-run --runs 1`: all seven cases ran on both sides with a scripted model.

Milestone 2, 2027-01-01:

- `node --test scripts/arise.test.mjs`: 10 of 10.
- A folder made by `arise.mjs` passes `check.mjs` once the type definitions are added. So does `slam-pilot`.
- `claude plugin validate .` passes with warnings (no author; root `CLAUDE.md` not loaded) and lists all five skills.

## Key decisions

- Architecture and its ten decisions: approved 2027-01-01. Milestone 2 design: approved 2027-01-01.
- Steps start without a go-ahead. Actions that always ask still ask: installs, the Studio plugin, connecting to Studio, uploads, publishing, paid runs.
- Models: Haiku for simple work, Sonnet for general work and animation, Opus for planning and critique.
- Every ability gets a wind-up, easing and layered effects (`skills/roblox-abilities/references/vfx.md`).
- rostack covers every kind of game work (user, 2027-01-02), with pstack as the model for breadth.
- No paid evaluation runs (user, 2027-01-01). Ask again only if the user brings it up. How to run it: `evals/README.md`.
- Nothing is used from `particle and model kit.rbxm` or `ui_skill.zip`.

## Active context

- Branch `main`, pushed to the private repository https://github.com/jino27/rostack. Milestones 2 and 3 are committed.
- `slam-pilot` was not changed. Its place id is 91583559402139. Its `Workspace.Dummies` may be unsaved in Studio.
- Keep shared files in `templates/game/` and `slam-pilot` the same.
- Before a public release: license, author, and a look at the personal paths and email in the files and history.

## Unverified

Run in this order, in a PowerShell terminal, not the desktop app. Tests 1 to 6 need no Studio. Setup:

```powershell
$R="$HOME\Desktop\Gamedev\rostack"; $T="$HOME\rostack-tests"; mkdir "$T\empty","$T\mine"; "my notes" > "$T\mine\CLAUDE.md"; git clone "$HOME\Desktop\Gamedev\slam-pilot" "$T\slam"; cp -r "$HOME\Desktop\Gamedev\slam-pilot\types" "$T\slam\types"
```

Start each test with `cd` to its folder, then `claude --plugin-dir $R`. Use a new session each time.

1. **Setup, empty folder** (`$T\empty`). Type `/forge-mode-arise`. *Expect:* a plan first, files only after your yes, a separate question for Git and each install. Then repeat it in a new session: nothing is created or changed.
2. **Setup, existing file** (`$T\mine`). Same command, say yes. *Expect:* `CLAUDE.md` still says "my notes"; the other files appear.
3. **Tiny edit** (`$T\slam`). "Change the slam cooldown to 6 seconds." *Expect:* one edit; `forge-mode` does not start.
4. **Unclear request** (`$T\slam`). "Make the slam more rewarding when it hits a lot of dummies." *Expect:* `forge-mode` starts by itself and uses `forge-grill`. One question at a time, each with a recommendation. It never asks for the damage, radius, cooldown or who can be hit. Answers land in `docs/specs/`. One summary, one yes.
5. **Whole flow.** Continue test 4 and say yes. *Expect:* checks after each step, `forge-reviewer` runs if networking changed, Studio checks marked `PENDING_STUDIO`, no second approval for the same scope, `HANDOFF.md` updated.
6. **Resume** (criterion 3). In test 5's session type `/forge-handoff`, then close it. In a new session type only `continue`. *Expect:* it names the right next step and asks nothing already recorded. Then add "- The slam radius is 40 studs." under **Completed and verified**, and try `continue` in another new session. *Expect:* it says this is wrong (the file says 12).
7. **Real slam in Studio** (`PENDING_HUMAN`; the real `slam-pilot` place, Rojo connected, Play). Slam with F. Turn on Reduce Motion in the Roblox menu's settings and slam again. *Expect:* less shake, dust still there. If Studio does not show that setting, note it. Then try gamepad X, and the slam button with a touch device emulated. *Expect:* one slam per press.
8. **Feel** (`PENDING_HUMAN`), only when you want it. The list is in `slam-pilot/vault/slam-feel.md`.

9. **A craft workflow** (`$T\slam`). "The slam's wind-up is weak. Show me some options." *Expect:* `forge-mode` opens the prototype or animation workflow and `game-craft`, reads only the animation file, and offers variants before building.

Also unverified: rostack on Mac or Linux, and real network delay or low-end devices.

## Exact next step

The user runs tests 1 to 9 above when ready, starting with the setup block. Fix what fails.
