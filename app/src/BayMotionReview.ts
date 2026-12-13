import { BirthdayBayScene } from './BirthdayBayScene'
// Development-only review of the actual bay renderer and live decision loop.
const root=document.querySelector<HTMLDivElement>('#review')!
root.innerHTML=`<style>body{margin:0;background:#173b41;color:#f5edd8;font:14px system-ui}#stage{position:relative;width:min(100vw,1280px);height:min(56.25vw,720px);margin:auto}#stage>button{display:none}header{padding:10px;display:flex;gap:10px;align-items:center;justify-content:center}button,a{border:1px solid #b8d3ce;background:#355e63;color:#fff5dc;padding:8px 12px;border-radius:4px}video{display:block;width:min(100%,1000px);margin:12px auto}[hidden]{display:none!important}p{text-align:center;margin:7px}#frames{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#reading{font:12px monospace;text-align:center;white-space:pre-wrap}</style><header><button id="record" disabled>Run and record full cycle</button><button id="replay">Reset review</button><button id="pause">Pause / resume</button><button id="reef">Reef · noon</button><button id="late">Reef · late light</button><span id="status">Loading…</span></header><div id="stage"></div><p id="behavior"></p><p id="reading"></p><p><a id="download" hidden>Download actual recording</a> <a id="report" hidden>Download contact log</a></p><div id="frames"></div><video id="playback" controls playsinline hidden></video>`
const status=document.querySelector<HTMLSpanElement>('#status')!,record=document.querySelector<HTMLButtonElement>('#record')!
const scene=new BirthdayBayScene(document.querySelector<HTMLDivElement>('#stage')!,()=>{},s=>{document.querySelector('#behavior')!.textContent=s})
scene.renderer.setPixelRatio(1);scene.paused=true
await scene.readyForReview();scene.startContactReview();record.disabled=false;status.textContent='One reef · one otter · actual live cycle'
let recording=false,media:MediaRecorder|undefined,stream:MediaStream|undefined
const urls:string[]=[]
const save=async(blob:Blob,name:string)=>{
 if(!import.meta.env.DEV)return
 const response=await fetch(`/__motion-review?name=${encodeURIComponent(name)}`,{method:'POST',body:blob})
 if(!response.ok)throw new Error(`Could not save ${name}`)
}
const download=(blob:Blob,name:string,link:HTMLAnchorElement)=>{const url=URL.createObjectURL(blob);urls.push(url);link.href=url;link.download=name;link.hidden=false;return url}
document.querySelector('#replay')!.addEventListener('click',()=>{if(!recording){scene.startContactReview();status.textContent='Review reset and paused'}})
document.querySelector('#pause')!.addEventListener('click',()=>{if(!recording)scene.paused=!scene.paused})
document.querySelector('#reef')!.addEventListener('click',()=>{if(!recording){scene.paused=true;scene.environment.month=1;scene.environment.hour=12;scene.inspectHabitat('reef')}})
document.querySelector('#late')!.addEventListener('click',()=>{if(!recording){scene.paused=true;scene.environment.month=1;scene.environment.hour=15;scene.inspectHabitat('reef')}})
record.addEventListener('click',()=>{
 if(recording)return
 scene.startContactReview();scene.paused=false;recording=true;record.disabled=true
 document.querySelector('#frames')!.replaceChildren()
 const canvas=scene.renderer.domElement;stream=canvas.captureStream(30)
 const mimeType=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))
 media=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:7_000_000})
 const chunks:BlobPart[]=[],readings:ReturnType<typeof scene.reviewReading>[]=[],seen=new Set<string>();const start=performance.now()
 let phase='',phaseAt=0
 media.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 const timer=window.setInterval(()=>{
  const r=scene.reviewReading();readings.push(r)
  status.textContent=`Actual cycle · ${r.phase} · ${r.seconds.toFixed(1)} s`
  document.querySelector('#reading')!.textContent=JSON.stringify(r)
  const stamp=r.phase==='eat'?r.handling??r.phase:r.phase
  if(stamp!==phase){phase=stamp;phaseAt=r.seconds}
  const key=r.phase==='eat'?r.handling??'eat':r.phase==='surface'?'ascent':r.phase
  if(r.seconds-phaseAt>.55&&!seen.has(key)){
   seen.add(key);canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.textContent=key;download(blob,`reef-tool-${key}.jpg`,a);document.querySelector('#frames')!.append(a);void save(blob,`reef-tool-${key}.jpg`).catch(console.error)},'image/jpeg',.93)
  }
  if((r.complete||performance.now()-start>150000)&&media?.state==='recording')media.stop()
 },100)
 media.onstop=async()=>{
  clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());scene.paused=true;recording=false;record.disabled=false
  const videoBlob=new Blob(chunks,{type:media!.mimeType})
  const url=download(videoBlob,'reef-tool-cycle.webm',document.querySelector<HTMLAnchorElement>('#download')!)
  const video=document.querySelector<HTMLVideoElement>('#playback')!;video.src=url;video.hidden=false
  const logBlob=new Blob([JSON.stringify({complete:scene.reviewReading().complete,readings},null,2)],{type:'application/json'})
  download(logBlob,'reef-tool-cycle.json',document.querySelector<HTMLAnchorElement>('#report')!)
  status.textContent=scene.reviewReading().complete?'Full cycle recorded · collect, carry, crack, eat, groom, sleep':'Review stopped before completion — inspect the contact log'
  try{await Promise.all([save(videoBlob,'reef-tool-cycle.webm'),save(logBlob,'reef-tool-cycle.json')]);status.textContent+=' · saved locally'}catch{status.textContent+=' · file save failed; use download'}
 }
 media.start(1000)
})
window.addEventListener('pagehide',()=>{if(media?.state==='recording')media.stop();stream?.getTracks().forEach(t=>t.stop());urls.forEach(u=>URL.revokeObjectURL(u));scene.dispose()})
