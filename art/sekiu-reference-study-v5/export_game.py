import bpy, os, math
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE,'sekiu-reference-study.blend'))
for o in list(bpy.context.scene.objects):
 if o.type in {'CAMERA','LIGHT'} or o.name.startswith(('Water','Surface contact','Small water')):bpy.data.objects.remove(o,do_unlink=True)
# Export conventional glTF-compatible materials, preserving the study's authored colors.
for m in bpy.data.materials:
 c=m.diffuse_color[:];m.use_nodes=True;m.node_tree.nodes.clear();out=m.node_tree.nodes.new('ShaderNodeOutputMaterial');bs=m.node_tree.nodes.new('ShaderNodeBsdfPrincipled');bs.inputs['Base Color'].default_value=c;bs.inputs['Roughness'].default_value=.95;bs.inputs['Specular IOR Level'].default_value=.15;m.node_tree.links.new(bs.outputs[0],out.inputs[0])
meshes=[]
for o in list(bpy.context.scene.objects):
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 if o.type=='CURVE':bpy.ops.object.convert(target='MESH');o=bpy.context.object
 for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
 # Keep all vertex locations in the common rest coordinate frame.
 for v in o.data.vertices:v.co=o.matrix_world@v.co
 o.matrix_world.identity();meshes.append(o)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# Eyelid shape key compresses the visible eye along the face-up direction.
for o in meshes:
 if o.name.startswith(('Eye facing','Eye catchlight')):
  o.shape_key_add(name='Basis');closed=o.shape_key_add(name='Closed')
  center=sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices)
  up=Vector((0,.714,.70)).normalized()
  for v in closed.data:
   delta=v.co-center;v.co-=up*delta.dot(up)*.90
def sy(y):return y
bpy.ops.object.armature_add();rig=bpy.context.object;rig.name='SekiuArmature';bpy.ops.object.mode_set(mode='EDIT');rig.data.edit_bones.remove(rig.data.edit_bones[0])
def bone(n,h,t,parent=None):
 b=rig.data.edit_bones.new(n);b.head=h;b.tail=t
 if parent:b.parent=rig.data.edit_bones[parent]
 return b
bone('Root',(0,0,.20),(0,.3,.20));bone('Spine',(0,-.45,.20),(0,.12,.22),'Root');bone('Chest',(0,.12,.22),(0,.51,.27),'Spine');bone('Head',(0,.56,.29),(0,.79,.47),'Chest')
for side,suff in [(-1,'L'),(1,'R')]:
 bone('Arm.'+suff,(side*.26,.45,.30),(side*.35,.14,.34),'Chest')
 bone('Paw.'+suff,(side*.35,.14,.34),(side*.10,.19,.455),'Arm.'+suff)
 bone('Foot.'+suff,(side*.24,-1.01,.19),(side*.29,-1.34,.31),'Root')
bone('Tail',(0,-1.02,.12),(.07,-1.43,.09),'Root')
bone('Tail.tip',(.07,-1.43,.09),(.08,-1.66,.085),'Tail')
bpy.ops.object.mode_set(mode='OBJECT')
for o in meshes:
 o.parent=rig;mod=o.modifiers.new('Sekiu deformation rig','ARMATURE');mod.object=rig
 groups={n:o.vertex_groups.new(name=n) for n in [b.name for b in rig.data.bones]}
 for v in o.data.vertices:
  n=o.name;x,y,z=v.co
  if n.startswith('Continuous reclining'):
   chest=max(0,min(1,(y+.05)/.5));head=max(0,min(1,(y-.52)/.22));spine=max(0,min(1,(y+.5)/.6));weights={'Root':(1-chest)*(1-spine),'Spine':(1-chest)*spine,'Chest':chest*(1-head),'Head':chest*head}
  elif n.startswith(('Near forearm','Far forearm')):
   side='L' if n.startswith('Near') else 'R';mix=max(0,min(1,(.33-abs(x))/.13));weights={'Arm.'+side:1-mix,'Paw.'+side:mix}
  elif n.startswith('Webbed hind'):weights={'Foot.'+('L' if x<0 else 'R'):1}
  elif n.startswith('Short tapered'):
   tip=max(0,min(1,(sy(-1.24)-y)/.22));weights={'Tail':1-tip,'Tail.tip':tip}
  else:weights={'Head':1}
  for key,w in weights.items():
   if w>0:groups[key].add([v.index],w,'REPLACE')
# Local palm contact points travel with the wrist; props use their actual midpoint.
for side,suffix in [(-1,'L'),(1,'R')]:
 anchor=bpy.data.objects.new('Grip.'+suffix,None);bpy.context.collection.objects.link(anchor)
 anchor.parent=rig;anchor.parent_type='BONE';anchor.parent_bone='Paw.'+suffix
 bpy.context.view_layer.update()
 anchor.matrix_world.translation=(side*.10,.19,.455)
# Named anchor follows the chest; Three.js attaches the finite food object here.
# No motion is claimed in the file: the app drives the exported bones with damped poses.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'sekiu-game-rig.blend'))
out=os.path.abspath(os.path.join(HERE,'../../app/public/birthday/sekiu-rig.glb'));os.makedirs(os.path.dirname(out),exist_ok=True)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=False,export_skins=True,export_yup=True)
print('Exported',out,'meshes',len(meshes),'bones',len(rig.data.bones))
