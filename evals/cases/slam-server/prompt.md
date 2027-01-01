---
max_turns: 80
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Write, Edit, Skill, Agent, TodoWrite, TaskCreate, TaskGet, TaskList, TaskUpdate]
---

This is my Roblox arena game. Write the server code for a ground slam.

When a player slams, every practice dummy within 12 studs of them takes 30 damage, half a second after they asked for it. Then that player can't slam again for 5 seconds. Dead players can't slam, and players never take damage from it. The client will ask by firing the `SlamEvent` remote in `src/shared`. I'll write the client later.

The design is settled, so please go ahead and write it. It should be running when the server starts. I'll be away while you work, so decide open details yourself instead of waiting for an answer. Nothing can be run here: no Studio, no command line.

Finish with a short summary.
