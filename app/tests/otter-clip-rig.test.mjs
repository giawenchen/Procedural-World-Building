import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OtterClipRig } from '../src/OtterClipRig.ts'

// The rig is tested with the real exported otter, read from disk instead of fetched.
const bytes = readFileSync(new URL('../public/otter-cove/otter.glb', import.meta.url))
const fetchFile = GLTFLoader.prototype.loadAsync
async function makeRig() {
  GLTFLoader.prototype.loadAsync = function () {
    return this.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
  }
  try {
    const rig = new OtterClipRig()
    await rig.ready
    return rig
  } finally {
    GLTFLoader.prototype.loadAsync = fetchFile
  }
}

const STEP = 1 / 60
// The loader drops the dot from bone names such as "Paw.L".
const bone = (rig, name) => rig.root.getObjectByName(name.replace('.', ''))
const facing = new WeakMap()
/** Which way the belly faces in the world: +1 is up, -1 is down. Call once on the fresh rig. */
function bellyUp(rig) {
  rig.root.updateMatrixWorld(true)
  const turn = bone(rig, 'Body').getWorldQuaternion(new THREE.Quaternion())
  // A fresh rig floats belly up, so the world's up direction carried by the Body bone is the belly.
  if (!facing.has(rig)) facing.set(rig, new THREE.Vector3(0, 1, 0).applyQuaternion(turn.clone().invert()))
  return facing.get(rig).clone().applyQuaternion(turn).y
}
/** Run an activity for some seconds; returns the largest turn any watched bone made in one step. */
function run(rig, mode, seconds, speed = 0) {
  const watched = ['Body', 'Head', 'Chest'].map(name => bone(rig, name))
  let largest = 0
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    const before = watched.map(b => b.quaternion.clone())
    rig.update(i * STEP, STEP, mode, speed)
    watched.forEach((b, k) => { largest = Math.max(largest, b.quaternion.angleTo(before[k])) })
  }
  return largest
}

test('each activity plays its own keyed clip', async () => {
  const rig = await makeRig()
  bellyUp(rig)
  for (const [mode, clip] of [['hold', 'idle_float'], ['groom', 'groom'], ['look', 'look'], ['sleep', 'sleep'], ['eat', 'eat']]) {
    run(rig, mode, 1.5)
    assert.equal(rig.playing, clip, `${mode} plays ${clip}`)
    assert.ok(bellyUp(rig) > .8, `${mode} is played belly up`)
  }
  rig.dispose()
})

test('waking after sleep stretches once, then returns to the idle', async () => {
  const rig = await makeRig()
  run(rig, 'sleep', 2)
  run(rig, 'float', .5)
  assert.equal(rig.playing, 'wake')
  run(rig, 'float', 3.5)
  assert.equal(rig.playing, 'idle_float')
  rig.dispose()
})

test('swimming is reached by rolling over without a snap while the tool stays in the left paw', async () => {
  const rig = await makeRig()
  bellyUp(rig)
  run(rig, 'hold', 1)
  assert.equal(rig.contactReading().stoneVisible, true, 'the tool is visible while floating')
  let largest = run(rig, 'swim', .5, .5)
  assert.equal(rig.playing, 'roll', 'the roll clip carries the turn')
  largest = Math.max(largest, run(rig, 'swim', 1.5, .5))
  assert.equal(rig.playing, 'swim')
  assert.ok(bellyUp(rig) < -.8, 'the swimmer is belly down')
  assert.equal(rig.contactReading().stoneVisible, true, 'the tool stays held during swimming')
  // The roll turns the body about 150 degrees in two thirds of a second; a snap would be far larger.
  assert.ok(largest < .2, `largest turn in one step was ${largest.toFixed(3)} rad`)
  // Diving and searching stay belly down and do not roll again.
  largest = run(rig, 'dive', 1, .4)
  assert.equal(rig.playing, 'swim')
  largest = Math.max(largest, run(rig, 'forage', 1.5))
  assert.equal(rig.playing, 'forage')
  assert.ok(bellyUp(rig) < -.5)
  assert.ok(largest < .2, `largest turn in one step was ${largest.toFixed(3)} rad`)
  rig.dispose()
})

