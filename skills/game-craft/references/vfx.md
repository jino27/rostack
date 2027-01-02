# Visual effects

For an attack or ability, read [the ability effects guide](../../roblox-abilities/references/vfx.md) as well. It has tested Roblox behavior, timings and the user's rules.

## Principles

1. **Say what it communicates** before choosing how it looks: where, how big, how dangerous, whose, and when it ends.
2. **Three stages.** Anticipation is small and warns. Climax is brief, with the most elements and contrast. Dissipation is quiet, low contrast, and gone before it distracts. Spend the brightness on the climax only.
   Right before the climax, let the gathering vanish for 0.05 to 0.15 s. The gap makes the burst feel larger.
3. **Primary and secondary.** The primary shape shows the real area or path: clear edge, strong value, high opacity. Secondary parts (embers, mist) are dimmer, softer and never compete.
4. **Value before color.** It must read in grayscale. Keep most of it in the middle range and save the near-white for the instant of impact.
5. **Color has a job.** One dominant hue and a small accent. Keep a fixed meaning for each color in the game, such as enemy danger or healing. Never rely on color alone.
6. **Shape language.** Sharp and angular reads as dangerous, round as safe or soft. Choose shapes from the theme: what would this material do?
7. **Motion has a direction.** Lead the eye from cause to result. The leading edge of a moving effect is its brightest, sharpest part. Nothing moves at equal speed.
8. **Scale to power.** Put the game's effects in tiers. A basic hit must not look like an ultimate.
9. **Silhouettes survive.** Players and threats stay visible through the effect.
10. **If it feels long, it is too long.** Except for marks left on the world, which may stay quietly.

## Effects that are not attacks

| Kind | Aim |
|---|---|
| Ambient (dust, fireflies, steam) | Felt more than seen. Slow, sparse, low contrast, irregular |
| Loop (portal, aura, fire) | No visible restart. Layer two or three loops of different lengths |
| Pickup or reward | Short, bright, rises or moves toward the player |
| Interaction hint | One repeated gentle motion. Stops once used |
| Weather | Follows the camera. Must not hide threats or text |

## In Roblox

- Tools: `ParticleEmitter`, `Beam`, `Trail`, `Attachment`, `Highlight`, lights, `PostEffect`s, meshes and parts. Combine particles with real geometry; particles alone look flat.
- Effects run on clients. The server sends what happened, not the particles.
- Large, overlapping, half-transparent particles are the usual cost, because each layer is drawn again. Use fewer and better ones.
- Keep lights few, short-lived and without shadows.
- Full-screen flashes and shake follow Reduced Motion. Avoid fast repeated flashing.

**Recipes and measured values:** [impacts](../../../vault/craft/impact-effects.md), [layers and color](../../../vault/craft/effect-layers-and-color.md), [projectiles, slashes, beams](../../../vault/craft/projectiles-slashes-beams.md), [limits of particles](../../../vault/engine/particles-and-highlights.md).

## Check

- At normal speed, a viewer can say what happened and where it was dangerous.
- The visible edge matches the real radius.
- It reads in grayscale, in daylight and at night, and with four of them at once.
- Anticipation, climax and dissipation can each be pointed at, and a near-empty moment comes right before the climax.
- Each stage has shapes of its own. A loop swells, breaks and rests instead of flickering.
- Nothing is left after ten uses.

## Sources

[League of Legends VFX style guide, as summarized by VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips) (the original file could not be opened); 80 Level, [VFX staples: shape, color and motion](https://80.lv/articles/vfx-staples-shape-color-and-motion/); Roblox, [Improve performance](https://create.roblox.com/docs/performance-optimization/improve).
