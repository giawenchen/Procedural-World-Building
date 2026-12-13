import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { SekiuRig } from '../src/SekiuRig.ts'
test('skinned joints keep finite transforms through a full meal and freeze when paused',()=>{
 const rig=new SekiuRig();rig.root.position.set(4,2,-3);const root=rig.root.position.clone();let time=0,skinned=0
 rig.root.traverse(o=>{if(o.isSkinnedMesh){skinned++;const w=o.geometry.getAttribute('skinWeight');for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5)}});assert.ok(skinned>=4)
 for(const mode of ['float','dive','forage','swim','eat','sleep']){rig.setCarrying(['forage','swim','eat'].includes(mode));for(let i=0;i<90;i++){time+=1/60;rig.update(time,1/60,mode,.5)}rig.root.updateMatrixWorld(true);rig.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));assert.ok(rig.root.position.equals(root));if(mode==='swim')assert.ok(rig.root.getObjectByName('held-clam').visible)}
 const grip=rig.getGripWorldPosition().clone();rig.update(time+100,0,'eat',2);assert.ok(grip.distanceTo(rig.getGripWorldPosition())<1e-8)
 rig.dispose();rig.dispose()
})

test('the face stays on the belly side while floating and leads while swimming',()=>{
 const rig=new SekiuRig(), head=rig.root.getObjectByName('head'), nose=rig.root.getObjectByName('nose')
 const dir=()=>{rig.root.updateMatrixWorld(true);const n=new THREE.Vector3(),h=new THREE.Vector3();nose.getWorldPosition(n);head.getWorldPosition(h);return n.sub(h)}
 for(let i=0;i<180;i++)rig.update(i/60,1/60,'float',0)
 let face=dir()
 assert.ok(face.y>.04,'a floating muzzle sits on the upper, belly-facing side of the head')
 for(let i=0;i<240;i++)rig.update(3+i/60,1/60,'swim',.8)
 face=dir()
 assert.ok(face.z>.12,'the swimming muzzle leads along the direction of travel')
 rig.dispose()
})

test('both paws stay on the shell during a meal and do not chase it',()=>{
 const rig=new SekiuRig()
 rig.setCarrying(true)
 let time=0
 for(let i=0;i<180;i++){time+=1/60;rig.update(time,1/60,'eat',0)}
 const clam=rig.root.getObjectByName('held-clam'), left=rig.root.getObjectByName('left-wrist'), right=rig.root.getObjectByName('right-wrist')
 const gap=()=>{rig.root.updateMatrixWorld(true);const c=new THREE.Vector3();clam.getWorldPosition(c);return [left,right].map(w=>w.getWorldPosition(new THREE.Vector3()).distanceTo(c))}
 const first=gap()
 assert.ok(first.every(d=>d>.02&&d<.28),`paws should rest on the shell, distances ${first}`)
 const before=clam.getWorldPosition(new THREE.Vector3())
 for(let i=0;i<30;i++){time+=1/60;rig.update(time,1/60,'eat',0)}
 const after=clam.getWorldPosition(new THREE.Vector3())
 assert.ok(before.distanceTo(after)<.05,'the shell approaches the mouth; it does not get batted away')
 assert.ok(gap().every(d=>d<.28))
 rig.dispose()
})
