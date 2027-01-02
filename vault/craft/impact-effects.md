---
id: impact-effects
type: pattern
status: active
domain: vfx
tags: [slam, explosion, hit, impact, flash, crater, debris, smoke, residue, ground]
aliases: ["Impacts: slams, hits and explosions"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["videos 1, 2, 3, 4, 11, 12, 14", "Frxctured/roblox-vfxmith", "RoDesignerAI/roblox-skills", "adnvli/vfxskill", "slam-pilot"]
related: ["[[effect-layers-and-color]]", "[[hit-feedback]]", "[[particles-and-highlights]]"]
---

# Impacts: slams, hits and explosions

What repeated across this project's video study and the measured references.

## The five beats

Four effects by three artists, measured frame by frame, follow nearly the same order. All `[watched]`.

| Beat | Frigid Rush (3) | Fire burst (11) | Greatsword (14) | Black Flash (12) |
|---|---|---|---|---|
| 1. Gather | A white glint jumps between four places, 0.35 s | Flame, then a ring of wisps pulled in, 0.3 s | White dot, 0.1 s | Body only, 0.5 s |
| 2. **Almost nothing** | No effect for one sample, then a last glint. Its other slam has a nearly empty contact frame | 0.15 s, faint smoke only | | The body alone |
| 3. Flash | Fills two thirds of the screen, 0.1 s | Ring and white core, 0.15 s | 0.2 s | Fills the picture, 0.2 s |
| 4. New shapes | Ground pattern, pillar, flying bits, 0.4 s | Upright bars, turning ring, 0.5 s | Torn flames, 0.1 s | Red scribbles and white arcs, 0.2 s |
| 5. What stays | Thin ring, then sparkles, 0.9 s | Glowing cracks over 1 s, dark cracks longer | Held pose | Thrown target, held pose |

- **Try beat 2 first when an effect feels flat.** The eye rests, so the flash should hit harder. Leave 0.05 to 0.15 s with the gathering gone and nothing new yet. Seen clearly in two of the four, and not tested in our own game. [watched]
- **Each beat has other shapes,** not the last ones fading. [watched]
- **A huge flash may hide everything, because it lasts only 0.1 to 0.2 s.** Reduced Motion needs a small version. [watched]
- **A long climax pulses.** Chromatic Opus stays loud for about 1.1 s by sending a new ring, star or beam every 0.1 to 0.2 s, at two heights. Nothing simply stays on. [watched]
- **Bright parts last about 0.6 s, dark cracks 2 s and more** (Wind Moveset). [watched]
- **A strong move can break something the player thought was solid.** In video 1 each punch leaves more cracks in the air, and only then does the scene fall apart. Show the damage growing before the break. [watched]

## The same scene, plain and rich

Video 17 shows a shark attack twice, with the same camera and movement. What the rich version adds, all `[watched]`:

| Layer | Plain | Rich |
|---|---|---|
| Surface | Flat gray | Dark plates with glowing gaps |
| Ground | Untouched | Slabs lift along the fin's path, then glowing cracks spread **before** the attack |
| Sky and light | Same blue all the time | Changes by stage: blue, dark at 2.3 s, red with sparks at 6 s, fire behind the creature at 6.7 s |
| Air | Empty | Debris, sparks, dust at every contact |
| Character | White | Still plain white, so it stays readable |

- **The world reacts first, the creature second.** The ground and sky tell the player that something is coming. [watched]
- **Use it for a boss entrance or an ultimate,** not for a normal hit. [watched]
- It advertises a skill. Surface detail changes between shots, so the rich half may have been drawn over by a video AI. Copy the order of events, not the quality as a promise. [watched]

## Details

- **Flash, body, marks last about 1 : 4 : 10.** A flash of 0.05 to 0.1 s, a bright body of about 0.3 s, then marks that stay 0.6 to 1.5 s longer. [reported]
- **The flash is replaced, not faded out.** The next layers take its place in one frame. [reported]
- **Touch the ground.** Use a pool of light, dark cracks, a thin ring, or dust. This layer usually ends last. [reported]
- **Go up as well.** Every large impact in the videos has something tall: a pillar, bars, spikes or thrown rocks. [watched] A flat ring seen from the player's low camera is only a line. Add rising rocks, smoke or spikes. [reported]
- **End by breaking up.** Thin the ring, split the shape, let pieces remain. Fade evenly only for soft smoke and glow. [reported]
- **Match the weapon.** Sharp: thin straight streaks in one direction. Blunt: a round, ragged ring. [reported]
- **Size for the distance it is seen from.** A hit 50 studs away needs to be much larger than a charge near the camera. [reported]
- **The ring ends at the true damage radius.** [tested]

## A floor that breaks without a hole

1. Lay thin slabs just above the floor, in the floor's own color and material. Flat, they cannot be seen.
2. Put a dark disc under them, so the gaps read as cracks.
3. Small slabs in the middle lean inward, the ones around them lift their inner edge, the outer ones barely tip.
4. Raise them within about 0.04 s with an overshoot, later with distance; hold; lay them flat again.

Uneven pieces and narrow gaps, or it looks like a football. Flat floors only. [reported]

## Smoke that keeps its place

Few large puffs, each thrown out and stopped within about 0.2 s. After that only the flipbook changes: holes open and it ends as curls. Near-black smoke stacks into one black lump, so use middle greys. [reported]
