"""Compare a 3D model with its reference picture, and check Roblox's mesh limits.

  blender -b --factory-startup --python-exit-code 1 --python match.py -- \
      --model anvil.glb --ref anvil.png --az 30 --el 30 --out match.png

--az   camera angle around the model: 0 = front (from -Y), 90 = from +X (the model's left when it faces -Y)
--el   camera height angle: 0 = level, 90 = straight down
--lens focal length in mm; 0 (default) = no perspective
--fit  also try nearby angles and report the best one

Writes a sheet: reference, model, difference (red = missing, blue = too much).
Prints one line of JSON. Needs only Blender. Reads the model; never changes it.
"""
import argparse
import json
import math
import os
import sys
import tempfile

import bpy
import numpy as np
from mathutils import Matrix, Vector

SIZE = 512
MAX_TRIANGLES = 20000  # one mesh, Roblox general specifications


def load_model(path):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".blend":
        bpy.ops.wm.open_mainfile(filepath=path)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        if ext in (".glb", ".gltf"):
            bpy.ops.import_scene.gltf(filepath=path)
        elif ext == ".fbx":
            bpy.ops.import_scene.fbx(filepath=path)
        elif ext == ".obj":
            bpy.ops.wm.obj_import(filepath=path)
        else:
            sys.exit(f"Cannot read {ext}. Use .blend, .glb, .gltf, .fbx or .obj.")
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and not o.hide_render]
    if not meshes:
        sys.exit("The file has no visible mesh.")
    return meshes


def measure(meshes):
    """World-space points, and the facts Roblox's importer cares about."""
    graph = bpy.context.evaluated_depsgraph_get()
    points, parts, problems = [], [], []
    for obj in meshes:
        ev = obj.evaluated_get(graph)
        mesh = ev.to_mesh()
        mesh.calc_loop_triangles()
        tris = len(mesh.loop_triangles)
        co = np.empty(len(mesh.vertices) * 3)
        mesh.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3) @ np.array(ev.matrix_world.to_3x3()).T + np.array(ev.matrix_world.translation)
        points.append(co)
        # Exported files repeat a point at every sharp edge and UV seam, so join points by place first.
        step = max(float(np.ptp(co, 0).max()) * 1e-5, 1e-9)
        place = np.unique(np.round(co / step).astype(np.int64), axis=0, return_inverse=True)[1].ravel()
        uses = {}
        for poly in mesh.polygons:
            for a, b in poly.edge_keys:
                key = tuple(sorted((int(place[a]), int(place[b]))))
                if key[0] != key[1]:
                    uses[key] = uses.get(key, 0) + 1
        open_edges = sum(1 for n in uses.values() if n == 1)
        parts.append({"name": obj.name, "triangles": tris})
        if tris > MAX_TRIANGLES:
            problems.append(f"{obj.name}: {tris} triangles, over Roblox's {MAX_TRIANGLES}")
        if open_edges:
            problems.append(f"{obj.name}: {open_edges} open edges, not watertight")
        if not mesh.uv_layers:
            problems.append(f"{obj.name}: no UVs")
        if not any(slot.material for slot in obj.material_slots):
            problems.append(f"{obj.name}: no material, so its color was lost")
        if len(obj.material_slots) > 1:
            problems.append(f"{obj.name}: {len(obj.material_slots)} materials, Roblox allows one per mesh")
        ev.to_mesh_clear()
    return np.concatenate(points), parts, problems


def setup_render():
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    shading = scene.display.shading
    shading.light = "STUDIO"
    textured = False
    for material in bpy.data.materials:
        for node in material.node_tree.nodes if material.node_tree else []:
            if node.type == "BSDF_PRINCIPLED":  # the fast renderer ignores shader nodes, so hand it the color
                material.diffuse_color = node.inputs["Base Color"].default_value
            textured = textured or node.type == "TEX_IMAGE"
    shading.color_type = "TEXTURE" if textured else "MATERIAL"
    shading.show_cavity = True
    camera = bpy.data.objects.new("match_camera", bpy.data.cameras.new("match_camera"))
    scene.collection.objects.link(camera)
    scene.camera = camera
    return scene, camera


def aim(camera, points, az, el, lens):
    """Point the camera at the model and frame all of it."""
    a, e = math.radians(az), math.radians(el)
    back = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    rotation = back.to_track_quat("Z", "Y").to_matrix()
    local = points @ np.array(rotation)  # camera space: x right, y up, z toward the camera
    low, high = local.min(0), local.max(0)
    middle = (low + high) / 2
    extent = max(high[0] - low[0], high[1] - low[1]) * 1.1
    depth = high[2] - low[2]
    cam = camera.data
    if lens:
        cam.type, cam.lens = "PERSP", lens
        distance = depth / 2 + extent / 2 / math.tan(cam.angle / 2)
    else:
        cam.type, cam.ortho_scale = "ORTHO", extent
        distance = depth + extent
    cam.clip_start, cam.clip_end = distance / 1000, distance * 10
    place = rotation @ Vector((middle[0], middle[1], middle[2] + distance))
    camera.matrix_world = Matrix.Translation(place) @ rotation.to_4x4()


def read_image(path):
    image = bpy.data.images.load(path, check_existing=False)
    image.colorspace_settings.name = "Non-Color"  # keep the file's own values
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    bpy.data.images.remove(image)
    return pixels.reshape(height, width, 4)[::-1]


