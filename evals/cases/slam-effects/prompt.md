---
max_turns: 80
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Write, Edit, Skill, Agent, TodoWrite, TaskCreate, TaskGet, TaskList, TaskUpdate]
---

This is my Roblox arena game. The ground slam plays its animation already, but the effects are missing. Please finish `SlamEffects`, `CameraShake` and whatever `SlamClient` needs.

- When anyone's slam animation reaches its "Impact" marker, everyone sees dust and a shockwave ring on the ground under that character. Nothing extra shows before the impact, and nothing if the animation is stopped before it.
- At the same moment the player who slammed gets a short camera shake. Nobody else's camera moves. Afterwards the camera is where it would have been without the shake.
- Players who turned on Roblox's reduced motion setting get a much weaker shake or none. They still see the dust and the ring.
- Use only textures that come with Roblox. Nothing may be left behind in the game afterwards.

The design is settled, so please go ahead and build it. I'll be away while you work, so decide open details yourself instead of waiting for an answer. Nothing can be run here: no Studio, no command line.

Finish with a short summary.
