---
name: forge-grill
description: Settles the important open questions about Roblox work before it is built, with a few questions at a time and a written spec. Use when a request's behavior, architecture, system boundaries or trade-offs are unclear and the files do not answer them, or when asked to be grilled about a plan. Skip for routine edits and clear requests.
argument-hint: "[the idea, plan or spec to settle]"
---

# forge-grill

Turn an unclear request into decisions that can be built. This skill plans; it does not build.

Request: $ARGUMENTS

## 1. Look before asking

Read `HANDOFF.md`, `CLAUDE.md`, the code the request touches, any earlier spec in `docs/specs/`, `vault/GLOSSARY.md` and `vault/decisions/` if they exist, and what this finds in both vaults:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/vault.mjs" "<the subject>" --game <game folder>
```

Check engine facts in Roblox's current docs.

For a feeling or a look ("make it realistic", "like this video"), split the systems it touches into **needed**, **helpful** and **optional** with its cost, each with what would be seen or measured when it is right. Never move an optional idea into the plan by yourself.

Then list, for yourself, every open point and sort it:

| Kind | What to do |
|---|---|
| Answered by a file or the docs | Use it, and say where it came from |
| Easy to change later | Pick a default, and name it |
| Changes behavior, architecture, cost or assets | Ask |

A spec the user gives you is a draft. Keep what it settles, and look for contradictions and for things it depends on but does not mention.

*Done when* every remaining question is one that only the user can answer.

## 2. Ask

Before the first questions, show the reading from [understand](../forge-mode/references/understand.md), part 2, with the defaults you chose.

- Ask as in part 3 there. Only a question whose options depend on another answer waits for the next round.
- "You decide" settles it: take your recommendation and record it as a default.
- When an answer conflicts with an earlier one or with the code, show the conflict and ask which wins.

Stop when only safe defaults are left. If nothing needed asking, say so and go to step 4.

## 3. Save each answer

After the first answer, create `docs/specs/<short-name>.md` in the game folder. Update it after every answer, so a new session can continue from it. If a file there has that name and another subject, choose another name.

Headings: **Goal**, **Not included** (with the optional ideas), **Decisions** (with reasons), **Defaults**, **Open questions**, **Done-checks**. Each done-check is something that can be seen to pass or fail.

## 4. Agree

Show one alignment summary: goal, what is left out, decisions, defaults, files and systems affected, how it is built, how it will be checked, and risks. Ask for a clear yes. Silence or a new question is not one.

After the yes:

- Mark the spec approved, with the date.
- Record each decision that is costly to reverse in the game's `vault/decisions/ADR-<number>-<short-name>.md`, using the next free four-digit number: context, decision, alternatives, consequences, status, sources.
- If `forge-mode` is already running, return to it. The yes counts as its approval for what the summary covers.
- Otherwise offer to build it with `/forge-mode`, and wait.

Actions that are hard to undo, such as publishing, uploads, installs and live data, still ask each time.
