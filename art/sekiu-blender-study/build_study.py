import bpy, math, os
from mathutils import Vector
OUT=os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def mat(name,c):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Roughness'].default_value=.82
 return m
fur=mat('Deep warm charcoal',(.065,.052,.045)); cream=mat('Warm ivory face',(.72,.65,.52)); muzzle=mat('Muzzle ivory',(.80,.73,.61)); ink=mat('Eyes and nose',(.012,.017,.018)); paw=mat('Paws',(.043,.035,.031));sea=mat('Turquoise water',(.035,.42,.44));white=mat('Soft wake',(.64,.86,.80))
character=[]
def smooth(o,m):
 o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 character.append(o);return o
def oval(name,p,s,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=p);o=bpy.context.object;o.name=name;o.scale=s
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return smooth(o,m)
def loft(name,rings,m,sides=24):
 vs=[];fs=[]
 for y,w,d,z in rings:
  for j in range(sides):
   a=j*2*math.pi/sides;vs.append((math.cos(a)*w,y,z+math.sin(a)*d))
 for i in range(len(rings)-1):
  for j in range(sides):
   a=i*sides+j;b=i*sides+(j+1)%sides;fs.append((a,b,b+sides,a+sides))
 fs += [tuple(reversed(range(sides))),tuple((len(rings)-1)*sides+j for j in range(sides))]
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);smooth(o,m)
 sub=o.modifiers.new('Continuous soft silhouette','SUBSURF');sub.levels=2;sub.render_levels=2
 return o
body=loft('Continuous torso',[(-1.03,.12,.10,.27),(-.88,.31,.21,.28),(-.55,.42,.28,.30),(-.15,.46,.30,.31),(.20,.40,.28,.33),(.50,.32,.23,.36),(.76,.25,.20,.41),(.93,.19,.17,.45)],fur)
loft('Tapered tail',[(-1.65,.015,.012,.16),(-1.48,.09,.034,.18),(-1.35,.17,.064,.21),(-1.04,.23,.11,.25),(-.87,.22,.13,.27)],fur)
# Join and remesh the primary head masses: the face is a single organic form.
parts=[oval('Cranium',(0,.97,.57),(.32,.32,.265),cream),oval('Left cheek',(-.085,.755,.745),(.14,.14,.08),cream),oval('Right cheek',(.085,.755,.745),(.14,.14,.08),cream)]
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();head=parts[0];head.name='Sculpted head and muzzle'
rem=head.modifiers.new('Joined cheek topology','REMESH');rem.mode='VOXEL';rem.voxel_size=.013;rem.use_smooth_shade=True
bpy.ops.object.modifier_apply(modifier=rem.name)
sm=head.modifiers.new('Relax surface','SMOOTH');sm.factor=.8;sm.iterations=5
sub=head.modifiers.new('Face surface','SUBSURF');sub.levels=1
for side in [-1,1]:
 oval('Small rounded ear', (side*.30,1.08,.60),(.075,.073,.085),fur)
 eye=oval('Eye',(side*.14,.895,.817),(.028,.033,.015),ink)
 oval('Eye catchlight',(side*.14-.008,.89,.831),(.007,.008,.003),white)
# A small, downward-pointing nose instead of a circular ball.
vs=[(-.057,.733,.835),(.057,.733,.835),(0,.666,.800),(-.038,.745,.81),(.038,.745,.81),(0,.692,.78)]
fs=[(0,1,2),(0,3,4,1),(1,4,5,2),(2,5,3,0),(3,5,4)]
me=bpy.data.meshes.new('Nose');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('Soft triangular nose',me);bpy.context.collection.objects.link(o);smooth(o,ink);be=o.modifiers.new('Nose bevel','BEVEL');be.width=.014;be.segments=3

def line(name,points,width,m):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=width;cu.bevel_resolution=3
 sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
 for b,p in zip(sp.bezier_points,points):b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 ob=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(ob);ob.data.materials.append(m);return ob
line('Small mouth', [(-.055,.658,.754),(0,.641,.758),(.055,.658,.754)],.006,ink)
line('Philtrum',[(0,.684,.80),(0,.646,.76)],.005,ink)
# Soft limbs follow an explicit bent path; no exposed sphere joints.
def limb(name,points,radii,m):
 vs=[];fs=[];n=16
 for i,p in enumerate(points):
  p=Vector(p);t=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
  t.normalize();u=t.cross(Vector((0,0,1)))
  if u.length<.01:u=t.cross(Vector((0,1,0)))
  u.normalize();v=t.cross(u).normalized()
  for j in range(n):
   a=j*2*math.pi/n;q=p+u*math.cos(a)*radii[i]+v*math.sin(a)*radii[i]*.85;vs.append(tuple(q))
 for i in range(len(points)-1):
  for j in range(n):a=i*n+j;b=i*n+(j+1)%n;fs.append((a,b,b+n,a+n))
 fs.extend([tuple(reversed(range(n))),tuple((len(points)-1)*n+j for j in range(n))])
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);smooth(ob,m);sub=ob.modifiers.new('Soft limb surface','SUBSURF');sub.levels=2
 return ob
for side in [-1,1]:
 limb('Bent forearm',[(side*.28,.52,.39),(side*.39,.41,.43),(side*.44,.20,.47),(side*.37,.10,.54),(side*.24,.25,.62)],[.12,.115,.09,.075,.06],fur)
 hand=oval('Resting forepaw',(side*.21,.29,.63),(.085,.13,.05),paw);hand.rotation_euler.z=side*-.32
 flipper=loft('Webbed hind flipper', [(-1.40,.035,.018,.63),(-1.34,.16,.034,.63),(-1.20,.20,.043,.55),(-1.02,.13,.05,.37),(-.83,.09,.09,.30)],fur,16)
 flipper.location.x=side*.28;flipper.rotation_euler.z=side*.12
# Calm water and a small wake are presentation only, not a fluid simulation.
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,.075));water=bpy.context.object;water.name='Preview water';water.data.materials.append(sea)
for phase in [0,math.pi]:
 pts=[(.57*math.cos(phase+i*.06),-.13+1.31*math.sin(phase+i*.06),.082) for i in range(43)]
 line('Broken surface wake',pts,.008,white)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=True
scene.world.color=(.3,.3,.3)
world=scene.world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.72,.76,1);world.node_tree.nodes['Background'].inputs[1].default_value=.45
for name,pos,power,size in [('Large warm key',(-3,-4,7),550,5),('Soft sky',(4,2,5),350,5)]:
 bpy.ops.object.light_add(type='AREA',location=pos);l=bpy.context.object;l.name=name;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,0,.3))-l.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(3,-5,5));cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=3.5;cam.rotation_euler=(Vector((0,-.1,.38))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x=1100;scene.render.resolution_y=850;scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=0;scene.render.image_settings.file_format='PNG'
# Persist the editable source before rendering. No rig/animation is claimed.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'sekiu-shape-study.blend'))
for label,position in [('three-quarter',(3,-5,5)),('front',(0,-5,6)),('side',(5,.1,2.7))]:
 cam.location=position;cam.rotation_euler=(Vector((0,-.1,.38))-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=os.path.join(OUT,label+'.png');bpy.ops.render.render(write_still=True)
print('STUDY_RENDERED',OUT)
