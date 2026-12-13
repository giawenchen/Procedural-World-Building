import test from 'node:test'
import assert from 'node:assert/strict'
import {STUDY_WATER_LEVEL,studyWaterHeight,studyWaterSlope,studyFloatPose,studyBedHeight} from '../src/bayStudyWater.ts'

test('floating torso straddles the same surface over time and position',()=>{
  for(const x of [-5,2.8,8])for(const z of [3,9,12])for(let t=0;t<120;t+=.37){
    const water=studyWaterHeight(x,z,t),p=studyFloatPose(x,z,t)
    // Rest-pose body bounds after the existing mesh scale and model offset.
    assert.ok(p.y-.305<water && p.y+.53>water)
    assert.ok(Math.abs(water-STUDY_WATER_LEVEL)<=.04301)
    assert.ok(Math.abs(p.roll)<.015 && Math.abs(p.pitch)<.009)
  }
})
test('surface tilt agrees with height gradient, and kelp roots have finite seabed heights',()=>{
  const e=1e-4
  for(const [x,z,t]of [[2.8,9,0],[-4,7,35],[8,11,100]]){
    const s=studyWaterSlope(x,z,t)
    assert.ok(Math.abs(s.x-(studyWaterHeight(x+e,z,t)-studyWaterHeight(x-e,z,t))/(2*e))<1e-7)
    assert.ok(Math.abs(s.z-(studyWaterHeight(x,z+e,t)-studyWaterHeight(x,z-e,t))/(2*e))<1e-7)
    assert.ok(studyBedHeight(x,z)<-4.2 && studyBedHeight(x,z)>-4.9)
  }
})
