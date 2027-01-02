---
id: particles-and-highlights
type: research
status: active
domain: vfx
tags: [particleemitter, beam, trail, highlight, flipbook, brightness, lightemission, neon]
aliases: ["Particles, trails and highlights"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain", "RoDesignerAI/roblox-skills", "adnvli/vfxskill", "Frxctured/roblox-vfxmith"]
docs: ["effects/particle-emitters.md", "effects/highlighting.md", "reference/engine/classes/ParticleEmitter.yaml", "reference/engine/classes/Trail.yaml"]
docs_commit: 5ed90bf
related: ["[[effect-layers-and-color]]", "[[impact-effects]]", "[[performance-costs]]"]
---

# Particles, trails and highlights

- **Thin on phones** → one emitter makes at most 400 particles per second, and 100 on mobile. Use larger particles, not a higher `Rate`. [docs]
- **`Brightness` does nothing** → it counts only when `LightInfluence` is 0. [docs]
- **Blending:** `LightEmission` 0 covers, 1 adds light. With 1, dark colors become invisible. A dark layer needs 0. [docs]
- **Grey box around the picture** → a texture with a black background needs `LightEmission` 1. [reported]
- **Smoke is cut off** → destroying an emitter removes its particles at once. Disable it, wait for the longest `Lifetime`, then destroy. [reported]
- **A reused trail draws a line across the map** → move it, then call `Trail:Clear()`. [docs]
- **Some highlights are missing** → 255 per client, and disabled ones count. Delete those you will not use again. [docs]
- **Flipbooks stop on old phones** → the client turns them off when memory is low. Use few different ones. [docs]
- **The same puff again and again** → `FlipbookStartRandom` on, plus full random rotation. [reported]
- **Too bright in play** → the game's Bloom adds to it. Judge in Play with the real lighting, never in the edit view. [reported]
- **Visible in Studio, missing live** → a path such as `rbxasset://textures/vfxpreview/` exists only in Studio. [reported]
- **A weapon trail lies wrong** → a texture's vertical axis runs along the trail. Draw it as a tall strip. [reported]