def render(scene, folder):
    scene.render.filepath = os.path.join(folder, "view.png")
    bpy.ops.render.render(write_still=True)
    return read_image(scene.render.filepath)


def mask_of(picture, tolerance):
    """The subject: from transparency when there is any, otherwise whatever differs from the corners."""
    if picture[..., 3].min() < 0.98:
        return picture[..., 3] > 0.5
    k = max(2, min(picture.shape[:2]) // 50)
    corners = [picture[:k, :k], picture[:k, -k:], picture[-k:, :k], picture[-k:, -k:]]
    background = np.median(np.concatenate([c[..., :3].reshape(-1, 3) for c in corners]), 0)
    return np.abs(picture[..., :3] - background).max(-1) > tolerance


def fit_square(picture, mask):
    """Cut out the subject, scale its longer side to the sheet, and center it."""
    rows, cols = np.where(mask.any(1))[0], np.where(mask.any(0))[0]
    if not len(rows):
        sys.exit("No subject found. Cut the background out, or change --tolerance.")
    top, bottom, left, right = rows[0], rows[-1] + 1, cols[0], cols[-1] + 1
    scale = (SIZE - 24) / max(bottom - top, right - left)
    h, w = max(1, round((bottom - top) * scale)), max(1, round((right - left) * scale))
    ys = top + np.minimum((np.arange(h) / scale).astype(int), bottom - top - 1)
    xs = left + np.minimum((np.arange(w) / scale).astype(int), right - left - 1)
    out, out_mask = np.zeros((SIZE, SIZE, 4), np.float32), np.zeros((SIZE, SIZE), bool)
    y, x = (SIZE - h) // 2, (SIZE - w) // 2
    out[y:y + h, x:x + w] = picture[np.ix_(ys, xs)]
    out_mask[y:y + h, x:x + w] = mask[np.ix_(ys, xs)]
    return out, out_mask, w / h


def overlap(a, b):
    return float((a & b).sum() / max(1, (a | b).sum()))


def band_differences(ref, model, bands=10):
    """Per horizontal band, top to bottom: how much wider the model is, in parts of the subject's size."""
    size = SIZE - 24
    return [round(float(m.sum(1).mean() - r.sum(1).mean()) / size, 3)
            for r, m in zip(np.array_split(ref, bands), np.array_split(model, bands))]


def save_sheet(path, ref, ref_mask, model, model_mask):
    gray = np.array([0.45, 0.45, 0.45])
    panels = [np.where(mask[..., None], picture[..., :3], gray)
              for picture, mask in ((ref, ref_mask), (model, model_mask))]
    diff = np.full((SIZE, SIZE, 3), 0.12)
    diff[ref_mask & model_mask] = (0.75, 0.75, 0.75)
    diff[ref_mask & ~model_mask] = (0.9, 0.2, 0.15)
    diff[model_mask & ~ref_mask] = (0.2, 0.45, 1.0)
    sheet = np.ones((SIZE, SIZE * 3, 4), np.float32)
    sheet[..., :3] = np.concatenate(panels + [diff], 1)
    image = bpy.data.images.new("sheet", SIZE * 3, SIZE, alpha=True)
    image.colorspace_settings.name = "Non-Color"
    image.pixels.foreach_set(sheet[::-1].ravel())
    image.filepath_raw, image.file_format = path, "PNG"
    image.save()


def main():
    parser = argparse.ArgumentParser(prog="match.py")
    parser.add_argument("--model", required=True)
    parser.add_argument("--ref", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--az", type=float, default=0)
    parser.add_argument("--el", type=float, default=0)
    parser.add_argument("--lens", type=float, default=0)
    parser.add_argument("--tolerance", type=float, default=0.12)
    parser.add_argument("--fit", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    for name in ("model", "ref", "out"):
        setattr(args, name, os.path.abspath(getattr(args, name)))

    meshes = load_model(args.model)
    points, parts, problems = measure(meshes)
    picture = read_image(args.ref)
    ref, ref_mask, ref_ratio = fit_square(picture, mask_of(picture, args.tolerance))
    scene, camera = setup_render()

    with tempfile.TemporaryDirectory() as folder:
        def view(az, el):
            aim(camera, points, az, el, args.lens)
            shot = render(scene, folder)
            return fit_square(shot, shot[..., 3] > 0.5)

        best = None
        if args.fit:
            center = (args.az, args.el)
            for step in (10, 4, 2):
                tried = [(overlap(ref_mask, view(center[0] + i * step, center[1] + j * step)[1]),
                          center[0] + i * step, center[1] + j * step)
                         for i in (-1, 0, 1) for j in (-1, 0, 1)]
                best = max(tried)
                center = best[1:]
        model, model_mask, model_ratio = view(args.az, args.el)
        save_sheet(args.out, ref, ref_mask, model, model_mask)

    size = points.max(0) - points.min(0)
    result = {
        "overlap": round(overlap(ref_mask, model_mask), 3),
        "width_to_height": {"reference": round(ref_ratio, 3), "model": round(model_ratio, 3)},
        "band_differences": band_differences(ref_mask, model_mask),
        "size_xyz": [round(float(v), 3) for v in size],
        "triangles": sum(p["triangles"] for p in parts),
        "parts": parts,
        "problems": problems,
        "sheet": args.out,
    }
    if best:
        result["best_angle"] = {"az": best[1], "el": best[2], "overlap": round(best[0], 3)}
    print("MATCH " + json.dumps(result))


main()
