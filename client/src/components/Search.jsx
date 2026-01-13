import { useEffect, useState } from 'react'
import api from '../api/axios.js'

export default function Search () {
  const [q, setQ] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const t = setTimeout(async () => {
      if (!q) { setUsers([]); return }
      setLoading(true)
      try {
        const r = await api.get('/users/search', { params: { q } })
        setUsers(r.data || [])
      } finally { setLoading(false) }
    }, 300)
    return () => clearTimeout(t)
  }, [q])

  return (
    <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4 text-gray-900 dark:text-gray-100">
      <h2 className="text-lg font-semibold mb-4">Search</h2>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search users by username" className="w-full border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
      <div className="mt-4 grid gap-2">
        {loading ? <div className="text-sm text-gray-500">Searching...</div> : null}
        {users.map(u => (
          <div key={u._id} className="flex items-center justify-between p-2 border dark:border-gray-800 rounded hover:bg-gray-50 dark:hover:bg-gray-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                {u.avatarUrl ? <img src={u.avatarUrl} alt="avatar" /> : null}
              </div>
              <div className="truncate text-sm">{u.username}</div>
            </div>
            <a href={'/u/' + u.username} className="text-sm text-pink-600">View</a>
          </div>
        ))}
      </div>
    </div>
  )
}
