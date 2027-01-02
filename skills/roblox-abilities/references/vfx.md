# Animation and VFX

"Tested" was measured in Studio 0.751 on 2027-01-01 with two players.

## Animation and marker

- Build the animation in shared Luau as a `KeyframeSequence`, and place its `KeyframeMarker` at the shared wind-up time.
- `KeyframeSequenceProvider:RegisterKeyframeSequence()` gives a temporary id that works only in Studio. A published game needs an uploaded animation, which needs approval.
- **Every client must register it.** If only the attacker does, other players see no animation and get no marker (tested). Identical animations get the same id.
- **Preload it** with `ContentProvider:PreloadAsync` when the character loads. The first uses can still be late (tested, cause unknown), so measure them.
- **Other players:** listen to `Animator.AnimationPlayed` on each character, and match `track.Animation.AnimationId`.
- **Connect to `GetMarkerReachedSignal` once per track.** A replayed track is the same object and keeps old connections, so connecting on every use plays the effects several times (tested).
- The marker did not fire on the server when only clients had registered the animation (tested). The server uses the shared wind-up time.
- R15 characters use `AnimationConstraint` joints. Animate with poses by part name, and leave `Motor6D` and `C0`/`C1` out of it.

## Always

These come from the user's feedback on two versions of the slam. Meet all of them before asking anyone to judge the feel.

1. **A wind-up that builds anticipation.** The player sees the power gather before it is released: a slower draw back, a held beat at the peak, then a fast strike. If a viewer cannot point at the wind-up on the film strip, it is missing.
2. **Every movement eased.** Slow out of a pose, fast into the hit, overshoot and settle after it. This covers body parts, effect parts, the camera and the interface. Use linear only for fading out.
   The body turns right away from the target in the wind-up, and right through to it in the strike. Compare both poses: if the torso faces the same way, it will look weak.
3. **Effects in layers,** each with its own start, length and job: a cue during the wind-up, the contact, the main shape, secondary debris and dust, and marks that stay.
4. **Nothing stiff, mirrored or generic.** See the next two sections for how each was fixed once.

**Who does it:** give animation work to a subagent in the role `make`, and have a separate one in the role `critique` judge the film strip against this list, without seeing the code. Repeat until the critic finds no broken rule. The game's `.claude/rules/studstax-models.md` gives the model for each role; without it, Sonnet makes and Opus judges.

## Motion that looks alive

The slam's first version had four poses, with every joint keyed at the same times and both sides mirrored. The user called it "stiff movements, inhuman transitions". What replaced it:

- **Give each body part its own curve.** Hips lead. Chest, arms and head follow 0.02 to 0.1 s later. The head looks up before the body rises.
- **Solve the feet and hands.** Give a foot or fist a target position, and work out the two joints above it. Guessed angles float or sink. Check that the lowest point of each planted foot is at the ground.
- **Speed up into the hit, slow down out of everything else.** Equal speed looks robotic.
- **Break the symmetry:** one arm strikes and the other balances, one knee lands, the torso twists.
- **Freeze for about 0.07 s at contact,** then settle a little past the pose and back.
- **Hold the player still** while the feet are planted, and give control back if the move is refused.
- Bake the curves to about 40 keyframes per second.

Review it as a film strip: pose one copy of the character per moment, side by side, in bright colors with left and right different.

## Effects that are not generic

Glow ring, dust puff and loose cubes are what every slam has. The user called it "generic". Let the effect come from what was hit:

- The ground itself breaks: slabs in the floor's own color and material, rising in a wave that ends at the damage radius.
- Marks that stay after the action, such as cracks.
- **Something must react:** targets flash, get thrown and fall. The server does the throwing.
- The camera dips and springs back in the direction of the hit, with only a little rumble.
- Sound. `rbxasset://sounds/` holds a few that ship with Studio and the player, such as `impact_explosion_03.mp3` and `action_jump_land.mp3`. Changing the speed changes their character.
- Irregular sizes, angles and gaps. Anything evenly spaced looks stamped.

Dark flat parts turn white at low angles because most materials mirror the sky. A near-black `Neon` part stays black.
A humanoid put into `FallingDown` by a script stayed down until it was put into `GettingUp` (tested).

## Timing that reads well

Starting values, to be tuned by feel. None is a proven rule. The order comes from four effects measured frame by frame; see [the five beats](../../../vault/craft/impact-effects.md).

| Part | Start with |
|---|---|
| Wind-up | 0.25 to 0.4 s, whole body leaning back |
| Gathering cue during the wind-up | 0.1 to 0.35 s |
| **Gap: the cue is gone, nothing new yet** | 0.05 to 0.15 s |
| Flash at the marker | About 0.1 s |
| Ring, settling at the true damage radius | 0.3 to 0.5 s, fast then slow |
| Dust | 0.6 to 1.2 s |
| Marks that stay, such as rocks | 1 to 2 s |
| Held landing pose | 0.3 to 0.8 s for a heavy move; movement may cancel the end |

- Weight comes from the body and the held pose more than from particles.
- Keep the brightest area small, and use one or two bright moments. Less glow reads better.
- Check it in daylight. Dark debris beside bright shapes keeps contrast there.

## Particles

- Use `ParticleEmitter:Emit(count)` at the marker, with `Rate = 0`.
- `rbxasset://textures/particles/` has built-in textures that need no upload. Tested: `smoke_main.dds` and `explosion01_shockwave_main.dds` (ring) and `sparkles_main.dds` take a tint. `explosion01_smoke_main.dds` and `fire_sparks_main.dds` look dark.
- A texture with a wrong name shows nothing and may give no clear error. Look at each one.
- Measure the ring against the damage radius in Studio. Particle size and visible size can differ.

## Tweens

A second tween on the same property cancels the first as soon as it is played, even when it has a delay. Start it later with `task.delay` (found in the slam: its rocks never rose, and only a screenshot showed it).

## Cleanup

Everything an effect creates is destroyed when its longest part ends, also if the character leaves halfway. Use ten times in a row, then count what is left.
