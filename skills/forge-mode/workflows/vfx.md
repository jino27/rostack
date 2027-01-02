# VFX workflow

Load the `studstax:game-craft` skill and read `vfx.md`. For an ability, `roblox-abilities` too.

1. **Brief.** What the effect tells the player, its real area and time, its tier in the game, the theme, and the camera distance.
2. **References,** and what the material would really do.
3. **Timing with plain shapes.** One gray shape per layer, at the right moment and size: warning, climax, fading, marks that stay. Test it in play.
   *Done when* it reads correctly without color or texture.
4. **Two or three directions** for the main shape, with [prototype.md](prototype.md), unless the user has chosen one.
5. **Build the layers** from the most important to the least. Each has its own start, length and job. Stop when a new layer adds nothing.
6. **Color, light, sound and camera,** in that order.
7. **Capture** just before the climax, at it, and about 0.1, 0.3, 0.8 and 1.5 s after: from the player's camera, from the side and from above. Day and night.
8. **Critique** the captures with the "Check" list, by an agent in the role `critique` that did not make it. Fix the biggest fault, and capture again.
9. **Cost and cleanup.** Ten in a row and several at once; then count what is left. Reduced Motion on.

The user judges the look: `PENDING_HUMAN`.
