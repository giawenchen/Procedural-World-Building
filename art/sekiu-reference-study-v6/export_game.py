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
  up=Vector((0,.714,.70)).normalized();forward=Vector((0,-.70,.714)).normalized()
  for v in closed.data:
   delta=v.co-center
   # A closed lid is a fine curved seam, not an eye-shaped bulge seen edge-on.
   v.co-=up*delta.dot(up)*.95+forward*delta.dot(forward)*.85
   v.co+=up*(.003*(1-min(1,(delta.x/.049)**2)))
# Expressions deform the actual muzzle, cheeks, mouth, ears and eye openings.
F=Vector((0,-.70,.714)).normalized();U=Vector((0,.714,.70)).normalized();C=Vector((0,.79,.47))
for o in meshes:
 if o.name.startswith(('Rounded skull','Quiet mouth','Short philtrum','Whisker','Small rear ear','Eye facing','Eye catchlight')):
  if not o.data.shape_keys:o.shape_key_add(name='Basis')
  for name in ['Relaxed','Alert','Chew']:
   key=o.shape_key_add(name=name)
   center=sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices)
   for v in key.data:
    p=v.co-C;x=p.x;up=p.dot(U);front=p.dot(F)
    cheek=math.exp(-((abs(x)-.16)/.13)**2-((up+.08)/.13)**2)*max(0,min(1,front/.15))
    if o.name.startswith('Rounded skull'):
     if name=='Relaxed':v.co+=U*(.012*cheek)+F*(.008*cheek)
     if name=='Alert':v.co+=F*(.009*cheek)-U*(.009*cheek)
     if name=='Chew':v.co+=U*(-.020*cheek)+F*(.016*cheek)
    elif o.name.startswith(('Quiet mouth','Short philtrum')):
     if name=='Relaxed':v.co+=U*(.009*abs(x)/.04)
     if name=='Alert':v.co-=U*.006
     if name=='Chew':v.co-=U*(.025*max(0,1-abs(x)/.06));v.co+=F*.004
    elif o.name.startswith(('Eye facing','Eye catchlight')):
     d=(v.co-center).dot(U)
     if name=='Relaxed':v.co-=U*d*.28
     if name=='Alert':v.co+=U*d*.09
     if name=='Chew':v.co-=U*d*.16
    elif o.name.startswith('Small rear ear'):
     if name=='Relaxed':v.co-=U*.013
     if name=='Alert':v.co+=U*.013+F*.010
    elif name=='Chew':v.co+=F*.006-U*.006

def sy(y):return y
bpy.ops.object.armature_add();rig=bpy.context.object;rig.name='SekiuArmature';bpy.ops.object.mode_set(mode='EDIT');rig.data.edit_bones.remove(rig.data.edit_bones[0])
def bone(n,h,t,parent=None):
 b=rig.data.edit_bones.new(n);b.head=h;b.tail=t
 if parent:b.parent=rig.data.edit_bones[parent]
 return b
bone('Root',(0,0,.20),(0,.3,.20));bone('Spine',(0,-.45,.20),(0,.12,.22),'Root');bone('Chest',(0,.12,.22),(0,.51,.27),'Spine');bone('NeckBase',(0,.46,.25),(0,.60,.30),'Chest');bone('Neck',(0,.60,.30),(0,.72,.38),'NeckBase');bone('Head',(0,.72,.38),(0,.85,.49),'Neck')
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
   # Blend neighboring joints along the neck instead of folding at a single hinge.
   centers=[(-.90,'Root'),(-.30,'Spine'),(.28,'Chest'),(.52,'NeckBase'),(.65,'Neck'),(.82,'Head')]
   weights={centers[0][1]:1} if y<=centers[0][0] else {centers[-1][1]:1}
   for (a,an),(b,bn) in zip(centers,centers[1:]):
    if a<=y<=b:
     f=(y-a)/(b-a);f=f*f*(3-2*f);weights={an:1-f,bn:f};break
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
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=False,export_skins=True,export_yup=True,export_morph_normal=False)
print('Exported',out,'meshes',len(meshes),'bones',len(rig.data.bones))
