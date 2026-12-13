import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { Otter } from '../src/otterWorld/otter.ts'

const input = (mode, extra = {}) => ({ mode, thrust: 0, cadence: 0, bend: new THREE.Vector3(), lookAt: null, reachAt: null, eaten: 0, ...extra })
const run = (otter, seconds, state, each) => {
  for (let t = 0; t < seconds; t += 1 / 60) { otter.update(1 / 60, state); each?.() }
}
const trunk = otter => otter.root.getObjectByName('trunk').geometry.getAttribute('position').array

test('the body stays well formed in every pose', () => {
  const otter = new Otter()
  const bend = new THREE.Vector3(.9, -.7, 0)
  for (const mode of ['float', 'swim', 'reach', 'carry', 'crack', 'eat', 'sleep']) {
    run(otter, 1.5, input(mode, { thrust: 1, cadence: 12, bend, reachAt: new THREE.Vector3(0, -.4, .5), lookAt: new THREE.Vector3(3, 2, 1) }))
    const vertices = trunk(otter)
    assert.ok(vertices.every(Number.isFinite), `${mode} produced a broken vertex`)
    assert.ok(vertices.every(v => Math.abs(v) < 2.5), `${mode} stretched the body`)
  }
})

test('a zero time step holds the pose, so pause freezes the otter', () => {
  const otter = new Otter()
  const state = input('swim', { thrust: 1, cadence: 10 })
  run(otter, 1, state)
  const before = Array.from(trunk(otter))
  const paw = otter.pawWorld(1, new THREE.Vector3()).clone()
  for (let i = 0; i < 30; i++) otter.update(0, state)
  assert.deepEqual(Array.from(trunk(otter)), before)
  assert.ok(otter.pawWorld(1, new THREE.Vector3()).distanceTo(paw) < 1e-9)
})

test('both paws stay on the shell while it is carried, tapped and eaten', () => {
  const otter = new Otter()
  run(otter, 1, input('reach', { reachAt: new THREE.Vector3(0, -.42, .45) }))
  otter.grab()
  assert.equal(otter.carrying, true)
  const shell = new THREE.Vector3(), paw = new THREE.Vector3()
  let taps = 0
  const held = () => {
    otter.shellWorld(shell)
    for (const side of [-1, 1]) assert.ok(otter.pawWorld(side, paw).distanceTo(shell) < .13, 'a paw left the shell')
    if (otter.tapped) taps++
  }
  run(otter, 2, input('carry', { thrust: 1, cadence: 10 }), held)
  run(otter, 3.5, input('crack'), held)
  assert.ok(taps >= 3, `expected several taps, saw ${taps}`)
  run(otter, 3, input('eat', { eaten: .5 }), held)
  otter.release()
  assert.equal(otter.carrying, false)
})

test('eyes close for sleep and open again afterwards', () => {
  const otter = new Otter()
  run(otter, 2.5, input('sleep'))
  assert.ok(otter.eyesOpen < .3)
  let widest = 0
  run(otter, 1.5, input('float'), () => { widest = Math.max(widest, otter.eyesOpen) })
  assert.ok(widest > .9)
})
