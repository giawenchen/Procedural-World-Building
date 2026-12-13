import test from 'node:test'
import assert from 'node:assert/strict'
import {makeHeistWorld, createHeistTimeline, collectTree, cloneHeist, placeMother, recoverHeist, heistMetrics, returnSiteReason} from '../src/forestHeistModel.ts'

function collected() {
  const w=makeHeistWorld()
  for(const p of w.ecology.plants.filter(p=>p.size>.7).slice(0,3)) assert.equal(collectTree(w,p.id),true)
  return w
}
test('collection conserves individuals and records finite seeds with parent identities',()=>{
  const w=collected(), ids=new Set([...w.ecology.plants,...w.cargo].map(p=>p.id))
  assert.equal(w.ecology.plants.length+w.cargo.length,w.initialCount)
  assert.equal(ids.size,w.initialCount);assert.equal(w.ecology.deaths,0);assert.equal(w.ecology.births,0)
  assert.equal(w.seeds.length,21)
  assert.ok(w.seeds.every(s=>w.cargo.some(p=>p.id===s.parentId)))
  assert.equal(collectTree(w,w.ecology.plants.find(p=>p.size>.7).id),false)
})
test('rewinding is reproducible, bounded and does not mutate the checkpoint',()=>{
  const w=collected(),before=JSON.stringify(w)
  const a=recoverHeist(w,17.3),b=recoverHeist(w,17.3)
  assert.deepEqual(a,b);assert.equal(JSON.stringify(w),before)
  assert.deepEqual(recoverHeist(w,90),recoverHeist(w,40))
  for(const t of [0,2.4,8,24,40]){
    const state=recoverHeist(w,t),m=heistMetrics(state)
    assert.equal(m.living+state.cargo.length,w.initialCount+m.births-m.deaths)
    assert.equal(new Set(state.ecology.plants.map(p=>p.id)).size,m.living)
    assert.ok(m.living<=300)
  }
})
test('returning a mother preserves identity, is not a birth, and rejects submerged sites',()=>{
  const w=collected(),p=w.cargo[0],n=w.ecology.plants.length
  assert.ok(returnSiteReason(w,50,50))
  assert.equal(placeMother(w,{id:p.id,x:50,z:50}),false)
  assert.equal(placeMother(w,{id:p.id,x:p.x,z:p.z}),true)
  assert.equal(w.ecology.plants.length,n+1);assert.equal(w.ecology.births,0)
  assert.equal(placeMother(w,{id:p.id,x:p.x,z:p.z}),false)
})
test('a forest with no parents or seeds cannot manufacture a happy ending',()=>{
  const w=makeHeistWorld();w.ecology.plants=[];w.seeds=[]
  const result=recoverHeist(w,40)
  assert.equal(result.ecology.plants.length,0);assert.equal(result.ecology.births,0)
})
test('unsuitable seeds expire without producing plants; viable births keep parent IDs',()=>{
  const w=collected();w.ecology.plants=[]
  for(const seed of w.seeds){seed.x=50;seed.z=50}
  const result=recoverHeist(w,15)
  assert.equal(result.ecology.births,0);assert.ok(result.seeds.every(s=>s.status==='lost'))
  const natural=recoverHeist(collected(),15)
  assert.ok(natural.ecology.births>0)
  assert.ok(natural.ecology.plants.filter(p=>p.age<15).every(p=>p.parentId!=null))
})
test('with/without returned-mother branches share an unmodified initial seed cohort',()=>{
  const w=collected(),p=w.cargo[0],same=cloneHeist(w)
  const a=recoverHeist(w,0),b=recoverHeist(w,0,{id:p.id,x:p.x,z:p.z})
  assert.deepEqual(a.seeds,b.seeds);assert.equal(b.ecology.plants.length,a.ecology.plants.length+1)
  assert.deepEqual(w,same)
})

test('cached timeline matches the fixed-step replay in both time directions',()=>{
 const w=collected(),sample=createHeistTimeline(w)
 for(const t of [0,5,17.3,3,40,12.8]) assert.deepEqual(sample(t),recoverHeist(w,t))
})
