import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bayHeight } from './otterModel'
import type { BayWorld, Kelp } from './otterModel'
import { paint } from './otterArt'

export type KelpRig={root:THREE.Group;fronds:THREE.Mesh;time:{value:number};flow:{value:number};cover:{value:number};camera:{value:THREE.Vector3};focus:{value:THREE.Vector3};tracking:{value:number}}
export function buildKelp(patch:Kelp):KelpRig{
 const root=new THREE.Group(),base=bayHeight(patch.x,patch.z);root.position.set(patch.x,base,patch.z)
 const leaves:THREE.BufferGeometry[]=[],stipes:THREE.BufferGeometry[]=[],bladders:THREE.BufferGeometry[]=[]
 for(let i=0;i<12;i++){
  const a=i*2.39996,r=.65+Math.sqrt(i)*.8,x=Math.cos(a)*r,z=Math.sin(a)*r,ground=bayHeight(patch.x+x,patch.z+z)-base
  const height=Math.max(1.1,-base-ground+.15),bend=.25+ i%4*.1
  const points=Array.from({length:9},(_,j)=>new THREE.Vector3(x+Math.sin(j*.45+a)*bend*j/8,ground+height*j/8,z+Math.cos(j*.4+a)*bend*j/8))
  stipes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),14,.035,5,false))
  for(let j=1;j<=7;j++){
   const h=height*j/8,side=j%2?1:-1,angle=a+j*.65,leaf=new THREE.PlaneGeometry(.34,1.25,4,16),v=leaf.getAttribute('position')
   for(let k=0;k<v.count;k++){const y=(v.getY(k)+.625)/1.25;v.setXYZ(k,v.getX(k)*Math.pow(Math.sin(Math.PI*y),.65),y*1.25,.13*Math.sin(y*8))}
   leaf.rotateZ(side*.8);leaf.rotateY(angle);leaf.translate(x+Math.sin(j*.4+a)*bend*j/9,ground+h,z+Math.cos(j*.4+a)*bend*j/9);leaf.computeVertexNormals();leaves.push(leaf)
   const bulb=new THREE.SphereGeometry(.075,7,5);bulb.scale(.7,1.3,.7);bulb.translate(x,ground+h,z);bladders.push(bulb)
  }
 }
 const time={value:0},flow={value:.6},cover={value:patch.cover},camera={value:new THREE.Vector3()},focus={value:new THREE.Vector3()},tracking={value:0}
 function kelpMaterial(color:string){const m=paint(color);m.side=THREE.DoubleSide;m.transparent=true;m.depthWrite=false;const original=m.onBeforeCompile.bind(m)
  m.onBeforeCompile=(shader,renderer)=>{original(shader,renderer);shader.uniforms.kelpTime=time;shader.uniforms.kelpFlow=flow;shader.uniforms.kelpCover=cover;shader.uniforms.focusCamera=camera;shader.uniforms.focusTarget=focus;shader.uniforms.focusOn=tracking
   shader.vertexShader='varying vec3 kelpWorld;uniform float kelpTime,kelpFlow,kelpCover;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float anchored=max(0.,position.y);float sway=anchored*.07;
    transformed.x+=sin(kelpTime*.75+position.y*.7+position.z)*sway*(.35+kelpFlow);
    transformed.z+=cos(kelpTime*.6+position.y*.55+position.x)*sway*(.3+kelpFlow);
    transformed.y*=.32+.68*kelpCover;`).replace('#include <project_vertex>','#include <project_vertex>\nkelpWorld=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader='varying vec3 kelpWorld;uniform vec3 focusCamera,focusTarget;uniform float focusOn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 ray=focusTarget-focusCamera;float along=dot(kelpWorld-focusCamera,ray)/max(.01,dot(ray,ray));
    float distanceToRay=length(kelpWorld-(focusCamera+ray*clamp(along,0.,1.)));
    float cutaway=focusOn*step(0.,along)*(1.-step(1.15,along))*(1.-smoothstep(.8,1.5,distanceToRay));
    diffuseColor.a*=1.-cutaway*.92;`)
  };return m}
 const fronds=new THREE.Mesh(mergeGeometries(leaves),kelpMaterial('#638769')),stems=new THREE.Mesh(mergeGeometries(stipes),kelpMaterial('#6d7951')),floats=new THREE.Mesh(mergeGeometries(bladders),kelpMaterial('#aeb878'))
 root.add(stems,fronds,floats);for(const g of [...leaves,...stipes,...bladders])g.dispose()
 return{root,fronds,time,flow,cover,camera,focus,tracking}
}
export function addSeabedDetails(scene:THREE.Scene){
 const count=380,geometry=new THREE.IcosahedronGeometry(1,1),mat=paint('#a3b1a4'),pebbles=new THREE.InstancedMesh(geometry,mat,count),dummy=new THREE.Object3D(),color=new THREE.Color();let drawn=0
 for(let i=0;i<count;i++){
  const x=Math.sin(i*127.1)*25,z=4+Math.sin(i*311.7)*22,y=bayHeight(x,z);if(y>-.7)continue
  const size=.12+(i%7)*.045;dummy.position.set(x,y+size*.25,z);dummy.scale.set(size*1.5,size*.55,size);dummy.rotation.set(i,.4*i,i*.13);dummy.updateMatrix();pebbles.setMatrixAt(drawn,dummy.matrix);color.set(i%4===0?'#b78e99':i%3===0?'#8d7c89':'#a9b3a1');pebbles.setColorAt(drawn++,color)
 }
 pebbles.count=drawn;scene.add(pebbles)
}
export function makeWaterParticles(){
 const positions=new Float32Array(120*3);for(let i=0;i<120;i++){positions[i*3]=Math.sin(i*7.1)*5;positions[i*3+1]=Math.sin(i*3.7)*3;positions[i*3+2]=Math.sin(i*17.3)*5}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3))
 const mat=new THREE.PointsMaterial({color:'#e0edd0',size:.033,transparent:true,opacity:.38,depthWrite:false});return new THREE.Points(geo,mat)
}
export function updateKelp(rigs:KelpRig[],w:BayWorld){w.kelp.forEach((k,i)=>{const rig=rigs[i];rig.time.value=w.time;rig.flow.value=w.settings.current;rig.cover.value=k.cover})}
