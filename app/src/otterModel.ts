import { makeLayer } from './noiseEngine.ts'
import { heightAt, velocityAt, clamp } from './worldSystems.ts'

// A cropped east-coast tile sampled from the same seeded Fieldwork island.
const layers = [{ ...makeLayer(1), weight: 1 }]
const HEIGHT_SIZE=201, HEIGHT_STEP=.5
const heights=Float32Array.from({length:HEIGHT_SIZE*HEIGHT_SIZE},(_,i)=>heightAt(layers,null,57+Math.floor(i/HEIGHT_SIZE)*HEIGHT_STEP-50,10+(i%HEIGHT_SIZE)*HEIGHT_STEP-50,1))
export const bayHeight = (x:number,z:number) => {
 const u=clamp((x+50)/HEIGHT_STEP,0,HEIGHT_SIZE-1.001),v=clamp((z+50)/HEIGHT_STEP,0,HEIGHT_SIZE-1.001),ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz,i=iz*HEIGHT_SIZE+ix
 return (heights[i]*(1-a)+heights[i+1]*a)*(1-b)+(heights[i+HEIGHT_SIZE]*(1-a)+heights[i+HEIGHT_SIZE+1]*a)*b
}
export const BAY = { minX:-27, maxX:27, minZ:-17, maxZ:27 }
export const ROCKS = [
  {x:-20,z:0,r:3.1,h:4.5}, {x:-7,z:-9,r:3.4,h:5.7},
  {x:15,z:-5,r:3.2,h:4.3}, {x:24,z:12,r:2.5,h:2.4},
]
export type OtterState = 'search'|'swim'|'shelter'|'dive'|'forage'|'collect'|'surface'|'crack'|'handle'|'eat'|'groom'|'raft'|'rejoin'|'care'|'yield'|'sleep'|'wake'|'roll'|'stone'|'visit'|'play'|'leave'
export type Coat = 'chestnut'|'honey'|'silver'
export type Otter = {
 id:number; name:string; coat:Coat; x:number; z:number; y:number; vx:number; vz:number; heading:number;
 radius:number; scale:number; energy:number; breath:number; state:OtterState; timer:number;
 partner:number|null; mother:number|null; pup:number|null; target:number|null; cargo:'clam'|'urchin'|null;
 bond:number|null; sleepUntil:number; visitTarget:number|null; visitAfter:number; disturbances:number; restUntil:number; socialAfter:number; reason:string; pendingShare:boolean; contact:number|null; meals:number; yields:number; care:number; decisionAt:number;
}
export type Food = {id:number;x:number;z:number;kind:'clam'|'urchin';owner:number|null;available:boolean;patch?:number}
export type Kelp = {id:number;x:number;z:number;cover:number;urchins:number}
export type BaySettings = {current:number;direction:number;tide:number;food:number;social:number;speed:number}
export type BayWorld = {
 time:number; sea:number; settings:BaySettings; otters:Otter[]; food:Food[]; kelp:Kelp[];
 nextFood:number; meals:number; contests:number; reunions:number; careEvents:number; wakeEvents:number; playEvents:number; event:string; eventAt:number; tick:number;
}
export const BAY_DEFAULTS:BaySettings = {current:.6,direction:30,tide:0,food:18,social:.8,speed:1}
const dist=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
export const submergedStates:OtterState[]=['dive','forage','collect']
export const feedingStates:OtterState[]=['dive','forage','collect','surface','crack','handle','eat']
export const surfaceY=(w:BayWorld)=>w.sea+.16
export const currentAt=(w:BayWorld,x:number,z:number)=>velocityAt(x,z,w.time,w.settings.current,w.settings.direction,.28)
export function validWater(x:number,z:number,sea:number,radius=1.6) {
 if(x-radius<BAY.minX||x+radius>BAY.maxX||z-radius<BAY.minZ||z+radius>BAY.maxZ)return false
 for(let i=0;i<9;i++) {const a=i*Math.PI/4,r=i===8?0:radius;if(bayHeight(x+Math.cos(a)*r,z+Math.sin(a)*r)>sea-.65)return false}
 return ROCKS.every(rock=>Math.hypot(x-rock.x,z-rock.z)>=rock.r+radius+.12)
}
function spot(x:number,z:number,sea:number,radius=1.6,others:Otter[]=[],step=.6) {
 if(validWater(x,z,sea,radius)&&others.every(o=>Math.hypot(o.x-x,o.z-z)>o.radius+radius+.2))return{x,z}
 for(let ring=1;ring<75;ring++)for(let k=0;k<32;k++){
  const a=k/32*Math.PI*2,px=x+Math.cos(a)*ring*step,pz=z+Math.sin(a)*ring*step
  if(validWater(px,pz,sea,radius)&&others.every(o=>Math.hypot(o.x-px,o.z-pz)>o.radius+radius+.2))return{x:px,z:pz}
 }
 return{x:0,z:18}
}
function event(w:BayWorld,text:string){w.event=text;w.eventAt=w.time}
export function createBay():BayWorld {
 const w:BayWorld={time:0,sea:0,settings:{...BAY_DEFAULTS},otters:[],food:[],kelp:[],nextFood:0,meals:0,contests:0,reunions:0,careEvents:0,wakeEvents:0,playEvents:0,event:'Miso and Mochi rest together. Pebble and Sunny are looking for lunch.',eventAt:0,tick:0}
 const names=['Miso','Mochi','Hazel','Pip','Nori','Maple','Pebble','Sunny']
 const coats:Coat[]=['chestnut','silver','chestnut','honey','chestnut','honey','silver','honey']
 const places=[[-10,9],[-8.5,9],[9,12],[10.35,12],[-9,19],[-7.5,19],[3,5],[7,5]]
 for(let i=0;i<8;i++){
  const radius=i===3?1.13:1.65,p=spot(places[i][0],places[i][1],0,radius)
  w.otters.push({id:i,name:names[i],coat:coats[i],...p,y:.16,vx:0,vz:0,heading:.05,radius,scale:i===3?.68:1,
   energy:[.88,.84,.76,.58,.81,.86,.44,.39][i],breath:1,state:i>=6?'search':'raft',timer:0,
   partner:[1,0,3,2,5,4,null,null][i],mother:i===3?2:null,pup:i===2?3:null,target:null,cargo:null,
   reason:i===3?'Resting close to Hazel.':i>=6?'Hungry; scanning nearby seabed.':'Resting beside a familiar companion.',bond:null,sleepUntil:0,visitTarget:null,visitAfter:25+i*3,disturbances:0,restUntil:14+i*3,socialAfter:0,pendingShare:false,contact:null,meals:0,yields:0,care:0,decisionAt:0})
 }
 for(const [x,z] of [[-13,10],[-5,18],[12,15],[1,4],[19,20]] as const){const p=spot(x,z,-.8,.3);w.kelp.push({id:w.kelp.length,...p,cover:.8,urchins:4})}
 addFood(w,w.settings.food)
 for(const k of w.kelp)spawnUrchins(w,k,4)
 w.event='Miso and Mochi rest together. Pebble and Sunny are looking for lunch.'
 return w
}
export function addFood(w:BayWorld,count=6,center?:{x:number;z:number}) {
 for(let i=0;i<count&&w.food.filter(f=>f.available).length<90;i++){
  const id=w.nextFood++,a=id*2.39996,r=2+(id%7)*1.35
  const p=spot((center?.x??3)+Math.cos(a)*r,(center?.z??10)+Math.sin(a)*r,-.8,1.8)
  w.food.push({id,...p,kind:'clam',owner:null,available:true})
 }
 // Consumed entries may be discarded; cargo ownership is stored on the animal.
 w.food=w.food.filter(f=>f.available)
 event(w,'A new seabed food patch is available. Only nearby otters can discover it.')
}
function spawnUrchins(w:BayWorld,k:Kelp,count:number){
 for(let j=0;j<count;j++){const id=w.nextFood++,a=id*2.4,r=1+id%4*.7,p=spot(k.x+Math.cos(a)*r,k.z+Math.sin(a)*r,-.8,1.8);w.food.push({id,...p,kind:'urchin',owner:null,available:true,patch:k.id})}
}
export function addUrchins(w:BayWorld){for(const k of w.kelp){const added=Math.min(6,25-k.urchins);k.urchins+=added;spawnUrchins(w,k,added)}event(w,'More urchins are grazing. Watch kelp cover and the otters’ next meals.')}
export function setBayParameter(w:BayWorld,key:keyof BaySettings,value:number){
 w.settings[key]=value
 if(key==='food'){
  w.food=w.food.filter(f=>f.owner!==null||f.kind==='urchin')
  addFood(w,Math.round(value))
 } else if(key==='current')event(w,`Current changed to ${value.toFixed(1)}. Resting animals drift; swimming against it costs energy.`)
 else if(key==='tide')event(w,'The tide is moving. Shoreline clearance and dive depth change together.')
}
function release(w:BayWorld,o:Otter){for(const f of w.food)if(f.owner===o.id)f.owner=null;o.target=null}
function state(o:Otter,next:OtterState,reason:string){if(o.state!==next)o.timer=0;o.state=next;o.reason=reason}
function nearestKelp(w:BayWorld,o:Otter){return [...w.kelp].filter(k=>k.cover>.2).sort((a,b)=>dist(o,a)-dist(o,b))[0]}
function choice(w:BayWorld,o:Otter){
 let score=Infinity,best:Food|undefined
 for(const f of w.food){if(!f.available||w.sea-bayHeight(f.x,f.z)>9.5||dist(f,o)>19||!validWater(f.x,f.z,w.sea,o.radius))continue
  const ownership=f.owner===null||f.owner===o.id?0:4.5
  const value=dist(f,o)+ownership+(f.kind==='urchin'?(o.id%3===0?-3:1):0)
  if(value<score){score=value;best=f}
 }
 return best
}
// Account for the whole prone body on sloping seabed, including the muzzle.
export function forageHeight(o:Otter){
 const forwardX=Math.sin(o.heading),forwardZ=Math.cos(o.heading)
 return Math.max(...[-.8,0,.7,1.4].map(d=>bayHeight(o.x+forwardX*d,o.z+forwardZ*d)))+1.12
}
function move(w:BayWorld,o:Otter,dx:number,dz:number,dt:number){
 // Small swept steps prevent tunneling through shore/rock collision volumes.
 const oldX=o.x,oldZ=o.z
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16))
 for(let i=0;i<count;i++){
  const sx=dx/count,sz=dz/count
  if(validWater(o.x+sx,o.z+sz,w.sea,o.radius)){o.x+=sx;o.z+=sz}
  else if(validWater(o.x+sx,o.z,w.sea,o.radius))o.x+=sx
  else if(validWater(o.x,o.z+sz,w.sea,o.radius))o.z+=sz
 }
 o.vx=(o.x-oldX)/Math.max(dt,.001);o.vz=(o.z-oldZ)/Math.max(dt,.001)
}
function avoid(w:BayWorld,o:Otter,dx:number,dz:number){
 const speed=Math.hypot(dx,dz);if(speed<.001)return{x:0,z:0}
 let a=Math.atan2(dz,dx)
 // Look ahead with the same body clearance used by the movement integrator.
 if(!validWater(o.x+Math.cos(a)*2.2,o.z+Math.sin(a)*2.2,w.sea,o.radius)){
  for(const turn of [.45,-.45,.9,-.9,1.4,-1.4,2,-2,Math.PI])if(validWater(o.x+Math.cos(a+turn)*2.2,o.z+Math.sin(a+turn)*2.2,w.sea,o.radius)){a+=turn;break}
 }
 return{x:Math.cos(a)*speed,z:Math.sin(a)*speed}
}
const restingStates:OtterState[]=['raft','sleep','stone','wake','roll']
function unpair(w:BayWorld,o:Otter){
 const other=o.bond===null?undefined:w.otters[o.bond];o.bond=null;o.contact=null
 if(other?.bond===o.id){other.bond=null;other.contact=null;if(other.state==='sleep')state(other,'raft','The companion went to eat; resting here a little longer.')}
}
function holdPaws(w:BayWorld,a:Otter,b:Otter){
 if(a.bond!==null||b.bond!==null||a.energy<.7||b.energy<.7)return
 a.bond=b.id;b.bond=a.id;a.contact=b.id;b.contact=a.id
 a.sleepUntil=b.sleepUntil=w.time+60+(a.id%3)*8
 state(a,'sleep',`Holding ${b.name}’s paw and drifting together.`);state(b,'sleep',`Holding ${a.name}’s paw and drifting together.`)
 w.reunions++;event(w,`${b.name} settled beside ${a.name}. They touch paws and close their eyes.`)
}
/** A visitor responds to a real nearby raft. The button only invites a visit, not its outcome. */
export function inviteVisitor(w:BayWorld){
 const sleeper=w.otters.find(o=>o.state==='sleep'&&o.bond!==null)
 const guest=w.otters.filter(o=>o.mother===null&&o.bond===null&&o.pup===null&&o.energy>.68&&!o.cargo&&!feedingStates.includes(o.state)).sort((a,b)=>sleeper?dist(a,sleeper)-dist(b,sleeper):0)[0]
 if(!sleeper||!guest){event(w,'A visit needs a resting pair and a free neighbor. Let the bay settle first.');return false}
 release(w,guest);guest.visitTarget=sleeper.id;guest.visitAfter=w.time+55;state(guest,'visit',`Curious about ${sleeper.name}’s resting raft.`);event(w,`${guest.name} noticed the resting pair and is paddling over.`);return true
}
function socialEvents(w:BayWorld){
 for(const o of w.otters){
  if(o.bond!==null){const b=w.otters[o.bond];if(!b||o.energy<.66||b.energy<.66||dist(o,b)>2.25||!restingStates.includes(b.state)){unpair(w,o);if(o.state==='sleep')state(o,'raft','Letting go to attend to another need.')}}
  if(o.state!=='sleep'||o.timer<3||w.time<o.socialAfter)continue
  const visitor=w.otters.find(v=>v.id!==o.id&&v.id!==o.bond&&v.mother!==o.id&&v.y>w.sea-.3&&dist(o,v)<3.3&&['visit','swim','search','play'].includes(v.state))
  if(!visitor)continue
  const mate=o.bond===null?undefined:w.otters[o.bond]
  state(o,'wake',`${visitor.name} passed close by. Waking for a moment.`);o.disturbances++;o.socialAfter=w.time+18
  if(mate){state(mate,'wake',`A neighbor stirred the water beside ${o.name}.`);mate.disturbances++;mate.socialAfter=w.time+18}
  w.wakeEvents++;visitor.visitTarget=o.id
  if(visitor.energy>.78&&visitor.id%2===0){state(visitor,'play','A brief, gentle paddle around the raft.');w.playEvents++;event(w,`${visitor.name} woke the pair. A little play, then room to rest.`)}
  else {state(visitor,'leave','The pair woke up; giving them a little space.');event(w,`${visitor.name} stirred the water. The sleepers blink, turn and settle again.`)}
  visitor.visitAfter=w.time+55
 }
}
export function stepBay(w:BayWorld,dt:number){
 const n=Math.min(Math.max(dt,0),1/30);if(!n)return
 w.time+=n;w.tick++
 // Smooth sea-level changes, then relocate only animals made invalid by the shore.
 w.sea+=clamp(w.settings.tide-w.sea,-.4*n,.4*n)
 for(const o of w.otters)if(!validWater(o.x,o.z,w.sea,o.radius))Object.assign(o,spot(o.x,o.z,w.sea,o.radius,w.otters.filter(p=>p!==o),.08))
 for(const k of w.kelp){k.cover=clamp(k.cover+n*(.0028*(1-k.cover)-.00042*k.urchins),.04,1)}
 socialEvents(w)
 for(const o of w.otters){
  o.timer+=n;o.contact=null
  o.energy=clamp(o.energy-n*(submergedStates.includes(o.state)?.0038:.001),.05,1)
  if(o.y>=surfaceY(w)-.3)o.breath=clamp(o.breath+n*.2);else o.breath=clamp(o.breath-n*.045)
  let tx=o.x,tz=o.z,swimming=false,anchored=false
  const partner=o.partner===null?undefined:w.otters[o.partner],kelp=nearestKelp(w,o)
    // A dependent pup follows its mother and does not independently deep-dive.
  if(o.mother!==null){
   const mother=w.otters[o.mother],d=dist(o,mother)
   if(d>2.8){state(o,'rejoin','Paddling toward Hazel after drifting apart.');tx=mother.x+1.6*Math.cos(mother.heading);tz=mother.z-1.6*Math.sin(mother.heading);swimming=true}
   else {state(o,'raft','Resting beside Hazel; waiting for her next meal.');if(d<1.9&&mother.state==='raft')o.contact=mother.id;anchored=!!kelp&&dist(o,kelp)<5}
  } else if(o.cargo){
   if(o.y<surfaceY(w)-.2){state(o,'surface','Carrying the collected prey in a forepaw; returning for air.')}
   else if(o.state==='surface'){
    state(o,o.cargo==='clam'?'crack':'handle',o.cargo==='clam'?'A stone on the belly becomes an anvil. Three careful shell strikes.':'Turning the urchin between the paws before pulling it apart.')
   } else if(o.state==='crack'||o.state==='handle'){
    anchored=!!kelp&&dist(o,kelp)<5
    if(o.timer>(o.state==='crack'?5.2:3.8))state(o,'eat','The prey is open. Small bites, then a clean face and paws.')
   } else {
    state(o,'eat','Taking small bites from the opened prey.')
    anchored=!!kelp&&dist(o,kelp)<5
    if(o.timer>5.2){
     o.energy=clamp(o.energy+.38);o.meals++;w.meals++
     if(o.pup!==null)o.pendingShare=true
     else event(w,`${o.name} finished a ${o.cargo}. The shared food supply is smaller.`)
     o.cargo=null;state(o,o.pup!==null?'care':'groom',o.pup!==null?'Returning to the pup after feeding.':'Cleaning the muzzle and paws after a meal.')
    }
   }
  } else if(submergedStates.includes(o.state)){
   const food=w.food.find(f=>f.id===o.target&&f.available&&f.owner===o.id)
   // Reserve enough air to reach the surface. Searching is allowed to fail.
   const reserve=.08+Math.max(0,surfaceY(w)-o.y)/1.7*.045
   if(!food||o.breath<reserve){release(w,o);state(o,'surface',food?'Saving the remaining air for the ascent. This search can wait.':'The food is no longer available; returning to breathe.')}
   else {
    const d=dist(o,food),headReach=.65
    tx=food.x-Math.sin(o.heading)*headReach;tz=food.z-Math.cos(o.heading)*headReach;swimming=true
    const nearBottom=Math.abs(o.y-(forageHeight(o)))<.18
    if(o.state==='dive'&&nearBottom&&d<1.25)state(o,'forage','Whiskers search the crevice. Forepaws sweep the seabed for a meal.')
    else if(o.state==='forage'&&o.timer>4.6&&d<1.2&&nearBottom)state(o,'collect',`Found a ${food.kind}. Reaching, gripping, then lifting it clear.`)
    else if(o.state==='collect'&&o.timer>2.2&&d<1.35&&nearBottom){
     food.available=false;food.owner=null;o.cargo=food.kind;o.target=null
     if(food.kind==='urchin'){const patch=w.kelp[food.patch??0];patch.urchins=Math.max(0,patch.urchins-1)}
     state(o,'surface',`A ${food.kind} collected. Bringing it back up to eat.`)
     event(w,`${o.name} lifted a ${food.kind} from the seabed. ${food.kind==='urchin'?'One fewer grazer remains in this kelp patch.':'The shell still needs opening at the surface.'}`)
    }
   }
  } else if(o.state==='surface'){
   if(o.y>=surfaceY(w)-.1)state(o,'search','Breathing at the surface before choosing again.')
  } else if(o.state==='groom'&&o.timer<5){anchored=!!kelp&&dist(o,kelp)<5}
  else if(o.state==='care'&&o.pup!==null&&(o.pendingShare||o.timer<8)){
   const pup=w.otters[o.pup],d=dist(o,pup)
   if(d>2){tx=pup.x-1.65*Math.cos(pup.heading);tz=pup.z+1.65*Math.sin(pup.heading);swimming=true;o.reason='Returning with food for Pip.'}
   else {o.contact=pup.id;anchored=!!kelp&&dist(o,kelp)<5;o.reason='Grooming Pip while they rest side by side.';if(o.pendingShare){pup.energy=clamp(pup.energy+.25);o.pendingShare=false;o.care++;w.careEvents++;o.timer=0;event(w,`${o.name} returned and shared food with ${pup.name}.`)}}
  } else if(o.state==='yield'&&o.timer<2.3){
   o.reason='Another otter claimed this patch first; giving it room.';tx=o.x+Math.sin(o.heading+.7)*3;tz=o.z+Math.cos(o.heading+.7)*3;swimming=true
  } else if(o.state==='wake'){
   anchored=!!kelp&&dist(o,kelp)<6
   if(o.timer>2.1)state(o,'roll','Turning onto one side, then settling back.')
  } else if(o.state==='roll'){
   anchored=!!kelp&&dist(o,kelp)<6
   if(o.timer>3.4){if(o.bond!==null&&o.energy>.68){o.sleepUntil=w.time+15;state(o,'sleep','Finding the familiar paw again and dozing off.')}else state(o,'stone','Taking a moment with the stone kept on the belly.')}
  } else if(o.state==='stone'&&o.timer<5.5){
   anchored=!!kelp&&dist(o,kelp)<6
  } else if(o.state==='sleep'&&o.bond!==null&&o.energy>.66){
   o.contact=o.bond;anchored=!!kelp&&dist(o,kelp)<6
   if(w.time>o.sleepUntil){unpair(w,o);state(o,'stone','Waking naturally and turning a stone between the paws.');o.socialAfter=w.time+12}
  } else if(o.state==='visit'&&o.visitTarget!==null&&o.timer<36){
   const host=w.otters[o.visitTarget]
   if(!host||!restingStates.includes(host.state)){state(o,'leave','The resting raft moved on; taking another route.')}
   else {const a=Math.atan2(o.z-host.z,o.x-host.x);tx=host.x+Math.cos(a)*3;tz=host.z+Math.sin(a)*3;swimming=true}
  } else if((o.state==='play'||o.state==='leave')&&o.visitTarget!==null&&o.timer<(o.state==='play'?5:4)){
   const host=w.otters[o.visitTarget]
   if(host){const a=Math.atan2(o.z-host.z,o.x-host.x)+(o.state==='play'?.45:0),radius=o.state==='play'?3.6:6;tx=host.x+Math.cos(a)*radius;tz=host.z+Math.sin(a)*radius;swimming=true}
  } else if(o.state==='visit'||o.state==='leave'||o.state==='play'||o.state==='stone'){
   o.visitTarget=null;o.restUntil=w.time+8;state(o,'raft','Pausing before the next choice.')
  } else if(o.energy<.67||o.state==='swim'){
   let food=w.food.find(f=>f.id===o.target&&f.available)
   if(!food||w.time>=o.decisionAt){food=choice(w,o);o.decisionAt=w.time+1.2;release(w,o);o.target=food?.id??null}
   if(food){
    const d=dist(o,food)
    if(food.owner!==null&&food.owner!==o.id&&d<5){o.yields++;w.contests++;release(w,o);state(o,'yield','A neighbor reached the same food first.');event(w,`${o.name} yielded a food patch to ${w.otters[food.owner].name}.`)}
    else if(d<.7&&food.owner===null&&o.breath>.75){food.owner=o.id;state(o,'dive',`Diving for a ${food.kind}; neighbors must choose another item.`)}
    else {state(o,'swim','A food item is within perception range; approaching it.');tx=food.x;tz=food.z;swimming=true}
   } else {state(o,'search','No accessible food nearby; exploring another part of the bay.');const a=w.time*.08+o.id*2.4;tx=o.x+Math.cos(a)*5;tz=o.z+Math.sin(a)*5;swimming=true}
  } else {
   release(w,o)
   const d=partner?dist(o,partner):Infinity
   const nearbyRaft=w.otters.find(a=>a.bond!==null&&a.state==='sleep'&&dist(o,a)<10)
   const wantsVisit=o.partner===null&&o.energy>.72&&w.time>o.visitAfter&&nearbyRaft
   if(wantsVisit){o.visitTarget=nearbyRaft.id;o.visitAfter=w.time+55;state(o,'visit',`Curious about ${nearbyRaft.name}’s resting raft.`)}
   const willing=partner&&w.settings.social>.15&&w.time>o.socialAfter&&o.energy>.7&&partner.energy>.7&&['raft','groom','rejoin','sleep'].includes(partner.state)
   // Only the follower makes a short, optional approach. No long-range homing.
   if(wantsVisit){tx=o.x;tz=o.z}
   else if(willing&&d<5.5&&d>1.7&&o.id>partner.id&&o.timer<12){
    state(o,'rejoin',`Paddling closer to nearby ${partner.name}.`)
    tx=partner.x+1.5*Math.cos(partner.heading);tz=partner.z-1.5*Math.sin(partner.heading);swimming=true
   } else if(willing&&d<2.1){
    if(o.state==='rejoin'){w.reunions++;event(w,`${o.name} found a resting place beside ${partner.name}.`)}
    state(o,'raft',`Drifting beside ${partner.name}; free to separate when hungry.`)
    // Touch is a consequence of proximity and similar orientation, never a spring.
    if(d<1.72&&Math.abs(Math.atan2(Math.sin(o.heading-partner.heading),Math.cos(o.heading-partner.heading)))<.35)holdPaws(w,o,partner)
    anchored=!!kelp&&dist(o,kelp)<6
   } else if(o.state==='rejoin'){
    o.socialAfter=w.time+18;state(o,'raft','The companion moved on; resting here for a while.');o.restUntil=w.time+10
   } else if(w.time<o.restUntil){
    state(o,'raft','Floating quietly; small strokes keep balance.');anchored=!!kelp&&dist(o,kelp)<6
   } else if(kelp&&dist(o,kelp)>4){
    state(o,'shelter','Paddling toward a nearby kelp shelter.');tx=kelp.x;tz=kelp.z;swimming=true
   } else {
    state(o,'groom','Pausing to groom before another rest.');o.restUntil=w.time+18+o.id*2
   }
  }

  let dx=tx-o.x,dz=tz-o.z
  const distance=Math.hypot(dx,dz)
  const socialMove=['rejoin','care','visit','play','leave'].includes(o.state)
  if(swimming&&distance>.08){
   const speed=Math.min(submergedStates.includes(o.state)?.48:socialMove?.65:1.25,distance*.65)
   const v=avoid(w,o,dx/distance*speed,dz/distance*speed);dx=v.x;dz=v.z
  }else{dx=0;dz=0}
  // Anticipate a neighbor instead of waiting for a hard overlap.
  for(const other of w.otters)if(other!==o&&Math.abs(other.y-o.y)<1.25){
   const d=dist(o,other),comfortable=(o.bond===other.id||(o.partner===other.id&&(['rejoin','care'].includes(o.state)||o.mother!==null))?.73:1.12)*(o.scale+other.scale)
   if(d<comfortable&&d>.001&&o.contact!==other.id){const force=(comfortable-d)*.65;dx+=(o.x-other.x)/d*force;dz+=(o.z-other.z)/d*force}
  }
  let flow=currentAt(w,o.x,o.z)
  if(o.bond!==null){const other=w.otters[o.bond];anchored=w.kelp.some(k=>k.cover>.2&&dist({x:(o.x+other.x)/2,z:(o.z+other.z)/2},k)<6);flow=currentAt(w,(o.x+other.x)/2,(o.z+other.z)/2)}
  const drag=anchored?.12:submergedStates.includes(o.state)?.025:.32
  if(swimming)o.energy=clamp(o.energy-n*(.0015+Math.max(0,-(dx*flow[0]+dz*flow[1]))*.001),.05,1)
  // Active swimmers counter drift on arrival; resting animals still follow the current.
  const arrivalDrift=swimming?Math.min(1,distance/2):1
  const desiredX=dx+flow[0]*drag*arrivalDrift,desiredZ=dz+flow[1]*drag*arrivalDrift
  // Low-pass velocity gives acceleration, braking and drift a visible duration.
  const blend=1-Math.exp(-n*1.5)
  let vx=o.vx+(desiredX-o.vx)*blend,vz=o.vz+(desiredZ-o.vz)*blend
  const acceleration=Math.hypot(vx-o.vx,vz-o.vz),maxChange=.85*n
  if(acceleration>maxChange){vx=o.vx+(vx-o.vx)/acceleration*maxChange;vz=o.vz+(vz-o.vz)/acceleration*maxChange}
  move(w,o,vx*n,vz*n,n)
  if(swimming&&Math.hypot(dx,dz)>.12&&!['forage','collect'].includes(o.state)){
   const angle=o.state==='rejoin'&&partner&&dist(o,partner)<3?partner.heading:Math.atan2(dx,dz),delta=Math.atan2(Math.sin(angle-o.heading),Math.cos(angle-o.heading))
   o.heading+=clamp(delta,-.85*n,.85*n)
  }
  const diveY=Math.min(surfaceY(w),forageHeight(o))
  const targetY=submergedStates.includes(o.state)?diveY:surfaceY(w)
  o.y+=clamp(targetY-o.y,-n*1.5,n*1.7)
 }
 // Resolve oriented body capsules rather than treating long animals as wide discs.
 for(let iteration=0;iteration<10;iteration++)for(let i=0;i<w.otters.length;i++)for(let j=i+1;j<w.otters.length;j++){
  const a=w.otters[i],b=w.otters[j],c=bodyContact(a,b)
  if(Math.abs(a.y-b.y)>1.25||c.gap>=.02)continue
  const push=(.025-c.gap)/2
  let moved=false
  if(validWater(a.x-c.nx*push,a.z-c.nz*push,w.sea,a.radius)){a.x-=c.nx*push;a.z-=c.nz*push;moved=true}
  if(validWater(b.x+c.nx*push,b.z+c.nz*push,w.sea,b.radius)){b.x+=c.nx*push;b.z+=c.nz*push;moved=true}
  if(!moved)Object.assign(b,spot(b.x,b.z,w.sea,b.radius,w.otters.filter(o=>o!==b)))
 }
 for(const o of w.otters)if(o.contact!==null){const other=w.otters[o.contact];if(dist(o,other)>1.95||!['raft','care','sleep'].includes(other.state))o.contact=null;else if(['raft','care','sleep'].includes(o.state))other.contact=o.id}

}
export const stateLabel:Record<OtterState,string>={search:'Searching',swim:'Swimming',shelter:'Seeking shelter',dive:'Diving into the forest',forage:'Searching the seabed',collect:'Picking up prey',surface:'Returning for air',crack:'Opening a clam',handle:'Preparing an urchin',eat:'Eating, bite by bite',groom:'Grooming',raft:'Floating at rest',rejoin:'Finding a companion',care:'Caring for Pip',yield:'Giving way',sleep:'Paws together, asleep',wake:'A sleepy interruption',roll:'Turning over',stone:'A favorite stone',visit:'A curious visitor',play:'A little play',leave:'Giving them room'}
export function bayMetrics(w:BayWorld){return{food:w.food.filter(f=>f.available).length,kelp:Math.round(w.kelp.reduce((sum,k)=>sum+k.cover,0)/w.kelp.length*100),urchins:w.kelp.reduce((sum,k)=>sum+k.urchins,0),paired:w.otters.filter(o=>o.contact!==null).length,meals:w.meals,contests:w.contests,care:w.careEvents,wakes:w.wakeEvents,play:w.playEvents}}

