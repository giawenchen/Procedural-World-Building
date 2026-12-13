import { BirthdayBayScene } from './BirthdayBayScene'

const root=document.querySelector<HTMLDivElement>('#review')!
root.innerHTML=`<style>body{margin:0;background:#273b3c;color:#fff4df;font:14px system-ui}header{display:flex;gap:10px;padding:12px;align-items:center;justify-content:center;flex-wrap:wrap}button{background:#52675b;border:1px solid #acb9a3;color:#fff8e5;padding:9px 16px;border-radius:4px;cursor:pointer}button[aria-pressed=true]{background:#b68b56}#stage{position:relative;width:min(100vw,1440px);height:min(62.5vw,900px);margin:auto}#stage>button{display:none}p{text-align:center}</style><header><span>Bay shore</span><button data-month="4">Spring</button><button data-month="7">Summer</button><button data-month="10">Autumn</button><button data-month="1">Winter</button><button id="snow">Snowfall</button><button id="motion">Play wind & leaves</button><button id="save">Save this view</button><button id="record">Record 8 seconds</button><button id="before">Save before</button></header><div id="stage"></div><p id="status">Loading the actual bay…</p>`
const scene=new BirthdayBayScene(document.querySelector<HTMLDivElement>('#stage')!,()=>{},()=>{})
scene.renderer.setPixelRatio(1);scene.paused=true
await scene.readyForReview()
let season='summer'
const status=document.querySelector('#status')!
const update=(month:number)=>{
 scene.environment.month=month;scene.environment.hour=13;scene.environment.weather='clear';scene.environment.wind=.55
 season=month===4?'spring':month===7?'summer':month===10?'autumn':'winter'
 scene.inspectShore()
 document.querySelectorAll<HTMLButtonElement>('[data-month]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.month)===month)))
 status.textContent=`${season} · same terrain, seed, camera and solar time`
}
document.querySelectorAll<HTMLButtonElement>('[data-month]').forEach(b=>b.addEventListener('click',()=>update(Number(b.dataset.month))))
document.querySelector('#snow')!.addEventListener('click',()=>{update(1);scene.environment.weather='snow';season='snow';status.textContent='Winter snowfall · illustrative accumulation on dry ground and branches'})
document.querySelector('#motion')!.addEventListener('click',e=>{scene.paused=!scene.paused;(e.target as HTMLElement).textContent=scene.paused?'Play wind & leaves':'Pause wind & leaves'})
async function save(before=false){
 const name=`shore-season-${before?'before':season}.jpg`
 const blob=await new Promise<Blob|null>(resolve=>scene.renderer.domElement.toBlob(resolve,'image/jpeg',.95))
 if(!blob)return
 const response=await fetch(`/__motion-review?name=${name}`,{method:'POST',body:blob})
 status.textContent=response.ok?`Saved ${name} · actual renderer`:'Could not save view'
}
document.querySelector('#save')!.addEventListener('click',()=>void save())
document.querySelector('#before')!.addEventListener('click',()=>void save(true))
document.querySelector('#record')!.addEventListener('click',()=>{
 const button=document.querySelector<HTMLButtonElement>('#record')!;button.disabled=true
 const wasPaused=scene.paused;scene.paused=false
 const stream=scene.renderer.domElement.captureStream(30),chunks:BlobPart[]=[]
 const recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:5000000})
 status.textContent='Recording actual wind and seasonal motion…'
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 recorder.onstop=async()=>{
  scene.paused=wasPaused;stream.getTracks().forEach(track=>track.stop())
  const response=await fetch('/__motion-review?name=shore-autumn-motion.webm',{method:'POST',body:new Blob(chunks,{type:'video/webm'})})
  status.textContent=response.ok?'Saved eight seconds of actual seasonal motion':'Recording could not be saved';button.disabled=false
 }
 recorder.start();setTimeout(()=>recorder.stop(),8000)
})
update(7)
window.addEventListener('pagehide',()=>scene.dispose())
