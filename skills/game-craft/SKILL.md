---
name: game-craft
description: Craft principles for making and judging game content on Roblox, covering animation, VFX, 3D models and characters, environments and lighting, level design, UI, sound, game feel, camera, combat and enemies, game design and onboarding, and economy. Use when creating, improving or critiquing any of these, or when something works but looks, sounds or feels wrong, stiff, generic, confusing or boring. Skip for pure code questions.
---

# Game craft

Each file holds the principles of one discipline, how they apply in Roblox, and checks that can fail. Read only the files the task needs, before making anything.

| Work on | Read |
|---|---|
| Character or object motion | [references/animation.md](references/animation.md) |
| Particles, impacts, auras, weather, magic | [references/vfx.md](references/vfx.md) |
| Props, weapons, characters, textures | [references/modeling.md](references/modeling.md) |
| How a place looks: kits, set dressing, light, mood | [references/environment.md](references/environment.md) |
| How a place plays: layout, routes, pacing | [references/level-design.md](references/level-design.md) |
| Menus, HUD, icons, text | [references/ui.md](references/ui.md) |
| Effects, ambience, music, mix | [references/sound.md](references/sound.md) |
| Controls and the response to input | [references/game-feel.md](references/game-feel.md) |
| Camera | [references/camera.md](references/camera.md) |
| Attacks, hits, enemies, bosses | [references/combat.md](references/combat.md) |
| Core loop, goals, difficulty, first session | [references/game-design.md](references/game-design.md) |
| Currency, prices, rewards, drop rates | [references/economy.md](references/economy.md) |

A player-triggered ability also needs the `roblox-abilities` skill. A model made from a picture also needs `studstax:image-to-3d`.

## Rules for every discipline

1. **Gameplay first.** When beauty and readability conflict, readability wins. Decide what the player must notice, and make that the strongest thing on screen or in the mix.
2. **One thing leads.** Every effect, screen, room and sound moment has one main element. The rest supports it.
3. **Big to small.** Settle shape, timing or layout in rough form first. Detail cannot rescue a weak base.
4. **Contrast carries meaning.** Loud needs quiet, fast needs slow, bright needs dark, tension needs rest.
5. **Scale to importance.** A basic action must look, sound and feel smaller than a rare one.
6. **Start from the intended feeling,** then choose the technique.
7. **Judge it where the player meets it:** in play, from the player's camera, at normal speed, on a small screen.
8. **Get references.** Name two or three, and say what each one is for. Learn the idea and make your own; never copy an asset.

These are conventions of the craft, not laws. Break one on purpose and say why. The user's taste and the game's own notes in `vault/` win over this skill. Numbers are starting points to tune, unless marked as a Roblox limit.

## Critique

1. Capture the real thing: a film strip for motion, screenshots for looks, a recording or the user's ears for sound.
2. Go through the "Check" list of the matching file, and the checks in the game's `vault/taste.md`. Report each broken check with where it shows. Leave out taste.
3. Fix the biggest fault, capture again.
4. When agents are available, let one in the role `critique`, which did not make the work, do step 2. Give it the captures and the check list, not your opinion.
5. The user decides on feel. Save their words with `studstax:forge-learn`.

What you cannot see or hear yourself is `PENDING_HUMAN`. Sound always is.
