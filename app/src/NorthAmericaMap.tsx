import { deriveBayEnvironment, defaultBayEnvironment } from './bayEnvironment'
import {useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {createInstitutionPlace} from './institutionArt'
import {northAmericanInstitutions} from './birthdayData'
import {mapElevation,mapPoint,regionAt,regionalSeason,seededMapRandom as random,type Region} from './northAmericaModel'

const bounds={west:-169,east:-52,south:8,north:76}
const center=mapPoint((bounds.east+bounds.west)/2,(bounds.north+bounds.south)/2)
const palettes:Record<Region,string>={tundra:'#b1bbb0',boreal:'#617b65',pacific:'#4b785b',desert:'#d8a264',prairie:'#b4b873',woodland:'#8ca475',tropical:'#7ea477'}
const ns='http://www.w3.org/2000/svg'
function canopy(type:string){
 const parts:T.BufferGeometry[]=[]
 if(type==='pine')for(let i=0;i<3;i++){const g=new T.ConeGeometry(.105-i*.019,.21,7);g.translate(0,.18+i*.115,0);parts.push(g)}
 else if(type==='cactus'){
  const g=new T.CylinderGeometry(.025,.035,.23,7);g.translate(0,.13,0);parts.push(g)
  for(const side of [-1,1]){const arm=new T.CylinderGeometry(.018,.023,.11,6);arm.rotateZ(side*.9);arm.translate(side*.05,.13,0);parts.push(arm)}
 }else if(type==='palm'){
  for(let i=0;i<6;i++){const g=new T.ConeGeometry(.055,.23,4);g.rotateZ(Math.PI/2+.35);g.rotateY(i*Math.PI/3);g.translate(Math.cos(i*Math.PI/3)*.07,.33,Math.sin(i*Math.PI/3)*.07);parts.push(g)}
 }else{
  for(let i=0;i<4;i++){const g=new T.IcosahedronGeometry(.12,1);g.scale(1,1.14,1);g.translate(Math.sin(i*2.4)*.055,.23+(i===0?.09:0),Math.cos(i*2.4)*.045);parts.push(g)}
 }
 const merged=mergeGeometries(parts);parts.forEach(g=>g.dispose());return merged
}

export default function NorthAmericaMap({month,selected,onSelect}:{month:number;selected:string;onSelect:(id:string)=>void}){
 const host=useRef<HTMLDivElement>(null),current=useRef({month,selected,onSelect}),[failed,setFailed]=useState(false)
 useEffect(()=>{current.current={month,selected,onSelect}},[month,selected,onSelect])
 useEffect(()=>{
  const el=host.current!;let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({antialias:true})}catch{queueMicrotask(()=>setFailed(true));return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor('#aec8c3');renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;el.appendChild(renderer.domElement)
  renderer.domElement.setAttribute('aria-label','North America. Drag to orbit, scroll to zoom, or choose an institution.');renderer.domElement.tabIndex=0
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,9,-9,.1,100)
  camera.position.set(1,23,19);const control=new OrbitControls(camera,renderer.domElement);control.target.set(-.15,0,.35);camera.zoom=1.10;camera.updateProjectionMatrix();control.enableDamping=true;control.enablePan=true;control.minZoom=.65;control.maxZoom=3.2;control.minPolarAngle=.2;control.maxPolarAngle=1.15
  const ambient=new T.HemisphereLight('#e5ebd6','#747960',1.7);scene.add(ambient)
  const sun=new T.DirectionalLight('#ffefd0',2.6);sun.position.set(-10,18,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-17;sun.shadow.camera.right=17;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-14;sun.shadow.normalBias=.018;scene.add(sun)
  const map=new T.Group();scene.add(map)
  const mask=document.createElement('canvas');mask.width=1024;mask.height=768;const ctx=mask.getContext('2d',{willReadFrequently:true})!;ctx.fillStyle='black';ctx.fillRect(0,0,1024,768)
  const tex=new T.CanvasTexture(mask);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter
  const time={value:0},season={value:current.current.month}
  const seaMat=new T.ShaderMaterial({uniforms:{land:{value:tex},time,season},vertexShader:'varying vec2 uvMap;varying vec3 p;void main(){uvMap=vec2((position.x+9.36)/18.72,(position.y+6.97)/13.94);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D land;uniform float time,season;varying vec2 uvMap;varying vec3 p;
  float noise(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 uv=uvMap;float edge=0.;float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);for(int i=0;i<8;i++){float a=float(i)*.7854;edge=max(edge,texture2D(land,uv+vec2(cos(a),sin(a))*.0045).r);}edge*=inside;float n=sin(p.x*28.+sin(p.y*20.)+time*.7)*.5+.5;
   vec3 water=mix(vec3(.29,.43,.40),vec3(.32,.46,.44),sin(p.y*.3)*.5+.5);water+=.004*sin(p.x*6.+p.y*5.-time*.35);water*=.93+.07*cos((season-7.)*.5236);
   water=mix(water,vec3(.79,.87,.76),edge*(.6+.25*n));gl_FragColor=vec4(water,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
  const sea=new T.Mesh(new T.PlaneGeometry(180,180),seaMat);sea.rotation.x=-Math.PI/2;sea.position.set(center.x,0,center.z);map.add(sea)
  // Quiet ocean extends beyond the bounded relief plate.
  const seaFloor=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:'#9abdb9',roughness:1}));seaFloor.rotation.x=-Math.PI/2;seaFloor.position.y=-.05;scene.add(seaFloor)
  let dead=false,ready=false,lastMonth=-1
  let terrain:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined
  const samples:{lon:number;lat:number;height:number;region:Region}[]=[]
  const vegetation:{mesh:T.InstancedMesh;positions:{x:number;z:number;y:number;lon:number;lat:number;scale:number;region:Region}[];type:string}[]=[]
  const leaders=document.createElementNS(ns,'svg');leaders.classList.add('birthday-pin-leaders');el.appendChild(leaders)
  const acronyms:Record<string,string>={'seattle-aquarium':'SEATTLE','oregon-coast-aquarium':'OREGON','monterey-bay-aquarium':'MONTEREY','georgia-aquarium':'GEORGIA','nc-aquarium-fort-fisher':'NC','smithsonian-national-zoo':'DC','cincinnati-zoo':'CINCINNATI','toronto-zoo':'TORONTO','aquarium-of-the-pacific':'PACIFIC','shedd-aquarium':'SHEDD'}
  const markers=northAmericanInstitutions.map(p=>{const b=document.createElement('button');b.className='birthday-pin regional-sign';b.title=p.name;b.setAttribute('aria-label',p.name);b.innerHTML='<b>'+(acronyms[p.id]||p.name.split(' ')[0].toUpperCase())+'</b>';b.onclick=()=>current.current.onSelect(p.id);el.appendChild(b);const l=document.createElementNS(ns,'line');leaders.appendChild(l);const v=mapPoint(p.lon,p.lat),building=createInstitutionPlace(p.id);building.position.set(v.x,mapElevation(p.lon,p.lat)+.015,v.z);building.scale.setScalar(.56);building.rotation.y=-.08;map.add(building);return{p,b,l,building,v:new T.Vector3(v.x,mapElevation(p.lon,p.lat)+.3,v.z)}})
  const labels:[string,number,number][]=[['PACIFIC FOREST',-134,48],['ROCKIES',-118,51],['PRAIRIE',-105,45],['EASTERN WOODLAND',-77,48],['DESERT',-114,30],['BOREAL FOREST',-110,61],['TUNDRA',-108,70]]
  const regionLabels=labels.map(([text,lon,lat])=>{const label=document.createElement('span');label.className='regional-label';label.textContent=text;el.appendChild(label);const p=mapPoint(lon,lat);return{label,v:new T.Vector3(p.x,mapElevation(lon,lat)+.02,p.z)}})
  const populate=()=>{
    const pixels=ctx.getImageData(0,0,1024,768).data
    const isLand=(lon:number,lat:number)=>{const x=Math.floor((lon-bounds.west)/(bounds.east-bounds.west)*1024),y=Math.floor((bounds.north-lat)/(bounds.north-bounds.south)*768);return x>=0&&x<1024&&y>=0&&y<768&&pixels[(y*1024+x)*4]>128}
    const cols=468,rows=272,verts:number[]=[],indices:number[]=[],land:boolean[]=[]
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const lon=bounds.west+i/cols*(bounds.east-bounds.west),lat=bounds.north-j/rows*(bounds.north-bounds.south),p=mapPoint(lon,lat),h=mapElevation(lon,lat)
      verts.push(p.x,h,p.z);land.push(isLand(lon,lat));samples.push({lon,lat,height:h,region:regionAt(lon,lat)})
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;if(land[a]&&land[c]&&land[b])indices.push(a,c,b);if(land[b]&&land[c]&&land[d])indices.push(b,c,d)}
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(verts.length),3));geometry.setIndex(indices);geometry.computeVertexNormals()
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true})
    material.onBeforeCompile=s=>{s.vertexShader='varying vec3 terrainPoint;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrainPoint=position;');s.fragmentShader='varying vec3 terrainPoint;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat fleck=sin(terrainPoint.x*80.)*sin(terrainPoint.z*83.);diffuseColor.rgb*=.98+.02*fleck;')}
    terrain=new T.Mesh(geometry,material);terrain.castShadow=terrain.receiveShadow=true;map.add(terrain)
    // Close coastline edges into shallow cliffs; the map is a volume, not a picture plane.
    const edges=new Map<string,{a:number;b:number;n:number}>()
    for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){const a=indices[i+k],b=indices[i+(k+1)%3],key=Math.min(a,b)+':'+Math.max(a,b),e=edges.get(key);if(e)e.n++;else edges.set(key,{a,b,n:1})}
    const coastNeighbors=new Map<number,number[]>();for(const {a,b,n} of edges.values()){if(n!==1)continue;coastNeighbors.set(a,[...(coastNeighbors.get(a)||[]),b]);coastNeighbors.set(b,[...(coastNeighbors.get(b)||[]),a])}
    for(let pass=0;pass<3;pass++){const previous=[...verts];for(const [a,neighbors] of coastNeighbors){if(neighbors.length!==2)continue;for(const k of [0,2])verts[a*3+k]=previous[a*3+k]*.45+(previous[neighbors[0]*3+k]+previous[neighbors[1]*3+k])*.275}}
    geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.computeVertexNormals()
    const walls:number[]=[];for(const {a,b,n} of edges.values()){if(n!==1)continue;const A=verts.slice(a*3,a*3+3),B=verts.slice(b*3,b*3+3);walls.push(...A,...B,B[0],-.12,B[2],...A,B[0],-.12,B[2],A[0],-.12,A[2])}
    const wallGeo=new T.BufferGeometry();wallGeo.setAttribute('position',new T.Float32BufferAttribute(walls,3));wallGeo.computeVertexNormals();const wall=new T.Mesh(wallGeo,new T.MeshStandardMaterial({color:'#9b9676',roughness:1,side:T.DoubleSide}));wall.receiveShadow=true;map.add(wall)
    type Plant={x:number;z:number;y:number;lon:number;lat:number;scale:number;region:Region}
    const byType:Record<string,Plant[]>={pine:[],broad:[],cactus:[],palm:[]},accepted:Plant[]=[]
    for(let i=0;i<5000;i++){
      const lon=-165+random(i+20)*108,lat=12+random(i+191)*60;if(!isLand(lon,lat))continue
      const reg=regionAt(lon,lat),density=reg==='tundra'?.025:reg==='prairie'?.07:reg==='desert'?.13:.70
      const patch=.5+.5*Math.sin(lon*.7+Math.cos(lat*.65)*2);if(random(i+39)>density*(.25+.75*patch))continue
      const p=mapPoint(lon,lat);if(accepted.some(a=>Math.hypot(p.x-a.x,p.z-a.z)<.13))continue
      if(markers.some(m=>Math.hypot(p.x-m.v.x,p.z-m.v.z)<.3))continue
      const type=reg==='desert'?'cactus':reg==='tropical'?'palm':['pacific','boreal','tundra'].includes(reg)?'pine':'broad'
      const q={...p,y:mapElevation(lon,lat),lon,lat,scale:.65+random(i+76)*.75,region:reg};byType[type].push(q);accepted.push(q)
    }
    const d=new T.Object3D(),trunkGeo=new T.CylinderGeometry(.015,.025,.2,5);trunkGeo.translate(0,.1,0)
    for(const [type,list] of Object.entries(byType)){
      const mat=new T.MeshStandardMaterial({color:'#ffffff',roughness:1,flatShading:true});mat.onBeforeCompile=s=>{s.uniforms.mapTime=time;s.vertexShader='uniform float mapTime;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(mapTime*.8+instanceMatrix[3].x*3.)*.012*position.y;')}
      const leaves=new T.InstancedMesh(canopy(type),mat,list.length),trunks=new T.InstancedMesh(trunkGeo,new T.MeshStandardMaterial({color:'#776756',roughness:1}),list.length)
      list.forEach((q,i)=>{d.position.set(q.x,q.y,q.z);d.rotation.set(0,random(i)*6.28,0);d.scale.setScalar(q.scale);d.updateMatrix();leaves.setMatrixAt(i,d.matrix);trunks.setMatrixAt(i,d.matrix)})
      leaves.castShadow=leaves.receiveShadow=true;trunks.castShadow=true;map.add(leaves,trunks);vegetation.push({mesh:leaves,positions:list,type})
    }
    ready=true
  }
  fetch(`${import.meta.env.BASE_URL}birthday/land.geojson`).then(r=>{if(!r.ok)throw Error('Map unavailable');return r.json()}).then(data=>{
    if(dead)return;ctx.fillStyle='white';for(const f of data.features){const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(const rings of polygons){ctx.beginPath();for(const ring of rings){ring.forEach(([lon,lat]:number[],i:number)=>{const x=(lon-bounds.west)/(bounds.east-bounds.west)*1024,y=(bounds.north-lat)/(bounds.north-bounds.south)*768;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.closePath()}ctx.fill('evenodd')}}tex.needsUpdate=true;populate()
  }).catch(()=>{if(!dead)setFailed(true)})
  const recolor=()=>{
    if(!terrain)return
    const attr=terrain.geometry.getAttribute('color'),snow=new T.Color('#d5dbd1'),stone=new T.Color('#9eaa9b')
    samples.forEach((q,i)=>{const s=regionalSeason(q.lat,q.height,current.current.month,q.region),c=new T.Color(palettes[q.region]);if(q.region==='woodland')c.lerp(new T.Color('#c89b57'),s.autumn*.65);if(q.height>.6)c.lerp(stone,T.MathUtils.smoothstep(q.height,.6,1.6));c.lerp(snow,s.snow*.92);attr.setXYZ(i,c.r,c.g,c.b)})
    attr.needsUpdate=true
    for(const {mesh,positions,type} of vegetation){positions.forEach((p,i)=>{const s=regionalSeason(p.lat,p.y,current.current.month,p.region);const c=new T.Color(type==='pine'?'#355f4b':type==='cactus'?'#6c8a57':type==='palm'?'#678d51':'#749257');if(type==='broad')c.lerp(new T.Color(i%3===0?'#c66f3f':'#c7a851'),s.autumn);c.lerp(new T.Color('#cbd5c6'),s.snow*.8);c.multiplyScalar(.9+random(i+5)*.2);mesh.setColorAt(i,c)});if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
  }
  const resize=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);const aspect=w/h,half=Math.max(6.3,10.8/aspect);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix()});resize.observe(el)
  let frame=0
  const animate=()=>{frame=requestAnimationFrame(animate);time.value=matchMedia('(prefers-reduced-motion: reduce)').matches?0:performance.now()/1000;if(ready&&lastMonth!==current.current.month){lastMonth=current.current.month;season.value=lastMonth;const light=deriveBayEnvironment({...defaultBayEnvironment,month:lastMonth,hour:14,latitude:45});sun.position.fromArray(light.sunDirection).multiplyScalar(24);sun.intensity=1.5+light.direct*1.1;recolor()}
    control.update();camera.updateMatrixWorld();const occupied:{x:number;y:number}[]=[]
    for(const {p,b,l,v,building} of [...markers].sort((a,b)=>Number(b.p.id===current.current.selected)-Number(a.p.id===current.current.selected))){const s=v.clone().project(camera),sx=(s.x+1)*.5*el.clientWidth,sy=(1-s.y)*.5*el.clientHeight;let x=sx,y=sy-8;const visible=ready&&Math.abs(s.x)<1&&Math.abs(s.y)<1;b.hidden=!visible;l.style.display='none';if(visible)occupied.push({x,y});b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;b.classList.toggle('lit',p.animals.some(a=>a.month===current.current.month));b.classList.toggle('selected',p.id===current.current.selected);b.setAttribute('aria-pressed',String(p.id===current.current.selected));b.dataset.city=acronyms[p.id]||p.name;const flag=building.userData.flagMaterial as T.MeshStandardMaterial;const lit=p.animals.some(a=>a.month===current.current.month);flag.color.set(lit?'#e8b63f':'#6e8f72');flag.emissive.set(lit?'#61451a':'#000000');l.setAttribute('x1',String(sx));l.setAttribute('y1',String(sy));l.setAttribute('x2',String(x));l.setAttribute('y2',String(y))}
    for(const {label,v} of regionLabels){const p=v.clone().project(camera);label.style.transform=`translate(${(p.x+1)*.5*el.clientWidth}px,${(1-p.y)*.5*el.clientHeight}px) translate(-50%,-50%)`;label.hidden=!ready||Math.abs(p.x)>1||Math.abs(p.y)>1}
    renderer.render(scene,camera)
  };animate()
  const key=(e:KeyboardEvent)=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();camera.position.sub(control.target).applyAxisAngle(new T.Vector3(0,1,0),e.key==='ArrowLeft'?.12:-.12).add(control.target)};renderer.domElement.addEventListener('keydown',key)
  return()=>{dead=true;cancelAnimationFrame(frame);resize.disconnect();control.dispose();renderer.domElement.removeEventListener('keydown',key);scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}});tex.dispose();renderer.dispose();renderer.domElement.remove();markers.forEach(({b})=>b.remove());regionLabels.forEach(({label})=>label.remove());leaders.remove()}
 },[])
 return <div className="birthday-globe regional-map" ref={host}>{failed&&<p className="birthday-render-error">The relief map could not load. Choose an institution below.</p>}</div>
}
