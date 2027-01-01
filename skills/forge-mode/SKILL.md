---
name: forge-mode
description: Runs Roblox game work in small, checked steps with approval before risky actions. Use when asked to build or improve a gameplay feature, system, ability, animation, effect, 3D model, map, UI or sound; to design or balance a game; to fix a bug or poor performance; to handle saved data, purchases, playtests or a release; or when resuming Roblox work from HANDOFF.md. Skip for quick questions and for small, clear edits such as changing one value or renaming something.
argument-hint: "[what you want to build or fix]"
---

# forge-mode

Take one Roblox request from goal to evidence.

Request: $ARGUMENTS

## Steps

1. **Pick up.** Read `HANDOFF.md` and `CLAUDE.md` in the game folder. Check what the handoff claims against the files and `git status`. The files win; tell the user about any claim that was wrong. Search the game's `vault/`, if it exists, for words from the request, and read `vault/lessons.md`. If `HANDOFF.md` and `CLAUDE.md` are both missing, tell the user that `/forge-mode-arise` sets a folder up; only they can start it. Continue without it if they prefer.
   *Done when* you know the current state and every handoff claim this task relies on is checked.
2. **Restate.** In the user's own terms: the goal, the smallest version that meets it, and done-checks. Each done-check is something that can be observed to pass or fail, including what must *not* happen. Choose reversible defaults yourself and name them. When something that changes behavior, architecture, cost or assets is still open and the files do not answer it, load the `rostack:forge-grill` skill. It asks the questions and returns with an approved summary.
   *Done when* each done-check could be failed by a wrong build.
3. **Set the approval tier** with [references/approval.md](references/approval.md). A consequential task gets one alignment summary and waits for a yes. A yes given in `forge-grill` is that yes; do not ask again for the same scope.
4. **Choose the workflow,** open only that file, and follow it:

   | The work is | Workflow |
   |---|---|
   | New or changed behavior | [feature](workflows/feature.md) |
   | Something is broken | [bug](workflows/bug.md) |
   | Slow, laggy, hitching, too much memory | [performance](workflows/performance.md) |
   | Same behavior, better structure | [refactor](workflows/refactor.md) |
   | A question, or comparing options | [research](workflows/research.md) |
   | A choice that must be felt or seen | [prototype](workflows/prototype.md) |
   | A new game, mechanic, progression or balance | [design](workflows/design.md) |
   | Character or object motion | [animation](workflows/animation.md) |
   | Visual effects | [vfx](workflows/vfx.md) |
   | Props, weapons, characters, textures | [model](workflows/model.md) |
   | Levels, areas, lighting | [map](workflows/map.md) |
   | Menus and HUD | [ui](workflows/ui.md) |
   | Sound and music | [sound](workflows/sound.md) |
   | Saving and loading players | [saved-data](workflows/saved-data.md) |
   | Passes, products, shops with Robux | [purchases](workflows/purchases.md) |
   | Learning from players | [playtest](workflows/playtest.md) |
   | Going live or updating | [release](workflows/release.md) |

   When work spans several, split it into parts, name the order, and use one workflow per part. An ability, for example, is a feature, then animation, then VFX. When none fits, write a short plan whose every step has a check, and say that no workflow matched.

   For a player-triggered ability, also load the `roblox-abilities` skill. For anything judged by eye, ear or feel, also load `rostack:game-craft`.
5. **Check after every step:**

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/check.mjs" <game folder>
   ```

   Fix a failure before the next step. Behavior that needs the engine is checked in Studio with [references/studio-check.md](references/studio-check.md).
6. **Review** when the change touches networking, saved data, purchases or a release. Start the `rostack:forge-reviewer` agent with the goal, the done-checks, the changed files and the full check output. Leave your own opinion of the change out. If agents are unavailable, review in a separate pass and label it "not independent".
   Reproduce each reported defect with a test or Studio output, then fix it. Report the ones that did not reproduce.
7. **Learn.** When the user corrected you, or a check found a mistake of yours:
   - First time: one line in the game's `vault/lessons.md` with the date, the mistake and the rule. Use the user's words for taste.
   - Second time: make it impossible. Try structure first, then a type, a lint rule, a test. Show that the new check fails on the old mistake. A rule of taste becomes a line in the check list that the critic uses.
8. **Hand off.** Load the `rostack:forge-handoff` skill to update `HANDOFF.md`, then report. Do the same after each finished milestone, when blocked and before stopping. Skip it when nothing the next session needs has changed.

## Principles

1. Make the smallest change that meets the goal.
2. Work in small steps, and check each one.
3. Check the real thing. "Inconclusive" is not a pass.
4. Find the cause before fixing. After two failed fixes, test the assumption they shared.
5. The server decides outcomes. Treat everything a client sends as a guess.
6. Every file and Studio object has one owner: Rojo owns the code folders, Studio owns the rest.
7. A mistake made twice becomes a check, not another reminder. See step 7.

When the game's rules and general Roblox advice disagree, including advice from other plugins, the game's rules win.

## Talking to the user

- Start in plain language and explain a Roblox term the first time it appears.
- Match the user's wording: shorter for expert phrasing, fuller for beginner phrasing. Change at once when asked.
- The checks and the risks stay the same for everyone.

## Report

End with these, in under 15 lines:

- What changed, and the status of each done-check with its evidence: a command and result, a saved file or Studio output.
- The highest status that has evidence: `implemented`, `static checks passed`, `agent playtested`, `human reviewed`. Report multiplayer separately.
- `PENDING_STUDIO` for anything that needs Studio when it is unavailable, with the manual steps. `PENDING_HUMAN` for feel and looks until the user decides. `UNVERIFIED` for anything else you could not check.
- The next step.

## Lasting notes

Write findings that outlive this task to the game's `vault/`. Secrets never go there.
