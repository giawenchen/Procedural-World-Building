import { BirthdayBayScene } from './BirthdayBayScene'

const status = document.querySelector<HTMLParagraphElement>('#status')!
const stage = document.querySelector<HTMLDivElement>('#stage')!
stage.style.cssText = 'width:1280px;height:720px;margin:0'
document.body.style.margin = '0'
document.body.style.background = '#10262a'

const scene = new BirthdayBayScene(stage, () => {}, line => { status.dataset.behavior = line })
scene.paused = true
scene.renderer.setPixelRatio(1)
await scene.readyForReview()
scene.beginPictureBook()

const output = document.createElement('canvas')
output.width = 1280
output.height = 720
const ctx = output.getContext('2d')!
const draw = (line: string) => {
  ctx.drawImage(scene.renderer.domElement, 0, 0, 1280, 720)
  ctx.font = '28px Georgia'
  const width = Math.min(1120, ctx.measureText(line).width + 52)
  ctx.fillStyle = 'rgba(16, 28, 30, .62)'
  ctx.beginPath()
  ctx.roundRect(32, 636, width, 56, 10)
  ctx.fill()
  ctx.fillStyle = '#f7f1e4'
  ctx.fillText(line, 56, 673)
}

const stream = output.captureStream(30)
const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(type => MediaRecorder.isTypeSupported(type))
const media = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 })
const chunks: BlobPart[] = []
media.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
const started = performance.now()
let dive = false
let eatAt = 0
let ending = false
let endAt = 0
let stopped = false
let beat = ''

const finish = async () => {
  if (stopped) return
  stopped = true
  scene.paused = true
  const blob = new Blob(chunks, { type: media.mimeType })
  status.textContent = `Recorded ${(blob.size / 1_000_000).toFixed(1)} MB. Saving…`
  const response = await fetch('/__motion-review?name=picture-book-reel.webm', { method: 'POST', body: blob })
  status.textContent = response.ok ? 'Saved picture-book-reel.webm' : `Save failed (${response.status})`
}
media.onstop = () => { stream.getTracks().forEach(track => track.stop()); void finish() }

const cut = (next: string, view?: 'follow' | 'coast' | 'overview') => {
  if (beat === next) return
  beat = next
  if (view) scene.setView(view)
}

const frame = () => {
  const t = (performance.now() - started) / 1000
  const reading = scene.pictureBookReading()
  if (!dive && t >= 5) { dive = true; scene.startPictureBookDive(); cut('dive') }
  if (dive && !eatAt && reading.phase === 'eat') eatAt = t
  if (dive && !ending && (eatAt && t - eatAt >= 12 || t >= 78)) {
    ending = true
    endAt = t
    scene.endPictureBook()
    cut('end', 'coast')
  }
  if (ending) scene.current = Math.min(1.4, .28 + (t - endAt) * .18)
  if (!dive) cut('raft', 'follow')
  const line = ending
    ? (t - endAt < 8 ? 'One change: a stronger current bends the kelp.' : 'The otter opens the story. The habitat is the subject.')
    : reading.phase === 'eat' ? 'She brings the food up. The motion explains the meal.'
    : dive ? 'She needs food, so the camera dives with her.'
    : 'A procedural coast, read through one sea otter.'
  draw(line)
  status.textContent = `Recording ${t.toFixed(1)}s · ${reading.phase}${reading.review ? ' · review' : ''}`
  if ((ending && t - endAt >= 16) || t >= 96) { if (media.state === 'recording') media.stop(); return }
  requestAnimationFrame(frame)
}

media.start(1000)
requestAnimationFrame(frame)
