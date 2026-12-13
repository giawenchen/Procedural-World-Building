import test from 'node:test'
import assert from 'node:assert/strict'
import {createNativeHabitat,defaultNativeHabitat,nativeRegionForSpecies} from '../src/nativeHabitat.ts'
import {createBayEcology,stepBayEcology} from '../src/bayEcology.ts'
const samples=w=>Array.from({length:100},(_,i)=>[w.bed(i%10*2-9,Math.floor(i/10)*2-12),w.substrate(i%10*2-9,Math.floor(i/10)*2-12)])
test('region and seed reproduce coast, substrate, kelp sites; seed changes actual terrain',()=>{
 const a=createNativeHabitat(defaultNativeHabitat),b=createNativeHabitat({...defaultNativeHabitat})
 assert.deepEqual(samples(a),samples(b));assert.deepEqual(a.kelpSites,b.kelpSites)
 assert.notDeepEqual(samples(a),samples(createNativeHabitat({...defaultNativeHabitat,seed:4823})))
 assert.notDeepEqual(samples(a),samples(createNativeHabitat({...defaultNativeHabitat,exposure:'exposed'})))
})
test('species routing excludes river otters and belugas from sea-otter habitat',()=>{
 assert.equal(nativeRegionForSpecies('Northern sea otter'),'north-pacific')
 assert.equal(nativeRegionForSpecies('Southern sea otter'),'california')
 assert.equal(nativeRegionForSpecies('North American river otter'),null)
 assert.equal(nativeRegionForSpecies('Beluga whale'),null)
})
test('all profiles keep land, navigable water, attached separated kelp and finite ecology',()=>{
 for(const region of ['north-pacific','california'])for(const exposure of ['sheltered','exposed'])for(const seed of [1,4822,4823,999999]){
  const w=createNativeHabitat({region,exposure,seed})
  assert.ok(w.bed(0,0)<-3);assert.ok(w.bed(0,-20)>.8)
  assert.ok(w.kelpSites.length>=3)
  for(const [i,p] of w.kelpSites.entries()){
   assert.equal(w.substrate(p.x,p.z),'rock');assert.ok(w.bed(p.x,p.z)<-1.3)
   for(const q of w.kelpSites.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>=2.2)
  }
  const eco=createBayEcology(seed,w.bed,w.substrate);assert.equal(eco.patches.length,24)
  for(const p of eco.patches){assert.equal(p.bed,w.bed(p.x,p.z));assert.equal(p.substrate,w.substrate(p.x,p.z))}
  stepBayEcology(eco,{turbidity:.3,tide:0,light:.7},30)
  assert.ok(eco.patches.every(p=>Number.isFinite(p.kelp)&&p.kelp>=0&&p.kelp<=1&&p.urchins>=0))
 }
})
test('flow stops on land, bends near rocks, slows in their lee and reverses with forcing',()=>{
 const w=createNativeHabitat(defaultNativeHabitat),o=[{x:0,z:0,radius:1,top:2}]
 assert.deepEqual(w.flowAt(0,-20,1,0,0,o),{x:0,z:0})
 assert.deepEqual(w.flowAt(0,0,1,0,0,o),{x:0,z:0})
 const side=w.flowAt(1.3,.6,1,0,0,o);assert.ok(Math.abs(side.x)>.05)
 const lee=w.flowAt(0,2,1,0,0,o),open=w.flowAt(0,2,1,0,0,[])
 assert.ok(Math.hypot(lee.x,lee.z)<Math.hypot(open.x,open.z)*.85)
 assert.ok(w.flowAt(0,3,1,180,0,[]).z<0)
 assert.deepEqual(w.flowAt(2,2,0,0,0,o),{x:0,z:0})
})

test('kept identity supports independent mouth, shelf and substrate interventions',()=>{
 const base=createNativeHabitat(defaultNativeHabitat)
 for(const control of ['mouth','shelf','rockiness']){
  const w=createNativeHabitat({...defaultNativeHabitat,[control]:.95})
  assert.equal(w.config.seed,base.config.seed)
  assert.notDeepEqual(samples(w),samples(base),control+' must change the sampled habitat')
  assert.deepEqual(samples(w),samples(createNativeHabitat({...defaultNativeHabitat,[control]:.95})))
 }
 const narrow=createNativeHabitat({...defaultNativeHabitat,mouth:.1}),wide=createNativeHabitat({...defaultNativeHabitat,mouth:.9})
 const speed=w=>Math.hypot(...Object.values(w.flowAt(0,-3,1,0,0)))
 assert.ok(speed(wide)>speed(narrow)*1.3,'opening admits measurably more forcing to the inner bay')
})

