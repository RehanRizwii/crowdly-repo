import { useEffect, useState } from 'react'
import api from '../api/axios.js'

/**
 * ShareModal
 * props:
 * - open: boolean
 * - onClose: function
 * - payload: { type: 'post'|'story', post?: any, story?: any }
 */
export default function ShareModal ({ open, onClose, payload }) {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [sendingTo, setSendingTo] = useState(null)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // reset state when opened/closed
    if (!open) { setSearch(''); setResults([]); setSendingTo(null); setSent(false); setError('') }
  }, [open])

  if (!open) return null

  async function onSearchChange (q) {
    setSearch(q)
    setError('')
    if (!q) { setResults([]); return }
    try {
      const r = await api.get('/users/search', { params: { q } })
      setResults(r.data || [])
    } catch (e) {
      // ignore search errors
    }
  }

  function buildMessage () {
    try {
      if (payload?.type === 'post' && payload?.post) {
        const p = payload.post
        const author = p.author?.username ? ` by ${p.author.username}` : ''
        const caption = p.caption ? `\nCaption: ${p.caption}` : ''
        return `Shared a post${author}:\n${p.imageUrl}${caption}`
      }
      if (payload?.type === 'story' && payload?.story) {
        const s = payload.story
        const note = s.text ? `\nText: ${s.text}` : ''
        return `Shared a story:\n${s.mediaUrl}${note}`
      }
    } catch (_) {}
    return 'Shared content'
  }

  async function sendToUser (u) {
    if (!u?._id && !u?.id) return
    try {
      setSendingTo(u._id || u.id)
      setError('')
      // Start conversation (or reuse existing) with initial message text
      const text = buildMessage()
      await api.post('/messages', { toUserId: (u.id || u._id), text })
      setSent(true)
      setTimeout(() => { onClose && onClose() }, 800)
    } catch (e) {
      setError('Failed to send. Try again.')
    } finally {
      setSendingTo(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[420px] bg-white dark:bg-gray-900 border dark:border-gray-800 rounded shadow-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Share to...</h3>
          <button onClick={onClose} className="text-gray-600 dark:text-gray-300">✕</button>
        </div>

        <div className="mb-3">
          <div className="text-xs uppercase text-gray-500 dark:text-gray-400 mb-2">Preview</div>
          <div className="p-3 rounded border dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">
            {buildMessage()}
          </div>
        </div>

        <input
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search users"
          className="w-full border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />

        {results.length > 0 && (
          <div className="mt-3 max-h-56 overflow-auto border dark:border-gray-800 rounded divide-y dark:divide-gray-800">
            {results.map(u => (
              <div key={u._id} className="px-3 py-2 text-sm flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                    {u.avatarUrl ? <img src={u.avatarUrl} alt="avatar" /> : null}
                  </div>
                  <div className="truncate text-gray-900 dark:text-gray-100">{u.username}</div>
                </div>
                <button
                  onClick={() => sendToUser(u)}
                  disabled={Boolean(sendingTo)}
                  className="text-xs px-3 py-1 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60"
                >{sendingTo === (u._id || u.id) ? 'Sending...' : 'Send'}</button>
              </div>
            ))}
          </div>
        )}

        {error ? <div className="mt-3 text-sm text-red-500">{error}</div> : null}
        {sent ? <div className="mt-3 text-sm text-green-600">Sent!</div> : null}
      </div>
    </div>
  )
}
