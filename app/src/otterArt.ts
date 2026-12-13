import * as THREE from 'three'

// A restrained painted grain in local object coordinates, with broad toon light bands.
export function paint(color:string,soft=false){
 const ramp=new THREE.DataTexture(new Uint8Array([130,130,130,255,191,191,191,255,245,245,245,255]),3,1)
 ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true
 const material=soft?new THREE.MeshStandardMaterial({color,roughness:.94}):new THREE.MeshToonMaterial({color,gradientMap:ramp})
 material.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 brushP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbrushP=position;')
  s.fragmentShader='varying vec3 brushP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float fleck=fract(sin(dot(floor(brushP*88.),vec3(12.91,78.23,39.43)))*43758.54);
  diffuseColor.rgb*=.967+fleck*.066;`)
 }
 material.addEventListener('dispose',()=>ramp.dispose());return material
}
export function oval(parent:THREE.Object3D,material:THREE.Material,scale:[number,number,number],position:[number,number,number],segments=32){
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,segments,Math.max(16,Math.floor(segments*.65))),material);m.scale.set(...scale);m.position.set(...position);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m
}
export function shell(parent:THREE.Object3D){
 const g=new THREE.Group();parent.add(g)
 const mat=paint('#c89196'),inner=paint('#f2d6b4'),lid=new THREE.Group();lid.position.z=-.25;g.add(lid)
 oval(g,mat,[.31,.09,.3],[0,0,0],20);oval(g,inner,[.27,.025,.26],[0,.075,0],20)
 oval(lid,mat,[.31,.075,.3],[0,.11,.25],20)
 const points:THREE.Vector3[]=[]
 for(let i=0;i<7;i++)for(let j=0;j<7;j++){const a=(i-3)*.23,t=j/8,u=(j+1)/8;for(const v of [t,u])points.push(new THREE.Vector3(Math.sin(a)*.31*v,.17+Math.sin(v*Math.PI)*.02,.06+v*.4))}
 lid.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#8e697d'})))
 g.userData.lid=lid;return g
}
export function seaUrchin(parent:THREE.Object3D){
 const group=new THREE.Group();parent.add(group)
 oval(group,paint('#694863'),[.23,.18,.23],[0,0,0],16)
 const spines=new THREE.InstancedMesh(new THREE.ConeGeometry(.018,.19,5),paint('#b58ca6'),48),dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0)
 for(let i=0;i<48;i++){const y=.05+.9*(i/48),a=i*2.39996,r=Math.sqrt(1-y*y),v=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);dummy.position.copy(v).multiplyScalar(.26);dummy.quaternion.setFromUnitVectors(up,v);dummy.updateMatrix();spines.setMatrixAt(i,dummy.matrix)}
 group.add(spines);return group
}
export function textSprite(text:string){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const c=canvas.getContext('2d')!
 c.font='italic 82px Georgia';c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='#63536c';c.strokeText(text,64,67);c.fillStyle='#fff2d6';c.fillText(text,64,67)
 const map=new THREE.CanvasTexture(canvas),material=new THREE.SpriteMaterial({map,transparent:true,depthWrite:false});material.addEventListener('dispose',()=>map.dispose())
 return new THREE.Sprite(material)
}
