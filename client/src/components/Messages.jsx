import { useEffect, useMemo, useRef, useState } from 'react'
import api from '../api/axios.js'
import { useAuth } from '../hooks/useAuth.js'

export default function Messages () {
  const { user } = useAuth()
  const [convos, setConvos] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const listRef = useRef(null)

  const active = useMemo(() => convos.find(c => String(c._id) === String(activeId)), [convos, activeId])
  const meId = useMemo(() => String(((user && (user.id || user._id)) || '')), [user])
  const isMine = (m) => {
    const sid = String((((m || {}).sender && (((m || {}).sender)._id || ((m || {}).sender))) || ''))
    return sid === meId
  }

  // API helpers
  async function listConversations () { const r = await api.get('/messages/conversations'); return r.data }
  async function startConversation (toUserId, text) { const r = await api.post('/messages', { toUserId, text }); return r.data }
  async function getMessages (conversationId, params = {}) { const r = await api.get('/messages/' + conversationId, { params }); return r.data }
  async function sendMessage (conversationId, text) { const r = await api.post('/messages/' + conversationId, { text }); return r.data }
  async function markRead (conversationId) { await api.post('/messages/' + conversationId + '/read') }

  useEffect(() => {
    let mounted = true
    listConversations()
      .then(cs => { if (!mounted) return; setConvos(cs); if (!activeId && cs[0]?._id) setActiveId(cs[0]._id) })
      .finally(() => mounted && setLoading(false))
    const iid = setInterval(() => { listConversations().then(cs => mounted && setConvos(cs)) }, 5000)
    return () => { mounted = false; clearInterval(iid) }
  }, [])

  useEffect(() => {
    if (!activeId) { setMsgs([]); return }
    let mounted = true
    function load () {
      getMessages(activeId).then(ms => { if (!mounted) return; setMsgs(ms); markRead(activeId).catch(() => {}) })
    }
    load()
    const iid = setInterval(load, 3000)
    return () => { mounted = false; clearInterval(iid) }
  }, [activeId])

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [msgs])

  async function onSend (e) {
    e.preventDefault()
    if (!input.trim() || !activeId) return
    try {
      setSending(true)
      const m = await sendMessage(activeId, input.trim())
      setMsgs(prev => [...prev, m])
      setInput('')
    } finally { setSending(false) }
  }

  async function onSearchChange (q) {
    setSearch(q)
    if (!q) { setResults([]); return }
    const r = await api.get('/users/search', { params: { q } })
    setResults(r.data || [])
  }

  async function startChat (u) {
    const r = await startConversation(u.id || u._id)
    const convo = r.conversation
    setConvos((prev) => {
      const exists = prev.some(c => c._id === convo._id)
      const next = exists ? prev.map(c => c._id === convo._id ? convo : c) : [convo, ...prev]
      return next
    })
    setActiveId(convo._id)
    setSearch('')
    setResults([])
  }

  if (loading) return <div className="text-center text-gray-500">Loading messages...</div>

  return (
    <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded grid grid-cols-1 md:grid-cols-3 min-h-[60vh]">
      <div className="md:col-span-1 border-r dark:border-gray-800 p-3">
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <input value={search} onChange={e => onSearchChange(e.target.value)} placeholder="Search users" className="flex-1 border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
            <button onClick={async () => {
              try {
                // Find the AI conversation in current list if it exists
                const ai = convos.find(c => (c.participants || []).some(p => p.username === 'my_ai'))
                if (ai) { setActiveId(ai._id); return }
                // Otherwise, trigger backend to create by calling listConversations again
                const cs = await listConversations()
                const ai2 = cs.find(c => (c.participants || []).some(p => p.username === 'my_ai'))
                if (ai2) { setConvos(cs); setActiveId(ai2._id) }
              } catch {}
            }} className="ml-2 px-3 py-2 rounded bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 text-white text-xs">Chat with My AI</button>
          </div>
          {results.length > 0 && (
            <div className="mt-2 max-h-56 overflow-auto border dark:border-gray-800 rounded">
              {results.map(u => (
                <div key={u._id} className="px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
                      {u.avatarUrl ? <img src={u.avatarUrl} alt="avatar" /> : null}
                    </div>
                    <div className="truncate text-gray-900 dark:text-gray-100">{u.username}</div>
                  </div>
                  <button onClick={() => startChat(u)} className="text-xs text-pink-600">Message</button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="text-xs uppercase text-gray-500 dark:text-gray-400 mb-2">Conversations</div>
        <div className="space-y-1 max-h-[60vh] overflow-auto">
          {convos.map(c => {
            const other = (c.participants || []).find(p => String(p?._id || p?.id) !== meId) || (c.participants || [])[0] || {}
            return (
              <button key={c._id} onClick={() => setActiveId(c._id)} className={`w-full text-left px-3 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 ${String(activeId) === String(c._id) ? 'bg-gray-50 dark:bg-gray-800' : ''}`}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                    {other?.avatarUrl ? <img src={other.avatarUrl} alt="avatar" /> : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{other?.username || 'Conversation'}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{c.lastMessageText || 'No messages yet'}</div>
                  </div>
                </div>
              </button>
            )
          })}
          {convos.length === 0 ? <div className="text-sm text-gray-500">No conversations</div> : null}
        </div>
      </div>
      <div className="md:col-span-2 flex flex-col">
        <div className="border-b dark:border-gray-800 px-4 py-3">
           <div className="text-sm text-gray-700 dark:text-gray-200">{active ? (active.participants || []).map(p => p.username).join(', ') : 'Select a conversation'}</div>
        </div>
        <div ref={listRef} className="flex-1 overflow-auto p-4 space-y-2 bg-gray-50 dark:bg-gray-950">
          {msgs.map(m => (
            <div key={m._id} className={`flex ${isMine(m) ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`px-3 py-2 rounded-lg text-sm break-words w-fit max-w-[80%] ${isMine(m)
                  ? 'bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 text-white'
                  : 'bg-white dark:bg-gray-900 border dark:border-gray-800 text-gray-900 dark:text-gray-100'}`}>
                {m.text}
              </div>
            </div>
          ))}
          {!active ? <div className="text-center text-gray-500">Pick or start a conversation</div> : null}
        </div>
        <form onSubmit={onSend} className="p-3 border-t dark:border-gray-800 flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Write a message" className="flex-1 border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
          <button disabled={!activeId || sending} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60">Send</button>
        </form>
      </div>
    </div>
  )
}