test('shape controls remain bounded and extreme combinations keep a finite connected bay',()=>{
 for(const mouth of [0,1])for(const shelf of [0,1])for(const rockiness of [0,1]){
  const w=createNativeHabitat({...defaultNativeHabitat,mouth,shelf,rockiness})
  assert.ok(w.bed(0,0)<-.8);assert.ok(w.bed(0,-22)>.5)
  const e=createBayEcology(4822,w.bed,w.substrate)
  assert.ok(e.patches.length>12)
  for(const p of e.patches){assert.ok(Number.isFinite(p.bed));assert.equal(w.substrate(p.x,p.z),p.substrate)}
 }
 const w=createNativeHabitat({...defaultNativeHabitat,mouth:NaN,shelf:-99,rockiness:99})
 assert.equal(w.config.mouth,.5);assert.equal(w.config.shelf,0);assert.equal(w.config.rockiness,1)
})

const fieldPoints=Array.from({length:625},(_,i)=>({x:i%25-12,z:Math.floor(i/25)-20}))
test('habitat field is deterministic, bounded and leaves terrain, zones and placement intact',()=>{
 for(const region of ['north-pacific','california'])for(const exposure of ['sheltered','exposed']){
  const config={...defaultNativeHabitat,region,exposure}
  const a=createNativeHabitat(config),b=createNativeHabitat(config)
  const before=fieldPoints.map(({x,z})=>[a.bed(x,z),a.substrate(x,z),a.zoneAt(x,z)])
  const sites=structuredClone(a.kelpSites)
  for(const {x,z} of fieldPoints){
   const s=a.sampleHabitat(x,z)
   assert.deepEqual(Object.keys(s).sort(),['depth','substrate','light','sandWeight','reefWeight','kelpSuitability','eelgrassSuitability'].sort())
   assert.deepEqual(s,b.sampleHabitat(x,z))
   assert.deepEqual(s,a.sampleHabitat(x,z,0,.15))
   assert.equal(s.depth,Math.max(0,-a.bed(x,z)))
   assert.equal(s.substrate,a.substrate(x,z))
   for(const key of ['light','sandWeight','reefWeight','kelpSuitability','eelgrassSuitability'])assert.ok(Number.isFinite(s[key])&&s[key]>=0&&s[key]<=1,key)
  }
  assert.deepEqual(fieldPoints.map(({x,z})=>[a.bed(x,z),a.substrate(x,z),a.zoneAt(x,z)]),before)
  assert.deepEqual(a.kelpSites,sites)
 }
})

test('dry and exactly exposed seabeds have zero habitat suitability; tide restores immersion',()=>{
 const w=createNativeHabitat(defaultNativeHabitat)
 for(const {x,z} of fieldPoints){
  const height=w.bed(x,z)
  for(const tide of [height-2,height]){
   const s=w.sampleHabitat(x,z,tide)
   assert.equal(s.depth,0);assert.equal(s.light,1)
   for(const key of ['sandWeight','reefWeight','kelpSuitability','eelgrassSuitability'])assert.equal(s[key],0)
  }
  const wet=w.sampleHabitat(x,z,height+2)
  assert.ok(Math.abs(wet.depth-2)<1e-12)
  assert.ok(wet.kelpSuitability+wet.eelgrassSuitability>0)
 }
})

