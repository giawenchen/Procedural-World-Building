import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultBayEnvironment as base, deriveBayEnvironment as derive } from '../src/bayEnvironment.ts'

test('latitude and season change solar height and day length', () => {
  const summer=derive({...base,month:6,hour:12}), winter=derive({...base,month:12,hour:12})
  assert.ok(summer.dayLength>winter.dayLength+6)
  assert.ok(summer.elevation>winter.elevation+40)
  assert.ok(Math.abs(Math.hypot(...summer.sunDirection)-1)<1e-10)
})
test('sun moves across the sky and direct light stops at night', () => {
  const morning=derive({...base,hour:9}), afternoon=derive({...base,hour:15})
  assert.ok(morning.sunDirection[0]<0 && afternoon.sunDirection[0]>0)
  assert.ok(Math.abs(morning.elevation-afternoon.elevation)<1e-10)
  assert.equal(derive({...base,hour:0}).sunIntensity,0)
})
test('mist, wet surfaces and current are not interchangeable', () => {
  const clear=derive({...base}), mist=derive({...base,weather:'mist'}), rain=derive({...base,weather:'after-rain'})
  assert.ok(mist.fogFar<clear.fogFar)
  assert.equal(mist.wetness,0)
  assert.ok(rain.wetness>0)
  assert.ok(mist.lightAtSurface<clear.lightAtSurface)
  assert.deepEqual(derive({...base}),clear)
})

test('snow is explicit weather; clear winter only has a light seasonal dusting', () => {
  const winter=derive({...base,month:1}),snow=derive({...base,month:1,weather:'snow'})
  assert.equal(winter.season,'winter');assert.equal(winter.snowfall,0)
  assert.ok(winter.snowCover>0&&winter.snowCover<=.18)
  assert.equal(snow.weather,'snow');assert.ok(snow.snowCover>=.85)
  assert.ok(snow.snowfall>0&&snow.snowfall<1);assert.equal(snow.coldness,1)
  assert.ok(snow.temperature<=0);assert.equal(snow.wetness,0)
  for(const key of ['sunDirection','dayLength','elevation'])assert.deepEqual(snow[key],winter[key])
  assert.equal(derive({...base,month:7}).snowCover,0)
})

test('seasons follow hemisphere while clear air remains open', () => {
  assert.equal(derive({...base,month:4}).season,'spring')
  assert.equal(derive({...base,month:10}).season,'autumn')
  assert.equal(derive({...base,month:1,latitude:-48}).season,'summer')
  assert.equal(derive({...base,month:7,latitude:-48}).season,'winter')
  for(const weather of ['clear','after-rain']) {
    const env=derive({...base,month:1,weather})
    assert.equal(env.mist,0);assert.equal(env.fogNear,26);assert.equal(env.fogFar,90)
  }
  assert.ok(derive({...base,weather:'mist'}).fogFar<40)
})
