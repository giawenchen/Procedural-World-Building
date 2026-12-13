import { MEAL } from './otterMealTiming'
import { OTTER_SCALES, otterContact, safeOtterStep, resolveOtterContacts } from './otterContacts'
import { createCoastalClam, createCoastalMaterial } from './coastalProps'
import * as THREE from 'three'
import { createBayEcology, stepBayEcology, consumeBayPrey, selectBayFood, bayEcologySummary } from './bayEcology'
import { bayClearance, stepBayMotion, type BayMotion, type BayObstacle } from './bayMotion'
import type { OtterPose } from './otterActivity'

export type BayEcologyControls = {
  turbidity: number; population: number; currentDirection: number; speed: number
  overlay: 'none' | 'light' | 'food' | 'flow'
}
type Ecology = ReturnType<typeof createBayEcology>
type Patch = Ecology['patches'][number]
type Phase = 'rest' | 'swim' | 'dive' | 'forage' | 'surface' | 'eat'
export type EcologyAgent = {
  motion: BayMotion; energy: number; breath: number; phase: Phase; timer: number
  target: Patch['id'] | null; cargo: number; cargoKind?: 'clam'|'urchin'; meals?:number; distance?:number; trail?:[number,number,number][]; reason: string; pose: OtterPose
  lastDistance: number; stalled: number; avoided: Patch['id'] | null
}
export type EcologyRun = { state: Ecology; agents: EcologyAgent[]; seconds: number }
export type EcologyContext = { tide: number; light: number; current: number; bed: (x:number,z:number)=>number; obstacles: BayObstacle[]; substrate?: (x:number,z:number)=>'rock'|'sand'; flow?: (x:number,z:number)=>{x:number;z:number}; canCollect?:(index:number,patch:Patch)=>boolean }
export const ECOLOGY_DAY_SECONDS = 12
export const ECOLOGY_STEP = .05
const clamp = (n:number,a=0,b=1) => Math.max(a,Math.min(b,n))
export const ecologyPopulation = (params: BayEcologyControls) => Math.round(clamp(Number.isFinite(params.population)?params.population:3,0,3))

export function createEcologyRun(seed: number, context: EcologyContext): EcologyRun {
  return { state: createBayEcology(seed, context.bed, context.substrate), seconds: 0,
    agents: [[0,.45,-2.1],[3,-1.8,-2.1],[-3.6,-3.4,-1.8]].map(([x,z,heading],i)=>({
      motion:{x,y:context.tide+.025,z,heading,speed:0,turn:0}, energy:.58+i*.09, breath:1,
      phase:'rest',timer:0,target:null,cargo:0,reason:'Resting; energy reserves are sufficient',pose:'float',lastDistance:Infinity,stalled:0,avoided:null,
    })) }
}

