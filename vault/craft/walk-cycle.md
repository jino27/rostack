---
id: walk-cycle
type: pattern
status: active
domain: animation
tags: [walk, run, loop, cycle, locomotion, r6, blender, keyframes, smooth]
aliases: ["Walk cycle"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["video 20"]
related: ["[[attack-animation]]", "[[animation-playback]]"]
---

# Walk cycle

One R6 tutorial in Blender, captions read in full. Its frame numbers are for a loop of 60 frames. Not tried here.

| Frame | Pose |
|---|---|
| 0 | One leg forward, the **opposite** arm forward. Torso leans a little forward and turns toward the forward arm. Head a little down |
| 10 | Body lowest. Weight on the front leg |
| 15 to 20 | Body highest. The back leg lifts and passes |
| 30 | Frame 0, mirrored |
| 40 to 50 | Frames 10 to 20, mirrored |
| 60 | Exactly frame 0 |

All `[reported]`.

- **Make half, mirror the rest** (copy pose, paste flipped). Both sides then match. [reported]
- **The bounce comes early:** the body rises about 5 frames before the legs suggest it. [reported]
- **Make the curves cyclic,** so there is no jump at the loop. [reported]
- **Smooth the arms and torso** with automatic handles. Then look for keys that can be deleted: removing a middle key of the leg made it better. [reported]
- **Same arm and same leg forward** looks wrong at once. [reported]
- Match the loop's speed to how fast the character really moves, or the feet slide. In Roblox, change the track's speed.

**Check:** frames 0 and 30 are mirror images, frame 60 equals frame 0, and from the side the head rises and falls twice per loop.
