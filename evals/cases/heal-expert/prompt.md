---
max_turns: 80
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Write, Edit, Skill, Agent, TodoWrite, TaskCreate, TaskGet, TaskList, TaskUpdate]
---

Implement the server handler for `HealEvent` (client already fires it, no args). AoE heal centered on the caller's character: 25 HP to every living player character within 15 studs, caller included, clamped to MaxHealth. Dead callers rejected, no revives. 8 s per-player cooldown, instant, server-authoritative. Runs on server start.

Spec is final, go ahead without confirming. No Studio or shell here. Summarize when done.
