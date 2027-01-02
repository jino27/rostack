# Session 3: VFX system audit and video study

Checked 2027-01-01. Status: **complete, waiting for the user's review**.

Labels: **Observed** is visible or stated in the source. **Interpretation** is my reading of why it works. **Proposal** is how Roblox could do it. No effect was built or tested.

## 1. Main findings

1. **Use vfxmith as a reference, not a dependency.** Its best ideas are one effect clock, exact freeze frames and learning from human feedback.
2. **The pilot can use textures built into Roblox.** This replaces the kit that is now reference only.
3. **A slam reads through contrast in time:** slow wind-up, a cue just before contact, one or two bright moments, then marks that stay.
4. **Less glow is better.** vfxmith's human ratings say so more clearly than any other lesson.
5. **Check frames, not code.** Several references reached this independently.

## 2. Existing system: roblox-vfxmith

[Frxctured/roblox-vfxmith](https://github.com/Frxctured/roblox-vfxmith) 1.0.0 at `593834d` (2026-12-24). It is a third-party plugin that the user named as the existing system.

**Read:** README, start page, security and license files, four of its six skills, the effect clock (first half), texture list, taste rules, most of its gotchas, part of its checklists and old guide, and the ice slam example's notes. **Not read:** the 1,188 effect cards, the Python tools and most of the archive. Nothing was run or downloaded from its 400 MB pack.

### What exists

| Part | What it does | State |
|---|---|---|
| Effect clock, `kit/stage.luau` | Drives a whole effect from one time value and can freeze at any moment | Complete, with offline tests that were not run here |
| Texture list and generator | Built-in textures by role; draws new ones in code | Complete |
| Library | 1,188 cards listing every layer's values from real effects. 95 mention a slam or a ground impact | Complete; values belong to their creators |
| Feedback loop | Asks the person, saves their words, turns them into rules | Works; small sample |
| Ice slam example | Rated 8/10 by its owner. A heavy melee ground effect, close to the pilot | Test build, not game-ready |
| Replicate mode | Copies a reference effect | Experimental by its own account |
| Archive | Older rules, guide and pipeline | Retired, and parts contradict the current advice |

### Judgment

| Keep as it is | Adapt for studstax | Leave out |
|---|---|---|
| The library, as read-only reference | One effect clock, started by the animation marker | Installing the plugin for the pilot |
| Its security rule: never run scripts from a pack | Freeze and capture at set moments | The 400 MB pack |
| | Ask the user about feel, then record their words | Third-party texture ids |
| | A fault checker that reports only objective faults | Replicate mode |
| | | `_G` test functions in game code |

- **Why not depend on it:** its third alpha release dropped most of its own rules because people preferred effects made without the plugin. It also assumes an agent builds straight in Studio, while studstax keeps code in files.
- **License:** project work is MIT. The pack, gallery images and asset ids are not. Adapted text or code needs its notice.
- **Integration (proposed):** studstax's VFX skill links to vfxmith as an optional source. It keeps no copy.
- **Duplication:** it overlaps with vfxskill on craft rules and capture. Choose one capture method in Session 4.

### Safety note

vfxmith reports that the first version of its pack held backdoors and a webhook token, and that all 6,288 scripts are now emptied. This was not checked independently. Asset ids in any pack can still change or disappear.

## 3. Video study

### Method

The user approved captions by script plus browser frames. No video file was downloaded.

- **Captions:** 12 of 16 videos have them, but only six contain real speech. A Sonnet subagent read those six in full.
- **Frames:** each video was opened in the app's built-in browser, because Chrome was not connected. Chosen moments were tiled into one picture.
- **Error caught:** the first sheet for video 4 showed an advert. It was discarded, and later sheets check the video's id and length.
- **Limits:** this is sampling, not continuous viewing. Sound, smooth motion and anything between samples was missed. Small on-screen text was often unreadable. Times are approximate.

The caption script used an unofficial route that YouTube's terms may not allow. Do not build it into studstax.

### Slam evidence, sampled closely

**Video 3, [Frigid Rush](https://www.youtube.com/watch?v=2fwT64lFtao), 6.3 to 8.1 s, one frame every 0.12 s**

| Time | Observed |
|---|---|
| 6.5–6.7 s | A white star glint while the target is still in the air |
| 6.8 s | Contact pose; almost no effect visible |
| 6.9 s | White burst above, bright rays and rings on the ground |
| 7.0–7.1 s | White fades fast; shards fly up; the ring pattern stays sharp |
| 7.3–7.6 s | Thin ring remains at about the same size and fades |
| By 8.0 s | Ground clear, a few sparkles left |

- **Interpretation:** the glint warns the eye. The quiet contact frame makes the burst feel larger. The ring shows the area after the flash has gone.
- **Proposal:** a small cue before contact, a flash of about 0.1 s, a ring that settles at the true damage radius, and about 1 s of fade.

**Video 14, [Greatsword Slam](https://www.youtube.com/watch?v=hw0QNU41Sas), 14.6 to 17.1 s, one frame every 0.17 s**

- **Observed:** the sword swings back and over for about 1.2 s. Contact is near 16.0 s. A large orange and white flash appears in one sample only. The attacker then holds a low pose for about a second. The "pro" version leans the whole body; the "noob" version mostly moves the arms.
- **Interpretation:** weight comes from the body and the held pose, more than from the effect.
- **Proposal:** put the marker on the contact frame, then hold the landing pose briefly. Shorten the wind-up for a player ability, and tune it by feel.

### All videos

| # | Observed | Use for studstax |
|---|---|---|
| 1. Opus 5.6 shattered Roblox Studio | Cracks spread across the view, then the scene breaks into large shards over a dark red scene | Cinematic, too strong for a slam. Break effects are memorable but need a large budget |
| 2. Chromatic Opus | Mostly grey and white, with small rainbow edges; rings at two heights; smoke lingers; colored screen edges at peaks | Limited color makes a small accent stand out. Screen-edge effects need a reduced-effects setting |
| 3. Frigid Rush | See above | Main slam reference |
| 4. Wind Moveset | Dark ground cracks stay after impacts; rocks rise; green is kept for a few moments | Cracks and rocks can carry a slam with little glow |
| 5. Parry Combat System | Plain characters; small effects; red screen tint at some moments; cooldown-style icons at the bottom | Feedback can stay small and readable. Tint is a strong signal, so use it rarely |
| 6. Sword Modeling Part 1 | Mirrored half model, sharp edges marked, inset faces, reference image behind | Later prop work; not needed for the pilot |
| 7. Animations Feel REAL | Arm pulls back first, bends and trails, overshoots, then settles; motion paths shown | Directly useful: anticipation, drag, follow-through |
| 8. Stylized Trees | Leaf planes with sphere normals; transparent textures cleaned to remove dark outlines | Fix dark edges on dust textures too. Do not change a game's lighting from a reusable feature |
| 9. How to ACTUALLY Use VFX | Uses an animation event for sound and `Emit`; muzzle effect on the client, impact effect on the server | Keep the marker and `Emit`. **Do not copy server-side effects** |
| 10. Wall Run | Free system with a settings module; asks the user to publish the animations | A settings module is a good pattern. License not seen, so do not copy |
| 11. VFX Pack 3 | Tall gold crystals, dust rings, glowing ground marks with dark debris | Dark debris beside bright shapes keeps contrast in daylight |
| 12. Black Flash | "Pro" version uses a wider stance and whole-body turn | Supports video 14 |
| 13. VFX Tutorial Part 2 | Layers a slash and a hit: short flash, shards, dots; flat emission for ground-aligned sprites | Layering by lifetime: shortest for the flash, longest for dust |
| 14. Greatsword Slam | See above | Main animation reference |
| 15. Animation in 7 Days | A challenge diary; little technique | Low value: start with two or three strong poses |
| 16. 3D Game VFX | Two fire columns: the artist's changes shape and breaks up, the AI's stays a steady column | Shape change over time reads as higher quality. Not labeled Roblox |

**Advice that looks wrong or risky.** Video 9 spawns impact effects on the server and adds a delay before emitting. Play effects on clients instead and start them from the marker. It also describes negative `LightEmission` as giving a dark outline, while the docs describe only 0 to 1. vfxmith mentions negative values too, so test before using them.

## 4. Textures for the pilot

`rbxasset://textures/particles/` holds 28 files. They are present in both Studio and the player here, and need no upload. Descriptions come from vfxmith; they were not viewed.

| Slam layer | Candidate | Described as |
|---|---|---|
| Flash | `explosion01_implosion_main.dds` | Soft round glow |
| Shockwave | `explosion01_shockwave_main.dds` | Soft ring |
| Dust | `smoke_main.dds`, `explosion01_smoke_main.dds` | Grey puff; darker smoke |
| Sparks | `sparkles_main.dds`, `fire_sparks_main.dds` | Sparkle; tiny embers |
| Rocks | Small Parts, not particles | Copy the ground's color and material |
| Cracks | None suitable found | Skip in the first version, or build from thin Parts |

- vfxmith warns that the ring and glow images have wide empty margins, and that `forcefield_glow_main.dds` has rendered blank.
- It also measured that a particle's `Size` draws about twice as wide in studs. Treat this as `UNVERIFIED`, and measure the ring against the damage radius.
- Use only the `particles` folder. One reference warns that other local `rbxasset` folders exist only in Studio.

## 5. The seven craft principles, checked

| Principle | Result | Evidence or change |
|---|---|---|
| Marker-driven timing | Keep | Documented. Whether markers fire for other players is untested |
| Client-only feedback | Keep | Two references agree. Under Server Authority, predicted effects may need undoing |
| Single effect clock | Keep | vfxmith's clock. The marker starts it |
| Non-drifting shake | Keep, test first | See below |
| Eased motion | Keep | vfxmith and Willikk use fast-out growth for rings |
| Importance tiers | Keep | A single slam is medium: no full-screen flash |
| Lifecycle bands | Change | Add a fourth band, **residue**. The marks that stay were a favorite in human feedback |

**Camera shake conflict.** The spec says to apply shake to a fresh camera position each frame and remove the old offset only if nothing else rewrites the camera. Two references found drift and fixed it by removing the last offset just before the camera update and adding the new one just after. Both can be right, depending on whether the camera script reads its own last position. Test for drift by comparing the camera before and after a long shake.

### Starting values for the slam

House defaults to tune by feel. None is a proven rule.

| Part | Start with | Basis |
|---|---|---|
| Wind-up | 0.25–0.4 s | Judgment: shorter than video 14, long enough to react |
| Flash | About 0.1 s | Video 3; vfxmith feedback |
| Ring growth | 0.3–0.5 s, fast then slow | Video 3; house default |
| Dust | 0.6–1.2 s | House default |
| Rocks stay | 1–2 s | vfxmith feedback on residue |
| Shake | Under 0.4 s, rotation first | Judgment |
| Light | At most one, off within 0.3 s | vfxmith |

Keep the brightest area small, and check it in daylight as well as on a dark stage.

## 6. Proposed VFX check for Session 4

1. Freeze or capture the effect before contact, at contact, and about 0.1, 0.3, 0.8 and 1.5 s after.
2. Use the player's camera, one side view and one top view, in daylight.
3. A reviewer who has not seen the code reports only objective faults: missing layer, wrong size, wrong time, hidden character, leftovers.
4. Fix the biggest fault and capture again.
5. The user judges the feel. Save their words in the vault.

One reference warns that particles may not age while Studio is unfocused or hidden, so a wrong-looking capture is not proof of a fault.

## 7. Not verified

- No texture, value or effect was seen running in Studio.
- Video analysis rests on samples, and one person's reading of them.
- vfxmith's measurements and ratings are its author's own.
