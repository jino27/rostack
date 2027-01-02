# Models and effort

The game's `.claude/rules/studstax-models.md` says which model and effort each kind of subagent uses. Claude Code loads it by itself in every session.

Show the table in plain words and ask **one** question, with these choices. Say that stronger models use up the plan faster.

| Role | Saver | **Balanced** (recommended) | Strongest |
|---|---|---|---|
| search | haiku, - | haiku, - | sonnet, low |
| research | haiku, - | sonnet, medium | opus, medium |
| make | sonnet, low | sonnet, medium | opus, high |
| critique | sonnet, medium | opus, medium | opus, high |
| review | sonnet, high | opus, high | opus, xhigh |

- The new file is already Balanced. For another choice, change only the last two columns.
- The user may also set a single role: "make on opus". Keep the other lines.
- A file that was already there is the user's choice. Show it, and change it only when asked.
- On a plan without one of these models, write `inherit` in its place.
- `review` guards against cheating and lost data. Advise against going below `high` effort there, but it is the user's decision.
- The variables `CLAUDE_CODE_EFFORT_LEVEL` and `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` overrule this table. If one is set, tell the user.
