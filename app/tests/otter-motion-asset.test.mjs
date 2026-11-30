import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

// The exported otter: art/otter-cove-rig/export_game.py writes this file.
const file = readFileSync(new URL('../public/otter-cove/otter.glb', import.meta.url))
const jsonLength = file.readUInt32LE(12)
const gltf = JSON.parse(file.subarray(20, 20 + jsonLength).toString())
const binary = file.subarray(20 + jsonLength + 8)

function read(index) {
  const accessor = gltf.accessors[index]
  const view = gltf.bufferViews[accessor.bufferView]
  const width = { SCALAR: 1, VEC3: 3, VEC4: 4 }[accessor.type]
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0)
  const values = new Float32Array(binary.buffer.slice(binary.byteOffset + start, binary.byteOffset + start + accessor.count * width * 4))
  return { values, width, count: accessor.count }
}

/** The pose a clip holds at its first or last sample: one value list per bone and property. */
function pose(animation, last) {
  const out = new Map()
  for (const channel of animation.channels) {
    const { values, width, count } = read(animation.samplers[channel.sampler].output)
    const at = last ? count - 1 : 0
    out.set(`${gltf.nodes[channel.target.node].name}.${channel.target.path}`, [...values.subarray(at * width, at * width + width)])
  }
  return out
}

const clip = name => gltf.animations.find(animation => animation.name === name)
const duration = animation => Math.max(...animation.samplers.map(sampler => gltf.accessors[sampler.input].max[0]))

const CLIPS = { eat: 3.5, forage: 2.5, groom: 5.5, idle_float: 9, look: 5, roll: 3.5, sleep: 6, swim: 1, wake: 2.75 }
const LOOPS = Object.keys(CLIPS).filter(name => name !== 'roll' && name !== 'wake')

/** Whether two poses agree; a rotation and its negative are the same turn. */
function same(a, b, label, slack = 2e-3) {
  for (const [key, values] of a) {
    const other = b.get(key)
    const sign = key.endsWith('.rotation') && values.reduce((sum, value, i) => sum + value * other[i], 0) < 0 ? -1 : 1
    values.forEach((value, i) => assert.ok(Math.abs(value - sign * other[i]) < slack, `${key} differs ${label}`))
  }
}

/** How far the Body bone is turned from the idle's first pose at each sample of a clip, in degrees. */
function bodyTurn(name) {
  const rest = pose(clip('idle_float'), false).get('Body.rotation')
  const animation = clip(name)
  const channel = animation.channels.find(c => gltf.nodes[c.target.node].name === 'Body' && c.target.path === 'rotation')
  const { values, count } = read(animation.samplers[channel.sampler].output)
  return Array.from({ length: count }, (_, i) => {
    const dot = Math.abs([0, 1, 2, 3].reduce((sum, k) => sum + rest[k] * values[i * 4 + k], 0))
    return 2 * Math.acos(Math.min(1, dot)) * 180 / Math.PI
  })
}

test('the file carries one skin, its fur lengths and the nine clips', () => {
  assert.equal(gltf.skins.length, 1)
  assert.equal(gltf.skins[0].joints.length, 47)
  const names = gltf.skins[0].joints.map(index => gltf.nodes[index].name)
  assert.ok(!names.some(name => name.startsWith('IK.')), 'control bones are left out')
  for (const primitive of gltf.meshes[0].primitives) {
    assert.ok('_FUR' in primitive.attributes, 'every part has a fur length')
    assert.ok('JOINTS_0' in primitive.attributes && 'WEIGHTS_0' in primitive.attributes)
  }
  assert.deepEqual(gltf.materials.map(material => material.name).sort(), ['cream', 'ear', 'fur', 'ink', 'rock', 'tail', 'whisker', 'white'])
  assert.deepEqual(gltf.animations.map(animation => animation.name).sort(), Object.keys(CLIPS))
  for (const [name, seconds] of Object.entries(CLIPS)) {
    assert.ok(Math.abs(duration(clip(name)) - seconds) < 1e-3, `${name} lasts ${seconds} s`)
    // Every clip keys every bone, so no clip leaves a bone where the previous clip put it.
    assert.equal(clip(name).channels.length, 47 * 3, `${name} moves all 47 bones`)
  }
})

test('every looping clip closes on its own first pose', () => {
  for (const name of LOOPS) same(pose(clip(name), false), pose(clip(name), true), `across the seam of ${name}`)
})

test('clips played on the back stay belly up; swimming and searching stay belly down', () => {
  for (const name of ['idle_float', 'eat', 'groom', 'look', 'sleep', 'wake']) {
    const most = Math.max(...bodyTurn(name))
    assert.ok(most < 25, `${name} turns the body ${most.toFixed(0)} degrees from the floating pose`)
  }
  for (const name of ['swim', 'forage']) {
    const least = Math.min(...bodyTurn(name))
    assert.ok(least > 140, `${name} keeps the body ${least.toFixed(0)} degrees from the floating pose`)
  }
})

test('the wake stretch ends on the first pose of the idle', () => {
  same(pose(clip('idle_float'), false), pose(clip('wake'), true), 'at the end of the wake')
})

test('the idle is a nine-second loop that closes on its first pose', () => {
  const idle = clip('idle_float')
  assert.ok(Math.abs(duration(idle) - 9) < 1e-3)
  const first = pose(idle, false), last = pose(idle, true)
  for (const [key, values] of first) {
    values.forEach((value, i) => assert.ok(Math.abs(value - last.get(key)[i]) < 2e-3, `${key} differs across the seam`))
  }
})

test('the roll starts and ends on the first pose of the idle', () => {
  const roll = clip('roll')
  assert.ok(Math.abs(duration(roll) - 3.5) < 1e-3)
  const rest = pose(clip('idle_float'), false)
  for (const [label, end] of [['start', pose(roll, false)], ['end', pose(roll, true)]]) {
    for (const [key, values] of rest) {
      const other = end.get(key)
      // A rotation and its negative are the same turn, so one full roll may end on the negative.
      const sign = key.endsWith('.rotation') && values.reduce((sum, value, i) => sum + value * other[i], 0) < 0 ? -1 : 1
      values.forEach((value, i) => assert.ok(Math.abs(value - sign * other[i]) < 2e-3, `${key} differs at the ${label} of the roll`))
    }
  }
})

test('the body turns once around during the roll', () => {
  const roll = clip('roll')
  const channel = roll.channels.find(c => gltf.nodes[c.target.node].name === 'Body' && c.target.path === 'rotation')
  const { values, count } = read(roll.samplers[channel.sampler].output)
  let turned = 0
  for (let i = 1; i < count; i++) {
    const dot = Math.abs([0, 1, 2, 3].reduce((sum, k) => sum + values[(i - 1) * 4 + k] * values[i * 4 + k], 0))
    turned += 2 * Math.acos(Math.min(1, dot))
  }
  // The wind-up and the overshoot add a little travel to the full turn.
  const degrees = turned * 180 / Math.PI
  assert.ok(degrees > 360 && degrees < 450, `the body travels ${degrees.toFixed(0)} degrees`)
})
