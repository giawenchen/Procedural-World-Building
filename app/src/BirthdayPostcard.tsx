import { useEffect, useRef, useState } from 'react'
import type { BirthdaySave } from './birthdayModel'
import { renderBirthdayPostcard } from './birthdayPostcardArt'
import { stickerUrl } from './birthdayStickers'

export default function BirthdayPostcard({ save }: { save: BirthdaySave }) {
  const target = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(() => {
      renderBirthdayPostcard(save, stickerUrl).then(canvas => {
        if (cancelled || !target.current) return
        const output = target.current
        output.width = canvas.width; output.height = canvas.height
        output.getContext('2d')!.drawImage(canvas, 0, 0)
        setError(false)
      }).catch(() => { if (!cancelled) setError(true) })
    }, 120)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [save])
  return <article className="postcard-keepsake" aria-label="Birthday postcard for Sekiu">
    <canvas ref={target} width="1950" height="1380" role="img" aria-label={`A postcard for Sekiu with ${save.comparison?'a before-and-after habitat comparison':`${save.memories.length} photographs`}. ${save.wish}`} />
    <div className="postcard-accessible-copy">{save.comparison&&<p>{save.comparison.story}</p>}{save.memories.map(m => <p key={m.id}>{m.id}: {m.note}</p>)}</div>
    {error && <p role="alert">A photograph could not load. Your saved card is still here; please try again.</p>}
  </article>
}
