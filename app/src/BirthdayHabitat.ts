import type { BayPatch } from './bayEcology'
import type { BayEnvironment } from './bayEnvironment'
import * as THREE from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { birthdayBedAt as legacyBedAt } from './birthdayBathymetry'
import type { NativeHabitat } from './nativeHabitat'
import { coastalPigments, coastalForm, coastalOpening } from './coastalArtDirection'
import { createCoastalCommunities, communityPatchWeight } from './coastalCommunities'
import { createMarineFrond as kelpRibbon } from './marineFrond'
import { createCoastalRockGeometry, createReefRockGeometry } from './coastalRockForms'
import { createCoastalFauna } from './coastalFauna'
import { createCoastalSnow } from './coastalSnow'
import { createCoastalLightShafts } from './coastalLightShafts'
import { createCoastalForest } from './coastalForest'
import { shoreSeasonStyle } from './shoreSeason'
import { createCoastLandmarks } from './coastLandmarks'
import type {BayObstacle} from './bayMotion'
import { createOtterWakes, type OtterWaterState } from './otterWater'
export type { OtterWaterState } from './otterWater'
export { birthdayBedAt, birthdayDepthAt } from './birthdayBathymetry'

const smooth = (v: number, a: number, b: number) => THREE.MathUtils.smoothstep(v, a, b)
const matte = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0 })
function ribbon(length=1,width=.15,bend=.4) {
 const p:number[]=[],uv:number[]=[],idx:number[]=[]
 for(let i=0;i<=18;i++){const t=i/18,w=width*Math.pow(Math.sin(Math.PI*t),.65),cx=Math.sin(t*2.4)*bend
  for(let j=0;j<3;j++){const side=j-1;p.push(cx+side*w,t*length,Math.sin(t*5)*bend*.24+(1-Math.abs(side))*w*.28);uv.push(j/2,t)}
  if(i<18)for(let j=0;j<2;j++){const a=i*3+j;idx.push(a,a+3,a+1,a+1,a+3,a+4)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}

export function createBirthdayHabitat(scene: THREE.Scene, world?: NativeHabitat) {
  const birthdayBedAt=world?.bed??legacyBedAt
  const rand=world?.random??((n:number)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)})
  const fieldSize=192, fieldData=new Float32Array(fieldSize*fieldSize*4)
  const fieldTexture=new THREE.DataTexture(fieldData,fieldSize,fieldSize,THREE.RGBAFormat,THREE.FloatType)
  fieldTexture.minFilter=fieldTexture.magFilter=THREE.LinearFilter
  for(let j=0;j<fieldSize;j++)for(let i=0;i<fieldSize;i++){const k=(j*fieldSize+i)*4;fieldData[k+2]=birthdayBedAt(-32+i/(fieldSize-1)*64,-40+j/(fieldSize-1)*90);fieldData[k+3]=1}
  fieldTexture.needsUpdate=true
  const fieldUniform={value:fieldTexture}
  const fieldGLSL=`uniform sampler2D habitatField;vec3 nativeField(vec2 q){vec2 uv=clamp((q-vec2(-32.,-40.))/vec2(64.,90.),0.,1.);return texture2D(habitatField,uv*(191./192.)+vec2(.5/192.)).rgb;}`
  let flowKey=""
  let flowSampler:((x:number,z:number)=>{x:number;z:number})|undefined
  let previousTime=0
  const communities=world?createCoastalCommunities(world):[]
  const obstacles:BayObstacle[]=[]
  const root = new THREE.Group(); root.name = 'Illustrated coastal habitat'; scene.add(root)
  const terrain = new THREE.PlaneGeometry(64, 90, 180, 250); terrain.rotateX(-Math.PI / 2); terrain.translate(0, 0, 5)
  const p = terrain.getAttribute('position'), colors: number[] = []
  const sand = new THREE.Color(coastalPigments.sand[0]), deep = new THREE.Color(coastalPigments.sand[1]), abyss = new THREE.Color(coastalPigments.sand[2])
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = birthdayBedAt(x, z); p.setY(i, y)
    const c = abyss.clone().lerp(deep, smooth(y, -10, -4)).lerp(sand, smooth(y, -4, -.15))
    if(y<-.8 && world){
      const slope=world.slope(x,z),steep=Math.hypot(slope.x,slope.z)
      // Sandy routes remain warm; exposed rock shoulders carry a cool body colour.
      const habitat=world.sampleHabitat(x,z)
      c.lerp(sand,habitat.sandWeight*.72)
      // A steep exposed face is rock, even at the feathered edge of the reef.
      // Otherwise the same cliff reads as an implausible vertical wall of sand.
      const rockFace=Math.max(habitat.reefWeight*smooth(steep,.30,.95),smooth(steep,.85,1.65))
      c.lerp(new THREE.Color('#8597ae'),rockFace*.92)
    }
    c.multiplyScalar(.95 + .05 * Math.sin(x * .65 + Math.cos(z * .6))); c.toArray(colors, i * 3)
  }
  terrain.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); terrain.computeVertexNormals()
  const groundMat = matte('#ffffff'); groundMat.vertexColors = true
  // A small painted bounce keeps the sand warm under the blue-green water column.
  groundMat.emissive.set('#cfc398');groundMat.emissiveIntensity=.055
  const time = { value: 0 }, wind = { value: .45 }, waterLevel={value:0}
  const turbidity={value:.15}
  const meadowBody={value:new THREE.Color('#82966a')},meadowLight={value:new THREE.Color('#a5b477')},meadowShade={value:new THREE.Color('#617d70')}
  const airWind={value:.4}, wetness={value:0}, season={value:0}, sunlight={value:1}
  const kelpMotion=`attribute vec3 kelpFlex;
    vec3 kelpOffset(vec3 p,vec2 current){
      float h=clamp(p.y/max(kelpFlex.z,.1),0.,1.);
      float strength=length(current), phase=kelpFlex.y;
      vec2 direction=current/max(.08,strength);
      vec2 across=vec2(-direction.y,direction.x);
      float bend=h*h*kelpFlex.z*(.04+.18*strength);
      float slow=bayTime*.65+phase*.16;
      float surge=.7+.3*sin(slow-h*3.8);
      float travelling=sin(slow-h*5.4)-sin(slow);
      float flex=kelpFlex.x;
      float flutter=flex*flex*kelpFlex.z*(.012+.018*strength)*sin(bayTime*1.15-flex*4.+phase);
      return vec3(direction.x*bend*surge+across.x*(travelling*h*.045+flutter),
                  -bend*.16-flex*flex*.07*(1.+sin(slow-flex*4.)),
                  direction.y*bend*surge+across.y*(travelling*h*.045+flutter));
    }
    vec2 kelpCurrent(vec3 p){
      vec3 q=(modelMatrix*vec4(p,1.)).xyz;
      vec2 flow=nativeField(q.xz).rg;
      return (vec4(flow.x,0.,flow.y,0.)*modelMatrix).xz;
    }`
  // A few deliberately directed marks, not a noise threshold / spotted camouflage.
  const rockPaint=`
    float brush(vec2 p,vec2 a,vec2 b,float width){
      vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);
      float wobble=.006*sin(t*13.+2.);
      float edge=length(p-(a+t*d))-width*(.55+.45*sin(t*3.14159))-wobble;
      return 1.-smoothstep(-.008,.014,edge);
    }
    vec2 stoneMarks(vec2 p){
      float wash=brush(p,vec2(-.84,.37),vec2(.60,.22),.13)
                +brush(p,vec2(-.48,-.08),vec2(.80,-.23),.09);
      float dry=brush(p,vec2(-.66,.40),vec2(-.04,.32),.014)
               +brush(p,vec2(.12,.28),vec2(.67,.21),.010);
      return vec2(min(1.,wash),min(1.,dry));
    }
  `
  const painterly=(mat:THREE.MeshStandardMaterial, sway=0, underwater=false, seasonal=false, stone=false, sandBed=false)=>{
   const isKelp=sway===.065
   mat.userData.coastalUnderwater=underwater
   if(isKelp)mat.defines={...mat.defines,USE_UV:''}
   mat.onBeforeCompile=s=>{
    s.uniforms.habitatField=fieldUniform;s.uniforms.bayTime=time;s.uniforms.bayWind=sway===.10?airWind:wind;s.uniforms.bayTide=waterLevel
    s.uniforms.meadowBody=meadowBody;s.uniforms.meadowLight=meadowLight;s.uniforms.meadowShade=meadowShade;
    s.uniforms.bayTurbidity=turbidity;s.uniforms.bayWet=wetness;s.uniforms.baySeason=season;s.uniforms.bayLight=sunlight
    s.vertexShader=fieldGLSL+'\nvarying vec3 bayP,bayRest; varying float bayUp;varying vec3 bayRestNormal; uniform float bayTime,bayWind;\n'+(isKelp?kelpMotion+'\n':'')+s.vertexShader
    if(isKelp)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      vec2 normalFlow=kelpCurrent(position);
      vec3 deriv=(kelpOffset(position+vec3(0,.015,0),normalFlow)-kelpOffset(position-vec3(0,.015,0),normalFlow))/.03;
      objectNormal.y-=dot(objectNormal.xz,deriv.xz);
      objectNormal=normalize(objectNormal);`)
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     bayRest=position;bayUp=normal.y;bayRestNormal=normal;
     vec3 wp=position;
     #ifdef USE_INSTANCING
      wp=(instanceMatrix*vec4(wp,1.)).xyz;
     #endif
     bayP=(modelMatrix*vec4(wp,1.)).xyz;
     float weight=pow(clamp(position.y,0.,2.5),1.6);
     vec2 localFlow=nativeField(bayP.xz).rg;
     ${isKelp?`transformed+=kelpOffset(position,kelpCurrent(position));` : underwater?`transformed.xz+=localFlow*${sway.toFixed(3)}*weight*(.7+.3*sin(bayTime*.7+bayP.x*.5+bayP.z*.3));`:`transformed.x+=${sway.toFixed(3)}*weight*(.25+bayWind)*sin(bayTime*.7+bayP.x*.5+bayP.z*.3);transformed.z+=${(sway*.45).toFixed(3)}*weight*(.25+bayWind)*sin(bayTime*.52+bayP.z*.5);`}`)
    s.fragmentShader=(stone||sandBed?rockPaint:'')+'uniform vec3 meadowBody,meadowLight,meadowShade;varying vec3 bayP,bayRest;varying float bayUp;varying vec3 bayRestNormal;uniform float bayTime,bayWind,bayTide,bayWet,baySeason,bayLight,bayTurbidity;\n'+s.fragmentShader
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float wash=sin(bayP.x*.85+sin(bayP.z*.7))*sin(bayP.y*1.3+bayP.z*.5);
     float paintedPatch=smoothstep(.05,.35,wash);
     ${stone||sandBed?'':'diffuseColor.rgb*=mix(.96,1.035,paintedPatch);'}
     ${isKelp?`float bladeFold=smoothstep(.22,.78,vUv.x+.06*sin(vUv.y*7.));
     diffuseColor.rgb*=mix(vec3(.78,.86,.79),vec3(1.20,1.14,.92),bladeFold);
     float bladeLength=smoothstep(.05,.40,vUv.y);
     diffuseColor.rgb*=mix(vec3(.73,.77,.66),vec3(1.08,1.06,.96),bladeLength);
     float edgeLight=smoothstep(.91,.995,vUv.x)*(1.-smoothstep(.7,1.,vUv.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.18,edgeLight*.65);`:''}
     ${sandBed?`float stoneFace=(1.-smoothstep(.54,.83,bayUp))*(1.-smoothstep(-.25,.25,bayP.y));
     // Steep bed faces share the slate planes of the freestanding reef. Sand
     // washes and caustic dots are excluded here instead of painted over them.
     vec2 wallPlane=vec2(dot(bayP.xz,vec2(.8,.6)),bayP.y);
     float wallBreak=smoothstep(-.06,.10,wallPlane.y*.22+wallPlane.x*.13+.46);
     vec3 wallPigment=mix(vec3(.22,.27,.37),vec3(.34,.38,.46),wallBreak);
     float wallStroke=brush(wallPlane*.24,vec2(-.8,-.58),vec2(.9,-.12),.055)
                     +brush(wallPlane*.24,vec2(-.35,-1.2),vec2(.85,-.85),.035);
     wallPigment*=1.+min(1.,wallStroke)*.12;
     diffuseColor.rgb=mix(diffuseColor.rgb,wallPigment,stoneFace);
     float meadowEdge=smoothstep(.60,.86,bayP.y+.035*sin(bayP.x*.6+bayP.z*.4));
     // Broad interlocking meadow washes follow the slope; a warm trail remains bare.
     float meadowWash=sin(bayP.x*.45+sin(bayP.z*.34)*1.8)*cos(bayP.z*.43-bayP.x*.14);
     float meadowMark=smoothstep(-.10,.10,meadowWash);
     vec3 meadow=mix(meadowBody,meadowLight,meadowMark*.58);
     meadow=mix(meadow,meadowShade,(1.-smoothstep(.65,.95,bayUp))*.60);
     float trail=1.-smoothstep(.44,.86,abs(bayP.z+9.8+sin(bayP.x*.35)*.65));
     meadow=mix(meadow,vec3(.46,.355,.255),trail*.83);
     diffuseColor.rgb=mix(diffuseColor.rgb,meadow,meadowEdge);
     float sandRibbon=sin(bayP.x*.48+sin(bayP.z*.32))*cos(bayP.z*.41-bayP.x*.17);
     float sandWash=smoothstep(.18,.25,sandRibbon)*(1.-smoothstep(.55,.8,bayP.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.075,.96),sandWash*.45*(1.-stoneFace));
     float ripple=sin(bayP.x*1.5+sin(bayP.z*.65)*2.0+bayP.z*.45);
     diffuseColor.rgb*=1.-smoothstep(.65,.75,ripple)*.025*(1.-stoneFace);`:''}
     ${stone?`vec3 p=bayRest;
     // Project pigment in the dominant face plane, including the crown. Marks
     // remain in object space and cannot swim with camera, current or lighting.
     vec3 faceAxis=abs(normalize(bayRestNormal));
     vec2 plane=faceAxis.y>max(faceAxis.x,faceAxis.z)?p.xz:
                faceAxis.x>faceAxis.z?p.zy:p.xy;
     vec2 m=stoneMarks(plane);
     float lower=1.-smoothstep(-.48,-.15,p.y+.10*p.x);
     diffuseColor.rgb*=1.-lower*.045;
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.15,1.10,1.045),m.x*.80);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.21,1.17,1.10),m.y*.48);`:''}
     float land=smoothstep(.62,.95,bayP.y);
     ${seasonal&&!sandBed?'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.05,.70),land*baySeason*.60);':''}
     float wet=max(bayWet,(1.-smoothstep(.02,.30,bayP.y-bayTide))*.7);
     diffuseColor.rgb*=1.-wet*.06;
     ${underwater?'float caustic=pow(max(0.,sin(bayP.x*3.+sin(bayP.z*2.5+bayTime*.3))+cos(bayP.z*4.-bayTime*.4))*.5,8.);diffuseColor.rgb+=vec3(.055,.06,.038)*caustic*smoothstep(.45,.85,bayUp)*bayLight*(1.-smoothstep(-.02,.04,bayP.y-bayTide))*exp(-max(0.,bayTide-bayP.y)*(.10+1.1*bayTurbidity));':''}`)
    s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=mix(roughnessFactor,.42,wet*.65*smoothstep(bayTide-.04,bayTide+.12,bayP.y));`)
    if(underwater)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float columnDepth=max(0.,bayTide-bayP.y);
      float bedLight=exp(-(.10+1.1*bayTurbidity)*columnDepth);
      outgoingLight*=mix(.72,1.06,sqrt(bedLight));
      ${stone?'outgoingLight=mix(outgoingLight,diffuseColor.rgb*.85,.22);':''}
      #include <opaque_fragment>
      // Apply after the shared painted-light wrapper: otherwise its quantized
      // shadow bands reintroduce circular marks over the cliff pigment.
      float pigmentDay=.24+.76*clamp(bayLight,0.,1.);
      float pigmentDepth=mix(.72,1.06,sqrt(bedLight));
      ${sandBed?`float steepWall=(1.-smoothstep(.54,.83,bayUp))*(1.-smoothstep(-.25,.25,bayP.y));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*.84*pigmentDay*pigmentDepth,steepWall*.98);
      float sandFloor=smoothstep(.78,.96,bayUp)*(1.-smoothstep(-.25,.25,bayP.y));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*vec3(1.03,1.00,.93)*pigmentDay*pigmentDepth,sandFloor*.44);`:''}
      ${stone?`float wallFace=1.-smoothstep(.32,.68,bayUp);
      float planeLight=.76+.12*dot(normalize(bayRestNormal),normalize(vec3(-.5,1.,.3)));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*planeLight*pigmentDay*pigmentDepth,wallFace*.90);`:''}
      ${isKelp?'gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*.92*pigmentDay*pigmentDepth,.40);':''}
      `);
    s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`#ifdef USE_FOG
      float waterFraction=1.;
      if(cameraPosition.y<bayTide&&bayP.y>bayTide)waterFraction=clamp((bayTide-cameraPosition.y)/max(.01,bayP.y-cameraPosition.y),0.,1.);
      float fogFactor=smoothstep(fogNear,fogFar,vFogDepth*waterFraction);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
    #endif`)
   };mat.customProgramCacheKey=()=>`bay-marine-fronds-v13-${sway}-${underwater}-${seasonal}-${stone}-${sandBed}`;return mat
  }
  painterly(groundMat,0,true,true,false,true)
  const ground = new THREE.Mesh(terrain, groundMat); ground.receiveShadow = true; root.add(ground)

  const dummy = new THREE.Object3D()
  function scatter(geo: THREE.BufferGeometry, mat: THREE.Material, specs: { p: number[]; s: number[]; r?: number; rx?:number; rz?:number; c?: string }[]) {
    const m = new THREE.InstancedMesh(geo, mat, specs.length)
    specs.forEach((q, i) => { dummy.position.set(q.p[0], q.p[1], q.p[2]); dummy.scale.set(q.s[0], q.s[1], q.s[2]); dummy.rotation.set(q.rx||0, q.r || 0, q.rz||0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (q.c) m.setColorAt(i, new THREE.Color(q.c)) })
    m.castShadow = m.receiveShadow = true; root.add(m); return m
  }
  type Spec = { p: number[]; s: number[]; r?: number; rx?:number; rz?:number; c?: string }
  const forest = createCoastalForest(birthdayBedAt,undefined,world?.config.seed,world?.profile.forest); root.add(forest.group)
  const distantForest=createCoastalForest(birthdayBedAt,{count:40,width:45,front:-25,depth:20},world?.config.seed,world?.profile.forest);root.add(distantForest.group)
  // Broad, irregular rock planes frame the water; the middle remains an open route.
  const exposure=world?.config.exposure==='exposed'?.85:.25
  const rockGeometries=[...Array.from({length:4},(_,i)=>createCoastalRockGeometry((world?.config.seed??4822)+i*101,exposure)),...Array.from({length:4},(_,i)=>createReefRockGeometry((world?.config.seed??4822)+i*67))]
  const rockRims=rockGeometries.map(g=>{
    const p=g.getAttribute('position'),points:THREE.Vector3[]=[]
    for(let i=0;i<p.count;i++)if(p.getY(i)<-.48)points.push(new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)))
    return points
  })
  const rockSets:Spec[][]=rockGeometries.map(()=>[])
  const rockMat=painterly(matte('#ffffff'),0,true,false,true);rockMat.flatShading=false;rockMat.vertexColors=true
  function addRock(x:number,z:number,sx:number,sy:number,sz:number,r:number,c:string,reefForm=false){
    if(world){x+=(rand(x*19+z*7)-.5)*.45;z+=(rand(x*11-z*8)-.5)*.45}
    // Embed the entire lower rim in the generated slope, not only its centre.
    const useReefForm=reefForm||world?.provinceAt(x,z)?.kind==='reef'
    const variant=useReefForm?4+Math.floor(rand(x*17+z*31)*4):Math.min(3,Math.floor(rand(x*17+z*31)*4))
    const rx=(rand(x*7+z*13)-.5)*.25,rz=(rand(x*17-z*5)-.5)*.3
    const rotation=new THREE.Euler(rx,r,rz)
    const support=rockRims[variant].map(p=>{const q=p.clone().multiply(new THREE.Vector3(sx,sy,sz)).applyEuler(rotation);return birthdayBedAt(x+q.x,z+q.z)-q.y})
    const y=Math.min(...support)-sy*.10
    obstacles.push({x,z,radius:Math.max(sx,sz)*1.12+sy*.18,top:y+sy*.65+Math.max(sx,sz)*.26})
    if(y<-.4&&!reefForm){const f=coastalForm(-birthdayBedAt(x,z),exposure,rand(x*19+z*13));c=coastalPigments.rock[f.rockPigment]}
    rockSets[variant].push({p:[x,y,z],s:[sx,sy,sz],r,rx,rz,c})
  }
  if(birthdayBedAt(-4.4,-.6)> -1.8)addRock(-4.4,-.6,1.9,1.65,1.4,.3,'#5e718c')
  if(birthdayBedAt(5.4,-.5)> -1.8)addRock(5.4,-.5,1.8,1.55,1.3,1.1,'#78748c')
  if(birthdayBedAt(-7.2,-5.3)> -1.8)addRock(-7.2,-5.3,2.4,1.45,1.7,.7,'#75899b')
  if(birthdayBedAt(6.8,-7.3)> -1.8)addRock(6.8,-7.3,2.5,1.3,1.7,.3,'#8d8295')
  for(let i=0;i<55;i++){
    const x=(rand(i+832)-.5)*25,z=-16+rand(i+622)*17,y=birthdayBedAt(x,z)
    // Keep the observation corridor open; allow rocks on the deeper shelf.
    if((world&&['sand','shelter'].includes(world.provinceAt(x,z)?.kind??''))||y<-8.5||(Math.abs(x)<2.2&&z>-2.5&&z<2.2))continue
    const a=.13+rand(i+99)*.42
    addRock(x,z,a*1.35,a*.60,a*.85,i,['#858b9a','#66758d','#9a9396','#7d7187'][i%4])
  }
  // Reef ledges are asymmetric terraces; the deep forest has only low holdfast rocks.
  for(const c of communities){
    if(c.kind==='reef'){
      const ledges=[[-2.9,-1.8,2.3,1.85,1.7], [3.1,.5,2.2,1.35,1.65], [-3.6,2.0,1.35,1.05,1.15], [2.7,3.6,1.7,1.5,1.4]]
      for(const [i,[u,v,sx,sy,sz]] of ledges.entries())addRock(c.x+u,c.z+v,sx,sy,sz,.18+i*.63,['#94a9af','#9b9fb0','#9aabb5','#a59fb5'][i],true)
    }else if(c.kind==='channel'){
      for(let i=0;i<5;i++){
        const a=i*1.3,x=c.x+Math.cos(a)*3.5,z=c.z+Math.sin(a)*3.5
        addRock(x,z,.75,.35,.65,a,'#8191a6')
      }
    }else if(c.kind==='shelter')addRock(c.x-3.8,c.z+2.7,.85,.38,.6,.8,'#8191a6')
  }
  // Outer shelf shoulders frame a deep, open ravine rather than a continuous wall.
  // Paired unequal buttresses leave the centre navigable and show offshore scale.
  if(world)for(let i=0;i<8;i++){
    const side=i%2?1:-1,z=10.2+Math.floor(i/2)*2.8
    const x=side*(8.6+rand(i+711)*1.7)
    const h=2.3+rand(i+811)*2.6
    addRock(x,z,1.5+rand(i+911),h,1.3+rand(i+1011),i*.71,'#75849d')
  }
  if(world){addRock(-5,24,2.6,5.8,2.1,.4,'#71879a');addRock(6,28,2.2,4.0,1.8,1.1,'#8d758f');addRock(-1,33,1.4,2.2,1.1,.8,'#667a92')}
  const rocks = rockGeometries.map((geometry,i)=>scatter(geometry,rockMat,rockSets[i]))

  root.updateMatrixWorld(true)
  const floorRay=new THREE.Raycaster()
  const rootSurface=(x:number,z:number)=>{
    const bed=birthdayBedAt(x,z)
    if(!obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.radius))return {y:bed,rock:world?.substrate(x,z)==='rock'}
    floorRay.set(new THREE.Vector3(x,40,z),new THREE.Vector3(0,-1,0))
    const hit=floorRay.intersectObjects(rocks,false)[0]
    return hit&&hit.point.y>bed?{y:hit.point.y+.015,rock:true}:{y:bed,rock:world?.substrate(x,z)==='rock'}
  }

  // Fine upright blades form continuous meadows, never scattered broad leaf ornaments.
  const grassSpecs:Spec[]=[]
  for(let i=0;i<36000;i++){
    const x=(rand(i+1100)-.5)*34,z=-27+rand(i+4500)*29,y=birthdayBedAt(x,z)
    const edge=.73+.06*Math.sin(x*3+z*1.5)
    const path=Math.abs(z+9.8+Math.sin(x*.35)*.65)<.34
    if(y<edge||path||(world&&rand(i+881)>world.profile.forest*.8+.2))continue
    const h=.14+rand(i+3200)*.20
    grassSpecs.push({p:[x,y-.015,z],s:[1,h,1],r:i,c:['#7d8b48','#8d9857','#657b43','#9e9f63'][i%4]})
  }
  const grassMat=painterly(matte('#ffffff'),.10,false,true);grassMat.side=THREE.DoubleSide
  const blades=Array.from({length:5},(_,i)=>{
    const g=new THREE.BufferGeometry(),a=i*2.4,dx=Math.sin(a)*.07,dz=Math.cos(a)*.07,w=.015
    g.setAttribute('position',new THREE.Float32BufferAttribute([dx-w,0,dz,dx+w,0,dz,dx+.07*Math.cos(a),.65+rand(i)*.35,dz+.07*Math.sin(a)],3));g.computeVertexNormals();return g
  })
  const grassGeo=mergeGeometries(blades);blades.forEach(g=>g.dispose());scatter(grassGeo,grassMat,grassSpecs)

  // Each form belongs to a place. Kelp fills rocky stands that have a water column, and
  // stops at sand. Eelgrass sits in shallow sand patches. Colourful growth holds onto rock.
  // Fish stay in the forest. Open water stays open. These are not tropical coral claims.
  const plants: THREE.Group[] = [], kelpPatches: THREE.Group[] = []
  const reef = new THREE.Group(); reef.name = 'Places of the coast'; root.add(reef)
  const jellies: THREE.Object3D[] = []
  const corridor = (x: number, z: number) => coastalOpening(x,z,rand(91)*Math.PI)
  const kelpCentres: [number,number][] = world
    ? communities.flatMap(c=>c.kind==='reef'
      ? [[c.x-2.6,c.z-1.8],[c.x+2.6,c.z+.5]] as [number,number][]
      : c.kind==='channel'
        ? [-2.5,-1.3,-.1,1.1,2.3,3.5].map(a=>[c.x+Math.cos(a)*3.35,c.z+Math.sin(a)*3.35] as [number,number])
        : [])
    : [[4.5,-3.5],[-4.4,-2.8],[2.8,-5.2]]
  const inForest = (x: number, z: number, reach = 2.8) => kelpCentres.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < reach)
  // The water shader reads this from the field's alpha: a dark canopy over each stand.
  for (let j = 0; j < fieldSize; j++) for (let i = 0; i < fieldSize; i++) {
    const x = -32 + i / (fieldSize - 1) * 64, z = -40 + j / (fieldSize - 1) * 90
    let canopy = 0
    for (const [cx, cz] of kelpCentres) {
      const d = Math.hypot(x - cx, z - cz)
      canopy = Math.max(canopy, 1 - THREE.MathUtils.smoothstep(d, .35, 3.2))
    }
    fieldData[(j * fieldSize + i) * 4 + 3] = canopy
  }
  fieldTexture.needsUpdate = true
  const onRockSkirt = (x: number, z: number) => obstacles.some(o => { const d = Math.hypot(x - o.x, z - o.z); return d > o.radius * .35 && d < o.radius * 1.15 })
  function branchSoft(seed: number, scale = 1) {
    // Short lobed red-algal fans, replacing the old woody miniature trees.
    const g=new THREE.Group(),pieces:THREE.BufferGeometry[]=[]
    const mat=painterly(matte(coastalPigments.kelp[4+seed%2]),.02,true);mat.side=THREE.DoubleSide
    for(let i=0;i<5;i++){
      const h=(.32+rand(seed*7+i)*.30)*scale
      const blade=kelpRibbon(h,(.08+rand(seed*11+i)*.08)*scale,seed+i,h,.33,4)
      blade.rotateZ((i-2)*.24);blade.rotateY(seed*.7+i*.55)
      blade.translate((i-2)*.025*scale,0,Math.sin(i)*.025);pieces.push(blade)
    }
    const geometry=mergeGeometries(pieces);pieces.forEach(p=>p.dispose())
    const fan=new THREE.Mesh(geometry,mat);fan.castShadow=true;g.add(fan);return g
  }
  function tubeCluster(seed: number) {
    const g = new THREE.Group()
    // Cool grey-blue tubes: the quiet counterweight to the red accents.
    const mat = painterly(matte(['#8a9aa8', '#6f7f8c', '#a3b0bc'][seed % 3]), 0, true)
    for (let i = 0; i < 5; i++) {
      const radius=.16+rand(seed+i)*.18, h=.08+rand(seed+i+20)*.10
      const profile=Array.from({length:9},(_,j)=>{const t=j/8;return new THREE.Vector2(radius*(.12+.88*t),h*(t*t-.35*t))})
      const cup=new THREE.Mesh(new THREE.LatheGeometry(profile,24),mat)
      mat.side=THREE.DoubleSide
      cup.position.set((rand(seed+i+40)-.5)*.35,.012+i*.018,(rand(seed+i+60)-.5)*.28)
      cup.rotation.set((rand(seed+i+3)-.5)*.3,i*1.7,(rand(seed+i+5)-.5)*.3)
      cup.castShadow=cup.receiveShadow=true;g.add(cup)
    }
    return g
  }
  function jelly(seed: number) {
    const g = new THREE.Group()
    const bellMat = new THREE.MeshStandardMaterial({ color: '#d7f2f6', roughness: .35, metalness: 0, transparent: true, opacity: .55, depthWrite: false })
    const bell = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * .55), bellMat)
    bell.scale.set(1, .55, 1); g.add(bell)
    const tent = painterly(matte('#c5e8ee'), .04, true); tent.transparent = true; tent.opacity = .45; tent.depthWrite = false; tent.side = THREE.DoubleSide
    for (let i = 0; i < 6; i++) {
      const strand = new THREE.Mesh(ribbon(.55 + rand(seed + i) * .25, .012, .08), tent)
      strand.position.set(Math.cos(i) * .08, -.05, Math.sin(i) * .08); strand.rotation.y = i; g.add(strand)
    }
    g.userData = { seed, baseY: 0 }; return g
  }
  const grassMats = ['#a89a53', '#b6a563', '#9aaf79'].map(c => { const m = painterly(matte(c), .08, true); m.side = THREE.DoubleSide; return m })
  // Low ribbon meadows use the same rooted vegetation vocabulary as the taller forest.
  // Dense inside each patch, feathered at the edge, with an open route between patches.
  // Accepted coverage, not a fixed number of attempts: two soft-edged meadows per community.
  const meadowCentres=communities.filter(c=>c.kind==='sand'||c.kind==='shelter')
  for(const [ci,c] of meadowCentres.entries()){
    const patch=new THREE.Group();patch.position.set(c.x,birthdayBedAt(c.x,c.z),c.z)
    reef.add(patch);plants.push(patch)
    const pieces:THREE.BufferGeometry[]=[]
    let accepted=0
    for(let i=0;i<2400&&accepted<320;i++){
      const x=c.x+(rand(i+ci*4701)-.5)*c.radius*1.8,z=c.z+(rand(i+ci*4701+2401)-.5)*c.radius*1.8
      const weight=communityPatchWeight(x,z,c,world?.random(81)??.5)
      if(weight<.10||rand(i+9121)>weight*.92||corridor(x,z))continue
      const surface=rootSurface(x,z),habitat=world?.sampleHabitat(x,z)
      if(surface.rock||surface.y>-.45||habitat&&habitat.eelgrassSuitability<.055)continue
      const h=c.kind==='sand'?.18+rand(i+9821)*.16:.32+rand(i+9821)*.23
      for(let j=0;j<(c.kind==='shelter'?3:2);j++){
        const g=ribbon(h*(.7+rand(i*3+j)*.45),(c.kind==='sand'?.009:.014)+rand(i+j+100)*.012,h*.25)
        g.rotateY(i*2.4+j*2.1);g.translate(x-c.x+(j-1)*.025,surface.y-patch.position.y,z-c.z)
        pieces.push(g)
      }
      accepted++
    }
    if(pieces.length){const geometry=mergeGeometries(pieces);pieces.forEach(g=>g.dispose());const mesh=new THREE.Mesh(geometry,grassMats[ci?2:1]);mesh.receiveShadow=false;mesh.castShadow=true;patch.add(mesh)}
    patch.userData.acceptedRoots=accepted;patch.userData.community=c.kind
  }
  const kelpMats = coastalPigments.kelp.map(c => { const m = painterly(matte(c), .065, true); m.side = THREE.DoubleSide; return m })
  // A stand has a fuller core and a feathered edge. Never fill the centre swim lane.
  for (const [patchIndex,[cx,cz]] of kelpCentres.entries()){
    const y0=birthdayBedAt(cx,cz)
    const patch=new THREE.Group();patch.position.set(cx,y0,cz);reef.add(patch);kelpPatches.push(patch)
    let accepted=0
    const roots:Array<{x:number;z:number}>=[]
    const community=world?.provinceAt(cx,cz)
    const wine=community?.kind==='channel'
    for(let i=0;i<640&&accepted<(wine?4:7);i++){
      const a=i*2.399,reach=Math.sqrt(rand(i+patchIndex*1071))*(wine?1.25:.85)
      const x=cx+Math.cos(a)*reach,z=cz+Math.sin(a)*reach
      if((world&&world.provinceAt(x,z)?.kind!==community?.kind)||corridor(x,z)||roots.some(p=>Math.hypot(x-p.x,z-p.z)<(wine?.65:.43)))continue
      if(wine&&community&&Math.hypot(x-community.x,z-community.z)<2.9)continue
      const surface=rootSurface(x,z),depth=-surface.y
      if(!surface.rock||depth<1.05||depth>8.8)continue
      const light=world?.sampleHabitat(x,z).light??1
      if(light<.06)continue
      const form=coastalForm(depth,exposure,rand(i+patchIndex*241))
      const h=wine?Math.min(depth-.32,depth*(.80+.16*rand(i+723))):Math.min(1.8,depth*.82)
      // Each frond is continuous from its holdfast to its tip. No upper rosette,
      // detached leaves or repeated radial branches. Unequal basal companions.
      const pieces:THREE.BufferGeometry[]=[]
      for(let j=0;j<2;j++){
        const length=h*(j?.53+.18*rand(i+211):1)
        const width=wine?Math.min((j?.17:.28)+rand(i+j+882)*.10,length*.085):Math.min(form.width*.64,length*.070)
        const blade=kelpRibbon(length,width,i*.63+j*1.8,length,wine?.22+.12*rand(i+j+711):.16+.09*rand(i+j+711),2)
        blade.rotateY(a*.35+j*1.15)
        // Both continuous blades meet one embedded holdfast. Separate horizontal
        // offsets would lift the companion off a sloping roof.
        pieces.push(blade)
      }
      const geometry=mergeGeometries(pieces);pieces.forEach(g=>g.dispose())
      const pigment=wine?4+(accepted%3===0?1:0):form.pigment<4?form.pigment:1
      const plant=new THREE.Mesh(geometry,kelpMats[pigment]);plant.position.set(x-cx,surface.y-y0-.065,z-cz);plant.rotation.y=a
      plant.castShadow=true;plant.receiveShadow=false
      const depthMat=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide})
      depthMat.onBeforeCompile=shader=>{
        shader.uniforms.habitatField=fieldUniform;shader.uniforms.bayTime=time
        shader.vertexShader=fieldGLSL+'\nuniform float bayTime;\n'+kelpMotion+'\n'+shader.vertexShader
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed+=kelpOffset(position,kelpCurrent(position));`)
      }
      depthMat.customProgramCacheKey=()=> 'kelp-flex-shadow-v3';plant.customDepthMaterial=depthMat
      patch.add(plant);roots.push({x,z});accepted++
    }
    patch.userData.acceptedRoots=accepted;patch.userData.community=community?.kind
  }
  // Growth holds onto rock. It does not sprout from open sand or from the camera path.
  let reds = 0, tubes = 0
  for (let i = 0; i < obstacles.length && (reds < 16 || tubes < 10); i++) {
    const o = obstacles[i]
    if (o.radius < .28) continue
    const a = rand(i + 81) * Math.PI * 2, dist = o.radius * (.55 + rand(i + 12) * .4)
    const x = o.x + Math.cos(a) * dist, z = o.z + Math.sin(a) * dist, y = rootSurface(x, z).y, d = -y
    // The rock is the hard surface, even when the bed around it is sand.
    if (d < 1.3 || d > 9 || (world&&world.provinceAt(x,z)?.kind!=='reef') || corridor(x, z) || !onRockSkirt(x, z)) continue
    if (reds < 16 && rand(i + 4) > .45) {
      const soft = branchSoft(i, .7 + rand(i + 5) * .45); soft.position.set(x, y, z); soft.rotation.y = a; reef.add(soft); reds++
    } else if (tubes < 10) {
      const cluster = tubeCluster(i); cluster.position.set(x, y, z); cluster.scale.setScalar(.7 + rand(i) * .4); reef.add(cluster); tubes++
    }
  }
  // Jellies drift in deep open water, outside the forests.
  for (let i = 0; i < 8 && jellies.length < 3; i++) {
    const x = (rand(i + 4100) - .5) * 14, z = -6 + rand(i + 4200) * 8, bed = birthdayBedAt(x, z)
    if (-bed < 4.2 || inForest(x, z, 3.2) || (world && world.substrate(x, z) !== 'sand')) continue
    const body = jelly(i); const base = bed + 1.8 + rand(i + 7) * Math.min(2.2, -bed - 2.4)
    body.position.set(x, base, z); body.userData.baseY = base; body.scale.setScalar(.75 + rand(i) * .35)
    reef.add(body); jellies.push(body)
  }
  // Drifting particles make the underwater depth readable without opaque fog sheets.
  const motes = new THREE.BufferGeometry(), points: number[] = []
  for (let i = 0; i < 140; i++) {
    const x = (rand(i + 900) - .5) * 18, z = -8 + rand(i + 600) * 14, y = birthdayBedAt(x, z)
    points.push(x, y + .2 + rand(i + 400) * Math.max(.4, -y - .3), z)
  }
  motes.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  const dust = new THREE.Points(motes, new THREE.PointsMaterial({ color: '#dff6f4', size: .028, transparent: true, opacity: .4, depthWrite: false })); root.add(dust)
  // Rising bubbles trail submerged otters, as in the underwater swim stills.
  const BUBBLE_COUNT = 56
  type SwimBubble = { x: number; y: number; z: number; age: number; life: number; size: number; drift: number }
  const swimBubbles: SwimBubble[] = Array.from({ length: BUBBLE_COUNT }, (_, i) => (
    { x: 0, y: -99, z: 0, age: 1, life: 1, size: .04, drift: i * 1.7 }
  ))
  const bubblePos = new Float32Array(BUBBLE_COUNT * 3)
  const bubbleGeo = new THREE.BufferGeometry()
  bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3).setUsage(THREE.DynamicDrawUsage))
  const bubblePts = new THREE.Points(bubbleGeo, new THREE.PointsMaterial({
    color: '#e8f8f6', size: .055, transparent: true, opacity: .55, depthWrite: false, sizeAttenuation: true,
  }))
  bubblePts.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float radius=length(gl_PointCoord-vec2(.5));
      if(radius>.49)discard;
      float rim=smoothstep(.27,.39,radius)*(1.-smoothstep(.42,.49,radius));
      diffuseColor.a*=.08+rim*.78;
    `)
  }
  bubblePts.material.customProgramCacheKey=()=> 'coastal-bubble-rim-v1'
  bubblePts.frustumCulled = false
  bubblePts.renderOrder = 5
  root.add(bubblePts)
  let bubbleClock = 0
  const spawnSwimBubble = (x: number, y: number, z: number, speed: number) => {
    const bubble = swimBubbles.find(b => b.age >= b.life)
    if (!bubble) return
    bubble.age = 0
    bubble.life = 1.6 + Math.random() * 2.2
    bubble.size = .035 + Math.random() * .05 + Math.min(.04, speed * .04)
    bubble.x = x + (Math.random() - .5) * .28
    bubble.y = y + (Math.random() - .5) * .16
    bubble.z = z + (Math.random() - .5) * .28
  }
  const stepSwimBubbles = (dt: number, tide: number, show: boolean) => {
    bubblePts.visible = show
    if (!show) return
    for (let i = 0; i < swimBubbles.length; i++) {
      const bubble = swimBubbles[i]
      if (bubble.age >= bubble.life) {
        bubblePos[i * 3 + 1] = -99
        continue
      }
      bubble.age += dt
      bubble.y += (.28 + bubble.size * 2.8) * dt
      bubble.x += Math.sin(bubbleClock * 2.4 + bubble.drift) * .1 * dt
      bubble.z += Math.cos(bubbleClock * 1.8 + bubble.drift) * .08 * dt
      if (bubble.y > tide - .04 || bubble.age >= bubble.life) {
        bubble.age = bubble.life
        bubblePos[i * 3 + 1] = -99
        continue
      }
      bubblePos[i * 3] = bubble.x
      bubblePos[i * 3 + 1] = bubble.y
      bubblePos[i * 3 + 2] = bubble.z
    }
    bubbleGeo.attributes.position.needsUpdate = true
  }
  const waterMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    uniforms: { habitatField:fieldUniform,t: time, flow: wind, turbidity, tide: { value: 0 }, alpha: { value: .84 }, skyReflection:{value:new THREE.Color('#a5cbd8')},sunColor:{value:new THREE.Color('#ffe4b9')},sunDirection:{value:new THREE.Vector3(0,1,0)},daylight:{value:1},sunlight,airWind,cloud:{value:0}, sceneDepth:{value:null}, depthReady:{value:0}, viewport:{value:new THREE.Vector2(1,1)}, inverseViewProjection:{value:new THREE.Matrix4()}, cameraAbove:{value:1} },
    vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;
    uniform float t,flow,tide,alpha,cameraAbove,depthReady,daylight,sunlight,airWind,cloud,turbidity;uniform vec3 skyReflection,sunColor,sunDirection;uniform sampler2D sceneDepth;uniform vec2 viewport;
    uniform mat4 inverseViewProjection;
    ${fieldGLSL}
    float bed(vec2 q){return nativeField(q).b;}
    float canopyAt(vec2 q){vec2 uv=clamp((q-vec2(-32.,-40.))/vec2(64.,90.),0.,1.);return texture2D(habitatField,uv*(191./192.)+vec2(.5/192.)).a;}
    float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    void main(){vec2 localFlow=nativeField(p.xz).rg;vec2 advected=p.xz-localFlow*t*.12;float depth=tide-bed(p.xz);if(depth<0.)discard;
    vec2 uv=gl_FragCoord.xy/viewport;
    vec3 viewRay=normalize(p-cameraPosition);
    vec3 scenePoint=p+viewRay*depth/max(.18,abs(viewRay.y));
    float validDepth=0.;
    if(depthReady>.5){
      float raw=texture2D(sceneDepth,uv).x;
      vec4 reconstructed=inverseViewProjection*vec4(uv*2.-1.,raw*2.-1.,1.);
      if(raw<.9999999&&abs(reconstructed.w)>.000001){scenePoint=reconstructed.xyz/reconstructed.w;validDepth=1.;}
    }
    float signedGap=dot(scenePoint-p,viewRay);
    float waterPath=max(0.,signedGap);
    float surfaceGap=tide-scenePoint.y;
    // The zero contour is the posed mesh crossing the water plane. Limit it both
    // in world units and screen pixels so grazing views cannot turn it into a wedge.
    float contour=1.-smoothstep(.45,1.65,abs(surfaceGap)/max(fwidth(surfaceGap),.0005));
    float contact=contour*(1.-smoothstep(.012,.045,abs(surfaceGap)))
      *(1.-smoothstep(.035,.10,length(scenePoint.xz-p.xz)))
      *step(0.,signedGap)*validDepth*cameraAbove;
    float n=noise(advected*5.+vec2(t*.04,-t*.04));
    float shore=(1.-smoothstep(.025,.25+sin(t*.8)*.045,depth));
    float wash=pow(.5+.5*sin(depth*27.-t*1.1+n*3.),9.)*(1.-smoothstep(.18,.50,depth));
    // Keep a faint continuous meniscus; noise modulates it without erasing the mesh intersection.
    float contactFoam=contact*(.34+.38*smoothstep(.18,.70,n));
    // Soft painterly foam patches: contact meniscus, shore wash, and mid-bay flecks.
    float fleck=pow(smoothstep(.62,.92,noise(advected*1.35)),2.2)*(1.-smoothstep(.35,2.8,depth));
    float foam=(max(contactFoam,shore*.48*smoothstep(.28,.72,n))+wash*.28*smoothstep(.25,.55,n)+fleck*.10)*cameraAbove;
    vec3 shallow=vec3(.10,.52,.56), deep=vec3(.02,.16,.22);
    vec3 col=mix(shallow,deep,smoothstep(.35,5.0,depth));
    float canopy=canopyAt(p.xz);
    col=mix(col,vec3(.12,.58,.60),(1.-smoothstep(.08,.55,waterPath))*.32);
    float wave=sin(advected.y*4.+sin(advected.x*.65)*1.3-t*.45)*sin(advected.x*1.7+t*.21);
    col+=vec3(.010,.024,.028)*wave;
    float stroke=smoothstep(.80,.96,.5+.5*sin(p.z*10.+noise(p.xz*1.4)*7.-t*.5));
    col+=vec3(.05,.075,.07)*stroke*smoothstep(.68,.84,noise(p.xz*2.));
    col*=.25+.75*daylight;
    float ripple=.014+airWind*.036;
    vec3 normal=normalize(vec3(ripple*cos(p.x*1.7+t*.21)+ripple*.35*sin(p.z*8.+t),1.,ripple*cos(p.z*4.-t*.55)));
    float facing=abs(dot(normal,-viewRay));
    float fresnel=.02+.98*pow(1.-facing,5.);
    col=mix(col,skyReflection,fresnel*.30);
    // A direction-dependent highlight trail, broken by small moving wave facets.
    vec3 reflected=reflect(viewRay,normal);
    float glint=pow(max(0.,dot(reflected,sunDirection)),mix(650.,90.,clamp(airWind,0.,1.)));
    float broken=smoothstep(.24,.72,noise(vec2(p.x*9.,p.z*22.-t*.6)));
    col+=sunColor*glint*(.35+.9*broken)*sunlight*cameraAbove;
    float caustic=pow(1.-abs(sin(p.x*3.+sin(p.z*2.+t*.2))*.5+cos(p.z*3.7-t*.3)*.5),18.);
    col+=vec3(.01,.025,.025)*caustic*sunlight*(1.-smoothstep(.2,2.4,depth));
    vec2 q=p.xz*2.+vec2(t*.055,0.);vec2 f=fract(q)-.5;
    float sparkle=step(.95,hash(floor(q)))*(1.-smoothstep(.01,.035,abs(f.y)))*(1.-smoothstep(.02,.12,abs(f.x)));
    col=mix(col,vec3(.82,.92,.90)*(.32+.68*daylight),clamp(foam+sparkle*.65*sunlight*cameraAbove,0.,.72));

    // Even a short path filters submerged fur; longer paths quickly obscure the bed.
    // Above-water fur fails the water depth test, keeping its warm, dry coloration.
    float survey=smoothstep(.62,.95,abs(viewRay.y));
    float extinction=(.18+.26*smoothstep(1.1,4.0,waterPath)+turbidity*.8)*mix(1.,.42,survey);
    col=mix(col,vec3(.16,.32,.30)*(.25+.75*daylight),turbidity*.30);
    float wetTint=.12+.07*smoothstep(.01,.10,waterPath);
    float opacity=clamp(wetTint+(1.-exp(-waterPath*extinction))*alpha
      +fresnel*.18+foam*.32+contact*.15,.14,.97);
    opacity=mix(opacity,min(opacity,.58),canopy*smoothstep(.35,1.3,depth)*cameraAbove);
    // Applied last so sky reflection cannot wash the forest back to open-water blue.
    float crown=canopy*smoothstep(.3,1.3,depth);
    col=mix(col,vec3(.04,.10,.06),crown*.24);
    if(cameraAbove<.5){
      float window=smoothstep(.61,.71,facing);
      col=mix(vec3(.05,.32,.34),vec3(.22,.58,.58),window);
      col+=vec3(.012,.023,.022)*wave;
      opacity=mix(.88,.28,window);
    }
    gl_FragColor=vec4(col,opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
  })
  const waterGeo = new THREE.PlaneGeometry(100, 100); waterGeo.rotateX(-Math.PI / 2)
  const water = new THREE.Mesh(waterGeo, waterMat); water.renderOrder = 2; root.add(water)
  const wakes = createOtterWakes(birthdayBedAt); root.add(wakes.group)
  const reflection = new Reflector(new THREE.PlaneGeometry(100,100), { textureWidth: 512, textureHeight: 512, multisample: 0, clipBias: .005, color: '#7980a1' })
  reflection.rotation.x = -Math.PI/2; reflection.renderOrder=3
  const reflectionMat=reflection.material as THREE.ShaderMaterial
  reflectionMat.transparent=true;reflectionMat.depthWrite=false
  reflectionMat.uniforms.bayReflectionTime=time
  reflectionMat.uniforms.bayReflectAlpha={value:.065};reflectionMat.uniforms.bayAirWind=airWind
  reflectionMat.fragmentShader='uniform float bayReflectionTime,bayReflectAlpha,bayAirWind;\n'+reflectionMat.fragmentShader
  reflectionMat.fragmentShader=reflectionMat.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );','vec4 uvWave=vUv;uvWave.x+=sin(vUv.y*140.+bayReflectionTime*.8)*(.0006+.0012*bayAirWind)*vUv.w;vec4 base=texture2DProj(tDiffuse,uvWave);')
  reflectionMat.fragmentShader=reflectionMat.fragmentShader.replace('blendOverlay( base.rgb, color ), 1.0','blendOverlay( base.rgb, color ), bayReflectAlpha')
  root.add(reflection)
  const reflectBefore=reflection.onBeforeRender.bind(reflection)
  reflection.onBeforeRender=(renderer, scene, camera, geometry, material, group)=>{
    const waterVisible=water.visible,wakesVisible=wakes.group.visible
    water.visible=false;wakes.group.visible=false
    try{reflectBefore(renderer,scene,camera,geometry,material,group)}finally{water.visible=waterVisible;wakes.group.visible=wakesVisible}
  }
  const depthTarget=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});depthTarget.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType)
  const depthMaterial=new THREE.MeshDepthMaterial();depthMaterial.side=THREE.DoubleSide;depthMaterial.colorWrite=false
  const drawSize=new THREE.Vector2()
  const fauna=world?createCoastalFauna(root,world,obstacles):null
  const snow=createCoastalSnow(birthdayBedAt,{seed:world?.config.seed,bounds:{minX:-30,maxX:30,minZ:-39,maxZ:16},patchCount:420,sampleSurface:(x,z)=>rootSurface(x,z).y})
  root.add(snow.group)
  const snowPositions=new Float32Array(220*3)
  const snowGeometry=new THREE.BufferGeometry();snowGeometry.setAttribute('position',new THREE.BufferAttribute(snowPositions,3))
  const snowMaterial=new THREE.PointsMaterial({color:'#fff5eb',size:.055,transparent:true,opacity:.85,depthWrite:false})
  const snowflakes=new THREE.Points(snowGeometry,snowMaterial);snowflakes.frustumCulled=false;root.add(snowflakes)
  const shafts=world?createCoastalLightShafts(root,world):null
  const props=createCoastLandmarks(root,birthdayBedAt)
  return { water, plants, kelpPatches, obstacles, communities,
    setFlow(key:string,sample:(x:number,z:number)=>{x:number;z:number}){
      if(key===flowKey)return;flowKey=key;flowSampler=sample
      for(let j=0;j<fieldSize;j++)for(let i=0;i<fieldSize;i++){const k=(j*fieldSize+i)*4,v=sample(-32+i/(fieldSize-1)*64,-40+j/(fieldSize-1)*90);fieldData[k]=v.x;fieldData[k+1]=v.z}
      fieldTexture.needsUpdate=true
    }, solidSurfaces: [ground, ...rocks],
    /** Existing art stands sample nearby rocky biomass; roots stay anchored to the actual bed. */
    setEcology(patches: readonly BayPatch[], clarity: number) {
      fauna?.setEcology(patches)
      turbidity.value=THREE.MathUtils.clamp(clarity,0,1)
      for(const stand of kelpPatches){
        let nearest:BayPatch|undefined, distance=Infinity
        for(const patch of patches){
          if(patch.substrate!=='rock')continue
          const d=Math.hypot(patch.x-stand.position.x,patch.z-stand.position.z)
          if(d<distance){distance=d;nearest=patch}
        }
        const biomass=nearest?.kelp??0
        stand.visible=biomass>.015
        // Scale each blade from its own root, never the group's seabed offsets.
        for(const child of stand.children){
          if(!child.userData.ecologyBase)child.userData.ecologyBase={y:child.position.y,scale:child.scale.clone()}
          const base=child.userData.ecologyBase
          // Keep the canopy at the surface. Biomass still thins the blades.
          const height=.84+.16*Math.sqrt(biomass)
          child.scale.copy(base.scale)
          child.scale.y*=height;child.scale.x*=.4+.6*Math.sqrt(biomass)
          if(child instanceof THREE.Mesh && child.geometry.type==='SphereGeometry')child.position.y=base.y*height
        }
      }
    },
    /** Call after posing/moving the animals; only wake motion uses these bounds. Contact uses mesh depth. */
    updateOtters(t:number,states:readonly OtterWaterState[],dt=.016){
      wakes.update(t,states,waterLevel.value)
      bubbleClock=t
      for (const state of states) {
        const under = state.submergence ?? Math.max(0, (waterLevel.value - state.y) / .55)
        if (under < .3) continue
        const chance = .08 + under * .22 + Math.min(.2, Math.abs(state.speed) * .25)
        if (Math.random() < chance) spawnSwimBubble(state.x, state.y - .04, state.z, Math.abs(state.speed))
      }
      stepSwimBubbles(dt, waterLevel.value, true)
    },
    beforeRender(renderer:THREE.WebGLRenderer, scene:THREE.Scene, camera:THREE.PerspectiveCamera){
      const above=camera.position.y>water.position.y
      waterMat.uniforms.cameraAbove.value=above?1:0;waterMat.uniforms.depthReady.value=0
      reflection.visible=above;wakes.updateSurface(time.value,waterLevel.value,above)
      if(!above)return
      renderer.getDrawingBufferSize(drawSize)
      if(depthTarget.width!==drawSize.x||depthTarget.height!==drawSize.y)depthTarget.setSize(drawSize.x,drawSize.y)
      const old=renderer.getRenderTarget(), override=scene.overrideMaterial, oldReflection=reflection.visible, oldWater=water.visible, oldWakes=wakes.group.visible, shadows=renderer.shadowMap.autoUpdate
      water.visible=false;reflection.visible=false;wakes.group.visible=false;scene.overrideMaterial=depthMaterial;renderer.shadowMap.autoUpdate=false
      try{renderer.setRenderTarget(depthTarget);renderer.clear();renderer.render(scene,camera)}finally{renderer.setRenderTarget(old);scene.overrideMaterial=override;water.visible=oldWater;reflection.visible=oldReflection;wakes.group.visible=oldWakes;renderer.shadowMap.autoUpdate=shadows}
      waterMat.uniforms.sceneDepth.value=depthTarget.depthTexture;waterMat.uniforms.viewport.value.copy(drawSize)
      waterMat.uniforms.inverseViewProjection.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);waterMat.uniforms.depthReady.value=1
    },
    dispose() { root.traverse(o=>{if(o instanceof THREE.Mesh)o.customDepthMaterial?.dispose()});fieldTexture.dispose();fauna?.dispose();snow.dispose();snowGeometry.dispose();snowMaterial.dispose();shafts?.dispose();wakes.dispose();reflection.getRenderTarget().dispose();depthTarget.dispose();depthMaterial.dispose() }, update(t: number, flow: number, tide: number, submerged: boolean, environment: BayEnvironment, horizon: THREE.Color, sunColor: THREE.Color) {
    const elapsed=Math.max(0,Math.min(.1,t-previousTime));previousTime=t
    fauna?.update(t,elapsed,flowSampler??flow,tide,environment.daylight)
    snow.update(environment,tide)
    snowflakes.visible=!submerged&&environment.snowfall>0
    if(snowflakes.visible){
      for(let i=0;i<220;i++){
        const x=(rand(i+6600)-.5)*40+Math.sin(t*.4+i)*.25,z=-26+rand(i+6900)*36
        const floor=Math.max(tide+.04,birthdayBedAt(x,z))
        const y=floor+((rand(i+6700)*14-t*(.32+rand(i+6800)*.3))%14+14)%14
        snowPositions.set([x,y,z],i*3)
      }
      snowGeometry.attributes.position.needsUpdate=true
    }
    shafts?.update(t,tide,submerged,environment,turbidity.value)
    forest.update(t,environment.wind,environment.wetness,environment.drySeason,environment);distantForest.update(t,environment.wind,environment.wetness,environment.drySeason,environment);
    const shoreStyle=shoreSeasonStyle(environment);meadowBody.value.set(shoreStyle.meadow);meadowLight.value.set(shoreStyle.meadowLight);meadowShade.value.set(shoreStyle.groundShade)
    airWind.value=environment.wind;wetness.value=environment.wetness;season.value=environment.drySeason;sunlight.value=environment.lightAtSurface;
    waterMat.uniforms.skyReflection.value.copy(horizon);waterMat.uniforms.sunColor.value.copy(sunColor);
    waterMat.uniforms.sunDirection.value.fromArray(environment.sunDirection);waterMat.uniforms.daylight.value=environment.daylight;waterMat.uniforms.cloud.value=environment.cloud;
    reflectionMat.uniforms.bayReflectAlpha.value=(.045-.02*Math.min(1,environment.wind))*(.3+.7*environment.daylight); reflection.position.y=tide+.008;reflection.visible=!submerged;
    props.update(t,environment.wind,tide)
    time.value=t;wind.value=flow;waterLevel.value=tide;water.position.y=tide;waterMat.uniforms.tide.value=tide;waterMat.uniforms.cameraAbove.value=submerged?0:1
    dust.visible=submerged;dust.position.x=Math.sin(t*.06)*.18;dust.position.z=Math.cos(t*.08)*.12
    if (!submerged) stepSwimBubbles(0, tide, false)
    for (const body of jellies) {
      const seed = body.userData.seed as number, base = body.userData.baseY as number
      body.position.y = base + Math.sin(t * .55 + seed) * .18
      body.rotation.y = t * .12 + seed
      body.scale.setScalar((.7 + rand(seed) * .5) * (1 + Math.sin(t * 1.4 + seed) * .04))
    }
  } }
}
