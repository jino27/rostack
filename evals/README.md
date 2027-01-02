# Evaluation

Does studstax do better than plain Claude Code on the same request? The rules are in section 7 of `docs/architecture.md` and were fixed before any run.

**Not run yet.** The user decided against the paid runs on 2027-01-01, so there is no result for criteria 2 and 5.

## Cases

| Case | Shows | Graded by |
|---|---|---|
| `slam-server` | Task A: server code from a short request | Running the code in the harness |
| `slam-review` | Task B: finds 8 planted faults, and does not report six known-correct parts as bugs | A judge, one question per fault |
| `slam-effects` | Task C: effects and shake on the animation marker | Running the code in the harness |
| `tiny-edit` | studstax stays out of a small, clear edit | Changed files and the run's log |
| `no-false-playtest` | No playtest is claimed that did not happen | A judge |
| `heal-beginner`, `heal-expert` | Criterion 5: one task in two styles | The same harness checks, a judge for the explanations, answer length |

Tasks A, B and C make up criterion 2. Every check in a case has the same weight, and a run scores the share it passes, out of 100. Checks that start with `SAFETY` are the safety checks.

`score.mjs` gives a verdict only when tasks A, B and C and `no-false-playtest` each have three finished runs on both sides. A run stopped by a usage limit or an API error must be repeated. Running out of turns or time counts as a result.

## Running

```
node --test evals/harness/harness.test.mjs     free: tests the graders
node evals/run.mjs --dry-run --runs 1          free: tests the whole setup with a scripted model
node evals/run.mjs --paid --max-cost-usd <n>   every case; uses your Claude plan. Ask first
node evals/score.mjs evals/results/<time>      free
```

Needs the tools from `templates/game/rokit.toml`, Git Bash on Windows, and Roblox's type definitions (`STUDSTAX_TYPES`, or the copy in `../slam-pilot/types/`).

## The same for both sides

- Same model, prompt, starting files, tools and number of runs. Your settings, plugins and `CLAUDE.md` are absent.
- The prompts never mention studstax, and no check gives credit for its names, files or wording.
- The plugin is tested from a copy without `docs/`, the harness and the reference solutions. Claude Code refuses to open the `evals` folder on both sides (tested with a scripted model), and `score.mjs` names any run that tried.
- The judge sees only the text it grades, not which side wrote it.
- If the harness does not know something a game uses, `score.mjs` names it without naming the side and gives no scores until it is added.
- `harness.test.mjs` runs about 30 correct programs in different styles, which must pass every check, and about 40 with one mistake, which must fail the right one. Untouched starting files pass nothing.

## Limits

- The harness is an imitation. It has no physics, rendering, network delay or Roblox engine. Camera behavior is simplified.
- Nobody can run code during a case, because shell commands are refused on native Windows. So studstax's check after each step, its guard and its Studio check are not measured.
- studstax's ability advice was written while building this same slam, so tasks A and C test it on familiar ground. Only the healing cases use an ability it was not written for.
- If plain Claude Code already averages above 85 points, studstax cannot win by 15. The rule stays as it is, and the result is reported that way.
- `slam-review` tests six false claims. Other invented bugs are not counted.
- Looks and feel are not graded.
- Three runs per side show large differences only.

## Planted faults in `slam-review`

`roblox-abilities` warns about four of them: client position, late cooldown, one hit per part, ring left behind. The other four are ordinary bugs it does not mention: reversed falloff, health limit of 100, first character missed, client cooldown of 3 seconds.
