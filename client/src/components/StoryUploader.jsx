import { useState } from 'react'
import { createStory } from '../api/stories.js'

export default function StoryUploader ({ open, onClose, onUploaded }) {
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [font, setFont] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit (e) {
    e.preventDefault()
    if (!file) return
    setSubmitting(true)
    const form = new FormData()
    form.append('media', file)
    if (text) form.append('text', text)
    if (font) form.append('font', font)
    try {
      const s = await createStory(form)
      onUploaded && onUploaded(s)
      onClose && onClose()
      setFile(null); setText(''); setFont('')
    } finally { setSubmitting(false) }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <form onSubmit={submit} className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[420px] bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4 text-gray-900 dark:text-gray-100">
        <h3 className="text-lg font-semibold mb-3">Add Story (24h)</h3>
        <input type="file" accept="image/*,video/*" onChange={e => setFile(e.target.files?.[0] || null)} className="mb-3 text-sm" />
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Optional text overlay" className="w-full border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 mb-2" />
        <input value={font} onChange={e => setFont(e.target.value)} placeholder="Optional font name" className="w-full border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 mb-3" />
        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-2 rounded border dark:border-gray-800">Cancel</button>
          <button disabled={submitting} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60">{submitting ? 'Uploading...' : 'Upload'}</button>
        </div>
      </form>
    </div>
  )
}
