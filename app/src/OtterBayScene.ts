import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildTree, disposeScene } from './natureRendering'
import { bayHeight, currentAt, ROCKS, stepBay } from './otterModel'
import type { BayWorld } from './otterModel'

import { paint, shell, seaUrchin } from './otterArt'
import { makeOtter, animateOtter } from './OtterRig'
import type { OtterRig } from './OtterRig'
import { addSeabedDetails, buildKelp, makeWaterParticles, updateKelp } from './OtterHabitat'
import type { KelpRig } from './OtterHabitat'

export type BayPresentation={running:boolean;selected:number;follow:boolean;vectors:boolean;cameraRequest:number}
const palette={water:'#a7d5d1',deep:'#759bb4',cream:'#f5e4c8',ink:'#3c303d',rock:'#665365',moss:'#b1ad54',peach:'#efb299'}

export class OtterBayScene {
 scene=new THREE.Scene()
 camera=new THREE.PerspectiveCamera(40,1,.1,280)
 renderer:THREE.WebGLRenderer
 controls:OrbitControls
 private world:{current:BayWorld}
 private presentation:{current:BayPresentation}
 private rigs:OtterRig[]=[]
 private water:THREE.Mesh<THREE.PlaneGeometry,THREE.ShaderMaterial>
 private kelps:KelpRig[]=[]
 private particles=makeWaterParticles()
 private underwater=0
 private lightTime={value:0}
 private foodMeshes=new Map<number,THREE.Group>()
  private flowLines:THREE.Line[]=[]
 private selectedRing:THREE.LineLoop
 private frame=0
 private resize:ResizeObserver
 private last=0
 private accumulator=0
 private lastCamera=-1
 private press=new THREE.Vector2()
 private onSelect:(id:number)=>void
 private onPlace:(x:number,z:number)=>void
 private host:HTMLDivElement
 private onHud:()=>void
 private lastHud=0
 private sun:THREE.DirectionalLight
 constructor(host:HTMLDivElement,world:{current:BayWorld},presentation:{current:BayPresentation},onSelect:(id:number)=>void,onPlace:(x:number,z:number)=>void,onHud:()=>void){
  this.host=host;this.world=world;this.presentation=presentation;this.onSelect=onSelect;this.onPlace=onPlace;this.onHud=onHud
  this.scene.background=new THREE.Color(palette.water);this.scene.fog=new THREE.Fog('#b7d7cf',78,165)
  this.renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));this.renderer.shadowMap.enabled=false;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.95
  host.appendChild(this.renderer.domElement);this.renderer.domElement.setAttribute('aria-label','Otter Cove. Drag to orbit. Click an otter to inspect it. Shift-click water to place a food patch.');this.renderer.domElement.tabIndex=0
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.maxPolarAngle=Math.PI*.43;this.controls.minDistance=10;this.controls.maxDistance=82;this.controls.target.set(0,0,7)
  this.scene.add(new THREE.HemisphereLight('#fff1dd','#65617e',1.15));this.sun=new THREE.DirectionalLight('#ffd6b5',2.0);this.sun.position.set(-25,55,20);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:120});this.sun.shadow.normalBias=.06;this.scene.add(this.sun)
  this.buildShore()
  this.water=this.makeWater();this.scene.add(this.water)
  for(const o of world.current.otters){const rig=makeOtter(o);this.rigs.push(rig);this.scene.add(rig.root)}
  for(const patch of world.current.kelp){const rig=buildKelp(patch);this.kelps.push(rig);this.scene.add(rig.root)}
  addSeabedDetails(this.scene);this.scene.add(this.particles)

  for(let i=0;i<35;i++){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:'#fff3df',transparent:true,opacity:.45}));this.flowLines.push(line);this.scene.add(line)}
  this.selectedRing=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:64},(_,i)=>new THREE.Vector3(Math.cos(i/64*Math.PI*2)*2,0,Math.sin(i/64*Math.PI*2)*2))),new THREE.LineBasicMaterial({color:'#eec17c',transparent:true,opacity:.85}));this.scene.add(this.selectedRing)
  this.renderer.domElement.addEventListener('pointerdown',this.pointerDown);this.renderer.domElement.addEventListener('pointerup',this.pointerUp)
  this.resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()});this.resize.observe(host)
  this.last=performance.now();this.frame=requestAnimationFrame(this.animate)
 }
 private buildShore(){
  const geo=new THREE.PlaneGeometry(100,100,160,160);geo.rotateX(-Math.PI/2);const p=geo.getAttribute('position'),colors=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=bayHeight(x,z);p.setY(i,h);const c=new THREE.Color(h>3?'#9b9b78':h>0?'#dcb592':'#9cae96');c.toArray(colors,i*3)}geo.setAttribute('color',new THREE.BufferAttribute(colors,3));geo.computeVertexNormals();const terrainMat=paint('#ffffff');terrainMat.vertexColors=true
  const painted=terrainMat.onBeforeCompile.bind(terrainMat)
  terrainMat.onBeforeCompile=(shader,renderer)=>{painted(shader,renderer);shader.uniforms.lightTime=this.lightTime
   shader.fragmentShader='uniform float lightTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float underwater=1.-smoothstep(-.3,.3,brushP.y);
    float ripple=sin(brushP.z*9.+sin(brushP.x*.8)*2.);
    float light=pow(abs(sin(brushP.x*2.2+sin(brushP.z*1.8+lightTime*.7))+sin(brushP.z*2.7-lightTime*.6))*.5,7.);
    diffuseColor.rgb*=1.+underwater*(ripple*.045+light*.22);`)
  };const terrain=new THREE.Mesh(geo,terrainMat);terrain.receiveShadow=true;this.scene.add(terrain)
  for(const [i,r] of ROCKS.entries()){
   const g=new THREE.SphereGeometry(1,28,20),v=g.getAttribute('position')
   for(let k=0;k<v.count;k++){const x=v.getX(k),y=v.getY(k),z=v.getZ(k),f=1+.07*Math.sin(x*5+y*3+i)*Math.cos(z*4);v.setXYZ(k,x*f,y*f,z*f)}g.computeVertexNormals()
   const rockColors=new Float32Array(v.count*3)
   for(let k=0;k<v.count;k++){const y=v.getY(k),x=v.getX(k),z=v.getZ(k),lichen=y>.45+Math.sin(x*4+z*3)*.18;new THREE.Color(lichen?'#b3a74d':i%2?'#695063':'#796070').toArray(rockColors,k*3)}
   g.setAttribute('color',new THREE.BufferAttribute(rockColors,3));const rockMat=paint('#ffffff');rockMat.vertexColors=true
   const rock=new THREE.Mesh(g,rockMat);rock.scale.set(r.r*.92,r.h,r.r*.88);rock.position.set(r.x,Math.max(-1.2,bayHeight(r.x,r.z)-r.h*.35),r.z);rock.castShadow=true;rock.receiveShadow=true;this.scene.add(rock)
  }
  // Familiar procedural tree silhouettes remain at the edge of this local habitat.
  const tree=buildTree(2,30,'fir'),bark=paint('#725a53'),leaf=paint('#718b72')
  for(let i=0;i<23;i++){const x=-34+i*3.1,z=-20-Math.sin(i*2.4)*4,h=bayHeight(x,z);if(h<2)continue
   const group=new THREE.Group();group.position.set(x,h-.2,z);group.scale.setScalar(.65+(i%4)*.15);group.add(new THREE.Mesh(tree.branches,bark),new THREE.Mesh(tree.foliage,leaf));this.scene.add(group)
  }
 }
 private makeWater(){
  const size=256,data=new Float32Array(size*size*4)
  for(let z=0;z<size;z++)for(let x=0;x<size;x++)data[(z*size+x)*4]=bayHeight(x/(size-1)*100-50,z/(size-1)*100-50)
  const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat,THREE.FloatType);map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true
  const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{ground:{value:map},time:{value:0},sea:{value:0},flow:{value:new THREE.Vector2()},sunset:{value:.5}},vertexShader:`varying vec2 world;void main(){world=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
   varying vec2 world;uniform sampler2D ground;uniform float time,sea;uniform vec2 flow;
   float grain(vec2 v){return fract(sin(dot(floor(v*52.),vec2(12.9898,78.233)))*43758.5453);}
   void main(){float depth=sea-texture2D(ground,world/100.+.5).r;if(depth<.015)discard;
   vec2 q=world-flow*time*.35;float stripe=sin(q.y*1.1+sin(q.x*.23)*2.1);float shimmer=smoothstep(.94,1.,stripe)*(.3+.7*smoothstep(.0,1.,sin(q.x*.28+time*.25)));
   vec3 mint=vec3(.18,.50,.52),blue=vec3(.16,.23,.39);vec3 col=mix(mint,blue,smoothstep(0.,12.,depth)*.45);
   col=mix(col,vec3(.98,.72,.61),shimmer*.72);float foam=(1.-smoothstep(.08,.65,depth))*(.6+.2*sin(world.x*1.7+time));col=mix(col,vec3(1.,.88,.74),foam);
   col*=.98+.04*grain(world);gl_FragColor=vec4(col,gl_FrontFacing?.68+smoothstep(0.,9.,depth)*.18:.50);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});material.addEventListener('dispose',()=>map.dispose());const water=new THREE.Mesh(new THREE.PlaneGeometry(300,300),material);water.rotation.x=-Math.PI/2;water.renderOrder=3;return water
 }
 private pointerDown=(e:PointerEvent)=>this.press.set(e.clientX,e.clientY)
 private pointerUp=(e:PointerEvent)=>{
  if(this.press.distanceTo(new THREE.Vector2(e.clientX,e.clientY))>5)return
  const rect=this.renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),this.camera)
  if(e.shiftKey){const hit=new THREE.Vector3();if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-this.world.current.sea),hit))this.onPlace(hit.x,hit.z);return}
  const hit=ray.intersectObjects(this.rigs.map(r=>r.root),true)[0];if(!hit)return
  let object:THREE.Object3D|null=hit.object;while(object&&!Object.hasOwn(object.userData,'otterId'))object=object.parent
  if(object)this.onSelect(object.userData.otterId)
 }
 private animate=(now:number)=>{
  this.frame=requestAnimationFrame(this.animate);if(now-this.last<1000/30)return;const dt=Math.min((now-this.last)/1000,.08);this.last=now;if(document.hidden)return
  const w=this.world.current,p=this.presentation.current
  if(p.running){this.accumulator+=dt*w.settings.speed;while(this.accumulator>=1/30){stepBay(w,1/30);this.accumulator-=1/30}}
  this.water.position.y=w.sea;this.water.material.uniforms.time.value=w.time;this.water.material.uniforms.sea.value=w.sea;this.water.material.uniforms.flow.value.set(...currentAt(w,0,0))
  w.otters.forEach((o,i)=>animateOtter(this.rigs[i],o,w,dt))
  for(const f of w.food){if(!f.available)continue;let mesh=this.foodMeshes.get(f.id);if(!mesh){mesh=new THREE.Group();if(f.kind==='clam')shell(mesh);else seaUrchin(mesh);this.scene.add(mesh);this.foodMeshes.set(f.id,mesh)}mesh.position.set(f.x,bayHeight(f.x,f.z)+.18,f.z);mesh.scale.setScalar(1.65);mesh.visible=f.available
   const collector=f.owner===null?undefined:w.otters[f.owner]
   if(collector?.state==='collect'){
    const amount=THREE.MathUtils.smoothstep(collector.timer,1.1,2.2),rig=this.rigs[collector.id];rig.root.updateWorldMatrix(true,true)
    const grip=rig.pose.localToWorld(new THREE.Vector3(-.18,.47,.43));mesh.position.lerp(grip,amount);mesh.scale.setScalar(1.65-.65*amount)
   }
  }
  const liveFood=new Set(w.food.filter(f=>f.available).map(f=>f.id));for(const [id,mesh] of this.foodMeshes)if(!liveFood.has(id)){this.scene.remove(mesh);disposeScene(mesh);this.foodMeshes.delete(id)}
  updateKelp(this.kelps,w);this.lightTime.value=w.time

  this.flowLines.forEach((line,i)=>{const x=-25+(i%7)*8,z=-8+Math.floor(i/7)*8,v=currentAt(w,x,z),phase=(w.time*.12+i*.37)%1,px=x+v[0]*phase*3,pz=z+v[1]*phase*3;line.visible=bayHeight(px,pz)<w.sea-.2&&(p.vectors||i%3===0);line.geometry.setFromPoints([new THREE.Vector3(px,w.sea+.06,pz),new THREE.Vector3(px+v[0]*1.7,w.sea+.06,pz+v[1]*1.7),new THREE.Vector3(px+v[0]*1.4-v[1]*.25,w.sea+.06,pz+v[1]*1.4+v[0]*.25)])})
  const selected=w.otters[p.selected]??w.otters[0];this.selectedRing.position.set(selected.x,w.sea+.065,selected.z);this.selectedRing.scale.setScalar(selected.scale)
  if(this.lastCamera!==p.cameraRequest){this.camera.position.set(0,41,53);this.controls.target.set(0,0,8);this.lastCamera=p.cameraRequest}
  this.controls.enabled=!p.follow
  if(p.follow){
   // Move through the surface with the animal; keep its hands and prey in frame.
   const depth=Math.max(0,w.sea-selected.y),sub=THREE.MathUtils.smoothstep(depth,.15,.75),target=new THREE.Vector3(selected.x,selected.y,selected.z)
   const offset=new THREE.Vector3(4.3,5.5,5.8).lerp(new THREE.Vector3(3.2,-.2,3.4),sub).applyAxisAngle(new THREE.Vector3(0,1,0),selected.heading)
   if(sub<.1&&['crack','handle','eat'].includes(selected.state))offset.multiplyScalar(.8)
   const destination=target.clone().add(offset);destination.y=Math.max(destination.y,bayHeight(destination.x,destination.z)+.7)
   for(const rock of ROCKS){const dx=destination.x-rock.x,dz=destination.z-rock.z,d=Math.hypot(dx,dz);if(d<rock.r+1){destination.x=rock.x+dx/Math.max(d,.01)*(rock.r+1);destination.z=rock.z+dz/Math.max(d,.01)*(rock.r+1)}}
   this.controls.target.lerp(target,1-Math.exp(-dt*3));this.camera.position.lerp(destination,1-Math.exp(-dt*2.5))
   this.camera.lookAt(this.controls.target)
  }else this.controls.update()
  // Leave space for the inspector without moving the physical follow target.
  const width=this.host.clientWidth,height=this.host.clientHeight
  if(p.follow&&width>600)this.camera.setViewOffset(width,height,width*.12,0,width,height);else this.camera.clearViewOffset()
  const below=THREE.MathUtils.smoothstep(w.sea-this.camera.position.y,0,.65)
  this.underwater+=(below-this.underwater)*(1-Math.exp(-dt*5))
  const fog=this.scene.fog as THREE.Fog;fog.color.set('#b7d7cf').lerp(new THREE.Color('#467d82'),this.underwater);fog.near=78*(1-this.underwater)+4*this.underwater;fog.far=165*(1-this.underwater)+27*this.underwater
  ;(this.scene.background as THREE.Color).copy(fog.color)
  this.particles.visible=this.underwater>.1;this.particles.position.set(selected.x,selected.y+.3,selected.z);this.particles.rotation.y=w.time*.018
  this.selectedRing.visible=!p.follow
  for(const kelp of this.kelps){kelp.camera.value.copy(this.camera.position);kelp.focus.value.set(selected.x,selected.y,selected.z);kelp.tracking.value=p.follow?1:0}
  this.renderer.render(this.scene,this.camera)
  if(now-this.lastHud>240){this.lastHud=now;this.onHud()}
 }
 dispose(){cancelAnimationFrame(this.frame);this.resize.disconnect();this.renderer.domElement.removeEventListener('pointerdown',this.pointerDown);this.renderer.domElement.removeEventListener('pointerup',this.pointerUp);this.controls.dispose();disposeScene(this.scene);this.renderer.dispose();this.host.removeChild(this.renderer.domElement)}
}
