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

## Timing that reads well

Starting values, to be tuned by feel. None is a proven rule.

| Part | Start with |
|---|---|
| Wind-up | 0.25 to 0.4 s, whole body leaning back |
| Small cue just before contact | One or two frames |
| Flash at the marker | About 0.1 s |
| Ring, settling at the true damage radius | 0.3 to 0.5 s, fast then slow |
| Dust | 0.6 to 1.2 s |
| Marks that stay, such as rocks | 1 to 2 s |
| Held landing pose | Brief |

- Weight comes from the body and the held pose more than from particles.
- Keep the brightest area small, and use one or two bright moments. Less glow reads better.
- Check it in daylight. Dark debris beside bright shapes keeps contrast there.

## Particles

- Use `ParticleEmitter:Emit(count)` at the marker, with `Rate = 0`.
- `rbxasset://textures/particles/` has built-in textures that need no upload. Tested: `smoke_main.dds` and `explosion01_shockwave_main.dds` (ring) and `sparkles_main.dds` take a tint. `explosion01_smoke_main.dds` and `fire_sparks_main.dds` look dark.
- A texture with a wrong name shows nothing and may give no clear error. Look at each one.
- Measure the ring against the damage radius in Studio. Particle size and visible size can differ.

## Cleanup

Everything an effect creates is destroyed when its longest part ends, also if the character leaves halfway. Use ten times in a row, then count what is left.
