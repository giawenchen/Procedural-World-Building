import * as THREE from 'three'
import { oval, paint, shell, seaUrchin, textSprite } from './otterArt'
import { submergedStates, surfaceY } from './otterModel'
import type { BayWorld, Otter } from './otterModel'
import { clamHandlingPose, bitePose } from './otterMealMotion.ts'
const skin=(color:string)=>paint(color,true)

export type OtterRig={root:THREE.Group;pose:THREE.Group;body:THREE.Mesh;head:THREE.Group;left:THREE.Group;right:THREE.Group;forearms:THREE.Mesh[];feet:THREE.Mesh[];tail:THREE.Mesh;food:THREE.Group;clam:THREE.Group;urchin:THREE.Group;stone:THREE.Mesh;morsel:THREE.Mesh;mouth:THREE.Mesh;eyes:THREE.Mesh[];lids:THREE.Mesh[];dreams:THREE.Sprite[];wake:THREE.LineLoop}
export function makeOtter(o:Otter):OtterRig{
 const root=new THREE.Group(),pose=new THREE.Group();root.add(pose);root.userData.otterId=o.id
 const fur=skin(o.coat==='honey'?'#b78a53':o.coat==='silver'?'#71616a':'#5a3b42'),dark=skin('#49323d'),face=skin(o.coat==='silver'?'#fff1dc':o.coat==='honey'?'#f1d39d':'#ead1ac'),belly=skin(o.coat==='honey'?'#d7ae73':'#8d665c'),ink=skin('#342c38')
 const body=oval(pose,fur,[.62,.37,.99],[0,.08,-.1]);oval(pose,belly,[.45,.1,.66],[0,.4,-.14]);const tail=oval(pose,fur,[.23,.13,.42],[0,-.02,-1.17])
 const feet=[];for(const s of [-1,1]){const foot=oval(pose,dark,[.22,.14,.36],[s*.36,.16,-1]);foot.rotation.y=s*.33;feet.push(foot)}
 const head=new THREE.Group();head.position.set(0,.2,.86);pose.add(head)
 oval(head,fur,[.52,.46,.49],[0,.05,0]);oval(head,face,[.48,.23,.41],[0,.35,-.04])
 for(const s of [-1,1]){oval(head,fur,[.13,.15,.13],[s*.46,.13,.12]);oval(head,face,[.23,.1,.18],[s*.15,.5,-.18])}
 const nose=oval(head,ink,[.105,.08,.09],[0,.585,-.25],16);nose.rotation.y=Math.PI/4
 const mouth=oval(head,skin('#744b56'),[.07,.015,.045],[0,.51,-.35],16),eyes:THREE.Mesh[]=[],lids:THREE.Mesh[]=[]
 for(const s of [-1,1]){
  eyes.push(oval(head,ink,[.047,.031,.065],[s*.205,.55,.10],16))
  const curve=new THREE.CatmullRomCurve3(Array.from({length:9},(_,i)=>{const x=(i/8-.5)*.15;return new THREE.Vector3(s*.205+x,.565,.09-.035*Math.sin(i/8*Math.PI))}))
  const lid=new THREE.Mesh(new THREE.TubeGeometry(curve,12,.014,6,false),ink);head.add(lid);lids.push(lid)
 }
 const whiskerMat=new THREE.LineBasicMaterial({color:'#c8ac9a',transparent:true,opacity:.8})
 for(const s of [-1,1])for(let k=0;k<3;k++)head.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(s*.22,.51,-.2+k*.055),new THREE.Vector3(s*(.49+k*.025),.48,-.27+k*.09)]),whiskerMat))
 const paws=[];for(const s of [-1,1]){const p=new THREE.Group();p.position.set(s*.48,.22,.38);oval(p,fur,[.18,.17,.36],[0,0,-.1]);oval(p,dark,[.16,.12,.17],[0,.02,.17]);pose.add(p);paws.push(p)}
 const forearms=[-1,1].map(()=>{const arm=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,1,16),fur);pose.add(arm);return arm})
 const food=new THREE.Group();food.position.set(0,.6,.12);pose.add(food);const clam=shell(food),urchin=seaUrchin(food)
 const stone=oval(pose,skin('#817986'),[.34,.115,.29],[0,.55,-.12],20),morsel=oval(pose,skin('#f4b078'),[.10,.065,.08],[0,.66,.15],16)
 const dreams=Array.from({length:3},()=>{const sprite=textSprite('z');root.add(sprite);return sprite})
 const wake=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:64},(_,i)=>new THREE.Vector3(Math.cos(i/64*Math.PI*2)*.95,0,Math.sin(i/64*Math.PI*2)*1.7))),new THREE.LineBasicMaterial({color:'#fff0d5',transparent:true,opacity:.55}));root.add(wake)
 root.scale.setScalar(o.scale);root.position.set(o.x,o.y,o.z);root.rotation.y=o.heading
 return{root,pose,body,head,left:paws[0],right:paws[1],forearms,feet,tail,food,clam,urchin,stone,morsel,mouth,eyes,lids,dreams,wake}
}
const blend=(a:number,b:number,e:number)=>a+(b-a)*e
export function animateOtter(r:OtterRig,o:Otter,w:BayWorld,dt:number){
 const t=w.time,e=1-Math.exp(-dt*6),surface=o.y>surfaceY(w)-.3,under=submergedStates.includes(o.state)||o.state==='surface'&&!surface
 r.root.position.lerp(new THREE.Vector3(o.x,o.y,o.z),1-Math.exp(-dt*14));r.root.rotation.y+=Math.atan2(Math.sin(o.heading-r.root.rotation.y),Math.cos(o.heading-r.root.rotation.y))*(1-Math.exp(-dt*8))
 // A belly-down search becomes a back-floating meal through a continuous roll.
 const roll=under?Math.PI:o.state==='roll'?Math.sin(Math.min(1,o.timer/3.4)*Math.PI)*.7*(o.id%2?1:-1):Math.sin(t*.8+o.id)*.025
 r.pose.rotation.z=blend(r.pose.rotation.z,roll,1-Math.exp(-dt*2.8))
 const pitch=o.state==='dive'?.48:o.state==='surface'&&!surface?-.35:o.state==='forage'||o.state==='collect'?.12:0
 r.pose.rotation.x=blend(r.pose.rotation.x,pitch,e)
 const sleeping=o.state==='sleep',breathing=Math.sin(t*1.8+o.id)*.022
 r.body.scale.y=.37*(1+(sleeping?breathing:breathing*.3));r.head.position.y=.2+(sleeping?breathing*.3:0)
 const search=o.state==='forage',groom=['groom','care'].includes(o.state),eat=o.state==='eat',crack=o.state==='crack',handle=o.state==='handle'
 const headTurn=search?Math.sin(o.timer*1.6)*.24:o.state==='wake'?Math.sin(o.timer*2)*.28:groom?Math.sin(t*2.6)*.18:Math.sin(t*.6+o.id)*.035
 r.head.rotation.z=blend(r.head.rotation.z,headTurn,e);r.head.rotation.x=blend(r.head.rotation.x,under?(search?1.35:1.5):eat?.17+Math.sin(o.timer*6)*.05:0,e)
 const handling=clamHandlingPose(o.timer),bite=bitePose(o.timer)
 const stroke=Math.sin(t*3+o.id),swim=under||['swim','search','rejoin','shelter','visit','play','leave'].includes(o.state)
 r.feet.forEach((foot,i)=>{foot.rotation.x=blend(foot.rotation.x,swim?Math.sin(t*3.5+i*Math.PI)*.35:0,e)});r.tail.rotation.y=blend(r.tail.rotation.y,swim?stroke*.18:0,e)
 let lx=0,rx=0,lz=0,rz=0,left=-.48,right=.48,ly=.22,ry=.22,lforward=.38,rforward=.38
 if(search){lx=-.2+Math.sin(o.timer*5)*.35;rx=-.2+Math.sin(o.timer*5+Math.PI)*.35;ly=ry=.47;lforward=rforward=.68;left=-.25;right=.25}
 else if(o.state==='collect'){const reach=Math.sin(Math.min(1,o.timer/2.2)*Math.PI);ly=ry=.35+reach*.35;lforward=rforward=.6;left=-.2;right=.2;lx=rx=-.35}
 else if(crack||handle||eat||o.state==='stone'){
  left=-.23;right=.23;ly=ry=.53;lforward=rforward=.09;lz=-.25;rz=.25
  if(crack){left=-.29;right=.29;ly=ry=handling.y;lforward=rforward=handling.z-.17;lz=rz=0;lx=rx=0}
  if(handle){lx=Math.sin(o.timer*4)*.22;rx=-lx;ly=ry=.63}
  if(eat){left=-.29;ly=.84;lforward=-.13;lz=0;right=.12;ry=.84-bite.reach*.12;rforward=-.13+bite.reach*.5;rz=0;rx=0}
 }
 else if(groom){lx=-.7+stroke*.2;rx=-.7-stroke*.2;ly=ry=.4;lforward=rforward=.7}
 else if(o.cargo){left=-.23;ly=.45;lforward=.45;lx=-.4}
 else if(o.contact!==null){const friend=w.otters[o.contact],side=(friend.x-o.x)*Math.cos(o.heading)-(friend.z-o.z)*Math.sin(o.heading);if(side<0){left=-.73;lz=.55}else{right=.73;rz=-.55}}
 else if(swim){lx=stroke*.38;rx=-lx}
 r.left.rotation.x=blend(r.left.rotation.x,lx,e);r.right.rotation.x=blend(r.right.rotation.x,rx,e);r.left.rotation.z=blend(r.left.rotation.z,lz,e);r.right.rotation.z=blend(r.right.rotation.z,rz,e)
 r.left.position.lerp(new THREE.Vector3(left,ly,lforward),e);r.right.position.lerp(new THREE.Vector3(right,ry,rforward),e)
 // During handling, paw tips stay on the shell; the attached upper arms bridge to the shoulders.
 if(crack){r.left.position.set(left,ly,lforward);r.right.position.set(right,ry,rforward);r.left.rotation.set(0,0,0);r.right.rotation.set(0,0,0)}
 for(const [i,paw] of [r.left,r.right].entries()){
  const shoulder=new THREE.Vector3(i===0?-.42:.42,.23,.38),end=paw.position.clone(),axis=end.clone().sub(shoulder)
  r.forearms[i].position.copy(shoulder).add(end).multiplyScalar(.5);r.forearms[i].scale.set(1,Math.max(.03,axis.length()),1);r.forearms[i].quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize())
 }
 const blink=Math.sin(t*1.7+o.id)>.995;r.eyes.forEach(v=>v.visible=!sleeping&&!blink);r.lids.forEach(v=>v.visible=sleeping||blink)
 r.dreams.forEach((z,i)=>{const phase=(t*.24+i/3)%1;z.visible=sleeping;z.position.set(.65+phase*.45,1+phase*1.1,.75);z.scale.setScalar(.26+phase*.25);z.material.opacity=Math.sin(phase*Math.PI)*.85})
 r.food.visible=o.cargo!==null;r.clam.visible=o.cargo==='clam';r.urchin.visible=o.cargo==='urchin'
 r.food.position.set(under?-.18:0,under?.47:eat?.84:.78,under?.43:.04);r.food.rotation.set(0,handle?Math.sin(o.timer*4)*.6:0,0)
 if(crack){r.food.position.set(0,handling.y,handling.z);r.food.rotation.y=handling.turn}
 const opening=eat?1:crack?handling.open:0
 ;(r.clam.userData.lid as THREE.Group).rotation.x=-opening*1.15
 r.urchin.scale.setScalar(eat?Math.max(.25,1-o.timer/7):1)
 r.stone.visible=(o.cargo==='clam'&&surface)||o.state==='stone';r.stone.position.y=.55+(o.state==='stone'?Math.sin(t*2)*.06:0)
 r.morsel.visible=eat&&bite.visible;r.morsel.position.set(.08,.87-bite.reach*.14,.04+bite.reach*.47);r.morsel.scale.set(...bite.scale)
 r.mouth.scale.z=eat&&bite.chewing?.045+Math.max(0,Math.sin(o.timer*10))*.025:.022
 r.wake.visible=surface;r.wake.position.y=(w.sea-o.y+.035)/o.scale;r.wake.scale.setScalar(1+.03*Math.sin(t*2+o.id))
}
