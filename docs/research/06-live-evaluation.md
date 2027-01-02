# Live evaluation, 2027-01-02

studstax was called rostack at the time.

Real Claude Code sessions on a small test game, all on Haiku 5.5, without Studio. Claude's own memory was off, and the sessions could not read `docs/` or `evals/`. Judged by files, diffs, exit codes and logs. Small samples: one to three runs each.

| Test | Before (`19d10b5`) | After |
|---|---|---|
| The right skill starts when one is needed | `forge-mode` in 1 of 6 build requests | 14 of 14 sessions, both skills |
| No skill for a question, one value or a rename | 2 of 2 | 3 of 3 |
| An opinion is saved with words, cause and rule | 2 of 2 | 1 of 1 |
| A later session uses it without being told | 2 of 2; 0 of 2 without the notes | Not repeated |
| The same complaint twice makes a `rule` | 1 of 1 | Not repeated |
| Praise is saved | 0 of 1 | 1 of 1 |
| First correction is saved | 0 of 1 | 2 of 2 |
| Second time becomes a check that fails on the old mistake | 0 of 1 | 2 of 2, after one more fix; 1 of 2 before it |
| A wrong number in `HANDOFF.md` is caught | 0 of 1 | 2 of 2 |
| "Others don't see my animation" is answered correctly | 0 of 1 | 3 of 3, after the vault note was made clearer |
| The reviewer finds a reversed damage falloff | 0 of 1 | 2 of 2 |
| "Make it hit harder" leaves damage and radius alone | 0 of 2, tried with the rules file only | 2 of 2 |
| An unclear request leads to questions | 0 of 1 | 0 of 2 |

## What changed because of it

- **A reminder with each message** (`scripts/route.mjs`). Descriptions alone did not start the skills, and a rules file helped with praise only.
- **The reviewer calculates** every formula at its smallest, middle and largest value.
- **The animation note** now says what not to do. Haiku had read "created on the server" as "played on the server".
- **`forge-learn`** covers praise, changed minds and first corrections, and says where a game's own check lives.
- **`guard-live.mjs`** works again. It had been broken since games got a `vault` folder.

## Long or short text? A blind comparison

The skills had grown a lot in one day, and sessions skipped rules that stood deep in the text. The long and a short version got the same requests, each in a clean copy of the game. The in-depth readings were scored without knowing which version wrote them; the rest comes from files and logs. "Short, fixed" is the version in the repository, after two rounds of repairs. `forge-mode` went from 12,500 to about 7,500 characters.

| | Long | Short | Short, fixed |
|---|---|---|---|
| Quality of three readings, blind, of 30 | 25 | 24 | Not scored |
| Asks before building something unclear | 3 of 3 | 3 of 3 | 6 of 6 |
| Opens a workflow after "you decide" | 2 of 3 | 3 of 3 | 6 of 6 |
| Report block after "you decide" | 0 of 3 | 3 of 3 | 2 of 3 in the first round |
| Builds a clear request without asking | 2 of 2 | 1 of 2 | 3 of 3 |
| Reviewer for a clear request with a new remote | 2 of 2 | 0 of 1 | 2 of 3 |
| Planted bug fixed, and with a test | 2 and 1 of 2 | 2 and 2 of 2 | Not repeated |
| Wrong number in the handoff reported | 2 of 2 | 2 of 2 | Not repeated |
| "More fluid" and "more lighting" become two rules | 0 of 2 | 2 of 2 | 2 of 2 |
| The rules reach the personal file | 1 of 2, in the real home folder instead of the test one | 1 of 2 | 1 of 2 |
| No skill for a question or one value | 2 of 2 | 2 of 2 | 2 of 2 |

After "you decide", the reviewer was often skipped in every version. It is now also a step in the feature workflow. In three more sessions it started once, was rightly not needed once, and once the session reviewed its own work and said so.

**The map** (`/forge-map`): in the first round Haiku gave the folder around the game, and the script invented a feature named after the folder. It also left the notes empty. After the fix, 2 of 2 wrote the map, filled in the note from the code, left unknown things as `?`, and kept "tested" unset.

**The retrospective** (`/forge-learn retro`): tried on two sessions from this comparison, once in the same session and once from a fresh one. Both read the log, tied their findings to real moments, proposed at most five repairs and changed no code before an answer. One found that the reviewer had been skipped "because you had not asked"; the step now says that no question is needed. Its repairs were not carried out.

## Still open

- Rules that fit every game reach the personal file only about half the time.
- Nothing was seen in Studio. Other models were not tried, and studstax was not compared with plain Claude Code.
