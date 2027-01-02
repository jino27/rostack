---
id: performance-costs
type: research
status: active
domain: performance
tags: [lag, fps, memory, draw-calls, hitch, studio, meshpart, pooling]
aliases: ["What costs performance"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "TabooHarmony/roblox-brain"]
docs: ["performance-optimization/improve.md"]
docs_commit: 5ed90bf
related: ["[[streaming]]", "[[physics-and-ownership]]", "[[particles-and-highlights]]"]
---

# What costs performance

Order of work: the `performance` workflow. Measured numbers here come from other projects, so use them to choose what to measure.

- **Slow in Studio, fine live** → Studio runs the server and client together. Confirm on a published game and a phone. [reported]
- **About 15 frames per second in an unattended test** → Studio slows down when its window is not in front. Throw that measurement away. [reported]
- **Many different meshes are costly; copies of one are cheap.** 20,800 parts drew in about 31 calls; the same build as 331 different meshes took about 295. [reported]
- **Invisible collision parts still cost memory.** Use a few large boxes. [reported]
- **Building many parts is slow** → build under a folder with no parent, in small slices of time, then attach once: 0.6 ms instead of 12.3 ms for 1,657 parts. [reported]
- **Limit work by time, not by number,** because each item gets dearer as the map grows. [reported]
- **Memory grows with every player who joins** → connections and tables are not cleaned up. Check `Workspace.PlayerCharacterDestroyBehavior`. [docs]
- **One script per prop does not scale.** Use tags and one system. [reported]
- **First-use hitch** → load during the wind-up or earlier, and measure it. [reported]
