import test from 'node:test'
import assert from 'node:assert/strict'
import {seededRandom,habitatAt,shoreHeight,windField,stepDrift,shoreSeasons} from '../src/shoreStudyModel.ts'
test('a seed produces a reproducible sampling sequence, with different seeds yielding different arrangements',()=>{
 const a=seededRandom(1729),b=seededRandom(1729),c=seededRandom(1730)
 const aa=Array.from({length:100},a),bb=Array.from({length:100},b),cc=Array.from({length:100},c)
 assert.deepEqual(aa,bb);assert.notDeepEqual(aa,cc);assert.ok(aa.every(x=>x>=0&&x<1))
})
test('habitat masks exclude submerged terrestrial vegetation and put kelp in a depth band',()=>{
 let trees=0,kelp=0
 for(let x=-15;x<15;x+=.4)for(let z=-20;z<10;z+=.4){const a=habitatAt(x,z)
  assert.ok(Number.isFinite(a.height)&&Number.isFinite(a.slope));if(a.tree){trees++;assert.ok(a.height>.68&&a.depth<0&&a.slope<.48)}
  if(a.grass)assert.ok(a.depth<0)
  if(a.kelp){kelp++;assert.ok(a.depth>.65&&a.depth<2.5)}
 }
 assert.ok(trees>100&&kelp>100)
})
test('rising tide changes exposure without changing the terrain',()=>{
 let flooded=0
 for(let x=-10;x<10;x+=.1)for(let z=-5;z<-1;z+=.1){const low=habitatAt(x,z,-.35),high=habitatAt(x,z,.45);assert.equal(low.height,high.height);assert.ok(Math.abs(high.depth-low.depth-.8)<1e-10);if(low.depth<0&&high.depth>0)flooded++}
 assert.ok(flooded>100)
})
test('one calm field stops environmental drift; stronger wind changes drift while preserving water clearance',()=>{
 assert.equal(windField(1,2,3,0),0)
 const start={x:1.2,z:1.4,vx:0,vz:0}
 let calm={...start},windy={...start}
 for(let i=0;i<60*180;i++){calm=stepDrift(calm,1/60,i/60,0,0);windy=stepDrift(windy,1/60,i/60,1.5,0);assert.ok(Number.isFinite(windy.x));assert.ok(-shoreHeight(windy.x,windy.z)>.38)}
 assert.deepEqual(calm,start);assert.ok(windy.x>calm.x+.5);assert.ok(windy.x<6)
})
test('drift is stable across ordinary frame rates and winter exposes branches',()=>{
 function run(dt){let s={x:1.2,z:1.4,vx:0,vz:0};for(let t=0;t<20-dt/2;t+=dt)s=stepDrift(s,dt,t,.8,0);return s}
 const a=run(1/30),b=run(1/60);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.02)
 assert.ok(shoreSeasons.winter.leafFraction<shoreSeasons.autumn.leafFraction);assert.ok(shoreSeasons.winter.sunHeight<shoreSeasons.summer.sunHeight)
})
