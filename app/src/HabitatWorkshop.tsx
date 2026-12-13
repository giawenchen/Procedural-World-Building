import { useEffect, useRef, useState } from 'react'
import type { BirthdayBayScene } from './BirthdayBayScene'
import type { NativeHabitatConfig } from './nativeHabitat'
import { nativeRegions } from './nativeHabitat'
import type { BayEcologyControls } from './bayEcologyView'
import type { BayEnvironmentInput } from './bayEnvironment'
import type { HabitatPostcard } from './birthdayModel'
import { HudIcon } from './BirthdayHudIcon'

type Settings={world:NativeHabitatConfig;ecology:BayEcologyControls;environment:BayEnvironmentInput;tide:number;current:number}
type Props={visible:boolean;scene:React.RefObject<BirthdayBayScene|null>;settings:Settings;apply:(s:Settings)=>void;pause:(p:boolean)=>void;close:()=>void;onCard:(card:HabitatPostcard)=>void;lock:(value:boolean)=>void}
const zones=[['overview','Whole bay'],['sand','Sand shallows'],['reef','Kelp & reef'],['channel','Deep channel'],['shelter','Quiet water'],['offshore','Shelf break']] as const
const key=(w:NativeHabitatConfig)=>JSON.stringify([w.region,w.seed,w.exposure,w.mouth??.5,w.shelf??.5,w.rockiness??.5])
const reading=(k:string,v:number)=>k==='kelp'||k==='light'?`${Math.round(v*100)}%`:k==='meals'?String(Math.round(v)):v.toFixed(2)
const delta=(a:number,b:number)=>`${b-a>=0?'+':''}${(b-a).toFixed(2)}`
export default function HabitatWorkshop({visible,scene,settings,apply,pause,close,onCard,lock}:Props){
 const [kept,setKept]=useState<Settings|null>(null),[draft,setDraft]=useState(settings.world)
 const [working,setWorking]=useState(false),[progress,setProgress]=useState(''),[result,setResult]=useState<HabitatPostcard|null>(null)
 const [zone,setZone]=useState('overview'),[error,setError]=useState('')
 const abort=useRef<AbortController|null>(null)
 useEffect(()=>()=>abort.current?.abort(),[])
 useEffect(()=>{setDraft(settings.world)},[settings.world])
 useEffect(()=>{if(kept&&(kept.world.seed!==settings.world.seed||kept.world.region!==settings.world.region)&&!working){setKept(null);setResult(null)}},[settings.world.seed,settings.world.region,kept,working])
 const changed=kept && (key(kept.world)!==key(draft)||kept.ecology.turbidity!==settings.ecology.turbidity)
 function keep(){setKept(structuredClone(settings));setResult(null);setError('');setProgress('Coast kept. Change one condition, then compare.');scene.current?.inspectHabitat('overview');setZone('overview')}
 function preview(){if(!kept)setKept(structuredClone(settings));apply({...settings,world:{...draft,seed:kept?.world.seed??draft.seed}});setResult(null);setProgress('Shape applied. Explore the habitat, then compare the two coasts.')}
 async function load(s:Settings,signal:AbortSignal){
  const previous=scene.current;apply(structuredClone(s));pause(true)
  const started=performance.now()
  while(!signal.aborted){
   await new Promise<void>(r=>requestAnimationFrame(()=>r()))
   const current=scene.current
   if(current&&current!==previous&&key(current.habitatConfig)===key(s.world)){
    await current.readyForReview();if(signal.aborted)break
    Object.assign(current,{environment:{...s.environment},ecology:{...s.ecology,speed:1},tide:s.tide,current:s.current,paused:true})
    return current
   }
   if(performance.now()-started>20000)throw new Error('The coast did not finish loading. Your kept settings are safe; please retry.')
  }
  throw new Error('Comparison cancelled')
 }
 async function compare(){
  if(!kept||working)return
  const control=new AbortController();abort.current=control;setWorking(true);lock(true);setError('');setResult(null)
  // Both cases use the kept population, light, wind, tide and forcing. Only the three displayed shape controls and clarity may differ.
  const before=structuredClone(kept)
  const after={...structuredClone(kept),world:{...draft,region:kept.world.region,seed:kept.world.seed},ecology:{...kept.ecology,turbidity:settings.ecology.turbidity}}
  try{
   setProgress('Original coast · preparing');const a=await load(before,control.signal)
   const first=await a.runHabitatTrial(12,d=>setProgress(`Original coast · day ${d.toFixed(1)} / 12`),control.signal)
   setProgress('Changed coast · preparing');const b=await load(after,control.signal)
   const second=await b.runHabitatTrial(12,d=>setProgress(`Changed coast · day ${d.toFixed(1)} / 12`),control.signal)
   const changes:string[]=[]
   for(const [field,label] of [['mouth','Bay opening'],['shelf','Shallow shelf'],['rockiness','Rocky ground']] as const){if((before.world[field]??.5)!==(after.world[field]??.5))changes.push(`${label}: ${Math.round((before.world[field]??.5)*100)} → ${Math.round((after.world[field]??.5)*100)}%`)}
   if(before.ecology.turbidity!==after.ecology.turbidity)changes.push(`Turbidity: ${Math.round(before.ecology.turbidity*100)} → ${Math.round(after.ecology.turbidity*100)}%`)
   const story=`${changes.join(' · ')}. After 12 model days: flow ${delta(first.reading.flow,second.reading.flow)}, kelp ${delta(first.reading.kelp*100,second.reading.kelp*100)} percentage points; meals ${first.reading.meals} → ${second.reading.meals}.`
   setResult({before:first.photo,after:second.photo,region:nativeRegions[kept.world.region].name,seed:kept.world.seed,days:12,changes,story,recordedAt:new Date().toISOString(),beforeReading:first.reading,afterReading:second.reading})
   setProgress('Same coast. Same time. Your change, observed.');pause(true)
  }catch(e){setError(e instanceof Error?e.message:'Comparison could not finish');pause(true)}finally{setWorking(false);lock(false);abort.current=null}
 }
 return <section hidden={!visible} className="game-inventory water-controls habitat-controls habitat-workshop" aria-label="Habitat workshop" aria-busy={working}>
  <div className="game-panel-title"><h2>A coast of your own</h2><button disabled={working} className="panel-close" aria-label="Close habitat" onClick={close}><HudIcon name="close"/></button></div>
  <p className="workshop-intro">Keep a coast. Change its shape. See who can live here.</p>
  <div className="workshop-steps"><span data-done={!!kept}>1 Keep</span><span data-done={!!changed}>2 Change</span><span data-done={!!result}>3 Remember</span></div>
  <fieldset disabled={working}>
   <div className="habitat-actions"><button onClick={keep}>{kept?'Keep current coast':'Keep this coast'}</button><button onClick={()=>{setKept(null);setResult(null);apply({...settings,world:{...settings.world,seed:(settings.world.seed*1664525+1013904223)>>>0}});setProgress('A different coast. Keep it to begin a new comparison.')}}>Another coast</button></div>
   <button disabled={!kept} onClick={()=>{if(kept){apply(structuredClone(kept));setDraft(kept.world);pause(false);setProgress('Returned to the coast you kept.')}}}>Return to kept coast</button>
   <small className="habitat-origin">{kept?'Your coast is kept; shape edits retain its layout identity.':'A new layout is only made when you choose Another coast.'}</small>
   {([['mouth','Bay opening','Narrow','Open'],['shelf','Shallow shelf','Steeper','Broader'],['rockiness','Rocky ground','Sandy','Rocky']] as const).map(([field,label,low,high])=><div key={field}><label htmlFor={`shape-${field}`}>{label}<output>{Math.round((draft[field]??.5)*100)}%</output></label><input id={`shape-${field}`} type="range" min="0" max="1" step=".1" value={draft[field]??.5} onChange={e=>setDraft(v=>({...v,[field]:Number(e.target.value)}))}/><div className="range-ends"><span>{low}</span><span>{high}</span></div></div>)}
   <label htmlFor="workshop-clarity">Turbidity<output>{Math.round(settings.ecology.turbidity*100)}%</output></label><input id="workshop-clarity" type="range" min="0" max="1" step=".05" value={settings.ecology.turbidity} onChange={e=>apply({...settings,ecology:{...settings.ecology,turbidity:Number(e.target.value)}})}/>
   <div className="habitat-actions"><button onClick={preview}>Apply shape</button><button disabled={!kept||!changed} onClick={compare}>Compare 12 days</button></div>
  </fieldset>
  <p className="workshop-progress" role="status">{progress}</p>{error&&<p role="alert">{error}</p>}
  {working&&<button onClick={()=>abort.current?.abort()}>Stop comparison</button>}
  {result&&<div className="workshop-result"><div className="coast-pair"><figure><img src={result.before} alt="Original coast after twelve model days"/><figcaption>Original</figcaption></figure><figure><img src={result.after} alt="Changed coast after twelve model days"/><figcaption>Your change</figcaption></figure></div><p>{result.changes.join(' · ')}</p><dl>{([['flow','Mean flow · model'],['kelp','Kelp cover'],['light','Seabed light'],['meals','Meals collected'],['travel','Travel · model units']] as const).map(([k,label])=><div key={k}><dt>{label}</dt><dd>{reading(k,result.beforeReading[k])} → {reading(k,result.afterReading[k])}</dd></div>)}</dl><button className="game-action" onClick={()=>onCard(result)}><HudIcon name="card"/>Make this postcard</button></div>}
  <fieldset disabled={working}><legend>Explore the habitat</legend><div className="workshop-zones">{zones.map(([id,label])=><button aria-pressed={zone===id} key={id} onClick={()=>{setZone(id);scene.current?.inspectHabitat(id)}}>{label}</button>)}</div><div className="habitat-layers">{(['none','light','food','flow'] as const).map(layer=><button key={layer} aria-pressed={settings.ecology.overlay===layer} onClick={()=>apply({...settings,ecology:{...settings.ecology,overlay:layer}})}>{layer==='none'?'Scene':layer==='light'?'Light':layer==='food'?'Food':'Flow'}</button>)}</div><button onClick={()=>{apply({...settings,ecology:{...settings.ecology,speed:settings.ecology.speed===1?6:1}});pause(false)}}>{settings.ecology.speed===1?'Watch growth faster':'Return to normal growth'}</button></fieldset>
  <details><summary>How the comparison works</summary><p>Both trials start again with the same coast identity and run for 12 model days. Population, sunlight, tide and current forcing are held at the kept settings. Only shape controls and turbidity differ. Photos use the same camera. Flow, biomass, travel and food are illustrative model units. Fast growth changes ecological time; swimming remains at normal speed.</p><p>Sand patches provide clams; rocky patches provide grazing urchins. Generated shallows, reefs, deeper channels and quiet water are connected parts of one coast, not separate levels. This is a teaching model, not a forecast.</p><small>Coast identity: {settings.world.seed}</small></details>
 </section>
}
