import { useEffect, useState } from 'react'
import { getStoriesFeed } from '../api/stories.js'
import StoryViewer from './StoryViewer.jsx'
import StoryUploader from './StoryUploader.jsx'

export default function StoryTray () {
  const [stories, setStories] = useState([])
  const [viewer, setViewer] = useState({ open: false, index: 0 })
  const [uploaderOpen, setUploaderOpen] = useState(false)

  useEffect(() => { getStoriesFeed().then(setStories) }, [])

  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 overflow-x-auto pb-2">
        <button onClick={() => setUploaderOpen(true)} className="flex-shrink-0 w-16 h-16 rounded-full border-2 border-dashed border-pink-500 flex items-center justify-center text-pink-600 text-sm">+ Add</button>
        {stories.map((s, i) => (
          <button key={s._id} onClick={() => setViewer({ open: true, index: i })} className="flex-shrink-0 w-16 h-16 rounded-full overflow-hidden border-2 border-pink-500">
            {s.mediaType === 'image' ? <img src={s.mediaUrl} alt="story" className="w-full h-full object-cover" /> : <video src={s.mediaUrl} className="w-full h-full object-cover" />}
          </button>
        ))}
      </div>
      {viewer.open ? <StoryViewer stories={stories} startIndex={viewer.index} onClose={() => setViewer({ open: false, index: 0 })} /> : null}
      <StoryUploader open={uploaderOpen} onClose={() => setUploaderOpen(false)} onUploaded={(s) => setStories([s, ...stories])} />
    </div>
  )
}
