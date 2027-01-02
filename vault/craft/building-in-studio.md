---
id: building-in-studio
type: pattern
status: active
domain: level design
tags: [map, parts, union, zone, arena, lobby, house, build]
aliases: ["Building with parts and maps in Studio"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["ohzw/roblox-dev-skills"]
related: ["[[stylized-props-and-trees]]", "[[performance-costs]]", "[[studio-connection]]"]
---

# Building with parts and maps in Studio

- **Plan three things first:** total size, how it is played, and the named zones. "A town" is not enough; "a square, three houses and a shop" is. [reported]
- **Order:** ground and borders, zone shells, landmarks, filling, then light and spawns. Look at it after each. [reported]
- **Place everything relative to an origin part,** so that a zone can move. [reported]
- **Read positions back from Studio** before building on them. Do not trust memory. [reported]
- **Split large builds** into calls of about 20 to 40 parts, and find the folder again at the start of each call. [reported]
- **Paths:** at least 6 studs wide, main ones 10 or more. [reported]
- **Zones differ** in main material, accent color and landmark shape. [reported]
- **Hollow means cut.** A sink or a seat is carved with `SubtractAsync`, not a block placed on top. Cut slightly deeper than the surface, and check that the result exists. [reported]
- **Check at the end:** all parts anchored, no default grey plastic, nothing under the floor, every zone reachable, a character standing beside it. [reported]
