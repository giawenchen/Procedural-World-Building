import test from 'node:test'
import assert from 'node:assert/strict'
import {regionAt,regionalSeason,mapPoint,mapCoordinates,mapElevation,seededMapRandom} from '../src/northAmericaModel.ts'

test('regional fields distinguish the intended North American habitats',()=>{
 assert.equal(regionAt(-123,48),'pacific')
 assert.equal(regionAt(-112,34),'desert')
 assert.equal(regionAt(-101,44),'prairie')
 assert.equal(regionAt(-77,41),'woodland')
 assert.equal(regionAt(-110,60),'boreal')
 assert.equal(regionAt(-105,70),'tundra')
 assert.equal(regionAt(-81,26),'tropical')
})
test('winter snow retreats in summer and does not spread to tropical lowlands',()=>{
 assert.ok(regionalSeason(60,.4,1).snow>regionalSeason(60,.4,7).snow)
 for(let month=1;month<=12;month++)assert.equal(regionalSeason(22,.2,month,'tropical').snow,0)
 assert.ok(regionalSeason(48,.2,1,'pacific').snow<regionalSeason(48,.2,1,'woodland').snow)
 assert.ok(regionalSeason(44,.2,10).autumn>regionalSeason(44,.2,7).autumn)
})
test('locations round trip and the seeded terrain stays deterministic',()=>{
 for(const [lon,lat] of [[-122.343,47.6074],[-77,38],[-150,64]]){
  const p=mapPoint(lon,lat),r=mapCoordinates(p.x,p.z)
  assert.ok(Math.abs(r.lon-lon)<1e-8&&Math.abs(r.lat-lat)<1e-8)
  assert.ok(mapElevation(lon,lat)>0)
  assert.equal(mapElevation(lon,lat),mapElevation(lon,lat))
 }
 assert.equal(seededMapRandom(24),seededMapRandom(24))
 assert.notEqual(seededMapRandom(24),seededMapRandom(25))
})
