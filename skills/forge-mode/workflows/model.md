# 3D model workflow

For props, weapons, characters and kits. When a picture is the starting point, load `studstax:image-to-3d` for steps 1 to 7. Load the `studstax:game-craft` skill and read `modeling.md`.

1. **Brief.** Use, size in studs, camera distance, style, must it bend, how many are on screen, and who makes it: parts in Studio, Blender, a generator, or an artist. Simple shapes may only need parts.
2. **References** from the front, the side and in use. For a character, a front and side drawing first.
3. **Block out** with simple shapes at true scale. Show the black silhouette beside a character.
   *Done when* the user approves the silhouette. Changing it later costs the most.
4. **Medium shapes, then details.** Clean the topology, and count the triangles.
5. **UVs and textures.** Same sharpness as the other assets.
6. **Rig and skin** if it bends. Test the extreme poses.
7. **Check in the tool:** scale, normals, pivot, names, holes, limits.
8. **Export and import.** Importing uploads, so ask first. Set collision, render detail and anchoring, then place it in `Content` or the map.
9. **Judge it in the game** with the "Check" list: at distance, in the game's light, beside other assets.

- With Blender, write one script that builds the model, run it, then look. Use live control for touch-ups.
- A generated model is a draft: check its license, triangles, UVs, topology and likeness to existing works.
- Keep the source file (`.blend`) and say where it is.
