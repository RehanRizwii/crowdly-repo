import { useEffect, useState } from 'react'
import api from '../api/axios.js'

export default function PrivacyModal ({ open, onClose, initialValue, onSaved }) {
  const [isPrivate, setIsPrivate] = useState(!!initialValue)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setIsPrivate(!!initialValue)
      setError('')
      setLoading(false)
    }
  }, [open, initialValue])

  if (!open) return null

  async function savePrivacy () {
    try {
      setLoading(true)
      setError('')
      const r = await api.put('/users/privacy', { isPrivate })
      onSaved && onSaved(r.data.isPrivate)
      onClose && onClose()
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to update privacy')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[420px] bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4 text-gray-900 dark:text-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Privacy</h3>
          <button onClick={onClose} className="text-gray-600 dark:text-gray-300">✕</button>
        </div>
        <div className="flex items-center justify-between border dark:border-gray-800 rounded p-3">
          <div>
            <div className="text-sm font-medium">Private account</div>
            <div className="text-xs text-gray-500">Only approved followers can see your content.</div>
          </div>
          <label className="inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={!!isPrivate} onChange={e => setIsPrivate(e.target.checked)} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-pink-500 relative after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:h-5 after:w-5 after:rounded-full after:transition-all peer-checked:after:translate-x-full"></div>
          </label>
        </div>
        {error ? <div className="mt-3 text-sm text-red-600">{error}</div> : null}
        <div className="mt-4 flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-3 py-2 rounded border dark:border-gray-800">Cancel</button>
          <button onClick={savePrivacy} disabled={loading} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60">{loading ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  )
}
