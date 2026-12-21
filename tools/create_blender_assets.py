"""Run with Blender --background --python tools/create_blender_assets.py.
Authored geometry in metres; exports source .blend and browser GLB.
"""
import bpy
import math
from pathlib import Path
root=Path(__file__).resolve().parent.parent
out=root/'frontend/public/lab/assets/models';out.mkdir(parents=True,exist_ok=True)
source=root/'assets/blender';source.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(name,color,metal=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF');node.inputs['Base Color'].default_value=(*color,1);node.inputs['Metallic'].default_value=metal;node.inputs['Roughness'].default_value=.28
    return m
alloy=material('Aluminium usiné',(.54,.65,.71),.85)
brass=material('Axe en laiton',(.72,.49,.20),.8)
dark=material('Repère vert',(.02,.25,.25),.1)
def cylinder(name,radius,depth,location,mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=radius,depth=depth,location=location,rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.name=name;o.data.materials.append(mat)
    bevel=o.modifiers.new('Arêtes usinées','BEVEL');bevel.width=min(.002,depth/5);bevel.segments=3
    for p in o.data.polygons:p.use_smooth=True
    return o
wheel=cylinder('Roue perforée',.17,.025,(0,0,0),alloy)
for i in range(8):
    a=i*math.tau/8
    bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.025,depth=.08,location=(.105*math.cos(a),0,.105*math.sin(a)),rotation=(math.pi/2,0,0))
    cutter=bpy.context.object
    bpy.context.view_layer.objects.active=wheel
    mod=wheel.modifiers.new('Ajourage','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cutter
    bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(cutter,do_unlink=True)
cylinder('Moyeu',.035,.05,(0,0,0),alloy)
cylinder('Axe rayon 4 mm',.004,.42,(0,0,0),brass)
for y in [-.19,.19]:cylinder('Butée des fils',.008,.006,(0,y,0),brass)
cylinder('Repère de rotation',.009,.002,(.145,-.014,0),dark)
bpy.context.scene.unit_settings.system='METRIC'
bpy.ops.wm.save_as_mainfile(filepath=str(source/'roue-maxwell.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'roue-maxwell.glb'),export_format='GLB',export_apply=True,export_cameras=False,export_lights=False)
print('EduLab Blender asset exported:',out/'roue-maxwell.glb')
