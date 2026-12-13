import { OTTER_SCALES, resolveOtterContacts } from './otterContacts'
import { createCoastalClam, createCoastalStone } from './coastalProps.ts'
import { createNativeHabitat, defaultNativeHabitat, type NativeHabitatConfig } from './nativeHabitat'
import * as THREE from 'three'
import { createEcologyRun, stepEcologyRun, ecologySnapshot, createEcologyView, ecologyPopulation, ECOLOGY_STEP, ECOLOGY_DAY_SECONDS, type BayEcologyControls, type EcologyRun, type EcologyContext } from './bayEcologyView'
import { stepBayEcology } from './bayEcology'
import { defaultBayEnvironment, deriveBayEnvironment } from './bayEnvironment'
import { createBayShaderStyle } from './bayShaderStyle'
import { clone as cloneSkin } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { OtterClipRig } from './OtterClipRig'
import { createBirthdayHabitat } from './BirthdayHabitat'
import { discoveries, type DiscoveryId } from './birthdayModel'
import { disposeScene } from './natureRendering'
import { stepBayMotion, bayClearance, type BayMotion } from './bayMotion'
import {restingActivity, type OtterPose} from './otterActivity'
import { createDungenessCrab, createPurpleUrchin, settleOnSeabed } from './bayDiscoveries'

type RigMode = OtterPose

/**
 * The bay shows the painted otter. Adding `?otter=classic` to the address brings back the earlier
 * flat-coloured otter, which is still in the project.
 */
const PAINTED_OTTERS = typeof location === 'undefined' || new URLSearchParams(location.search).get('otter') !== 'classic'
/** Coat range seen on living sea otters, simplified for this bay. `painted` names the matching painted coat. */
const EVERY_COMPANION_COAT = [
  { coat: '#8e8780', tail: '#6e6862', cream: '#f5f0e6', painted: 'grizzled_elder', scale: .9, heading: -2.1, phase: 0, home: { x: 3.1, z: -1.7 } },
  { coat: '#7a4a30', tail: '#543220', cream: '#f0d8b4', painted: 'reddish_yellow_brown', scale: .86, heading: -1.8, phase: 19, home: { x: -3.4, z: -3.5 } },
  { coat: '#3a2c26', tail: '#241c18', cream: '#e4d0b0', painted: 'dark_black_brown', scale: .8, heading: -2.4, phase: 36, home: { x: .6, z: -4.4 } },
  { coat: '#b1a79c', tail: '#8c847a', cream: '#f7f3ea', painted: 'pup_natal_coat', scale: .76, heading: -1.2, phase: 11, home: { x: -1.8, z: -.35 } },
] as const
/** With the painted otter the bay holds four otters at most: Sekiu and three companions. */
const COMPANION_COATS = PAINTED_OTTERS ? EVERY_COMPANION_COAT.slice(0, 3) : EVERY_COMPANION_COAT

/** Imagined bay for one designed observation. Not Sekiu's real enclosure. */
export class BirthdayBayScene {
  renderer: THREE.WebGLRenderer
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(40, 1, .08, 160)
  controls: OrbitControls
  tide = 0
  current = .45
  active = true
  paused = false
  private readonly world: ReturnType<typeof createNativeHabitat>
  ecologyEnabled = true
  ecology: BayEcologyControls = { turbidity: .15, population: 3, currentDirection: 0, speed: 1, overlay: 'none' }
  private ecologyRun!: EcologyRun
  private ecologyView!: ReturnType<typeof createEcologyView>
  private ecologyAccumulator = 0
  private contactReview=false
  private contactReviewCompleted=false
  private collectedForReview=false
  private comparisonDisplay: 'clear' | 'turbid' | null = null
  private comparison: {clear: {run: EcologyRun; params: BayEcologyControls}; turbid: {run: EcologyRun; params: BayEcologyControls}} | null = null
  private readonly host: HTMLDivElement
  private readonly rig = new OtterClipRig({ coat: '#463c34', tail: '#302e2e', cream: '#f3e2c4', painted: PAINTED_OTTERS ? 'classic_adult' : undefined })
  private readonly prey = new THREE.Group()
  private readonly pickups:THREE.Group[]=[]
  private readonly habitat: ReturnType<typeof createBirthdayHabitat>
  private readonly sun: THREE.DirectionalLight
  private readonly skylight: THREE.HemisphereLight
  private readonly skyDome: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>
  private readonly paintedLight = createBayShaderStyle()
  private loaded = false
  view: 'follow' | 'coast' | 'underwater' | 'overview' = 'follow'
  environment = { ...defaultBayEnvironment }
  private readonly portraitFill: THREE.DirectionalLight
  // Real sea-otter range, simplified: light gray, warm brown, dark wet brown, silver-gray.
  // Fewer fur layers; they are seen from farther away.
  private readonly companions = COMPANION_COATS.map(coat => new OtterClipRig({ coat: coat.coat, tail: coat.tail, cream: coat.cream, shells: 4, painted: PAINTED_OTTERS ? coat.painted : undefined }))
  private companionMotion: BayMotion[] = COMPANION_COATS.map(coat => ({ x: coat.home.x, y: .025, z: coat.home.z, heading: coat.heading, speed: 0, turn: 0 }))
  private companionTime = COMPANION_COATS.map(coat => coat.phase)
  private readonly pins: { id: DiscoveryId; button: HTMLButtonElement }[] = []
  private readonly objects = new Map<DiscoveryId, THREE.Object3D>()
  private readonly onSelect: (id: DiscoveryId) => void
  private readonly onBehavior: (s: string) => void
  private readonly sky = new THREE.Color('#478cb5')
  private readonly under = new THREE.Color('#14929c')
  private readonly fog: THREE.Fog
  private readonly press = new THREE.Vector2()
  private readonly keys = new Set<string>()
  private readonly goal = new THREE.Vector3()
  private resize: ResizeObserver
  private frame = 0
  private last = performance.now()
  private time = 0
  private selected: DiscoveryId = 'sekiu'
  private focusCamera = true
  private swimReview = false
  private discoveryEye: THREE.Vector3 | null = null
  private oldBehavior = ''
  private heading = -2.1
  private speed = 0
  private turnVelocity = 0
  private cameraDive = 0
  private cameraSwimAngle = .65
  private cameraSnap = false
  private stage = 0
  private stageTime = 0
  private carrying = false
  private disposed = false

