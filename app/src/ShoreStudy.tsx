import {useEffect,useRef,useState} from 'react'
import {ShoreStudyScene} from './ShoreStudyScene'
import type {ShoreSeason} from './shoreStudyModel'
import './ShoreStudy.css'
export default function ShoreStudy(){
 const host=useRef<HTMLDivElement>(null),scene=useRef<ShoreStudyScene|null>(null)
 const [season,setSeason]=useState<ShoreSeason>('autumn'),[wind,setWind]=useState(.45),[tide,setTide]=useState(0),[paused,setPaused]=useState(false),[view,setView]=useState<'shore'|'otter'>('shore'),[ready,setReady]=useState(false),[error,setError]=useState('')
 useEffect(()=>{if(!host.current)return;let active=true;let s:ShoreStudyScene;try{s=new ShoreStudyScene(host.current);scene.current=s;s.ready.then(()=>{if(active)setReady(true)}).catch(()=>{if(active)setError('The otter could not load. Please reload.')})}catch{queueMicrotask(()=>{if(active)setError('This study needs WebGL. Please try another browser.')});return()=>{active=false}}return()=>{active=false;scene.current=null;s.dispose()}},[])
 useEffect(()=>{scene.current?.setSeason(season)},[season])
 useEffect(()=>{if(scene.current){scene.current.wind=wind;scene.current.tide=tide;scene.current.paused=paused;scene.current.setView(view)}},[wind,tide,paused,view])
 return <main className="shore-study"><header><a href="?birthdays=1&bay=1">← Birthday atlas</a><span>FIELDWORK / SHORE STUDY 01</span><button onClick={()=>{scene.current?.reset();setView('shore')}}>Reset the same shore</button></header>
 <div className="shore-stage" ref={host} aria-label="A procedural coastal woodland with Sekiu floating in the foreground"/>
 <div className="shore-title"><p>A SMALL WORLD, CLOSELY OBSERVED</p><h1>Where the forest<br/>meets the tide.</h1><span>One coast. Four seasons. A little company.</span></div>
 <div className="shore-view"><button aria-pressed={view==='shore'} onClick={()=>setView('shore')}>The shore</button><button aria-pressed={view==='otter'} onClick={()=>setView('otter')}>Beside Sekiu</button><button onClick={()=>setPaused(!paused)}>{paused?'Resume':'Pause'}</button></div>
 {(!ready||error)&&<div className="shore-loading" role="status">{error||'Opening the shore…'}</div>}
 <section className="shore-controls" aria-label="World conditions"><div className="shore-seasons">{(['spring','summer','autumn','winter'] as const).map(s=><button key={s} aria-pressed={season===s} onClick={()=>setSeason(s)}>{s}</button>)}</div><label>Wind <output>{wind.toFixed(2)}</output><input aria-label="Wind strength" type="range" min="0" max="1.5" step=".05" value={wind} onChange={e=>setWind(+e.target.value)}/></label><label>Tide <output>{tide>0?'+':''}{tide.toFixed(2)} m</output><input aria-label="Tide height" type="range" min="-.35" max=".45" step=".05" value={tide} onChange={e=>setTide(+e.target.value)}/></label></section>
 <footer><span>Drag to look · Scroll to move closer</span><details><summary>What connects this world?</summary><p>A seeded height field defines the coast. Elevation and slope select plant habitats. Branching rules build each tree. One wind field bends grass and leaves, wrinkles the water and slowly drifts Sekiu. Tide moves the shoreline and her floating height. Season changes foliage density, grass colour and sunlight. This is an illustrative habitat, not Seattle Aquarium’s enclosure or live weather.</p><p>Seed 1729 · Identical seed, identical plant placement. This small study deliberately focuses on habitat, vegetation, water and lighting; it does not add an ecological food-web simulation.</p></details></footer>
 </main>
}