test('habitat light matches live ecology attenuation at submerged patches',()=>{
 for(const region of ['north-pacific','california'])for(const exposure of ['sheltered','exposed']){
  const w=createNativeHabitat({...defaultNativeHabitat,region,exposure})
  const ecology=createBayEcology(w.config.seed,w.bed,w.substrate)
  assert.ok(ecology.patches.length>0)
  for(const tide of [0,.75])for(const turbidity of [0,.15,.5,1]){
   stepBayEcology(ecology,{tide,turbidity,light:1},0)
   for(const patch of ecology.patches){
    const s=w.sampleHabitat(patch.x,patch.z,tide,turbidity)
    assert.ok(s.depth>0)
    assert.equal(s.depth,patch.depth)
    assert.equal(s.light,patch.light)
    assert.equal(s.light,Math.exp(-(.10+1.1*turbidity)*s.depth))
   }
  }
 }
})

test('light attenuates exponentially with depth and turbidity reduces both plant scores',()=>{
 const w=createNativeHabitat(defaultNativeHabitat)
 for(const {x,z} of fieldPoints){
  const height=w.bed(x,z),clear=w.sampleHabitat(x,z,height+2,0)
  const turbid=w.sampleHabitat(x,z,height+2,.8),veryTurbid=w.sampleHabitat(x,z,height+2,2)
  assert.ok(turbid.light<clear.light);assert.ok(veryTurbid.light<turbid.light)
  assert.equal(turbid.substrate,clear.substrate)
  assert.equal(turbid.sandWeight,clear.sandWeight);assert.equal(turbid.reefWeight,clear.reefWeight)
  for(const key of ['kelpSuitability','eelgrassSuitability']){
   if(clear[key]>0){assert.ok(turbid[key]<clear[key]);assert.ok(veryTurbid[key]<turbid[key])}
   else assert.equal(turbid[key],0)
  }
  const deeper=w.sampleHabitat(x,z,height+4,0)
  assert.ok(deeper.light<clear.light)
  assert.ok(Math.abs(deeper.light-clear.light**2)<1e-12)
  assert.deepEqual(w.sampleHabitat(x,z,height+2,-1),clear)
 }
})

test('rock gates kelp, sand gates eelgrass, and steep or deep beds reduce suitability',()=>{
 for(const region of ['north-pacific','california'])for(const exposure of ['sheltered','exposed']){
  const w=createNativeHabitat({...defaultNativeHabitat,region,exposure})
  const groups={rock:[],sand:[]}
  for(const {x,z} of fieldPoints){
   const height=w.bed(x,z),s=w.sampleHabitat(x,z,height+2)
   if(s.substrate==='rock'){
    assert.equal(s.sandWeight,0);assert.equal(s.eelgrassSuitability,0)
    assert.equal(s.reefWeight,1);assert.ok(s.kelpSuitability>0)
   }else{
    assert.equal(s.reefWeight,0);assert.equal(s.kelpSuitability,0)
    assert.equal(s.sandWeight,1);assert.ok(s.eelgrassSuitability>0)
   }
   const g=w.slope(x,z)
   groups[s.substrate].push({steepness:Math.hypot(g.x,g.z),sample:s})
   const deep=w.sampleHabitat(x,z,height+9)
   assert.ok(deep.kelpSuitability<s.kelpSuitability||s.kelpSuitability===0)
   assert.equal(deep.eelgrassSuitability,0)
   const abyss=w.sampleHabitat(x,z,height+12)
   assert.equal(abyss.kelpSuitability,0);assert.equal(abyss.eelgrassSuitability,0)
  }
  for(const [material,key] of [['rock','kelpSuitability'],['sand','eelgrassSuitability']]){
   const points=groups[material].sort((a,b)=>a.steepness-b.steepness)
   assert.ok(points.length>1,material+' represented')
   assert.ok(points.at(-1).steepness>points[0].steepness+.1)
   assert.ok(points.at(-1).sample[key]<points[0].sample[key])
  }
 }
})

test('offshore shelf break and inland shoulders add connected relief beyond the inner habitats',()=>{
 for(const seed of [1,4822,4823]){
  const w=createNativeHabitat({...defaultNativeHabitat,seed})
  assert.ok(w.bed(0,17)<-8,'offshore ravine provides a deeper water column')
  assert.ok(w.bed(12,-29)>4,'inland shoulder has real elevation')
  for(let z=8;z<20;z+=.2){
   assert.ok(Number.isFinite(w.bed(0,z)))
   assert.ok(Math.abs(w.bed(0,z+.2)-w.bed(0,z))<1,'shelf break is continuous')
  }
 }
})
