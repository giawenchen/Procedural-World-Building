import { OtterMealPerformance, type MealPhase } from './otterMealPerformance.ts'
import { solvePawReach } from './otterGrip.ts'
import { createPurpleUrchin } from './bayDiscoveries.ts'
import { createCoastalClam } from './coastalProps.ts'
import * as THREE from 'three'
import type { OtterPose } from './otterActivity'
import { loadOtter, type OtterLook } from './otterWorld/otterAsset.ts'

type Side = 'back' | 'belly'
/** Which way up each activity is played. */
const SIDE: Record<OtterPose, Side> = {
  float: 'back', hold: 'back', look: 'back', groom: 'back', sleep: 'back', eat: 'back',
  swim: 'belly', dive: 'belly', forage: 'belly',
}
/** The keyed clip that plays for each activity. */
const CLIP: Record<OtterPose, string> = {
  float: 'idle_float', hold: 'idle_float', look: 'look', groom: 'groom', sleep: 'sleep', eat: 'eat',
  swim: 'swim', dive: 'swim', forage: 'forage',
}
/** Moments in the roll clip, in seconds: it is authored at 24 frames per second. */
const BELLY_DOWN = 26 / 24, SETTLED = 58 / 24
/** The turn back up starts at frame 34. Joining a little earlier lets the fade finish before the turn. */
const ROLL_UP = 29 / 24, ROLL_UP_FADE = .2
/** When the chest is turned away during the roll, the rock can be put away or brought out unseen. */

/** Size in the bay, and the height of the modelled waterline above the model's origin. */
const SCALE = .7, WATERLINE = .19
/** The painted otter is deeper through the chest and floats with its long axis a little under the surface. */
const PAINTED_WATERLINE = .14
/** The scene places the root this far above the water surface. */
const ROOT_ABOVE_WATER = .025
const DRY = -1e4

/**
 * The otter authored in Blender, playing hand-keyed clips: art/otter-cove-rig.
 * `look.painted` chooses the painted otter, which is fitted to the same skeleton and plays the same clips.
 * This class chooses a clip for each activity, turns the otter over with the roll clip when the
 * next activity is played the other way up, and tilts the swimmer along its path.
 * The scene owns where the otter is. The motion is authored for appeal, not recorded behaviour.
 */
export class OtterClipRig {
  readonly root = new THREE.Group()
  readonly ready: Promise<void>
  private pose = new THREE.Group()
  private mixer?: THREE.AnimationMixer
  private eyes: { eye: THREE.Object3D; lid: THREE.Object3D; offset: THREE.Vector3 }[] = []
  private actions = new Map<string, THREE.AnimationAction>()
  private weights = new Map<string, number>()
  private playing = 'idle_float'
  private fade = .3
  private side: Side = 'back'
  private turning: 'over' | 'up' | null = null
  private mode: OtterPose = 'float'
  private carrying = false
  private food = new THREE.Group()
  private lid = new THREE.Group()
  private clamFood = new THREE.Group()
  private urchinFood = new THREE.Group()
  private rock?: THREE.ShaderMaterial
  private performance?:OtterMealPerformance
  private mealPhase:MealPhase='rest'
  private mealTime=0
  private hasMealPhase=false
  private level = { value: DRY }
  private water = DRY
  private tint = { value: new THREE.Color(1, 1, 1) }
  private pitch = 0
  private speed = 0
  private bank = 0
  private lastHeading = 0
  private turnRate = 0
  private flex: {bone:THREE.Object3D;share:number;wave:number;lag:number;angle:number;applied:THREE.Quaternion}[] = []
  private last = new THREE.Vector3()
  private tracked = false
  private disposed = false
  private gripTarget:THREE.Vector3|null=null
  private handCorrections:Array<{bone:THREE.Object3D;rotation:THREE.Quaternion}>=[]
  private skinSamples:Array<{mesh:THREE.SkinnedMesh;indices:number[]}>=[]
  private gripError=Infinity
  private floorGap=Infinity

