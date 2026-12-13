import test from 'node:test'
import assert from 'node:assert/strict'
import { OTTER_BODY_RADIUS, otterContact, safeOtterStep, resolveOtterContacts } from '../src/otterContacts.ts'
const motion=(x=0,y=0,z=0,heading=0)=>({x,y,z,heading,speed:.7,turn:0})
const body=(m,scale=1)=>({motion:m,scale})
test('head and tail overlap is detected outside the old centre-circle clearance',()=>{
 assert.ok(otterContact(body(motion()),body(motion(0,0,1.4,Math.PI))).gap<0)
})
test('swept contact stops a head-on pass, vertical ascent and rotation into a neighbor',()=>{
 const scenarios=[
  [motion(-3,0,0,Math.PI/2),motion(3,0,0,Math.PI/2),body(motion())],
  [motion(0,-3,0),motion(0,2,0),body(motion())],
  [motion(0,0,0,0),motion(0,0,0,Math.PI/2),body(motion(1.44,0,0,0))],
 ]
 for(const [from,to,neighbor] of scenarios){
  assert.ok(otterContact(body(from),neighbor).gap>0)
  const next=safeOtterStep(from,to,1,[neighbor])
  assert.ok(otterContact(body(next),neighbor).gap>=.014)
  assert.equal(next.speed,0)
 }
})
test('separate depths do not create an infinite underwater collision column',()=>{
 const next=safeOtterStep(motion(-2,-2,0),motion(2,-2,0),1,[body(motion())])
 assert.equal(next.x,2)
})
test('coincident resting bodies recover deterministically, with a blocked wall respected',()=>{
 const run=()=>{const b=[body(motion()),body(motion(),.9),body(motion(),.86)];resolveOtterContacts(b,m=>m.x>=0);return b}
 const a=run();assert.deepEqual(a,run())
 for(const b of a)assert.ok(b.motion.x>=0)
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)assert.ok(otterContact(a[i],a[j]).gap>=.013)
})

test('body envelope contains the real painted rig across float, swim, roll and eating samples', async()=>{
 const {readFileSync}=await import('node:fs'),T=await import('three')
 const {GLTFLoader}=await import('three/examples/jsm/loaders/GLTFLoader.js')
 const {OtterClipRig}=await import('../src/OtterClipRig.ts')
 const file=readFileSync(new URL('../public/otter-cove/otter-painted.glb',import.meta.url)),original=GLTFLoader.prototype.loadAsync
 GLTFLoader.prototype.loadAsync=function(){return this.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')}
 let rig
 try{rig=new OtterClipRig({painted:'classic_adult'});await rig.ready}finally{GLTFLoader.prototype.loadAsync=original}
 const p=new T.Vector3();let maximum=0
 try{
  for(const pose of ['float','swim','eat'])for(let frame=0;frame<180;frame++){
   rig.update(frame/60,1/60,pose,.5)
   if(frame%15)continue
   rig.root.updateMatrixWorld(true)
   rig.root.traverse(o=>{if(!o.isSkinnedMesh)return;o.skeleton.update();for(let i=0;i<o.geometry.attributes.position.count;i+=7){
    o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld)
    const z=Math.max(-.52,Math.min(.18,p.z))
    maximum=Math.max(maximum,Math.hypot(p.x,p.y,p.z-z))
   }})
  }
  assert.ok(maximum+.025<=OTTER_BODY_RADIUS,`maximum envelope radius: ${maximum}`)
 }finally{rig.dispose()}
})
