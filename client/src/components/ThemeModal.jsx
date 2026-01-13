import { useEffect, useState } from 'react'
import { useTheme } from '../context/ThemeContext.jsx'

export default function ThemeModal ({ open, onClose }) {
  const { theme, toggle } = useTheme()
  const [selected, setSelected] = useState(theme)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) {
      setSelected(theme)
      setSaving(false)
    }
  }, [open, theme])

  if (!open) return null

  async function onSave (e) {
    e?.preventDefault?.()
    try {
      setSaving(true)
      if (selected !== theme) toggle()
      onClose && onClose()
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form onSubmit={onSave} className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[420px] bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4 text-gray-900 dark:text-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Change theme</h3>
          <button type="button" onClick={onClose} className="text-gray-600 dark:text-gray-300">✕</button>
        </div>
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input type="radio" name="theme" value="light" checked={selected === 'light'} onChange={() => setSelected('light')} />
            <span>Light</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="theme" value="dark" checked={selected === 'dark'} onChange={() => setSelected('dark')} />
            <span>Dark</span>
          </label>
        </div>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-2 rounded border dark:border-gray-800">Cancel</button>
          <button disabled={saving || selected === theme} className="px-4 py-2 rounded text-white bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}
