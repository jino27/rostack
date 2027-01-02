---
id: attack-animation
type: pattern
status: active
domain: animation
tags: [animation, pose, wind-up, anticipation, punch, slam, sword, keyframes, overshoot, stiff, r6, r15]
aliases: ["Attack animation poses and timing"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["video 7", "video 12", "video 14", "video 15"]
related: ["[[impact-effects]]", "[[hit-feedback]]", "[[animation-playback]]"]
---

# Attack animation: poses and timing

Videos 12 and 14 build the same attack twice, a weak version and a strong one. This is what differs.

| | Weak version | Strong version |
|---|---|---|
| Torso | Leans, hardly turns | **Turns right away from the target,** then right through to it. The viewer sees chest, then back |
| Legs | Together, or one small step | Wide and split, weight on the back leg, then driven onto the front leg |
| Height | The same all the time | Drops low in the wind-up |
| Arms | The arm does the work | The arm follows the torso. The other arm pulls the opposite way |
| Weapon | Lifted straight up and dropped | **Carried around the body** on a large arc, and never still |
| Target | Stays in place | Bends around the hit and is thrown |

All `[watched]`.

## Timing seen in play

| Part | Punch (video 12) | Greatsword (video 14) |
|---|---|---|
| Stand before it | 0.35 s | 0.25 s |
| Wind-up | 0.5 s | 0.9 s |
| Strike | Under 0.07 s: between two samples | About 0.1 s |
| Low end pose held | 0.5 s or more | 0.8 s or more |

- **Most of the time goes to the wind-up and the end pose.** The strike itself is almost not seen. [watched]
- These are showpieces. A player's fast attack needs a shorter wind-up; keep the proportions. [watched]

## Building it

1. Key poses first: start, wind-up, contact, past the contact, rest. Timing comes after. [reported]
2. **Move away before moving toward,** even for a small arm raise. [reported]
3. Drag: bend the limb so its end trails behind the joint on the way. [reported]
4. Go past the contact pose, then come back. Too much looks like jelly. [reported]
5. Lean the torso in during the wind-up, and out through the strike. [reported]
6. Show the path of the hand, and smooth it into one arc. [reported]
7. Move the arms a few frames apart from the torso, never exactly together. [reported]
8. Learn poses by copying a film or a real throw, limb by limb. For practice only: never ship or show it as your own. [reported]
9. Give every part of a longer scene the same care. Rushing "the walk before the hit" is what made a beginner's animation weak. [reported]

**Check:** put the wind-up pose and the contact pose side by side. If the torso faces the same way in both, it is the weak version.
