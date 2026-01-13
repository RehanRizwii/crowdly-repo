import { useEffect, useMemo, useState } from 'react'
import api from '../api/axios.js'

export default function EditProfileModal ({
  open,
  onClose,
  initialName = '',
  initialBio = '',
  initialAvatarUrl = '',
  onSaved
}) {
  const [name, setName] = useState(initialName)
  const [bio, setBio] = useState(initialBio)
  const [avatarFile, setAvatarFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setName(initialName || '')
      setBio(initialBio || '')
      setAvatarFile(null)
      setSaving(false)
      setError('')
    }
  }, [open, initialName, initialBio])

  const previewUrl = useMemo(() => {
    if (avatarFile) return URL.createObjectURL(avatarFile)
    return initialAvatarUrl || ''
  }, [avatarFile, initialAvatarUrl])

  useEffect(() => {
    return () => {
      if (avatarFile) URL.revokeObjectURL(previewUrl)
    }
  }, [avatarFile, previewUrl])

  if (!open) return null

  async function onSubmit (e) {
    e?.preventDefault?.()
    setError('')
    const form = new FormData()
    if (avatarFile) form.append('avatar', avatarFile)
    form.append('name', name)
    form.append('bio', bio)
    try {
      setSaving(true)
      const r = await api.put('/users', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      onSaved && onSaved(r.data)
      onClose && onClose()
    } catch (e) {
      const msg = e?.response?.data?.message || 'Failed to update profile'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <form onSubmit={onSubmit} className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[560px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Edit profile</div>
          <button type="button" onClick={onClose} className="text-gray-600 dark:text-gray-300">✕</button>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-800">
              {previewUrl ? <img src={previewUrl} alt="avatar" className="w-full h-full object-cover" /> : null}
            </div>
            <label className="px-3 py-2 rounded text-sm bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 cursor-pointer border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              Change photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
            </label>
            {avatarFile ? <div className="text-xs text-gray-500 dark:text-gray-400">{avatarFile.name}</div> : null}
          </div>

          <div>
            <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Display Name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full border border-gray-200 dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Bio</label>
            <input value={bio} onChange={e => setBio(e.target.value)} className="w-full border border-gray-200 dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" placeholder="Your bio" />
          </div>

          {error ? <div className="text-sm text-red-600">{error}</div> : null}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-2 rounded border border-gray-200 dark:border-gray-800 text-sm">Cancel</button>
          <button disabled={saving} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}
