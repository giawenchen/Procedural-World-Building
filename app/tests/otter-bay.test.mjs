import { test } from 'node:test'
import assert from 'node:assert/strict'
import {createBay,stepBay,validWater,bodyContact,setBayParameter,addUrchins,bayMetrics,inviteVisitor,bayHeight,forageHeight,submergedStates} from '../src/otterModel.ts'
const advance=(w,seconds,check)=>{for(let i=0;i<seconds*30;i++){stepBay(w,1/30);check?.(w,i)}}

test('finite prey is consumed once; mothers return before sharing; pup never deep-dives',()=>{
 const w=createBay(),initial=w.food.length;let shares=0
 advance(w,160,(w)=>{
  const cargo=w.otters.filter(o=>o.cargo).length,available=w.food.filter(f=>f.available).length
  assert.equal(available+cargo+w.meals,initial)
  assert.notEqual(w.otters[3].state,'dive')
  if(w.careEvents>shares){assert.ok(Math.hypot(w.otters[2].x-w.otters[3].x,w.otters[2].z-w.otters[3].z)<2.2);shares=w.careEvents}
 })
 assert.ok(w.meals>3);assert.ok(shares>0)
 assert.equal(w.kelp.reduce((s,k)=>s+k.urchins,0),w.food.filter(f=>f.available&&f.kind==='urchin').length)
})
test('body capsules and shoreline remain separate at strong currents and tidal extremes',()=>{
 const w=createBay();w.settings.current=2
 advance(w,120,(w,i)=>{
  if(i%900===0){setBayParameter(w,'direction',i%1800===0?180:-90);setBayParameter(w,'tide',i%1800===0?-.8:1.2)}
  for(const a of w.otters){assert.ok(validWater(a.x,a.z,w.sea,a.radius),`${a.name} left water`);for(const b of w.otters)if(b.id>a.id&&Math.abs(a.y-b.y)<1.25)assert.ok(bodyContact(a,b).gap>-.015,`${a.name}/${b.name} overlap`)}
 })
})
test('companions do not home across the bay; paused goals do not force fixed spacing',()=>{
 const w=createBay();w.settings.current=0;w.food=[];w.otters=w.otters.slice(0,2);const [a,b]=w.otters
 a.x=-10;a.z=12;b.x=12;b.z=12;a.energy=b.energy=.95;a.restUntil=b.restUntil=100
 advance(w,8)
 assert.notEqual(a.state,'rejoin');assert.notEqual(b.state,'rejoin')
 assert.ok(Math.hypot(a.x+10,a.z-12)<.1);assert.ok(Math.hypot(b.x-12,b.z-12)<.1)
})
test('a nearby claimed meal makes a competitor give way instead of eating the same item',()=>{
 const w=createBay();w.settings.current=0;w.otters=w.otters.slice(0,2)
 const [a,b]=w.otters;a.x=0;a.z=10;b.x=2;b.z=10;a.partner=b.partner=null;a.energy=b.energy=.3
 a.state='dive';a.target=999;w.food=[{id:999,x:0,z:10,kind:'clam',owner:0,available:true}]
 advance(w,18)
 assert.ok(w.contests>0);assert.equal(w.meals+w.otters.filter(o=>o.cargo).length,1)
})
test('adding grazers creates actual prey and changes kelp over time',()=>{
 const a=createBay(),b=createBay();a.otters=[];b.otters=[];addUrchins(b)
 assert.equal(b.food.filter(f=>f.kind==='urchin'&&f.available).length,50)
 advance(a,100);advance(b,100);assert.ok(bayMetrics(b).kelp<bayMetrics(a).kelp)
})
test('current changes displacement; deterministic inputs replay the same bay',()=>{
 const a=createBay(),b=createBay(),c=createBay();a.settings.current=b.settings.current=0;c.settings.current=1.5
 advance(a,12);advance(b,12);advance(c,12);assert.deepEqual(a,b)
 assert.ok(Math.hypot(a.otters[0].x-c.otters[0].x,a.otters[0].z-c.otters[0].z)>.3)
})


test('a visitor can wake a nearby pair; they turn and return to sleep without a scripted timer trigger',()=>{
 const w=createBay();advance(w,30);assert.equal(inviteVisitor(w),true)
 const seen=new Set();advance(w,25,w=>{for(const o of w.otters)seen.add(o.state)})
 assert.ok(w.wakeEvents>0);assert.ok(seen.has('wake'));assert.ok(seen.has('roll'));assert.ok(seen.has('leave'));assert.ok(seen.has('sleep'));assert.equal(w.otters[0].state,'sleep');assert.equal(w.otters[0].bond,1)
 const quiet=createBay();quiet.otters=quiet.otters.slice(0,2);quiet.settings.current=0
 advance(quiet,40);assert.equal(quiet.wakeEvents,0)
})

test('an energetic visitor plays briefly, then yields space; hunger breaks a resting bond',()=>{
 const w=createBay();advance(w,1)
 const host=w.otters[0],guest=w.otters[6]
 guest.x=host.x-2.9;guest.z=host.z;guest.y=w.sea+.16;guest.energy=.95;guest.state='visit';guest.visitTarget=0;guest.cargo=null
 advance(w,8);assert.ok(w.playEvents>0);assert.notEqual(guest.state,'play')
 const mate=w.otters[1];host.energy=.4;advance(w,1);assert.equal(host.bond,null);assert.equal(mate.bond,null)
})


test('a meal has visible collection and preparation stages; energy arrives only after eating',()=>{
 const w=createBay(),histories=new Map([[6,[]],[7,[]]]),before=new Map()
 advance(w,26,w=>{
  for(const id of [6,7]){const o=w.otters[id],h=histories.get(id);if(h.at(-1)!==o.state)h.push(o.state)
   if(o.state==='forage'||o.state==='collect'){
    const f=w.food.find(f=>f.id===o.target);assert.equal(f?.owner,id);assert.equal(f?.available,true);assert.equal(o.cargo,null)
    assert.ok(Math.abs(o.y-forageHeight(o))<.25)
   }
   if(o.state==='eat'&&!before.has(id))before.set(id,o.energy)
   if(o.state==='eat')assert.ok(o.energy<=before.get(id)+.001,'no early calories for an unfinished meal')
  }
 })
 for(const [id,h] of histories){assert.deepEqual(h.slice(0,8),['swim','dive','forage','collect','surface',id===6?'handle':'crack','eat','groom']);assert.ok(w.otters[id].energy>before.get(id)+.3)}
})

test('low air aborts seabed searching, releases prey and returns without a phantom meal',()=>{
 const w=createBay();advance(w,5);const o=w.otters[6],target=o.target,food=w.food.find(f=>f.id===target)
 assert.equal(o.state,'forage');o.breath=.02;stepBay(w,1/30)
 assert.equal(o.state,'surface');assert.equal(o.cargo,null);assert.equal(food.available,true);assert.equal(food.owner,null)
 advance(w,2);assert.equal(o.meals,0);assert.ok(o.y>w.sea-.2)
})

test('foraging remains viable with strong current; divers stay above the seabed',()=>{
 const w=createBay();setBayParameter(w,'current',2)
 advance(w,120,w=>{for(const o of w.otters)if(submergedStates.includes(o.state))assert.ok(o.y>=bayHeight(o.x,o.z)+.65)})
 assert.ok(w.meals>=2,'not trapped in an endless dive loop')
})
