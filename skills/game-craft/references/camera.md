# Camera

A good camera is not noticed. Change Roblox's default only for a reason you can name.

## Principles

1. **The simplest camera that works.** Default, fixed angle or first person before a custom dynamic one.
2. **The player's intent wins.** Never fight a player who is turning the camera. Wait after their last input before helping.
3. **Design levels and camera together.** Wide halls and high ceilings prevent most problems.
4. **Show what matters for the next decision:** the threat, the landing spot, the goal. Leave space ahead of the movement.
5. **Keep the character in view.** Look for obstacles early on both sides and move around them gently. If blocked from behind, pull in. Ignore thin things such as poles.
6. **Never cut through walls or the character.** Fade the character when the camera is very close.
7. **One rule per axis.** Rules for turn, height, distance and field of view that push the same value cause jitter. Give each a priority.
8. **Move linked values together.** Distance and field of view both change apparent size, so drive both from one number.
9. **Smooth, without lag.** Ease the position, keep rotation direct. Make smoothing independent of frame rate.
10. **Cuts and takeovers are rare.** Give control back exactly where the player expects it.
11. **Comfort.** Little roll, little bobbing. Shake is brief and mostly rotation.

## In Roblox

- Run custom work with `RunService:BindToRenderStep` after the camera update, `Enum.RenderPriority.Camera.Value + 1`.
- For shake, follow [the camera shake guide](../../roblox-abilities/references/camera-shake.md). The obvious method drifts.
- Restore `CameraType`, `CameraSubject` and `FieldOfView` after a takeover, also on death and respawn.
- Test touch and gamepad. Turning differs on each.

## Check

- Back into a corner and turn all the way around: no clipping, no spinning, no jumps.
- Walk past a row of poles: the camera stays calm.
- After a shake or a takeover, position and field of view are exactly what they were.
- The same at 30 and 60 frames per second.
- Every threat that can hurt the player can be seen or heard first.

## Sources

John Nesky, [50 game camera mistakes](https://gdcvault.com/play/1020460/50-Camera), read through [notes on the first 16](https://matellion.blogspot.com/2016/08/50-common-game-camera-mistakes-and-how.html); studstax's own Studio tests for shake.