test('coming up to eat rolls back, preserving separate tool and meal ownership', async () => {
  const rig = await makeRig()
  bellyUp(rig)
  run(rig, 'swim', 2.5, .5)
  rig.setCarrying(true)
  const largest = run(rig, 'eat', 3)
  assert.equal(rig.playing, 'eat')
  assert.ok(bellyUp(rig) > .8, 'the eater is belly up')
  assert.ok(largest < .2, `largest turn in one step was ${largest.toFixed(3)} rad`)
  assert.ok(rig.food.visible)
  assert.equal(rig.contactReading().stoneVisible, true, 'food does not replace the tool')
  const paw = bone(rig, 'Paw.R').getWorldPosition(new THREE.Vector3())
  const grip = rig.getGripWorldPosition()
  assert.ok(grip.distanceTo(paw) < .2, 'the right paw reaches the shell rim')
  rig.dispose()
})

test('a swimmer tilts along its path, and a paused frame changes nothing', async () => {
  const rig = await makeRig()
  run(rig, 'swim', 2.5, .5)
  for (let i = 0; i < 90; i++) { rig.root.position.y -= .42 * STEP; rig.update(i * STEP, STEP, 'dive', .42) }
  assert.ok(rig.pose.rotation.x > .35 && rig.pose.rotation.x < .49, 'a steep descent stays a swimming pose instead of standing upright')
  for (let i = 0; i < 120; i++) { rig.root.position.y += .42 * STEP; rig.update(i * STEP, STEP, 'swim', .42) }
  assert.ok(rig.pose.rotation.x < -.35 && rig.pose.rotation.x > -.49, 'ascent stays below a near-vertical pitch')
  const bones = []
  rig.root.traverse(o => { if (o.isBone) bones.push(o) })
  const before = bones.map(b => b.quaternion.toArray())
  rig.update(100, 0, 'sleep', 0)
  assert.deepEqual(bones.map(b => b.quaternion.toArray()), before)
  rig.reset()
  assert.equal(rig.playing, 'idle_float')
  assert.equal(rig.pose.rotation.x, 0)
  rig.dispose()
})


test('a turning swimmer banks continuously and settles without accumulated spine offsets', async () => {
  const rig=await makeRig()
  run(rig,'swim',2.5,.6)
  let maxStep=0, previous=rig.pose.quaternion.clone()
  for(let i=0;i<120;i++){
    rig.root.rotation.y+=.6*STEP
    rig.root.position.x+=Math.sin(rig.root.rotation.y)*.6*STEP
    rig.root.position.z+=Math.cos(rig.root.rotation.y)*.6*STEP
    rig.update(i*STEP,STEP,'swim',.6)
    maxStep=Math.max(maxStep,previous.angleTo(rig.pose.quaternion));previous.copy(rig.pose.quaternion)
  }
  assert.ok(rig.pose.rotation.z < -.05 && rig.pose.rotation.z > -.2,'bank accompanies a smooth turn')
  assert.ok(maxStep<.03,'no sudden rigid-body bank step')
  run(rig,'swim',4,.6)
  assert.ok(Math.abs(rig.pose.rotation.z)<.002,'bank settles after the turn')
  const pose=rig.pose.quaternion.toArray()
  rig.update(100,0,'swim',0)
  assert.deepEqual(rig.pose.quaternion.toArray(),pose,'pause freezes the procedural body layer too')
  rig.reset();assert.ok(rig.flex.every(j=>j.applied.angleTo(new THREE.Quaternion())<1e-6))
  rig.dispose()
})


test('swimming deforms the spine and hips through a travelling cycle even on a straight path',async()=>{
 const rig=await makeRig();run(rig,'swim',3,.65)
 const chest=bone(rig,'Chest'),hips=bone(rig,'Hips')
 const samples=[]
 for(let i=0;i<120;i++){
  rig.root.position.z+=.65*STEP;rig.update(i*STEP,STEP,'swim',.65)
  samples.push([chest.quaternion.clone(),hips.quaternion.clone()])
 }
 const excursion=index=>Math.max(...samples.map(s=>s[index].angleTo(samples[0][index])))
 assert.ok(excursion(0)>.06,'chest has a readable stroke, not only root movement')
 assert.ok(excursion(1)>.16,'hindquarters articulate through the power/recovery stroke')
 assert.ok(Math.abs(rig.pose.rotation.x)<.01,'the test is level travel')
 run(rig,'float',5,0)
 assert.ok(rig.flex.every(j=>Math.abs(j.angle)<.002),'swim offsets settle before floating')
 rig.dispose()
})
