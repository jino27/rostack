# 3D models, characters and textures

## Principles

1. **Silhouette first.** Fill the model with black. It must still be recognizable at the size the player sees it. Settle this with simple shapes before any detail.
2. **Three sizes of form.** Large shapes make the outline, medium shapes break it up, small details go where you want attention. Finish each size before starting the next.
3. **Rest areas.** Group detail in one or two focal places and leave the rest plain. Divide unevenly: roughly two to one, not halves.
4. **Exaggerate for distance.** Thick handles, big heads, chunky edges. Long thin parts vanish and flicker.
5. **Shape language.** Round is friendly, square is solid, pointed is dangerous. Use one leading shape per character.
6. **Value leads the eye.** Put the strongest light and dark contrast where the player should look, usually the face, upper body or the working end of a weapon.
7. **Consistent world.** The same bevel size, texture sharpness, proportions and amount of detail across all assets. One realistic prop in a stylized game looks like a mistake.
8. **Spend geometry on the outline and the joints.** Remove edges that change neither. Put small surface detail in the texture.
9. **Clean topology where it bends.** Loops around elbows, knees and mouth. Avoid long thin triangles.
10. **Say how it was made and used.** Joints, straps and wear belong where they would really be.

**Characters:** tell them apart by outline alone, then by color. Design the idle pose with the body. Check at gameplay distance and among other characters.

## In Roblox

Limits from Roblox's docs, checked 2027-01-02. Avatar items have their own, smaller limits.

| Item | Limit or setting |
|---|---|
| One mesh | 20,000 triangles at most. Most props need far fewer |
| Geometry | Watertight, no zero-thickness faces, quads where possible |
| Skinning | At most 4 bones per vertex, none on the root bone |
| Materials and UVs | One material and one UV set per mesh, inside 0 to 1 |
| Normal maps | OpenGL, tangent space |
| Texture size | About 256 px for 5 studs, 512 for 10, 1024 for 20 |

- **Blender to FBX:** apply transforms; Path Mode "Copy" with Embed Textures; Apply Scalings "FBX Unit Scale"; Add Leaf Bones off; Bake Animation off unless exporting one.
- **Name every mesh uniquely and keep the names.** Studio's Reimport matches by name and keeps the settings made in Studio.
- **`CollisionFidelity`:** `Box` for small props, `Hull` for simple shapes. Precise collision is costly. For complex shapes, turn collision off and add simple invisible parts.
- **`RenderFidelity`:** `Automatic`, so detail drops with distance.
- **Reuse meshes.** Copies of the same mesh and texture are drawn together. Vary them by size, rotation and color.
- Meshes live in `ReplicatedStorage/Content` or the map, not in Rojo's code folders. Importing uploads the asset, so ask first.

**Steps for blades, leaves and rocks:** [stylized props and trees](../../../vault/craft/stylized-props-and-trees.md). **Checking an export:** [Blender to Roblox](../../../vault/tools/blender-to-roblox.md).

## Check

- The black silhouette is recognizable at gameplay distance.
- It matches a neighboring asset in scale, sharpness and style. Stand a character beside it.
- Triangles, textures and bones are within the limits; the count is reported.
- Faces point outward, no holes, no flicker from overlapping faces, pivot where it is held or placed.
- Posed at its extremes, a skinned model does not tear or collapse.
- Collision matches what the player expects to touch.

## Sources

[Warframe basic art guide](https://www.warframe.com/en/steamworkshop/basic-art-guide); Valve, [Illustrative rendering in Team Fortress 2](https://www.cs.princeton.edu/courses/archive/fall07/cos597B/papers/mitchell-team-fortress.pdf), read in summary; Android, [Geometry](https://developer.android.com/games/optimize/geometry), read in summary; Roblox, [General specifications](https://create.roblox.com/docs/art/modeling/specifications), [Texture specifications](https://create.roblox.com/docs/art/modeling/texture-specifications), [Export settings](https://create.roblox.com/docs/art/modeling/export-requirements), [Reimport](https://create.roblox.com/docs/art/modeling/reimport).
