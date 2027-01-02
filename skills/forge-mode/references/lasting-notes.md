# Lasting notes

The game's `vault/` keeps what outlives this task: a cause that was hard to find, a tested engine fact, a pattern worth repeating, the user's words about feel. Skip what the code already shows. Secrets never go there.

- One subject per note, short. Update the note that covers it before making a new one.
- Copy the fields at the top from a note in `${CLAUDE_PLUGIN_ROOT}/vault/engine/`. Say how each fact is known: `[docs]`, `[tested]`, `[watched]`, `[reported]` or `[user]`. Tags have no spaces.
- Link related notes as `[[note-name]]`, and add one line to `vault/index.md`. New words go in `vault/GLOSSARY.md`.
- A note that is no longer true gets `status: deprecated` and a link to its replacement, and moves to `vault/_archive/`. Deleting asks first. When the vault is open in Obsidian, move and rename with its `obsidian` command, if there is one, so that links follow. Its errors start with `Error:` and still exit 0. Obsidian is never required.
- Then run `node "${CLAUDE_PLUGIN_ROOT}/scripts/vault.mjs" --check --game <game folder>`, and report which notes were added or changed.

Never write to studstax's own vault from a game: an update can replace it.
