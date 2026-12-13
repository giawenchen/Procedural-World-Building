import bpy, math, os
from mathutils import Vector
OUT=os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,lit=.15):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;n=m.node_tree.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');mix=n.new('ShaderNodeMixShader');mix.inputs[0].default_value=lit;e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);d=n.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(*c,1);m.node_tree.links.new(e.outputs[0],mix.inputs[1]);m.node_tree.links.new(d.outputs[0],mix.inputs[2]);m.node_tree.links.new(mix.outputs[0],out.inputs[0]);return m
fur=mat('Charcoal brown',(.085,.050,.035),.3);face=mat('Ivory face',(.80,.72,.56),.12);dark=mat('Ink',(.006,.008,.009),.15);paw=mat('Deep brown paws',(.026,.023,.021),.25);water=mat('Clear turquoise',(.004,.36,.43),0);foam=mat('Cream wake',(.88,.95,.92),0)
def mesh(name,vs,fs,m,smooth=True,sub=0):
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 for f in me.polygons:f.use_smooth=smooth
 if sub:s=o.modifiers.new('Controlled silhouette','SUBSURF');s.levels=sub
 return o
# Torso terminates in a narrower, raised neck beneath the separate shaped head.
rings=[(-1.22,.04,.04,.16),(-1.1,.26,.14,.20),(-.85,.43,.23,.22),(-.40,.48,.29,.27),(0,.46,.29,.29),(.35,.39,.27,.32),(.54,.27,.22,.40),(.72,.23,.20,.47),(.88,.10,.10,.50),(.93,.01,.01,.50)]
N=32;vs=[];fs=[]
for y,w,h,z in rings:
 for j in range(N):
  a=j*2*math.pi/N;vs.append((math.cos(a)*w,y,z+math.sin(a)*h))
for i in range(len(rings)-1):
 for j in range(N):fs.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
fs.extend([tuple(reversed(range(N))),tuple((len(rings)-1)*N+j for j in range(N))]);o=mesh('Continuous reclining otter',vs,fs,fur,True,2);o.data.materials.append(face)
for p in o.data.polygons:
 if p.center.y>.65:p.material_index=1
# Assign by vertex positions because centers are not always calculated until dependency evaluation.
for p in o.data.polygons:
 y=sum(o.data.vertices[v].co.y for v in p.vertices)/len(p.vertices)
 p.material_index=0

def oval(name,p,s,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=p);o=bpy.context.object;o.name=name;o.scale=s;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
# Face local coordinates: x across the face, v towards the muzzle, w towards crown.
# The face looks towards the chest-side camera, not away over the back of the head.
F=Vector((0,-.53,.848)).normalized();U=Vector((0,.848,.53)).normalized();C=Vector((0,.80,.71))
def headpoint(x,v,w):return C+Vector((x,0,0))+F*v+U*w
hv=[];hf=[];nh=32;nr=20
for i in range(nr+1):
 t=math.pi*i/nr;w=.32*math.cos(t);rr=math.sin(t)
 for j in range(nh):
  a=2*math.pi*j/nh;x=.37*rr*math.cos(a);v=.27*rr*math.sin(a)
  # Slight lower muzzle volume, integrated into the head surface.
  if v>0:v+=.040*math.exp(-((w+.075)/.11)**2)*(max(0,math.sin(a))**5)
  hv.append(tuple(headpoint(x,v,w)))
for i in range(nr):
 for j in range(nh):hf.append((i*nh+j,i*nh+(j+1)%nh,(i+1)*nh+(j+1)%nh,(i+1)*nh+j))
head=mesh('Rounded skull with integrated muzzle',hv,hf,face,True,1)
head.data.materials.append(fur)
for poly in head.data.polygons:
 center=sum((head.data.vertices[v].co for v in poly.vertices),Vector())/len(poly.vertices)
 if (center-C).dot(F)<-.025:poly.material_index=1
for side in [-1,1]:
 x=side*.145;w=.080;v=.27*math.sqrt(1-(x/.37)**2-(w/.32)**2)+.014
 eye=oval('Eye facing forward',headpoint(x,v,w),(.046,.062,.019),dark)
 normal=(F+Vector((side*.3,0,0))+U*.1).normalized();eye.rotation_euler=normal.to_track_quat('Z','Y').to_euler()
 oval('Small rear ear',headpoint(side*.345,-.015,.105),(.062,.047,.065),paw)
 shine=oval('Eye catchlight',headpoint(x-side*.009,v+.021,w+.024),(.012,.016,.006),foam);shine.rotation_euler=eye.rotation_euler
