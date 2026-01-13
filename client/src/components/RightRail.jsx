import { useEffect, useState } from 'react'
import api from '../api/axios.js'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function RightRail () {
  const { user: me } = useAuth()
  const [suggested, setSuggested] = useState([])

  useEffect(() => {
    let mounted = true
    async function load () {
      try {
        const rSug = await api.get('/users/suggested').catch(() => ({ data: [] }))
        if (!mounted) return
        setSuggested(rSug.data || [])
      } catch {}
    }
    load()
    return () => { mounted = false }
  }, [me])

  return (
    <div className="text-gray-800 dark:text-gray-300">
      {me ? (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-800">
              {me.avatarUrl ? <img src={me.avatarUrl} alt="avatar" /> : null}
            </div>
            <div>
              <div className="font-semibold text-sm text-gray-200">{me.username}</div>
              <div className="text-xs text-gray-400">{me.name || 'Your account'}</div>
            </div>
          </div>
          <Link to={'/u/' + me.username} className="text-xs text-pink-600 dark:text-pink-500 hover:underline">Switch</Link>
        </div>
      ) : null}

      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-gray-500 dark:text-gray-400">Suggested for you</div>
        <button className="text-xs text-gray-400">See All</button>
      </div>

      <div className="space-y-3">
        {suggested.slice(0,5).map(u => (
          <div key={u._id} className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-800">
                {u.avatarUrl ? <img src={u.avatarUrl} alt="avatar" /> : null}
              </div>
              <div className="min-w-0">
                <div className="text-sm text-gray-900 dark:text-gray-200 truncate">{u.username}</div>
                <div className="text-xs text-gray-500 truncate">Suggested</div>
              </div>
            </div>
            <button className="text-xs text-pink-600 dark:text-pink-500">Follow</button>
          </div>
        ))}
        {suggested.length === 0 ? (
          <div className="text-xs text-gray-500">No suggestions</div>
        ) : null}
      </div>

      <div className="mt-8 text-xs text-gray-500 dark:text-gray-500 leading-6">
        <div>About · Help · Press · API · Jobs · Privacy · Terms</div>
        <div>Locations · Language · Meta Verified</div>
        <div className="mt-2 text-gray-600 dark:text-gray-600">© 2025 CROWDLY FROM META</div>
      </div>
    </div>
  )
}
