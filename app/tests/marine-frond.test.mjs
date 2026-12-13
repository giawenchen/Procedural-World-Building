import test from 'node:test'
import assert from 'node:assert/strict'
import {createMarineFrond} from '../src/marineFrond.ts'

test('bent marine blades stay rooted, finite and inside their water-column budget',()=>{
 for(const length of [.5,1.6,6])for(const phase of [0,1.3,4.7]){
  const width=Math.min(.35,length*.18),g=createMarineFrond(length,width,phase,length,.32)
  const p=g.getAttribute('position'),f=g.getAttribute('kelpFlex'),n=g.getAttribute('normal')
  assert.ok([...p.array,...n.array].every(Number.isFinite))
  let rootCount=0
  for(let i=0;i<p.count;i++){
   if(f.getX(i)===0){assert.ok(Math.hypot(p.getX(i),p.getY(i),p.getZ(i))<1e-7);rootCount++}
   assert.ok(p.getY(i)>=-1e-6&&p.getY(i)<=length+width)
   assert.ok(Math.abs(p.getX(i))<length*.75+width)
  }
  assert.ok(rootCount>0)
  const idx=g.index.array
  let area=0
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2]
   const u=[p.getX(b)-p.getX(a),p.getY(b)-p.getY(a),p.getZ(b)-p.getZ(a)]
   const v=[p.getX(c)-p.getX(a),p.getY(c)-p.getY(a),p.getZ(c)-p.getZ(a)]
   area+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])*.5
  }
  assert.ok(area>length*width,'continuous broad surface, not an almost invisible stipe')
  g.dispose()
 }
})
