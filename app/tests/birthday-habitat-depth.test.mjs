import assert from 'node:assert/strict'
import { test } from 'node:test'
import { birthdayBedAt, birthdayDepthAt } from '../src/birthdayBathymetry.ts'

test('the open basin is deep enough for a kelp column', () => {
  for (const [x, z] of [[0, .5], [1.15, -1.05], [0, -2], [2, -4]]) {
    assert.ok(birthdayDepthAt(x, z) > 5.0, `open water at ${x},${z} is only ${birthdayDepthAt(x, z).toFixed(2)} m`)
  }
})

test('the bed rises toward shore so land stays dry', () => {
  assert.ok(birthdayBedAt(0, -12) > .4, 'the far bank is above the tide')
  assert.ok(birthdayBedAt(-12, 0) > .2, 'the left bank is above the tide')
  assert.ok(birthdayDepthAt(0, .5) > birthdayDepthAt(8, -9), 'the basin is deeper than the near-shore shelf')
})

test('depth bands leave room for shallow eelgrass and mid-shelf kelp', () => {
  const shallow = [[-6, -10], [8, -8], [10, 1]].map(([x, z]) => birthdayDepthAt(x, z))
  assert.ok(shallow.every(d => d > .4 && d < 2.2), 'near-shore samples sit in the eelgrass band')
  const mid = [[4.5, -3.5], [-4.4, -2.8], [2.8, -5.2]].map(([x, z]) => birthdayDepthAt(x, z))
  assert.ok(mid.every(d => d > 2.5), 'kelp patch centers sit in the mid-to-deep shelf')
})