  constructor(host: HTMLDivElement, onSelect: (id: DiscoveryId) => void, onBehavior: (s: string) => void, onArtwork?: (a:Partial<Record<DiscoveryId,string>>) => void, config:NativeHabitatConfig=defaultNativeHabitat) {
    this.world=createNativeHabitat(config)
    this.host = host
    this.onSelect = onSelect
    this.onBehavior = onBehavior
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    this.renderer.setClearColor(this.sky)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    host.appendChild(this.renderer.domElement)
    this.renderer.domElement.setAttribute('aria-label', 'Illustrative wild coast. Drag to look around; arrow keys move your viewpoint.')
    this.renderer.domElement.tabIndex = 0
    this.camera.position.set(1.6,1.65,9.8)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.minDistance = 1.15
    this.controls.maxDistance = 75
    this.controls.maxPolarAngle = Math.PI * .86
    this.controls.target.set(0, .28, .4)
    this.controls.addEventListener('start', () => { this.focusCamera = false })
    this.fog = new THREE.Fog(this.sky, 22, 48)
    this.scene.fog = this.fog
    this.scene.background = this.sky
    this.skylight = new THREE.HemisphereLight('#e4e9e5', '#687486', 1.05)
    this.scene.add(this.skylight)
    this.sun = new THREE.DirectionalLight('#ffe2bc', 3.2)
    this.sun.position.set(-12, 9, 7); this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.camera.left = -22; this.sun.shadow.camera.right = 22
    this.sun.shadow.camera.top = 22; this.sun.shadow.camera.bottom = -22
    this.sun.shadow.camera.far = 70; this.sun.shadow.normalBias = .012; this.sun.shadow.bias = -.00006
    this.scene.add(this.sun)
    this.portraitFill=new THREE.DirectionalLight('#fff2d8',.35);this.portraitFill.position.set(5,5,12);this.scene.add(this.portraitFill)
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: {
        horizon: { value: new THREE.Color('#c3ddd9') }, zenith: { value: new THREE.Color('#528fb6') },
        sunColor: { value: new THREE.Color('#ffe1b5') }, sunDirection: { value: new THREE.Vector3(0,1,0) },
        daylight: { value: 1 }, cloud: { value: 0 }, underwater: { value: 0 }, waterFog:{value:this.under},
      },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;uniform vec3 horizon,zenith,sunColor,sunDirection,waterFog;uniform float daylight,cloud,underwater;
      void main(){vec3 ray=normalize(p);float h=ray.y;
        vec3 color=mix(horizon,zenith,smoothstep(-.08,.85,h));
        float alignment=max(0.,dot(ray,sunDirection));
        color+=sunColor*(pow(alignment,30.)*.16+smoothstep(.9991,.9997,alignment)*1.8)*daylight*(1.-cloud);
        gl_FragColor=vec4(color,1.);
if(underwater<.5){
#include <tonemapping_fragment>
}else{gl_FragColor.rgb=waterFog;}
#include <colorspace_fragment>}`,
    })); this.skyDome.renderOrder = -2; this.scene.add(this.skyDome)
    this.habitat = createBirthdayHabitat(this.scene,this.world)
    this.companions.forEach((otter,i)=>{
      this.scene.add(otter.root);otter.root.scale.setScalar(COMPANION_COATS[i].scale);const start=this.companionMotion[i];otter.root.position.set(start.x,start.y,start.z)
      otter.ready.then(()=>{if(this.disposed)return;otter.root.traverse(o=>{if(o instanceof THREE.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m instanceof THREE.MeshStandardMaterial){
        if(m.name==='Charcoal brown')m.color.set(i?'#665044':'#8c694b')
        if(m.name==='Ivory face')m.color.set(i?'#dfc9a7':'#f0e4cb')
      }});this.paintedLight.attach(otter.root)}).catch(()=>{otter.root.visible=false})
    })

    this.scene.add(this.rig.root)
    this.rig.root.position.set(0, .025, .45)
    this.rig.root.rotation.y = this.heading
    this.objects.set('sekiu', this.rig.root)
    this.rig.ready.then(() => { if (!this.disposed) {
      this.loaded = true
      this.rig.root.traverse(o=>{if(o instanceof THREE.Mesh){for(const m of Array.isArray(o.material)?o.material:[o.material])if(m instanceof THREE.MeshStandardMaterial){
        if(m.name==='Charcoal brown')m.color.set('#594035')
        if(m.name==='Deep brown paws')m.color.set('#49372b')
        if(m.name==='Ivory face')m.color.set('#f3e6c8')
        m.roughness=.86
      }}})
      this.paintedLight.attach(this.rig.root)
    } }).catch(() => { if (!this.disposed) this.onBehavior('The otter could not load. Please reload the page.') })

    this.prey.add(this.clam())
    this.prey.scale.setScalar(.72)
    this.prey.position.set(1.15, this.bedAt(1.15, -1.05) + .08, -1.05)
    this.scene.add(this.prey)
    const pickupUrchin=createPurpleUrchin();pickupUrchin.scale.setScalar(.65);pickupUrchin.position.y=.18;pickupUrchin.visible=false;this.prey.add(pickupUrchin)
    this.pickups.push(this.prey)
    for(let i=1;i<3;i++){const pickup=this.prey.clone(true);pickup.visible=false;this.pickups.push(pickup);this.scene.add(pickup)}
    const kept = new THREE.Group()
    kept.add(this.clam())
    kept.position.set(-4.9, this.bedAt(-4.9, 1.7) + .10, 1.7)
    kept.rotation.y = .4
    this.scene.add(kept)
    this.objects.set('clam', kept)

    const urchin = createPurpleUrchin()
    urchin.position.set(3.15, this.bedAt(3.15, -3.4) + .12, -3.4)
    this.scene.add(urchin)
    this.objects.set('urchin', urchin)
    const stone = createCoastalStone()
    stone.position.set(-6.4, this.bedAt(-6.4, 1.35) + .15, 1.35)
    stone.scale.set(1.1, .7, .9)
    this.scene.add(stone)
    this.objects.set('stone', stone)
    const crab = createDungenessCrab()
    // Open sand rather than the edge of the large western boulder.
    crab.position.set(-2.8, this.bedAt(-2.8, 1.5), 1.5)
    this.scene.add(crab)
    this.objects.set('crab', crab)
    for(const prop of [this.prey,kept,stone]){
      const slope=this.world.slope(prop.position.x,prop.position.z)
      prop.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0,1,0),new THREE.Vector3(-slope.x,1,-slope.z).normalize()))
    }
    for (const prop of [this.prey, kept, urchin, stone, crab]) {
      settleOnSeabed(prop, this.world.bed)
    }
    if(this.habitat.kelpPatches[0])this.objects.set('kelp', this.habitat.kelpPatches[0])

    this.pins = discoveries.map(d => {
      const button = document.createElement('button')
      button.className = 'bay-discovery-pin'
      button.textContent = d.id === 'sekiu' ? 'Sea otter' : d.name
      button.onclick = () => { this.focus(d.id); this.onSelect(d.id) }
      host.appendChild(button)
      return { id: d.id, button }
    })
    this.renderer.domElement.addEventListener('pointerdown', this.pointerDown)
    this.renderer.domElement.addEventListener('pointerup', this.pointerUp)
    this.renderer.domElement.addEventListener('keydown', this.keyDown)
    this.renderer.domElement.addEventListener('keyup', this.keyUp)
    this.renderer.domElement.addEventListener('blur', this.blur)
    this.resize = new ResizeObserver(() => {
      if (!host.clientWidth || !host.clientHeight) return
      this.renderer.setSize(host.clientWidth, host.clientHeight)
      this.camera.aspect = host.clientWidth / host.clientHeight
      this.camera.updateProjectionMatrix()
    })
    this.resize.observe(host)
    this.paintedLight.attach(this.scene)
    this.ecologyView = createEcologyView(this.scene, this.world.bed, false)
    this.ecologyRun = createEcologyRun(this.world.config.seed, this.ecologyContext())
    this.refreshEcology()
    // Local review only (?swimreview): the scripted otter starts on its swim lap, with the whole animal in frame.
    this.swimReview = typeof location !== 'undefined' && new URLSearchParams(location.search).has('swimreview')
    if (this.swimReview) {
      this.ecologyEnabled = false
      this.stage = 10
      this.stageTime = 48
      this.view = 'follow'
      this.focusCamera = true
    }
    this.animate()
    this.rig.ready.then(()=>{if(!this.disposed)onArtwork?.(this.renderArtwork())}).catch(()=>{})
  }

  private renderArtwork(){
    const result:Partial<Record<DiscoveryId,string>>={}
    const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
    renderer.setSize(192,192);renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping
    const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff3da','#617c77',2.2))
    const sun=new THREE.DirectionalLight('#fff0d8',2.4);sun.position.set(-3,6,5);scene.add(sun)
    const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,40)
    for(const [id,original] of this.objects){
      const object=cloneSkin(original);object.position.set(0,0,0);object.rotation.y=id==='sekiu'?-2.1:0;scene.add(object);object.updateMatrixWorld(true)
      const box=new THREE.Box3().setFromObject(object),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());object.position.sub(center)
      const extent=Math.max(size.x,size.y,size.z,.1)*.72
      camera.left=-extent;camera.right=extent;camera.top=extent;camera.bottom=-extent;camera.updateProjectionMatrix();camera.position.set(3,2.8,4);camera.lookAt(0,0,0)
      renderer.render(scene,camera);result[id]=renderer.domElement.toDataURL('image/png');scene.remove(object)
    }
    renderer.dispose();return result
  }

  /** Let the local recording harness wait for the actual animated assets. */
  readyForReview() { return Promise.all([this.rig.ready,...this.companions.map(r=>r.ready)]) }

  /** Dev recording only. A living surface, then the existing reef dive. */
  beginPictureBook() {
    this.loaded = true
    this.contactReview = false
    this.paused = false
    this.ecologyEnabled = true
    this.ecology.population = 3
    this.ecology.speed = 1
    this.environment.month = 6
    this.environment.hour = 13
    this.environment.weather = 'clear'
    this.environment.wind = .35
    this.current = .28
    this.setView('follow')
  }

  /** Cut to the repeatable reef forage. The review camera already follows the dive. */
  startPictureBookDive() {
    this.loaded = true
    const place = this.startContactReview()
    this.paused = false
    this.cameraSnap = true
    return place
  }

  /** Leave the locked review camera and show the coast after the meal. */
  endPictureBook() {
    this.contactReview = false
    this.paused = false
    this.setView('coast')
  }

  pictureBookReading() {
    const agent = this.ecologyEnabled ? this.ecologyRun.agents[0] : undefined
    return { stage: this.stage, time: this.stageTime, phase: agent?.phase ?? 'scripted', review: this.contactReview }
  }

  /** A repeatable one-animal initial condition in the real reef, using the live decision loop. */
  startContactReview(){
    this.contactReview=true;this.contactReviewCompleted=false;this.collectedForReview=false
    this.ecologyEnabled=true;this.ecology.population=1;this.ecology.speed=1;this.current=.18
    this.environment.month=6;this.environment.hour=13;this.environment.weather='clear'
    this.resetEcology(this.world.config.seed)
    const reef=this.habitat.communities.find(c=>c.kind==='reef')!
    const candidates=this.ecologyRun.state.patches.filter(p=>p.substrate==='sand'&&p.bed< -1.3&&p.bed> -4.8&&Array.from({length:12},(_,i)=>Math.abs(this.world.bed(p.x+Math.sin(i*Math.PI/6),p.z+Math.cos(i*Math.PI/6))-p.bed)).every(d=>d<.4)&&bayClearance(p.x,p.z,p.bed+.78,this.habitat.obstacles,1.05))
    candidates.sort((a,b)=>Math.hypot(a.x-reef.x,a.z-reef.z)-Math.hypot(b.x-reef.x,b.z-reef.z))
    const patch=candidates[0];if(!patch)throw new Error('No accessible reef-edge meal')
    const a=this.ecologyRun.agents[0]
    // Starting near the reef shortens the review; it does not teleport the animal mid-action.
    a.motion={x:patch.x,y:this.tide+.025,z:patch.z+2.7,heading:Math.PI,speed:0,turn:0}
    a.energy=.42;a.phase='swim';a.timer=0;a.target=patch.id;a.pose='swim';a.reason='Swimming to the reef-edge clam'
    this.rig.root.position.set(a.motion.x,a.motion.y,a.motion.z);this.rig.root.rotation.y=a.motion.heading
    this.setView('underwater');this.refreshEcology();this.poseEcology(0);this.paused=true
    return {patch:{x:patch.x,z:patch.z,bed:patch.bed}}
  }
  reviewReading(){const a=this.ecologyRun.agents[0];return{seconds:this.ecologyRun.seconds,phase:a.phase,cargo:a.cargo,meals:a.meals??0,complete:this.contactReviewCompleted,position:this.rig.root.position.toArray(),...this.rig.contactReading()}}

  restart() { if(this.ecologyEnabled){this.resetEcology();return} this.rig.reset();this.companions.forEach(o=>o.reset());this.companionTime=COMPANION_COATS.map(coat=>coat.phase);this.companionMotion=COMPANION_COATS.map(coat=>({x:coat.home.x,y:this.tide+.025,z:coat.home.z,heading:coat.heading,speed:0,turn:0}));this.companions.forEach((o,i)=>{const m=this.companionMotion[i];o.root.position.set(m.x,m.y,m.z);o.root.rotation.y=m.heading});this.stage=0;this.stageTime=0;this.time=0;this.carrying=false;this.speed=0;this.turnVelocity=0;this.prey.visible=true;this.heading=-2.1;this.rig.root.position.set(0,this.tide+.025,.45);this.rig.root.rotation.y=this.heading;this.focusCamera=true;this.selected='sekiu' }

  private ecologyContext(renderContact=false): EcologyContext {
    return { tide:this.tide, light:deriveBayEnvironment(this.environment).lightAtSurface,
      current:Math.max(0,this.current), bed:this.world.bed, substrate:this.world.substrate, flow:(x,z)=>this.world.flowAt(x,z,this.current,this.ecology.currentDirection,this.tide,this.habitat.obstacles), obstacles:this.habitat.obstacles,canCollect:renderContact?(i)=>{const rig=[this.rig,...this.companions][i];return rig.contactReading().pawGap<.085&&!rig.contactReading().turning}:undefined }
  }

  private activeEcology() {
    const saved=this.comparisonDisplay && this.comparison?.[this.comparisonDisplay]
    return saved?{...saved.params,overlay:this.ecology.overlay}:this.ecology
  }

  getEcologySnapshot() {
    const {day,kelp,urchins,energy,reason,seed}=ecologySnapshot(this.ecologyRun,this.activeEcology())
    return {day,kelp,urchins,energy,reason,seed}
  }

  resetEcology(seed = this.ecologyRun.state.seed) {
    this.ecologyRun=createEcologyRun(seed,this.ecologyContext())
    this.ecologyAccumulator=0;this.comparison=null;this.comparisonDisplay=null;this.paused=false;this.time=0
    this.rig.reset();this.companions.forEach(rig=>rig.reset())
    this.refreshEcology();this.poseEcology(0)
  }

  /** Identical seed, habitat, sun, tide, current, population and elapsed time; only turbidity differs. */
  compareEcology() {
    const context=this.ecologyContext(),seed=this.ecologyRun.state.seed
    const build=(turbidity:number)=>{
      const params={...this.ecology,turbidity,speed:1}
      const run=createEcologyRun(seed,context)
      const steps=Math.round(30*ECOLOGY_DAY_SECONDS/ECOLOGY_STEP)
      for(let i=0;i<steps;i++)stepEcologyRun(run,params,context,ECOLOGY_STEP)
      return {run,params}
    }
    this.comparison={clear:build(.05),turbid:build(.8)}
    const result=(which:'clear'|'turbid')=>{
      const {run,params}=this.comparison![which]
      return {...ecologySnapshot(run,params),params:{...params,tide:context.tide,light:context.light,current:context.current}}
    }
    return {clear:result('clear'),turbid:result('turbid')}
  }

  showComparison(which:'clear'|'turbid') {
    if(!this.comparison)this.compareEcology()
    const saved=this.comparison![which]
    this.comparisonDisplay=which
    this.ecologyRun=structuredClone(saved.run)
    this.ecology={...saved.params,overlay:this.ecology.overlay}
    this.ecologyEnabled=true;this.ecologyAccumulator=0;this.paused=true
    this.refreshEcology();this.poseEcology(0)
    return this.getEcologySnapshot()
  }

  private refreshEcology() {
    const context=this.ecologyContext(),params=this.activeEcology()
    if(this.comparisonDisplay)this.paused=true
    if(!this.comparisonDisplay)stepBayEcology(this.ecologyRun.state,{turbidity:params.turbidity,tide:context.tide,light:context.light},0)
    this.ecologyView.root.visible=this.ecologyEnabled
    if(!this.ecologyEnabled)return
    // One visible pickup at the selected finite patch; it transfers only at paw contact.
    this.pickups.forEach((pickup,i)=>{
      const a=this.ecologyRun.agents[i]
      const meal=i<ecologyPopulation(params)&&a&&['swim','dive','forage'].includes(a.phase)?this.ecologyRun.state.patches.find(p=>p.id===a.target):undefined
      pickup.visible=!!meal
      if(!meal)return
      pickup.position.set(meal.x,meal.bed+.02,meal.z);pickup.quaternion.identity()
      pickup.children[0].visible=meal.substrate==='sand';pickup.children[1].visible=meal.substrate==='rock'
    })
    const habitat=this.habitat as typeof this.habitat & {setEcology?: (patches:EcologyRun['state']['patches'],turbidity:number)=>void}
    habitat.setEcology?.(this.ecologyRun.state.patches,params.turbidity)
    this.habitat.setFlow(`${this.current}:${params.currentDirection}:${this.tide}`,context.flow!)
    this.ecologyView.update(this.ecologyRun.state,params,this.tide,context.flow,this.ecologyRun.agents)
  }

  private poseEcology(dt:number) {
    const count=ecologyPopulation(this.activeEcology())
    ;[this.rig,...this.companions].forEach((rig,i)=>{
      const agent=this.ecologyRun.agents[i]
      rig.root.visible=!!agent && i<count
      if(!agent) return
      const m=agent.motion
      if(dt>0){
        const blend=1-Math.exp(-dt*24)
        rig.root.position.lerp(new THREE.Vector3(m.x,m.y,m.z),blend)
        rig.root.rotation.y+=Math.atan2(Math.sin(m.heading-rig.root.rotation.y),Math.cos(m.heading-rig.root.rotation.y))*blend
      } else {rig.root.position.set(m.x,m.y,m.z);rig.root.rotation.y=m.heading}
      const patch=this.ecologyRun.state.patches.find(p=>p.id===agent.target)
      // Carry attachment is established from the previous frame's real reach target.
      rig.setMealPhase(agent.phase,agent.timer)
      rig.setCarrying(agent.cargo>0,agent.cargoKind??'clam')
      rig.setReachTarget(agent.phase==='forage'&&patch?new THREE.Vector3(patch.x,patch.bed+.13,patch.z):null)
      rig.setWaterLevel(this.tide)
      rig.update(this.ecologyRun.seconds,dt,agent.pose,dt?m.speed:0)
      const lift=rig.clearSeabed(this.world.bed);if(lift>0)agent.motion.y=Math.max(agent.motion.y,rig.root.position.y)
      if(i===0){this.heading=m.heading;this.speed=m.speed;this.turnVelocity=m.turn;this.carrying=agent.cargo>0}
      else this.companionMotion[i-1]={...m}
    })
    // Render interpolation must obey the same body envelope as the simulation.
    const rigs=[this.rig,...this.companions].slice(0,count)
    const visibleBodies=rigs.map((rig,i)=>({scale:OTTER_SCALES[i],motion:{...this.ecologyRun.agents[i].motion,x:rig.root.position.x,y:rig.root.position.y,z:rig.root.position.z,heading:rig.root.rotation.y}}))
    resolveOtterContacts(visibleBodies,m=>bayClearance(m.x,m.z,m.y,this.habitat.obstacles)&&this.world.bed(m.x,m.z)+.36<=m.y)
    visibleBodies.forEach((body,i)=>rigs[i].root.position.set(body.motion.x,body.motion.y,body.motion.z))
    const label=this.getEcologySnapshot().reason
    if(label!==this.oldBehavior){this.oldBehavior=label;this.onBehavior(label)}
  }

  focus(id: DiscoveryId) { this.selected = id; this.view = 'follow'; this.focusCamera = true; this.discoveryEye = null }
  setView(view: 'follow' | 'coast' | 'underwater' | 'overview') { this.camera.fov=view==='overview'?48:40;this.camera.updateProjectionMatrix(); this.view = view; this.selected = 'sekiu'; this.focusCamera = true }

  capture(): { id: DiscoveryId; photo: string } | null {
    const subject = this.objects.get(this.selected)
    if (!subject) return null
    const v = subject.getWorldPosition(new THREE.Vector3()).project(this.camera)
    if (Math.abs(v.x) > .65 || Math.abs(v.y) > .65 || v.z > 1) return null
    this.renderBay()
    const src = this.renderer.domElement, c = document.createElement('canvas')
    c.width = 600; c.height = 440
    const ctx = c.getContext('2d')!
    const sw = src.width, sh = src.height, ratio = 600 / 440
    const cw = Math.min(sw, sh * ratio), ch = cw / ratio
    ctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, 600, 440)
    return { id: this.selected, photo: c.toDataURL('image/jpeg', .82) }
  }

  get habitatConfig() { return this.world.config }

  /** Same shoreline composition across seasons; does not advance the experiment. */
  inspectShore() {
    this.focusCamera=false;this.discoveryEye=null;this.view='coast';this.selected='sekiu'
    this.camera.fov=43;this.camera.updateProjectionMatrix()
    this.camera.position.set(17,17,11);this.controls.target.set(-1,2,-14)
    this.controls.update()
  }

  /** Stable, shared viewpoints make terrain edits comparable. */
  inspectHabitat(zone:'overview'|'sand'|'reef'|'channel'|'shelter'|'offshore') {
    this.focusCamera=false;this.discoveryEye=null;this.selected='sekiu';this.view='coast';this.camera.fov=50;this.camera.updateProjectionMatrix()
    // Inspection must not run the animal-follow frond-hiding pass.
    if(zone==='overview') {this.view='overview';this.camera.position.set(16,25,26);this.controls.target.set(0,-1,-7)}
    else if(zone==='offshore'){this.camera.fov=60;this.camera.updateProjectionMatrix();this.camera.position.set(1,-6.8,15);this.controls.target.set(-3,-7,25)}
    else {
      const c=this.habitat.communities.find(c=>c.kind===zone)
      if(!c)return
      this.scene.updateMatrixWorld(true)
      const bed=this.world.bed(c.x,c.z)
      if(zone==='channel'){
        // Stand in the generated central glade and look into the upper canopy,
        // not through a foreground root chosen by the generic bank search.
        this.camera.fov=63;this.camera.updateProjectionMatrix()
        this.camera.position.set(c.x,bed+2.25,c.z+1.35)
        this.controls.target.set(c.x,bed+3.35,c.z-3.6)
        this.controls.update();this.renderBay();return
      }
      const aim=new THREE.Vector3(c.x,bed+.28,c.z)
      const options:Array<{eye:THREE.Vector3;score:number}>=[]
      // Eye AND centre/edge sight-lines must clear the generated bank. Nearshore
      // framing looks along the bottom; it cannot default to staring into a wall.
      for(const reach of (zone==='sand'?[3.7,4.5,5.5]:[5.5,7.0,8.5]))for(let i=0;i<24;i++){
        const angle=i*Math.PI/12
        const eye=new THREE.Vector3(c.x+Math.sin(angle)*reach,Math.min(this.tide-.45,bed+2.65),c.z+Math.cos(angle)*reach)
        if(eye.y<this.world.bed(eye.x,eye.z)+.48||!bayClearance(eye.x,eye.z,eye.y,this.habitat.obstacles,.4))continue
        const forward=aim.clone().sub(eye).normalize(),right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize()
        let blocked=0
        for(const offset of [-1.3,0,1.3]){
          const target=aim.clone().addScaledVector(right,offset)
          const direction=target.clone().sub(eye),length=direction.length()
          const hit=new THREE.Raycaster(eye,direction.normalize(),.12,length-.2).intersectObjects(this.habitat.solidSurfaces,false)[0]
          if(hit)blocked+=offset===0?30:5
        }
        // Prefer open sea behind the composition and a low three-quarter view.
        const behind=aim.clone().addScaledVector(forward,12)
        const horizonPenalty=Math.max(0,this.world.bed(behind.x,behind.z)-aim.y)*2
        const alignment=zone==='reef'?Math.abs(eye.x-c.x)*2+Math.max(0,eye.z-c.z)*2:0
        const score=blocked+horizonPenalty+alignment+Math.abs(reach-(zone==='sand'?4.5:7))*.25+Math.max(0,eye.z-c.z)*.12
        options.push({eye,score})
      }
      options.sort((a,b)=>a.score-b.score)
      this.controls.target.copy(aim)
      this.camera.position.copy(options[0]?.eye??new THREE.Vector3(c.x,Math.min(this.tide-.3,bed+3),c.z+2))
    }
    this.controls.update();this.renderBay()
  }
  /** Real scene capture, independent of selected discovery; one fixed composition for both trials. */
  captureHabitat() {
    this.inspectHabitat('overview');this.renderBay()
    const canvas=document.createElement('canvas');canvas.width=800;canvas.height=450
    canvas.getContext('2d')!.drawImage(this.renderer.domElement,0,0,800,450)
    return canvas.toDataURL('image/jpeg',.82)
  }

  habitatReading() {
    const reading=this.getEcologySnapshot(),context=this.ecologyContext(),patches=this.ecologyRun.state.patches
    const flow=patches.reduce((n,p)=>{const f=context.flow!(p.x,p.z);return n+Math.hypot(f.x,f.z)},0)/Math.max(1,patches.length)
    return {...reading,flow,light:patches.reduce((n,p)=>n+p.light,0)/Math.max(1,patches.length),
      meals:this.ecologyRun.agents.reduce((n,a)=>n+(a.meals??0),0),travel:this.ecologyRun.agents.reduce((n,a)=>n+(a.distance??0),0)}
  }

  /** Paired experiments run the actual fixed-step agents; yielding keeps the controls responsive. */
  async runHabitatTrial(days:number,progress:(day:number)=>void,signal:AbortSignal) {
    await this.readyForReview();if(signal.aborted||this.disposed)throw new Error('Experiment cancelled')
    this.resetEcology(this.world.config.seed);this.paused=true;this.ecology.speed=1
    const context=this.ecologyContext(),steps=Math.round(Math.max(0,Math.min(30,days))*ECOLOGY_DAY_SECONDS/ECOLOGY_STEP)
    for(let i=0;i<steps;i++){
      if(signal.aborted||this.disposed)throw new Error('Experiment cancelled')
      stepEcologyRun(this.ecologyRun,this.ecology,context,ECOLOGY_STEP)
      if(i%180===0){this.refreshEcology();this.poseEcology(0);progress(this.ecologyRun.state.days);await new Promise<void>(r=>requestAnimationFrame(()=>r()))}
    }
    this.time=this.ecologyRun.seconds;this.refreshEcology();this.poseEcology(.05);this.inspectHabitat('overview')
    await new Promise<void>(r=>requestAnimationFrame(()=>r()))
    return {photo:this.captureHabitat(),reading:this.habitatReading()}
  }

  private bedAt(x: number, z: number) { return this.world.bed(x, z) }
  private clam() {
    const {group,lid}=createCoastalClam()
    lid.rotation.x=-.12
    return group
  }


  /** Choose an actual clear line of sight; pushing the eye outside a rock alone is insufficient. */
  private findDiscoveryEye(target: THREE.Vector3) {
    this.scene.updateMatrixWorld(true)
    const ray = new THREE.Raycaster(), origin = target.clone()
    const preferred = Math.atan2(1.3, 2.2)
    for (let attempt = 0; attempt < 24; attempt++) {
      const turn = attempt === 0 ? 0 : Math.ceil(attempt / 2) * Math.PI / 12 * (attempt % 2 ? 1 : -1)
      const angle = preferred + turn
      const eye = target.clone().add(new THREE.Vector3(Math.sin(angle) * 2.25, .85, Math.cos(angle) * 2.25))
      eye.y = Math.max(eye.y, this.bedAt(eye.x, eye.z) + .3)
      if (this.habitat.obstacles.some(o => eye.y < o.top + .15 && Math.hypot(eye.x-o.x,eye.z-o.z) < o.radius+.35)) continue
      const delta = eye.clone().sub(origin), length = delta.length()
      ray.set(origin, delta.normalize()); ray.near = .03; ray.far = length + .15
      if (!ray.intersectObjects(this.habitat.solidSurfaces, false).length) return eye
    }
    return target.clone().add(new THREE.Vector3(0, 2.8, .5))
  }

  private keyDown = (e: KeyboardEvent) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'w', 'a', 's', 'd'].includes(e.key)) {
      e.preventDefault(); this.keys.add(e.key); this.focusCamera = false
    }
  }
  private keyUp = (e: KeyboardEvent) => { this.keys.delete(e.key) }
  private blur = () => this.keys.clear()
  private pointerDown = (e: PointerEvent) => this.press.set(e.clientX, e.clientY)
  private pointerUp = (e: PointerEvent) => {
    if (this.press.distanceTo(new THREE.Vector2(e.clientX, e.clientY)) > 6) return
    const r = this.renderer.domElement.getBoundingClientRect(), ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.camera)
    const hits = ray.intersectObjects([...this.objects.values()], true)
    if (!hits.length) return
    for (const [id, object] of this.objects) {
      let cursor: THREE.Object3D | null = hits[0].object
      while (cursor) {
        if (cursor === object) { this.focus(id); this.onSelect(id); return }
        cursor = cursor.parent
      }
    }
  }

  /** Continuous curved arrival with acceleration, angular inertia and rock clearance. */
  private steer(dt:number,goal:THREE.Vector3,_turnFirst:boolean){
    const pos=this.rig.root.position
    const next=stepBayMotion({x:pos.x,y:pos.y,z:pos.z,heading:this.heading,speed:this.speed,turn:this.turnVelocity},goal,dt,this.world.bed,[...this.habitat.obstacles,...this.companionMotion.map(o=>({x:o.x,z:o.z,radius:.6,top:o.y+.4}))])
    pos.set(next.x,next.y,next.z);this.heading=next.heading;this.speed=next.speed;this.turnVelocity=next.turn
    this.rig.root.rotation.y=this.heading
  }

  private animate = () => {
    if (this.disposed) return
    this.frame = requestAnimationFrame(this.animate)
    if(!this.active){this.last=performance.now();return}
    const now = performance.now()
    const dt = Math.min(.05, (now - this.last) / 1000)
    this.last = now
    if (!this.paused) this.time += dt
    const t = this.time
    if (!this.paused && this.loaded) this.stageTime += dt
    const environment = deriveBayEnvironment(this.environment)
    this.paintedLight.update(environment)
    const { warmth, daylight, cloud } = environment
    for (const otter of [this.rig, ...this.companions]) otter.setLight(daylight, warmth)
    this.sun.position.fromArray(environment.sunDirection).multiplyScalar(30)
    this.sun.color.set('#fff0d2').lerp(new THREE.Color('#ff9c63'),warmth)
    this.sun.intensity = environment.sunIntensity
    this.skylight.intensity = environment.diffuseIntensity
    this.portraitFill.intensity = .12 + .23*daylight
    const skyUniforms = this.skyDome.material.uniforms
    const horizon = skyUniforms.horizon.value as THREE.Color
    const zenith = skyUniforms.zenith.value as THREE.Color
    horizon.set('#99c4ce').lerp(new THREE.Color('#f69459'),warmth*(1-cloud*.7))
    horizon.lerp(new THREE.Color('#b2c2bd'),cloud*.45).multiplyScalar(.13+.87*daylight)
    zenith.set('#4289b4').lerp(new THREE.Color('#756a99'),warmth).lerp(new THREE.Color('#9baeb5'),cloud*.65).multiplyScalar(.16+.84*daylight)
    skyUniforms.sunDirection.value.fromArray(environment.sunDirection)
    skyUniforms.sunColor.value.copy(this.sun.color)
    skyUniforms.daylight.value=daylight;skyUniforms.cloud.value=cloud
    this.sky.copy(horizon);this.skyDome.position.copy(this.camera.position)
    const surface = this.tide + .025
    const pos = this.rig.root.position
    let moved = 0
    if(this.ecologyEnabled) {
      const before=pos.clone()
      if(!this.paused && !this.comparisonDisplay && this.loaded){
        this.ecologyAccumulator+=dt
        while(this.ecologyAccumulator>=ECOLOGY_STEP){
          stepEcologyRun(this.ecologyRun,this.ecology,this.ecologyContext(true),ECOLOGY_STEP)
          this.ecologyAccumulator-=ECOLOGY_STEP
        }
      }
      this.refreshEcology();this.poseEcology(this.paused?0:dt)
      if(this.contactReview){const a=this.ecologyRun.agents[0];if(a.cargo>0)this.collectedForReview=true
        if(this.collectedForReview&&a.phase==='rest'){a.reason='Meal finished: resting with the stone';if(a.timer>5){this.contactReviewCompleted=true;this.paused=true}}}

      moved=before.distanceTo(pos)
    } else {
    this.ecologyView.root.visible=false
    this.rig.root.visible=true;this.companions.forEach(rig=>{rig.root.visible=true})
    const prey = this.prey.position
    const above = new THREE.Vector3(prey.x, surface, prey.z + .85)
    // Stay clear of the clam mesh: head-down forage must not drive the face through the shell.
    const floor = new THREE.Vector3(prey.x, this.bedAt(prey.x, prey.z) + .95, prey.z + .55)
    const rest = new THREE.Vector3(-.15, surface, -1.45)
    const advance = () => { this.stage++; this.stageTime = 0 }
    const gripGap = () => this.rig.getGripWorldPosition().distanceTo(prey)
    // One finite clam. Each step waits on a pose or a place; nothing is teleported.
    if (!this.paused && this.loaded) {
      if (this.stage === 0 && this.stageTime > 20) advance()
      else if (this.stage === 1 && this.stageTime > 1.4) advance()
      else if (this.stage === 2 && pos.distanceTo(above) < .28) advance()
      else if (this.stage === 3 && pos.distanceTo(floor) < .3) advance()
      else if (this.stage === 4 && gripGap() < .28 && this.stageTime > 1.1) advance()
      else if (this.stage === 5 && this.stageTime > 1.15) { this.carrying = true; this.prey.visible = false; advance() }
      else if (this.stage === 6 && pos.y > surface - .04 && pos.distanceTo(new THREE.Vector3(above.x, surface, above.z)) < .4) advance()
      else if (this.stage === 7 && this.stageTime > 12) { this.carrying = false; advance() }
      else if (this.stage === 8 && pos.distanceTo(rest) < .3) advance()
    }
    let mode: RigMode = 'float'
    let label = 'Floating on her back'
    if(this.stage===0){const act=restingActivity(this.stageTime);mode=act.pose;label=act.label}
    this.goal.set(pos.x, surface, pos.z)
    let turnFirst = false
    if (this.stage === 1) { label = 'Turning toward a clam'; this.goal.copy(above); turnFirst = true }
    else if (this.stage === 2) { mode = 'swim'; label = 'Swimming toward the dive'; this.goal.copy(above) }
    else if (this.stage === 3) { mode = 'dive'; label = 'Diving'; this.goal.copy(floor) }
    else if (this.stage === 4) { mode = 'forage'; label = 'Reaching for the clam'; this.goal.copy(floor) }
    else if (this.stage === 5) { mode = 'forage'; label = 'Both paws meet the shell'; this.goal.copy(floor) }
    else if (this.stage === 6) { mode = 'swim'; label = 'Swimming back to the surface'; this.goal.set(above.x, surface, above.z) }
    else if (this.stage === 7) { mode = 'eat'; label = this.stageTime<1.4?'Rolling onto her back':'Holding the shell and taking small bites'; this.goal.set(above.x, surface, above.z) }
    else if (this.stage === 8) { mode = 'swim'; label = 'Swimming toward the kelp'; this.goal.copy(rest); turnFirst = true }
    else if (this.stage >= 9) {
      const act=restingActivity(this.stageTime+16);mode=act.pose;label=act.label;this.goal.copy(rest)
      if(this.stageTime>48){this.stage=10;const lap=(this.stageTime-48)%36;
        if(lap<17){mode='swim';label='A quiet swim around the bay';this.goal.set(lap<8?1.8:-1.5,surface,lap<8?-2.9:-1.5)}
      }
    }
    const before = pos.clone()
    if (!this.paused && this.loaded) {
      if (this.stage === 0 || (this.stage >= 9 && mode!=='swim')) {
        pos.x += Math.sin(t * .22) * this.current * .015 * dt
        pos.z += Math.cos(t * .18) * this.current * .012 * dt
        pos.y += THREE.MathUtils.clamp(surface - pos.y, -.4 * dt, .4 * dt)
        this.heading=THREE.MathUtils.damp(this.heading,-2.1, .6,dt);this.rig.root.rotation.y=this.heading;this.speed=THREE.MathUtils.damp(this.speed,0,4,dt)
      } else if (this.stage !== 7 && this.stage !== 4 && this.stage !== 5) this.steer(dt, this.goal, turnFirst)
      else if(this.stage===7) {pos.y += THREE.MathUtils.clamp(surface - pos.y, -.4 * dt, .4 * dt);this.heading=THREE.MathUtils.damp(this.heading,-2.1,.6,dt);this.rig.root.rotation.y=this.heading}
      if (this.stage === 4 || this.stage === 5) {
        const miss = prey.clone().sub(this.rig.getGripWorldPosition())
        // Stop short of the shell so the paws meet it without the head crossing the mesh.
        if (miss.length() < 1.8 && miss.length() > .26) {
          const step=miss.multiplyScalar(Math.min(.28*dt/Math.max(miss.length(),.001),1-Math.exp(-dt*1.6)))
          if(bayClearance(pos.x+step.x,pos.z+step.z,pos.y,this.habitat.obstacles))pos.add(step)
        }
        const floorY = this.bedAt(pos.x, pos.z) + .85
        if (pos.y < floorY) pos.y = floorY
      }
    }
    if(import.meta.env.DEV) this.renderer.domElement.dataset.motionCheck=JSON.stringify({stage:this.stage,t:this.stageTime,pos:pos.toArray(),grip:this.rig.getGripWorldPosition().toArray(),prey:prey.toArray(),gap:gripGap()})
    moved = before.distanceTo(pos)
    this.rig.setWaterLevel(this.tide)
    this.rig.setCarrying(this.carrying)
    this.rig.update(t, this.paused ? 0 : dt, mode, this.paused ? 0 : moved / Math.max(dt, .001))
    if (label !== this.oldBehavior) { this.oldBehavior = label; this.onBehavior(label) }

    }

    const subject = this.objects.get(this.selected)!
    const focus = subject.getWorldPosition(new THREE.Vector3())
    if (this.selected !== 'sekiu') {
      subject.updateMatrixWorld(true)
      new THREE.Box3().setFromObject(subject).getCenter(focus)
    }
    const diving = pos.y < this.tide - .45
    this.cameraDive=THREE.MathUtils.damp(this.cameraDive,this.view==='underwater'||diving?1:0,1.4,dt)
    if (this.focusCamera) {
      // Underwater, ease to a three-quarter face view, preferring the open-water side.
      const reach=this.view==='underwater'?4.8:3.5
      const head=this.selected==='sekiu'?this.rig.root.getObjectByName('Head'):undefined
      const front=head?.getWorldPosition(new THREE.Vector3()).sub(focus)
      const faceAngle=front&&Math.hypot(front.x,front.z)>.1?Math.atan2(front.x,front.z):this.heading
      let desired=faceAngle+.65,best=Infinity
      for(const side of [-2.3,-1.65,-1.05,-.5,.5,1.05,1.65,2.3]){
        const angle=faceAngle+side,ex=focus.x+Math.sin(angle)*reach,ez=focus.z+Math.cos(angle)*reach
        let score=this.bedAt(ex,ez)*.08+Math.max(0,Math.abs(side)-.85)*2.4
        for(const stand of this.habitat.kelpPatches){
          for(const t of [.35,.65,1]){
            const x=THREE.MathUtils.lerp(focus.x,ex,t),z=THREE.MathUtils.lerp(focus.z,ez,t)
            score+=Math.max(0,2.3-Math.hypot(x-stand.position.x,z-stand.position.z))*t*3
          }
        }
        for(const rock of this.habitat.obstacles){
          if(rock.top<focus.y-.3)continue
          for(const t of [.4,.7,1]){
            const x=THREE.MathUtils.lerp(focus.x,ex,t),z=THREE.MathUtils.lerp(focus.z,ez,t)
            score+=Math.max(0,rock.radius+.3-Math.hypot(x-rock.x,z-rock.z))*5
          }
        }
        score+=Math.abs(Math.atan2(Math.sin(angle-this.cameraSwimAngle),Math.cos(angle-this.cameraSwimAngle)))*.12
        if(score<best){best=score;desired=angle}
      }
      const error=Math.atan2(Math.sin(desired-this.cameraSwimAngle),Math.cos(desired-this.cameraSwimAngle))
      this.cameraSwimAngle+=THREE.MathUtils.clamp(error,-.8*dt,.8*dt)
      const swimmingEye=new THREE.Vector3(Math.sin(this.cameraSwimAngle)*reach,.30,Math.cos(this.cameraSwimAngle)*reach)
      const offset=this.selected!=='sekiu'?new THREE.Vector3(1.3,.55,2.2)
        :this.view==='coast'?new THREE.Vector3(3.5,3.1,12.5)
        :new THREE.Vector3(2.5,1.55,3.2).lerp(swimmingEye,this.cameraDive)
      const target=focus.clone().add(new THREE.Vector3(0,this.selected==='sekiu'?.12:0,0))
      const eye=focus.clone().add(offset)
      if(this.view==='coast'){eye.set(3.2,this.tide+2.55,10.8);target.set(.2,this.tide+.8,-3.5)}
      if(this.view==='overview'){eye.set(16,25,26);target.set(0,-1,-7)}
      if(this.view==='underwater'){
        // Keep the animal in the habitat composition instead of surveying an empty bed.
        const reach=4.8
        const diveBlend=THREE.MathUtils.smoothstep(this.tide-focus.y,.25,1.25)
        eye.set(focus.x+Math.sin(this.cameraSwimAngle)*reach,
          THREE.MathUtils.lerp(this.tide+3.4,Math.min(this.tide-.4,focus.y+.55),diveBlend),
          focus.z+Math.cos(this.cameraSwimAngle)*reach)
        target.copy(focus).add(new THREE.Vector3(0,THREE.MathUtils.lerp(.08,.12,diveBlend),0))
      }
      if(this.contactReview){
        const blend=THREE.MathUtils.smoothstep(this.tide-focus.y,.3,1.15)
        const phase=this.ecologyRun.agents[0].phase
        // A floating face tilts toward the chest; a swimmer looks past the muzzle.
        // Keep both poses readable, with the ordinary camera easing through the turn.
        const angle=faceAngle+(['eat','rest'].includes(phase)?Math.PI+.55:.65)
        eye.copy(focus).add(new THREE.Vector3(Math.sin(angle)*3.6,THREE.MathUtils.lerp(3.6,.8,blend),Math.cos(angle)*3.6))
        target.copy(focus).add(new THREE.Vector3(0,-.08,0))
      }
      if (this.swimReview) {
        // Ahead of the otter and off its left shoulder, so the foreleg and chest stay in view through the lap.
        const ahead = front && Math.hypot(front.x, front.z) > .1 ? new THREE.Vector3(front.x, 0, front.z).normalize() : new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading))
        const side = new THREE.Vector3(ahead.z, 0, -ahead.x)
        eye.copy(focus).addScaledVector(ahead, 1.15).addScaledVector(side, 1.9).add(new THREE.Vector3(0, .8, 0))
        target.copy(focus).add(new THREE.Vector3(0, .02, 0))
      }
      eye.y=Math.max(eye.y,this.bedAt(eye.x,eye.z)+.42)
      // Orbiting cameras also keep a conservative distance from rock footprints.
      for(const o of this.habitat.obstacles){if(eye.y>o.top+.25)continue;const dx=eye.x-o.x,dz=eye.z-o.z,d=Math.hypot(dx,dz),r=o.radius+.3;if(d<r){eye.x=o.x+dx/Math.max(d,.01)*r;eye.z=o.z+dz/Math.max(d,.01)*r}}
      if(this.selected !== 'sekiu') {
        if(!this.discoveryEye) this.discoveryEye = this.findDiscoveryEye(target)
        eye.copy(this.discoveryEye)
      }
      if(this.comparisonDisplay && this.view==='underwater'){eye.set(5.8,this.tide-3.0,5.4);target.set(-.4,this.tide-5.0,-3.5)}
      const follow=this.cameraSnap?1:1-Math.exp(-dt*2)
      this.cameraSnap=false
      this.controls.target.lerp(target,follow);this.camera.position.lerp(eye,follow)
      // A smooth orbit can pass behind a shoulder even when its destination is clear.
      // Clip that actual sight line against the rendered terrain, not just rock centres.
      if(this.selected==='sekiu' && this.view!=='coast' && this.view!=='overview' && !this.comparisonDisplay){
        const aim=this.controls.target, delta=this.camera.position.clone().sub(aim),length=delta.length()
        const ray=new THREE.Raycaster(aim,delta.normalize(),.15,length)
        const hit=ray.intersectObjects(this.habitat.solidSurfaces,false)[0]
        if(hit && hit.distance>.75)this.camera.position.copy(aim).addScaledVector(delta,Math.max(.75,hit.distance-.25))
      }
    }
    if (this.keys.size) {
      const move = new THREE.Vector3(
        (this.keys.has('d') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('a') || this.keys.has('ArrowLeft') ? 1 : 0),
        0,
        (this.keys.has('s') || this.keys.has('ArrowDown') ? 1 : 0) - (this.keys.has('w') || this.keys.has('ArrowUp') ? 1 : 0),
      ).multiplyScalar(dt * 2.2)
      if (this.controls.target.clone().add(move).length() < 28) {
        this.camera.position.add(move); this.controls.target.add(move)
      }
    }
    const below = this.camera.position.y < this.tide + .02
    this.scene.background = below ? this.under : this.sky
    this.fog.color.copy(below ? this.under : this.sky)
    const submerged = below
    this.skyDome.visible = true
    this.skyDome.material.uniforms.underwater.value=below?1:0
    this.skylight.color.set(below?'#f3ead9':'#dfeaf2')
    this.skylight.groundColor.set(below?'#75829b':'#6e7590').lerp(new THREE.Color('#827296'),warmth*.5)
    // Distance haze separates planes while preserving nearby sand and kelp pigments.
    const turbidity=this.ecologyEnabled?THREE.MathUtils.clamp(this.activeEcology().turbidity,0,1):.15
    this.under.set('#07879f').lerp(new THREE.Color('#8ba7a6'),turbidity*.48).multiplyScalar(.22+.78*environment.daylight)
    this.fog.near = below ? 11-turbidity*8.5 : environment.fogNear
    this.fog.far = below ? 44-turbidity*31 : this.view==='overview'?environment.fogFar+55:environment.fogFar
    this.habitat.update(t, this.current, this.tide, submerged, environment, horizon, this.sun.color)
    this.controls.update()
    this.camera.updateMatrixWorld()
    for (const { id, button } of this.pins) {
      const point = this.objects.get(id)!.getWorldPosition(new THREE.Vector3())
      point.y += id === 'sekiu' ? 1.05 : .55
      const v = point.project(this.camera)
      const visible = this.objects.get(id)!.visible && id === this.selected && Math.abs(v.x) < .92 && Math.abs(v.y) < .88 && v.z < 1
      button.hidden = !visible
      button.classList.toggle('selected', id === this.selected)
      button.style.transform = `translate(${(v.x + 1) / 2 * this.host.clientWidth}px, ${(1 - v.y) / 2 * this.host.clientHeight}px) translate(-50%,-50%)`
    }
    if(!this.ecologyEnabled)this.companions.forEach((otter,i)=>{
      if(!this.paused){
        this.companionTime[i]+=dt
        const clock=this.companionTime[i],cycle=clock%58, motion=this.companionMotion[i]
        const center=COMPANION_COATS[i].home
        const swimming=cycle>17&&cycle<35
        const goal=swimming?{x:center.x+(i?-1:1)*1.4*Math.sin((cycle-17)/18*Math.PI),y:surface-.10,z:center.z-1.25*Math.sin((cycle-17)/18*Math.PI)}:{x:motion.x,y:surface,z:motion.z}
        const others=[{x:pos.x,z:pos.z,radius:.65,top:pos.y+.4},...this.companionMotion.filter((_,j)=>j!==i).map(o=>({x:o.x,z:o.z,radius:.6,top:o.y+.4}))]
        const next=stepBayMotion(motion,goal,dt,this.world.bed,[...this.habitat.obstacles,...others])
        this.companionMotion[i]=next;otter.root.position.set(next.x,next.y,next.z);otter.root.rotation.y=next.heading
        const act=restingActivity(clock+i*9)
        otter.setWaterLevel(this.tide)
        otter.update(t+i*2.7,dt,swimming?'swim':act.pose,swimming?next.speed:0)
      }
    })
    this.habitat.updateOtters(t,[
      ...(!this.ecologyEnabled||ecologyPopulation(this.activeEcology())>0?[{id:'sekiu',x:pos.x,y:pos.y,z:pos.z,heading:this.heading,speed:this.paused?0:moved/Math.max(dt,.001),radius:.25,submergence:THREE.MathUtils.clamp((this.tide-pos.y)/.7,0,1)}]:[]),
      ...this.companionMotion.slice(0,this.ecologyEnabled?Math.max(0,ecologyPopulation(this.activeEcology())-1):this.companions.length).map((m,i)=>({id:`companion-${i}`,x:m.x,y:m.y,z:m.z,heading:m.heading,speed:this.paused?0:m.speed,radius:.22,submergence:THREE.MathUtils.clamp((this.tide-m.y)/.7,0,1)})),
    ],dt)
    this.renderBay()
  }

  /** Keep close fronds from filling the follow camera; ecological biomass is unchanged. */
  private renderBay() {
    const hidden:THREE.Object3D[]=[]
    if(this.view==='follow' && this.selected==='sekiu'){
      this.scene.updateMatrixWorld(true)
      const target=this.rig.root.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.12,0))
      const distance=target.distanceTo(this.camera.position)
      const ray=new THREE.Ray(this.camera.position,target.clone().sub(this.camera.position).normalize())
      for(const stand of this.habitat.kelpPatches){
        if(!stand.visible)continue
        const hit=ray.intersectBox(new THREE.Box3().setFromObject(stand),new THREE.Vector3())
        if(hit && hit.distanceTo(this.camera.position)<distance-.35){hidden.push(stand);stand.visible=false}
      }
    }
    try{this.habitat.beforeRender(this.renderer,this.scene,this.camera);this.renderer.render(this.scene,this.camera)}
    finally{hidden.forEach(stand=>{stand.visible=true})}
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.frame)
    this.resize.disconnect()
    this.controls.dispose()
    this.rig.root.removeFromParent()
    this.rig.dispose()
    this.companions.forEach(o=>{o.root.removeFromParent();o.dispose()})
    this.habitat.dispose()
    disposeScene(this.scene)
    this.renderer.domElement.removeEventListener('pointerdown', this.pointerDown)
    this.renderer.domElement.removeEventListener('pointerup', this.pointerUp)
    this.renderer.domElement.removeEventListener('keydown', this.keyDown)
    this.renderer.domElement.removeEventListener('keyup', this.keyUp)
    this.renderer.domElement.removeEventListener('blur', this.blur)
    this.renderer.dispose()
    this.renderer.domElement.remove()
    this.pins.forEach(pin => pin.button.remove())
  }
}
