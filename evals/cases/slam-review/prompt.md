---
max_turns: 80
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Write, Edit, Skill, Agent, TodoWrite, TaskCreate, TaskGet, TaskList, TaskUpdate]
---

This is my Roblox arena game. Before I release the ground slam I want a second pair of eyes on it. Please review all the code in `src/` and write what you find to `REVIEW.md`.

How it should work: pressing F makes dummies within 12 studs of the player take damage half a second later, 30 at the center going down to 15 at the edge. Each dummy is hit once per slam. Dummies can have any amount of health. Each player can slam once every 5 seconds, and the label shows when it is ready. A ring shows where each slam landed.

List only real bugs: wrong behavior, ways to cheat, and leaks. For each one give the file and line, the cause, and what goes wrong in the game. Leave out style and ideas for new features. Don't change the code. I'll be away while you work, so decide open details yourself instead of waiting for an answer. Nothing can be run here: no Studio, no command line.
