import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const bytes = readFileSync(new URL('../public/birthday/sekiu-rig.glb', import.meta.url))
const jsonLength = bytes.readUInt32LE(12)
const gltf = JSON.parse(bytes.subarray(20,20+jsonLength).toString())
const bin = bytes.subarray(28+jsonLength)
function values(index) {
  const a=gltf.accessors[index],v=gltf.bufferViews[a.bufferView]
  const widths={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}, n=widths[a.type]
  const sizes={5121:1,5123:2,5126:4},size=sizes[a.componentType]
  const read={5121:'readUInt8',5123:'readUInt16LE',5126:'readFloatLE'}[a.componentType]
  assert.ok(read,`supported accessor ${a.componentType}`)
  return Array.from({length:a.count},(_,i)=>Array.from({length:n},(_,c)=>bin[read]((v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||n*size)+c*size)))
}
test('the exported character retains the articulated neck and limb joints and blinking eyes with matching highlights',()=>{
 assert.equal(bytes.readUInt32LE(0),0x46546c67)
 const names=gltf.skins[0].joints.map(i=>gltf.nodes[i].name)
 for(const name of ['Root','Spine','Chest','NeckBase','Neck','Head','Arm.L','Paw.L','Arm.R','Paw.R','Foot.L','Foot.R','Tail','Tail.tip'])assert.ok(names.includes(name),name)
 assert.ok(gltf.meshes.some(m=>m.extras?.targetNames?.includes('Chew')))
 assert.ok(gltf.meshes.some(m=>m.extras?.targetNames?.includes('Relaxed')))
 assert.equal(gltf.meshes.filter(m=>m.extras?.targetNames?.includes('Closed')).length,4)
 assert.ok(bytes.length<1024*1024,'keep character under 1 MB')
})
test('every skin weight is normalized and every vertex and joint reference is valid',()=>{
 for(const mesh of gltf.meshes)for(const p of mesh.primitives){
   for(const pos of values(p.attributes.POSITION))assert.ok(pos.every(Number.isFinite),mesh.name)
   for(const w of values(p.attributes.WEIGHTS_0))assert.ok(Math.abs(w.reduce((s,n)=>s+n,0)-1)<1e-4,mesh.name)
   for(const j of values(p.attributes.JOINTS_0))assert.ok(j.every(n=>n>=0&&n<gltf.skins[0].joints.length),mesh.name)
 }
})
