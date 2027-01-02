# rostack

A [Claude Code](https://claude.com/claude-code) plugin for building Roblox games in small, checked steps. It asks before risky actions, protects work made in Roblox Studio, and separates what was tested from what was not. It is meant for both beginners and experienced developers.

> **Status: early (0.1.0).** The scripts are tested, and the main commands were tried in real sessions on Haiku, without Roblox Studio. Nothing shows yet that rostack does better than plain Claude Code. See [What is tested](#what-is-tested).

## Commands

| Command | What it does |
|---|---|
| `/forge-mode-arise` | Sets up a new or existing game folder. It adds only missing files and never replaces yours. It also sets up Obsidian for the notes, and asks which model and effort each subagent should use. |
| `/forge-mode` | Does one piece of game work in small steps, with a check after each one. Rough or dictated wording is fine: it first explains in depth what it understood, and asks a few questions when the result could differ. This is the main command. It has 18 workflows: feature, bug, performance, refactor, research, prototype, design, animation, VFX, 3D model, map, UI, sound, saved data, purchases, playtest, release, and "keep going until it is good". |
| `/forge-grill` | Settles a larger unclear design with a few questions at a time, and writes it down as a spec. |
| `image-to-3d` | Turns a picture into a 3D model. Picks the best way (Blender, Roblox's own generator or an outside one) and compares the result with your picture. Starts by itself when you give a picture and want a model. |
| `/forge-learn` | Learns your taste. Give your opinion on a result, or share a video or link you like, and it finds the cause and saves a rule that the next task reads first. When you had to correct something several times before you liked it, it saves what the first version missed. `/forge-learn retro` looks back on a session: it reads the log for what failed, was searched for too long or had to be said twice, and proposes at most five repairs for you to choose from. `/forge-learn refresh` corrects notes when Roblox changes its docs. |
| `/forge-map` | Draws a map of your game from its code: every feature, what it shares with others, how to reach it, what proves it works, and whether it changed since it was last tested. Look at it in Obsidian (`vault/map.canvas`), or ask it questions such as "what uses the slam radius?". Inspired by [graphify](https://github.com/Graphify-Labs/graphify). |
| `/forge-help` | Explains in plain words: what something meant, what happened while you were away, what you have to decide, or which command to use. It changes nothing. |
| `/forge-contribute` | Reports a rostack problem, sends a test result, shares a lesson or opens a pull request on GitHub. It collects proof, looks for private data, and shows you everything before posting. |
| `/forge-handoff` | Saves the current state to `HANDOFF.md` so a new session can continue. |

Claude can also start every command except `/forge-mode-arise` by itself when a request fits. If another plugin uses the same name, type the full one, such as `/rostack:forge-mode`.

It also includes:

- **`roblox-abilities`**: a guide Claude uses for attacks, dashes and similar moves. It covers server checks, hit detection, animation, effects and camera shake.
- **`game-craft`**: the principles of animation, VFX, 3D models, environments and lighting, level design, UI, sound, game feel, camera, combat, game design and economy. Each has Roblox notes, a check list and its sources.
- **A vault**: short, linked notes about Roblox's engine, effects, building and tools, made for [Obsidian](https://obsidian.md), with a table of all notes and a map for building an attack. Claude searches it before larger work, and each line says whether it comes from Roblox's docs, from a test, from watching a video closely, or from someone else. Start at [`vault/index.md`](vault/index.md). Every game gets a vault of its own.
- **`forge-reviewer`**: a read-only reviewer that looks for bugs and ways to cheat.
- **A guard**: asks before risky shell commands and Studio scripts, such as uploading a place. It prevents accidents but is not a security boundary.

## Requirements

- Claude Code 2.1.295 or later
- [Node.js](https://nodejs.org), for the guard and the check script
- Git
- [Rokit](https://github.com/rojo-rbx/rokit), which installs the pinned versions of Rojo, Selene, StyLua, luau-lsp and Luau
- Roblox Studio

Built and tried on Windows. The automatic tests also pass on Mac and Linux, but nobody has built a game there with rostack yet.

## Getting started

1. Download rostack:

   ```
   git clone https://github.com/jino27/rostack.git
   ```

2. Open a terminal in your game's folder, which can be empty, and start Claude Code with the plugin:

   ```
   claude --plugin-dir <path to rostack>
   ```

   Use the same option each time you work on the game.

3. Type `/forge-mode-arise`. It shows a plan and waits for your yes. It asks separately before setting up Git or installing anything.

4. Say what you want to build:

   ```
   /forge-mode Add a dash with a 3 second cooldown
   ```

To check a game yourself, run this from its folder. It covers formatting, linting, types, tests and the Rojo build:

```
node <path to rostack>/scripts/check.mjs .
```

## Keep Studio work safe

With the starter project, Rojo controls three folders: `Shared`, `Server` and `Client`. **When Rojo connects, it deletes anything in them that is not in your files.** Build maps and models somewhere else, such as `Content`.

## What is tested

| Area | State |
|---|---|
| Setup, guard, check, vault search and map scripts | Automated tests pass |
| Studio content survives a Rojo sync | Passed in Studio |
| A ground slam built with rostack's rules | Server checks, effect timing and two-player damage passed in Studio. Its feel and the real Reduced Motion setting are still open |
| The commands with a real model | Partly tested on Haiku, without Studio: see [`docs/testing.md`](docs/testing.md) |
| The vault's `[reported]` lines | Other projects' claims, not checked |
| The `game-craft` principles and the other workflows | Feature, bug, VFX and sound were opened in live tests. The rest is researched and written, not tried |
| Better than plain Claude Code | Not measured. The evaluation is ready in [`evals/`](evals/README.md) but has not been run |

The open tests, and how to run one, are in [`docs/testing.md`](docs/testing.md).

## Help rostack

Try an open test, report a problem, share a lesson or send a fix: see [`CONTRIBUTING.md`](CONTRIBUTING.md). No code needed.

## Working on rostack

- [`docs/architecture.md`](docs/architecture.md): the design and the reasons for it
- [`HANDOFF.md`](HANDOFF.md): current state and next step
- [`CLAUDE.md`](CLAUDE.md): which checks to run after a change

Quick checks:

```
node --test "scripts/*.test.mjs"
claude plugin validate .
```

## Credits and license

Parts of rostack are adapted from [pstack](https://github.com/cursor/plugins) by Lauren Tan, under the MIT License. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

rostack is under the [MIT License](LICENSE). Parts and facts from other projects keep their own terms, listed in the notices.
