import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {createCoastalClam,createCoastalStone} from '../src/coastalProps.ts'
import {createDungenessCrab,settleOnSeabed} from '../src/bayDiscoveries.ts'

test('clam opens around its hinge while the lower valve stays fixed',()=>{
 const {group,lid}=createCoastalClam()
 group.updateMatrixWorld(true)
 const hinge=lid.getWorldPosition(new THREE.Vector3())
 const lower=group.children.find(c=>c!==lid), before=lower.matrixWorld.clone()
 const boxBefore=new THREE.Box3().setFromObject(group)
 lid.rotation.x=-.85;group.updateMatrixWorld(true)
 assert.ok(lid.getWorldPosition(new THREE.Vector3()).distanceTo(hinge)<1e-10)
 assert.deepEqual(lower.matrixWorld.elements,before.elements)
 assert.ok(new THREE.Box3().setFromObject(group).max.y>boxBefore.max.y+.04)
})
test('painted discoveries stay above a sloping seabed after placement',()=>{
 const bed=(x,z)=>-.8+x*.12+z*.09
 for(const object of [createCoastalClam().group,createCoastalStone(),createDungenessCrab()]){
  object.position.set(1,-1,-2);object.rotation.y=.6;settleOnSeabed(object,bed);object.updateMatrixWorld(true)
  const v=new THREE.Vector3();let minimum=Infinity
  object.traverse(child=>{if(!(child instanceof THREE.Mesh))return
   const p=child.geometry.getAttribute('position')
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(child.matrixWorld);minimum=Math.min(minimum,v.y-bed(v.x,v.z))}
  })
  assert.ok(minimum>=-.002,`buried geometry: ${minimum}`)
 }
})
