---
id: image-to-3d
type: research
status: active
domain: tools
tags: [image, picture, concept-art, photo, reference, generator, tripo, meshy, trellis, generatemodelasync, mesh]
aliases: ["Image to 3D", "Picture to 3D model"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["Roblox/creator-docs", "img2threejs/img2threejs", "Bingeljell/image-to-3dlab", "yoslo59/TRELLIS-Studio", "blender-image-to-3d", "video 22", "own trial"]
docs: ["parts/model-generation.md", "reference/engine/classes/GenerationService.yaml", "assistant/guide.md", "studio/mcp.md"]
docs_commit: 5ed90bf
related: ["[[blender-to-roblox]]", "[[stylized-props-and-trees]]", "[[studio-connection]]"]
---

# Image to 3D

The steps are in the `image-to-3d` skill. These are the facts behind it.

**Roblox's own ways**

- `GenerationService:GenerateModelAsync` takes an `Image`, a `TextPrompt`, or both, with `MaxTriangles` and named parts (`SchemaDefinition.Groups`). `GenerateMeshAsync` takes text only and will be retired. [docs]
- Studio's MCP tool `generate_procedural_model` takes a reference picture, loaded with `store_image` from a local file. The MCP tool `generate_mesh` takes text only. [docs]
- In Assistant, `/generate_mesh` takes a picture or text, not both. [docs]
- Procedural models: 50 in any 24 hours. [docs]
- `/segment_mesh` cuts an imported mesh into at most five named parts at a time. Early preview. [docs]
- None of these was run here yet.

**Our trial: an anvil from one small AI-made picture**

- A Blender script from measured proportions was recognizable on its first run: overlap 0.85. After one correction: 0.88, closed, 1,736 triangles. Shape only, plain color, not imported into Roblox. [tested]
- **The picture contradicted itself.** Its top and its feet fit different camera angles, so a perfect match was impossible. [tested]
- **The number hardly moved while the look improved a lot.** Use the picture of differences, not the number. [tested]
- Exported glTF repeats points at sharp edges. A check for holes must join them by place first. [tested]

**Claims from other projects**

- Flat cartoon pictures, T-poses, held objects and loose hair make generators fail. Soft shading, an A-pose and a plain background help. [reported]
- Generators redraw the picture, so small text, logos and faces come back slightly wrong. [reported]
- Free generators on your own computer report 12 to 24 GB of graphics memory. [reported]
- Generate a character in parts, join them in Blender, then bake the fine detail into a normal map. [reported] Video 22; its maker promotes one generator.
