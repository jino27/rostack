---
name: forge-grill
description: Settles the important open questions about Roblox work before it is built, one question at a time. Use when a request's behavior, architecture, system boundaries or trade-offs are unclear and the files do not answer them, or when asked to be grilled about a plan. Skip for routine edits and clear requests.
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

**When the request names a feeling or a look** ("make it realistic", "more satisfying", "like this video"), first turn it into things that can be built:

- The systems it touches: for example motion, effects, sound, camera, light, controls, rules.
- For each, what would be seen or measured when it is right: a time, a size, a count, a state. Mark an untested number as a starting value.
- **Needed** for the result, **helpful** and fitting, or **optional** with its cost. Never move an optional idea into the plan by yourself.
- What a costly choice means for phones, and a cheaper way.

Keep the user's direction. Leave out systems that do not matter here.

Then list, for yourself, every open point and sort it:

| Kind | What to do |
|---|---|
| Answered by a file or the docs | Use it, and say where it came from |
| Easy to change later | Pick a default, and name it |
| Changes behavior, architecture, cost or assets | Ask |

A spec the user gives you is a draft. Keep what it settles, and look for contradictions and for things it depends on but does not mention.

*Done when* every remaining question is one that only the user can answer.

## 2. Ask

Before the first question, show in a few lines what you understood, what you found, the defaults you chose, and for a feeling or look, the needed, helpful and optional parts.

- One question per message, then wait. Ask first what other answers depend on.
- Give two or three real options, what each one costs the player or the developer, and the one you recommend.
- Describe what happens in the game, in the user's own level of wording. Explain a Roblox term the first time.
- "You decide" settles it: take your recommendation and record it as a default.
- When an answer conflicts with an earlier answer or with the code, show the conflict and ask which wins.
- After each answer, drop the questions it settled.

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
