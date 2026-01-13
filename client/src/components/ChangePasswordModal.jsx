import { useEffect, useState } from 'react'
import api from '../api/axios.js'

export default function ChangePasswordModal ({ open, onClose, onSuccess }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!open) {
      setCurrentPassword('')
      setNewPassword('')
      setConfirm('')
      setSubmitting(false)
      setError('')
      setSuccess('')
    }
  }, [open])

  if (!open) return null

  async function submit (e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!currentPassword || !newPassword) {
      setError('All fields are required')
      return
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters')
      return
    }
    if (newPassword !== confirm) {
      setError('Passwords do not match')
      return
    }
    try {
      setSubmitting(true)
      await api.put('/users/password', { currentPassword, newPassword })
      setSuccess('Password updated')
      if (onSuccess) onSuccess()
      setTimeout(() => { onClose && onClose() }, 600)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to change password')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form onSubmit={submit} className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[420px] bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4 text-gray-900 dark:text-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Change password</h3>
          <button type="button" onClick={onClose} className="text-gray-600 dark:text-gray-300">✕</button>
        </div>
        <div className="grid gap-2">
          <input type="password" placeholder="Current password" className="border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
          <input type="password" placeholder="New password" className="border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
          <input type="password" placeholder="Confirm new password" className="border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800" value={confirm} onChange={e => setConfirm(e.target.value)} />
        </div>
        {error ? <div className="mt-3 text-sm text-red-600">{error}</div> : null}
        {success ? <div className="mt-3 text-sm text-green-700">{success}</div> : null}
        <div className="mt-4 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-2 rounded border dark:border-gray-800">Cancel</button>
          <button disabled={submitting} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60">{submitting ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}
