# Animation workflow

Load the `studstax:game-craft` skill and read `animation.md`. For an ability, `roblox-abilities` too.

1. **Brief.** What the move says, for whom (player or enemy), the rig, the length allowed by the game, and the marker times. The gameplay time is fixed first; the animation fits into it.
2. **References.** Two or three, each with what to learn from it. Filming the user doing the move is a good one.
3. **Key poses only.** Show them as silhouettes from the player's camera. When more than one direction is good, use [prototype.md](prototype.md).
   *Done when* the user or a critic can name the action from the poses.
4. **Timing.** Place the poses in time with hard steps between them. Fix weight and rhythm here.
5. **In-betweens.** Separate curves per body part, arcs, overlap, planted feet.
6. **Follow-through and secondary motion.**
7. **In the game.** Blends, interruption, movement, both rigs if needed, markers on time for every player.
8. **Critique** a film strip with the "Check" list, by an agent that did not make it. Repeat until no check is broken. Then the user judges: `PENDING_HUMAN`.

When subagents are available, one in the role `make` builds the animation and another in the role `critique` judges it. See "Subagents" in `forge-mode`.

Publishing an animation uploads it, so ask first.
