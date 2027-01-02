# studstax

[![checks](https://github.com/jino27/studstax/actions/workflows/checks.yml/badge.svg)](https://github.com/jino27/studstax/actions/workflows/checks.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

*Say it like "stud-stacks": studs are what Roblox is measured in, and you stack a game one checked piece at a time.*

I'm [jino27](https://github.com/jino27), and I make Roblox games with Claude.

Claude builds fast, but it also guesses: what I meant, how Roblox works, and whether the thing it made is any good. Then I correct it, and next week it makes the same mistake again.

**Studstax is my answer.** It's a [Claude Code](https://claude.com/claude-code) plugin that makes Claude work on a Roblox game like a careful developer: understand first, build in small steps, check each one, and say honestly what was not tested.

**It asks before it guesses.** Type "slam kinda weak, make it hit harder". You get back what that can mean in *your* game, measured from your code, and a few questions to choose from. No file changes before you answer.

**It learns what you like.** When you say "more fluid" and "more lighting" before you're happy, it writes down what the first version missed. The next effect starts there, also in your next game.

**It keeps your work safe.** It asks before risky commands, and keeps maps and models you made in Studio out of Rojo's way.

It's built on **[pstack](https://github.com/cursor/plugins/tree/main/pstack)** by [Lauren Tan (poteto)](https://github.com/poteto), which does this for software teams. [What came from there](#built-on-pstack).

Fork it. Change it. Make it yours. Pull requests are welcome!

> **Status: early (0.3.0).** It was tried in real sessions, but only on Haiku and mostly without Roblox Studio. I can't show yet that it beats plain Claude Code. See [what is tested](#what-is-tested).

## Install

In Claude Code:

```bash
/plugin marketplace add jino27/studstax
/plugin install studstax@studstax
```

Claude Code leaves auto-update off for plugins like this one, so you stay on the version you installed. To turn it on, type `/plugin`, open the **Marketplaces** tab, select `studstax`, and choose **Enable auto-update**. To update once by hand:

```bash
claude plugin marketplace update studstax
claude plugin update studstax@studstax
```

If another plugin has a command of the same name, put `studstax:` in front: `/studstax:forge-mode`.

<details>
<summary>What you need</summary>

- Claude Code 2.1.295 or later
- [Node.js](https://nodejs.org) and Git
- Roblox Studio
- [Rokit](https://github.com/rojo-rbx/rokit), which installs the right versions of Rojo, Selene, StyLua, luau-lsp and Luau
- Optional: [Obsidian](https://obsidian.md) to look at your notes and the map, [Blender](https://www.blender.org) for 3D models

Built and tried on Windows. The automatic tests also pass on Mac and Linux, but nobody has built a game there with studstax yet.

</details>

<details>
<summary>What runs by itself on your computer</summary>

Three small scripts. One asks before risky commands, one shows your handoff when a session starts, and one reminds Claude which skill fits your message. They send nothing. More in [SECURITY.md](SECURITY.md).

</details>

## Get started

Open Claude Code in your game's folder. It can be empty. Then two steps:

1. Run [`/forge-mode-arise`](skills/forge-mode-arise/SKILL.md). It shows a plan, waits for your yes, and never replaces your files.
2. Say what you want to build, or type [`/forge-mode`](skills/forge-mode/SKILL.md) in front of it.

That's it. The other skills start by themselves when they fit. Lost? Ask [`/forge-help`](skills/forge-help/SKILL.md).

> **Before you connect Rojo:** in the starter project, Rojo controls the folders `Shared`, `Server` and `Client`, and **deletes anything in them that is not in your files**. Build maps and models somewhere else, such as `Content`.

## Usage

### Just use `/forge-mode`

It's the main command. Rough, dictated or misspelled is fine.

```
/forge-mode add a dash on Q, 16 studs, 1.5 second cooldown
```

```
/forge-mode when two people play, one persons slam sometimes does nothing. find out why first,
then fix it
```

When it starts, it:

1. reads where you stopped last time, checks that against the real files, and searches the notes.
2. explains what it understood, and asks when the result could clearly differ.
3. picks one of 18 workflows and follows it, with a check after each step. Skipped steps stay visible, with the reason.
4. reports what it changed, what has proof, and what still needs you or Studio.

<details>
<summary>The 18 workflows</summary>

| Workflow | For |
|---|---|
| [feature](skills/forge-mode/workflows/feature.md) | New or changed behavior |
| [bug](skills/forge-mode/workflows/bug.md) | Something is broken: make it happen, find the cause, then fix it |
| [performance](skills/forge-mode/workflows/performance.md) | Slow, laggy, or too much memory |
| [refactor](skills/forge-mode/workflows/refactor.md) | Same behavior, better structure |
| [research](skills/forge-mode/workflows/research.md) | A question, or comparing options |
| [prototype](skills/forge-mode/workflows/prototype.md) | A choice you have to see or feel |
| [design](skills/forge-mode/workflows/design.md) | A new game, mechanic, progression or balance |
| [animation](skills/forge-mode/workflows/animation.md) | How characters and objects move |
| [vfx](skills/forge-mode/workflows/vfx.md) | Visual effects |
| [model](skills/forge-mode/workflows/model.md) | Props, weapons, characters, textures |
| [map](skills/forge-mode/workflows/map.md) | Levels, areas, lighting |
| [ui](skills/forge-mode/workflows/ui.md) | Menus and HUD |
| [sound](skills/forge-mode/workflows/sound.md) | Sound and music |
| [saved-data](skills/forge-mode/workflows/saved-data.md) | Saving and loading players |
| [purchases](skills/forge-mode/workflows/purchases.md) | Passes, products, and shops with Robux |
| [playtest](skills/forge-mode/workflows/playtest.md) | Learning from players |
| [release](skills/forge-mode/workflows/release.md) | Going live, or updating |
| [until-good](skills/forge-mode/workflows/until-good.md) | "Keep going until it is good" |

</details>

## Skills

`/forge-mode` uses most of these for you. This is for when you want one directly:

```
/forge-map what would break if i change the slam radius?
```

```
/forge-learn retro
```

<details open>
<summary>All skills</summary>

| Skill | Use it when |
|---|---|
| [`/forge-mode`](skills/forge-mode/SKILL.md) | You want anything built, changed or fixed |
| [`/forge-mode-arise`](skills/forge-mode-arise/SKILL.md) | You set up a game folder. Also sets up Obsidian, and which model each helper uses |
| [`/forge-grill`](skills/forge-grill/SKILL.md) | You have a large idea and want the open questions settled first, written down as a spec |
| [`/forge-learn`](skills/forge-learn/SKILL.md) | You like or dislike something, or have a video or link to learn from. `retro` finds out why a session was hard, and `refresh` corrects notes when Roblox changes its docs |
| [`/forge-map`](skills/forge-map/SKILL.md) | You want to see your whole game: each feature, what it shares with others, and what was never tested |
| [`/forge-help`](skills/forge-help/SKILL.md) | You don't understand an answer, were away, or don't know which command fits |
| [`/forge-handoff`](skills/forge-handoff/SKILL.md) | You stop for today. Next time, type "continue" |
| [`/forge-contribute`](skills/forge-contribute/SKILL.md) | studstax did something wrong, or you have a lesson to share. Shows you everything before it posts |
| [`image-to-3d`](skills/image-to-3d/SKILL.md) | You have a picture and want a 3D model |
| [`game-craft`](skills/game-craft/SKILL.md) | Something is judged by eye, ear or feel. Principles of 12 disciplines, from animation to economy |
| [`roblox-abilities`](skills/roblox-abilities/SKILL.md) | You make an attack, dash or similar move that must be fair and feel good |

</details>

### The map

[`/forge-map`](skills/forge-map/SKILL.md) reads your code and draws your game for Obsidian. Green was tested, yellow changed since its test, red was never tested. Purple is shared, so a change there reaches every feature connected to it.

![A map of a sample game with five features. Coins and Shop share saved data, Dash and Slam share the camera shake](docs/images/map.png)

### Examples

<details>
<summary>All the examples</summary>

```
feature:       add a dash on Q, 16 studs, 1.5 second cooldown
rough idea:    slam kinda weak make it hit harder idk
bug:           sometimes the slam does nothing. find out why first, then fix it
performance:   the game lags when 20 zombies spawn. measure it first
balance:       players get rich too fast. look at the economy
model:         make this into a model  (with a picture)
rounds:        keep going until the explosion looks good. good means: layered, lit, under 0.6 s
plan:          /forge-grill a boss fight for 4 players
opinion:       the dust looks cheap, 6 out of 10
steering:      make it more fluid, and add more lighting to it
done:          perfect, love it
learn:         /forge-learn https://youtu.be/...  i like how this slam feels
retro:         /forge-learn retro
map:           show me a map of my game
what breaks:   what would break if i change the slam radius?
catch up:      ok so where are we now, what do i have to do?
plain words:   wait what do you mean? explain it simpler
stop, resume:  /forge-handoff   and next time:   continue
```

</details>

## The reviewer

[`forge-reviewer`](agents/forge-reviewer.md) reads finished changes to networking, saved data and purchases in a conversation of its own. It can't edit anything. It looks for bugs and ways to cheat, and calculates every formula instead of trusting it. Each finding is reproduced before it is fixed.

## The notes

studstax brings a [vault](vault/index.md) of short, linked notes about Roblox: the engine, effects, building and tools. Claude searches it before it explains something, because a guess about Roblox sounds just as sure as a fact. Each line says how it is known: Roblox's docs, a test, a video that was studied, or someone's word.

Your game gets a vault of its own, for your taste, your lessons and your map. They are plain text files in your folder.

## Principles

<details>
<summary>All seven</summary>

1. The smallest change that meets the goal, in small steps, each one checked.
2. Check the real thing. "Inconclusive" is not a pass.
3. Find the cause before fixing. After two failed fixes, test the assumption they shared.
4. The server decides outcomes. Treat everything a client sends as a guess.
5. Every file and Studio object has one owner: Rojo owns the code folders, Studio owns the rest.
6. A mistake made twice becomes a check, not another reminder.
7. The game's own rules win over general advice.

</details>

## Why does it ask so many questions?

Because I know things that Claude can't: how my game should feel. One answer before the work is cheaper than three corrections after it. A clear request is built without questions, with the small choices listed at the end. In a hurry? Answer "you decide".

## Make it yours

- **Your taste:** `vault/taste.md` in each game, and `~/.studstax/taste.md` for all your games. Say what you like, or edit them yourself.
- **Your models:** `.claude/rules/studstax-models.md` in your game says which model and effort each helper uses. `/forge-mode-arise` asks you once.
- **Your rules:** what you write in your game's `CLAUDE.md` wins over studstax.

## What is tested

| Area | State |
|---|---|
| Setup, guard, checks, note search, map and session scripts | Automatic tests pass on Windows, Mac and Linux |
| Studio content survives a Rojo sync | Passed in Studio |
| A ground slam built with studstax's rules | Server checks, effect timing and two-player damage passed in Studio. Its feel is still open |
| The commands with a real model | Tried on Haiku, without Studio: [results](docs/research/06-live-evaluation.md) |
| `game-craft`, and most workflows | Researched and written. Feature, bug, VFX and sound were used in live tests, the rest was not |
| Notes marked `[reported]` | Other people's claims, not checked |
| Better than plain Claude Code | Not measured |

You can help without writing code: pick an [open test](docs/testing.md), try it, and send the result with `/forge-contribute`. A failure is as useful as a pass. Everything else is in [CONTRIBUTING.md](CONTRIBUTING.md), with a [code of conduct](CODE_OF_CONDUCT.md). Security problems go in a [private report](SECURITY.md).

## Built on pstack

studstax would not exist without [pstack](https://github.com/cursor/plugins/tree/main/pstack). If you build software other than Roblox games, use pstack. It is a separate project and does not endorse this one.

| From pstack | In studstax |
|---|---|
| `poteto-mode` and its playbooks | `/forge-mode` and its workflows |
| Steps go on a list first, and skipped ones stay visible | The same rule |
| Name a principle only when you opened it, and say what it changed | The same rule |
| `interrogate` | `forge-reviewer` |
| `correct`, `reflect` | `/forge-learn` |
| `hillclimb`, `arena`, `blast-radius` | "Keep going until it is good", independent versions, and the check for risky changes |
| `ketchup`, `bro`, `poteto-help` | `/forge-help` |

New here is the Roblox part: Studio and Rojo safety, the game workflows, the craft guides, the notes and the map. One thing is different on purpose: pstack decides and lets you correct it, studstax asks first. The [full comparison](docs/research/07-pstack-flow.md) has the details.

**Also thanks to** [graphify](https://github.com/Graphify-Labs/graphify) for the idea behind the map, [Matt Pocock](https://github.com/mattpocock/skills) for `retro`, [roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith) for the questions about taste, and [Roblox's documentation](https://github.com/Roblox/creator-docs). Every source and adapted file is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[MIT](LICENSE). Parts and facts from other projects keep their own terms. studstax is not made or endorsed by Roblox or Anthropic.
