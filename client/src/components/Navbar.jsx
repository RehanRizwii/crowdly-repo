import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { useState } from 'react'
import SettingsDrawer from './SettingsDrawer.jsx'
import StoryUploader from './StoryUploader.jsx'
import NotificationsPopover from './NotificationsPopover.jsx'

export default function Navbar () {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [storyOpen, setStoryOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifCount, setNotifCount] = useState(0)
  const [notifMounted, setNotifMounted] = useState(false)
  
  // Left vertical sidebar
  return (
    <nav className="hidden sm:flex sm:flex-col sm:w-[72px] lg:w-60 shrink-0 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-black min-h-screen sticky top-0">
      <div className="p-3 flex items-center gap-2 select-none cursor-default">
        <svg className="w-7 h-7" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <defs>
            <linearGradient id="rg_nav" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f9a8d4"/>
              <stop offset="50%" stopColor="#f472b6"/>
              <stop offset="100%" stopColor="#be185d"/>
            </linearGradient>
          </defs>
          <rect x="96" y="96" width="320" height="320" rx="80" fill="url(#rg_nav)"/>
          <circle cx="340" cy="180" r="18" fill="#fff"/>
          <circle cx="256" cy="256" r="80" fill="none" stroke="#fff" strokeWidth="24"/>
        </svg>
        <span className="hidden lg:inline text-xl font-black bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 bg-clip-text text-transparent font-[cursive] italic tracking-wide">Crowdly</span>
      </div>
      <div className="flex-1 flex flex-col items-center lg:items-stretch gap-1 px-1 py-2">
        {token ? (
          <>
            <Link to="/" className="w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900">
              <span className="inline-flex w-9 h-9 items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="hidden lg:inline text-sm">Home</span>
            </Link>
            <Link to="/search" className="w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900">
              <span className="inline-flex w-9 h-9 items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <circle cx="11" cy="11" r="7" stroke="#d1d5db" strokeWidth="2"/>
                  <path d="M20 20l-3.5-3.5" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </span>
              <span className="hidden lg:inline text-sm">Search</span>
            </Link>
            <Link to="/messages" className="w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900">
              <span className="inline-flex w-9 h-9 items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V6z" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="hidden lg:inline text-sm">Messages</span>
            </Link>
            <button onClick={() => setStoryOpen(true)} className="w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900">
              <span className="inline-flex w-9 h-9 items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M12 5v14M5 12h14" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </span>
              <span className="hidden lg:inline text-sm">Add Story</span>
            </button>
            <button
              onClick={() => setNotifOpen(o => !o)}
              className="relative w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900"
              title="Notifications"
              aria-label="Notifications"
            >
              <span className="inline-flex w-9 h-9 items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M15 17H5a3 3 0 0 1-3-3V9a7 7 0 1 1 14 0v5a3 3 0 0 1-3 3Z" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="hidden lg:inline text-sm">Notifications</span>
              {notifCount > 0 ? (
                <span className="absolute top-2 right-2 bg-pink-600 text-white text-[10px] leading-4 px-1.5 rounded-full min-w-[16px] text-center">
                  {notifCount}
                </span>
              ) : null}
            </button>
            {notifOpen ? (
              <div className="absolute left-[72px] lg:left-60 top-16 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded shadow-lg p-3 text-sm">
                <NotificationsPopover onCountChange={setNotifCount} />
              </div>
            ) : null}

            <button
              onClick={() => setOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900"
              title="Settings"
              aria-label="Settings"
            >
              <span className="inline-flex w-9 h-9 items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="#d1d5db" strokeWidth="2"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.07a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.07a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06A2 2 0 1 1 7.02 3.7l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.07a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0 .33 1.82V9c.72 0 1.31.59 1.31 1.31 0 .72-.59 1.31-1.31 1.31Z" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="hidden lg:inline text-sm">Settings</span>
            </button>

            <Link to="/create" className="w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900">
              <span className="inline-flex w-9 h-9 items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M12 5v14M5 12h14" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </span>
              <span className="hidden lg:inline text-sm">Create</span>
            </Link>

            <Link to={user ? '/u/' + user.username : '/'} className="w-full flex items-center gap-3 px-3 py-3 rounded hover:bg-gray-900">
              <span className="inline-flex w-9 h-9 items-center justify-center rounded-full overflow-hidden bg-gray-800">
                {user?.avatarUrl ? <img src={user.avatarUrl} alt="avatar" /> : <span className="text-xs font-semibold text-gray-300">{(user?.username || 'U')[0].toUpperCase()}</span>}
              </span>
              <span className="hidden lg:inline text-sm">Profile</span>
            </Link>
          </>
        ) : (
          <div className="flex flex-col items-center lg:items-stretch gap-1">
            <Link to="/login" className="px-3 py-2 rounded hover:bg-gray-900 text-sm">Login</Link>
            <Link to="/register" className="px-3 py-2 rounded hover:bg-gray-900 text-sm">Register</Link>
          </div>
        )}
      </div>

      <SettingsDrawer open={open} onClose={() => setOpen(false)} />
      <StoryUploader open={storyOpen} onClose={() => setStoryOpen(false)} onUploaded={() => setStoryOpen(false)} />
    </nav>
  )
}
