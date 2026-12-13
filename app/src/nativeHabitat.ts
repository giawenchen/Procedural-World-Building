/** Reproducible teaching landscapes within regional constraints, not surveyed real coves. */
export type NativeRegion = 'north-pacific' | 'california'
export type CoastExposure = 'sheltered' | 'exposed'
export type NativeHabitatConfig = { region: NativeRegion; exposure: CoastExposure; seed: number; mouth?: number; shelf?: number; rockiness?: number }
export const defaultNativeHabitat: NativeHabitatConfig = { region:'north-pacific', exposure:'sheltered', seed:4822, mouth:.5, shelf:.5, rockiness:.5 }
export const nativeRegions = {
  'north-pacific': { name:'Washington outer coast', species:'Northern sea otter', latitude:48, forest:1, rock:.58 },
  california: { name:'Central California coast', species:'Southern sea otter', latitude:36.6, forest:.48, rock:.66 },
} as const
export function nativeRegionForSpecies(species: string): NativeRegion | null {
  return species === 'Northern sea otter' ? 'north-pacific' : species === 'Southern sea otter' ? 'california' : null
}
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n))
const smooth=(n:number,a:number,b:number)=>{const t=clamp((n-a)/(b-a));return t*t*(3-2*t)}
export type FlowObstacle = { x:number; z:number; radius:number; top:number }
export type FlowVector = {x:number;z:number}
export type HabitatSample = {
  /** Nonnegative water-column depth in illustrative scene units, not surveyed metres. */
  depth:number
  substrate:'rock'|'sand'
  light:number
  sandWeight:number
  reefWeight:number
  kelpSuitability:number
  eelgrassSuitability:number
}
export function createNativeHabitat(input: NativeHabitatConfig) {
  const unit=(n:number|undefined)=>clamp(Number.isFinite(n)?n!:.5)
  const config={...input,seed:(Number.isFinite(input.seed)?input.seed:4822)>>>0,mouth:unit(input.mouth),shelf:unit(input.shelf),rockiness:unit(input.rockiness)}
  const profile=nativeRegions[config.region],exposed=config.exposure==='exposed'
  const random=(n:number)=>{const v=Math.sin(n*127.1+config.seed*.731+311.7)*43758.5453;return v-Math.floor(v)}
  const phase=random(1)*Math.PI*2, width=(exposed?1.22:1)+(random(2)-.5)*.12
  // Spatial provinces shape the shared bed BEFORE vegetation or cameras are created.
  // Seed and coast controls vary their extent; daylight never relocates geology.
  const provinces = [
    {kind:'sand' as const,x:-7+(random(71)-.5),z:-9+(random(72)-.5),radius:4.7+config.shelf*.9},
    {kind:'reef' as const,x:6.5+(random(73)-.5),z:-7+(random(74)-.5),radius:4.8+config.rockiness*.6},
    {kind:'channel' as const,x:6+(random(75)-.5),z:4.6+(random(76)-.5),radius:5.3},
    {kind:'shelter' as const,x:-6.5+(random(77)-.5),z:3.3+(random(78)-.5),radius:5.0+config.shelf*.5},
  ]
  const provinceAt=(x:number,z:number)=>provinces.find(c=>Math.hypot(x-c.x,z-c.z)<c.radius)
  const bed=(x:number,z:number)=>{
    const q=x/width
    const inlet=Math.sin(q*.24+phase)*(exposed?1.0:2.6)+Math.sin(q*.62+phase*.6)*.65
    const back=smooth(-z+inlet,3.8+config.shelf*2,12.8+config.shelf*6)
    const left=smooth(-q+Math.sin(z*.29+phase)*1.5,exposed?12:8,exposed?18:13)
    const right=smooth(q+Math.sin(z*.37-phase)*1.5,exposed?13:9.5,exposed?19:14.5)
    const headland=1-smooth(z,10,30)
    const shore=Math.max(back,left*headland,right*headland)
    const basin=(exposed?-7.1:-5.4)+(config.shelf-.5)*2.4+(config.region==='california'?.45:0)+Math.sin(q*.41+phase)*Math.cos(z*.34)*.42
    const shelf=-.48+shore*(exposed?3.2:2.65)
    const base=basin+(shelf-basin)*smooth(shore,0,exposed?.90:.86)+Math.sin(x*.61+phase)*Math.cos(z*.46)*.13
    // Overlapping coves and rock benches form a connected mosaic instead of one deep trench.
    // These same heights feed substrate, flow, placement, food depth and animal clearance.
    const shelfLobe=Math.exp(-((q+4.5)**2/25+(z+4.5)**2/16))
    const reefBench=Math.exp(-((q-4.3)**2/13+(z+2.0)**2/30))
    const outerPocket=Math.exp(-((q+1.5)**2/30+(z-3.3)**2/20))
    const sandPass=Math.exp(-((q-1.6-Math.sin(z*.4+phase))**2/9+(z+3.4)**2/25))
    const undulation=.30*Math.sin(q*.47+phase)*Math.cos(z*.38-phase)+.13*Math.sin(q*.94+z*.46+phase)
    const opening=3.2+config.mouth*4.8
    const headlands=(Math.exp(-((q-opening)**2/6+(z-2.8)**2/8))+Math.exp(-((q+opening)**2/6+(z-2.8)**2/8)))*(1-config.mouth)*4.4
    const raw=base+smooth(-base,1.3,4.5)*(1.15*shelfLobe+(1.0+config.rockiness*.7)*reefBench-.70*outerPocket-.35*sandPass+undulation+headlands)
    // A continuous shallow shelf, not the former steep bank straight into the basin.
    const d=-raw
    if(d<=0){
      // Three uneven coastal shoulders; inland relief preserves the wet shoreline.
      const inland=smooth(raw,.25,1.6)
      const hills=3.8*Math.exp(-((x+16)**2/75+(z+22)**2/115))
        +5.2*Math.exp(-((x-12)**2/95+(z+29)**2/90))
        +2.1*Math.exp(-((x+1)**2/48+(z+34)**2/75))
      return raw*.72+inland*hills
    }
    const shelfBlend=smooth(d,.7,2.0)*(1-smooth(d,3.8,5.8))
    let height=raw+shelfBlend*(d-2.2)*(.52+config.shelf*.25)
    height*=.60+.40*smooth(d,1.2,3.5)
    for(const c of provinces){
      const u=x-c.x,v=z-c.z,r=Math.hypot(u,v)
      const weight=1-smooth(r,c.radius*.62,c.radius*1.34)
      if(weight<=0)continue
      // Flat nearshore sand; stepped reef terraces; a deep forest bowl; dune ridges.
      const shape=c.kind==='sand' ? -1.65+.10*Math.sin(u*.65+phase)*Math.cos(v*.5)+v*.025 :
        c.kind==='reef' ? -4.2+1.15*smooth(u,-1.8,-.7)+.85*smooth(v,-.3,.6)+.14*Math.sin(v*1.2+phase) :
        c.kind==='channel' ? -6.8+.035*(u*u+v*v)+.18*Math.cos(v*.7+phase) :
        -3.1+.52*Math.sin(v*1.05+u*.27+phase)+.18*Math.sin(u*.65-phase)
      height+=(shape+(config.shelf-.5)*.65-height)*weight
    }
    // A shelf break leads out of the inner habitats into a wider offshore ravine.
    // The unbroken field also drives currents, substrate and animal clearance.
    const offshore=smooth(z,9,16)*(1-smooth(Math.abs(q),10,18))
    const ravine=-10.6+1.1*Math.sin(q*.36+phase)+.65*Math.cos(z*.45)
    height+=(ravine-height)*offshore
    return height
  }

  const slope=(x:number,z:number)=>({x:(bed(x+.2,z)-bed(x-.2,z))/.4,z:(bed(x,z+.2)-bed(x,z-.2))/.4})
  const substrate=(x:number,z:number):'rock'|'sand'=>{
    const province=provinceAt(x,z)
    if(province){
      const u=x-province.x,v=z-province.z
      if(province.kind==='sand'||province.kind==='shelter')return 'sand'
      // Sandy reef crevice and forest glade cut through otherwise hard substrate.
      return Math.abs(u-.5*Math.sin(v*.7+phase))<(province.kind==='reef'?.65:1.0)?'sand':'rock'
    }
    const g=slope(x,z),mosaic=.5+.23*Math.sin(x*.63+phase)+.2*Math.cos(z*.78-phase)
    return mosaic+Math.min(.24,Math.hypot(g.x,g.z)*.12)>1-profile.rock+(exposed?-.08:.06)- (config.rockiness-.5)*.64?'rock':'sand'
  }
  /** Pure illustrative habitat field; all weights and suitability scores are in [0,1]. */
  const sampleHabitat=(x:number,z:number,tide=0,turbidity=.15):HabitatSample=>{
    const depth=Math.max(0,tide-bed(x,z)),material=substrate(x,z),g=slope(x,z)
    const steepness=Math.hypot(g.x,g.z)
    // Match ecology's water attenuation; dry points have no attenuation (light = 1).
    turbidity=Math.max(0,turbidity)
    const light=Math.exp(-(.10+1.1*turbidity)*depth)
    // Material weights fade in with immersion and never cross the substrate boundary.
    const wet=smooth(depth,0,.35)
    const sandWeight=material==='sand'?wet:0,reefWeight=material==='rock'?wet:0
    // Regional depth windows are scene-scale teaching choices, not measured habitat limits.
    const kelpLimit=config.region==='north-pacific'?11:10
    const kelpDepth=smooth(depth,.35,1.6)*(1-smooth(depth,7,kelpLimit))
    const eelgrassDepth=smooth(depth,.1,.6)*(1-smooth(depth,2.8,6))
    const kelpSuitability=reefWeight*light*kelpDepth/(1+.35*steepness**2)*(exposed?.9:1)
    const eelgrassSuitability=sandWeight*light*eelgrassDepth/(1+3*steepness**2)*(exposed?.4:1)
    return {depth,substrate:material,light,sandWeight,reefWeight,kelpSuitability,eelgrassSuitability}
  }
  // Stand centres, not individual plants. A forest needs a water column and open water
  // between stands; a later pass only fills up to three if a seed is too sandy for that.
  const kelpSites:{x:number;z:number}[]=[]
  const acceptKelp=(x:number,z:number,gap:number,minDepth:number,maxDepth:number)=>{
    const depth=-bed(x,z)
    if(depth<minDepth||depth>maxDepth||substrate(x,z)!=='rock'||(Math.abs(x)<1.7&&z>-2.4))return
    if(kelpSites.some(p=>Math.hypot(x-p.x,z-p.z)<gap))return
    kelpSites.push({x,z})
  }
  for(let i=0;i<500&&kelpSites.length<5;i++)acceptKelp((random(i+70)-.5)*16,-8+random(i+470)*10,4.6,2.4,6.6)
  for(let i=0;i<400&&kelpSites.length<3;i++)acceptKelp((random(i+900)-.5)*16,-8+random(i+1200)*11,2.2,1.3,7)
  /** Shore-tangent projection plus cylinder deflection and lee shelter. Not a fluid solver. */
  const flowAt=(x:number,z:number,strength:number,degrees:number,tide:number,obstacles:readonly FlowObstacle[]=[]):FlowVector=>{
    const depth=tide-bed(x,z);if(depth<.12||strength<=0)return{x:0,z:0}
    const angle=degrees*Math.PI/180,base={x:Math.sin(angle),z:Math.cos(angle)}
    // A narrow mouth admits less forcing to the inner bay; the channel has a local jet.
    const inner=1-smooth(z,1,6),admission=.30+.85*config.mouth
    const channel=Math.exp(-x*x/Math.pow(1.4+config.mouth*3,2)-(z-2.7)**2/6)
    const scale=strength*(exposed?1.12:.65)*smooth(depth,.12,2.5)*(1-inner+inner*admission)*(1+channel*(1-config.mouth)*.7)
    const p=provinceAt(x,z),shelter=p?.kind==='shelter'?.62:1
    let vx=base.x*scale*shelter,vz=base.z*scale*shelter
    const g=slope(x,z),len=Math.hypot(g.x,g.z)
    if(len>.08){const nx=g.x/len,nz=g.z/len,into=Math.max(0,vx*nx+vz*nz),weight=smooth(len,.08,1)*(.3+.7*(1-smooth(depth,.4,5)))
      vx-=into*nx*weight;vz-=into*nz*weight
    }
    for(const o of obstacles){
      const obstruction=clamp((o.top-bed(o.x,o.z))/Math.max(.1,tide-bed(o.x,o.z)))
      if(obstruction<.05)continue
      const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),r=o.radius+.12
      if(d<=r)return{x:vx*(1-obstruction),z:vz*(1-obstruction)}
      const nx=dx/d,nz=dz/d,dot=vx*nx+vz*nz,w=clamp(r*r/(d*d))*obstruction
      vx-=dot*nx*w;vz-=dot*nz*w
      const along=dx*base.x+dz*base.z,cross=Math.abs(dx*base.z-dz*base.x)
      if(along>0){const shelter=.65*obstruction*Math.exp(-along/(r*3))*Math.exp(-cross*cross/(r*r));vx*=1-shelter;vz*=1-shelter}
    }
    return{x:vx,z:vz}
  }
  const zoneAt=(x:number,z:number)=>{
    const depth=-bed(x,z);if(depth<0)return 'shore' as const
    const province=provinceAt(x,z);if(province)return province.kind
    if(depth<2.7&&substrate(x,z)==='sand')return 'sand' as const
    if(depth>5.8)return 'channel' as const
    if(substrate(x,z)==='rock')return 'reef' as const
    const f=flowAt(x,z,1,35,0)
    return Math.hypot(f.x,f.z)<.32?'shelter' as const:'sand' as const
  }
  return {config,profile,bed,slope,substrate,kelpSites,random,flowAt,zoneAt,sampleHabitat,provinces,provinceAt}
}
export type NativeHabitat = ReturnType<typeof createNativeHabitat>