/** The live scene and paired experiment use this identical, fixed-step decision loop. */
export function stepEcologyRun(run: EcologyRun, params: BayEcologyControls, context: EcologyContext, dt=ECOLOGY_STEP) {
  stepBayEcology(run.state,{turbidity:clamp(params.turbidity),tide:context.tide,light:context.light},dt/ECOLOGY_DAY_SECONDS*clamp(Number.isFinite(params.speed)?params.speed:1,0,12))
  run.seconds += dt
  const count=ecologyPopulation(params),surface=context.tide+.025
  const bodies=run.agents.slice(0,count).map((a,i)=>({motion:a.motion,scale:OTTER_SCALES[i]}))
  const valid=(m:BayMotion)=>bayClearance(m.x,m.z,m.y,context.obstacles)&&context.bed(m.x,m.z)+.36<=m.y
  resolveOtterContacts(bodies,valid)
  const direction=params.currentDirection*Math.PI/180
  for(let i=0;i<count;i++) {
    const a=run.agents[i],m=a.motion
    const local=context.flow?.(m.x,m.z)??{x:Math.sin(direction)*context.current,z:Math.cos(direction)*context.current}
    const localSpeed=Math.hypot(local.x,local.z),flowX=localSpeed?local.x/localSpeed:0,flowZ=localSpeed?local.z/localSpeed:0
    a.timer+=dt
    const submerged=m.y<context.tide-.4
    a.breath=clamp(a.breath+dt*(submerged?-.013:.13))
    const against=Math.max(0,-Math.sin(m.heading)*flowX-Math.cos(m.heading)*flowZ)
    const effort=(a.phase==='rest'?.00085:.0018)+m.speed*(.0015+against*localSpeed*.005)
    a.energy=clamp(a.energy-effort*dt)
    const enter=(phase:Phase,reason:string)=>{a.phase=phase;a.timer=0;a.reason=reason;a.stalled=0;a.lastDistance=Infinity}
    let patch=run.state.patches.find(p=>p.id===a.target)
    if(a.phase==='rest' && a.energy<.66 && a.breath>.94 && a.timer>1.5) {
      const candidates=run.state.patches.filter(p=>p.id!==a.avoided && p.urchins>.08 &&
        Array.from({length:8},(_,k)=>Math.abs(context.bed(p.x+Math.sin(k*Math.PI/4)*.85,p.z+Math.cos(k*Math.PI/4)*.85)-p.bed)).every(d=>d<.4) &&
        bayClearance(p.x,p.z,p.bed+.9,context.obstacles) &&
        !run.agents.slice(0,count).some((other,j)=>j!==i && other.target===p.id && ['swim','dive','forage'].includes(other.phase)))
      // Offset the search origin slightly upstream: otherwise comparable down-current food is cheaper.
      patch=selectBayFood({...run.state,patches:candidates},m.x+local.x,m.z+local.z,a.energy)??undefined
      if(patch){a.target=patch.id;enter('swim','Hungry: swimming to an available food patch')}
      else {a.reason='Hungry: resting while reachable food is scarce or occupied';a.timer=-2.5;a.avoided=null}
    }
    if(['swim','dive','forage'].includes(a.phase) && (!patch || patch.urchins<=.08 || a.breath<.28)) {
      a.avoided=a.target;a.target=null
      enter('surface',a.breath<.28?'Low breath: returning to the surface':'Food depleted by another otter: returning to rest')
    }
    let goal={x:m.x,y:surface,z:m.z}
    if(patch && ['swim','dive','forage'].includes(a.phase)) {
      const reach=a.phase==='forage'?.16:0
      goal={x:patch.x+Math.sin(m.heading)*reach,y:a.phase==='swim'?surface:patch.bed+.78,z:patch.z+Math.cos(m.heading)*reach}
      const distance=Math.hypot(m.x-goal.x,m.y-goal.y,m.z-goal.z)
      if(a.phase==='swim' && distance<Math.min(4.2,Math.max(1.1,(surface-patch.bed-.9)*.75))) enter('dive','Diving to the selected food patch')
      else if(a.phase==='dive' && distance<.22) enter('forage','At the patch: gathering a finite meal')
      else if(a.phase==='forage' && distance<.25 && a.timer>1.6 && (context.canCollect?.(i,patch)??true)) {
        // This is the only depletion point: actual arrival, never selection or a scheduled timer alone.
        a.cargo=consumeBayPrey(run.state,patch.id,1)
        a.cargoKind=patch.substrate==='rock'?'urchin':'clam';a.meals=(a.meals??0)+(a.cargo>0?1:0)
        enter('surface',a.cargo>0?(a.cargoKind==='urchin'?'Urchin collected: less grazing on this reef':'Clam collected from the sandy bed'):'Patch exhausted: returning without a meal')
        goal={x:m.x,y:surface,z:m.z}
      }
      if(distance>a.lastDistance-.001) a.stalled+=dt
      else a.stalled=0
      a.lastDistance=distance
      if(a.stalled>10){a.avoided=a.target;a.target=null;enter('surface','Blocked approach: surfacing to choose another patch');goal={x:m.x,y:surface,z:m.z}}
    }
    if(a.phase==='surface') {
      // Rise on an advancing arc, not an elevator directly above the meal.
      const glide=Math.min(1.4,Math.max(0,surface-m.y)*.9)
      const heading=m.heading+Math.sin(a.timer*.35)*.18
      goal=a.cargo>0&&a.timer<.95?{x:m.x,y:m.y,z:m.z}:{x:clamp(m.x+Math.sin(heading)*glide,-8,8),y:surface,z:clamp(m.z+Math.cos(heading)*glide,-6,5)}
      if(Math.abs(m.y-surface)<.07) {
        if(a.cargo>0) enter('eat','Eating at the surface: replenishing energy')
        else {a.target=null;enter('rest','Recovering breath before the next search')}
      }
    }
    if(a.phase==='eat') {
      const bite=Math.min(a.cargo,Math.max(0,Math.min(a.timer,MEAL.eat)-Math.max(a.timer-dt,MEAL.open))/(MEAL.eat-MEAL.open))
      a.cargo-=bite;a.energy=clamp(a.energy+bite*.38)
      if(a.timer>=MEAL.rub){a.cargo=0;a.target=null;enter('rest','Fed: holding the stone after grooming')}
      else a.reason=a.timer<MEAL.place?'Settling on the back with the clam':a.timer<MEAL.knock?'Cracking the shell with the stone':a.timer<MEAL.open?'Opening the cracked shell':a.timer<MEAL.eat?'Eating the exposed meal':a.timer<MEAL.discard?'Releasing the empty shell':a.timer<MEAL.groom?'Smoothing the crown and cheek fur':'Rubbing the stone before resting'
    }
    if(a.phase==='rest') {
      // Kelp offers drag shelter. Drift and metabolic cost both respond to current direction.
      const shelter=run.state.patches.reduce((best,p)=>Math.max(best,p.kelp*Math.exp(-Math.hypot(p.x-m.x,p.z-m.z)/2)),0)
      const drift=localSpeed>0?.08+localSpeed*.12*(1-shelter):0
      goal={x:clamp(m.x+flowX*drift,-7,7),y:surface,z:clamp(m.z+flowZ*drift,-5,4)}
      if(a.energy>=.66 && a.timer>14){
        a.reason=shelter>.35?'Fed: resting in kelp shelter':'Fed: resting and drifting with the current'
        let best:Patch|undefined,bestScore=-Infinity
        for(const p of run.state.patches){
          if(p.depth<.8||!bayClearance(p.x,p.z,surface,context.obstacles))continue
          const f=context.flow?.(p.x,p.z)??{x:0,z:0},distance=Math.hypot(p.x-m.x,p.z-m.z)
          const score=p.kelp*.8-Math.hypot(f.x,f.z)*1.5-distance*.055
          if(score>bestScore){bestScore=score;best=p}
        }
        const here=shelter*.8-localSpeed*1.5
        if(best&&bestScore>here+.08&&Math.hypot(best.x-m.x,best.z-m.z)>1.1){goal={x:best.x,y:surface,z:best.z};a.reason='Seeking quieter water beside the kelp'}
      }
    }
    const neighbors=bodies.filter((_,j)=>j!==i)
    // Anticipate nearby bodies over a short horizon; deep swimmers can pass below a raft.
    const heightGap=(o:typeof neighbors[number])=>Math.min(Math.abs(o.motion.y-m.y),Math.abs(o.motion.y-(m.y+Math.max(-.5,Math.min(.5,goal.y-m.y)))))
    const others=neighbors.filter(o=>heightGap(o)<1.1).map(o=>({
      x:o.motion.x+Math.sin(o.motion.heading)*(o.motion.speed*.6-.17*o.scale),
      z:o.motion.z+Math.cos(o.motion.heading)*(o.motion.speed*.6-.17*o.scale),radius:1.14*o.scale*Math.max(0,1-heightGap(o)/1.1),top:m.y+1,
    }))
    const proposed=stepBayMotion(m,goal,dt,context.bed,[...context.obstacles,...others])
    a.motion=safeOtterStep(m,proposed,OTTER_SCALES[i],neighbors)
    if(Math.hypot(a.motion.x-m.x,a.motion.y-m.y,a.motion.z-m.z)<.0001 && Math.hypot(proposed.x-m.x,proposed.y-m.y,proposed.z-m.z)>.0001){
      // If there is no room to turn, a gentle back/side paddle opens that room.
      const nearest=neighbors.map(o=>otterContact({motion:m,scale:OTTER_SCALES[i]},o)).sort((a,b)=>a.gap-b.gap)[0]
      if(nearest&&nearest.gap<.35){
        const retreat={...m,x:m.x-nearest.nx*.28*dt,z:m.z-nearest.nz*.28*dt,speed:.28,turn:0}
        if(valid(retreat))a.motion=safeOtterStep(m,retreat,OTTER_SCALES[i],neighbors)
      }
    }
    bodies[i].motion=a.motion
    a.distance=(a.distance??0)+Math.hypot(a.motion.x-m.x,a.motion.y-m.y,a.motion.z-m.z)
    const trail=a.trail??(a.trail=[]),last=trail[trail.length-1]
    if(!last||Math.hypot(a.motion.x-last[0],a.motion.y-last[1],a.motion.z-last[2])>.18){trail.push([a.motion.x,a.motion.y,a.motion.z]);if(trail.length>180)trail.shift()}
    a.pose=a.phase==='eat'?'eat':a.phase==='rest'?(a.reason.startsWith('Seeking')?'swim':'float'):a.phase==='forage'||(a.phase==='surface'&&a.cargo>0&&a.timer<.95)?'forage':a.phase==='dive'?'dive':'swim'
  }
  resolveOtterContacts(bodies,valid)
}

