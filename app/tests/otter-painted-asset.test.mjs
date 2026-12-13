import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OtterClipRig } from '../src/OtterClipRig.ts'

// The painted otter on the cove skeleton: art/otter-cove-rig/painted/export_game.py writes this file.
const file = readFileSync(new URL('../public/otter-cove/otter-painted.glb', import.meta.url))
const jsonLength = file.readUInt32LE(12)
const gltf = JSON.parse(file.subarray(20, 20 + jsonLength).toString())
const classicFile = readFileSync(new URL('../public/otter-cove/otter.glb', import.meta.url))
const classic = JSON.parse(classicFile.subarray(20, 20 + classicFile.readUInt32LE(12)).toString())

const CLIPS = { eat: 3.5, forage: 2.5, groom: 5.5, idle_float: 9, look: 5, roll: 3.5, sleep: 6, swim: 1, wake: 2.75 }
const duration = animation => Math.max(...animation.samplers.map(sampler => gltf.accessors[sampler.input].max[0]))

test('the painted otter keeps the cove skeleton and its nine clips', () => {
  assert.equal(gltf.skins.length, 1)
  const names = file => file.skins[0].joints.map(index => file.nodes[index].name).sort()
  assert.deepEqual(names(gltf), names(classic), 'the same 47 bones, by name')
  assert.deepEqual(gltf.animations.map(animation => animation.name).sort(), Object.keys(CLIPS))
  for (const animation of gltf.animations) {
    assert.ok(Math.abs(duration(animation) - CLIPS[animation.name]) < 1e-3, `${animation.name} lasts ${CLIPS[animation.name]} s`)
    assert.equal(animation.channels.length, 47 * 3, `${animation.name} moves all 47 bones`)
  }
})

test('every part can be painted, skinned and given the shared otter material', () => {
  assert.deepEqual(gltf.materials.map(material => material.name).sort(), ['ink', 'painted', 'rock', 'whisker', 'white'])
  assert.equal(gltf.images, undefined, 'the coats are separate images, not inside the file')
  for (const primitive of gltf.meshes[0].primitives) {
    for (const attribute of ['TEXCOORD_0', '_FUR', 'JOINTS_0', 'WEIGHTS_0']) assert.ok(attribute in primitive.attributes, attribute)
    assert.ok(!('JOINTS_1' in primitive.attributes), 'no vertex follows more than four bones')
  }
  for (const coat of ['classic_adult', 'pup_natal_coat', 'dark_black_brown', 'grizzled_elder', 'reddish_yellow_brown', 'rare_pale']) {
    assert.ok(readFileSync(new URL(`../public/otter-cove/coats/${coat}.png`, import.meta.url)).length > 1e5, `${coat} coat`)
  }
})

test('the bay rig plays the painted otter through floating, swimming and eating', async () => {
  const fetchFile = GLTFLoader.prototype.loadAsync
  GLTFLoader.prototype.loadAsync = function () { return this.parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), '') }
  let rig
  try { rig = new OtterClipRig({ painted: 'classic_adult' }); await rig.ready } finally { GLTFLoader.prototype.loadAsync = fetchFile }
  const bone = name => rig.root.getObjectByName(name)
  rig.root.updateMatrixWorld(true)
  const turn = () => bone('Body').getWorldQuaternion(new THREE.Quaternion())
  const belly = new THREE.Vector3(0, 1, 0).applyQuaternion(turn().invert())
  const bellyUp = () => { rig.root.updateMatrixWorld(true); return belly.clone().applyQuaternion(turn()).y }
  const run = (mode, seconds, speed = 0) => { for (let i = 0; i < seconds * 60; i++) rig.update(i / 60, 1 / 60, mode, speed) }
  run('hold', 1)
  assert.equal(rig.playing, 'idle_float')
  assert.equal(rig.rock.uniforms.grow.value, 1, 'the rock is out while floating')
  run('swim', 2.5, .5)
  assert.equal(rig.playing, 'swim')
  assert.ok(bellyUp() < -.8, 'the swimmer is belly down')
  rig.setCarrying(true)
  run('eat', 3)
  assert.equal(rig.playing, 'eat')
  assert.ok(bellyUp() > .8, 'the eater is belly up')
  const paws = ['PawL', 'PawR'].map(name => bone(name).getWorldPosition(new THREE.Vector3()))
  assert.ok(rig.getGripWorldPosition().distanceTo(paws[0].add(paws[1]).multiplyScalar(.5)) < .2, 'the food lies between the paws')
  rig.dispose()
})

test('eyes stay round when open and exchange completely for curved lids across clip fades',async()=>{
 const original=GLTFLoader.prototype.loadAsync
 GLTFLoader.prototype.loadAsync=function(){return this.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')}
 let rig
 try{rig=new OtterClipRig({painted:'classic_adult'});await rig.ready}finally{GLTFLoader.prototype.loadAsync=original}
 let open=0,closed=0
 try{
  for(const pose of ['float','sleep','swim','eat','float'])for(let frame=0;frame<360;frame++){
   rig.update(frame/60,1/60,pose,.4)
   for(const side of ['L','R']){
    const eye=rig.root.getObjectByName(`Eye${side}`),lid=rig.root.getObjectByName(`Lid${side}`)
    assert.ok(eye&&lid)
    assert.ok(eye.position.distanceTo(lid.position)<.25,'eye clearance must not accumulate across frames')
    const e=eye.scale.x,l=lid.scale.x
    assert.ok(e===0||e===1);assert.equal(e+l,1)
    assert.deepEqual(eye.scale.toArray(),[e,e,e]);assert.deepEqual(lid.scale.toArray(),[l,l,l])
    if(e)open++;else closed++
   }
  }
  assert.ok(open>0&&closed>0,'keep blinking and sustained sleep, not a permanently frozen expression')
 }finally{rig.dispose()}
})
