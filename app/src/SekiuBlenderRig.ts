import * as THREE from 'three'
import {advanceStroke} from './bayMotion'
import {gestureEnvelope, type OtterPose} from './otterActivity'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

type Mode = OtterPose
/** The reviewed Blender mesh and its articulated neck, limbs and tail. Root translation belongs to the bay. */
export class SekiuBlenderRig {
  readonly root = new THREE.Group()
  readonly ready: Promise<void>
  private pose = new THREE.Group()
  private model?: THREE.Group
  private bones = new Map<string, { bone: THREE.Bone; rest: THREE.Quaternion }>()
  private eyes: THREE.Mesh[] = []
  private expressions: THREE.Mesh[] = []
  private roll = 0
  private rollFrom = 0
  private rollTo = 0
  private rollTime = 3
  private grips: THREE.Object3D[] = []
  private waterLevel={value:0}
  private food = new THREE.Group()
  private lid = new THREE.Group()
  private stone = new THREE.Mesh(new THREE.SphereGeometry(.105,20,12),new THREE.MeshStandardMaterial({color:'#8f9493',roughness:1}))
  private weights: Record<Mode, number> = { float: 1, swim: 0, dive: 0, forage: 0, eat: 0, sleep: 0, groom: 0, look: 0, hold: 0 }
  private carrying = false
  private mode: Mode = 'float'
  private modeTime = 0
  private eyeGlints: THREE.Object3D[] = []
  private strokePhase = 0
  private smoothedSpeed = 0
  private breathPhase = 0
  private disposed = false
  constructor() {
    this.stone.scale.set(1,.65,.83);this.stone.position.set(0,.27,.005);this.pose.add(this.stone);this.stone.visible=false
    this.root.add(this.pose); this.pose.add(this.food); this.food.visible = false
    const shell = new THREE.MeshStandardMaterial({ color: '#d7a99a', roughness: .9 })
    const inner = new THREE.MeshStandardMaterial({ color: '#f3e1c0', roughness: 1 })
    const bottom = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), shell); bottom.scale.set(.105, .033, .085); this.food.add(bottom)
    const flesh = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), inner); flesh.scale.set(.085, .012, .068); flesh.position.y = .025; this.food.add(flesh)
    this.lid.position.set(0, .025, -.07); this.food.add(this.lid)
    const top = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), shell); top.scale.set(.10, .025, .08); top.position.z = .07; this.lid.add(top)
    this.food.position.set(0, .27, .005)
    this.ready = new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}birthday/sekiu-rig.glb?v=10`).then(gltf => {
      if (this.disposed) { this.release(gltf.scene); return }
      this.model = gltf.scene; this.model.rotation.y = Math.PI; this.model.scale.setScalar(.7); this.model.position.y = -.19
      this.pose.add(this.model)
      this.model.traverse(o => {
        if (/^Grip[._]?[LR]$/.test(o.name)) this.grips.push(o)
        if (o instanceof THREE.Bone) this.bones.set(o.name, { bone: o, rest: o.quaternion.clone() })
        if (o instanceof THREE.Mesh) {
          o.castShadow = o.receiveShadow = true
          for(const material of Array.isArray(o.material)?o.material:[o.material]) if(material instanceof THREE.MeshStandardMaterial){
            material.onBeforeCompile=shader=>{
              shader.uniforms.otterWaterLevel=this.waterLevel
              shader.vertexShader='varying float otterWorldHeight;\n'+shader.vertexShader
              shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\notterWorldHeight=(modelMatrix*vec4(transformed,1.)).y;')
              shader.fragmentShader='uniform float otterWaterLevel;varying float otterWorldHeight;\n'+shader.fragmentShader
              shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
                float wet=1.-smoothstep(otterWaterLevel-.065,otterWaterLevel+.008,otterWorldHeight);
                diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.82,.91),wet*.72);`)
            }
            material.customProgramCacheKey=()=> 'otter-water-contact-v1'
          }
          if(o.name.startsWith('Eye_catchlight')) this.eyeGlints.push(o)
          if (o.morphTargetDictionary?.Relaxed !== undefined) this.expressions.push(o)
          if (o.morphTargetDictionary?.Closed !== undefined) this.eyes.push(o)
        }
      })
    })
  }
  reset() {
    this.weights={float:1,swim:0,dive:0,forage:0,eat:0,sleep:0,groom:0,look:0,hold:0}
    this.roll=0;this.rollFrom=0;this.rollTo=0;this.rollTime=3;this.mode='float';this.modeTime=0;this.pose.rotation.set(0,0,0);this.pose.position.set(0,0,0);this.strokePhase=0;this.smoothedSpeed=0;this.carrying=false;this.food.visible=false
    for(const {bone,rest} of this.bones.values())bone.quaternion.copy(rest)
    for(const eye of [...this.eyes,...this.expressions])if(eye.morphTargetInfluences)eye.morphTargetInfluences.fill(0)
  }
  setWaterLevel(value:number){this.waterLevel.value=value}
  setCarrying(value: boolean) { this.carrying = value }
  getGripWorldPosition() { this.root.updateMatrixWorld(true); return this.pose.localToWorld(this.food.position.clone()) }
  private turn(name: string, x: number, y: number, z: number) {
    const joint = this.bones.get(name.replaceAll('.', '')); if (!joint) return
    joint.bone.quaternion.copy(joint.rest).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)))
  }
  /** A short CCD correction keeps both palms on a finite prop as the chest breathes. */
  private closeGrip(index: number, target: THREE.Vector3, amount: number) {
    const grip=this.grips[index]; if(!grip||amount<.001)return
    const side=grip.name.endsWith('L')?'L':'R'
    this.root.updateMatrixWorld(true)
    const goal=this.pose.localToWorld(target.clone())
    for(let pass=0;pass<3;pass++)for(const name of [`Paw.${side}`,`Arm.${side}`]){
      const joint=this.bones.get(name.replaceAll('.', ''))?.bone;if(!joint||!joint.parent)continue
      const origin=joint.getWorldPosition(new THREE.Vector3())
      const from=grip.getWorldPosition(new THREE.Vector3()).sub(origin)
      const to=goal.clone().sub(origin)
      if(from.lengthSq()<1e-7||to.lengthSq()<1e-7)continue
      const delta=new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize())
      const world=delta.multiply(joint.getWorldQuaternion(new THREE.Quaternion()))
      const local=joint.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world)
      joint.quaternion.slerp(local,amount*.72);joint.updateWorldMatrix(false,true)
    }
  }
  update(t: number, dt: number, mode: Mode, speed: number) {
    if (this.disposed || dt <= 0) return
    if(this.mode!==mode){this.mode=mode;this.modeTime=0}else this.modeTime+=dt
    const k = 1 - Math.exp(-dt * 3.2)
    for (const key of Object.keys(this.weights) as Mode[]) this.weights[key] += ((key === mode ? 1 : 0) - this.weights[key]) * k
    this.smoothedSpeed=THREE.MathUtils.damp(this.smoothedSpeed,speed,3,dt)
    this.strokePhase=advanceStroke(this.strokePhase,this.smoothedSpeed,dt);this.breathPhase+=dt*.9
    const w = this.weights, phase = this.strokePhase
    // Anticipate, tuck, roll, then brace. Changing swim -> dive must not restart a roll.
    const wantedRoll=['swim','dive','forage'].includes(mode)?Math.PI:0
    if(wantedRoll!==this.rollTo){this.rollFrom=this.roll;this.rollTo=wantedRoll;this.rollTime=0}
    this.rollTime+=dt
    const ease=(n:number)=>{const x=THREE.MathUtils.clamp(n,0,1);return x*x*x*(x*(x*6-15)+10)}
    const direction=Math.sign(this.rollTo-this.rollFrom)
    const lead=gestureEnvelope(this.rollTime,0,.78,.22)*direction
    const tuck=gestureEnvelope(this.rollTime,.12,1.32,.3)
    const brace=gestureEnvelope(this.rollTime,1.18,2.12,.35)
    const blend=ease((this.rollTime-.30)/1.24)
    this.roll=THREE.MathUtils.lerp(this.rollFrom,this.rollTo,blend)
    const travel=ease(this.roll/Math.PI)
    const neckTravel=ease((this.rollTime-.12)/1.18)
    const headProne=THREE.MathUtils.lerp(this.rollFrom/Math.PI,this.rollTo/Math.PI,neckTravel)
    const stroke=Math.min(1,this.smoothedSpeed*1.8)*(w.swim+w.dive)
    const local=this.modeTime, wash=local%6
    // The shoulder leads; the wrist follows. Pause between each pair of cheek strokes.
    const cheek=w.groom*gestureEnvelope(wash,.45,3.4,.7)
    const chestRub=w.groom*gestureEnvelope(wash,3.7,5.7,.6)
    const curious=w.look*gestureEnvelope(local,.6,4.7,.8)
    const bite=w.eat*gestureEnvelope(local%3.7,.7,2.2,.55)
    this.pose.rotation.z = this.roll - lead*.07*(1-blend) + Math.sin(t*.65)*.018*(1-travel) + curious*.025
    this.pose.rotation.x = w.dive * .30 - w.swim * .035 - w.forage*.25 + Math.sin(phase-.5)*stroke*.045 - curious*.055
    this.pose.position.y = Math.sin(this.breathPhase)*.006*(1-travel)-Math.sin(blend*Math.PI)*.035
    this.turn('Spine', Math.sin(phase-.55)*stroke*.075+curious*.035+tuck*.055,lead*.04,0)
    this.turn('Chest',Math.sin(phase-.3)*.055*stroke+cheek*.045+tuck*.055,lead*.065,curious*.025)
    // The neck bends across three joints, with a small chest contribution and delayed head follow.
    const glance=curious*(local<2.5?.20:-.16)+.025*Math.sin(t*.45)*(1-w.sleep)
    const stretch=w.float*gestureEnvelope(local,.5,2.6,.7)
    this.turn('NeckBase',-.34*headProne+tuck*.045+cheek*.045-stretch*.06,glance*.24+lead*.075,curious*.025)
    this.turn('Neck',-.58*headProne-.035*bite+cheek*.05-stretch*.08,glance*.38+lead*.11,curious*.035)
    this.turn('Head',-.95*headProne-.06*bite-w.hold*.025+cheek*.04-stretch*.06,glance*.38+lead*.13,.028*Math.sin(t*.7)*(1-w.sleep))
    for (const [side, name] of [[-1, 'L'], [1, 'R']] as const) {
      const kick = Math.sin(phase + (side < 0 ? 0 : .58)); const recovery=Math.sin(phase+.7+side*.29)
      const sweep=Math.sin(phase+.5+side*.3)
      const rub=cheek*(.88+.12*Math.sin(local*5+side*.55))
      this.turn(`Arm.${name}`, stroke*sweep*.27 + w.forage*.25 - rub*.72 - bite*.26 - chestRub*.25 - w.hold*.015 - tuck*(side<0?.25:.12) + brace*(side<0?.13:.21),
        side*(rub*.12+stroke*.045), side*(.16*w.forage+.12*stroke*Math.cos(phase)-rub*.11-w.hold*.01-tuck*.15+brace*.18))
      this.turn(`Paw.${name}`, rub*.50 + bite*.18 + w.hold*.025 + chestRub*Math.sin(local*5)*.12 + stroke*Math.sin(phase-.4)*.10+tuck*.16,0,side*bite*.05)
      this.turn(`Foot.${name}`, kick*(.016*(1-w.sleep)+stroke*.32) + curious*.035+tuck*(side<0?.12:-.05)+brace*(side<0?-.15:.08),side*recovery*stroke*.10,side*(.02+.075*stroke*Math.max(0,recovery)))
    }
    this.turn('Tail', Math.sin(phase - .6) * (.01+stroke*.06), 0, Math.sin(phase - .8) * (.012 + stroke * .16)+lead*.10+brace*.05)
    this.turn('Tail.tip',0,0,Math.sin(phase-1.3)*stroke*.18+lead*.08)
    const blink = t % 5.3 > 5.06 ? Math.sin((t % 5.3 - 5.06) / .24 * Math.PI) : 0
    const closed=Math.max(blink,w.sleep,cheek*.6,brace*.12)
    const chew=bite*(.35+.65*Math.max(0,Math.sin(local*7.5)))
    for(const face of this.expressions)if(face.morphTargetDictionary&&face.morphTargetInfluences){
      for(const [name,value] of Object.entries({Relaxed:w.sleep*.85+w.hold*.3,Alert:curious*.8+lead*.25,Chew:chew})){
        const index=face.morphTargetDictionary[name]
        // Keep additive eye-expression shapes from inverting a closed eyelid.
        const opening=face.morphTargetDictionary.Closed===undefined?1:1-closed
        if(index!==undefined)face.morphTargetInfluences[index]=THREE.MathUtils.clamp(value*opening,0,1)
      }
    }
    for (const eye of this.eyes) if (eye.morphTargetInfluences && eye.morphTargetDictionary) eye.morphTargetInfluences[eye.morphTargetDictionary.Closed] = closed
    for(const glint of this.eyeGlints)glint.visible=closed<.65
    const grasp=Math.max(w.hold,w.eat,w.forage)
    const lift=bite*.035
    for(let i=0;i<this.grips.length;i++){
      const side=this.grips[i].name.endsWith('L')?1:-1
      this.closeGrip(i,new THREE.Vector3(side*.076,.131+lift,.133+lift),grasp)
      this.closeGrip(i,new THREE.Vector3(side*.12,.26+Math.sin(local*5+i*.55)*.014,.45),cheek)
    }
    this.root.updateMatrixWorld(true)
    const center=new THREE.Vector3(0,.14,.133)
    if(this.grips.length===2){
      center.copy(this.grips[0].getWorldPosition(new THREE.Vector3())).add(this.grips[1].getWorldPosition(new THREE.Vector3())).multiplyScalar(.5)
      this.pose.worldToLocal(center);center.y+=.018
    }
    this.stone.visible=w.hold>.3 && this.rollTime>.28;this.stone.position.copy(center)
    this.food.visible = this.carrying
    this.food.position.copy(center)
    this.lid.rotation.x = -.2 - w.eat * (.35 + Math.max(0, Math.sin(t * 2)) * .15)
  }
  private release(root: THREE.Object3D) {
    const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), skeletons = new Set<THREE.Skeleton>()
    root.traverse(o => { if (o instanceof THREE.Mesh) { geometries.add(o.geometry); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => materials.add(m)); if (o instanceof THREE.SkinnedMesh) skeletons.add(o.skeleton) } })
    geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); skeletons.forEach(s => s.dispose())
  }
  dispose() { if (this.disposed) return; this.disposed = true; this.release(this.root); this.root.clear() }
}
