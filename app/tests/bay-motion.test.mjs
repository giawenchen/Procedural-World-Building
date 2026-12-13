import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stepBayMotion,advanceStroke,bayClearance} from '../src/bayMotion.ts'
const bed=()=>-1.7
const initial=()=>({x:0,y:.08,z:.45,heading:Math.PI+.35,speed:0,turn:0})
test('arrival turns continuously and reaches the dive point without a hard turn stop',()=>{
 let s=initial(),maxStep=0
 for(let i=0;i<1800;i++){const n=stepBayMotion(s,{x:1.15,y:.08,z:-.2},1/60,bed,[]);maxStep=Math.max(maxStep,Math.hypot(n.x-s.x,n.z-s.z));s=n}
 assert.ok(Math.hypot(s.x-1.15,s.z+.2)<.08);assert.ok(maxStep<.013)
})
test('rock footprint is respected over a full approach',()=>{
 const obstacles=[{x:0,z:-.8,radius:.45,top:1}];let s=initial()
 for(let i=0;i<1500;i++){s=stepBayMotion(s,{x:0,y:.08,z:-3},1/60,bed,obstacles);assert.ok(bayClearance(s.x,s.z,s.y,obstacles))}
 assert.ok(Math.hypot(s.x,s.z+3)<.15,'must reach the goal rather than merely stop outside the obstacle')
})
test('30 and 60 fps converge to the same arrival and preserve floor clearance',()=>{
 const run=hz=>{let s=initial();for(let i=0;i<hz*25;i++)s=stepBayMotion(s,{x:1.15,y:-1.24,z:-.63},1/hz,bed,[]);return s}
 const a=run(30),b=run(60);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.04);assert.ok(a.y>=-1.34&&b.y>=-1.34)
})
test('stroke phase remains continuous when speed changes after a long run',()=>{
 let p=900
 for(const speed of [0,1,0,.6]){const next=advanceStroke(p,speed,1/60);assert.ok(next>p&&next-p<.07);p=next}
})
