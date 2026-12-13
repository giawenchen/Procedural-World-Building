import * as T from 'three'
/** Small landmarks placed on the same sampled coast; the water stays the focus. */
export function createCoastLandmarks(parent:T.Group,bed:(x:number,z:number)=>number){
 const group=new T.Group();group.name='Windmill point and moored skiff';parent.add(group)
 const cream=new T.MeshStandardMaterial({color:'#ece0b8',roughness:1}),wood=new T.MeshStandardMaterial({color:'#82634f',roughness:.95}),roof=new T.MeshStandardMaterial({color:'#35564f',roughness:.9})
 const mesh=(g:T.BufferGeometry,m:T.Material,p:T.Group,x:number,y:number,z:number)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
 const mill=new T.Group();mill.position.set(6,bed(6,-13),-13);mill.rotation.y=-.18;group.add(mill)
 mesh(new T.CylinderGeometry(.49,.76,3.0,16),cream,mill,0,1.5,0)
 mesh(new T.ConeGeometry(.73,.62,12),roof,mill,0,3.22,0)
 mesh(new T.BoxGeometry(.32,.65,.06),roof,mill,0,.34,.75)
 mesh(new T.BoxGeometry(.21,.29,.06),roof,mill,0,2.32,.52)
 const rotor=new T.Group();rotor.position.set(0,2.6,.62);mill.add(rotor)
 mesh(new T.CylinderGeometry(.13,.13,.20,12).rotateX(Math.PI/2),wood,rotor,0,0,0)
 for(let i=0;i<4;i++){
   const wing=new T.Group();wing.rotation.z=i*Math.PI/2;rotor.add(wing)
   mesh(new T.BoxGeometry(.08,1.75,.06),wood,wing,0,.85,0)
   mesh(new T.BoxGeometry(.31,1.13,.025),cream,wing,.17,1.03,.02)
   for(let j=0;j<5;j++)mesh(new T.BoxGeometry(.36,.025,.04),wood,wing,.15,.54+j*.23,.04)
 }
 const boat=new T.Group();boat.position.set(5.0,0,-4.4);boat.rotation.y=-.5;group.add(boat)
 const v:number[]=[],idx:number[]=[]
 // Open hull with a tapered bow and a rounded section; seats remain visible.
 for(let ring=0;ring<3;ring++)for(let i=0;i<=24;i++){
  const a=i/24*Math.PI*2,w=ring===0?.03:ring===1?.35:.46,l=ring===0?.6:ring===1?1.04:1.2
  v.push(Math.sin(a)*w,[-.15,-.06,.19][ring],Math.cos(a)*l)
 }
 for(let r=0;r<2;r++)for(let i=0;i<24;i++){const a=r*25+i;idx.push(a,a+25,a+1,a+1,a+25,a+26)}
 const hullGeo=new T.BufferGeometry();hullGeo.setAttribute('position',new T.Float32BufferAttribute(v,3));hullGeo.setIndex(idx);hullGeo.computeVertexNormals()
 const hull=new T.MeshStandardMaterial({color:'#587c70',roughness:.8,side:T.DoubleSide});mesh(hullGeo,hull,boat,0,0,0)
 for(const z of [-.45,.3])mesh(new T.BoxGeometry(.7,.055,.19),wood,boat,0,.15,z)
 mesh(new T.BoxGeometry(.045,.035,1.3),cream,boat,.27,.23,.05).rotation.y=.3
 const post=mesh(new T.CylinderGeometry(.055,.075,1.1,8),wood,group,6.2,bed(6.2,-4.2)+.55,-4.2)
 const rope=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(5,.2,-5.4),post.position.clone().add(new T.Vector3(0,.35,0))]),new T.LineBasicMaterial({color:'#baa683'}));group.add(rope)
 return {update(t:number,wind:number,tide:number){rotor.rotation.z=t*(.045+wind*.06);boat.position.y=tide+Math.sin(t*.7)*.018;boat.rotation.z=Math.sin(t*.53)*.018}}
}
