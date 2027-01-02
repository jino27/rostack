# Models for studstax's subagents

When studstax starts a subagent, use its role's line: pass `model` and `effort` as written. `-` means leave it out. Change a line at any time; it counts from the next subagent. A line here wins over what a skill or an agent file says.

| Role | Work | Model | Effort |
|---|---|---|---|
| search | Finding files, names and uses | haiku | - |
| research | Reading docs and references, comparing options | sonnet | medium |
| make | Animation, effects, models, maps, sound | sonnet | medium |
| critique | Judging captures against a check list | opus | medium |
| review | `studstax:forge-reviewer`: networking, saved data, purchases, releases | opus | high |

- Models: `haiku`, `sonnet`, `opus`, `fable`, or `inherit` for the main conversation's model (leave `model` out). Effort: `low`, `medium`, `high`, `xhigh`, `max`.
- If a model or effort is not available, use the main conversation's and say so.
- The main conversation writes the game's code and talks to the owner. Its model is the one chosen in the app, not here.
- This table does not start more subagents. It only says how to run those the work needs.
