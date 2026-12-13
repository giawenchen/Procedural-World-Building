import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { createCoastalRockGeometry } from '../src/coastalRockForms.ts'

function triangles(geometry) {
  const position = geometry.getAttribute('position')
  return Array.from({ length: position.count / 3 }, (_, i) =>
    [0, 1, 2].map(j => new THREE.Vector3().fromBufferAttribute(position, i * 3 + j)))
}

function triangleArea([a, b, c]) {
  return new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).length() / 2
}

// Measure the returned surface, without depending on ring order, vertex counts,
// triangle ordering, or a horizontal cutoff that would slice a tilted crown.
function surfaceMeasures(geometry) {
  const faces = triangles(geometry)
  const planes = []
  for (const vertices of faces) {
    const normal = vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0])).normalize()
    const distance = normal.dot(vertices[0])
    let plane = planes.find(p => p.normal.distanceTo(normal) < 1e-5 && Math.abs(p.distance - distance) < 1e-5)
    if (!plane) {
      plane = { normal, distance, area: 0, maxY: -Infinity }
      planes.push(plane)
    }
    plane.area += triangleArea(vertices)
    plane.maxY = Math.max(plane.maxY, ...vertices.map(p => p.y))
  }
  const crown = planes.filter(p => p.normal.y > 0.95)
    .sort((a, b) => b.maxY - a.maxY || b.area - a.area)[0]
  assert.ok(crown, 'an upward-facing crown exists')

  const points = [...new Map(faces.flat().map(p => [`${p.x},${p.z}`, p])).values()]
    .sort((a, b) => a.x - b.x || a.z - b.z)
  const cross = (a, b, c) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)
  const halfHull = ordered => {
    const hull = []
    for (const p of ordered) {
      while (hull.length >= 2 && cross(hull.at(-2), hull.at(-1), p) <= 0) hull.pop()
      hull.push(p)
    }
    return hull.slice(0, -1)
  }
  const hull = [...halfHull(points), ...halfHull([...points].reverse())]
  const footprint = Math.abs(hull.reduce((sum, p, i) => {
    const q = hull[(i + 1) % hull.length]
    return sum + p.x * q.z - q.x * p.z
  }, 0)) / 2
  const levels = faces.flat().map(p => crown.normal.dot(p))
  const bottom = Math.min(...levels), top = Math.max(...levels)
  const recesses = []
  for (const vertices of faces) {
    const normal = vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0])).normalize()
    const heights = vertices.map(p => crown.normal.dot(p))
    // Downward faces inside the mass are ledge undersides; exclude the sole and
    // its bevel using distance along the strata normal, not world-space height.
    if (normal.y >= -1e-4 || Math.min(...heights) < bottom + 0.12 || Math.max(...heights) > top - 0.12) continue
    const low = Math.min(...heights), high = Math.max(...heights)
    if (high - low < 1e-5) continue
    let band = recesses.find(r => Math.abs(r.low - low) < 1e-5 && Math.abs(r.high - high) < 1e-5)
    if (!band) { band = { low, high, samples: [], projectedArea: 0 }; recesses.push(band) }
    const projectedArea = Math.abs(cross(...vertices)) / 2
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3
      if (Math.abs(heights[i] - heights[j]) > 1e-5) continue
      const length = Math.hypot(vertices[i].x - vertices[j].x, vertices[i].z - vertices[j].z)
      // Twice triangle area / lip-edge length gives perpendicular recess depth.
      band.samples.push({ depth: 2 * projectedArea / length, length })
      band.projectedArea += projectedArea
      break
    }
  }
  return { planes, crownArea: crown.area * crown.normal.y, footprint, recesses }
}

function silhouette(geometry) {
  const p = geometry.getAttribute('position')
  return Array.from({ length: 32 }, (_, i) => {
    const angle = i * Math.PI / 16
    let support = -Infinity
    for (let j = 0; j < p.count; j++) support = Math.max(support, p.getX(j) * Math.cos(angle) + p.getZ(j) * Math.sin(angle))
    return support
  })
}

