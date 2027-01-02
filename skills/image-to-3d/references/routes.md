# Routes in detail

## Blender script

1. One script builds the whole model, so it can be run again after every change. Put the measured numbers at the top, each with where it came from, or "guess".
2. **Find the camera** from a part with right angles, such as a tabletop. Measure how steeply its two edges run in the picture. Then let `--fit` correct it.
3. **Choose the method for each part by its shape:**

   | The part | Build it as |
   |---|---|
   | Round around an axis: pot, wheel, handle | An outline spun around the axis |
   | Flat with an outline: blade, sign, gear | The outline, given thickness, then thinner toward its edges |
   | Changes along its length: horn, limb, body, anvil | Rings of points at several places along it, joined |
   | Box-like | A box with beveled edges |
   | Repeated: rivets, planks | One made well, then copied with small differences |
   | Soft: sack, pillow, creature | Rings, then smoothing. If it still looks stiff, change the route |

4. Parts need real thickness and must sink into each other a little. Join them into one closed mesh, unless they move or have another material.
   Blender's Boolean can leave an empty material slot behind, and the color is then lost on export. Clear the slots before adding the material.
5. A small bevel on hard edges catches the light and does much of the "finished" look.
6. Lay out UVs, then color. Stylized painting steps: [stylized props and trees](../../../vault/craft/stylized-props-and-trees.md).

For a hero asset with a rig, several detail levels or baked textures, a larger skill such as `blender-image-to-3d` may be installed. Use its scripts; Roblox's limits here still win.

## Studio and code

- **By tool:** `store_image` with the file's path gives an address. Pass it to `generate_procedural_model` as the reference image. These tools exist only while Studio is connected.
- **In code** (server):

  ```lua
  local ok, model = pcall(function()
  	return GenerationService:GenerateModelAsync({
  		Image = Content.fromAssetId(IMAGE_ID), -- an uploaded picture
  		TextPrompt = "wooden cart",
  		Size = Vector3.new(8, 5, 4), -- only a hint
  		MaxTriangles = 4000,
  	}, { SchemaDefinition = { Groups = { "body", "left wheel", "right wheel" } } })
  end)
  ```

  Give `Image`, `TextPrompt` or both. `PredefinedSchema = "Body1"` gives one mesh, and `"Car5"` a body and four wheels. It waits, and it throws on refusal or time-out. Afterward scale with `Model:ScaleTo`, and anchor the parts. If players can use it, the game's content questionnaire must say so.
- **`/segment_mesh`** in Assistant cuts an imported mesh into up to five named parts. Early preview.

## Outside generators

Tripo, Meshy, Hunyuan3D and others. They change monthly, so check today's price, license and whether the picture becomes public. If the user has one connected as an MCP, use that.

- **On this computer:** projects such as TRELLIS Studio and AssetFurnace are free, but report graphics cards of 12 to 24 GB. Check with `nvidia-smi` before suggesting one.
- Generate one object at a time. Change one setting at a time. Keep the best two and let the user choose.
- **Exact surface lettering, faces and logos** come back slightly wrong. Put them back from the picture.

**Repair every generated model:**

1. Run the comparison, and look at the back and the underside.
2. Scale, direction and pivot: the bottom center for props, the grip for weapons.
3. Delete loose crumbs and inner layers. Close the holes.
4. Reduce the triangles to what the distance needs, then bake the lost detail into a normal map. Look at the outline again.
5. One material and one UV set per mesh. Remove light painted into the color.
6. Cut off what must move, and close both cuts.
7. A character needs clean loops at the joints. If it has none, rebuild the joints or keep it rigid.

## Sources

Roblox docs at `5ed90bf`: [Model generation](https://create.roblox.com/docs/parts/model-generation), [GenerationService](https://create.roblox.com/docs/reference/engine/classes/GenerationService), [Assistant guide](https://create.roblox.com/docs/assistant/guide), [Studio MCP](https://create.roblox.com/docs/studio/mcp). Ideas from img2threejs, AssetFurnace, TRELLIS Studio and blender-image-to-3d: see `THIRD_PARTY_NOTICES.md`.
