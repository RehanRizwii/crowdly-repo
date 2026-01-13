import { useState } from 'react'
import api from '../api/axios.js'
import { useTheme } from '../context/ThemeContext.jsx'
import ChangePasswordModal from './ChangePasswordModal.jsx'
import ThemeModal from './ThemeModal.jsx'
import PrivacyModal from './PrivacyModal.jsx'
import PostArchiveModal from './PostArchiveModal.jsx'
import StoryArchiveModal from './StoryArchiveModal.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useNavigate } from 'react-router-dom'

export default function SettingsDrawer ({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isPrivate, setIsPrivate] = useState(null)
  const { theme, toggle } = useTheme()
  const [themeOpen, setThemeOpen] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [savingPrivacy, setSavingPrivacy] = useState(false)
  const [changingPass, setChangingPass] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [changePassOpen, setChangePassOpen] = useState(false)
  const [postArchiveOpen, setPostArchiveOpen] = useState(false)
  const [storyArchiveOpen, setStoryArchiveOpen] = useState(false)

  async function loadPrivacyIfNeeded () {
    if (isPrivate === null) {
      try {
        const me = await api.get('/auth/me')
        setIsPrivate(!!me.data.isPrivate)
      } catch {}
    }
  }

  async function savePrivacy () {
    setMessage('')
    setError('')
    try {
      setSavingPrivacy(true)
      const r = await api.put('/users/privacy', { isPrivate })
      setIsPrivate(r.data.isPrivate)
      setMessage('Privacy updated')
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to update privacy')
    } finally { setSavingPrivacy(false) }
  }

  async function changePassword () {
    // legacy inline change function retained for safety, unused now
    setMessage('')
    setError('')
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters'); return
    }
    try {
      setChangingPass(true)
      await api.put('/users/password', { currentPassword, newPassword })
      setMessage('Password updated')
      setCurrentPassword('')
      setNewPassword('')
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to change password')
    } finally { setChangingPass(false) }
  }

  return (
    <div className={`fixed inset-0 z-40 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/30 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} onClick={onClose} />
      <div className={`absolute inset-y-0 left-0 w-full sm:w-96 bg-white dark:bg-gray-900 shadow-xl transform transition-transform ${open ? 'translate-x-0' : '-translate-x-full'}`} onTransitionEnd={loadPrivacyIfNeeded}>
        <div className="p-4 border-b dark:border-gray-800 flex items-center justify-between">
          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Settings</div>
          <button onClick={onClose} className="text-gray-600 dark:text-gray-300">✕</button>
        </div>
        <div className="p-4 space-y-6 text-gray-900 dark:text-gray-100">
          <section>
            <h3 className="text-sm font-semibold mb-2">Appearance</h3>
            <div className="flex items-center justify-between border dark:border-gray-800 rounded p-3 mb-4">
              <div>
                <div className="text-sm font-medium">Theme</div>
                <div className="text-xs text-gray-500">Switch between light and dark mode.</div>
              </div>
              <button onClick={() => setThemeOpen(true)} className="text-sm px-3 py-1 rounded bg-gray-100 dark:bg-gray-800">{theme === 'dark' ? 'Dark' : 'Light'}</button>
            </div>
            <h3 className="text-sm font-semibold mb-2">Privacy</h3>
            <button onClick={() => setPrivacyOpen(true)} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500">Privacy options</button>
          </section>

          <section>
            <h3 className="text-sm font-semibold mb-2">Change password</h3>
            <button onClick={() => setChangePassOpen(true)} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500">Change password</button>
          </section>

          <section>
            <h3 className="text-sm font-semibold mb-2">Archive</h3>
            <div className="flex items-center gap-2">
              <button onClick={() => setPostArchiveOpen(true)} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500">Post archive</button>
              <button onClick={() => setStoryArchiveOpen(true)} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500">Story archive</button>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold mb-2">Account</h3>
            <div className="flex items-center justify-between border dark:border-gray-800 rounded p-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                  {user?.avatarUrl ? <img src={user.avatarUrl} alt="avatar" /> : null}
                </div>
                <div className="text-sm">
                  <div className="font-medium text-gray-900 dark:text-gray-100">{user?.username || 'Profile'}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Manage your account</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { onClose(); navigate(user ? '/u/' + user.username : '/'); }}
                  className="px-3 py-1.5 rounded text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  Profile
                </button>
                <button
                  onClick={() => { onClose(); logout(); navigate('/login'); }}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
                  title="Logout"
                  aria-label="Logout"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path d="M16 17l5-5-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 19a7 7 0 1 1 0-14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
          </section>

          {(message || error) && (
            <div className={`text-sm ${error ? 'text-red-600' : 'text-green-700'}`}>{error || message}</div>
          )}

          <div className="pt-4 mt-2 border-t dark:border-gray-800 text-center">
            <div className="text-xs text-gray-500 dark:text-gray-400">Powered by <span className="font-semibold text-gray-700 dark:text-gray-200">MD REHAN</span></div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Developers <span className="font-semibold text-gray-700 dark:text-gray-200">MD REHAN,LAWKUSH SINGH,APURVA ARYA</span></div>
          </div>
        </div>
      </div>
      {changePassOpen ? (
        <ChangePasswordModal
          open={changePassOpen}
          onClose={() => setChangePassOpen(false)}
          onSuccess={() => setMessage('Password updated')}
        />
      ) : null}
      {themeOpen ? (
        <ThemeModal open={themeOpen} onClose={() => setThemeOpen(false)} />
      ) : null}
      {privacyOpen ? (
        <PrivacyModal
          open={privacyOpen}
          onClose={() => setPrivacyOpen(false)}
          initialValue={isPrivate}
          onSaved={(val) => { setIsPrivate(val); setMessage('Privacy updated') }}
        />
      ) : null}
      {postArchiveOpen ? (
        <PostArchiveModal open={postArchiveOpen} onClose={() => setPostArchiveOpen(false)} />
      ) : null}
      {storyArchiveOpen ? (
        <StoryArchiveModal open={storyArchiveOpen} onClose={() => setStoryArchiveOpen(false)} />
      ) : null}
    </div>
  )
}
