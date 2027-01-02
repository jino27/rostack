---
id: deprecated-apis
type: research
status: active
domain: engine
tags: [deprecated, wait, spawn, loadanimation, findpartonray, old-code]
aliases: ["Old calls and their replacements"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["EL4CTEO/roblox-skills"]
related: ["[[animation-playback]]", "[[physics-and-ownership]]"]
---

# Old calls and their replacements

AI models and old tutorials still write the left column. Check anything unusual in the current API reference.

| Old | Now |
|---|---|
| `wait`, `spawn`, `delay` | `task.wait`, `task.spawn`, `task.delay` |
| `Humanoid:LoadAnimation` | `Animator:LoadAnimation` |
| `FindPartOnRay` | `workspace:Raycast` with `RaycastParams` |
| `Region3` searches | `workspace:GetPartBoundsInBox` |
| `BodyVelocity`, `BodyPosition`, `BodyGyro` | `LinearVelocity`, `AlignPosition`, `AlignOrientation` |
| `part.Velocity` | `AssemblyLinearVelocity` |
| `SetPrimaryPartCFrame` | `PivotTo` |
| `GuiObject:TweenPosition`, `TweenSize` | `TweenService:Create` |
| `Player:LoadCharacter` | `LoadCharacterAsync` |
| `TeleportService:Teleport` | `TeleportAsync`, from the server |
| `AnalyticsService:Fire…Event` | `Log…Event` |
| `KeyframeReached` | `GetMarkerReachedSignal` |
| `Chat` service | `TextChatService` |
| TestEZ | Jest Roblox, or plain Luau tests |

List collected by EL4CTEO/roblox-skills in September 2026. [reported]
