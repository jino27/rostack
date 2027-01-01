---
name: forge-handoff
description: Writes HANDOFF.md so a fresh session can continue Roblox work without asking what is already known. Use after a finished milestone or major decision, when blocked, before pausing or switching sessions, or when asked for a handoff. To continue work from an existing handoff, use forge-mode instead.
argument-hint: "[anything the next session must know]"
---

# forge-handoff

Write `HANDOFF.md` in the game folder for a reader who has never seen this conversation.

From the user: $ARGUMENTS

## Steps

1. **Read what is there.** Open `HANDOFF.md`. Keep every entry that is still true, including ones from other sessions.
2. **Check it.** Compare each claim you will write with its source: files, `git status`, `git log`, saved evidence. Correct or remove what is wrong, and tell the user which entries those were. A claim you cannot check goes under **Unverified**.
3. **Stop what you started.** End your own playtests and background commands, or record that they are still running. Leave the user's alone. List unsaved Studio work; the user saves the place.
4. **Write the six sections** below, replacing old text instead of adding to it.
5. **Read it as a stranger.** Could someone start the next step from this file and the repository alone? Would they ask anything you already know? Fix that, then tell the user the next step and what is still unverified.

## Sections

1. **Goal and status:** the goal, its done-checks, the workflow in use, and how far it got with evidence.
2. **Completed and verified:** what was done, with the exact check and its result. Link saved evidence.
3. **Key decisions:** one line each with the reason, including what the user said no to. Link the note in `vault/` when there is one.
4. **Active context:** files touched, branch and commit, place id, sync state, unsaved Studio work, limits set by the user, blockers, and failed attempts worth not repeating.
5. **Unverified:** everything marked `PENDING_STUDIO`, `PENDING_HUMAN` or `UNVERIFIED`, each with the step that would settle it.
6. **Exact next step:** one command or instruction that can be followed as written. If it needs the user's approval, say so.

## Rules

- Stay under 6,000 characters. The session-start hook cuts the file at 8,000, and the next step is at the end. Move finished detail to `vault/` or the evidence folder and link it.
- Use full dates, and paths from the game folder. "Today" and "the file above" mean nothing later.
- Leave out keys, tokens, passwords and personal data. Name where a secret is kept, never its value.
- An approval given in this conversation covers that action only. Record it as history, not as permission.
- Writing the handoff does not include committing it. Commit when the user asks.
