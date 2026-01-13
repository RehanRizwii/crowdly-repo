/*
  Patch: Messaging panel UI, User Search, Theme (Dark/Light), and client updates
  Usage:
    node --input-type=module -e "import('./scripts/patch_features.js')"
*/
import fs from 'fs'
import path from 'path'

function ensureDir(fp) { fs.mkdirSync(path.dirname(fp), { recursive: true }) }
function write(fp, content) { ensureDir(fp); fs.writeFileSync(fp, content, 'utf8'); console.log('Wrote', fp) }

const root = process.cwd()

// API: messages
write(path.join(root, 'client/src/api/messages.js'), `import api from './axios.js'

export const listConversations = () => api.get('/messages/conversations').then(r => r.data)
export const startConversation = (toUserId, text) => api.post('/messages', { toUserId, text }).then(r => r.data)
export const getMessages = (conversationId, params = {}) => api.get('/messages/' + conversationId, { params }).then(r => r.data)
export const sendMessage = (conversationId, text) => api.post('/messages/' + conversationId, { text }).then(r => r.data)
export const markRead = (conversationId) => api.post('/messages/' + conversationId + '/read').then(r => r.data)
`)

// Component: Messages panel
write(path.join(root, 'client/src/components/Messages.jsx'), `import { useEffect, useMemo, useRef, useState } from 'react'
import { listConversations, startConversation, getMessages, sendMessage, markRead } from '../api/messages.js'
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

  useEffect(() => {
    let mounted = true
    listConvos().then(cs => { if (!mounted) return; setConvos(cs); if (!activeId && cs[0]?._id) setActiveId(cs[0]._id) }).finally(() => mounted && setLoading(false))
    const iid = setInterval(() => { listConvos().then(cs => mounted && setConvos(cs)) }, 5000)
    return () => { mounted = false; clearInterval(iid) }
  }, [])

  useEffect(() => {
    if (!activeId) { setMsgs([]); return }
    let mounted = true
    let before = null
    function load() {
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
    // add and select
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
          <input value={search} onChange={e => onSearchChange(e.target.value)} placeholder="Search users" className="w-full border dark:border-gray-700 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
          {results.length > 0 && (
            <div className="mt-2 max-h-56 overflow-auto border dark:border-gray-700 rounded">
              {results.map(u => (
                <div key={u._id} className="px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
                      {u.avatarUrl ? <img src={u.avatarUrl} alt="avatar" /> : null}
                    </div>
                    <div className="truncate">{u.username}</div>
                  </div>
                  <button onClick={() => startChat(u)} className="text-xs text-pink-600">Message</button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="text-xs uppercase text-gray-500 mb-2">Conversations</div>
        <div className="space-y-1 max-h-[60vh] overflow-auto">
          {convos.map(c => {
            const other = (c.participants || []).find(p => String(p._id) !== String(user?.id || user?._id)) || (c.participants || [])[0] || {}
            return (
              <button key={c._id} onClick={() => setActiveId(c._id)} className={`w-full text-left px-3 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 ${String(activeId) === String(c._id) ? 'bg-gray-50 dark:bg-gray-800' : ''}`}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                    {other?.avatarUrl ? <img src={other.avatarUrl} alt="avatar" /> : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{other?.username || 'Conversation'}</div>
                    <div className="text-xs text-gray-500 truncate">{c.lastMessageText || 'No messages yet'}</div>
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
            <div key={m._id} className={`max-w-[80%] ${String(m.sender?._id) === String(user?.id || user?._id) ? 'ml-auto' : ''}`}>
              <div className={`px-3 py-2 rounded-lg text-sm ${String(m.sender?._id) === String(user?.id || user?._id) ? 'bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 text-white' : 'bg-white dark:bg-gray-900 border dark:border-gray-800 text-gray-900 dark:text-gray-100'}`}>{m.text}</div>
            </div>
          ))}
          {!active ? <div className="text-center text-gray-500">Pick or start a conversation</div> : null}
        </div>
        <form onSubmit={onSend} className="p-3 border-t dark:border-gray-800 flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Write a message" className="flex-1 border dark:border-gray-700 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
          <button disabled={!activeId || sending} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60">Send</button>
        </form>
      </div>
    </div>
  )
}

function listConvos() { return listConversations() }
`)

