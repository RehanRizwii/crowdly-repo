import { useState } from 'react'
import { createPost } from '../api/posts.js'
import { useNavigate } from 'react-router-dom'

export default function CreatePost () {
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function submit (e) {
    e.preventDefault()
    if (!file) return
    setSubmitting(true)
    const form = new FormData()
    form.append('image', file)
    form.append('caption', caption)
    try {
      await createPost(form)
      navigate('/')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4 text-gray-900 dark:text-gray-100">
      <h2 className="text-lg font-semibold mb-3">Create Post</h2>
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="mb-3 text-sm" />
      <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Write a caption..." className="w-full border dark:border-gray-800 rounded p-2 mb-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
      <button disabled={submitting} className="bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 text-white px-4 py-2 rounded disabled:opacity-60">{submitting ? 'Posting...' : 'Post'}</button>
    </form>
  )
}
