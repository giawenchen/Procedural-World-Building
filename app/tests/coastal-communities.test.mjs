import test from 'node:test'
import assert from 'node:assert/strict'
import {createNativeHabitat,defaultNativeHabitat} from '../src/nativeHabitat.ts'
import {createCoastalCommunities,communityPatchWeight} from '../src/coastalCommunities.ts'

test('community centres are deterministic, immersed, separated and respond to coast shape',()=>{
 const baseline=createCoastalCommunities(createNativeHabitat(defaultNativeHabitat))
 assert.deepEqual(baseline,createCoastalCommunities(createNativeHabitat(defaultNativeHabitat)))
 assert.notDeepEqual(baseline,createCoastalCommunities(createNativeHabitat({...defaultNativeHabitat,shelf:.85,mouth:.2})))
 for(const seed of [4822,4823,91])for(const shelf of [.2,.8]){
  const world=createNativeHabitat({...defaultNativeHabitat,seed,shelf}),centres=createCoastalCommunities(world)
  assert.equal(new Set(centres.map(c=>c.kind)).size,4)
  for(const c of centres){assert.ok(c.depth>=1);assert.equal(c.depth,-world.bed(c.x,c.z))}
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert.ok(Math.hypot(centres[i].x-centres[j].x,centres[i].z-centres[j].z)>3)
 }
})
test('provinces differ in relief, substrate and vegetation footprint, not just paint',()=>{
 const w=createNativeHabitat(defaultNativeHabitat),cs=createCoastalCommunities(w)
 const relief=c=>{const ys=[];for(let x=-2.5;x<=2.5;x+=.5)for(let z=-2.5;z<=2.5;z+=.5)ys.push(w.bed(c.x+x,c.z+z));return Math.max(...ys)-Math.min(...ys)}
 const sand=cs.find(c=>c.kind==='sand'),reef=cs.find(c=>c.kind==='reef'),forest=cs.find(c=>c.kind==='channel'),meadow=cs.find(c=>c.kind==='shelter')
 assert.ok(forest.depth>sand.depth+3)
 assert.ok(relief(reef)>relief(sand)*3)
 assert.ok(relief(meadow)>relief(sand)*2)
 assert.equal(w.substrate(sand.x+2,sand.z),'sand')
 assert.equal(w.substrate(reef.x+2,reef.z),'rock')
 const coverage=c=>{let n=0;for(let x=-4;x<=4;x+=.2)for(let z=-4;z<=4;z+=.2)if(communityPatchWeight(c.x+x,c.z+z,c,0)>.1)n++;return n}
 assert.ok(coverage(meadow)>coverage(sand)*1.5)
 for(const c of [sand,meadow])for(let z=-3;z<=3;z+=.2)assert.ok(communityPatchWeight(c.x,c.z+z,c,0)<.1)
})
test('rendered stands have accepted roots after real rock intersections, with bounded density',async()=>{
 const {createServer}=await import('vite'),THREE=await import('three')
 const server=await createServer({server:{middlewareMode:true},appType:'custom'})
 try{
  const {createBirthdayHabitat}=await server.ssrLoadModule('/src/BirthdayHabitat.ts')
  const world=createNativeHabitat(defaultNativeHabitat),habitat=createBirthdayHabitat(new THREE.Scene(),world)
  assert.equal(habitat.communities.length,4)
  for(const patch of habitat.kelpPatches){
   assert.ok(patch.children.length>=3,'each stand remains a stand after placement exclusions')
   assert.ok(patch.children.length<=8,'local maximum avoids opaque plant walls')
   for(const plant of patch.children)assert.ok(patch.position.y+plant.position.y<-.9,'roots are submerged')
  }
  assert.equal(habitat.plants.length,2)
  for(const patch of habitat.plants)assert.ok(patch.userData.acceptedRoots>=20,'both meadows survive substrate and corridor exclusions')
  const meadow=habitat.plants.find(p=>p.userData.community==='shelter'),sand=habitat.plants.find(p=>p.userData.community==='sand')
  assert.ok(meadow.userData.acceptedRoots>sand.userData.acceptedRoots)
  for(const patch of habitat.kelpPatches){
   assert.ok(['reef','channel'].includes(patch.userData.community),'tall growth excluded from sandy provinces')
   for(const plant of patch.children){
    const x=patch.position.x+plant.position.x,z=patch.position.z+plant.position.z
    assert.equal(world.provinceAt(x,z)?.kind,patch.userData.community,'roots cannot spill across province boundaries')
   }
  }
 }finally{await server.close()}
})
