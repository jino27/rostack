---
id: characters-and-joints
type: research
status: active
domain: animation
tags: [r15, r6, motor6d, animationconstraint, ragdoll, rig, joint, c0, knockback]
aliases: ["Characters and joints"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain", "slam-pilot"]
docs: ["characters/index.md", "reference/engine/classes/AnimationConstraint.yaml"]
docs_commit: 5ed90bf
related: ["[[animation-playback]]", "[[physics-and-ownership]]"]
---

# Characters and joints

- **Code finds no `Motor6D`** → new R15 characters use `AnimationConstraint` when `StarterPlayer.AvatarJointUpgrade` is on. Accept both kinds. [docs] [tested]
- **Writing `C0` or `C1` fails** → they are read-only on `AnimationConstraint`. Add your turn to `Transform` in `RunService.PreSimulation`: `joint.Transform = turn * joint.Transform`. [docs]
- **The ragdoll stays stiff** → `IsKinematic = false` still holds the pose. Also set `AngularStrength = 0`. [reported]
- **The ragdoll shakes** → the rig already has ball sockets, and the code added more. [reported]
- **Death knockback is tiny** → push one physics step after death, once, on the `AssemblyRootPart`. [reported]
- **A frozen character breaks when released** → do not anchor the root. Set walk and jump to zero. [reported]
- **A body part deleted on one client disappears for all** → hide it with `LocalTransparencyModifier`. [reported]
- **R15 and R6 animations are not interchangeable.** Ask which one the game uses. [reported]
