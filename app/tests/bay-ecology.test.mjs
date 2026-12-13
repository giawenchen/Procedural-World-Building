import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createBayEcology, stepBayEcology, consumeBayPrey, selectBayFood, bayEcologySummary,
} from '../src/bayEcology.ts'
import { birthdayBedAt } from '../src/birthdayBathymetry.ts'

const clear = { turbidity: .15, tide: 0, light: 1 }
const turbid = { ...clear, turbidity: .9 }
const single = (changes = {}) => ({ seed: 1, days: 0, patches: [{
  id: 0, x: 0, z: 0, bed: -2, substrate: 'rock', kelp: .25,
  urchins: 3, capacity: 10, light: 0, depth: 2, ...changes,
}] })

test('fixed seed reproduces spatial habitat, evolution and reset with actual bay terrain', () => {
  const initial = createBayEcology(84, birthdayBedAt)
  const a = createBayEcology(84, birthdayBedAt)
  const b = createBayEcology(84, birthdayBedAt)
  assert.deepEqual(a, b)
  assert.notDeepEqual(a, createBayEcology(85, birthdayBedAt))
  assert.ok(a.patches.length >= 18 && a.patches.length <= 28)
  assert.equal(new Set(a.patches.map(p => p.id)).size, a.patches.length)
  assert.equal(new Set(a.patches.map(p => p.substrate)).size, 2)
  for (const p of a.patches) {
    assert.ok(p.x >= -7 && p.x <= 7 && p.z >= -5 && p.z <= 4)
    assert.equal(p.bed, birthdayBedAt(p.x, p.z))
    assert.ok(p.bed <= -.5 && p.urchins >= 1 && p.urchins <= p.capacity)
  }
  for (let i = 0; i < 30; i++) {
    stepBayEcology(a, clear, .5)
    stepBayEcology(b, clear, .5)
  }
  assert.deepEqual(a, b)
  assert.deepEqual(createBayEcology(84, birthdayBedAt), initial)
  assert.notDeepEqual(a, initial)
})

test('land and invalid bed samples are excluded; dry terrain has an empty finite summary', () => {
  const bed = (x, z) => x > 0 ? 1 : z > 0 ? NaN : -2
  const state = createBayEcology(7, bed)
  assert.equal(state.patches.length, 24)
  assert.ok(state.patches.every(p => p.x <= 0 && p.z <= 0 && p.bed === -2))
  const dry = createBayEcology(7, () => 1)
  assert.equal(dry.patches.length, 0)
  assert.equal(selectBayFood(dry, 0, 0, .5), null)
  assert.ok(Object.values(bayEcologySummary(dry)).every(Number.isFinite))
})

test('depth, turbidity, surface light and tide control irradiance without changing stock at dt=0', () => {
  const shallow = single(), deep = single({ bed: -7 }), muddy = single()
  const stock = shallow.patches[0].urchins
  stepBayEcology(shallow, clear, 0)
  stepBayEcology(deep, clear, 0)
  stepBayEcology(muddy, turbid, 0)
  assert.ok(shallow.patches[0].light > deep.patches[0].light)
  assert.ok(shallow.patches[0].light > muddy.patches[0].light)
  const before = shallow.patches[0].light
  stepBayEcology(shallow, { ...clear, tide: 2 }, 0)
  assert.equal(shallow.patches[0].depth, 4)
  assert.ok(shallow.patches[0].light < before)
  stepBayEcology(shallow, { ...clear, light: .5 }, 0)
  assert.equal(shallow.patches[0].light, before * .5)
  assert.equal(shallow.patches[0].urchins, stock)
  stepBayEcology(shallow, { ...clear, light: 0 }, 0)
  assert.equal(shallow.patches[0].light, 0)
})

test('selection is read-only and consumption cannot double-spend depleted food', () => {
  const state = createBayEcology(84, birthdayBedAt)
  const before = structuredClone(state)
  const target = selectBayFood(state, 0, 0, .3)
  assert.ok(target)
  assert.deepEqual(state, before)
  const available = target.urchins
  assert.equal(consumeBayPrey(state, target.id, 1), 1)
  assert.equal(consumeBayPrey(state, target.id, 100), available - 1)
  assert.equal(consumeBayPrey(state, target.id, 100), 0)
  assert.equal(target.urchins, 0)
  assert.notEqual(selectBayFood(state, 0, 0, .3)?.id, target.id)
  for (const patch of state.patches) consumeBayPrey(state, patch.id, 100)
  assert.equal(selectBayFood(state, 0, 0, .3), null)
  assert.equal(bayEcologySummary(state).totalUrchins, 0)
  stepBayEcology(state, clear, 180)
  assert.equal(bayEcologySummary(state).totalUrchins, 0)
  for (const amount of [-1, NaN, Infinity]) assert.equal(consumeBayPrey(state, 0, amount), 0)
  assert.equal(consumeBayPrey(state, -1, 2), 0)
})

