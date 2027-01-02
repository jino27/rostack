---
name: forge-help
description: Explains studstax, this conversation and the work so far in plain words. Use when the user asks what something you said means, which studstax command to use, what happened while they were away, where the work stands, what they have to decide, or how to ask for something. Answers only; it builds and changes nothing.
argument-hint: "[what is unclear, 'what happened', or what you want to do]"
---

# forge-help

Answer and stop. Nothing is built, changed or posted here. Talk like one person to another: short sentences, no term without its meaning, one example from their own game.

Question: $ARGUMENTS

| They want | Do |
|---|---|
| "What do you mean?" | Say your last point again, simpler and shorter. Give an example from their game. Do not defend it and do not add anything new |
| "What happened?", "where are we?" | [Catch up](#catch-up) |
| "How do I ask for this?" | Give one message they can send: what they want, what must stay the same, and how they will see that it worked. Do not send it for them |
| "Which command?" | The table below. One command, one reason, one example they can type |

## Which command

| To | Type |
|---|---|
| Build, change or fix anything in the game | Just say it, or `/forge-mode`. Rough words are fine |
| Let it work in rounds until something is good | "Keep going until ..." with what "good" means |
| Plan something large before building | `/forge-grill` |
| Say what you like or dislike, or show an example | Just say it, or `/forge-learn` with the link |
| See how the game fits together, or what still needs testing | `/forge-map`, then open `vault/map.canvas` in Obsidian |
| Find out why the work was hard, and make the next time easier | `/forge-learn retro` |
| Make a 3D model from a picture | Give the picture |
| Stop for today | `/forge-handoff`. Next time, type "continue" |
| Set up a game folder | `/forge-mode-arise` |
| Report a problem with studstax | `/forge-contribute` |

If another plugin has a command of the same name, put `studstax:` in front.

## Catch up

Read `HANDOFF.md`, `git status`, `git log` and the conversation since their last message. Check the facts; do not repeat old claims.

1. **One sentence first:** what waits for them, or that nothing does.
2. **What happened,** under 100 words: one line for each thing they asked for, and whether it is done, still open, failed, or not checked. Say what it changes in the game, not which files changed.
3. **What they have to decide.** For each: the choice, your recommendation with its reason, and what happens if they wait. Only what you cannot decide or do yourself. Never invent a question to fill the list.
