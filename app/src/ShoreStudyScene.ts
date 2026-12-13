import * as THREE from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {SekiuBlenderRig} from './SekiuBlenderRig'
import {habitatAt,seededRandom,shoreHeight,shoreSeasons,stepDrift,type ShoreSeason,type DriftState} from './shoreStudyModel'

type Instance={p:THREE.Vector3;q:THREE.Quaternion;s:THREE.Vector3;tone:number}
const UP=new THREE.Vector3(0,1,0)
const c=(hex:string)=>new THREE.Color(hex)
export class ShoreStudyScene {
 readonly ready:Promise<void>
 wind=.45;tide=0;paused=false
 private scene=new THREE.Scene();private camera=new THREE.PerspectiveCamera(43,1,.06,160)
 private renderer:THREE.WebGLRenderer;private controls:OrbitControls;private clock=new THREE.Clock();private frame=0;private disposed=false;private resize:ResizeObserver
 private rig=new SekiuBlenderRig();private loaded=false;private time=0;private drift:DriftState={x:1.2,z:1.4,vx:0,vz:0}
 private uniformTime={value:0};private uniformWind={value:.45};private uniformSeason={value:2};private sun:THREE.DirectionalLight
 private water:THREE.Mesh<THREE.PlaneGeometry,THREE.ShaderMaterial>;private wake:THREE.Mesh<THREE.PlaneGeometry,THREE.ShaderMaterial>
 private leaves!:THREE.InstancedMesh;private leafSpecs:Instance[]=[];private grasses!:THREE.InstancedMesh;private grassSpecs:Instance[]=[]
 private season:ShoreSeason='autumn';private automaticCamera=true;private view:'shore'|'otter'='shore'
 private sky!:THREE.Mesh;private ground!:THREE.Mesh;private groundColors:number[]=[];private groundPositions!:THREE.BufferAttribute
 private flowers!:THREE.InstancedMesh
 private allLeaves:Instance[]=[];private canopyCount=0
 constructor(host:HTMLDivElement){
  this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.05
  this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(this.renderer.domElement)
  this.renderer.domElement.setAttribute('aria-label','Coastal study: branched woodland, wind-driven meadow, tidal water and Sekiu');this.renderer.domElement.tabIndex=0
  this.scene.background=c('#c1d0cf');this.scene.fog=new THREE.Fog('#c4cfcb',25,95)
  this.scene.add(new THREE.HemisphereLight('#d4e5e6','#7e7759',1.55))
  this.sun=new THREE.DirectionalLight('#ffdb9d',3.3);this.sun.position.set(-10,7,5);this.sun.castShadow=true
  Object.assign(this.sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.1,far:65});this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.00015;this.sun.shadow.normalBias=.035;this.sun.shadow.radius=2
  this.scene.add(this.sun)
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.minDistance=3;this.controls.maxDistance=32;this.controls.maxPolarAngle=Math.PI*.49;this.controls.target.set(0,.7,-2.2)
  this.camera.position.set(8,4.1,11);this.controls.addEventListener('start',()=>{this.automaticCamera=false})
  this.makeSky();this.makeTerrain();this.makeVegetation();this.makeRocks();this.makeKelp()
  this.water=this.makeWater();this.wake=this.makeWake();this.scene.add(this.water,this.wake)
  this.rig.root.position.set(this.drift.x,.06,this.drift.z);this.rig.root.rotation.y=-.5;this.rig.root.scale.setScalar(1.15);this.scene.add(this.rig.root)
  this.ready=this.rig.ready.then(()=>{this.loaded=true})
  this.setSeason('autumn')
  this.resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false)});this.resize.observe(host)
  this.animate()
 }
 private material(color:string,windAmount=0,grain=.045,weighted=false){
  const m=new THREE.MeshStandardMaterial({color,roughness:1,metalness:0,side:windAmount?THREE.DoubleSide:THREE.FrontSide})
  m.onBeforeCompile=s=>{
   s.uniforms.shoreTime=this.uniformTime;s.uniforms.shoreWind=this.uniformWind
   s.vertexShader=(weighted?'attribute float shoreWeight;\n':'')+'uniform float shoreTime;uniform float shoreWind;varying vec3 shoreP;\n'+s.vertexShader
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 worldRest=transformed;
    #ifdef USE_INSTANCING
      worldRest=(instanceMatrix*vec4(worldRest,1.)).xyz;
    #endif
    shoreP=(modelMatrix*vec4(worldRest,1.)).xyz;
    float gust=.65+.24*sin(shoreP.x*.22+shoreP.z*.17-shoreTime*.85)+.11*sin(shoreP.z*.55-shoreTime*1.2);
    transformed.x += ${windAmount.toFixed(4)}*shoreWind*gust*${weighted?'shoreWeight':'max(0.,position.y)'}*sin(shoreTime*1.3+shoreP.x*.35+shoreP.z*.25);
    transformed.z += ${(.35*windAmount).toFixed(4)}*shoreWind*gust*${weighted?'shoreWeight':'max(0.,position.y)'}*sin(shoreTime+shoreP.z*.3);`)
   s.fragmentShader='varying vec3 shoreP;float grainHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float grainNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(grainHash(i),grainHash(i+vec3(1,0,0)),f.x),mix(grainHash(i+vec3(0,1,0)),grainHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(grainHash(i+vec3(0,0,1)),grainHash(i+vec3(1,0,1)),f.x),mix(grainHash(i+vec3(0,1,1)),grainHash(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader
   if(windAmount>0)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * .32;\n#include <opaque_fragment>')
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float brush=grainNoise(shoreP*vec3(22.,30.,17.))*2.-1.;
    float wash=grainNoise(shoreP*2.)*2.-1.;
    diffuseColor.rgb*=1.+brush*${grain.toFixed(4)}+wash*${(grain*.7).toFixed(4)};`)
  }
  m.customProgramCacheKey=()=>`shore-material-${windAmount}-${grain}-${weighted}`
  return m
 }
 private makeSky(){
  const g=new THREE.SphereGeometry(120,32,20)
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{season:this.uniformSeason},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float season;void main(){vec3 d=normalize(p);float h=smoothstep(-.05,.7,d.y);vec3 a=vec3(.76,.78,.70),b=vec3(.39,.59,.66);float winter=step(2.5,season);a=mix(a,vec3(.68,.73,.76),winter);b=mix(b,vec3(.42,.54,.65),winter);vec3 col=mix(a,b,h);float cloud=sin(d.x*12.+d.z*7.)+sin(d.x*21.-d.z*15.)*.35;float band=smoothstep(.22,.32,d.y)*(1.-smoothstep(.46,.58,d.y));col=mix(col,vec3(.92,.89,.78),smoothstep(.4,1.1,cloud)*band*.4);gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>}`})
  this.sky=new THREE.Mesh(g,m);this.sky.renderOrder=-5;this.scene.add(this.sky)
  for(let layer=0;layer<3;layer++){
   const positions:number[]=[],indices:number[]=[];const random=seededRandom(70+layer)
   const heights=Array.from({length:25},()=>4+random()*7)
   for(let i=0;i<25;i++){const x=(i-12)*5;positions.push(x,-4,-35-layer*11,x,heights[i]+layer*1.5,-35-layer*11);if(i<24){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3)}}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals()
   const mesh=new THREE.Mesh(geo,this.material(['#7d9290','#9baba8','#bec4b9'][layer],0,.028));this.scene.add(mesh)
  }
 }
 private makeTerrain(){
  const geo=new THREE.PlaneGeometry(90,80,220,200);geo.rotateX(-Math.PI/2);geo.translate(0,0,-18)
  this.groundPositions=geo.getAttribute('position') as THREE.BufferAttribute
  for(let i=0;i<this.groundPositions.count;i++){const x=this.groundPositions.getX(i),z=this.groundPositions.getZ(i);this.groundPositions.setY(i,shoreHeight(x,z));this.groundColors.push(1,1,1)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(this.groundColors,3));geo.computeVertexNormals()
  const mat=this.material('#ffffff',0,.055);mat.vertexColors=true;this.ground=new THREE.Mesh(geo,mat);this.ground.receiveShadow=true;this.scene.add(this.ground)
 }
 private leafGeometry(){
  // A bent, pointed leaf with a raised central vein. Open edges admit light between sprays.
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.5,.38,0,.5,.38,0,0,.46,.12,-.29,.76,.05,.29,.76,.05,0,1,.02],3));g.setIndex([0,3,1,0,2,3,1,3,4,2,5,3,4,3,6,3,5,6]);g.computeVertexNormals();return g
 }
 private instance(geo:THREE.BufferGeometry,mat:THREE.Material,specs:Instance[],colors:string[]){
  const mesh=new THREE.InstancedMesh(geo,mat,specs.length),dummy=new THREE.Object3D()
  specs.forEach((s,i)=>{dummy.position.copy(s.p);dummy.quaternion.copy(s.q);dummy.scale.copy(s.s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,c(colors[s.tone%colors.length]))})
  mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();this.scene.add(mesh);return mesh
 }
 private makeVegetation(){
  const random=seededRandom(1729),branches:THREE.BufferGeometry[]=[],evergreen:Instance[]=[]
  const branch=(a:THREE.Vector3,b:THREE.Vector3,r:number)=>{const g=new THREE.CylinderGeometry(r*.52,r,a.distanceTo(b),7,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,b.clone().sub(a).normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());branches.push(g)}
  const spray=(p:THREE.Vector3,scale:number,count:number,conifer=false)=>{
   const clusterTone=Math.floor(random()*4)
   for(let k=0;k<count;k++){
    const az=random()*Math.PI*2,v=random()*2-1,rad=Math.pow(random(),.5)*scale
    const pos=p.clone().add(new THREE.Vector3(Math.cos(az)*rad, v*scale*.58,Math.sin(az)*rad))
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5+random()*2.4,az,random()*2-.8))
    const s=conifer?.10+random()*.14:.16+random()*.15
    const spec={p:pos,q,s:new THREE.Vector3(s*(conifer?.95:1.2),s*(conifer?1.6:1.35),s),tone:clusterTone}
    if(conifer)evergreen.push(spec);else this.allLeaves.push(spec)
   }
  }
  const trees:[number,number,number,boolean][]=[[-7,-4.8,5,false],[-5.6,-7,5.9,false],[-3.3,-8.4,5.3,false],[-.9,-10,5.4,false],[2.9,-9.5,6.4,true],[5.2,-8.1,6.2,true],[7.5,-7,5.5,true],[9.3,-5.9,5.3,true],[-10,-9,6,true],[-8,-13,5.6,false],[.9,-14,5.3,false],[10.7,-13,6.7,true],[12,-8,5.8,true]]
  for(let n=0;n<16;n++)trees.push([-22+random()*44,-14-random()*13,3.8+random()*3,random()>.4])
  for(const [x,z,h,pine] of trees){
   if(!habitatAt(x,z).tree)continue
   const base=new THREE.Vector3(x,shoreHeight(x,z)-.04,z),top=base.clone().add(new THREE.Vector3((random()-.5)*.65,h,(random()-.5)*.4))
   branch(base,top,pine?.16:.14)
   if(pine){
    for(let level=0;level<14;level++){
     const u=.18+level*.058,origin=base.clone().lerp(top,u),radius=h*(.29*(1-u)+.022)
     const phase=random()*2
     for(let j=0;j<5;j++){
      const a=j/5*Math.PI*2+phase,len=radius*(.7+random()*.35),end=origin.clone().add(new THREE.Vector3(Math.cos(a)*len,.03+random()*.22,Math.sin(a)*len))
      branch(origin,end,.025*(1-u)+.009)
      for(let twig=1;twig<=4;twig++){const p=origin.clone().lerp(end,twig/4);spray(p,len*.20,22,true)}
     }
    }
   }else{
    const grow=(a:THREE.Vector3,dir:THREE.Vector3,len:number,r:number,level:number)=>{
     const b=a.clone().addScaledVector(dir,len);branch(a,b,r)
     if(level===1)spray(a.clone().lerp(b,.72),.48,45)
     if(level===0){spray(b,len*.65+.25,65);spray(a.clone().lerp(b,.6),.33,25);return}
     for(let j=0;j<3;j++){const az=random()*Math.PI*2,side=new THREE.Vector3(Math.cos(az)*.8,.10+random()*.95,Math.sin(az)*.8);side.addScaledVector(dir,.35).normalize();grow(b,side,len*(.57+random()*.13),r*.58,level-1)}
    }
    for(let j=0;j<5;j++){const az=j*2.4+random()*.4,u=.30+j*.12;grow(base.clone().lerp(top,u),new THREE.Vector3(Math.cos(az)*.8,.35+u*.5,Math.sin(az)*.8).normalize(),h*(.25+(1-u)*.12),.065,2)}
   }
  }
  this.canopyCount=trees.length
  const bg=mergeGeometries(branches);branches.forEach(g=>g.dispose());if(bg){const b=new THREE.Mesh(bg,this.material('#928870',0,.075));b.castShadow=b.receiveShadow=true;this.scene.add(b)}
  this.leafSpecs=this.allLeaves;this.leaves=this.instance(this.leafGeometry(),this.material('#ffffff',.18,.05),this.leafSpecs,shoreSeasons.autumn.leaf)
  this.instance(this.leafGeometry(),this.material('#ffffff',.11,.045),evergreen,['#426650','#5a7655','#70845b','#4c7058'])
  // Smaller branched shrubs occupy forest edges; no solid sphere crowns.
  const shrubs:Instance[]=[]
  for(let i=0;i<115;i++){const x=-16+random()*32,z=-3-random()*13,a=habitatAt(x,z);if(!a.grass||a.height<.45)continue;for(let j=0;j<45;j++){const angle=random()*6.28,r=random()*.45;shrubs.push({p:new THREE.Vector3(x+Math.cos(angle)*r,a.height+.08+random()*.5,z+Math.sin(angle)*r),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(random()*2,angle,.5)),s:new THREE.Vector3(.12,.22,.12),tone:i+j})}}
  this.instance(this.leafGeometry(),this.material('#ffffff',.22,.045),shrubs,['#6d804a','#899453','#9fa45c'])
  const grassGeo=this.grassGeometry(),flowers:Instance[]=[]
  for(let i=0;i<24000;i++){
   const x=-19+random()*38,z=-2-random()*23,a=habitatAt(x,z)
   const patch=.5+.28*Math.sin(x*.65+Math.sin(z*.45))+.22*Math.sin(z*1.35-x*.32)
   if(!a.grass||random()>.38+patch*.5)continue
   const h=.30+random()*.4;this.grassSpecs.push({p:new THREE.Vector3(x,a.height-.025,z),q:new THREE.Quaternion().setFromAxisAngle(UP,random()*6.28),s:new THREE.Vector3(.7+random()*.7,h,1),tone:Math.floor(random()*3)})
   if(Math.sin(x*.7+z*.27)>.6&&Math.cos(z*.8)>.3&&i%3===0)flowers.push({p:new THREE.Vector3(x,a.height,z),q:new THREE.Quaternion().setFromAxisAngle(UP,random()*6.28),s:new THREE.Vector3(.9,.75+random()*.5,.9),tone:i})
  }
  this.grasses=this.instance(grassGeo,this.material('#ffffff',.45,.035),this.grassSpecs,shoreSeasons.autumn.grass);this.grasses.castShadow=false;this.grasses.receiveShadow=true
  this.flowers=this.instance(this.flowerGeometry(),this.material('#ffffff',.18,.025),flowers,['#8872ad','#aaa0cd','#736d9e'])
 }
 private grassGeometry(){
  const random=seededRandom(42),v:number[]=[],idx:number[]=[]
  for(let k=0;k<9;k++){
   const a=random()*6.28,x=(random()-.5)*.24,z=(random()-.5)*.24,h=.6+random()*.4,bend=.12+random()*.22,base=v.length/3
   for(let j=0;j<=3;j++){const t=j/3,w=.036*(1-t)+.001;for(const e of [-1,1])v.push(x+Math.cos(a)*e*w+Math.sin(a)*bend*t*t,t*h,z+Math.sin(a)*e*w+Math.cos(a)*bend*t*t);if(j<3){const n=base+j*2;idx.push(n,n+1,n+2,n+1,n+3,n+2)}}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g
 }
 private flowerGeometry(){
  const parts:THREE.BufferGeometry[]=[];const stem=new THREE.CylinderGeometry(.007,.012,.6,4);stem.translate(0,.3,0);parts.push(stem)
  for(let j=0;j<7;j++){const h=.27+j*.05;for(let k=0;k<3;k++){const g=new THREE.SphereGeometry(.025,5,3);g.scale(1.1,.7,1);g.translate(Math.sin(k*2.1+j)*.024,h,Math.cos(k*2.1+j)*.024);parts.push(g)}}
  const g=mergeGeometries(parts)!;parts.forEach(p=>p.dispose());return g
 }
 private makeRocks(){
  const random=seededRandom(49)
  const positions=[[-5,-2.1,1.4],[-6.2,-2.4,1.0],[-4.4,-3.1,.9],[5,-2.8,1.25],[6.4,-3.4,1.0],[7.1,-2.5,.65],[-8,-.8,.85],[3.2,-2.3,.5],[-2,-2.9,.35]]
  for(const [x,z,scale] of positions){
   const geo=mergeVertices(new THREE.IcosahedronGeometry(1,2)),p=geo.getAttribute('position')
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.13*Math.sin(x*6+z*4)*Math.cos(y*5);p.setXYZ(i,x*r,Math.max(-.7,y*r)*.75,z*r*.75)}geo.computeVertexNormals()
   const rock=new THREE.Mesh(geo,this.material(random()>.5?'#737d78':'#8e8e79',0,.085));rock.position.set(x,shoreHeight(x,z)+scale*.25,z);rock.scale.setScalar(scale);rock.rotation.y=random()*6.28;rock.castShadow=rock.receiveShadow=true;this.scene.add(rock)
  }
  // Submerged stones reveal shallows without turning the water into a flat painted plane.
  for(let i=0;i<45;i++){const x=-11+random()*22,z=-2+random()*8,a=habitatAt(x,z);if(a.depth<.12)continue;const r=.08+random()*.28;const rock=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),this.material('#84998b',0,.05));rock.position.set(x,a.height+r*.3,z);rock.scale.y=.55;rock.rotation.set(random(),random(),random());this.scene.add(rock)}
 }
 private makeKelp(){
  const random=seededRandom(83),g=new THREE.BufferGeometry(),v:number[]=[],indices:number[]=[],weights:number[]=[]
  for(let i=0;i<46;i++){const x=-5+random()*3,z=random()*4,a=habitatAt(x,z);if(!a.kelp)continue;const h=Math.min(a.depth-.1,.75+random()*.5)
   for(let k=0;k<3;k++){const start=v.length/3,angle=k*2.1;for(let j=0;j<=10;j++){const t=j/10,w=Math.sin(t*Math.PI)*.09;for(const s of [-1,1]){v.push(x+Math.sin(t*4+angle)*.18+s*w,a.height+t*h,z+Math.cos(t*3+angle)*.12);weights.push(t*t)}if(j<10){const n=start+j*2;indices.push(n,n+1,n+2,n+1,n+3,n+2)}}}
  }
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(indices);g.setAttribute('shoreWeight',new THREE.Float32BufferAttribute(weights,1));g.computeVertexNormals();this.scene.add(new THREE.Mesh(g,this.material('#74884b',.12,.055,true)))
 }
 private makeWater(){
  const geo=new THREE.PlaneGeometry(150,150);geo.rotateX(-Math.PI/2)
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{time:this.uniformTime,wind:this.uniformWind,tide:{value:0},deep:{value:c('#286975')},shallow:{value:c('#78aaa0')},sky:{value:c('#c5d8d0')},sunDir:{value:new THREE.Vector3(-10,7,5).normalize()}},vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:`varying vec3 wp;uniform float time,wind,tide;uniform vec3 deep,shallow,sky,sunDir;
 float heightAt(vec2 q){float edge=-2.8+sin(q.x*.32)*.95+sin(q.x*.79)*.22;float d=edge-q.y;return .55*tanh(d*.65)+.105*d+sin(q.x*.58+q.y*.24)*.10+sin(q.y*.82-q.x*.2)*.055;}
 void main(){float depth=tide-heightAt(wp.xz);if(depth<0.)discard;float gust=.65+.24*sin(wp.x*.22+wp.z*.17-time*.85)+.11*sin(wp.z*.55-time*1.2);float a=.014+wind*gust*.025;
 float dx=cos(wp.x*4.+wp.z*1.5-time*(.7+wind))*a+cos(wp.x*9.-wp.z*3.+time*.7)*a*.3;
 float dz=sin(wp.z*5.-wp.x*1.4-time*.5)*a;vec3 n=normalize(vec3(dx,1.,dz));vec3 v=normalize(cameraPosition-wp);float fres=pow(1.-max(0.,dot(v,n)),4.);
 vec3 col=mix(shallow,deep,smoothstep(.12,2.,depth));col=mix(col,sky,fres*.6);float spec=pow(max(0.,dot(n,normalize(v+sunDir))),180.);col+=vec3(.8,.68,.42)*spec*.55;
 float bands=sin(wp.z*10.+sin(wp.x*.65)*2.-time*(.6+wind*.3));col+=vec3(.014,.02,.018)*smoothstep(.95,.995,bands)*(.2+wind*.2);
 float shoreline=(1.-smoothstep(.015,.065,depth))*.8;float foam=(1.-smoothstep(.0,.38,depth))*pow(max(0.,sin(depth*34.-time*.75)),16.);col=mix(col,vec3(.78,.79,.65),max(shoreline,foam*.5));
 gl_FragColor=vec4(col,mix(.30,.89,smoothstep(0.,2.,depth))+fres*.08);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>}`})
  const m=new THREE.Mesh(geo,mat);m.renderOrder=3;return m
 }
 private makeWake(){
  const geo=new THREE.PlaneGeometry(3.2,3.8);geo.rotateX(-Math.PI/2)
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:this.uniformTime},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float time;void main(){vec2 p=(v-.5)*2.;float r=length(p*vec2(1.1,.82));float line=exp(-pow((r-.65-sin(time*.8)*.015)*110.,2.))*.22+exp(-pow((r-.82)*150.,2.))*.12;gl_FragColor=vec4(.86,.91,.81,line);}`})
  const m=new THREE.Mesh(geo,mat);m.renderOrder=4;return m
 }
 setSeason(season:ShoreSeason){
  this.season=season;const settings=shoreSeasons[season];this.uniformSeason.value=['spring','summer','autumn','winter'].indexOf(season)
  this.sun.color.set(settings.sun);this.sun.position.y=settings.sunHeight;this.sun.intensity=season==='winter'?2.4:3.3
  this.flowers.count=season==='winter'?0:Math.floor(this.flowers.instanceMatrix.count*(season==='autumn'?.7:1))
  this.water.material.uniforms.sky.value.set(settings.sky)
  this.scene.background=c(settings.sky);(this.scene.fog as THREE.Fog).color.set(settings.fog)
  const dummy=new THREE.Object3D()
  this.leafSpecs.forEach((s,i)=>{dummy.position.copy(s.p);dummy.quaternion.copy(s.q);dummy.scale.copy(s.s).multiplyScalar((i*0.61803398875)%1<settings.leafFraction?1:0);dummy.updateMatrix();this.leaves.setMatrixAt(i,dummy.matrix);this.leaves.setColorAt(i,c(settings.leaf[s.tone%4]))});this.leaves.instanceMatrix.needsUpdate=true;if(this.leaves.instanceColor)this.leaves.instanceColor.needsUpdate=true
  this.grassSpecs.forEach((s,i)=>this.grasses.setColorAt(i,c(settings.grass[s.tone%3])));if(this.grasses.instanceColor)this.grasses.instanceColor.needsUpdate=true
  const colors=this.ground.geometry.getAttribute('color'),sand=c('#bca67a'),wet=c('#748877'),meadow=c(settings.grass[0])
  for(let i=0;i<this.groundPositions.count;i++){const x=this.groundPositions.getX(i),z=this.groundPositions.getZ(i),h=this.groundPositions.getY(i);const col=wet.clone().lerp(sand,THREE.MathUtils.smoothstep(h,-.5,.2)).lerp(meadow,THREE.MathUtils.smoothstep(h,.18,.55));col.multiplyScalar(.94+.06*Math.sin(x*.4+Math.sin(z*.6)));colors.setXYZ(i,col.r,col.g,col.b)}colors.needsUpdate=true
 }
 setView(view:'shore'|'otter'){if(view!==this.view){this.view=view;this.automaticCamera=true}}
 reset(){this.time=0;this.drift={x:1.2,z:1.4,vx:0,vz:0};this.automaticCamera=true;this.view='shore'}
 private animate=()=>{
  if(this.disposed)return;this.frame=requestAnimationFrame(this.animate);const dt=Math.min(.04,this.clock.getDelta())
  if(!this.paused)this.time+=dt;this.uniformTime.value=this.time;this.uniformWind.value=this.wind
  if(this.loaded&&!this.paused){this.drift=stepDrift(this.drift,dt,this.time,this.wind,this.tide);this.rig.update(this.time,dt,'float',0)}
  this.rig.root.position.set(this.drift.x,this.tide+.09,this.drift.z);this.rig.root.rotation.y=-.5+Math.sin(this.time*.12)*.04
  this.water.position.y=this.tide;this.water.material.uniforms.tide.value=this.tide;this.water.material.uniforms.sunDir.value.copy(this.sun.position).normalize()
  this.wake.position.set(this.drift.x,this.tide+.016,this.drift.z);this.wake.rotation.y=this.rig.root.rotation.y
  if(this.automaticCamera){const target=this.view==='shore'?new THREE.Vector3(0,1.15,-3.2):this.rig.root.position.clone().add(new THREE.Vector3(0,.17,0));const eye=this.view==='shore'?new THREE.Vector3(8,4.1,11):this.rig.root.position.clone().add(new THREE.Vector3(3.2,2.5,4.5));this.controls.target.lerp(target,1-Math.exp(-dt*2));this.camera.position.lerp(eye,1-Math.exp(-dt*2))}
  this.controls.update();this.renderer.render(this.scene,this.camera)
 }
 getStats(){return{seed:1729,trees:this.canopyCount,leafInstances:this.leafSpecs.length,grassTufts:this.grassSpecs.length,drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,season:this.season}}
 dispose(){this.disposed=true;cancelAnimationFrame(this.frame);this.resize.disconnect();this.controls.dispose();this.rig.root.removeFromParent();this.rig.dispose();const gs=new Set<THREE.BufferGeometry>(),ms=new Set<THREE.Material>();this.scene.traverse(o=>{if(o instanceof THREE.Mesh){gs.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m));if(o instanceof THREE.InstancedMesh)o.dispose()}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());this.renderer.dispose();this.renderer.domElement.remove()}
}
