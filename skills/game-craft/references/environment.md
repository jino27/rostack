# Environment and lighting

How a place looks. For how it plays, read [level-design.md](level-design.md) first: layout comes before art.

## Building the place

1. **Decide the feeling and the story** in one sentence. What happened here, and who was here last?
2. **Block out with plain parts** at true scale. Walk it with a real character. Dress it only after the layout is approved.
3. **Three depths.** Foreground frames, middle ground plays, background gives place and distance. One landmark per area, visible from far away.
4. **Build from a kit.** Few pieces that snap to one grid, with pivots in the same place on every piece. Test the pieces together before making more.
5. **Hide the repetition** with rotation, scale, color, trim pieces and a few unique props, not with more kit pieces.
6. **Cluster props.** Group by story in uneven numbers, large with small, and leave empty space between groups. Even scatter looks random.
7. **Detail where players look and stop.** Keep fighting and running areas clean.
8. **Limited palette.** One main hue, one support, one accent. Keep the surroundings less saturated than players, pickups and threats.
9. **Edges sell it.** Hide where objects meet the ground with dirt, grass, rubble or trim.

## Lighting

1. **Function first.** Players can always make out edges and depth of anything they must use, unless darkness is the mechanic.
2. **One key light** sets direction and mood, usually the sun. Fill keeps shadows readable. A rim or a brighter background separates characters from the scene.
3. **Light the way.** The eye goes to the brightest, most contrasting spot. Put the exit or the goal there, and nothing unimportant.
4. **Warm against cool** gives depth, such as warm windows in blue dusk.
5. **Every light has a visible source.**
6. **Mood:** low contrast and bright feels safe, high contrast and dark feels tense. Change it between areas so each is remembered.
7. **Fog and atmosphere** separate the depths and hide the edge of the world.
8. **Set the light before the final colors.** Lighting changes every material.

## In Roblox

- Settings live in `Lighting`, with `Atmosphere`, `Sky`, `Clouds` and post effects. They affect the whole game, so never change them from a reusable feature.
- Streaming is on by default in new places. Client code must expect distant parts to be missing. Set a model that scripts use as a unit to `Atomic`, and keep `Persistent` for rare needs.
- Split very large models. Group parts that sit together.
- Turn `CastShadow` off on small props and `Shadows` off on most lights.
- Build in Studio, under the map or `Content`, never in Rojo's code folders.

**Cartoon trees, rocks and sunny light, step by step:** [stylized props and trees](../../../vault/craft/stylized-props-and-trees.md).

## Check

- A screenshot in grayscale still shows where to go.
- From each entrance, one landmark is visible.
- Scale is right beside a character: doors, steps, railings.
- No copied pair stands side by side in the same rotation.
- Checked on low graphics quality as well as high.

## Sources

Jorge Veloso, [Basic illumination for games](https://www.gamedeveloper.com/art/basic-illumination-for-games-part-1-applying-art-concepts-on-interactive-media); Read in summary: [Skyrim's modular approach](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design), Intel's [Modularity for games](https://www.intel.com/content/dam/develop/external/us/en/documents/modularityforgames.pdf); Roblox, [Streaming techniques](https://create.roblox.com/docs/workspace/streaming/techniques). Prop clustering and edge dressing are common practice without a source here.
