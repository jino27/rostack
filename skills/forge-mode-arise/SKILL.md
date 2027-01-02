---
name: forge-mode-arise
description: Sets up a new or existing Roblox game folder for studstax without changing files that are already there.
argument-hint: "[game folder, if not this one]"
disable-model-invocation: true
---

# forge-mode-arise

Prepare one game folder. Running this again is safe: the script only creates files that are missing.

Folder: $ARGUMENTS (this folder, if empty)

## 1. Show the plan

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/arise.mjs" "<game folder>"
```

This changes nothing. Tell the user in plain language what the folder is, what would be created, and what stays as it is.

Stop and ask first when:

- The folder holds several games, or is part of a larger Git repository.
- It has scripts but no `*.project.json`. Ask whether Studio's Script Sync, or another tool, already syncs them. Two tools must not write the same scripts.
- It has a place file but no code. Scripts inside that place are not in files yet. Leave `servePlaceIds` at its stand-in until the user decides what happens to them.

If there is nothing to create, say so and go to step 3.

## 2. Create

After a clear yes to that plan, run the same command with `--apply`. Report what it created and anything it could not.

Then settle **which model and effort each subagent uses** with [references/models.md](references/models.md). It is one question.

## 3. Offer what is missing

Skip what is already in place. Each of these needs its own yes, just before you do it:

1. **Safety rules** the script says `.claude/settings.json` lacks. Show the exact lines, then add only those and keep every existing rule. Without them, risky Studio and Rojo actions may not ask first.
2. **Ignore lines** missing from `.gitignore`. Add them at the end.
3. **Git**, if there is none: `git init`. Without Git, edits cannot be undone.
4. **Tools:** run `rokit install` in the game folder when `check.mjs` reports one missing. If Rokit itself is missing, point to https://github.com/rojo-rbx/rokit and let the user install it.
5. **Roblox type definitions:** `check.mjs` prints the address. Save the file as `types/roblox.d.luau`.
6. **Studio plugin:** `~/.rokit/bin/rojo plugin install`, run in the game folder. First look in Roblox's `Plugins` folder for an older `Rojo.rbxm`. Both would load, so ask where to move it, and never delete it. Studio must restart afterwards.

7. **Obsidian,** to read the vault as linked notes. It is optional: Claude reads the same files without it.
   - "Not found" in the script's list: ask, then `winget install --id Obsidian.Obsidian -e` on Windows, or point to https://obsidian.md/download.
   - The user opens the vault once: in Obsidian **Manage vaults → Open folder as vault**, then `<game folder>/vault`. Give the full path. Choose the `vault` folder, not the game folder, or Obsidian also indexes tools and place files.
   - The script made a small `.obsidian` folder: links in `[[ ]]` form that follow renamed notes, pictures saved in `references/`, a colored graph, no community plugins. It is personal, and Git ignores it. Where one existed, it was left alone.
   - Show them `index`, the graph, and `notes.base`, whose "Results" table shows whether first tries are getting better.
   - Optional: **Settings → General → Command line interface**, so that Claude can rename notes without breaking links.
8. **Blender,** only if the game will have custom models. Ask, then `winget install --id BlenderFoundation.Blender -e`, or https://www.blender.org/download.
9. **Studio's connection:** in Studio's Assistant settings turn on **Enable Studio as MCP server** and **Quick connect**, with permissions on Safe. The user does this. Without it, Studio checks stay manual.

For a folder that already had code, the script lists tool files it did not add. Explain what each one is for and let the user choose. Keep the game's own layout and tools.

## 4. Check

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/check.mjs" "<game folder>"
```

Report each line as it is. A tool the user chose not to install is "not checked", not a pass. In a game that already had code, failures may be older than this setup: report them and do not fix them here.

## 5. Finish

- Give the Studio steps that remain as `PENDING_STUDIO`: save the game to Roblox so it has a place id, put that id in `servePlaceIds`, start `~/.rokit/bin/rojo serve`, then connect in Studio. On connecting, Rojo deletes anything in its code folders that is not in the files, so the user should check those folders first.
- If `HANDOFF.md` was created now, put the setup's state and next step in it. If it was already there, leave it.
- List in one short table what is ready and what is not: code tools, Git, Studio, Obsidian, Blender, models per role.
- Tell the user they can now type `/forge-mode` and describe the first thing to build.
