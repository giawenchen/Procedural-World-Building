import { useEffect, useRef, useState } from 'react'
import { OtterBayScene } from './OtterBayScene'
import type { BayPresentation } from './OtterBayScene'
import { addFood, addUrchins, bayMetrics, createBay, feedingStates, submergedStates, stepBay, inviteVisitor, setBayParameter, stateLabel, validWater } from './otterModel'
import type { BaySettings } from './otterModel'
import './OtterBay.css'

const coats={chestnut:'#65444b',honey:'#bd935b',silver:'#a7948d'}
export default function AgentsLab(){
 const [initialWorld]=useState(createBay)
 const host=useRef<HTMLDivElement>(null),world=useRef(initialWorld)
 const [data,setData]=useState(()=>structuredClone(initialWorld)),[selected,setSelected]=useState(0),[running,setRunning]=useState(true),[follow,setFollow]=useState(false),[vectors,setVectors]=useState(false),[notes,setNotes]=useState(false),[generation,setGeneration]=useState(0),[cameraRequest,setCameraRequest]=useState(0),[saved,setSaved]=useState('')
 useEffect(()=>{if(!saved)return;const timer=window.setTimeout(()=>setSaved(''),4000);return()=>window.clearTimeout(timer)},[saved])
 const presentation=useRef<BayPresentation>({running,selected,follow,vectors,cameraRequest})
 useEffect(()=>{presentation.current={running,selected,follow,vectors,cameraRequest}},[running,selected,follow,vectors,cameraRequest])
 useEffect(()=>{
  if(!host.current)return
  const scene=new OtterBayScene(host.current,world as {current:ReturnType<typeof createBay>},presentation,setSelected,(x,z)=>{
   if(!validWater(x,z,world.current!.sea,1.8)){setSaved('Choose open water away from the shore and rocks.');return}
   addFood(world.current!,5,{x,z});setData(structuredClone(world.current!))
  },()=>setData(structuredClone(world.current!)))
  return()=>scene.dispose()
 },[generation])
 useEffect(()=>{const old=document.title;document.title='Otter Cove · Fieldwork';const key=(e:KeyboardEvent)=>{if(e.repeat||(e.target instanceof HTMLElement&&e.target.closest('button,input,select,textarea,[contenteditable]')))return;if(e.code==='Space'){e.preventDefault();setRunning(p=>!p)}if(e.key==='Escape'){setFollow(false);setCameraRequest(n=>n+1)}};window.addEventListener('keydown',key);return()=>{document.title=old;window.removeEventListener('keydown',key)}},[])
 function change(key:keyof BaySettings,value:number){setSaved('');setBayParameter(world.current!,key,value);setData(structuredClone(world.current!))}
 function reset(){world.current=createBay();setSelected(0);setFollow(false);setRunning(false);setCameraRequest(n=>n+1);setGeneration(n=>n+1);setData(structuredClone(world.current));setSaved('')}
 function followMeal(){
  const residents=world.current.otters.filter(o=>o.mother===null)
  const active=residents.find(o=>feedingStates.includes(o.state))??residents.sort((a,b)=>a.energy-b.energy)[0]
  setSelected(active.id);setFollow(true);setSaved('')
 }
 function stepSecond(){for(let i=0;i<30;i++)stepBay(world.current,1/30);setData(structuredClone(world.current))}
 async function capture(){const canvas=host.current?.querySelector('canvas');if(!canvas)return;const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)return
  try{if(import.meta.env.DEV){const response=await fetch(`/__agents-capture?frame=${!follow?'habitat':submergedStates.includes(world.current.otters[selected].state)?'underwater':world.current.otters[selected].state==='sleep'?'sleep':world.current.otters[selected].state==='eat'?'bite':'meal'}`,{method:'POST',body:blob});if(!response.ok)throw new Error('save');setSaved('Field image saved.');return}
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='otter-cove.png';a.click();URL.revokeObjectURL(a.href);setSaved('Field image downloaded.')
  }catch{setSaved('Could not save this image. Please try again.')}
 }
 const otter=data.otters[selected]??data.otters[0],partner=otter.partner===null?null:data.otters[otter.partner],m=bayMetrics(data)
 return <main className="otter-page">
  <header className="otter-header"><a href="?workspace=living&spin=0">Fieldwork <em>/ nature studio</em></a><nav><a href="?workspace=living&spin=0">← The whole world</a><button onClick={()=>setNotes(p=>!p)} aria-expanded={notes}>Field notes</button></nav></header>
  <section className="otter-title"><div><span className="otter-eyebrow">FIELDWORK ISLES / THE EAST INLET</span><h1>Otter Cove<span>.</span></h1><p>Little lives. A shared shore.</p></div><div className="otter-clock"><span className={running?'live':''}/>{running?'Living':'Paused'} · {Math.floor((data.time+1e-6)/60)}:{String(Math.floor((data.time+1e-6)%60)).padStart(2,'0')}<small>model time</small></div></section>
  <section className={`otter-stage${follow?' is-following':''}`} aria-label="Interactive sea otter bay">
   <div className="otter-canvas" ref={host}/>
   <div className="otter-stage-caption"><span>08 residents / one connected habitat</span><small>Drag to look around · select an otter</small></div>
   <div className="otter-view-tools"><button aria-pressed={follow} onClick={()=>{setFollow(p=>!p);if(follow)setCameraRequest(n=>n+1)}}>{follow?'↖ Back to bay':'◎ Follow otter'}</button><button onClick={followMeal}>↓ Follow a meal</button><button aria-pressed={vectors} onClick={()=>setVectors(p=>!p)}>↝ Currents</button><button onClick={capture} aria-label="Save bay image">↓</button></div>
   <aside className="otter-inspector">
    <div className="otter-eyebrow">A MOMENT WITH</div><h2><i style={{background:coats[otter.coat]}}/>{otter.name}<small>{otter.mother!==null?'the little one':otter.coat==='honey'?'warm honey':otter.coat==='silver'?'silver face':'chestnut coat'}</small></h2>
    <strong>{stateLabel[otter.state]}</strong><p>{otter.reason}</p>
    <div className="otter-energy"><span>Energy</span><meter min="0" max="1" value={otter.energy}/><b>{Math.round(otter.energy*100)}%</b></div>
    {otter.y<data.sea-.3&&<div className="otter-energy"><span>Breath</span><meter min="0" max="1" value={otter.breath}/><b>{Math.round(otter.breath*100)}%</b></div>}
    {follow&&feedingStates.includes(otter.state)&&<div className="otter-meal-track" aria-label="Foraging sequence">{[['Dive','dive'],['Search','forage'],['Collect','collect'],['Surface','surface'],['Open','crack','handle'],['Eat','eat']].map(([name,...states])=><span key={name} aria-current={states.includes(otter.state)?'step':undefined}>{name}</span>)}<small>{Math.max(0,data.sea-otter.y).toFixed(1)} u below the surface</small></div>}
    <div className="otter-relationship">{partner?<><span>{otter.mother!==null?'Mother':otter.pup!==null?'Pup':'Companion'}</span><button onClick={()=>setSelected(partner.id)}>{partner.name} ↗</button></>:<><span>Exploring independently</span><span>↝</span></>}</div>
   </aside>
   <div className="otter-residents" aria-label="Choose an otter">{data.otters.map(o=><button key={o.id} aria-pressed={o.id===selected} onClick={()=>{setSelected(o.id);setSaved('')}}><i style={{background:coats[o.coat]}}/><span>{o.name}</span>{o.mother!==null&&<small>pup</small>}</button>)}</div>
   {notes&&<div className="otter-notes"><button onClick={()=>setNotes(false)} aria-label="Close field notes">×</button><span className="otter-eyebrow">SESSION 08 / LOCAL RULES</span><h2>A place to belong.</h2><p>Follow a meal to travel underwater with an otter. Search, collection, ascent, shell opening and bites are separate states. A clam is struck against a stone; an urchin is handled with the paws. Only finishing a meal restores energy. Air can run out before a search succeeds.</p><p>Each otter senses nearby food, spends energy swimming and diving, and changes state when a need becomes urgent. Food is shared and finite: another otter can claim it first.</p><p>Nearby, well-fed companions can touch paws and sleep together. A close visitor may wake them; they turn, settle again, play briefly or give each other room. No force pulls them across the bay. Hazel returns to Pip after feeding. These familiar bonds are stylized social rules, not a claim that sea otters form lifelong marriages.</p><p>This inlet samples the same island terrain as the world view. Its tide, flow, food and kelp are a local experiment; changes do not synchronize with another open tab or the phone.</p><p>Honey coats are an art choice. Pale faces, tool use, grooming and kelp resting draw on sea otter observations. Biology and time scales are simplified.</p><small>Shift-click open water to place a food patch. Space pauses. Escape returns to the bay.</small></div>}
  </section>
  <section className="otter-controls" aria-label="Change the bay">
   <div className="otter-actions"><button className="otter-play" onClick={()=>setRunning(p=>!p)}>{running?'Ⅱ Pause':'▶ Play'}</button>{!running&&<button onClick={stepSecond}>+1 s</button>}<button onClick={()=>{addFood(world.current!,6,world.current!.otters[selected]);setData(structuredClone(world.current!))}}>＋ Food patch</button><button onClick={()=>{setSaved('');inviteVisitor(world.current!);setData(structuredClone(world.current!))}}>A curious neighbor</button><button onClick={()=>{addUrchins(world.current!);setData(structuredClone(world.current!))}}>＋ Urchins</button><button onClick={()=>change('speed',data.settings.speed===1?3:1)} aria-pressed={data.settings.speed===3}>{data.settings.speed===1?'1× time':'3× time'}</button><button className="otter-reset" onClick={reset}>Reset ↺</button></div>
   <div className="otter-sliders">
    <label>Current <b>{data.settings.current.toFixed(1)}</b><input aria-label="Current strength" type="range" min="0" max="2" step=".1" value={data.settings.current} onChange={e=>change('current',+e.target.value)}/><small>calm → stronger drift</small></label>
    <label>Direction <b>{data.settings.direction}°</b><input aria-label="Current direction" type="range" min="-180" max="180" step="15" value={data.settings.direction} onChange={e=>change('direction',+e.target.value)}/><small>one field, every swimmer</small></label>
    <label>Tide <b>{data.settings.tide.toFixed(1)}</b><input aria-label="Tide level" type="range" min="-.8" max="1.2" step=".1" value={data.settings.tide} onChange={e=>change('tide',+e.target.value)}/><small>low shore → deeper water</small></label>
    <label>Clam supply <b>{data.settings.food}</b><input aria-label="Clam supply" type="range" min="4" max="42" step="2" value={data.settings.food} onChange={e=>change('food',+e.target.value)}/><small>scarce → plentiful</small></label>
   </div>
  </section>
  <footer className="otter-footer"><p role="status">{saved||data.event}</p><div><span><b>{m.meals}</b> meals</span><span><b>{m.contests}</b> yielding events</span><span><b>{m.paired}</b> holding paws</span><span><b>{m.wakes}</b> sleepy interruptions</span><span><b>{m.kelp}%</b> kelp cover</span></div></footer>
 </main>
}
