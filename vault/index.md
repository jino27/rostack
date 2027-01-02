# Vault

What studstax knows about building Roblox games. Open this folder in Obsidian, or search it:

```
node scripts/vault.mjs "slam looks generic"
```

As a table: [[notes.base]]. As a map: [[making-an-attack.canvas]]. Words: [[GLOSSARY]]. Where everything came from: [[source-registry]].

> [!warning] How far to trust a line
> A mark says how a fact is known. `[reported]` is only a lead.

| Mark | Means |
|---|---|
| `[docs]` | In Roblox's own docs, read at commit `5ed90bf` (2027-01-01) |
| `[tested]` | Seen in `slam-pilot` in Studio |
| `[watched]` | Seen frame by frame in the master prompt's videos. True of that effect; a good start, not a rule |
| `[reported]` | Another project's claim or measurement. Not checked here. Test it before relying on it |
| `[shared]` | Tried by someone outside the project, with proof linked. Not repeated here |
| `[user]` | The user's own rule |

Is a `[docs]` line still true? `node scripts/docs-changed.mjs` names every note whose Roblox page has changed since it was checked. `/forge-learn refresh` corrects them.

## Engine

- [[remotes-and-trust]]: what clients can fake, and how messages get lost
- [[data-stores]]: saving without losing or copying progress
- [[purchases]]: receipts, passes, trials and random items
- [[streaming]]: parts that are not on the player's device
- [[characters-and-joints]]: R15 joints, ragdolls, knockback
- [[animation-playback]]: who sees an animation, markers, priorities
- [[physics-and-ownership]]: who controls a part, rays, debris
- [[pathfinding-and-npcs]]: enemies that walk, think and do not get stuck
- [[input]]: keyboard, gamepad and touch
- [[performance-costs]]: what makes a game slow
- [[particles-and-highlights]]: limits and blending of effects
- [[deprecated-apis]]: old calls and their replacements
- [[testing-limits]]: what a Studio test proves
- [[publishing]]: saving, publishing, old servers

## Craft

- [[impact-effects]]: the five beats; slams, hits, explosions, breaking floors, smoke
- [[effect-layers-and-color]]: why effects look generic, and what to add
- [[projectiles-slashes-beams]]: recipes for moving and held effects
- [[attack-animation]]: why one punch looks strong and another weak
- [[walk-cycle]]: a loop that bounces and does not jump
- [[hit-feedback]]: freeze, shake, flash, and the rhythm of a fight
- [[parry-combat]]: one color, one meaning
- [[wall-running]]: settings for a movement ability
- [[stylized-props-and-trees]]: blades, leaves, rocks
- [[building-in-studio]]: maps and objects from parts

## Tools

- [[studio-connection]]: working through Studio's MCP connection
- [[blender-to-roblox]]: checking an exported model
- [[image-to-3d]]: from a picture to a model, and what each way costs

## Decisions

- [[ADR-0001-small-searchable-vault]]: how this vault works

Earlier decisions are in `docs/architecture.md`.
