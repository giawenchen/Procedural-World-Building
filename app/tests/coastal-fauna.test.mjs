import test from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import * as THREE from 'three'
import { createCoastalFauna } from '../src/coastalFauna.ts'
import { createNativeHabitat, defaultNativeHabitat } from '../src/nativeHabitat.ts'
import { createBayEcology } from '../src/bayEcology.ts'
import { coastalOpening } from '../src/coastalArtDirection.ts'

const world = createNativeHabitat(defaultNativeHabitat)
const obstacles = world.provinces.flatMap(p => [-1, 1].map(side => ({
  x: p.x + side * 2, z: p.z + 1, radius: .6, top: world.bed(p.x + side * 2, p.z + 1) + 1,
})))
const create = (w = world, obs = obstacles) => createCoastalFauna(new THREE.Group(), w, obs)
const matrices = f => f.group.children.map(m => Array.from(m.instanceMatrix.array.slice(0, m.count * 16)))
const instances = mesh => Array.from({ length: mesh.count }, (_, i) => {
  const m = new THREE.Matrix4(); mesh.getMatrixAt(i, m)
  return { matrix: m, p: new THREE.Vector3().setFromMatrixPosition(m) }
})
const mesh = (f, name) => f.group.getObjectByName(name)
const prey = f => [mesh(f, 'Clams embedded in sand'), mesh(f, 'Rock grazing urchins')]

test('seeded communities are substantial, bounded, substrate-gated and outside open corridors', () => {
  const a = create(), b = create(), changed = create(createNativeHabitat({ ...defaultNativeHabitat, seed: 93 }))
  try {
    assert.deepEqual(matrices(a), matrices(b)); assert.notDeepEqual(matrices(a), matrices(changed))
    assert.ok(a.stats.crabs >= 18 && a.stats.crabs <= 24)
    assert.ok(a.stats.clams >= 50 && a.stats.clams <= 96)
    assert.ok(a.stats.urchins >= 40 && a.stats.urchins <= 80)
    assert.ok(a.stats.fish >= 50 && a.stats.fish <= 60)
    assert.ok(a.stats.drawCalls <= 7)
    for (const [i, m] of prey(a).entries()) for (const { p } of instances(m)) {
      assert.equal(world.substrate(p.x, p.z), i ? 'rock' : 'sand')
      assert.ok(!coastalOpening(p.x, p.z, world.random(91) * Math.PI))
      assert.ok(obstacles.every(o => Math.hypot(p.x - o.x, p.z - o.z) > o.radius + .26))
      assert.ok(Math.abs(p.y - world.bed(p.x, p.z)) < .06)
    }
  } finally { a.dispose(); b.dispose(); changed.dispose() }
})

test('finite food units control representatives without mutating ecology or respawning depleted stock', () => {
  const f = create(), patches = createBayEcology(4822, world.bed, world.substrate).patches
  try {
    const before = structuredClone(patches)
    f.setEcology(patches)
    assert.ok(f.stats.clams > 10 && f.stats.urchins > 10)
    for (const [key, kind] of [['clams', 'sand'], ['urchins', 'rock']]) {
      assert.ok(f.stats[key] <= patches.filter(p => p.substrate === kind).reduce((n, p) => n + Math.ceil(p.urchins * 2), 0))
    }
    const versions = f.group.children.map(m => m.instanceMatrix.version)
    f.setEcology(patches)
    assert.deepEqual(f.group.children.map(m => m.instanceMatrix.version), versions, 'unchanged stock must not reupload every articulated leg')
    f.update(1, .1, { x: .1, z: -.2 }, 0, .8)
    assert.deepEqual(patches, before)
    patches.forEach(p => { p.urchins = 0 }); f.setEcology(patches)
    assert.equal(f.stats.clams + f.stats.urchins, 0)
    for (let i = 0; i < 20; i++) f.update(2 + i / 10, .1, 0, 0, 1)
    assert.equal(f.stats.clams + f.stats.urchins, 0)
    f.setEcology([]); assert.equal(f.stats.clams + f.stats.urchins, 0)
    f.setEcology(); assert.ok(f.stats.clams >= 50 && f.stats.urchins >= 40)
  } finally { f.dispose() }
})

