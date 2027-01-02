---
id: animation-playback
type: research
status: active
domain: animation
tags: [other-players, cannot-see, animator, animationtrack, marker, priority, loadanimation, keyframesequence, upload]
aliases: ["Animation playback"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain", "slam-pilot"]
docs: ["reference/engine/classes/Animator.yaml", "reference/engine/classes/AnimationTrack.yaml"]
docs_commit: 5ed90bf
related: ["[[characters-and-joints]]", "[[hit-feedback]]"]
---

# Animation playback

- **Playing on the player's own client is right, and everyone sees it.** A track started by a player's client on that player's character is sent to the server and the other clients. Do not move it to the server: that only adds delay. [docs]
- **Others still do not see it** → look for an `Animator` made by a client script: it must be created on the server, or nothing it plays is shared. NPCs and objects must be played on the server. Then check the animation id and who owns it. [docs]
- **It silently does not play** → the game has no permission for the animation. In a group game, the group must own it. [reported]
- **Two animations look half-strength** → equal priorities blend. Give the attack a higher priority than movement. [docs]
- **Tracks pile up** → `LoadAnimation` makes a new track each time. Load once per `Animator` and keep it. [reported]
- **Effects play several times** → a replayed track keeps its old connections. Connect to the marker once. [tested]
- **The marker never fires on the server** → it did not when only clients had registered the animation. Use the shared wind-up time there. [tested]
- **Far characters move in steps** → the engine saves work with distance. Turn it off only for important characters. [reported]
- **First use is late** → preload with `ContentProvider:PreloadAsync`, then measure. [tested]
