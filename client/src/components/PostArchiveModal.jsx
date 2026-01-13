import { useEffect, useState } from 'react'
import api from '../api/axios.js'

export default function PostArchiveModal ({ open, onClose }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    let mounted = true
    async function load () {
      try {
        setLoading(true)
        const r = await api.get('/posts/me/archived')
        if (mounted) setPosts(r.data || [])
      } catch (e) { if (mounted) setError('Failed to load archived posts') }
      finally { if (mounted) setLoading(false) }
    }
    load()
    return () => { mounted = false }
  }, [open])

  async function unarchive (id) {
    try {
      await api.post('/posts/' + id + '/unarchive')
      setPosts(prev => prev.filter(p => String(p._id) !== String(id)))
    } catch {}
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[720px] bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Archived Posts</h3>
          <button onClick={onClose} className="text-gray-600 dark:text-gray-300">✕</button>
        </div>
        {loading ? <div className="text-sm text-gray-500">Loading…</div> : null}
        {error ? <div className="text-sm text-red-600">{error}</div> : null}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {posts.map(p => (
            <div key={p._id} className="border dark:border-gray-800 rounded overflow-hidden">
              <img src={p.imageUrl} alt="post" className="w-full h-32 object-cover" />
              <div className="flex items-center justify-between p-2 text-sm">
                <div className="truncate text-gray-800 dark:text-gray-200">{p.caption || 'No caption'}</div>
                <button onClick={() => unarchive(p._id)} className="text-xs text-pink-600">Restore</button>
              </div>
            </div>
          ))}
          {(!loading && posts.length === 0) ? <div className="col-span-full text-sm text-gray-500">No archived posts</div> : null}
        </div>
      </div>
    </div>
  )
}
