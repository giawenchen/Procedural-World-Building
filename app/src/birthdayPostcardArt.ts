import type { BirthdaySave, DiscoveryId } from './birthdayModel'
import { sekiu } from './birthdayData'

export const albumSize = { width: 1300, height: 920 }
const names: Record<DiscoveryId, string> = { sekiu: 'Sekiu', crab: 'Dungeness crab', clam: 'A little clam', urchin: 'Purple sea urchin', stone: 'A trusty stone', kelp: 'The kelp forest' }
const hand = '"Bradley Hand", "Segoe Print", cursive'
const ink = '#484b3d'
const images = new Map<string, Promise<HTMLImageElement>>()
function loadImage(url: string) {
  let pending = images.get(url)
  if (!pending) {
    pending = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => { images.delete(url); reject(new Error('A photograph could not be loaded.')) }
      image.src = url
    })
    images.set(url, pending)
  }
  return pending
}
function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, radius = 0) {
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, radius); c.fill()
}
function text(c: CanvasRenderingContext2D, value: string, x: number, y: number, font: string, color = ink) {
  c.font = font; c.fillStyle = color; c.fillText(value, x, y)
}
/** Wrap at words, preserve paragraphs, and split long unbroken words without dropping text. */
function lines(c: CanvasRenderingContext2D, value: string, width: number) {
  return value.split('\n').flatMap(paragraph => {
    const result: string[] = []; let line = ''
    for (const word of paragraph.split(/\s+/)) {
      if (line && c.measureText(`${line} ${word}`).width > width) { result.push(line); line = '' }
      for (const letter of (line ? ' ' : '') + word) {
        if (c.measureText(line + letter).width > width && line) { result.push(line); line = '' }
        line += letter
      }
    }
    result.push(line); return result
  })
}
function paragraph(c: CanvasRenderingContext2D, value: string, x: number, y: number, w: number, h: number, preferred: number, family = hand) {
  let size = preferred, rows: string[] = []
  do { c.font = `${size}px ${family}`; rows = lines(c, value, w); if (rows.length * size * 1.35 <= h) break; size -= .5 } while (size > 6)
  c.fillStyle = ink
  rows.forEach((line, i) => c.fillText(line, x, y + size + i * size * 1.35))
}
function photograph(c: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  // Keep the entire captured composition, including its subject and waterline.
  box(c, x, y, w, h, '#d7d8c9')
  const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight)
  const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale
  c.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
}
function tape(c: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  c.save(); c.translate(x, y); c.rotate(angle)
  c.beginPath(); c.moveTo(-54, -13); c.lineTo(53, -16); c.lineTo(48, 15); c.lineTo(-57, 13); c.closePath()
  c.fillStyle = '#c1ae7599'; c.fill(); c.strokeStyle = '#f8eedb55'; c.lineWidth = 1
  for (let i = -45; i < 50; i += 9) { c.beginPath(); c.moveTo(i, -10); c.lineTo(i + 8, 11); c.stroke() }
  c.restore()
}
function stamp(c: CanvasRenderingContext2D, x: number, y: number) {
  c.save(); c.translate(x, y); c.rotate(-.15); c.strokeStyle = '#a7624a99'; c.lineWidth = 2
  for (const r of [42, 35]) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke() }
  c.textAlign = 'center'; text(c, 'SEATTLE', 0, -11, '10px sans-serif', '#a7624a'); text(c, 'JAN 14', 0, 7, '16px Georgia', '#a7624a'); text(c, 'WITH LOVE', 0, 23, '8px sans-serif', '#a7624a'); c.restore()
}
/** The preview and download use this same single postcard composition. */
export async function renderBirthdayPostcard(save: BirthdaySave, art: (id: DiscoveryId) => string) {
  await document.fonts.ready
  const canvas = document.createElement('canvas'); canvas.width = 1950; canvas.height = 1380
  const c = canvas.getContext('2d')!; c.scale(1.5, 1.5)
  const paper = c.createLinearGradient(0, 0, 1300, 920)
  paper.addColorStop(0, '#f5e9cd'); paper.addColorStop(.5, '#f9f0dc'); paper.addColorStop(1, '#e8d8b5')
  c.fillStyle = paper; c.fillRect(0, 0, 1300, 920)
  let seed = 42
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  for (let i = 0; i < 18000; i++) { c.fillStyle = i % 2 ? '#8779520b' : '#ffffff33'; c.fillRect(random()*1300, random()*920, 1+random()*2, .7) }
  c.strokeStyle = '#b2a88a55'; c.lineWidth = 1
  c.strokeRect(25, 25, 1250, 870)
  c.beginPath(); c.moveTo(810, 98); c.lineTo(810, 821); c.stroke()
  text(c, 'FROM THE WILD COAST', 67, 69, '14px sans-serif', '#7f8269')
  text(c, 'SEATTLE · JANUARY 14', 867, 69, '14px sans-serif', '#7f8269')
  const count = save.comparison?0:save.memories.length, rows = Math.max(1, Math.ceil(count / 2))
  const frameHeight = Math.min(343, (714 - (rows-1)*28) / rows)
  for (let i = 0; i < count; i++) {
    const memory = save.memories[i]
    const [photo, sticker] = await Promise.all([loadImage(memory.photo), loadImage(art(memory.id))])
    const w = count === 1 ? 635 : 333, h = count === 1 ? 590 : frameHeight
    const x = count === 1 ? 90 : 67 + (i%2)*371 + (i%2 ? -4 : 6)
    const y = count === 1 ? 133 : 124 + Math.floor(i/2)*(frameHeight+28) + (i%2 ? 15 : 0)
    const ph = h*.66
    c.save(); c.translate(x+w/2,y+h/2); c.rotate(i%2 ? .04 : -.035); c.translate(-w/2,-h/2)
    c.save(); c.shadowColor='#5c4d3438'; c.shadowBlur=9; c.shadowOffsetY=5; box(c,0,0,w,h,'#fffdf3',1); c.restore()
    photograph(c,photo,10,10,w-20,ph)
    text(c,names[memory.id],16,ph+37,`${count > 4 ? 20 : 24}px ${hand}`)
    paragraph(c,memory.note,16,ph+44,w-32,h-ph-50,17,'"Avenir Next", sans-serif')
    c.drawImage(sticker,w-68,ph-30,81,81)
    tape(c,w*.47,2,-.09); c.restore()
  }
  if(save.comparison){
    const pair=save.comparison
    const photos=await Promise.all([loadImage(pair.before),loadImage(pair.after)])
    for(let i=0;i<2;i++){
      const x=67,y=110+i*320,w=690,h=296
      c.save();c.shadowColor='#5c4d3438';c.shadowBlur=8;box(c,x,y,w,h,'#fffdf3',1);c.restore()
      photograph(c,photos[i],x+10,y+10,w-20,240)
      text(c,i?'The coast I changed':'The coast I kept',x+18,y+279,`23px ${hand}`)
      tape(c,x+w*.72,y+2,i?.04:-.05)
    }
    paragraph(c,pair.changes.join(' · '),70,750,675,50,17,'sans-serif')
    const a=pair.beforeReading,b=pair.afterReading
    text(c,`Kelp ${Math.round(a.kelp*100)} → ${Math.round(b.kelp*100)}% · meals ${a.meals} → ${b.meals}`,70,823,`21px ${hand}`)
  }
  text(c, 'For you,', 859, 154, `46px ${hand}`)
  text(c, 'Sekiu.', 859, 214, `64px ${hand}`)
  paragraph(c,save.wish,862,255,353,365,27)
  if (save.includePortrait) {
    const portrait=await loadImage(`${import.meta.env.BASE_URL}${sekiu.photoUrl.replace(/^\//,'')}`)
    c.save(); c.translate(870,651); c.rotate(-.045)
    c.save(); c.shadowColor='#5c4d3433'; c.shadowBlur=7; c.shadowOffsetY=4; box(c,0,0,184,192,'#fffdf3'); c.restore()
    photograph(c,portrait,9,9,166,146)
    text(c,'The real Sekiu',14,177,`21px ${hand}`)
    tape(c,90,0,.08); c.restore()
    text(c,'Photo: Seattle Aquarium',860,865,'11px sans-serif','#85816d')
  } else {
    const otter=await loadImage(art('sekiu')); c.drawImage(otter,838,650,234,178)
  }
  stamp(c,1160,756)
  text(c, 'with love', 1100, 830, `23px ${hand}`, '#7e8068')
  text(c, save.comparison?'One coast, two possibilities.':'A little world, remembered.', 67, 848, `23px ${hand}`, '#7e8068')
  const habitatIndex=save.memories.findIndex(m=>m.habitat),habitat=save.memories[habitatIndex]?.habitat
  if(save.comparison){const p=save.comparison;text(c,`${p.region} · ${p.days} model days · same coast ${p.seed} · ${p.recordedAt.slice(0,10)}`,67,878,'10px sans-serif','#7e8068')}
  else if(habitat){
    const minutes=Math.round(habitat.hour*60),clock=`${Math.floor(minutes/60)}:${String(minutes%60).padStart(2,'0')}`
    text(c,`Photo ${habitatIndex+1}: ${habitat.region} · ${habitat.exposure} · month ${habitat.month} · ${clock} solar · seed ${habitat.seed}`,67,878,'10px sans-serif','#7e8068')
  }
  return canvas
}
