import {test} from 'node:test'
import assert from 'node:assert/strict'
import {clamHandlingPose,bitePose} from '../src/otterMealMotion.ts'

test('shell meets the stone on three separate strikes and stays held during the pauses',()=>{
 for(const t of [1.08,2.48,3.94]){const p=clamHandlingPose(t);assert.ok(Math.abs(p.y-.78)<1e-9);assert.ok(Math.abs(p.z+.12)<1e-9);assert.ok(p.y-.09>=.55+.115,'shell bottom stays above the stone surface')}
 for(const [start,end] of [[1.08,1.42],[2.48,2.85],[3.94,4.25]])for(const key of ['y','z','turn','open'])assert.ok(Math.abs(clamHandlingPose(start)[key]-clamHandlingPose(end)[key])<1e-9)
 assert.equal(clamHandlingPose(3.94).open,0);assert.equal(clamHandlingPose(5.2).open,1)
})
test('bite sizes remain food-sized through every cycle; the morsel disappears at the mouth',()=>{
 for(let t=0;t<5.2;t+=1/120){const b=bitePose(t);assert.ok(Math.max(...b.scale)<.11,'regression: do not reset a small sphere to unit scale');assert.ok(b.reach>=0&&b.reach<=1);if(b.chewing)assert.equal(b.visible,false)}
})
