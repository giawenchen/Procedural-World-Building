import * as THREE from 'three'
import { disposeScene } from './natureRendering'
import { stepAgents } from './agentsModel'
import type { AgentsWorld } from './agentsModel'
import type { WorldContext } from './worldExtension'
const mat=(c:string,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r})
function cup(){const g=new THREE.Group(),c=mat('#a66b4f'),lid=mat('#f4ead1'),straw=mat('#718874'),p=mat('#342d39');const a=new THREE.Mesh(new THREE.CylinderGeometry(.38,.27,.78,12),c);a.position.y=.39;g.add(a);const b=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.12,16),lid);b.position.y=.82;g.add(b);const d=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.75,8),straw);d.position.set(.1,1.2,0);g.add(d);for(let i=0;i<6;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),p);q.position.set(Math.cos(i*2.4)*.14,.15,Math.sin(i*2.4)*.14);g.add(q)}return g}
function ufo(){const g=new THREE.Group(),shell=mat('#ead8b0',.45),accent=mat('#77628c',.48),alien=mat('#a9c382');const disk=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),shell);disk.scale.set(1.6,.28,1.1);g.add(disk);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.1,8,32),accent);ring.rotation.x=Math.PI/2;g.add(ring);const dome=new THREE.Mesh(new THREE.SphereGeometry(.55,16,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:'#a7d4c7',transparent:true,opacity:.7,roughness:.18}));dome.position.y=.12;g.add(dome);const head=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),alien);head.scale.set(1,.8,.8);head.position.y=.27;g.add(head);for(const x of [-.09,.09]){const e=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),mat('#243733'));e.position.set(x,.3,.19);g.add(e)}return g}
function bush(){const g=new THREE.Group();for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.5,1),mat(['#718d75','#c68668','#d4af69'][i%3]));m.position.set(Math.cos(i*2.4)*.4,.3,Math.sin(i*2.4)*.4);m.scale.y=.82;m.castShadow=true;g.add(m)}return g}

export type AgentPresentation = {view:'island'|'stream'; running:boolean;cameraRequest:number}

