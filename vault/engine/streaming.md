---
id: streaming
type: research
status: active
domain: engine
tags: [streamingenabled, waitforchild, nil, missing-part, atomic, persistent]
aliases: ["Instance streaming"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "EL4CTEO/roblox-skills"]
docs: ["workspace/streaming/index.md", "workspace/streaming/techniques.md", "reference/engine/classes/Workspace.yaml", "reference/engine/classes/Player.yaml"]
docs_commit: 5ed90bf
related: ["[[remotes-and-trust]]", "[[performance-costs]]", "[[pathfinding-and-npcs]]"]
---

# Instance streaming

Parts far from the player are not on that player's device.

- **"Attempt to index nil" on far objects** → an object that streams out is parented to `nil`. Wait with a timeout, check for nil, or group the model. [docs]
- **Group a model** with `ModelStreamingMode = Atomic`, so its parts arrive together. `Persistent` never leaves; keep it rare, because it always uses memory. [docs]
- **An effect plays again when walking back** → added and removed signals fire on every stream in and out. Mark what is a first time. [docs]
- **Defaults:** minimum radius 64 studs, target 1024. [docs]
- **Test with a target radius of 64,** and cross the whole map. Faults appear quickly. [reported]
- **Before a teleport inside the place,** call `Player:RequestStreamAroundAsync(position)`. [docs]
- **Client searches, raycasts and pathfinding see only loaded parts.** Questions about the whole map belong on the server. [docs]
- **Ambient sound stops with its part.** Put it in `SoundService` or a persistent model. [reported]