/** Short centerline segment plus a rounded body radius; matches the rendered silhouette. */
export function bodyContact(a:Otter,b:Otter){
 const endpoints=(o:Otter)=>[-1,1].map(sign=>({x:o.x+Math.sin(o.heading)*.75*o.scale*sign,z:o.z+Math.cos(o.heading)*.75*o.scale*sign}))
 const aa=endpoints(a),bb=endpoints(b)
 const closest=(p:{x:number;z:number},s:{x:number;z:number},e:{x:number;z:number})=>{const dx=e.x-s.x,dz=e.z-s.z,t=clamp(((p.x-s.x)*dx+(p.z-s.z)*dz)/(dx*dx+dz*dz));return{x:s.x+dx*t,z:s.z+dz*t}}
 let pa=aa[0],pb=bb[0],best=Infinity
 for(const p of aa){const q=closest(p,bb[0],bb[1]),d=dist(p,q);if(d<best){best=d;pa=p;pb=q}}
 for(const p of bb){const q=closest(p,aa[0],aa[1]),d=dist(p,q);if(d<best){best=d;pa=q;pb=p}}
 const cross=(x:number,z:number,y:number,w:number)=>x*w-z*y,ax=aa[1].x-aa[0].x,az=aa[1].z-aa[0].z,bx=bb[1].x-bb[0].x,bz=bb[1].z-bb[0].z,den=cross(ax,az,bx,bz)
 if(Math.abs(den)>1e-8){const dx=bb[0].x-aa[0].x,dz=bb[0].z-aa[0].z,t=cross(dx,dz,bx,bz)/den,u=cross(dx,dz,ax,az)/den;if(t>=0&&t<=1&&u>=0&&u<=1){best=0;pa={x:a.x,z:a.z};pb={x:b.x,z:b.z}}}
 const d=dist(pa,pb),nx=d>.0001?(pb.x-pa.x)/d:1,nz=d>.0001?(pb.z-pa.z)/d:0
 return{gap:best-.64*(a.scale+b.scale),nx,nz}
}