/** Keeps the environmental study on the existing Living coast. Bird actors were retired. */
export class AgentsScene {
 private context:WorldContext
 private world:{current:AgentsWorld}
 private presentation:{current:AgentPresentation}
 private group=new THREE.Group()
 private visitors=new Map<number,THREE.Group>()
 private cups=new Map<number,THREE.Group>()
 private plants=new Map<number,THREE.Group>()
 private spills:THREE.Mesh[]=[]
 private pearls:THREE.Group[]=[]
 private lastView=''
 private outlet=new THREE.Vector2()
 private initialized=false
 constructor(context:WorldContext,world:{current:AgentsWorld},presentation:{current:AgentPresentation}){
  this.context=context;this.world=world;this.presentation=presentation
  context.scene.add(this.group)
  const w=world.current,h=context.habitat
  // Resource patches are placed in the foreground habitat of the original island.
  const sites:{x:number;z:number}[]=[]
  for(let z=12;z<51;z+=5)for(let x=-25;x<41;x+=5){const c=h(x,z);if(c.height>3&&c.height<18&&c.slope<.7&&!context.ecology.plants.some(p=>Math.hypot(p.x-x,p.z-z)<4))sites.push({x,z})}
  const home=sites.reduce((best,p)=>Math.hypot(p.x-10,p.z-28)<Math.hypot(best.x-10,best.z-28)?p:best,sites[0]??{x:0,z:10})
  w.home={...home}
  w.plants.forEach((p,i)=>{const site=sites[(i*11+5)%sites.length]??home;p.x=site.x;p.z=site.z})
  // Keep one cluster near the visitor landing to make a local response discoverable.
  const nearHome=[...sites].sort((a,b)=>Math.hypot(a.x-home.x,a.z-home.z)-Math.hypot(b.x-home.x,b.z-home.z))
  w.plants.filter(p=>p.kind==='shrub').forEach((p,i)=>{if(i<3){const site=nearHome[i]??home;p.x=site.x;p.z=site.z}})
  w.visitors.forEach(v=>{v.x=home.x+4;v.z=home.z+2})
  let nearest=Infinity
  for(let z=-70;z<=70;z+=2)for(let x=-70;x<=70;x+=2){const y=context.height(x,z),d=Math.hypot(x-home.x,z-home.z);if(y<-.1&&y>-2&&d<nearest){nearest=d;this.outlet.set(x,z)}}
  const water=context.waterMaterial
  water.uniforms.agentLoad={value:0};water.uniforms.agentOutlet={value:this.outlet}
  water.fragmentShader=water.fragmentShader.replace('uniform sampler2D ground;', 'uniform float agentLoad;uniform vec2 agentOutlet;uniform sampler2D ground;').replace('gl_FragColor=vec4(col,', 'float plume=exp(-dot(world-agentOutlet,world-agentOutlet)/180.)*clamp(agentLoad/4.,0.,.65);col=mix(col,vec3(.46,.44,.25),plume);gl_FragColor=vec4(col,')
  water.needsUpdate=true
  this.initialized=true
 }
 update(dt:number,sea:number){
  if(!this.initialized)return
  const {height,habitat,ecology,camera,controls,renderer,waterMaterial}=this.context,w=this.world.current,p=this.presentation.current
  if(p.running)stepAgents(w,dt,(x,z)=>{const h=habitat(x,z);return{land:h.height>sea+1.3&&h.slope<.85&&h.moisture>.24,shore:h.height>sea&&h.height<sea+5}})
  const sync=(map:Map<number,THREE.Group>,items:{id:number;x:number;z:number}[],create:()=>THREE.Group,y:(q:{id:number;x:number;z:number})=>number,scale:number)=>{
   for(const [id,g] of map)if(!items.some(v=>v.id===id)){g.visible=false}
   for(const v of items){let g=map.get(v.id);if(!g){g=create();g.scale.setScalar(scale);this.group.add(g);map.set(v.id,g)}g.visible=true;g.position.set(v.x,y(v),v.z)}
  }
  sync(this.visitors,w.visitors,ufo,v=>Math.max(height(v.x,v.z),sea)+8+Math.sin(w.time*1.7+v.id)*.25,2.2)
  sync(this.cups,w.cups,cup,v=>height(v.x,v.z)+.1,1.5)
  for(const [id,g] of this.cups){g.rotation.z=-.55;g.rotation.y=id*2.4}
  for(const plant of w.plants.filter(v=>v.kind==='shrub')){
   let g=this.plants.get(plant.id)
   if(!g){g=bush();g.scale.setScalar(plant.id<27?1.3:.55);g.position.set(plant.x,height(plant.x,plant.z)+.1,plant.z);this.group.add(g);this.plants.set(plant.id,g)
    if(plant.id>=27&&ecology.plants.length<300){ecology.plants.push({id:ecology.nextId++,x:plant.x,z:plant.z,age:0,size:.12,health:plant.health,species:0,lastSeed:ecology.time});ecology.births++;ecology.time+=.001}
   }
   g.scale.setScalar((plant.id<27?1.3:.55)*(.65+plant.health*.35))
  }
  while(this.spills.length<w.spills.length){const geometry=new THREE.CircleGeometry(1.8,32);geometry.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#ad805c',transparent:true,opacity:.65,roughness:.7,depthWrite:false,side:THREE.DoubleSide}));this.group.add(mesh);this.spills.push(mesh);const pearls=new THREE.Group();for(let j=0;j<7;j++){const bead=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),mat('#453449'));pearls.add(bead)}this.group.add(pearls);this.pearls.push(pearls)}
  w.spills.forEach((spill,i)=>{const mesh=this.spills[i],positions=mesh.geometry.getAttribute('position');for(let j=0;j<positions.count;j++){const x=positions.getX(j),z=positions.getZ(j);positions.setY(j,height(spill.x+x,spill.z+z)+.13)}positions.needsUpdate=true;mesh.position.set(spill.x,0,spill.z);mesh.visible=spill.residue>.03;(mesh.material as THREE.MeshStandardMaterial).opacity=Math.min(.66,spill.residue*.55);this.pearls[i].visible=spill.pearls>0;this.pearls[i].children.forEach((bead,j)=>{const x=spill.x+Math.cos(j*2.4)*(1+j*.1),z=spill.z+Math.sin(j*2.4)*(1+j*.1);bead.position.set(x,height(x,z)+.25,z)})})
  waterMaterial.uniforms.agentLoad.value=w.riverLoad
  // Only trees in the affected coastal patch receive the simplified water stress.
  if(p.running&&w.riverLoad>.2){for(const plant of ecology.plants){const h=height(plant.x,plant.z),d=Math.hypot(plant.x-this.outlet.x,plant.z-this.outlet.y);if(h<sea+5&&d<16)plant.health=Math.max(.05,plant.health-dt*w.riverLoad*.001)}}
  const viewKey=`${p.view}:${p.cameraRequest}`
  if(viewKey!==this.lastView){
   if(p.view==='island'){camera.position.set(105,92,123);controls.target.set(0,5,0)}
   if(p.view==='stream'){controls.target.set(this.outlet.x,sea,this.outlet.y);camera.position.set(this.outlet.x+30,sea+27,this.outlet.y+40)}
   this.lastView=viewKey;controls.update()
  }
  renderer.shadowMap.needsUpdate=true
 }
 dispose(){
  const garbage=new THREE.Scene();garbage.add(this.group);disposeScene(garbage)
 }
}