test('slabs have normalized bounds, finite flat unit normals and tintable paint', () => {
  for (const seed of [0, 1, -17, 42.25, 2026, 2 ** 40]) {
    for (const exposure of [0, 0.25, 0.5, 0.85, 1]) {
      const geometry = createCoastalRockGeometry(seed, exposure)
      const p = geometry.getAttribute('position')
      const n = geometry.getAttribute('normal')
      const c = geometry.getAttribute('color')
      assert.ok(geometry instanceof THREE.BufferGeometry)
      assert.equal(geometry.index, null, 'split vertices preserve hard edges')
      assert.ok(p.count >= 600 && p.count <= 1500, 'enough bevel detail without a dense noisy surface')
      assert.equal(p.count % 3, 0)
      assert.equal(n.count, p.count)
      assert.equal(c.count, p.count)
      for (const attribute of [p, n, c]) assert.ok(attribute.array.every(Number.isFinite))
      for (let i = 0; i < n.count; i++) {
        assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < 1e-6)
        if (i % 3) {
          assert.equal(n.getX(i), n.getX(i - 1))
          assert.equal(n.getY(i), n.getY(i - 1))
          assert.equal(n.getZ(i), n.getZ(i - 1))
        }
      }
      triangles(geometry).forEach((face, i) => {
        assert.ok(triangleArea(face) > 1e-7, 'no degenerate triangles')
        const expected = face[1].clone().sub(face[0]).cross(face[2].clone().sub(face[0])).normalize()
        const actual = new THREE.Vector3().fromBufferAttribute(n, i * 3)
        assert.ok(actual.dot(expected) > 1 - 1e-6, 'normals agree with triangle winding')
      })
      for (const axis of ['x', 'z']) {
        assert.ok(geometry.boundingBox.min[axis] >= -1 && geometry.boundingBox.min[axis] < -0.79)
        assert.ok(geometry.boundingBox.max[axis] <= 1 && geometry.boundingBox.max[axis] > 0.79)
      }
      for (let i = 0; i < p.count; i++) assert.ok(Math.hypot(p.getX(i), p.getZ(i)) <= 1.12)
      assert.ok(Math.abs(geometry.boundingBox.min.y + 0.70) < 1e-6)
      assert.ok(Math.abs(geometry.boundingBox.max.y - 0.65) < 1e-6)
      assert.ok(Number.isFinite(geometry.boundingSphere.radius))
      assert.ok(c.array.every(value => value > 0 && value <= 1))
      const top = [], base = []
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) > 0.54 && n.getY(i) > 0.95) top.push([c.getX(i), c.getY(i), c.getZ(i)])
        if (p.getY(i) < -0.58) base.push([c.getX(i), c.getY(i), c.getZ(i)])
      }
      assert.ok(top.length && base.length)
      assert.ok(top.every(([r, , b]) => r > b && r > 0.9), 'pale warm top')
      assert.ok(base.every(([r, , b]) => b > r), 'cool base')
      geometry.dispose()
    }
  }
})

test('every welded edge has two opposite uses, one connected shell and positive volume', () => {
  for (let seed = 0; seed < 32; seed++) {
    for (const exposure of [0, 0.25, 0.85, 1]) {
      const geometry = createCoastalRockGeometry(seed, exposure)
      const faces = triangles(geometry)
      const edges = new Map(), vertices = new Set()
      const adjacency = faces.map(() => [])
      let volume = 0
      const key = p => p.toArray().join(',')
      faces.forEach((face, index) => {
        assert.ok(triangleArea(face) > 1e-7, 'no degenerate triangles')
        volume += face[0].dot(new THREE.Vector3().crossVectors(face[1], face[2])) / 6
        for (let i = 0; i < 3; i++) {
          const a = key(face[i]), b = key(face[(i + 1) % 3])
          vertices.add(a)
          const edgeKey = a < b ? `${a}|${b}` : `${b}|${a}`
          const uses = edges.get(edgeKey) ?? []
          uses.push({ index, direction: a < b ? 1 : -1 })
          edges.set(edgeKey, uses)
        }
      })
      for (const uses of edges.values()) {
        assert.equal(uses.length, 2, 'no holes or non-manifold edges after welding')
        assert.equal(uses[0].direction + uses[1].direction, 0, 'consistent winding')
        adjacency[uses[0].index].push(uses[1].index)
        adjacency[uses[1].index].push(uses[0].index)
      }
      const seen = new Set(), pending = [0]
      while (pending.length) {
        const next = pending.pop()
        if (seen.has(next)) continue
        seen.add(next)
        pending.push(...adjacency[next])
      }
      assert.equal(seen.size, faces.length, 'one joined shell, not overlapping capped slabs')
      assert.equal(vertices.size - edges.size + faces.length, 2, 'closed genus-zero surface')
      assert.ok(volume > 1 && volume < 5, `outward-facing shell volume: ${volume}`)
      geometry.dispose()
    }
  }
})

test('seed and exposure change actual surfaces reproducibly, without shared buffers', () => {
  const a = createCoastalRockGeometry(73)
  const b = createCoastalRockGeometry(73, 0.5)
  for (const name of ['position', 'normal', 'color']) {
    assert.deepEqual(a.getAttribute(name).array, b.getAttribute(name).array)
    assert.notEqual(a.getAttribute(name).array, b.getAttribute(name).array)
  }
  for (const other of [createCoastalRockGeometry(74), createCoastalRockGeometry(73.5),
    createCoastalRockGeometry(73, 0), createCoastalRockGeometry(73, 1)]) {
    assert.notDeepEqual(a.getAttribute('position').array, other.getAttribute('position').array)
    const original = silhouette(a), changed = silhouette(other)
    const delta = original.reduce((sum, value, i) => sum + Math.abs(value - changed[i]), 0)
    assert.ok(delta > 0.02, 'seed and exposure affect the actual projected silhouette')
    other.dispose()
  }
  a.getAttribute('position').array[0] = 99
  assert.notEqual(b.getAttribute('position').array[0], 99)
  a.dispose()
  b.dispose()
})

