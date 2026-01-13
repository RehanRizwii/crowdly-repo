import { useEffect, useMemo, useRef, useState } from 'react'
import { listNotifications, markAllRead, connectNotificationsStream } from '../api/notifications.js'
import { Link } from 'react-router-dom'

function timeAgo (ts) {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000)
  if (s < 60) return s + 's'
  const m = Math.floor(s / 60)
  if (m < 60) return m + 'm'
  const h = Math.floor(m / 60)
  if (h < 24) return h + 'h'
  const d = Math.floor(h / 24)
  if (d < 7) return d + 'd'
  const w = Math.floor(d / 7)
  return w + 'w'
}

export default function NotificationsPopover ({ onCountChange }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const esRef = useRef(null)

  useEffect(() => {
    let mounted = true
    async function load () {
      try {
        setLoading(true)
        const data = await listNotifications(30)
        if (!mounted) return
        setItems(data || [])
        const unread = (data || []).filter(n => !n.read).length
        onCountChange && onCountChange(unread)
      } catch (e) {
        if (!mounted) return
        setError('Failed to load notifications')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()

    // Connect SSE stream
    const es = connectNotificationsStream()
    esRef.current = es
    es.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data)
        if (!data || !data._id) return
        setItems(prev => {
          const next = [data, ...prev].slice(0, 100)
          const unread = next.filter(n => !n.read).length
          onCountChange && onCountChange(unread)
          return next
        })
      } catch {}
    }
    es.onerror = () => {
      // Let the browser auto-reconnect
    }

    return () => {
      mounted = false
      try { es.close() } catch {}
    }
  }, [])

  async function onMarkAll () {
    try {
      await markAllRead()
      setItems(prev => prev.map(n => ({ ...n, read: true })))
      onCountChange && onCountChange(0)
    } catch {}
  }

  if (loading) return <div className="text-xs text-gray-500">Loading...</div>
  if (error) return <div className="text-xs text-red-600">{error}</div>

  if (!items || items.length === 0) {
    return (
      <div className="text-sm text-gray-600 dark:text-gray-400">No notifications</div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs uppercase text-gray-500">Notifications</div>
        <button onClick={onMarkAll} className="text-xs text-pink-600">Mark all as read</button>
      </div>
      <div className="max-h-80 overflow-auto divide-y dark:divide-gray-800">
        {items.map(n => (
          <div key={n._id} className={`py-2 flex items-center gap-2 ${!n.read ? 'bg-pink-50/50 dark:bg-white/5' : ''}`}>
            <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
              {n.actor?.avatarUrl ? <img src={n.actor.avatarUrl} alt="avatar" /> : null}
            </div>
            <div className="min-w-0 text-sm text-gray-900 dark:text-gray-100">
              <span className="font-medium">{n.actor?.username || 'Someone'}</span> {n.message || ''}
              <div className="text-xs text-gray-500">{timeAgo(n.createdAt)}</div>
            </div>
            {n.entityType === 'post' ? (
              <Link to={`/posts/${n.entityId}`} className="ml-auto text-xs text-pink-600">View</Link>
            ) : null}
            {n.type === 'follow' ? (
              <Link to={`/u/${n.actor?.username || ''}`} className="ml-auto text-xs text-pink-600">Profile</Link>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
