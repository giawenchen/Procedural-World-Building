import HabitatWorkshop from './HabitatWorkshop'
import { defaultNativeHabitat, nativeRegions, nativeRegionForSpecies, type NativeHabitatConfig, type NativeRegion } from './nativeHabitat'
import { useEffect, useRef, useState } from 'react'
import BirthdayPostcard from './BirthdayPostcard'
import NorthAmericaMap from './NorthAmericaMap'
import { northAmericanInstitutions as birthdayInstitutions } from './birthdayData'
import { daylightHours, discoveries, months, readBirthdaySave, type BirthdaySave, type DiscoveryId } from './birthdayModel'
import { BirthdayBayScene } from './BirthdayBayScene'
import { downloadBirthdayCard, stickerUrl, registerDiscoveryArt } from './birthdayStickers'
import { institutionThumbnails } from './institutionArt'
import { HudIcon } from './BirthdayHudIcon'
import './BirthdayAtlas.css'
import { defaultBayEnvironment, deriveBayEnvironment, baySolarTime, type BayWeather } from './bayEnvironment'

const storageKey = 'fieldwork-birthday-sekiu-v1'
const names: Record<DiscoveryId, string> = { sekiu: 'Otter', crab: 'Crab', clam: 'Clam', urchin: 'Urchin', stone: 'Stone', kelp: 'Kelp' }
const observations: Record<DiscoveryId, string> = {
  sekiu: 'Born January 14, 2012, at Seattle Aquarium.', crab: 'A favorite meal, according to her caretaker.',
  clam: 'A meal hidden inside a shell.', urchin: 'A grazer in the kelp forest.',
  stone: 'Something small can be a useful tool.', kelp: 'A resting place that moves with the sea.',
}
type Page = 'atlas' | 'bay' | 'card'
type Panel = 'none' | 'inventory' | 'subject' | 'notebook' | 'water' | 'places' | 'map' | 'light' | 'habitat' | 'live'
function loadSaved() { try { return readBirthdaySave(localStorage.getItem(storageKey)) } catch { return readBirthdaySave(null) } }

