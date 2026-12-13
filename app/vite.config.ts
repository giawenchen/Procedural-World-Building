import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const agentsCapturePath = resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/02-coast-without-birds.png')

function saveAgentsCapture(): Plugin {
  return {
    name: 'save-agents-capture',
    configureServer(server) {
      server.middlewares.use('/__agents-capture', (request, response, next) => {
        if (request.method !== 'POST') return next()
        const chunks: Buffer[] = []
        let size = 0
        request.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size > 5_000_000) {
            response.statusCode = 413
            response.end('Image is larger than 5 MB')
            request.destroy()
            return
          }
          chunks.push(chunk)
        })
        request.on('end', async () => {
          try {
            const image = Buffer.concat(chunks)
            if (image.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
              response.statusCode = 415
              response.end('Expected a PNG image')
              return
            }
            const frame = new URL(request.url ?? '/', 'http://localhost').searchParams.get('frame')
            const outputPath = frame === 'underwater' ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/08-kelp-forest-foraging.png')
              : frame === 'meal' ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/13-clam-grip-and-stone.png')
              : frame === 'bite' ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/14-small-bites.png')
              : frame === 'sleep' ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/10-sleeping-companions.png')
              : frame === 'habitat' ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/11-kelp-habitat.png')
              : frame === 'bay' ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/04-otter-cove.png')
              : frame === 'otter' ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-04/05-otter-closeup.png')
              : frame === 'closeup'
              ? resolve(import.meta.dirname, '../docs/tutorials/images/2026-11-03/05-bird-in-the-forest.png')
              : agentsCapturePath
            await mkdir(dirname(outputPath), { recursive: true })
            await writeFile(outputPath, image)
            response.setHeader('Content-Type', 'text/plain')
            response.end('Saved the current Agents scene capture')
          } catch {
            response.statusCode = 500
            response.end('Could not save the scene capture')
          }
        })
      })
    },
  }
}

/** Local review evidence only: fixed filenames, same-origin requests, bounded payloads. */
function saveMotionReview():Plugin {
  return {name:'save-motion-review',configureServer(server){
    server.middlewares.use('/__motion-review', (request,response,next)=>{
      if(request.method!=='POST')return next()
      const host=request.headers.host??''
      if(!/^(127\.0\.0\.1|localhost):\d+$/.test(host)||request.headers.origin!==`http://${host}`){response.statusCode=403;response.end();return}
      const name=new URL(request.url??'/',`http://${host}`).searchParams.get('name')??''
      const allowed=['shore-autumn-motion.webm','picture-book-reel.webm',...['before','spring','summer','autumn','winter','snow'].map(s=>`shore-season-${s}.jpg`),'reef-tool-cycle.webm','reef-tool-cycle.json',...['swim','dive','forage','ascent','settle','place','knock','open','bite','discard','groom','rub','sleep','rest'].map(p=>`reef-tool-${p}.jpg`),'reef-contact-cycle.webm','reef-contact-cycle.json',...['swim','dive','forage','ascent','eat','rest'].map(p=>`reef-cycle-${p}.jpg`)]
      if(!allowed.includes(name)){response.statusCode=400;response.end();return}
      const chunks:Buffer[]=[];let size=0
      const limit=name==='picture-book-reel.webm'?80_000_000:40_000_000
      request.on('data',(chunk:Buffer)=>{size+=chunk.length;if(size>limit){request.destroy();return}chunks.push(chunk)})
      request.on('end',async()=>{try{
        const bytes=Buffer.concat(chunks),signature=bytes.subarray(0,4).toString('hex')
        if(name.endsWith('.webm')&&signature!=='1a45dfa3'||name.endsWith('.jpg')&&!signature.startsWith('ffd8')){response.statusCode=415;response.end();return}
        if(name.endsWith('.json'))JSON.parse(bytes.toString())
        const directory=resolve(import.meta.dirname,'../docs/tutorials/images/2026-12-01')
        await mkdir(directory,{recursive:true});await writeFile(resolve(directory,name),bytes)
        response.setHeader('Content-Type','text/plain');response.end('Saved')
      }catch{response.statusCode=500;response.end('Could not save recording')}})
    })
  }}
}

export default defineConfig({
  plugins: [react(), saveAgentsCapture(), saveMotionReview()],
})
