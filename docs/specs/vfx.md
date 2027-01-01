# VFX (Session 3 and later)

## Existing system

`MasterPrompt.md` section 1 names it. If that field is blank, record "no existing system identified" and skip this audit. Do not search for it elsewhere.

If it is named, inspect it before proposing anything. Record what exists and works, what is incomplete or duplicated, what to reuse or adapt, what should stay independent, and how rostack should integrate with it. Preserve its research, schemas, workflows and references. Do not replace it without a reason.

## Goal

Support many visual styles, with both generated and existing assets. Impose no single art style.

**Pipeline:** Analyze → Design → Generate → Test → Improve

1. Break the reference into components. Separate what is visible from what you interpret.
2. Name the visual principles: layering, timing, hierarchy, contrast.
3. Write a VFX spec: instances, assets, timing, style and performance budget.
4. Reuse existing assets first, then generate or source what is missing. Record license and owner.
5. Implement, then connect it to the gameplay system.
6. Test in Studio. Video capture through MCP can check timing and motion.
7. Measure performance, refine, and record reusable lessons.

Cover ParticleEmitters, Beams, Trails, Attachments, MeshParts, textures, flipbooks, procedural geometry, tweening, color and transparency sequences, and lighting. Effect types include impacts, attack trails, auras, explosions, elemental magic, environment and cinematic effects.

Flipbooks support 2x2, 4x4, 8x8 and custom layouts up to 30 fps, and devices low on memory may disable them.

## Seven craft principles

1. **`marker-driven-timing`**: Sync VFX, audio, damage numbers and camera feedback to animation markers (`KeyframeMarker`, `AnimationTrack:GetMarkerReachedSignal()`), not `task.wait()`. Connect before playing. Define a marker naming contract and a fallback if the animation fails to load. Server hit decisions must not rely on a marker reported by a client.

2. **`client-only-juice`**: Keep hitstop presentation, camera shake, impact frames and squash and stretch on the client. Never pause the server simulation or move authoritative characters or hitboxes for looks. Under Server Authority, check whether rollback can replay cosmetic code.

3. **`single-clock-effects`**: Drive all layers of an effect from one clock so they cannot drift. Hitstop and slow motion act on that clock.

4. **`non-drifting-camera-shake`**: Use decaying trauma, fading with distance where suitable. Shake is rotation-first; allow small, collision-checked movement where the camera type suits it. Apply it after the camera update to a fresh base CFrame each frame. Subtract the previous offset only if nothing else rewrites the camera. Restore the original state afterwards. Needs a Studio test.

5. **`eased-motion-by-default`**: Use easing suited to the motion, such as an overshoot pop or ease-out settle. Linear is right for projectiles, scrolling and looping spins. Squash and stretch should keep roughly constant volume.

6. **`juice-importance-tiers`**: Sort feedback into small, medium and large. Save hitstop and strong ColorCorrection flashes for important moments. Respect `GuiService.ReducedMotionEnabled`, and add separate in-game settings for shake and flashing.

7. **`vfx-lifecycle-bands`**: Design each effect as anticipation, peak and dissipation.

Starting durations. These are house defaults with no source found; tune them by testing.

| Effect | Seconds |
|---|---:|
| Anticipation, player action | 0.10–0.15 |
| Anticipation, enemy telegraph | Longer; set by playtest |
| Flash | 0.03–0.15 |
| Slash | 0.15–0.4 |
| Explosion body | 0.35–1.2 |
| Rings and debris | 0.4–1.4 |
