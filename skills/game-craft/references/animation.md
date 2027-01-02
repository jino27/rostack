# Animation

Read [the "Always" list in the ability effects guide](../../roblox-abilities/references/vfx.md) too. It holds the user's own rules, and the Roblox facts on markers, preloading and replication.

## Principles

1. **Anticipation.** The body prepares before it acts. It gives weight and warns others. Too little feels weightless, too much feels unresponsive.
   - Player moves: short, and the first frame must already change the pose so the press feels heard. Abilities still need a visible wind-up.
   - Enemy moves: longer, because the wind-up is the player's warning. Bigger damage, longer wind-up.
2. **Ease.** Motion speeds up and slows down. Choose the curve by cause: a fist accelerates into the hit and stops hard; a raised arm slows as it arrives. Equal speed looks robotic.
3. **Overlap and drag.** Parts never start or stop together. Hips and torso lead, limbs follow, then hands, hair and cloth.
4. **Follow-through.** After the action the mass keeps going, then settles. When a wind-up must be short, put the weight here. Let a new input cancel the last part so control returns early.
5. **Timing is weight.** Same distance in fewer frames is lighter and faster. Hold strong poses a little longer than real life so they can be read.
6. **Arcs.** Hands, feet and head travel on curves. Break an arc only at a hit or a sudden stop.
7. **Strong poses.** Block the key poses first, with no in-betweens: start, wind-up, contact, follow-through, end. Each must read as a black silhouette. Fix poses before polishing curves.
8. **Body mechanics.** Weight sits over the planted feet, or the body is falling. Power starts at the ground, goes through the hips, and reaches the hand last.
9. **Exaggerate evenly.** Push poses past reality, by the same amount across the whole game.
10. **Secondary action.** Breathing, a glance or a grip change adds life. Remove it if it competes with the main action.
11. **Stretch without scaling.** Extend limbs on take-off and compress on landing. Roblox rigs do this through posing.
12. **Blend and vary.** Many simple clips that blend well beat one perfect clip. Repeated idles and hits need variations.

## In Roblox

- R15 and R6 need separate animations. Ask which the game uses.
- Loops (idle, walk, run) start and end on the same pose, and the feet must not slide at the game's `WalkSpeed`.
- Priorities decide what wins when clips overlap: idle, then movement, then action.
- A published game plays only uploaded animations. Uploading asks first.

**What makes an attack look strong, with measured timing:** [attack animation](../../../vault/craft/attack-animation.md). **Why an animation is late, missing or half-strength:** [animation playback](../../../vault/engine/animation-playback.md).

## Check

- Each key pose reads as a silhouette from the player's camera.
- The wind-up can be pointed at on the film strip.
- The torso faces a clearly different way in the wind-up and at contact.
- No two body parts start and stop on the same frames through the whole move.
- No planted foot slides or sinks. No joint bends the wrong way.
- Left and right are not mirror copies, unless the move calls for it.
- The move joins idle and run without a pop, also when interrupted.

## Sources

Jonathan Cooper, [The 12 principles of animation in video games](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games); the user's feedback on `slam-pilot`.