export default function BirthdayAtlas() {
  const [page, setPage] = useState<Page>(new URLSearchParams(location.search).has('bay') ? 'bay' : 'atlas')
  const [month, setMonth] = useState(1), [selected, setSelected] = useState('seattle-aquarium')
  const [save, setSave] = useState<BirthdaySave>(loadSaved), [status, setStatus] = useState('')
  const [focus, setFocus] = useState<DiscoveryId>('sekiu'), [behavior, setBehavior] = useState('Floating beside you')
  const [paused, setPaused] = useState(false), [tide, setTide] = useState(0), [current, setCurrent] = useState(.45)
  const [busy, setBusy] = useState(false), [failure, setFailure] = useState(false)
  const [view, setView] = useState<'follow' | 'coast' | 'underwater' | 'overview'>('coast')
  const [environment, setEnvironment] = useState({ ...defaultBayEnvironment, month:1, hour:12 })
  const [world,setWorld]=useState<NativeHabitatConfig>({...defaultNativeHabitat})
  const [experimentBusy,setExperimentBusy]=useState(false)
  const [bayVisited,setBayVisited]=useState(new URLSearchParams(location.search).has('bay'))
  const [ecology, setEcology] = useState({turbidity:.15,population:3,currentDirection:0,speed:1,overlay:'none' as 'none'|'light'|'food'|'flow'})
  const atmosphere = deriveBayEnvironment(environment)
  const [panel, setPanel] = useState<Panel>('none')
  const [discoveryArt, setDiscoveryArt] = useState<Partial<Record<DiscoveryId, string>>>({})
  const [placeArt, setPlaceArt] = useState<Record<string, string>>({})
  const bayHost = useRef<HTMLDivElement>(null), bay = useRef<BirthdayBayScene | null>(null)
  const chosen = birthdayInstitutions.find(p => p.id === selected)!
  const nativeAnimal=chosen.animals.find(a=>nativeRegionForSpecies(a.species))
  const chosenRegion=nativeAnimal?nativeRegionForSpecies(nativeAnimal.species):null
  const lit = birthdayInstitutions.filter(p => p.animals.some(a => a.month === month))
  const fact = discoveries.find(d => d.id === focus)!, memory = save.memories.find(m => m.id === focus)
  const art = (id: DiscoveryId) => discoveryArt[id] || stickerUrl(id)
  const season = month === 12 || month < 3 ? 'Winter' : month < 6 ? 'Spring' : month < 9 ? 'Summer' : 'Autumn'

  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      try { setPlaceArt(institutionThumbnails(birthdayInstitutions.map(p => p.id))) } catch { /* Names remain usable without WebGL thumbnails. */ }
    })
    return () => cancelAnimationFrame(timer)
  }, [])
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(save)) }
    catch { setStatus('This draft could not be saved. Download your card before leaving.') }
  }, [save])
  useEffect(() => {
    if (!bayVisited || !bayHost.current) return
    let scene: BirthdayBayScene
    try {
      scene = new BirthdayBayScene(bayHost.current, id => {
        setFocus(id); setView('follow'); setPanel('subject'); setStatus('')
      }, setBehavior, pictures => { registerDiscoveryArt(pictures); setDiscoveryArt(pictures) },world)
      bay.current = scene; setFailure(false)
    } catch { setFailure(true); return }
    return () => { scene.dispose(); bay.current = null }
  }, [bayVisited,world])
  useEffect(() => {
    if (bay.current) Object.assign(bay.current, { tide, current, paused:paused||page!=='bay', active:page==='bay', environment, ecology })
  }, [page, bayVisited, world, tide, current, paused, environment, ecology])
  useEffect(() => {
    if (!bay.current) return
    bay.current.setView(view)
    if (view === 'follow') bay.current.focus(focus)
  }, [bayVisited, world, view, focus])
  useEffect(() => {
    if (panel === 'none' || experimentBusy) return
    function close(event: KeyboardEvent) { if (event.key === 'Escape') setPanel('none') }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [panel,experimentBusy])


  function go(next: Page) {
    if(next==='bay'){setBayVisited(true);setEnvironment(v=>({...v,month,latitude:nativeRegions[world.region].latitude}))}
    setPage(next);setPanel('none');setStatus('')
  }
  function enterHabitat(region:NativeRegion){
    if(region!==world.region){setWorld(v=>({...v,region}));setPaused(false)}
    setEnvironment(v=>({...v,month,latitude:nativeRegions[region].latitude}));setBayVisited(true);setPage('bay');setPanel('habitat')
  }
  function toggle(next: Panel) { setPanel(p => p === next ? 'none' : next) }
  function selectDiscovery(id: DiscoveryId) {
    setView('follow'); setFocus(id); bay.current?.focus(id); setPanel('subject'); setStatus('')
  }
  function photograph() {
    const shot = bay.current?.capture()
    if (!shot) { setStatus('Bring your subject into the frame, then try again.'); return }
    setSave(s => {
      const old = s.memories.find(m => m.id === shot.id)
      return { ...s, memories: [...s.memories.filter(m => m.id !== shot.id), { ...shot, note: old?.note || '', habitat:{region:nativeRegions[world.region].name,seed:world.seed,exposure:world.exposure,month:environment.month,hour:environment.hour} }] }
    })
    setStatus(`${names[shot.id]} — saved to your notebook.`)
  }
  function updateNote(note: string) { setSave(s => ({ ...s, memories: s.memories.map(m => m.id === focus ? { ...m, note } : m) })) }
  async function exportCard() {
    setBusy(true)
    try { await downloadBirthdayCard(save); setStatus('Your card is ready to keep.') }
    catch { setStatus('The download could not finish. Your draft is still here.') }
    finally { setBusy(false) }
  }

  return <main className={`birthday-app birthday-${page} ${panel !== 'none' ? 'has-panel' : ''}`}>
    <header className="game-hud-header" inert={experimentBusy}>
      <div className="game-status-strip">
        {page === 'bay' ? <button className="game-day-medallion" aria-label="Light and weather" title="Light and weather" aria-expanded={panel === 'light'} onClick={() => toggle('light')}><HudIcon name={atmosphere.elevation < 0 ? 'moon' : 'sun'} /></button> : <a className="game-day-medallion" href="?workspace=living&spin=0" aria-label="Back to Fieldwork" title="Back to Fieldwork"><HudIcon name="atlas" /></a>}
        <div className="game-place-title"><h1>{page === 'atlas' ? 'Birthday atlas' : page === 'bay' ? nativeRegions[world.region].name : 'For Sekiu'}</h1><small>{page === 'atlas' ? `${months[month - 1]} · ${season}` : page === 'bay' ? `${months[environment.month-1].slice(0,3)} · ${baySolarTime(environment.hour)} solar` : 'Seattle · January 14'}</small></div>
        {page === 'bay' && <div className="game-transport"><button className="hud-tool" aria-label={paused ? 'Resume' : 'Pause'} data-tip={paused ? 'Resume' : 'Pause'} onClick={() => setPaused(!paused)}><HudIcon name={paused ? 'play' : 'pause'} /></button><button className="hud-tool" aria-label="Replay observation" data-tip="Replay" onClick={() => { setPaused(false); bay.current?.restart() }}><HudIcon name="replay" /></button></div>}
        <span className="game-memory-count" title="Photographs in your notebook"><HudIcon name="camera" /><b>{save.memories.length}</b><small>/ 6</small></span>
      </div>
      <nav className="game-journey-nav" aria-label="Birthday journey">{(['atlas', 'bay', 'card'] as const).map(p => <button key={p} aria-label={p === 'card' ? 'Postcard' : p === 'bay' ? 'Bay' : 'Atlas'} aria-current={page === p ? 'page' : undefined} disabled={experimentBusy||(p === 'card' && !save.memories.length&&!save.comparison)} title={p === 'card' && !save.memories.length&&!save.comparison ? 'Take a photograph in the bay first' : undefined} onClick={() => go(p)}><HudIcon name={p === 'card' ? 'card' : p === 'bay' ? 'otter' : 'atlas'} /><span>{p === 'card' ? 'Postcard' : p === 'bay' ? 'Bay' : 'Atlas'}</span></button>)}</nav>
    </header>

    {bayVisited && <div ref={bayHost} inert={experimentBusy} className="birthday-bay-canvas" style={{display:page==='bay'?'block':'none'}} />}
    {bayVisited&&<HabitatWorkshop visible={page==='bay'&&panel==='habitat'} scene={bay} settings={{world,ecology,environment,tide,current}} lock={setExperimentBusy} pause={setPaused} close={()=>setPanel('none')} apply={next=>{if(next.world!==world)setWorld(next.world);setEcology(next.ecology);setEnvironment(next.environment);setTide(next.tide);setCurrent(next.current)}} onCard={card=>{setSave(s=>({...s,comparison:card}));go('card')}}/>}
    {page === 'atlas' ? <>
      <div className="birthday-globe-wrap"><NorthAmericaMap month={month} selected={selected} onSelect={id => { setSelected(id); setPanel('subject') }} /></div>
      <div className="atlas-caption"><span>North America</span><small>{lit.length} birthday {lit.length === 1 ? 'light' : 'lights'}</small></div>
      {panel === 'subject' && <aside className="game-inspector institution-inspector" aria-label="Selected aquarium">
        <button className="panel-close" aria-label="Close aquarium details" onClick={() => setPanel('none')}><HudIcon name="close" /></button>
        <div className="game-item-heading"><div className="game-model-preview"><img src={placeArt[chosen.id]} alt="" /></div><small>{chosen.city}</small><h2>{chosen.name}</h2></div>
        <div className="game-item-body">{selected==='seattle-aquarium'&&<button className="game-text-action" onClick={()=>setPanel('live')}><HudIcon name="live" />Watch the aquarium</button>}<div className="birthday-animal-list">{chosen.animals.map(a => <div className={`birthday-animal ${a.month === month ? 'active' : ''}`} key={a.name}><div><b>{a.name}</b><small>{a.species}</small></div><a href={a.source} target="_blank" rel="noreferrer">{a.month ? `${months[a.month - 1].slice(0, 3)}${a.day ? ' ' + a.day : ''}` : 'Unconfirmed'}</a>{(a.note || a.dateKind !== 'born') && <details><summary>Date notes</summary><p>{a.dateKind === 'celebrated' ? 'Celebration date. ' : a.dateKind === 'estimated' ? 'Estimated date. ' : ''}{a.note}</p></details>}</div>)}</div>
        {chosenRegion ? <><p className="game-quiet">{nativeAnimal?.name} · {nativeRegions[chosenRegion].species}</p><button className="game-action" onClick={() => enterHabitat(chosenRegion)}>Explore native habitat <HudIcon name="arrow" /></button><small className="habitat-origin">{nativeRegions[chosenRegion].name} · illustrative wild coast</small></> : <><p className="game-quiet">This habitat is not open yet.</p><button className="game-text-action" onClick={() => { setSelected('seattle-aquarium'); setMonth(1) }}>Visit Seattle Aquarium</button></>}
        </div>
      </aside>}
      {panel === 'places' && <section className="game-inventory atlas-inventory" aria-label="Places"><div className="game-panel-title"><h2>Places</h2><button className="panel-close" aria-label="Close places" onClick={() => setPanel('none')}><HudIcon name="close" /></button></div><div className="institution-inventory-grid">{birthdayInstitutions.map(p => <button key={p.id} aria-pressed={selected === p.id} onClick={() => { setSelected(p.id); setPanel('subject') }}><img src={placeArt[p.id]} alt="" /><b>{p.name}</b><small>{p.city}</small>{p.animals.some(a => a.month === month) && <i aria-label="Birthday this month" />}</button>)}</div></section>}
      {panel === 'map' && <section className="game-inventory map-notes"><div className="game-panel-title"><h2>Through the seasons</h2><button className="panel-close" aria-label="Close map notes" onClick={() => setPanel('none')}><HudIcon name="close" /></button></div><p>Change the month to see the northern snowline and woodland colors shift.</p><dl><div><dt>Month</dt><dd>{months[month - 1]}</dd></div><div><dt>Daylight at 75° N</dt><dd>{daylightHours(75, month).toFixed(1)} hours</dd></div></dl><details><summary>About this map</summary><p>Latitude, illustrative elevation and month drive snow cover. Regional climate fields choose forest, prairie, desert and tropical planting. Relief and biome boundaries are stylized approximations, not live climate data. Coastline: Natural Earth.</p><p>These {birthdayInstitutions.length} researched institutions are a curated collection. Pins locate institutions, not individual animals.</p></details></section>}
      <div className="game-dock atlas-dock"><div className="game-dock-tabs"><button aria-pressed={panel === 'places'} onClick={() => toggle('places')}><HudIcon name="atlas" /><span>Places</span></button><button aria-pressed={panel === 'map'} onClick={() => toggle('map')}><HudIcon name="sun" /><span>Seasons</span></button></div><div className="month-tray" aria-label="Birthday month">{months.map((m, i) => <button key={m} aria-label={m} aria-pressed={month === i + 1} onClick={() => setMonth(i + 1)}><span>{m.slice(0, 3)}</span><i className={birthdayInstitutions.some(p => p.animals.some(a => a.month === i + 1)) ? 'has-birthday' : ''} /></button>)}</div></div>
      <p className="game-scene-hint">Drag to explore · scroll to zoom</p>
    </> : page === 'bay' ? <>
      {failure && <p className="birthday-render-error">The bay could not start. Please reload with WebGL enabled.</p>}
      <div className="game-view-rail" inert={experimentBusy} aria-label="Bay viewpoints">{(['overview', 'coast', 'follow', 'underwater'] as const).map(v => <button key={v} className="hud-tool" aria-label={v === 'overview' ? 'Bay overview' : v === 'follow' ? 'Follow the otter' : v === 'coast' ? 'Coast view' : 'Dive underwater'} aria-pressed={view === v} data-tip={v === 'overview' ? 'Overview' : v === 'follow' ? 'Follow' : v === 'coast' ? 'Coast' : 'Dive'} onClick={() => { bay.current?.setView(v);setView(v); setFocus('sekiu') }}><HudIcon name={v === 'overview' ? 'atlas' : v === 'follow' ? 'otter' : v === 'coast' ? 'coast' : 'dive'} /></button>)}{world.region==='north-pacific' && <button className="hud-tool" aria-label="Seattle Aquarium live camera" data-tip="Seattle live cam" onClick={()=>setPanel('live')}><HudIcon name="live" /></button>}</div>
      {(panel === 'subject' || panel === 'inventory') && <section className="game-discovery-menu" aria-label="Bay field kit">
        <aside className="game-inspector" aria-label="Selected discovery">
          <div className="game-item-heading"><h2>{focus === 'sekiu' ? 'A wild sea otter' : names[focus]}</h2><div className="game-model-preview"><img src={art(focus)} alt="" /></div></div>
          <div className="game-item-body"><button className="game-action" onClick={photograph}><HudIcon name="camera" />{memory ? 'Retake photo' : 'Photograph'}</button><p className="item-observation">{focus === 'sekiu' ? 'A fictional wild companion. Meet the real Sekiu through Seattle Aquarium.' : observations[focus]}</p><details className="game-fact"><summary>Field notes</summary><p>{fact.fact}</p><a href={fact.source} target="_blank" rel="noreferrer">Source ↗</a></details>{memory && <button className="game-text-action" onClick={() => setPanel('notebook')}><HudIcon name="book" />Write a note</button>}</div>
        </aside>
        <div className="game-discovery-inventory">
          <header className="game-kit-heading"><h2>From the bay</h2><span>{save.memories.length} / 6</span><button className="panel-close" aria-label="Close discovery" onClick={() => setPanel('none')}><HudIcon name="close" /></button></header>
          <div className="game-kit-categories"><span><HudIcon name="otter" />Discoveries</span><button data-tip="Notebook" aria-label="Open field notebook" onClick={() => setPanel('notebook')}><HudIcon name="book" /></button><button data-tip="Water" aria-label="Open water controls" onClick={() => setPanel('water')}><HudIcon name="water" /></button></div>
          <div className="game-discovery-grid" aria-label="Discovery inventory">{discoveries.map(d => <button key={d.id} aria-label={`Inspect ${names[d.id]}`} aria-pressed={focus === d.id} onClick={() => selectDiscovery(d.id)}><img src={art(d.id)} alt="" /><span>{names[d.id]}</span>{save.memories.some(m => m.id === d.id) && <i className="inventory-collected" aria-label="Photographed"><HudIcon name="check" /></i>}</button>)}</div>
        </div>
      </section>}
      {panel === 'notebook' && <section className="game-inventory field-notebook" aria-label="Field notebook"><div className="game-panel-title"><h2>From the bay</h2><span>{save.memories.length} / 6</span><button className="panel-close" aria-label="Close notebook" onClick={() => setPanel('none')}><HudIcon name="close" /></button></div>{save.memories.length ? <><div className="notebook-photos">{save.memories.map(m => <button key={m.id} aria-label={`Note for ${names[m.id]}`} aria-pressed={focus === m.id} onClick={() => setFocus(m.id)}><img src={m.photo} alt={names[m.id]} /><span>{names[m.id]}</span></button>)}</div>{memory ? <div className="notebook-entry"><img src={memory.photo} alt={`Your photograph of ${names[focus]}`} /><label htmlFor="birthday-note">What will you remember?</label><textarea id="birthday-note" value={memory.note} maxLength={180} placeholder="A small observation…" onChange={e => updateNote(e.target.value)} /><small>{memory.note.length}/180 · saved on this device</small></div> : <p className="notebook-empty">Choose one of your photographs.</p>}<button className="game-action" onClick={() => go('card')}>Make a birthday card <HudIcon name="arrow" /></button></> : <div className="notebook-empty"><img src={art('sekiu')} alt="" /><p>A photograph is a good beginning.</p><button className="game-text-action" onClick={() => { setPanel('none'); setView('follow'); setFocus('sekiu') }}>Find the otter <HudIcon name="arrow" /></button></div>}</section>}
      {panel === 'light' && <section className="game-inventory water-controls light-controls" aria-label="Light and weather controls">
        <div className="game-panel-title"><h2>Light & weather</h2><button className="panel-close" aria-label="Close light controls" onClick={() => setPanel('none')}><HudIcon name="close" /></button></div>
        <div className="bay-weather-choices" aria-label="Season presets">{([{name:'Spring',month:4},{name:'Summer',month:7},{name:'Autumn',month:10},{name:'Winter',month:1}] as const).map(s=><button key={s.name} aria-pressed={environment.month===s.month} onClick={()=>{setMonth(s.month);setEnvironment(v=>({...v,month:s.month,weather:s.month===1?'snow':'clear'}))}}>{s.name}</button>)}</div>
        <button className="game-text-action" onClick={()=>{bay.current?.inspectShore();setPanel('none')}}>Look toward the woodland <HudIcon name="arrow" /></button>
        <label htmlFor="bay-hour">Solar time <output>{baySolarTime(environment.hour)}</output></label>
        <input id="bay-hour" type="range" min="0" max="24" step=".25" value={environment.hour} onChange={e => setEnvironment(v => ({...v,hour:Number(e.target.value)}))} />
        <label htmlFor="bay-month">Month <output>{months[environment.month-1]}</output></label>
        <input id="bay-month" type="range" min="1" max="12" step="1" value={environment.month} onChange={e => {setMonth(Number(e.target.value));setEnvironment(v => ({...v,month:Number(e.target.value)}))}} />
        <div className="bay-weather-choices" aria-label="Weather scenario">{(['clear','mist','after-rain','snow'] as BayWeather[]).map(w => <button key={w} aria-pressed={environment.weather===w} onClick={() => {if(w==='snow'&&environment.month>2&&environment.month<12)setMonth(1);setEnvironment(v => ({...v,weather:w,...(w==='snow'&&v.month>2&&v.month<12?{month:1}:{})}))}}>{w==='snow'?'Winter snow':w==='after-rain'?'After rain':w==='mist'?'Sea mist':'Clear'}</button>)}</div>
        <label htmlFor="bay-wind">Wind <output>{environment.wind.toFixed(1)}</output></label>
        <input id="bay-wind" type="range" min="0" max="1.5" step=".1" value={environment.wind} onChange={e => setEnvironment(v => ({...v,wind:Number(e.target.value)}))} />
        <p className="bay-light-reading">{atmosphere.dayLength.toFixed(1)} h daylight · sun {atmosphere.elevation.toFixed(0)}°</p>
        <details><summary>Behind the light</summary><p>An illustrative coast at {nativeRegions[world.region].latitude}° N. Solar time is not Seattle clock time. Month changes the sun’s path, meadow and deciduous foliage; conifers stay evergreen. Winter snow coats exposed land and branches while the tidal rim stays wet. Weather scenarios set cloud cover, humidity and surface wetness. Wind moves foliage and surface ripples; Current moves kelp. This is an illustrative habitat, not live weather or a prediction of Sekiu’s behavior.</p><p>{atmosphere.temperature.toFixed(0)}°C · {atmosphere.humidity}% relative humidity · dew point {atmosphere.dewPoint.toFixed(0)}°C. Air mist and underwater visibility are separate.</p></details>
      </section>}
      {panel === 'water' && <section className="game-inventory water-controls" aria-label="Water controls"><div className="game-panel-title"><h2>The water</h2><button className="panel-close" aria-label="Close water controls" onClick={() => setPanel('none')}><HudIcon name="close" /></button></div><label htmlFor="bay-current">Current <output>{current.toFixed(2)}</output></label><input id="bay-current" aria-label="Bay current" type="range" min="0" max="1.5" step=".05" value={current} onChange={e => setCurrent(Number(e.target.value))} /><div className="range-ends"><span>Still</span><span>Flowing</span></div><label htmlFor="bay-tide">Tide <output>{tide.toFixed(1)}</output></label><input id="bay-tide" aria-label="Bay tide" type="range" min="-.4" max=".5" step=".1" value={tide} onChange={e => setTide(Number(e.target.value))} /><div className="range-ends"><span>Low</span><span>High</span></div><p>Watch the waterline and the kelp.</p><details><summary>About this bay</summary><p>An imagined {nativeRegions[world.region].name.toLowerCase()}, not an enclosure or a survey of a real cove. Depth increases away from shore: eelgrass near the bank, kelp in the mid shelf, and stylized sponges, soft branching forms, jellies and fish farther down. Those accents follow the art reference; they are not a claim that tropical coral grows here. Current drives kelp sway and gentle drift; tide changes water height. Foraging responds to local food and energy in an educational model, not a prediction of Sekiu’s behavior. Companions are fictional. Photographs identify known scene objects and stay on this device.</p></details></section>}
      <div className="game-dock bay-dock" inert={experimentBusy}>{focus === 'sekiu' && panel === 'none' && <p className="game-behavior">{behavior}</p>}<div className="game-dock-tabs"><button aria-label="Explore objects" aria-pressed={panel === 'inventory' || panel === 'subject'} onClick={() => setPanel(p => p === 'inventory' || p === 'subject' ? 'none' : 'inventory')}><HudIcon name="otter" /><span>Explore</span></button><button aria-pressed={panel === 'notebook'} onClick={() => toggle('notebook')}><HudIcon name="book" /><span>Notebook</span></button><button aria-pressed={panel === 'water'} onClick={() => toggle('water')}><HudIcon name="water" /><span>Water</span></button><button aria-pressed={panel === 'habitat'} onClick={() => toggle('habitat')}><HudIcon name="coast" /><span>Habitat</span></button></div><div className="game-object-tray" aria-label="Bay discoveries">{discoveries.map(d => <button className="game-object-slot" key={d.id} aria-label={`Look at ${d.name}`} aria-pressed={focus === d.id} data-tip={names[d.id]} onClick={() => selectDiscovery(d.id)}><img src={art(d.id)} alt="" />{save.memories.some(m => m.id === d.id) && <i className="collected-mark" aria-label="Photographed"><HudIcon name="check" /></i>}</button>)}<div className="shutter-divider" /><button className="game-shutter" aria-label="Take a photograph" data-tip="Photograph" onClick={photograph}><HudIcon name="camera" /></button></div></div>
      <p className="game-scene-hint">Drag to look · arrow keys to move</p>
    </> : <section className="birthday-card-layout">
      <div className="postcard-backdrop" style={{ backgroundImage: `url(${save.memories[0]?.photo || ''})` }} aria-hidden="true" />
      <BirthdayPostcard save={save} />
      <div className="postcard-toolbar">
        <details className="postcard-editor">
          <summary><HudIcon name="book" /><span>Your message</span></summary>
          <div className="postcard-edit-panel">
            <label htmlFor="birthday-wish">A wish for Sekiu</label>
            <textarea id="birthday-wish" maxLength={600} value={save.wish} onChange={e => setSave(s => ({ ...s, wish: e.target.value }))} />
            <button className="game-text-action" onClick={() => setSave(s => ({ ...s, wish: `Happy birthday, Sekiu!\n${s.memories.map(m => discoveries.find(d => d.id === m.id)!.wish).join(' ')}` }))}>Use my discoveries</button>
          </div>
        </details>
        <label className="postcard-portrait-toggle"><input type="checkbox" checked={save.includePortrait} onChange={e => setSave(s => ({ ...s, includePortrait: e.target.checked }))} /><HudIcon name="camera" /><span>Sekiu’s photo</span></label>
        <button className="postcard-save" onClick={exportCard} disabled={busy || (!save.memories.length&&!save.comparison)}><HudIcon name="card" />{busy ? 'Preparing…' : 'Save postcard'}</button>
      </div>
      <p className="postcard-caption">A keepsake from your visit · saved to your device</p>
    </section>}
    {panel==='live' && <section className="game-inventory live-observation" aria-label="Seattle Aquarium live observation"><div className="game-panel-title"><h2>Seattle Aquarium · Sea otter cam</h2><button className="panel-close" aria-label="Close live observation" onClick={()=>setPanel('none')}><HudIcon name="close" /></button></div><iframe title="Official Seattle Aquarium sea otter camera" src="https://www.youtube.com/embed/NqOmHpwMUxs" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><p>Real aquarium observation. Explore a separate wild habitat for the species.</p><button className="game-action" onClick={()=>enterHabitat('north-pacific')}>Explore the northern sea otter’s coast <HudIcon name="arrow" /></button><a className="game-text-action" href="https://www.seattleaquarium.org/animals/live-cams/" target="_blank" rel="noreferrer">Stream unavailable? Open the official camera ↗</a></section>}
    {status && <div className="birthday-toast" role="status"><span>{status}</span><button aria-label="Dismiss message" onClick={() => setStatus('')}><HudIcon name="close" /></button></div>}
  </main>
}
