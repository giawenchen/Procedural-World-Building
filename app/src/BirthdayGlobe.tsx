import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { birthdayInstitutions } from './birthdayData'
import { solarDeclination } from './birthdayModel'

const point=(lat:number,lon:number,r=2.53)=>new THREE.Vector3(Math.cos(lat*Math.PI/180)*Math.cos(lon*Math.PI/180)*r,Math.sin(lat*Math.PI/180)*r,-Math.cos(lat*Math.PI/180)*Math.sin(lon*Math.PI/180)*r)
export default function BirthdayGlobe({month,selected,onSelect}:{month:number;selected:string;onSelect:(id:string)=>void}){
 const host=useRef<HTMLDivElement>(null),state=useRef({month,selected,onSelect}),[failed,setFailed]=useState(false)
 useEffect(()=>{state.current={month,selected,onSelect}},[month,selected,onSelect])
 useEffect(()=>{
  const el=host.current!;let renderer:THREE.WebGLRenderer
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{setFailed(true);return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));el.appendChild(renderer.domElement)
  renderer.domElement.setAttribute('aria-label','Earth. Drag to rotate; use the institution list to choose a destination.');renderer.domElement.tabIndex=0
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.1,50)
  camera.position.copy(point(26,-108,8.9));const control=new OrbitControls(camera,renderer.domElement);control.enableDamping=true;control.enablePan=false;control.minDistance=6.6;control.maxDistance=12
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#000';ctx.fillRect(0,0,2048,1024)
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=THREE.RepeatWrapping
  const material=new THREE.ShaderMaterial({uniforms:{map:{value:texture},declination:{value:solarDeclination(state.current.month)*Math.PI/180}},vertexShader:`varying vec2 vUv; varying vec3 vP; void main(){vUv=uv;vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D map;uniform float declination; varying vec2 vUv;varying vec3 vP;
  void main(){vec3 p=normalize(vP);float land=texture2D(map,vUv).r;
   float lat=asin(p.y);float temp=1.-abs(lat)/1.658+p.y*declination/.98;
   float grain=sin(vUv.x*270.)*sin(vUv.y*170.)*.012;
   vec3 ocean=mix(vec3(.08,.23,.32),vec3(.18,.41,.44),1.-abs(p.y));
   vec3 green=mix(vec3(.30,.44,.33),vec3(.58,.66,.43),smoothstep(.35,.85,temp));
   float dry=(sin(vUv.x*24.)*.5+.5)*smoothstep(.25,.55,abs(lat))*(1.-smoothstep(.55,.8,abs(lat)));
   green=mix(green,vec3(.74,.65,.46),dry*.65);
   float snow=1.-smoothstep(.18,.31,temp+grain);green=mix(green,vec3(.94,.94,.88),snow);
   vec3 sun=vec3(cos(declination)*-.52,sin(declination),cos(declination)*.854);
   float light=smoothstep(-.12,.28,dot(p,sun));vec3 c=mix(ocean,green,land);
   c=mix(c*vec3(.65,.69,.82),c,light);c+=grain*.25;
   gl_FragColor=vec4(c,1.);}`})
  const globe=new THREE.Mesh(new THREE.SphereGeometry(2.5,96,64),material);scene.add(globe)
  const snowPositions:number[]=[]
  for(let i=0;i<480;i++){const lat=-85+(i%60)/59*170,lon=(i*137.508)%360-180;snowPositions.push(...point(lat,lon,2.55).toArray())}
  const snowGeometry=new THREE.BufferGeometry();snowGeometry.setAttribute('position',new THREE.Float32BufferAttribute(snowPositions,3))
  const snowMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:texture},declination:material.uniforms.declination,time:{value:0}},vertexShader:`
  uniform sampler2D map;uniform float declination,time;varying float visibleSnow;
  void main(){vec3 d=normalize(position);float lat=asin(d.y);vec2 uv=vec2(fract(atan(-d.z,d.x)/6.2831853+.5),lat/3.14159265+.5);
   float temp=1.-abs(lat)/1.658+d.y*declination/.98;visibleSnow=(1.-smoothstep(.15,.26,temp))*texture2D(map,uv).r;
   vec3 pos=position*(1.+fract(time*.13+position.x*7.)*.015);gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);gl_PointSize=2.4;}`,fragmentShader:`varying float visibleSnow;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.98,.98,.91,(1.-smoothstep(.2,.5,r))*visibleSnow*.8);}`})
  const snow=new THREE.Points(snowGeometry,snowMaterial);scene.add(snow)
  let dead=false
  fetch(`${import.meta.env.BASE_URL}birthday/land.geojson`).then(r=>{if(!r.ok)throw Error('Land map unavailable');return r.json()}).then(data=>{
   if(dead)return;ctx.fillStyle='#fff';for(const f of data.features){const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(const rings of polys){ctx.beginPath();for(const ring of rings){ring.forEach(([lon,lat]:number[],i:number)=>{const x=(lon+180)/360*2048,y=(90-lat)/180*1024;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.closePath()}ctx.fill('evenodd')}}texture.needsUpdate=true
  }).catch(()=>{if(!dead)setFailed(true)})
  const leader=document.createElementNS('http://www.w3.org/2000/svg','svg');leader.classList.add('birthday-pin-leaders');el.appendChild(leader)
  const abbreviations=['SEA','ORE','MBA','GA','NC','MEL','DC','CIN','TOR','DOC','SWT','PAC','SHD']
  const markers=birthdayInstitutions.map((p,i)=>{
   const b=document.createElement('button');b.className='birthday-pin';b.title=p.name;b.setAttribute('aria-label',p.name)
   // Original map badges, not copies of institutional trademarks.
   b.innerHTML='<svg viewBox="0 0 26 18" aria-hidden="true"><path d="M2 12q3-4 6 0t6 0t6 0t4-1M4 7q6-7 13 0l5-3v7l-5-3q-7 6-13-1Z"/></svg><b>'+abbreviations[i]+'</b>'
   if(!p.name.toLowerCase().includes('aquarium'))b.innerHTML='<svg viewBox="0 0 26 18" aria-hidden="true"><path d="M7 15q-1-6 6-6t6 6q-6-3-12 0Z"/><ellipse cx="6" cy="7" rx="2" ry="3"/><ellipse cx="11" cy="4" rx="2" ry="3"/><ellipse cx="16" cy="4" rx="2" ry="3"/><ellipse cx="21" cy="7" rx="2" ry="3"/></svg><b>'+abbreviations[i]+'</b>';b.onclick=()=>state.current.onSelect(p.id);el.appendChild(b)
   const line=document.createElementNS('http://www.w3.org/2000/svg','line');leader.appendChild(line)
   return{p,b,v:point(p.lat,p.lon),line}
  })
  const resize=new ResizeObserver(()=>{const {width,height}=el.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix()});resize.observe(el)
  let frame=0,lastSelected=state.current.selected,target:THREE.Vector3|null=null
  const key=(e:KeyboardEvent)=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),e.key==='ArrowLeft'?.15:-.15)}
  renderer.domElement.addEventListener('keydown',key)
  const animate=()=>{frame=requestAnimationFrame(animate);snowMaterial.uniforms.time.value=matchMedia('(prefers-reduced-motion: reduce)').matches?0:performance.now()/1000;material.uniforms.declination.value=solarDeclination(state.current.month)*Math.PI/180
   if(state.current.selected!==lastSelected){lastSelected=state.current.selected;const p=birthdayInstitutions.find(p=>p.id===lastSelected);if(p)target=point(p.lat,p.lon,camera.position.length())}
   if(target){camera.position.lerp(target,.055);if(camera.position.distanceTo(target)<.02)target=null}
   control.update();camera.updateMatrixWorld();const view=camera.position.clone().normalize()
   const used:{x:number;y:number}[]=[]
   const ordered=[...markers].sort((a,b)=>Number(b.p.id===state.current.selected)-Number(a.p.id===state.current.selected))
   for(const {p,b,v,line} of ordered){
    const screen=v.clone().project(camera),visible=v.clone().normalize().dot(view)>.28&&screen.z<1
    const active=p.animals.some(a=>a.month===state.current.month);b.hidden=!visible;line.style.display=visible?'':'none'
    b.classList.toggle('lit',active);b.classList.toggle('selected',p.id===state.current.selected)
    const sx=(screen.x+1)/2*el.clientWidth,sy=(1-screen.y)/2*el.clientHeight
    let x=sx,y=sy
    if(visible){for(let k=0;k<70&&used.some(q=>Math.abs(q.x-x)<46&&Math.abs(q.y-y)<48);k++){const a=k*2.399,r=20+Math.sqrt(k)*12;x=Math.max(28,Math.min(el.clientWidth-28,sx+Math.cos(a)*r));y=Math.max(30,Math.min(el.clientHeight-40,sy+Math.sin(a)*r))}used.push({x,y})}
    line.setAttribute('x1',String(sx));line.setAttribute('y1',String(sy));line.setAttribute('x2',String(x));line.setAttribute('y2',String(y))
    b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;b.setAttribute('aria-pressed',String(p.id===state.current.selected))
   }
   renderer.render(scene,camera)
  };animate()
  return()=>{dead=true;cancelAnimationFrame(frame);resize.disconnect();control.dispose();texture.dispose();globe.geometry.dispose();material.dispose();snowGeometry.dispose();snowMaterial.dispose();renderer.dispose();renderer.domElement.remove();markers.forEach(m=>m.b.remove());leader.remove()}
 },[])
 return <div className="birthday-globe" ref={host}>{failed&&<p className="birthday-render-error">The globe could not load. You can still choose an institution from the list.</p>}</div>
}
