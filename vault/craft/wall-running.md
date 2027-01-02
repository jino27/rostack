---
id: wall-running
type: pattern
status: active
domain: movement
tags: [movement, wall-run, wall-jump, parkour, camera, fov, settings, controls]
aliases: ["Wall running and other movement abilities"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["video 10"]
related: ["[[input]]", "[[hit-feedback]]", "[[physics-and-ownership]]"]
---

# Wall running and other movement abilities

From video 10, which shows its settings on screen. They are one author's values for an R6 character. Use them as a first guess, then tune. The code itself was not read, and its license was not seen, so copy nothing else.

**Controls:** hold jump beside a wall to run, let go to jump off. One button does both, so it works on touch and gamepad too. [watched]

| Setting | Value | Why it exists |
|---|---|---|
| Distance at which a wall is found | 4 studs | |
| Run speed | 30 studs/s | Normal walking is 16 |
| Lowest height to start | 6 studs | No wall run by accident on the ground |
| Hold before it starts | 0.15 s | Separates a jump from a wall run |
| Grace near the ground | 0.2 s | Small bumps do not end it |
| Wait before the next wall | 0.25 s | Stops sticking to the same wall again |
| Jump: away from the wall, up | 60, 75 | |
| Forward speed kept | Half | The jump feels like part of the run |
| Camera tilt | 20°, eased over 0.12 s | Says which side the wall is on |
| Field of view | 5 wider, eased over 0.22 s | Says "faster" |
| Shake | Ends over 0.3 s | |

All values `[watched]`; the last column is studstax's reading.

**What to take for any movement ability**

- All numbers in one settings module, grouped by detecting, moving, leaving and camera.
- Every start has a condition that prevents accidents, and every end has a short grace.
- The body, camera tilt, field of view, trail and sound all say the same thing together.
- Camera tilt and shake follow Reduced Motion. A 20° tilt is a lot for some players.
- The server checks speed and position. Moving on the client alone invites cheating. See [[remotes-and-trust]].