test('survivors regenerate slowly, while depleted kelp has no guaranteed recovery', () => {
  const state = single({ kelp: .7, urchins: 1 })
  stepBayEcology(state, clear, 1 / 86400)
  assert.ok(state.patches[0].urchins > 1 && state.patches[0].urchins < 1.000001)
  stepBayEcology(state, clear, 30)
  assert.ok(state.patches[0].urchins > 1.1 && state.patches[0].urchins < 2)
  const extinct = single({ kelp: 0, urchins: 0 })
  stepBayEcology(extinct, clear, 365)
  assert.equal(extinct.patches[0].kelp, 0)
  assert.equal(extinct.patches[0].urchins, 0)
})

test('controlled rock/sand, grazing and clear/turbid differences have the expected direction', () => {
  const rock = single({ kelp: .05, urchins: 0 })
  const sand = single({ kelp: .05, urchins: 0, substrate: 'sand' })
  stepBayEcology(rock, clear, 40)
  stepBayEcology(sand, clear, 40)
  assert.ok(rock.patches[0].kelp > sand.patches[0].kelp * 2)
  const grazed = single(), harvested = single()
  consumeBayPrey(harvested, 0, 2.5)
  stepBayEcology(grazed, clear, 40)
  stepBayEcology(harvested, clear, 40)
  assert.ok(harvested.patches[0].kelp > grazed.patches[0].kelp)
  const a = createBayEcology(84, birthdayBedAt), b = structuredClone(a)
  const initial = bayEcologySummary(a).totalKelp
  stepBayEcology(a, clear, 90)
  stepBayEcology(b, turbid, 90)
  assert.ok(bayEcologySummary(a).totalKelp > bayEcologySummary(b).totalKelp * 3)
  assert.ok(bayEcologySummary(b).totalKelp < initial * .2)
  const dark = single({ urchins: 0 })
  stepBayEcology(dark, { ...clear, light: 0 }, 40)
  assert.ok(dark.patches[0].kelp < .25)
})

test('food preference accounts for travel, dive cost and low remaining stock', () => {
  const state = single({ x: 1 })
  state.patches.push({ ...state.patches[0], id: 1, x: 6 })
  assert.equal(selectBayFood(state, 0, 0, .1)?.id, 0)
  state.patches[0].urchins = .01
  assert.equal(selectBayFood(state, 0, 0, .1)?.id, 1)
  state.patches[0].urchins = 3
  state.patches[0].bed = -9
  state.patches[0].depth = 9
  assert.equal(selectBayFood(state, 0, 0, .1)?.id, 1)
  assert.equal(selectBayFood(state, 0, 0, 1)?.id, 0)
  assert.equal(selectBayFood(state, NaN, 0, .5), null)
})

test('exposed habitat cannot supply underwater food and loses biomass', () => {
  const state = single()
  stepBayEcology(state, { ...clear, tide: -3 }, 5)
  assert.equal(state.patches[0].depth, 0)
  assert.equal(state.patches[0].light, 0)
  assert.equal(selectBayFood(state, 0, 0, 1), null)
  assert.equal(consumeBayPrey(state, 0, 1), 0)
  assert.ok(state.patches[0].kelp < .25 && state.patches[0].urchins < 3)
})

test('large steps match quarter-day steps and preserve patch identity', () => {
  const a = single(), b = structuredClone(a), patch = a.patches[0]
  assert.equal(stepBayEcology(a, clear, 30), a)
  assert.equal(a.patches[0], patch)
  for (let i = 0; i < 120; i++) stepBayEcology(b, clear, .25)
  assert.deepEqual(a, b)
  const before = structuredClone(a)
  for (const dt of [-1, NaN, Infinity]) stepBayEcology(a, clear, dt)
  assert.deepEqual(a, before)
})

test('long runs with consumption and environmental extremes remain finite and bounded', () => {
  const state = createBayEcology(84, birthdayBedAt)
  for (let day = 0; day < 6000; day++) {
    stepBayEcology(state, {
      turbidity: day % 2 ? 1 : -.5, tide: Math.sin(day / 30) * 8,
      light: day % 3 ? 2 : 0,
    }, 1)
    const food = selectBayFood(state, 0, 0, .2)
    if (food && day % 7 === 0) consumeBayPrey(state, food.id, .1)
    for (const p of state.patches) {
      for (const key of ['x', 'z', 'bed', 'kelp', 'urchins', 'light', 'capacity', 'depth']) {
        assert.ok(Number.isFinite(p[key]), `${key} on day ${day}`)
      }
      assert.ok(p.kelp >= 0 && p.kelp <= (p.substrate === 'rock' ? 1 : .12))
      assert.ok(p.urchins >= 0 && p.urchins <= p.capacity)
      assert.ok(p.light >= 0 && p.light <= 1 && p.depth >= 0)
    }
  }
  stepBayEcology(state, { turbidity: NaN, tide: Infinity, light: NaN }, 1)
  assert.ok(Object.values(bayEcologySummary(state)).every(Number.isFinite))
  assert.equal(state.days, 6001)
})