test('a broad crown and large planar walls preserve a single fractured mass', () => {
  for (const seed of [0, 3, 19, 37, 73, 99, 174, 275, 376]) {
    for (const exposure of [0, 0.25, 0.85, 1]) {
      const geometry = createCoastalRockGeometry(seed, exposure)
      const { planes, crownArea, footprint } = surfaceMeasures(geometry)
      const totalArea = planes.reduce((sum, p) => sum + p.area, 0)
      const broadArea = planes.filter(p => p.area > 0.15).reduce((sum, p) => sum + p.area, 0)
      const sideArea = planes.filter(p => Math.abs(p.normal.y) < 0.2).reduce((sum, p) => sum + p.area, 0)
      assert.ok(broadArea > totalArea * 0.65, 'broad planes dominate over noisy small facets')
      assert.ok(sideArea > totalArea * 0.20, 'substantial steep planar walls')
      assert.ok(crownArea > 0.8, 'the tilted crown has substantial projected area')
      assert.ok(crownArea / footprint > 0.60, 'crown covers most of the footprint, rejecting a tapered pyramid')
      assert.ok(crownArea <= footprint + 1e-6)
      geometry.dispose()
    }
  }
})

test('ledge recesses are real, shallow and concentrated on part of the perimeter', () => {
  for (const seed of [0, 3, 19, 37, 73, 99, 174, 275, 376]) {
    for (const exposure of [0, 0.25, 0.85, 1]) {
      const geometry = createCoastalRockGeometry(seed, exposure)
      const { recesses, footprint } = surfaceMeasures(geometry)
      assert.ok(recesses.length > 0, 'a smooth-sided mass with no undercuts must fail')
      const depths = recesses.flatMap(r => r.samples.map(s => s.depth))
      assert.ok(Math.max(...depths) > 0.012, 'at least one physically recessed lip')
      assert.ok(Math.max(...depths) < 0.10, 'undercuts remain shallow in normalized units')
      const projectedArea = recesses.reduce((sum, r) => sum + r.projectedArea, 0)
      assert.ok(projectedArea > 0.005 && projectedArea < footprint * 0.15,
        'real underside area without a deep wraparound groove')
      for (const recess of recesses) {
        const peak = Math.max(...recess.samples.map(s => s.depth))
        const length = recess.samples.reduce((sum, s) => sum + s.length, 0)
        const quietLength = recess.samples.filter(s => s.depth < peak * 0.20).reduce((sum, s) => sum + s.length, 0)
        assert.ok(quietLength > length * 0.30, 'each fracture fades over a substantial part of the perimeter')
      }
      geometry.dispose()
    }
  }
})

test('exposure wears back the crown and non-finite inputs have deterministic fallbacks', () => {
  for (const seed of [0, 3, 19, 37, 73, 99, 174, 275, 376]) {
    const sharp = createCoastalRockGeometry(seed, 0)
    const worn = createCoastalRockGeometry(seed, 1)
    const before = surfaceMeasures(sharp), after = surfaceMeasures(worn)
    assert.ok(after.crownArea < before.crownArea * 0.98, 'weathering reduces the entire projected crown, including its tilted low edge')
    const maxDepth = measures => Math.max(...measures.recesses.flatMap(r => r.samples.map(s => s.depth)))
    assert.ok(maxDepth(after) < maxDepth(before) * 0.80, 'exposure softens the localized undercuts')
    sharp.dispose()
    worn.dispose()
  }
  for (const [seed, exposure, expectedSeed, expectedExposure] of [
    [1, -5, 1, 0], [1, 5, 1, 1], [NaN, NaN, 0, 0.5],
    [Infinity, Infinity, 0, 0.5], [-Infinity, -Infinity, 0, 0.5],
  ]) {
    const actual = createCoastalRockGeometry(seed, exposure)
    const expected = createCoastalRockGeometry(expectedSeed, expectedExposure)
    for (const name of ['position', 'normal', 'color']) {
      assert.deepEqual(actual.getAttribute(name).array, expected.getAttribute(name).array)
    }
    actual.dispose()
    expected.dispose()
  }
})

test('a white vertex-colored material supports per-instance tints', () => {
  const geometry = createCoastalRockGeometry(8)
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1 })
  const mesh = new THREE.InstancedMesh(geometry, material, 2)
  const tint = new THREE.Color(0.7, 0.8, 0.9)
  mesh.setColorAt(0, tint)
  mesh.setColorAt(1, new THREE.Color(0.9, 0.7, 0.6))
  const actual = new THREE.Color()
  mesh.getColorAt(0, actual)
  assert.ok(actual.toArray().every((value, i) => Math.abs(value - tint.toArray()[i]) < 1e-6))
  assert.ok(mesh.instanceColor)
  geometry.dispose()
  material.dispose()
  mesh.dispose()
})
