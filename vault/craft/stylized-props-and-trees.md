---
id: stylized-props-and-trees
type: pattern
status: active
domain: modeling
tags: [sword, weapon, tree, bush, leaves, rock, low-poly, normals, blender]
aliases: ["Stylized props and trees"]
created: 2027-01-02
updated: 2027-01-02
verified_on: 2027-01-02
sources: ["video 6", "video 8", "video 21"]
related: ["[[blender-to-roblox]]", "[[building-in-studio]]", "[[image-to-3d]]"]
---

# Stylized props and trees

From three full tutorials (videos 6, 8 and 21 in [[source-registry]]), captions read in full and frames seen. Everything here is the authors' method, `[reported]`, unless marked.

**Blade or other symmetric prop**

1. Work on one half with a mirror. Keep the reference picture behind it.
2. Outline first, then thickness, then inset faces for the blade's planes.
3. Mark only the edges that should look sharp; the rest stays smooth.
   - Each part of the sword (blade, gold, gem, feathers, grip) is its own simple mesh, made from a flat plane traced over the picture and then given depth.
   - Where parts overlap, give each a different depth. Otherwise they cut through each other.
   - Scale inset faces around their own centers, with "Individual Origins".
   - A flat drawing can show shapes that cannot exist in depth. Change them.
4. A handle needs 12 to 16 sides. Straps are a copy of the handle's faces, made slightly larger.
5. Check the face direction before export, and fix what points inward.

**Leaves and bushes**

1. Leaves are flat cards around a simple round shape.
2. **Copy the normals of a sphere onto the cards** (Blender: Data Transfer, Face Corner Data, Custom Normals, with the sphere placed in the middle of the bush). Turn every card to face outward first. The whole bush is then lit as one soft ball instead of many flat planes.
3. Use `SurfaceAppearance` with alpha mode Transparency, double-sided, and a white roughness picture to remove shine.
4. **Dark lines around leaves** → the color under the transparent area is black. Spread the leaf color outward in the picture. The same fix works for smoke and dust.
5. Paint the leaves white, and color them with `SurfaceAppearance.Color`. One picture then serves every tree, and a new picture changes every tree without Blender.
6. Blur the leaf picture a little for a fluffy look, and repair its edges again afterwards. Too much looks like a cloud.
7. Turn the whole tree before judging it. It must look round from every side.

**Rocks**

1. A cube, subdivided and displaced with a Voronoi texture, then reduced (Decimate) until only large planes remain. Or bevel and pull a cube by hand.
2. Flatten each plane by merging the points in its middle.
3. A base picture of soft patches in nearly the same color.
4. **Paint a lighter line on some of the edges, not all.** That line is what reads as "stylized". Moss or grass color on top.

**Painting a rock or cliff by hand** (video 21)

1. Keep some edges hard and some soft: smooth shading, then mark only the wanted edges as sharp.
2. Paint in flat light, so that the viewport's shadows do not mislead you.
3. Top brightest, sides darker. The flat shape now looks solid.
4. Give each plane its own slightly different tone. Then break the gray with faint green and red patches.
5. Thin light line on some edges, best where a dark plane meets a bright one. Paint it wide, then cut it back with the colors beside it.
6. Grass on top in two greens: the dull one first, the bright one over it.
7. In Studio, use `SurfaceAppearance` with a white roughness picture against shine.
8. **Paint from every side.** The author painted from one angle only, and the other sides look unfinished. [watched]

**Anything else, such as fences and crates:** simple model, base picture, light edges by hand, two or three variants, then build with them.

**Sunny cartoon light:** dark blue `Ambient` and `OutdoorAmbient`, a light yellow `ColorShift_Top`, lower environment scales for deeper shadows, and a little more saturation. This is the game's light, so an asset must never change it by itself.

- Overlapping see-through cards are drawn again and again. Use few large ones. [reported]
- **The author's "secret":** a leaf-colored `PointLight` above the crown and a weak blue one below. It does look richer. [watched] One or two lights per tree is too much for a forest, so use it on a few hero trees, and measure.
