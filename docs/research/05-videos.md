# The 16 videos, studied closely

Done 2027-01-02, at the user's request. It replaces the single line per video in `03-vfx.md`.

## Method and limits

- **Frames:** about 840 across the 16 videos, drawn into sheets in Chrome. Short showcases were sampled every 0.3 to 1 s, and the hits every 0.07 to 0.18 s.
- **Captions:** the six videos with speech were read from start to end.
- **Missed:** sound, smooth motion, and anything between samples. Times are accurate to one sample. Exact property values in the tutorials were often too small to read.
- No video was downloaded. Nothing below was rebuilt in Studio yet.

Reusable findings are in the vault, marked `[watched]` or `[reported]`. This file records what each video showed.

| # | Observation | Interpretation | Proposal |
|---|---|---|---|
| 1. Opus 5.6 shattered Roblox Studio | Punches every 1.3 s or so: dark red ball, streak, splash. Each leaves more white cracks in the air (2.0, 4.0 s). At 5.2 s the cracks become glass pieces; they fall from 7.5 s and show a red and black world. At 11.2 s one piece fills the view and hides a camera cut | The damage grows in steps, so the break is earned. A white character stays visible in all of it | For a finisher: cracks that build up per hit. Use an object passing the camera to hide a cut. Too many pieces for a normal ability |
| 2. Chromatic Opus | White ball 1.59, **dark frame** 1.77, white flower and colored screen edges 1.86, calm 2.0 to 2.2, main hit 2.40. New rings, stars and beams at 2.67, 2.85, 3.12, 3.30, 3.48. Smoke until 4.1 | A dark frame makes the next white one brighter. Pulses keep a long climax alive | Re-send short layers instead of one long one |
| 3. Frigid Rush | Thin arcs follow each spin for about 0.3 s. Finisher: glint at 16.28 near the ground, at the body, at the target, gone at 16.55, high up at 16.64; flash 16.73; pillar and ground pattern 16.82; thin ring 17.2; clear at 18.2 | The jumping glint leads the eye to the place of the hit | The five beats in [[impact-effects]] |
| 4. Wind Moveset | Cracks and green shards at 13.76; green streaks until 14.4; cracks stay past 15.8. At 30.4 to 30.8 single frames in red and white; then a crown of spikes and rocks in the air for over 1.5 s. Big floor slabs rise at 51.4 | Dark matter carries the weight, color only the moment | Crack and rock layers last three times as long as colored ones |
| 5. Parry Combat System | Gold flash 0.14 s, sparks 0.5 s. Red ring at 82.98. Red screen at 186.68, gone by 186.92. Broken blocks around a heavy move | Every color is a message | [[parry-combat]] |
| 6. Sword Modeling Part 1 | Planes traced over a concept picture, half mirrored, depth added last. Ends gray; texture is in part 2 | A few planes and sharp edges are enough | [[stylized-props-and-trees]] |
| 7. Animations Feel REAL | Arm back first (10 frames), bent on the way, past the pose, back. Then the same on a sword swing of 30 frames | The 12 principles, in the order of work | [[attack-animation]] |
| 8. Stylized Trees | Flat gray bush before the normals, round after. Dark leaf lines gone after the fix. Lighter and richer with a green light on top | Normals do most of the work | [[stylized-props-and-trees]] |
| 9. How to ACTUALLY Use VFX | Marker starts sound and particles. Effect template: an empty rig with the emitters in place, copied onto the character | The template rig is a good way to store an aura | Keep the template idea. **Do not** copy its server-side effects or its delay before emitting |
| 10. Wall Run | Settings module readable on screen | Conditions and graces make it feel reliable | [[wall-running]] |
| 11. VFX Pack 3 | Beam 8.49, smoke, second beam 9.01, third with a gold splash 9.40 to 9.53, gold spikes alone at 9.9. Fire: wisps pulled in 22.06, nearly empty 22.38, burst 22.54, bars 22.7, glowing ground 23.2 and later | Three strikes, each larger. Quiet before the burst | The five beats |
| 12. Black Flash | Wind-up 15.75 to 16.24, red flash 16.38 to 16.52, scribbles to 16.73, target lands about 17.0 | Hand-drawn lines instead of soft glow | [[attack-animation]] |
| 13. VFX Tutorial Part 2 | One slash from eight pictures, built layer by layer | See the settings in the note | [[projectiles-slashes-beams]] |
| 14. Greatsword Slam | Sword carried around the body 14.9 to 15.87, white dot 15.96, fireball 16.05 to 16.14, torn flames 16.23, nothing at 16.32, pose held past 17.1 | 0.9 s of body for 0.3 s of effect | [[attack-animation]] |
| 15. Animation in 7 Days | A story, little method. Advice from another animator: do not rush the parts between | Two or three strong poses are enough to start | One line in [[attack-animation]] |
| 16. 3D Game VFX | Artist's fire tears apart at 1.72, is gone at 1.99 and again at 4.4. The AI's stays the same for 6 s | Growth and decay keep the eye | Loops swell, break and rest |

