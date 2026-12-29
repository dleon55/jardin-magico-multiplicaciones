import bpy, sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1])
a=bpy.data.objects["Armature"]
print("ARMOBJ", tuple(round(x,2) for x in a.location), tuple(round(x,2) for x in a.rotation_euler), tuple(round(x,2) for x in a.scale))
def r(b,n=0):
    print("B", "  "*n+b.name, tuple(round(x,2) for x in b.head_local), "->", tuple(round(x,2) for x in b.tail_local), "con" if b.use_connect else "")
    for c in b.children: r(c,n+1)
for b in a.data.bones:
    if not b.parent: r(b)
for m in bpy.data.materials:
    if m.node_tree: print("MAT", m.name, [(n.type, getattr(getattr(n,'image',None),'name',None)) for n in m.node_tree.nodes])
    else: print("MAT", m.name, "sin nodos", [ (s.texture.name, getattr(getattr(s.texture,'image',None),'name',None)) for s in getattr(m,'texture_slots',[]) if s])
for o in bpy.data.objects:
    if o.type=="MESH": print("O", o.name, [s.material.name if s.material else None for s in o.material_slots], tuple(round(x,2) for x in o.location), tuple(round(x,2) for x in o.scale), o.parent.name if o.parent else None, o.parent_bone)
