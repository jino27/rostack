---
id: physics-and-ownership
type: research
status: active
domain: engine
tags: [network-owner, touched, raycast, canquery, collision, debris, knockback, fling]
aliases: ["Physics and ownership"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain", "EL4CTEO/roblox-skills"]
docs: ["physics/network-ownership.md", "scripting/security/client-server-boundary.md", "reference/engine/classes/BasePart.yaml", "reference/engine/classes/BodyVelocity.yaml", "projects/server-authority/index.md"]
docs_commit: 5ed90bf
related: ["[[remotes-and-trust]]", "[[characters-and-joints]]", "[[performance-costs]]"]
---

# Physics and ownership

- **`Touched` is not proof.** A client can fire it for parts it owns. Check position and time on the server. [docs]
- **A player controls the physics of their own character and nearby loose parts.** Anchor what matters, or call `SetNetworkOwner(nil)`. [docs]
- **Rays hit an invisible part** → `CanQuery = false` works only when `CanCollide` is also off. [docs]
- **Melee hits hats** → set `CanQuery = false` on accessories. [reported]
- **Debris makes the frame slow** → contacts cost, not the parts. Stop collision on fading debris, anchor it at rest, or move anchored parts with one `workspace:BulkMoveTo`. [reported]
- **Impulse does nothing** → apply it where the part is owned, on `AssemblyRootPart`, scaled by `AssemblyMass`. [reported]
- **Old movers** (`BodyVelocity` and the rest) are deprecated: `LinearVelocity`, `AlignPosition`, `VectorForce`. See [[deprecated-apis]]. [docs]
- **Server authority** is a newer, optional mode: clients send only input, and predict. It suits fast competitive movement, and changes how input, effects and movement are written. Decide it at the start of a game. [docs]
