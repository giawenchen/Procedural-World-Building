import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OtterClipRig } from '../src/OtterClipRig.ts'

test('painted paws reach the bed meal without stretching; cargo stays in the hands through ascent and eating',async()=>{
 const bytes=readFileSync(new URL('../public/otter-cove/otter-painted.glb',import.meta.url)),original=GLTFLoader.prototype.loadAsync
 GLTFLoader.prototype.loadAsync=function(){return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')}
 let rig
 try{rig=new OtterClipRig({painted:'classic_adult'});await rig.ready}finally{GLTFLoader.prototype.loadAsync=original}
 const bone=name=>rig.root.getObjectByName(name),point=name=>bone(name).getWorldPosition(new T.Vector3())
 rig.root.position.set(0,-1.22,.16)
 const lengths=['L','R'].map(side=>[point('UpperArm'+side).distanceTo(point('Forearm'+side)),point('Forearm'+side).distanceTo(point('Paw'+side))])
 const tick=(mode,frames,speed=0)=>{for(let i=0;i<frames;i++){rig.update(i/60,1/60,mode,speed);rig.clearSeabed(()=>-2)}}
 try{
  tick('swim',150,.4)
  rig.setReachTarget(new T.Vector3(0,-1.87,0))
  for(let i=0;i<180;i++){tick('forage',1);if(i>60&&rig.contactReading().pawGap<.065)break}
  assert.ok(rig.contactReading().pawGap<.085,JSON.stringify(rig.contactReading()))
  for(const [i,side] of ['L','R'].entries()){
   assert.ok(Math.abs(point('UpperArm'+side).distanceTo(point('Forearm'+side))-lengths[i][0])<1e-6)
   assert.ok(Math.abs(point('Forearm'+side).distanceTo(point('Paw'+side))-lengths[i][1])<1e-6)
  }
  // Check all deformed body vertices, independently of the runtime sample set.
  const p=new T.Vector3();let low=Infinity
  for(const {mesh} of rig.skinSamples){mesh.skeleton.update();for(let i=0;i<mesh.geometry.attributes.position.count;i++){mesh.getVertexPosition(i,p);mesh.localToWorld(p);low=Math.min(low,p.y)}}
  assert.ok(Number.isFinite(low)&&low>=-2,`lowest rendered skin ${low}`)
  rig.setCarrying(true);rig.setReachTarget(null)
  tick('swim',90,.5)
  assert.ok(rig.contactReading().pawGap<.1,`ascent ${JSON.stringify(rig.contactReading())}`)
  tick('eat',180)
  assert.ok(rig.contactReading().pawGap<.1,`eating ${JSON.stringify(rig.contactReading())}`)
  rig.setCarrying(false);tick('hold',120)
  assert.ok(rig.contactReading().pawGap<.1,`stone ${JSON.stringify(rig.contactReading())}`)
 }finally{rig.dispose()}
})
