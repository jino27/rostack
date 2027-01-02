---
id: pathfinding-and-npcs
type: research
status: active
domain: gameplay
tags: [npc, enemy, bot, pathfinding, moveto, humanoid, ai]
aliases: ["Pathfinding and NPCs"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain"]
docs: ["characters/pathfinding.md", "reference/engine/classes/Humanoid.yaml"]
docs_commit: 5ed90bf
related: ["[[streaming]]", "[[performance-costs]]"]
---

# Pathfinding and NPCs

- **The NPC stops halfway** → `Humanoid:MoveTo` gives up after 8 seconds. Use short legs, or call it again. [docs]
- **No path to a far goal** → the straight distance must be under 3,000 studs, and a search stops after 20,000 nodes. Go through points between. [docs]
- **Hugs walls or cannot fit** → set `AgentRadius` and `AgentHeight` for that NPC. [docs]
- **Recalculates all the time** → `Path.Blocked` also reports points already passed. Compare the index first. [docs]
- **Walks through lava** → give the material or region a high cost in `Costs`. A region part must be anchored, with `CanCollide` off. [docs]
- **Many NPCs slow the server** → think less often, not at the same moment, and more slowly when far away. For crowds, keep only data on the server and draw the bodies on clients. [reported]
- **Feels like a bot** → walking slower than players looks wrong. Change the reaction time (about 0.15 to 0.3 s) and the aim error instead. [reported]
- **Stuck without an error** → log an NPC that wanted to move for 5 s but moved under 3 studs. [reported]

How enemies should fight: `game-craft`, combat.