test('pause freezes pose; current, tide, and bounded steps keep schools clear of bed and rocks', () => {
  const f = create()
  try {
    let calls = 0
    const flow = (x, z) => { calls++; return world.flowAt(x, z, .55, 115, 0, obstacles) }
    for (let i = 1; i <= 150; i++) {
      f.update(i / 30, 1 / 30, flow, 0, .8)
      const fishes = mesh(f, 'Small coastal schooling fish')
      for (const { p } of instances(fishes)) {
        assert.ok(p.y > world.bed(p.x, p.z) + .29 && p.y < -.24)
        assert.ok(obstacles.every(o => p.y - .28 > o.top || Math.hypot(p.x - o.x, p.z - o.z) > o.radius + .28))
      }
    }
    assert.ok(calls > 0)
    const before = matrices(f)
    f.update(999, 0, flow, 0, .8); assert.deepEqual(matrices(f), before)
    f.update(1000, 1000, { x: 2, z: -2 }, -2, .3)
    for (const m of matrices(f)) assert.ok(m.every(Number.isFinite))
    for (const { p } of instances(mesh(f, 'Small coastal schooling fish'))) assert.ok(p.y < -2.24)
  } finally { f.dispose() }
})

test('crabs walk and retreat to shelter; urchins graze slowly and clam rear hinges stay grounded', () => {
  const f = create()
  try {
    const first = instances(mesh(f, 'Crab carapaces and pincers')).map(v => v.p)
    const firstUrchins = instances(mesh(f, 'Rock grazing urchins')).map(v => v.p)
    let walked = false, resting = false
    for (let i = 1; i <= 80; i++) {
      f.update(i / 10, .1, 0, 0, .8)
      walked ||= f.stats.crawling > 0; resting ||= f.stats.resting > 0
    }
    assert.ok(walked && resting)
    const travelled = instances(mesh(f, 'Crab carapaces and pincers')).map((v, i) => v.p.distanceTo(first[i]))
    assert.ok(Math.max(...travelled) > .12)
    for (const [i, { p }] of instances(mesh(f, 'Rock grazing urchins')).entries()) assert.ok(p.distanceTo(firstUrchins[i]) < .09)
    for (let i = 81; i <= 140; i++) f.update(i / 10, .1, { x: 1, z: 0 }, 0, 1)
    assert.equal(f.stats.retreating, f.stats.crabs)
    for (const [i, { p }] of instances(mesh(f, 'Crab carapaces and pincers')).entries()) assert.ok(p.distanceTo(first[i]) < .025)
    const lowers = instances(mesh(f, 'Clams embedded in sand')), uppers = instances(mesh(f, 'Subtle hinged clam valves'))
    for (let i = 0; i < lowers.length; i++) {
      const a = new THREE.Vector3(0, .025, -.125).applyMatrix4(lowers[i].matrix)
      const b = new THREE.Vector3(0, .025, -.125).applyMatrix4(uppers[i].matrix)
      assert.ok(a.distanceTo(b) < 1e-5)
    }
  } finally { f.dispose() }
})

test('unsuitable dry habitat stays empty and disposal releases each owned resource once', () => {
  const f = create({ ...world, bed: () => 1 }, [])
  const resources = new Set(f.group.children.flatMap(m => [m, m.geometry, m.material]))
  let disposed = 0; resources.forEach(r => r.addEventListener('dispose', () => disposed++))
  assert.equal(f.stats.crabs + f.stats.clams + f.stats.urchins + f.stats.fish, 0)
  f.dispose(); f.dispose(); f.update(1, .1, 0, 0, 1); f.setEcology([])
  assert.equal(disposed, resources.size); assert.equal(f.group.parent, null); assert.equal(f.group.children.length, 0)
})

test('real Birthday Bay rock layout preserves substantial communities, including linked prey', async () => {
  // Resolve the app's extensionless local imports without starting Vite/a server.
  register('data:text/javascript,' + encodeURIComponent(`
    export async function resolve(s,c,next){try{return await next(s,c)}catch(e){
      if(s.startsWith('.')&&!/\\.[a-z]+$/.test(s))return next(s+'.ts',c);throw e}}
  `), import.meta.url)
  const { createBirthdayHabitat } = await import('../src/BirthdayHabitat.ts')
  const scene = new THREE.Scene(), habitat = createBirthdayHabitat(scene, world)
  const f = create(world, habitat.obstacles)
  try {
    assert.ok(f.stats.crabs >= 18 && f.stats.clams >= 50 && f.stats.urchins >= 40 && f.stats.fish >= 50, JSON.stringify(f.stats))
    f.setEcology(createBayEcology(4822, world.bed, world.substrate).patches)
    assert.ok(f.stats.clams >= 35 && f.stats.urchins >= 30, JSON.stringify(f.stats))
  } finally {
    f.dispose(); habitat.dispose()
    const resources = new Set()
    scene.traverse(o => { if (o instanceof THREE.Mesh) { resources.add(o.geometry); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => resources.add(m)) } })
    resources.forEach(r => r.dispose())
  }
})