export function ecologySnapshot(run: EcologyRun, params: BayEcologyControls) {
  const count=ecologyPopulation(params)
  // Consult the model summary as the source of aggregate ecology information.
  const summary=bayEcologySummary(run.state)
  return {day:Number(run.state.days.toFixed(9)),kelp:summary.meanKelp,urchins:summary.totalUrchins,
    energy:count?run.agents.slice(0,count).reduce((n,a)=>n+a.energy,0)/count:0,
    reason:count?run.agents[0].reason:'No otters: urchins graze without predation',seed:run.state.seed}
}

/** Restrained instanced clusters; overlays are opt-in and never replace atlas discoveries. */
export function createEcologyView(scene: THREE.Scene, bedAt?: (x:number,z:number)=>number, preyVisible=true) {
  const root=new THREE.Group();root.name='Living bay resources';scene.add(root)
  const bodies=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.12,1),createCoastalMaterial({colour:'#3d2947',patch:'#62445e',patchScale:.16}),144)
  const spines=new THREE.InstancedMesh(new THREE.ConeGeometry(.008,.17,4),createCoastalMaterial({colour:'#4e3158',patch:'#79566f',patchScale:.15}),144*64)
  root.add(bodies,spines)
  bodies.castShadow=bodies.receiveShadow=true
  spines.castShadow=true
  const markers=new THREE.InstancedMesh(new THREE.RingGeometry(.24,.32,20),new THREE.MeshBasicMaterial({color:'#c3dc8e',transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}),48)
  root.add(markers)
  const arrows=Array.from({length:25},(_,i)=>{
    const arrow=new THREE.ArrowHelper(new THREE.Vector3(0,0,1),new THREE.Vector3((i%5-2)*3,-.55,Math.floor(i/5)*2.6-6),1.1,0xf0dba0,.2,.1)
    root.add(arrow);return arrow
  })
  // Use the same cupped, painted valves as the held food and discovery model.
  const clam=createCoastalClam(),lower=clam.group.children[0] as THREE.Mesh,upper=clam.lid.children[0] as THREE.Mesh
  const shells=new THREE.InstancedMesh(lower.geometry,lower.material,144),shellTops=new THREE.InstancedMesh(upper.geometry,upper.material,144)
  for(const mesh of [shells,shellTops]){mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)}
  const trails=Array.from({length:3},(_,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(180*3),3));g.setDrawRange(0,0);const line=new THREE.Line(g,new THREE.LineBasicMaterial({color:['#fff2ba','#edbd9e','#b7e4dc'][i],transparent:true,opacity:.8}));line.frustumCulled=false;root.add(line);return line})
  const dummy=new THREE.Object3D(),color=new THREE.Color(),up=new THREE.Vector3(0,1,0)
  return {root,update(state:Ecology,params:BayEcologyControls,tide:number,flow?: (x:number,z:number)=>{x:number;z:number},agents:readonly EcologyAgent[]=[]) {
    trails.forEach((line,i)=>{line.visible=params.overlay==='flow'&&i<ecologyPopulation(params);const points=agents[i]?.trail??[],a=line.geometry.getAttribute('position') as THREE.BufferAttribute;points.forEach((p,j)=>a.setXYZ(j,p[0],p[1]+.06,p[2]));a.needsUpdate=true;line.geometry.setDrawRange(0,points.length)})
    let bodyCount=0,spineCount=0,shellCount=0
    for(const [index,p] of state.patches.entries()) {
      const density=clamp(p.urchins/Math.max(.01,p.capacity))
      const count=preyVisible?Math.min(4,Math.ceil(density*4)):0
      for(let j=0;j<count && bodyCount<144;j++){
        const angle=j*2.4+index,spread=j===0?0:.27+j*.07
        const scale=.55+.45*Math.min(1,density*4-j)
        const x=p.x+Math.sin(angle)*spread,z=p.z+Math.cos(angle)*spread
        // The flattened body touches the bed at every population scale.
        const y=(bedAt?.(x,z)??p.bed)+(p.substrate==='sand'?.005:.092)*scale
        if(p.substrate==='sand'){dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.setScalar(scale*.72);dummy.updateMatrix();shells.setMatrixAt(shellCount,dummy.matrix);shellTops.setMatrixAt(shellCount++,dummy.matrix);continue}
        dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(scale,scale*.78,scale);dummy.updateMatrix();bodies.setMatrixAt(bodyCount++,dummy.matrix)
        for(let k=0;k<64;k++){
          const rise=.05+.95*(k+.5)/64,radius=Math.sqrt(1-rise*rise)
          const direction=new THREE.Vector3(Math.sin(k*2.399)*radius,rise,Math.cos(k*2.399)*radius)
          dummy.position.set(x,y,z).addScaledVector(direction,.135*scale);dummy.quaternion.setFromUnitVectors(up,direction);dummy.scale.setScalar(scale);dummy.updateMatrix();spines.setMatrixAt(spineCount++,dummy.matrix)
        }
      }
      if(index<48){dummy.position.set(p.x,p.bed+.035,p.z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.setScalar(params.overlay==='food'?.7+density*1.8:.7+clamp(p.light)*2);dummy.updateMatrix();markers.setMatrixAt(index,dummy.matrix)
        color.set(params.overlay==='light'?'#e8d78c':'#bda5d6').multiplyScalar(.35+.65*(params.overlay==='light'?clamp(p.light):density));markers.setColorAt(index,color)}
    }
    shells.count=shellTops.count=shellCount;shells.instanceMatrix.needsUpdate=shellTops.instanceMatrix.needsUpdate=true;
    bodies.count=bodyCount;spines.count=spineCount;bodies.instanceMatrix.needsUpdate=spines.instanceMatrix.needsUpdate=true
    markers.count=Math.min(48,state.patches.length);markers.visible=params.overlay==='light'||params.overlay==='food';markers.instanceMatrix.needsUpdate=true;if(markers.instanceColor)markers.instanceColor.needsUpdate=true
    arrows.forEach(arrow=>{arrow.visible=params.overlay==='flow';arrow.position.y=Math.min(tide-.55,(bedAt?.(arrow.position.x,arrow.position.z)??tide-1.7)+1.1);const v=flow?.(arrow.position.x,arrow.position.z)??{x:Math.sin(params.currentDirection*Math.PI/180),z:Math.cos(params.currentDirection*Math.PI/180)};const speed=Math.hypot(v.x,v.z);arrow.visible=arrow.visible&&speed>.005;if(speed>.005){arrow.setDirection(new THREE.Vector3(v.x,0,v.z).normalize());arrow.setLength(.3+speed*1.5,.16,.08)}})
  }}
}
