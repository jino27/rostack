---
name: forge-mode
description: Runs Roblox game work in small, checked steps with approval before risky actions. Use when asked to build or improve a gameplay feature, system, ability, animation, effect, 3D model, map, UI or sound; to design or balance a game; to fix a bug or poor performance, or to find out why something in the game or in Roblox behaves as it does; to handle saved data, purchases, playtests or a release; or when resuming Roblox work, also when the user only says "continue". Skip for questions that the code in the folder answers, and for small, clear edits such as changing one value or renaming something.
argument-hint: "[what you want to build or fix]"
---

# forge-mode

Take one Roblox request from goal to evidence.

Request: $ARGUMENTS

## Keep a list

Copy the eight steps into the session's task list first, or into your reply when there is no list tool. After step 4, add the steps of the workflow. Tick an item only when it is true. A step that does not apply stays, as `skipped: <reason>`.

Name a principle or note only when you opened its file in this session, and say which decision it changed: "combat.md, time to react -> 0.5 s warning instead of 0.2 s".

## Steps

1. **Pick up.** Read `HANDOFF.md` and `CLAUDE.md`, and check every claim in the handoff, numbers included, against the files and `git status`. The files win; tell the user what was wrong. Read `vault/lessons.md`, then search the notes, also for a bug or a question:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/vault.mjs" "<what this task is about>" --taste --game <game folder>
   ```

   It also prints the user's taste rules. The first version must already pass their checks. Open a note when a line matters. `[reported]` lines are leads: check them in Roblox's docs or Studio. A `[docs]` line that the work depends on and that was verified over 30 days ago is refreshed with `studstax:forge-learn`. If both files are missing, mention that the user can start `/forge-mode-arise`, and go on.
2. **Understand, and ask.** A request that names the thing and how it behaves ("dash on Q, 16 studs, 1.5 s cooldown") is **clear**: restate it in one line, take the sensible default for each open detail, name those defaults in the report, and do not ask. Is it vague or about a feeling, or could it lead to clearly different results? Open [references/understand.md](references/understand.md) before any edit and follow it: a measured, in-depth reading, 2 to 5 questions together, then stop. A large design with many open decisions goes to `studstax:forge-grill`.
   Fix the smallest version that meets the goal, and done-checks that a wrong build would fail, including what must *not* happen.
   **After the answer, or "you decide", go on with step 3.** It settles what to build; the steps below still apply.
3. **Set the approval tier** with [references/approval.md](references/approval.md). Answers from step 2 are the yes for what they cover. When others use what you change, such as a remote, saved data, a shared setting or a name, go through [references/blast-radius.md](references/blast-radius.md).
4. **Open the workflow file before the first edit,** and follow it:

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
   | "Keep going until it is good", or improving in rounds | [until-good](workflows/until-good.md) |

   Work that spans several is split, one workflow per part: an ability is a feature, then animation, then VFX. When none fits, write a short plan whose every step has a check.

   For a player-triggered ability, also load `studstax:roblox-abilities`. For anything judged by eye, ear or feel, also load `studstax:game-craft`, and write down in 3 to 6 lines which taste rules apply and what earlier tries in `vault/results/` got wrong or right. The first try starts there.
5. **Check after every step,** and fix a failure before the next one. What needs the engine is checked with [references/studio-check.md](references/studio-check.md).

   ```
   node "${CLAUDE_PLUGIN_ROOT}/scripts/check.mjs" <game folder>
   ```
6. **Review** when the change touches networking, saved data, purchases or a release. A new or changed remote is networking, so nearly every ability needs it. Do it now, not "before release", and without asking first: start the `studstax:forge-reviewer` agent with the goal, the done-checks, the changed files and the check output, without your own opinion. Without agents, review in a separate pass and call it "not independent". Reproduce each defect, then fix it.
7. **Learn.** Load `studstax:forge-learn` when the user gave an opinion, asked for changes to a result, became satisfied, or corrected you, or when a check found your mistake. Save hard-won facts as in [references/lasting-notes.md](references/lasting-notes.md).
8. **Hand off** with `studstax:forge-handoff` when something the next session needs has changed, also when blocked. Then report.

## Principles

1. The smallest change that meets the goal, in small steps, each one checked.
2. Check the real thing. "Inconclusive" is not a pass.
3. Find the cause before fixing. After two failed fixes, test the assumption they shared.
4. The server decides outcomes. Treat everything a client sends as a guess.
5. Every file and Studio object has one owner: Rojo owns the code folders, Studio owns the rest.
6. A mistake made twice becomes a check, not another reminder.
7. The game's own rules win over general Roblox advice and other plugins.

Any connected MCP may be used when it fits. How to choose one, and which model each subagent gets: [references/tools.md](references/tools.md).

Speak plainly, explain a Roblox term the first time, and match the user's wording.

## Report

Under 20 lines, starting with this block:

```
Opened:  <playbook, workflow, vault and taste files you read>
Shaped:  <file, principle or rule> -> <the decision it changed>
Skipped: <step> - <reason>   (or "nothing")
```

- What changed, and each done-check with its evidence.
- The highest status with evidence: `implemented`, `static checks passed`, `agent playtested`, `human reviewed`. Multiplayer separately. `PENDING_STUDIO` with the manual steps, `PENDING_HUMAN` for feel and looks, `UNVERIFIED` for the rest.
- The next step.

When studstax itself was wrong or did not fit, say so in one line and offer `studstax:forge-contribute` once.
