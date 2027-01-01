---
name: roblox-abilities
description: How to build a player-triggered Roblox ability that is fair and feels good, covering server-checked requests, cooldowns, hit detection, animation markers, VFX, camera shake and cooldown icons. Use when writing or reviewing an attack, skill, slam, dash or similar move, or any one of those parts.
---

# Roblox abilities

One clock drives an ability: a shared **wind-up** time. The server waits that long before it applies the result, and the animation has its marker at the same time. Keep that number in one shared settings module, and both sides agree.

## Flow

1. The player presses the input. The client plays the animation at once and sends a request with no data.
2. The server checks the request, starts the cooldown, waits the wind-up, finds targets near its own copy of the character and applies the result.
3. Every client plays effects when the **animation marker** fires on that character. Only the player who used it gets camera shake.
4. The cooldown icon follows the server's end time.
5. If the server refuses, the client stops the animation and corrects the icon.

## Read before writing each part

| Part | Read |
|---|---|
| Remote, cooldown, targets, damage, refusal, icon | [references/networking.md](references/networking.md) |
| Animation, marker, particles, cleanup, and the rules every move must meet | [references/vfx.md](references/vfx.md) |
| Camera shake, reduced motion | [references/camera-shake.md](references/camera-shake.md) |

## Input

Use the Input Action System: an `InputContext` holding an `InputAction`, with one `InputBinding` each for keyboard, gamepad and touch (`UIButton`). React to `InputAction.Pressed`. Avoid keys that Roblox already uses, such as `W A S D`, `Space`, `Shift`, `I`, `O`, `/`, `Tab` and the number keys.

## Scope

This design suits an ability with a wind-up. For fast competitive combat, where the delay before the server's answer would show, consider Roblox's Server Authority mode and get approval first.

Look up engine APIs in Roblox's current docs, or through Studio's `get_best_practices`, instead of relying on memory.
