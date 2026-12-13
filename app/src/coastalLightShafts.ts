import * as THREE from 'three'
import type { NativeHabitat } from './nativeHabitat'
import type { BayEnvironment } from './bayEnvironment'

/** Sparse, depth-tested shafts. Their axis follows refracted sunlight, not the camera. */
export function createCoastalLightShafts(root:THREE.Group,world:NativeHabitat){
 const group=new THREE.Group();group.name='Sunlit openings in the water column';root.add(group)
 const intensity={value:0},clock={value:0}
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
  blending:THREE.AdditiveBlending,uniforms:{intensity,clock},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float intensity,clock;
   void main(){float edge=pow(max(0.,sin(v.x*3.14159)),3.);
    float end=smoothstep(0.,.10,v.y)*(1.-smoothstep(.83,1.,v.y));
    float pulse=.78+.22*sin(clock*.35+v.x*9.+v.y*2.);
    gl_FragColor=vec4(.55,.85,.77,edge*end*pulse*intensity*(1.-v.y*.65));}`})
 const shafts:Array<{mesh:THREE.Mesh; x:number;z:number;width:number}>=[]
 // Openings spaced across provinces; no full-screen fog plane.
 for(const [i,[x,z,width]] of [[-7,-8,.8],[4,-6,.7],[7,4,1.05],[2,5,.6],[-4,2,.65],[1,13,1.5],[8,16,.9],[-4,23,1.2],[4,27,1.0]].entries()){
  if(world.bed(x,z)>-1)continue
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,1),material)
  mesh.frustumCulled=false;mesh.renderOrder=4;mesh.userData.phase=i;group.add(mesh);shafts.push({mesh,x,z,width})
 }
 return {update(t:number,tide:number,below:boolean,env:BayEnvironment,turbidity:number){
  group.visible=below&&env.direct>.01;clock.value=t
  intensity.value=.42*env.lightAtSurface*Math.exp(-turbidity*2.5)
  const sun=new THREE.Vector3().fromArray(env.sunDirection)
  // Refraction reduces horizontal travel on entering water.
  const ray=new THREE.Vector3(-sun.x*.55,-Math.max(.68,sun.y),-sun.z*.55).normalize()
  for(const {mesh,x,z,width} of shafts){
   const height=Math.min(11,tide-world.bed(x,z)-.15),length=height/-ray.y
   const start=new THREE.Vector3(x,tide-.06,z),end=start.clone().addScaledVector(ray,length)
   // Shorten at terrain intersection; never shine through an uphill shoulder.
   for(let k=1;k<=18;k++){const q=start.clone().lerp(end,k/18);if(q.y<world.bed(q.x,q.z)+.1){end.copy(start).lerp(q,(k-1)/k);break}}
   const axis=end.clone().sub(start),across=new THREE.Vector3(-ray.z,0,ray.x)
   if(across.lengthSq()<.001)across.set(1,0,0);across.normalize()
   const p=mesh.geometry.getAttribute('position')
   for(let k=0;k<4;k++){const bottom=k>=2,side=k%2===0?-1:1,q=(bottom?end:start).clone().addScaledVector(across,side*width*(bottom?1.7:.48));p.setXYZ(k,q.x,q.y,q.z)}
   p.needsUpdate=true;mesh.visible=axis.length()>.5
  }
 },dispose(){for(const s of shafts)s.mesh.geometry.dispose();material.dispose()}}
}
