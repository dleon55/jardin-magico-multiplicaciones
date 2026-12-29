# Uso: python conv_ph.py entrada.gltf salida.glb caras_objetivo
import bpy, sys
ent, sal, obj = sys.argv[-3], sys.argv[-2], int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ent)
ms = [o for o in bpy.data.objects if o.type == "MESH"]
for o in ms: print("PIEZA", o.name, len(o.data.polygons), [s.material.name for s in o.material_slots], tuple(round(x, 2) for x in o.dimensions), tuple(round(x, 2) for x in o.location))
tot = sum(len(o.data.polygons) for o in ms)
if tot > obj:
    for o in ms:
        m = o.modifiers.new("d", "DECIMATE"); m.ratio = obj / tot
for m in bpy.data.materials:
    if m.node_tree:
        for n in list(m.node_tree.nodes):
            if n.type == "TEX_IMAGE": m.node_tree.nodes.remove(n)
bpy.ops.export_scene.gltf(filepath=sal, export_format="GLB", export_apply=True, export_yup=True, export_animations=False, export_image_format="NONE", export_tangents=False)
print("LISTO", tot, "->", obj)
