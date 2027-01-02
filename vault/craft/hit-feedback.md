---
id: hit-feedback
type: pattern
status: active
domain: game feel
tags: [hitstop, camera-shake, screen-flash, reduced-motion, sound, weight]
aliases: ["Hit feedback"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Willikk/Roblox (ideas only)", "Roblox/creator-docs", "slam-pilot"]
docs: ["production/publishing/accessibility.md"]
docs_commit: 5ed90bf
related: ["[[attack-animation]]", "[[parry-combat]]", "[[impact-effects]]", "[[animation-playback]]", "[[input]]"]
---

# Hit feedback

- **Freeze both attacker and target** for a moment. [reported]

| Hit | Freeze |
|---|---|
| Light | 0.04 to 0.06 s |
| Heavy | 0.08 to 0.12 s |
| Perfect block | 0.12 to 0.16 s |

- Freeze every playing animation track, and give back each track's own speed. A second hit makes the freeze longer, never shorter. [reported]
- **Shake by "trauma":** each hit adds to a value between 0 and 1 that runs down; shake by its square. Small hits barely move the camera, and many add up. Use smooth noise, not random jumps. [reported]
- **Starting values:** light 0.1, heavy 0.3, slam 0.5, less with distance. [reported]
- **Push the camera along the blow** and let it spring back. That says more than rumble. [tested]
- **Who gets what:** the target feels most, the attacker less, others only large impacts nearby. [reported]
- **`GuiService.ReducedMotionEnabled`:** much less shake, no full-screen flash. Add your own strength setting too. [docs]
- **The attacker holds the end pose** for half a second or more after a heavy hit. The quiet body sells it more than extra smoke. See [[attack-animation]]. [watched]
- **The target must react:** flash, be pushed, fall. [tested]

## A long exchange of blows

Video 19, a 14 s fight between two plain characters, all `[watched]`:

- **The spark tells the result.** A white star when an arm or block is hit, a dark red burst when the body is hit. Each lasts about 0.1 s.
- **Thin pale arcs stay about 0.3 s** after the spark and show the direction.
- **The one who is hit changes the whole body:** head back, torso folded, feet moved. The attacker holds the end pose for about 0.3 s.
- **Loud, then quiet.** Blows come every 0.3 to 0.7 s, then both step apart and wait for over 2 s. That pause gives the last blow its weight.
- **The last blow is a close-up:** black background, one warm and one cold light around the edges, about a second of slow movement, then white.
