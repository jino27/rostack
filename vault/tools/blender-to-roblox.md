---
id: blender-to-roblox
type: research
status: active
domain: tools
tags: [blender, fbx, glb, export, import, mesh, uv, normals, scale, rig]
aliases: ["Blender to Roblox"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["EL4CTEO/blender-skills", "Roblox/creator-docs"]
docs: ["parts/meshes.md"]
docs_commit: 5ed90bf
related: ["[[stylized-props-and-trees]]", "[[performance-costs]]"]
---

# Blender to Roblox

Limits and export settings are in `game-craft`, modeling. This note is about checking the result.

- **Check the exported file, not the Blender scene.** Import the file into an empty scene and compare size, triangles, materials, bones and clips. [reported]

| Result | Look at |
|---|---|
| 100 times too large or small | Unit scale in the export settings |
| Lying on its side | Forward and up axis |
| Extra parts | Hidden objects and collections that were exported |
| Right at rest, wrong in motion | Bone weights, frame rate, chosen clip |
| Right in Blender, wrong in Studio | Studio's own import limits and settings |

- **One animation per file.** [reported]
- **Two surfaces in the same place flicker.** Delete one, or move it apart. [reported]
- **Parts that float** are often a wrong origin or parent. Look from several sides. [reported]
- **Lower detail for distance is made by Roblox** with `RenderFidelity = Automatic`. Do not send your own. [docs]
- **Write one Python script** for the whole model, and use the Blender connection only to look and repair. [user]