# A small wedge embedded in the muzzle: broad top, narrow lower tip.
nv=[(-.069,.337,-.015),(.069,.337,-.015),(0,.345,-.079),(-.06,.294,-.015),(.06,.294,-.015),(0,.30,-.075)]
nose=mesh('Forward triangular nose',[tuple(headpoint(*p)) for p in nv],[(0,1,2),(0,3,4,1),(1,4,5,2),(2,5,3,0),(3,5,4)],dark,True,0)
bevel=nose.modifiers.new('Soft nose corners','BEVEL');bevel.width=.012;bevel.segments=3
def line(name,pts,width,m):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=width;cu.bevel_resolution=2;sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for b,p in zip(sp.bezier_points,pts):b.co=p;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
line('Quiet mouth',[headpoint(-.046,.298,-.113),headpoint(0,.305,-.127),headpoint(.046,.298,-.113)],.004,dark)
line('Short philtrum',[headpoint(0,.324,-.075),headpoint(0,.307,-.113)],.003,dark)
# Fine whiskers follow the head; these are geometry, not a flat face sticker.
for side in [-1,1]:
 for j in range(2):
  line('Whisker', [headpoint(side*.09,.302,-.09-j*.025),headpoint(side*.20,.292,-.08-j*.04),headpoint(side*.25,.269,-.065-j*.045)],.0018,face)
def limb(name,points,widths,depths,m):
 vs=[];fs=[];n=16
 for i,p in enumerate(points):
  p=Vector(p);t=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])).normalized();u=t.cross(Vector((0,0,1))).normalized();v=t.cross(u).normalized()
  for j in range(n):
   a=j*2*math.pi/n;vs.append(tuple(p+u*math.cos(a)*widths[i]+v*math.sin(a)*depths[i]))
 for i in range(len(points)-1):
  for j in range(n):a=i*n+j;b=i*n+(j+1)%n;fs.append((a,b,b+n,a+n))
 fs.extend([tuple(reversed(range(n))),tuple((len(points)-1)*n+j for j in range(n))]);return mesh(name,vs,fs,m,True,2)
# Forearms emerge from shoulders, bend at the elbows and settle on the belly.
limb('Near forearm',[(-.29,.48,.40),(-.39,.35,.43),(-.40,.13,.48),(-.32,-.08,.53),(-.20,-.15,.57),(-.15,-.16,.57)],[.12,.125,.105,.10,.085,.015],[.10,.085,.065,.055,.042,.012],paw)
limb('Far forearm',[(.28,.47,.40),(.37,.36,.45),(.36,.18,.51),(.27,.03,.57),(.13,-.04,.60),(.08,-.05,.60)],[.12,.12,.09,.09,.08,.015],[.10,.085,.065,.05,.04,.01],paw)
# Broad webbed feet: asymmetric resting pose, with a bent ankle instead of sticks.
# Flattened webbed hind paws with a broad tip and a narrow ankle.
for side in [-1,1]:
 cx=side*.29;cy=-1.02
 outline=[(-.07,0),(-.12,.13),(-.14,.30),(-.10,.43),(.01,.47),(.12,.42),(.14,.28),(.09,.10),(.06,0)]
 vv=[]
 for depth in [-.035,.035]:
  for x,z in outline:vv.append((cx+x,cy+depth-z*.52,.25+z*.62))
 nn=len(outline);ff=[tuple(reversed(range(nn))),tuple(range(nn,nn*2))]
 for j in range(nn):ff.append((j,(j+1)%nn,(j+1)%nn+nn,j+nn))
 ob=mesh('Webbed hind paw',vv,ff,paw,True,1)
limb('Short tapered tail',[(0,-.97,.16),(.03,-1.18,.14),(.12,-1.40,.13),(.17,-1.61,.12),(.16,-1.69,.12)],[.23,.22,.16,.075,.008],[.085,.06,.04,.025,.005],fur)
for obj in list(bpy.context.scene.objects):
 if obj.name.startswith(('Continuous reclining','Near forearm','Far forearm','Webbed hind','Short tapered')):
  for v in obj.data.vertices:
   if v.co.y<.54:v.co.y=.54+(v.co.y-.54)*.82
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,.09));bpy.context.object.name='Water';bpy.context.object.data.materials.append(water)
for a,b in [(0.05,2.85),(3.3,5.95)]:
 pts=[]
 for j in range(60):
  t=a+(b-a)*j/59;pts.append((.54*math.cos(t),.10+1.13*math.sin(t),.098))
 line('Surface contact ripple',pts,.012,foam)
for i in range(3):oval('Small water glint',(.55+i*.04,-1.60-i*.14,.098),(.014,.024,.002),foam)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True;scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.7,.8,.8,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.8
bpy.ops.object.light_add(type='AREA',location=(-3,-1,7));bpy.context.object.data.energy=350;bpy.context.object.data.size=5
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=3.5
scene.render.resolution_x=640;scene.render.resolution_y=640;scene.render.resolution_percentage=100;scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.render.image_settings.file_format='PNG'
for label,pos in [('floating',(-4,-6,4.8)),('face-check',(0,-5,4.8))]:
 cam.location=pos;cam.rotation_euler=(Vector((0,-.10,.34))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=os.path.join(OUT,label+'.png')
 if label=='floating':bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'sekiu-reference-study.blend'))
 # Rendering is reviewed in the actual bay after export.
