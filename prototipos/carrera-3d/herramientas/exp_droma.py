import bpy, sys
ent, dirsal = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=ent)
for n in ("Diffuse", "Normal1.png", "Normal2.png", "Raptor Eye.png"):
    im = bpy.data.images[n]; im.filepath_raw = f"{dirsal}/{n.replace('.png','').replace(' ','_')}.png"; im.file_format = "PNG"; im.save()
for o in list(bpy.data.objects):
    if o.type in ("CAMERA", "LIGHT") or o.name == "Plane": bpy.data.objects.remove(o)
arm = bpy.data.objects["Armature"]
for o in bpy.data.objects:
    if o.type == "MESH":
        for m in list(o.modifiers):
            if m.type == "SUBSURF": o.modifiers.remove(m)
        while o.data.color_attributes: o.data.color_attributes.remove(o.data.color_attributes[0])
        if "Normal2" in o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers["Normal2"])
        print("UV", o.name, [u.name for u in o.data.uv_layers], len(o.data.polygons))
ojo = bpy.data.objects["Eye"]; mw = ojo.matrix_world.copy()
ojo.parent = arm; ojo.parent_type = "BONE"; ojo.parent_bone = "Bone.016"; ojo.matrix_world = mw
bpy.ops.export_scene.gltf(filepath=f"{dirsal}/droma.glb", export_format="GLB", export_animations=False, export_yup=True, export_apply=True, export_materials="NONE" if False else "EXPORT", export_image_format="NONE")
print("LISTO")
