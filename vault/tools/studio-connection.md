---
id: studio-connection
type: research
status: active
domain: tools
tags: [studio-mcp, execute_luau, screen_capture, playtest, rbxasset]
aliases: ["Working through the Studio connection"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["ohzw/roblox-dev-skills", "TabooHarmony/roblox-brain", "RoDesignerAI/roblox-skills", "Frxctured/roblox-vfxmith", "Roblox/creator-docs"]
docs: ["projects/rojo/index.md"]
docs_commit: 5ed90bf
related: ["[[testing-limits]]", "[[building-in-studio]]"]
---

# Working through the Studio connection

Order of work: `forge-mode`, studio check.

- **Each script starts empty.** Variables from the last call are gone; find objects by name again. [reported]
- **Edit mode changes the place for good.** Test in Play. [tested]
- **Never edit scripts that Rojo owns.** The next sync replaces them. [docs]
- **A screenshot comes about a second late** and misses short flashes. Freeze the effect at the moment, or run it slowly. [reported]
- **A frozen clock shows long flipbooks wrongly.** Judge smoke in real time. [reported]
- **New textures look white or grey** for a few seconds after upload. Wait before judging. [reported]
- **Particles may not age** while Studio's window is hidden. [reported]
- **A model that broke with a permission error** probably tried to load hidden code. Replace it; do not give it more rights. [reported]
