import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createCoastalSnow } from '../src/coastalSnow.ts'
import { createCoastalForest } from '../src/coastalForest.ts'
import { defaultBayEnvironment, deriveBayEnvironment } from '../src/bayEnvironment.ts'
import { createNativeHabitat, defaultNativeHabitat } from '../src/nativeHabitat.ts'

const winter=deriveBayEnvironment({...defaultBayEnvironment,month:1})
const snow=deriveBayEnvironment({...defaultBayEnvironment,month:1,weather:'snow'})
const summer=deriveBayEnvironment({...defaultBayEnvironment,month:7})
const bounds={minX:-6,maxX:6,minZ:-6,maxZ:6}
const options={bounds,patchCount:45,seed:93}
function activeVertices(layer) {
  const g=layer.group.children[0].geometry,p=g.getAttribute('position'),index=g.getIndex()
  return Array.from({length:g.drawRange.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,index.getX(i)))
}

test('ground snow conforms to sampled relief, leaves the moving tide rim exposed, and clears in summer',()=>{
  const bed=(x,z)=>1.7+x*.18+Math.sin(z*.5)*.1
  const layer=createCoastalSnow(bed,options)
  layer.update(snow,0)
  const original=activeVertices(layer)
  assert.ok(original.length>100)
  for(const p of original)assert.ok(Math.abs(p.y-bed(p.x,p.z)-.022)<1e-6)
  layer.update(snow,1.5)
  const high=activeVertices(layer)
  assert.ok(high.length>0&&high.length<original.length)
  for(const p of high)assert.ok(p.y>1.5+.28+.021)
  layer.update(snow,8);assert.equal(layer.group.visible,false);assert.equal(activeVertices(layer).length,0)
  layer.update(snow,0);assert.equal(activeVertices(layer).length,original.length)
  layer.update(summer,0);assert.equal(layer.group.visible,false)
  layer.dispose()
})

test('seasonal dusting stays high and is much sparser than explicit snowfall',()=>{
  const bed=(x)=>1.5+x*.1,layer=createCoastalSnow(bed,options)
  layer.update(winter);const light=activeVertices(layer)
  assert.ok(light.length>0)
  for(const p of light)assert.ok(p.y>1.45+.021)
  layer.update(snow);assert.ok(activeVertices(layer).length>light.length*3)
  layer.dispose()
})

test('snow uses actual rock tops, rejects walls and does not bridge unsupported gaps',()=>{
  const rock=(x,z)=>Math.abs(x)<2&&Math.abs(z)<2?1.3:-2
  const layer=createCoastalSnow(()=>-2,{...options,sampleSurface:rock,patchCount:90})
  layer.update(snow)
  const points=activeVertices(layer);assert.ok(points.length>0)
  for(let i=0;i<points.length;i+=3) {
    const triangle=points.slice(i,i+3),center=triangle.reduce((s,p)=>s.add(p),new T.Vector3()).divideScalar(3)
    for(const p of [...triangle,center])assert.ok(Math.abs(p.y-rock(p.x,p.z)-.022)<1e-6)
  }
  const cliff=createCoastalSnow(x=>x*3,options);cliff.update(snow)
  assert.equal(activeVertices(cliff).length,0)
  const ocean=createCoastalSnow(()=>-2,options);ocean.update(snow)
  assert.equal(ocean.group.visible,false)
  for(const item of [layer,cliff,ocean])item.dispose()
})

test('snow follows seeded native bed hills across coast parameter settings',()=>{
  for(const region of ['north-pacific','california'])for(const exposure of ['sheltered','exposed']) {
    const world=createNativeHabitat({...defaultNativeHabitat,region,exposure})
    const layer=createCoastalSnow(world.bed,{seed:4822,patchCount:70,bounds:{minX:-24,maxX:24,minZ:-28,maxZ:8}})
    layer.update(snow,.4)
    const points=activeVertices(layer);assert.ok(points.length>0)
    for(const p of points) {
      assert.ok(p.y>.4+.28+.021)
      assert.ok(Math.abs(p.y-world.bed(p.x,p.z)-.022)<2e-5)
    }
    layer.dispose()
  }
})

test('seeded snow is reproducible and weather updates preserve surface geometry',()=>{
  const a=createCoastalSnow(()=>2,options),b=createCoastalSnow(()=>2,options)
  const c=createCoastalSnow(()=>2,{...options,seed:94})
  const position=item=>item.group.children[0].geometry.getAttribute('position').array
  assert.deepEqual(position(a),position(b));assert.notDeepEqual(position(a),position(c))
  const before=position(a).slice();a.update(winter);a.update(snow,1)
  assert.deepEqual(position(a),before)
  for(const item of [a,b,c])item.dispose()
})

test('mixed groves keep evergreen crowns but expose real broadleaf branches in winter',()=>{
  const forest=createCoastalForest(()=>2)
  const find=name=>forest.group.getObjectByName(name)
  const leaves=find('Seasonal broadleaf patches'),evergreens=find('Broad clumped conifer crowns')
  const caps=find('Snow resting on evergreen crowns'),branches=find('Snow on bare branches')
  assert.ok(leaves.count>0&&evergreens.count>0)
  forest.update(0,.4,0,0,summer);assert.equal(leaves.visible,true);assert.equal(caps.visible,false)
  forest.update(1,.4,0,0,winter);assert.equal(leaves.visible,false);assert.equal(evergreens.visible,true)
  const dust=caps.count
  forest.update(2,.4,0,0,snow);assert.ok(caps.count>dust*3);assert.equal(branches.visible,true)
  assert.ok(caps.geometry.getAttribute('position').count>0)
  const b=caps.geometry.getAttribute('position'),g=evergreens.geometry.getAttribute('position')
  for(let i=0;i<b.count;i++) {
    let attached=false
    for(let j=0;j<g.count;j++)if(Math.abs(b.getX(i)-g.getX(j))<1e-6&&Math.abs(b.getZ(i)-g.getZ(j))<1e-6&&Math.abs(b.getY(i)-g.getY(j)-.012)<1e-6)attached=true
    assert.ok(attached,'snow cap vertices sit on the crown upper surface')
  }
  forest.update(3,.4);assert.equal(leaves.visible,true);assert.equal(caps.visible,false);assert.equal(branches.visible,false)
  forest.dispose()
})

test('forest geometry is reproducible, empty forests are safe and seasonal pigments differ',()=>{
  const forest=createCoastalForest(()=>2)
  const leaves=forest.group.getObjectByName('Seasonal broadleaf patches')
  const shader={uniforms:{},fragmentShader:'#include <color_fragment>',vertexShader:'#include <begin_vertex>'}
  leaves.material.onBeforeCompile(shader)
  const pigments=[]
  for(const month of [4,7,10]) {
    const env=deriveBayEnvironment({...defaultBayEnvironment,month})
    forest.update(0,0,0,0,env);pigments.push(shader.uniforms.forestTint.value.getHex())
  }
  assert.equal(new Set(pigments).size,3)
  const again=createCoastalForest(()=>2)
  assert.deepEqual(leaves.instanceMatrix.array,again.group.getObjectByName(leaves.name).instanceMatrix.array)
  const empty=createCoastalForest(()=>-1);empty.update(0,0,0,0,snow)
  assert.equal(empty.group.getObjectByName('Snow resting on evergreen crowns').count,0)
  for(const item of [forest,again,empty])item.dispose()
})