Links such as `[[impact-effects]]` are notes in `vault/`.

## What changed in studstax

- **Three new notes** and six extended ones.
- **The timing table in `roblox-abilities`** now has a gathering cue, an empty gap and a longer held pose.
- **New checks** for animation and VFX that the critic agent can fail an effect on: the torso turns, there is a gap before the burst, each stage has its own shapes.

`slam-pilot`'s slam was not changed. By these checks its next version should get a gathering cue and a gap. That also answers the user's last note: "it has no wind up, build anticipation".

## Seven more videos, 2027-01-02

Sent by the user. Same method. Videos 22 and 23 are mostly talk, so only their captions were read. In video 18 some captions were missed. The eighth link was video 8 again.

| # | Observation | Interpretation | Proposal |
|---|---|---|---|
| 17. Adapt or die | The same shark scene twice. The rich one adds a surface pattern, a breaking ground, a sky that changes three times, and light behind the creature | The world around the creature does most of the work | A table in [[impact-effects]] |
| 18. Blender Effects | Noise cut at a hard limit, moved over time, swirled; simple color; layers | The hard edge is what makes it look drawn | One line in [[effect-layers-and-color]]. Must be baked for Roblox |
| 19. Fight animation | White spark on a block, red on a body hit. Fast blows, then over 2 s apart, then a close-up that ends in white | Contrast in rhythm, and a spark that means something | A part in [[hit-feedback]] |
| 20. Walk animation | Half a cycle, mirrored; body low at 10, high at 15 to 20; cyclic curves | A small, repeatable recipe | [[walk-cycle]] |
| 21. Stylized Terrain | Paints light, then planes, then color patches, then some edges, then grass | The picture carries the style, the shape stays simple | Steps in [[stylized-props-and-trees]] |
| 22. First Game With AI | Build the riskiest mechanic first, without art. Level as a flat plan, then gray boxes, then art. Review each stage. Clear notes: with two options written down, the AI picks one at random | Agrees with our design, map and prototype workflows | Nothing new to add; the claims about income and tools are the speaker's |
| 23. Claude + Obsidian | Save examples and what worked in linked notes, and have them read before the next try | The same loop as `/forge-learn` | New: keep the example picture itself beside the note |

## Video 24, 2027-01-02

Captions read in full; the picture was not studied. It builds a folder of notes that an agent writes from saved web pages, and adds one step to the usual three (read a source, answer from the notes, check the notes): **refresh**. Each saved page gets a fingerprint, so a later run reads only what changed. The speaker's second run found 14 pages unchanged, 150 changed and 31 new.

- **Taken:** the refresh step. `scripts/docs-changed.mjs` compares the Roblox pages behind each `[docs]` line with today's docs. Git already stores the fingerprints, so no page is downloaded and no service is needed.
- **Not taken:** the paid scraping service, which also gets around sites that block robots.
- **Taken later, at the user's request:** rewriting by the agent, as `/forge-learn refresh`. Most changed pages are noise: in our trial with three notes and docs from October, one of seven changed pages mattered. So the agent sees only changed lines, and may correct only `[docs]` lines.
- **Already there:** linked notes, a search, a check for broken links, and an index.
