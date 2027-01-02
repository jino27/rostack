---
id: input
type: research
status: active
domain: ui
tags: [keyboard, gamepad, touch, mobile, preferredinput, contextactionservice, cooldown]
aliases: ["Input"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain"]
docs: ["input/index.md", "input/input-action-system.md", "reference/engine/classes/ContextActionService.yaml"]
docs_commit: 5ed90bf
related: ["[[hit-feedback]]", "[[remotes-and-trust]]"]
---

# Input

- **Use the Input Action System** in new code: `InputContext`, `InputAction`, `InputBinding`. `ContextActionService` is planned for deprecation. [docs]
- **Touch buttons show on a PC** → choose the layout from `UserInputService.PreferredInput`, and update when it changes. Do not use `TouchEnabled`. [docs]
- **The key opens something of Roblox's** → avoid Esc, F9, F11, `/`, Tab, backquote, and 0 to 9. On gamepad, avoid Start and Select. [reported]
- **An attack fires while typing or in a menu** → every gameplay action checks one shared "can act now" value. [reported]
- **A charged attack fires when cancelled** → cancel is not release. Cancel on menu, death, unequip, lost focus and a removed gamepad. [reported]
- **Feels automatic** → presses during the cooldown were saved up. Keep at most the last one, for a short moment. [reported]
- **Wrong button picture** → ask the engine for the key's image or name; do not type it. [reported]
- **A panel opened by a key also needs a button** for touch. [reported]
