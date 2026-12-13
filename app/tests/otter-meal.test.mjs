import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as T from 'three'
import {OtterClipRig} from '../src/OtterClipRig.ts'
import {MEAL} from '../src/otterMealTiming.ts'

test('one shell remains visible through ascent; crack precedes eating and the tool survives grooming',async()=>{
 const bytes=readFileSync(new URL('../public/otter-cove/otter-painted.glb',import.meta.url)),original=GLTFLoader.prototype.loadAsync
 GLTFLoader.prototype.loadAsync=function(){return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')}
 let rig;try{rig=new OtterClipRig({painted:'classic_adult'});await rig.ready}finally{GLTFLoader.prototype.loadAsync=original}
 const beats=new Set(),gaps={};let closedBeforeImpact=true,openAfter=false
 try{
  for(const [phase,mode,duration] of [['swim','swim',2],['surface','swim',4],['eat','eat',MEAL.rub],['rest','float',3]]){
   for(let i=0;i<Math.ceil(duration*60);i++){
    const t=i/60;rig.setMealPhase(phase,t);rig.setCarrying(phase==='surface'||(phase==='eat'&&t<MEAL.eat));rig.update(t,1/60,mode,.3)
    const r=rig.contactReading();beats.add(r.handling);gaps[r.handling]=Math.max(gaps[r.handling]??0,r.pawGap)
    assert.ok(r.stoneVisible,`${phase}: lost tool`)
    if(phase==='surface')assert.ok(r.foodVisible,`ascent ${t}: lost shell`)
    if(phase==='eat'&&t<MEAL.knock)closedBeforeImpact&&=rig.lid.rotation.x===0
    if(phase==='eat'&&t>MEAL.open&&t<MEAL.eat)openAfter||=rig.lid.rotation.x<-.9
    if(phase==='eat'&&t>MEAL.discard+.7)assert.equal(r.foodVisible,false,'released shell should sink away')
    // The solve cannot stretch either limb to make an unreachable target appear satisfied.
    for(const side of ['L','R'])for(const name of ['UpperArm','Forearm'])assert.ok(rig.root.getObjectByName(name+side).scale.toArray().every(v=>Math.abs(v-1)<1e-5))
   }
  }
  assert.ok(closedBeforeImpact&&openAfter,'shell must open only after the blows')
  for(const beat of ['carry','place','knock','open','bite','discard','groom','rub','sleep'])assert.ok(beats.has(beat),`missing ${beat}`)
  for(const beat of ['carry','knock','groom','rub','sleep'])assert.ok(gaps[beat]<.065,`${beat} gap ${gaps[beat]}`)
  const p=rig.performance.stone.getWorldPosition(new T.Vector3());assert.ok(p.toArray().every(Number.isFinite))
 }finally{rig.dispose()}
})
