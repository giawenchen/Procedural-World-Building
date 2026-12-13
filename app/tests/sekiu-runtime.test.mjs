import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const bytes=fs.readFileSync(new URL('../public/birthday/sekiu-rig.glb',import.meta.url))
const source=fs.readFileSync(new URL('../src/SekiuBlenderRig.ts',import.meta.url),'utf8')
let js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
js=js.replaceAll("'three'",JSON.stringify(import.meta.resolve('three'))).replaceAll("'three/examples/jsm/loaders/GLTFLoader.js'",JSON.stringify(import.meta.resolve('three/examples/jsm/loaders/GLTFLoader.js')))
for(const name of ['bayMotion','otterActivity']) js=js.replaceAll(`'./${name}'`,JSON.stringify(new URL(`../src/${name}.ts`,import.meta.url).href))
js=js.replaceAll('import.meta.env.BASE_URL',"''")
const {SekiuBlenderRig}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const oldLoad=GLTFLoader.prototype.loadAsync
async function rig(){
 GLTFLoader.prototype.loadAsync=function(){return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')}
 try{const r=new SekiuBlenderRig();await r.ready;return r}finally{GLTFLoader.prototype.loadAsync=oldLoad}
}
function advance(r,mode,n=180){for(let i=0;i<n;i++)r.update(i/60,1/60,mode,mode==='swim'?.55:0);r.root.updateMatrixWorld(true);r.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()})}
test('loaded glTF bone names are actually driven, including wrists, feet and tail tip',async()=>{
 const r=await rig();const names=['ArmL','PawL','ArmR','PawR','FootL','FootR','Tailtip'];const rest=names.map(n=>r.root.getObjectByName(n).quaternion.clone());advance(r,'swim');
 names.forEach((n,i)=>assert.ok(r.root.getObjectByName(n).quaternion.angleTo(rest[i])>.003,`${n} must animate after loader name sanitization`));r.dispose()
})
test('gripping props remain between both palms and the torso straddles the surface',async()=>{
 const r=await rig();advance(r,'hold');
 const grips=['GripL','GripR'].map(n=>r.root.getObjectByName(n).getWorldPosition(new THREE.Vector3()));
 const midpoint=grips[0].clone().add(grips[1]).multiplyScalar(.5),prop=r.getGripWorldPosition();
 assert.ok(midpoint.distanceTo(prop)<.03);assert.ok(grips[0].distanceTo(grips[1])>.09&&grips[0].distanceTo(grips[1])<.22)
 const body=r.root.getObjectByName('Continuous_reclining_otter');let submerged=0;const v=new THREE.Vector3();
 for(let i=0;i<body.geometry.attributes.position.count;i++){body.getVertexPosition(i,v);v.applyMatrix4(body.matrixWorld);if(v.y<0)submerged++}
 const ratio=submerged/body.geometry.attributes.position.count;assert.ok(ratio>.4&&ratio<.7,`submerged vertex fraction ${ratio}`)
 const snapshots=namesOfJoints(r).map(o=>o.quaternion.toArray());r.update(100,0,'swim',1);assert.deepEqual(namesOfJoints(r).map(o=>o.quaternion.toArray()),snapshots);r.dispose()
})
function namesOfJoints(r){const result=[];r.root.traverse(o=>{if(o.isBone)result.push(o)});return result}
test('turning anticipates through the neck, then rolls without snapping; expressions change with activity',async()=>{
 const r=await rig();advance(r,'hold');const neck=['NeckBase','Neck','Head'];const before=neck.map(n=>r.root.getObjectByName(n).quaternion.clone());let largest=0;
 for(let i=0;i<120;i++){
  const last=neck.map(n=>r.root.getObjectByName(n).quaternion.clone());r.update(3+i/60,1/60,'swim',.45);
  neck.forEach((n,j)=>{largest=Math.max(largest,r.root.getObjectByName(n).quaternion.angleTo(last[j]))})
  if(i===10)assert.ok(Math.abs(r.pose.rotation.z)<.15,'head leads before the torso rolls')
 }
 assert.ok(largest<.12,`no single-frame neck snap: ${largest}`)
 neck.forEach((n,j)=>assert.ok(r.root.getObjectByName(n).quaternion.angleTo(before[j])>.1,`${n} participates`))
 const rolled=r.pose.rotation.z;r.update(6,1/60,'dive',.45);assert.ok(Math.abs(r.pose.rotation.z-rolled)<.05,'swimming to diving must not restart the roll')
 advance(r,'sleep');const eye=r.eyes[0];assert.ok(eye.morphTargetInfluences[eye.morphTargetDictionary.Closed]>.95)
 assert.ok(r.expressions.some(m=>m.morphTargetInfluences[m.morphTargetDictionary.Relaxed]>.7));
 advance(r,'look',120);assert.ok(r.expressions.some(m=>m.morphTargetInfluences[m.morphTargetDictionary.Alert]>.5));
 advance(r,'eat',90);assert.ok(r.expressions.some(m=>m.morphTargetInfluences[m.morphTargetDictionary.Chew]>.1));r.dispose()
})