// Component: Search users page
write(path.join(root, 'client/src/components/Search.jsx'), `import { useEffect, useState } from 'react'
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
    <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4">
      <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Search</h2>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search users by username" className="w-full border dark:border-gray-700 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
      <div className="mt-4 grid gap-2">
        {loading ? <div className="text-sm text-gray-500">Searching...</div> : null}
        {users.map(u => (
          <div key={u._id} className="flex items-center justify-between p-2 border dark:border-gray-700 rounded">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                {u.avatarUrl ? <img src={u.avatarUrl} alt="avatar" /> : null}
              </div>
              <div className="truncate text-sm text-gray-900 dark:text-gray-100">{u.username}</div>
            </div>
            <a href={'/u/' + u.username} className="text-sm text-pink-600">View</a>
          </div>
        ))}
      </div>
    </div>
  )
}
`)

// Theme context
write(path.join(root, 'client/src/context/ThemeContext.jsx'), `import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext({ theme: 'light', toggle: () => {} })

export function ThemeProvider ({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')

  useEffect(() => {
    localStorage.setItem('theme', theme)
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
  }, [theme])

  const value = useMemo(() => ({ theme, toggle: () => setTheme(t => (t === 'dark' ? 'light' : 'dark')) }), [theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme () { return useContext(ThemeContext) }
`)

// Update App.jsx (routes for messages and search)
write(path.join(root, 'client/src/App.jsx'), `import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth } from './hooks/useAuth.js'
import Feed from './components/Feed.jsx'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import CreatePost from './components/CreatePost.jsx'
import Profile from './components/Profile.jsx'
import Navbar from './components/Navbar.jsx'
import Messages from './components/Messages.jsx'
import Search from './components/Search.jsx'

function PrivateRoute ({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App () {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-black">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<PrivateRoute><Feed /></PrivateRoute>} />
          <Route path="/create" element={<PrivateRoute><CreatePost /></PrivateRoute>} />
          <Route path="/messages" element={<PrivateRoute><Messages /></PrivateRoute>} />
          <Route path="/search" element={<PrivateRoute><Search /></PrivateRoute>} />
          <Route path="/u/:username" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<div className="text-center text-gray-500 dark:text-gray-400">404 - Not Found <Link className="text-pink-600" to="/">Go Home</Link></div>} />
        </Routes>
      </div>
    </div>
  )
}
`)

// Update Navbar.jsx (add search link and theme toggle)
write(path.join(root, 'client/src/components/Navbar.jsx'), `import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Navbar () {
  const { token, user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  return (
    <nav className="bg-white dark:bg-gray-900 border-b dark:border-gray-800 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-2xl font-black bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 bg-clip-text text-transparent select-none">InstaClone</Link>
        <div className="flex items-center gap-3">
          {token ? (
            <>
              <Link to="/" className="text-sm px-3 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800">Home</Link>
              <Link to="/search" className="text-sm px-3 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800">Search</Link>
              <Link to="/messages" className="text-sm px-3 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800">Messages</Link>
              <Link to="/create" className="text-sm bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 text-white px-3 py-1 rounded inline-flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Create
              </Link>
              <button onClick={toggle} className="text-sm px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Toggle theme">
                {theme === 'dark' ? '🌙' : '🌞'}
              </button>
              <Link to={user ? '/u/' + user.username : '/'} className="text-sm">{user ? '@' + user.username : ''}</Link>
              <button onClick={() => { logout(); navigate('/login') }} className="text-sm text-red-600">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm">Login</Link>
              <Link to="/register" className="text-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
`)

// Update tailwind config to enable dark mode via class
write(path.join(root, 'client/tailwind.config.js'), `export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx}'
  ],
  theme: {
    extend: {}
  },
  plugins: []
}
`)

// Wrap ThemeProvider in main.jsx
write(path.join(root, 'client/src/main.jsx'), `import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
)
`)

console.log('Patch applied.')
