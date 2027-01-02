---
name: forge-map
description: Draws and updates a map of the game, from its code into the Obsidian vault - every feature, how to reach it, what proves it works, and what it shares with others. Use when the user wants to see, map or get an overview of the game or its features, asks what is connected to what, what a change affects or what still has to be tested, or wants the map updated. Skip for a question about one line of code.
argument-hint: "[nothing to update the map, or a question such as 'what uses the slam radius?']"
---

# forge-map

Request: $ARGUMENTS

The script reads the code, so it is fast, costs nothing and invents nothing. Ask it before reading many files.

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/map.mjs" <command> --game <game folder>
```

| To | Command |
|---|---|
| Print everything: features, shared pieces, loose ends | no command |
| Answer a question about the game | `query "<question>"` |
| Know one file, setting, remote or key, with every connection | `explain <name>` |
| Know how one thing reaches another | `path <a> <b>` |
| Know which features a change can reach | `affected [<file>...]`, without files: everything Git shows as changed |
| Write the map into the vault | `update` |
| Keep it up to date while working | `watch`, in the background |
| Record that a feature was tested | `tested <feature>` |

Answer a question from the output, in the user's words, with file and line. `(guess)` in the output is a guess: say so, or check it.

## Showing or updating the map

"Show me a map" means all five steps, without asking first: the map only adds notes.

1. Run `update`. It writes `vault/map.md`, `vault/map.canvas` and one note for each feature. What people wrote or moved stays.
2. **Fill in the new notes now,** do not offer it: every line that starts with `- ?`. The script knows the code; the note holds what code does not say: what the player sees, how to reach it on keyboard, gamepad and touch, what proves that it works and on which side, and what must not happen. Take it from the code, the handoff and the results. What you cannot know stays a `?`. Ask about those together, once.
3. If `vault/index.md` does not link `[[map]]`, add the line.
4. **Loose ends are leads,** not bugs. Check each in the code before you call it one.
5. Say what is new, what was never tested or changed since its test, and how to look at it: open `vault/map.canvas` in Obsidian. Obsidian is not required.

Run `tested` only after the checks in the note really ran on the code as it is now. The note then turns to "changed" by itself when the code does.

It does not see names that are built while the game runs, or what exists only in Studio.