  constructor(look: OtterLook = {}) {
    this.root.add(this.pose)
    this.buildFood()
    // In the bay the water surface is drawn by the scene, so the otter adds only the broken white line.
    this.ready = loadOtter({ veil: 0, depth: 1e4, foam: false, ...look, shared: { level: this.level, tint: this.tint } }).then(otter => {
      if (this.disposed) { this.release(otter.scene); return }
      const model = otter.scene
      model.scale.setScalar(SCALE)
      model.position.y = -(look.painted ? PAINTED_WATERLINE : WATERLINE) * SCALE - ROOT_ABOVE_WATER
      // The waterline is only drawn for this otter in its scene, not for copies made for portraits.
      for (const mesh of otter.meshes) {
        mesh.onBeforeRender = () => { this.level.value = this.water }
        mesh.onAfterRender = () => { this.level.value = DRY }
      }
      for (const skin of otter.parts.values()) skin.castShadow = true
      const rock=otter.parts.get('rock')
      if(rock){this.rock=rock.material as THREE.ShaderMaterial;rock.visible=false}
      this.pose.add(model)
      this.performance=new OtterMealPerformance(this.root,this.food,this.lid)
      // Extremal vertices of each skin influence retain the actual limb/head silhouette.
      // Sample after deformation; a root-height test misses a pitched muzzle and paws.
      for(const [name,mesh] of otter.parts){
        if(!['painted','fur','cream','tail'].includes(name))continue
        const p=mesh.geometry.getAttribute('position'),skin=mesh.geometry.getAttribute('skinIndex')
        const extreme=new Map<string,{value:number;index:number}>()
        for(let i=0;i<p.count;i++)for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
          const key=`${skin.getX(i)}:${axis}:${sign}`,value=p.getComponent(i,axis)*sign
          if(value>(extreme.get(key)?.value??-Infinity))extreme.set(key,{value,index:i})
        }
        const indices=[...new Set([...extreme.values()].map(e=>e.index))]
        for(let i=0;i<p.count;i+=97)indices.push(i)
        this.skinSamples.push({mesh,indices})
      }
      for(const [name,share,wave,lag] of [['Belly',.10,.07,.8],['Spine',.17,.09,.5],['Chest',.22,.08,.15],['Neck',-.16,-.04,0],['Head',-.14,-.035,0],['Hips',-.18,.18,1.4],['Rump',-.12,.21,1.8],['Tail1',-.07,.15,2.1],['Tail2',0,.12,2.5],['Tail3',0,.10,2.9]] as const){
        const bone=model.getObjectByName(name)
        if(bone)this.flex.push({bone,share,wave,lag,angle:0,applied:new THREE.Quaternion()})
      }
      for(const side of ['L','R']){
        const eye=model.getObjectByName(`Eye${side}`),lid=model.getObjectByName(`Lid${side}`)
        if(eye&&lid)this.eyes.push({eye,lid,offset:new THREE.Vector3()})
      }
      this.mixer = new THREE.AnimationMixer(model)
      for (const clip of otter.clips) {
        const action = this.mixer.clipAction(clip)
        if (clip.name === 'roll' || clip.name === 'wake') { action.setLoop(THREE.LoopOnce, 1); action.clampWhenFinished = true }
        this.actions.set(clip.name, action)
      }
      this.reset()
    })
  }

  private buildFood() {
    const clam=createCoastalClam()
    // Match the authored stone (0.40 model units wide), not a tiny garnish.
    clam.group.scale.setScalar(1)
    clam.group.position.y = -.07
    this.lid=clam.lid
    this.clamFood=clam.group
    this.urchinFood=createPurpleUrchin();this.urchinFood.scale.setScalar(.64);this.urchinFood.visible=false
    this.food.add(this.clamFood,this.urchinFood)
    this.food.visible = false
  }

  private undoHands(){for(const {bone,rotation} of this.handCorrections)bone.quaternion.copy(rotation);this.handCorrections=[]}
  reset() {
    this.undoHands();this.gripTarget=null;this.gripError=Infinity;this.performance?.reset();this.hasMealPhase=false
    for(const pair of this.eyes){pair.eye.position.sub(pair.offset);pair.offset.set(0,0,0)}
    for(const joint of this.flex){joint.bone.quaternion.premultiply(joint.applied.clone().invert());joint.applied.identity();joint.angle=0}
    this.bank=0;this.turnRate=0;this.lastHeading=this.root.rotation.y
    this.side = 'back'; this.turning = null; this.mode = 'float'; this.playing = 'idle_float'
    this.pitch = 0; this.speed = 0; this.tracked = false; this.carrying = false
    this.pose.rotation.set(0, 0, 0);this.pose.position.y=0
    this.food.visible = false
    this.food.scale.setScalar(.7)
    if (this.food.userData.hold) this.food.position.copy(this.food.userData.hold as THREE.Vector3)
    for (const [name, action] of this.actions) {
      action.reset().play()
      this.weights.set(name, name === 'idle_float' ? 1 : 0)
      action.setEffectiveWeight(name === 'idle_float' ? 1 : 0)
    }
    if (this.rock) this.rock.uniforms.grow.value = 1
    this.mixer?.update(0)
  }

  setReachTarget(target:THREE.Vector3|null){this.gripTarget=target?.clone()??null}
  setMealPhase(phase:MealPhase,time:number){this.mealPhase=phase;this.mealTime=time;this.hasMealPhase=true;this.performance?.setPhase(phase,time)}
  contactReading(){return{pawGap:this.gripError,floorGap:this.floorGap,turning:this.turning,clip:this.playing,handling:this.performance?.beat,foodVisible:this.performance?.foodVisible,stoneVisible:this.performance?.stone.visible,strikes:this.performance?.strikes}}
  /** A final deformed-skin clearance pass, including head/limbs after pitch and IK. */
  clearSeabed(bed:(x:number,z:number)=>number){
    this.root.updateMatrixWorld(true);let gap=Infinity
    const p=new THREE.Vector3()
    for(const {mesh,indices} of this.skinSamples){mesh.skeleton.update();for(const i of indices){mesh.getVertexPosition(i,p);mesh.localToWorld(p);gap=Math.min(gap,p.y-bed(p.x,p.z))}}
    this.floorGap=gap
    if(gap<.025){this.root.position.y+=.025-gap;this.root.updateMatrixWorld(true);this.floorGap=.025}
    return Math.max(0,.025-gap)
  }
  setWaterLevel(value: number) { this.water = value }
  setCarrying(value: boolean,kind:'clam'|'urchin'='clam') { if(value&&!this.carrying)this.performance?.collectAt(this.gripTarget);this.carrying=value;this.clamFood.visible=kind==='clam';this.urchinFood.visible=kind==='urchin' }
  /** Dim and warm the flat colours with the day. Both values run from 0 to 1. */
  setLight(daylight: number, warmth: number) {
    this.tint.value.set('#4d5b78').lerp(new THREE.Color('#ffffff'), daylight).lerp(new THREE.Color('#ffd2a6'), warmth * .45)
  }
  /** Where the paws hold things. */
  getGripWorldPosition() { this.root.updateMatrixWorld(true); return this.food.getWorldPosition(new THREE.Vector3()) }

  /** Hold one clip at an exact time for review captures. */
  holdPose(mode: OtterPose, clipTime: number, speed = 0.42) {
    if (this.disposed || !this.mixer) return
    this.undoHands()
    for (const joint of this.flex) {
      joint.bone.quaternion.premultiply(joint.applied.clone().invert())
      joint.applied.identity()
      joint.angle = 0
    }
    this.side = SIDE[mode]
    this.mode = mode
    this.turning = null
    const clipName = CLIP[mode]
    for (const [name, action] of this.actions) {
      action.play()
      const on = name === clipName
      this.weights.set(name, on ? 1 : 0)
      action.setEffectiveWeight(on ? 1 : 0)
      if (on) action.time = clipTime
    }
    this.playing = clipName
    this.tracked = false
    this.speed = speed
    // A zero-length step would be skipped; the clip advances by 1/240 s, far less than one frame.
    this.update(clipTime, 1 / 240, mode, speed)
    this.root.updateMatrixWorld(true)
  }

  clipNames() { return [...this.actions.keys()] }

  /** Rest-pose bone matrix elements for capture checks. */
  boneSnapshot(names = ['ShoulderL', 'UpperArmL', 'ShoulderR', 'UpperArmR', 'Chest', 'PawL', 'PawR']) {
    const out: Record<string, number[]> = {}
    this.pose.traverse(object => {
      const skin = object as THREE.SkinnedMesh
      if (!skin.isSkinnedMesh) return
      skin.skeleton.update()
      this.root.updateMatrixWorld(true)
      for (const name of names) {
        const bone = skin.skeleton.bones.find(entry => entry.name === name)
        if (!bone) continue
        const p = bone.getWorldPosition(new THREE.Vector3())
        const q = bone.getWorldQuaternion(new THREE.Quaternion())
        out[name] = [...p.toArray(), ...q.toArray()]
      }
    })
    return out
  }

  /** Start a clip from its beginning and fade it in over `fade` seconds. */
  private play(name: string, fade: number, from = 0) {
    const action = this.actions.get(name); if (!action) return
    action.reset().play(); action.time = from
    this.playing = name; this.fade = fade
  }

  /** Decide which clip should be on, turning over first when the activity needs the other side up. */
  private direct() {
    const roll = this.actions.get('roll')
    const want = SIDE[this.mode]
    if (roll && this.turning === 'over') {
      if (roll.time < BELLY_DOWN) return
      this.side = 'belly'
      // If the activity changed back meanwhile, the roll simply carries on round.
      if (want === 'belly') { this.turning = null; this.play(CLIP[this.mode], .25) } else this.turning = 'up'
      return
    }
    if (roll && this.turning === 'up') {
      if (roll.time < SETTLED) return
      this.side = 'back'; this.turning = null
      this.play(want === 'back' ? CLIP[this.mode] : 'idle_float', .45)
      return
    }
    if (roll && want !== this.side) {
      if (this.side === 'back') { this.play('roll', .2); this.turning = 'over' } else { this.play('roll', ROLL_UP_FADE, ROLL_UP); this.turning = 'up' }
      return
    }
    let name = CLIP[this.mode]
    // Sleep ends with a stretch before the idle takes over.
    const wake = this.actions.get('wake')
    if (wake && name === 'idle_float' && (this.playing === 'sleep' || (this.playing === 'wake' && wake.time < wake.getClip().duration - .3))) name = 'wake'
    if (name !== this.playing && this.actions.has(name)) this.play(name, name === 'wake' ? .5 : .4)
  }

  update(_t: number, dt: number, mode: OtterPose, speed: number) {
    if (this.disposed || dt <= 0 || !this.mixer) return
    this.undoHands()
    for(const joint of this.flex){joint.bone.quaternion.premultiply(joint.applied.clone().invert());joint.applied.identity()}
    for(const pair of this.eyes){pair.eye.position.sub(pair.offset);pair.offset.set(0,0,0)}
    if(this.hasMealPhase&&this.mealPhase==='eat')mode='float'
    if(this.hasMealPhase&&this.mealPhase==='rest'&&this.mealTime<14&&this.performance?.beat==='sleep')mode='sleep'
    this.mode = mode
    this.direct()
    let total = 0
    for (const name of this.actions.keys()) {
      const goal = name === this.playing ? 1 : 0, now = this.weights.get(name) ?? 0
      const next = now + THREE.MathUtils.clamp(goal - now, -dt / this.fade, dt / this.fade)
      this.weights.set(name, next); total += next
    }
    for (const [name, action] of this.actions) action.setEffectiveWeight((this.weights.get(name) ?? 0) / Math.max(total, 1e-4))
    const actualSpeed=this.tracked?this.root.position.distanceTo(this.last)/dt:speed
    this.speed = THREE.MathUtils.damp(this.speed, Math.max(speed,actualSpeed), 3, dt)
    this.actions.get('swim')?.setEffectiveTimeScale(THREE.MathUtils.clamp(.55 + this.speed * .9, .55, 1.35))
    this.mixer.update(dt)
    // Body clips cross-fade, but a face mark must not become half an eye plus half a lid.
    // Keep the authored blink timing while choosing one complete silhouette per side.
    for(const {eye,lid,offset} of this.eyes){
      const blink=(_t%4.7)>4.5
      const closed=this.hasMealPhase?(mode==='sleep'||blink||(this.mealPhase==='eat'&&this.mealTime>14&&this.mealTime<17.3)):lid.scale.x>=.5
      offset.set(0,.035,0).applyQuaternion(eye.quaternion)
      eye.position.add(offset) // Keep the bead clear of cheek fur, without accumulating displacement.
      eye.scale.setScalar(closed?0:1)
      lid.scale.setScalar(closed?1:0)
    }

    // A swimmer points along its path: nose down on the way down, nose up on the way up.
    const place = this.root.position
    let slope = 0
    if (this.tracked) {
      const rise = (place.y - this.last.y) / dt, run = Math.hypot(place.x - this.last.x, place.z - this.last.z) / dt
      if (Math.abs(rise) > .03) slope = THREE.MathUtils.clamp(Math.atan2(-rise, Math.max(run, .32)), -.60, .60)
    }
    const heading=this.root.rotation.y
    const yaw=this.tracked?Math.atan2(Math.sin(heading-this.lastHeading),Math.cos(heading-this.lastHeading))/dt:0
    this.turnRate=THREE.MathUtils.damp(this.turnRate,THREE.MathUtils.clamp(yaw,-1.2,1.2),3,dt)
    this.lastHeading=heading
    this.last.copy(place); this.tracked = true
    const forageWeight=(this.weights.get('forage')??0)/Math.max(total,1e-4)
    this.pitch = THREE.MathUtils.damp(this.pitch, slope * ((this.weights.get('swim') ?? 0) / Math.max(total, 1e-4)) - forageWeight*.12, 3.2+forageWeight*3, dt)
    const swimWeight=(this.weights.get('swim')??0)/Math.max(total,1e-4)
    this.bank=THREE.MathUtils.damp(this.bank,-this.turnRate*.16*swimWeight,2.5,dt)
    this.pose.rotation.set(this.pitch*.72,0,this.bank)
    const stroke=(this.actions.get('swim')?.time??0)*Math.PI*2
    this.pose.position.y=.018*Math.sin(stroke-.8)*swimWeight
    // The spine yields through several joints; the neck and head counter the bend.
    // Undo these additive offsets before the next mixer evaluation, so they cannot accumulate.
    this.root.updateMatrixWorld(true)
    const worldRight=new THREE.Vector3(1,0,0).applyQuaternion(this.root.getWorldQuaternion(new THREE.Quaternion()))
    for(const joint of this.flex){
      const axis=worldRight.clone().applyQuaternion(joint.bone.parent!.getWorldQuaternion(new THREE.Quaternion()).invert())
      // The chest responds before the hips; recovery passes down the body during the glide.
      const beat=Math.sin(stroke-joint.lag)+.22*Math.sin(2*(stroke-joint.lag)-.8)
      const desired=(this.pitch*joint.share+beat*joint.wave*(.45+Math.min(.8,this.speed)))*swimWeight
      joint.angle=THREE.MathUtils.damp(joint.angle,desired,8/(1+joint.lag*.22),dt)
      joint.applied.setFromAxisAngle(axis,joint.angle)
      joint.bone.quaternion.premultiply(joint.applied)
      joint.bone.updateMatrixWorld(true)
    }
    this.root.updateMatrixWorld(true)
    const targets=this.performance?.update(dt,this.carrying,this.gripTarget,mode)
    this.gripError=Infinity
    if(targets){
      const errors:number[]=[]
      for(const side of ['L','R'] as const){
        const target=targets[side]
        if(!target)continue
        const upper=this.root.getObjectByName(`UpperArm${side}`),forearm=this.root.getObjectByName(`Forearm${side}`),paw=this.root.getObjectByName(`Paw${side}`)
        if(!upper||!forearm||!paw)continue
        this.handCorrections.push({bone:upper,rotation:upper.quaternion.clone()},{bone:forearm,rotation:forearm.quaternion.clone()})
        solvePawReach(upper,forearm,paw,target,side==='R'?targets.weight:1)
        if((this.hasMealPhase?this.mealPhase:mode)!=='forage'||side==='R')errors.push(paw.getWorldPosition(new THREE.Vector3()).distanceTo(target))
      }
      this.gripError=Math.max(...errors)
    }

  }

  private release(root: THREE.Object3D) {
    const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), skeletons = new Set<THREE.Skeleton>()
    root.traverse(o => { if (o instanceof THREE.Mesh) { geometries.add(o.geometry); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => materials.add(m)); if (o instanceof THREE.SkinnedMesh) skeletons.add(o.skeleton) } })
    geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); skeletons.forEach(s => s.dispose())
  }
  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.mixer?.stopAllAction()
    this.release(this.root); this.release(this.food); this.root.clear()
  }
}
