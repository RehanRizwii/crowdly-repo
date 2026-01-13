import { useEffect, useRef, useState } from 'react'
import ShareModal from './ShareModal.jsx'

export default function StoryViewer ({ stories, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex)
  const [shareOpen, setShareOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef(null)

  useEffect(() => {
    clearInterval(timerRef.current)
    setProgress(0)
    const startedAt = Date.now()
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt
      const pct = Math.min(100, Math.round((elapsed / 5000) * 100))
      setProgress(pct)
      if (elapsed >= 5000) {
        clearInterval(timerRef.current)
        if (index < stories.length - 1) setIndex(index + 1)
        else onClose && onClose()
      }
    }, 50)
    return () => clearInterval(timerRef.current)
  }, [index, stories.length, onClose])

  const s = stories[index]
  if (!s) return null

  return (
    <div className="fixed inset-0 bg-black/90 z-40 flex items-center justify-center">
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="flex gap-1">
          {stories.map((_, i) => (
            <div key={i} className="flex-1 h-1 bg-white/30 rounded overflow-hidden">
              <div className="h-full bg-white" style={{ width: i < index ? '100%' : i === index ? (progress + '%') : '0%' }} />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute top-4 right-4 flex items-center gap-3">
        <button onClick={() => setShareOpen(true)} className="text-white text-sm underline">Share</button>
        <button onClick={onClose} className="text-white text-xl">✕</button>
      </div>
      <div className="max-w-md w-full">
        <div className="w-full aspect-[9/16] bg-black rounded overflow-hidden">
          {s.mediaType === 'image' ? (
            <img src={s.mediaUrl} alt="story" className="w-full h-full object-contain" />
          ) : (
            <video src={s.mediaUrl} className="w-full h-full object-contain" autoPlay muted controls />
          )}
        </div>
        {s.text ? <div className="mt-3 text-center text-white text-sm">{s.text}</div> : null}
      </div>
      {shareOpen ? <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} payload={{ type: 'story', story: s }} /> : null}
    </div>
  )
}
