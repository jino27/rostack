# pstack again: the flow, not the parts

Done 2027-01-02 at the user's request, with two videos (25 and 26 in the source registry, captions read in full) and the installed pstack 0.15.51. Then every skill, principle, playbook and agent prompt was read in full: 36 skills, 24 principles, 22 playbooks, `worker.md` and 2 agents. Not read: scripts, and reference files such as `bugbot-triage.md`. Most useful: `poteto-mode`, its feature, prototype, visual parity, hillclimb and autonomous-run playbooks, `how`, `architect`, `arena`, `interrogate`, `correct`, `reflect`, `automate-me`, `show-me-your-work` and `figure-it-out`.

## What the first study missed

`02-pstack.md` sorted every component and took the useful ones. It did not see that pstack works because of a few small rules that make the components **used**. studstax had good playbooks and nothing that made Claude open them. Our own tests showed it too: of four in-depth readings, one opened no playbook and one quoted a playbook it had not opened. After the change, three of three opened two or more, confirmed from the text that came back.

| pstack | What it does | studstax before | Now |
|---|---|---|---|
| Steps are copied into a to-do list first | The plan cannot be forgotten halfway | Steps in a text | The same rule in `forge-mode` |
| A skipped step stays, with its reason | Nobody skips silently | Nothing | The same |
| Name each principle and the decision it changed; only from files read this session | Reading can be checked | Nothing | The same, also in the report |
| Restate the goal first | A misreading costs one message | One line | In-depth reading and several questions |
| `hillclimb`, `autonomous-run` | Rounds with a fixed finish line, keep or undo, a way out | Only "repeat until no check is broken" | `until-good` workflow |
| `show-me-your-work` | A log of decisions | `HANDOFF.md` | A log of rounds in `until-good` |
| `arena` | Independent versions, a judge, best parts joined | Variants made by one mind | Option in the prototype workflow |
| `correct`, `reflect`, `automate-me` | Learning from mistakes and habits | `forge-learn` | Also the way from first to liked version, and a personal file for every game |
| `bro` | Says it again in plain words | "Plain language" | One rule: plain words and an example from their game |
| "New task" | A fresh playbook | Nothing | A new list when the subject changes |

## Different on purpose

- **"Never block on the human."** pstack decides and lets the user correct it. This user wants to be asked several questions first, so studstax asks when results could clearly differ.
- **"Use any MCP tool, external actions without asking."** Studio changes cannot always be undone, so studstax asks.
- **Code must be written by a subagent.** Costs more. studstax keeps the separate reviewer and lets the main session build.
- **Reviewers from several companies' models.** Not available inside Claude Code without more setup.
- **Pull request playbooks** (`babysit`, `shipping`, autopilots). Most Roblox games here have one owner and no review.

## Added after reading everything

| pstack | In studstax |
|---|---|
| `sharpen`, `reframe`: what a top professional would do, the expert words, neighboring fields | `understand.md`, parts 1 and 2 |
| `blast-radius`: what breaks where a search does not look, and the one fact that makes it safe | `references/blast-radius.md`, written for Roblox |
| `poteto-help`, `bro`, `ketchup`, `in-your-own-words` | `/forge-help` |
| `principle-model-the-domain` | One named state instead of several booleans, in the feature workflow |
| `principle-fix-root-causes`: fix the pattern, add the cheap signal | Bug workflow |

## Already covered

`tdd`, `perf-issue`, `benchmark-checklist`, `explain-the-number`, `refactoring`, `investigation`, `session-pickup`, `pause-safely`, `attack-the-premise`, `prove-it-works`, `experience-first`, `laziness-protocol`, `boundary-discipline`, `make-operations-idempotent` (purchases and saved data), `test-behavior-not-implementation`, `encode-lessons-in-structure`, `architect`, `interrogate` (the reviewer, with defects reproduced before they are fixed), `setup-pstack` (models per role).

## Left out

- `typescript-best-practices`, `statechart`, `create-formal-verification-skill`, `make-bot-ui`, `ketchup-video`, `worktree-cleanup`, forensics of traces: other languages, tools or needs.
- `no-comments`: beginners need comments. `unslop`, `technical-writing`: for developers' documents.
- `swarm` and both autopilots: many agents at once, at a cost that does not fit one small game.

## Done since

- `create-verification-skill` has a map of every feature with how to reach it and what proves it. Now `/forge-map`.
- `eval` and `no-prose`: a blind comparison of two versions, and less text. See `06-live-evaluation.md`.
