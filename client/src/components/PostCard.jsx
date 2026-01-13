import { useState } from 'react'
import { toggleLike, addComment, deletePost, archivePost } from '../api/posts.js'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import ShareModal from './ShareModal.jsx'

export default function PostCard ({ post, onChange }) {
  const [comment, setComment] = useState('')
  const { user } = useAuth()
  const [liked, setLiked] = useState(() => Boolean(post.likes && user && post.likes.map(String).includes(String((user && (user.id || user._id)) || ''))))
  const [likesCount, setLikesCount] = useState(() => (Array.isArray(post.likes) ? post.likes.length : (post.likesCount || 0)))
  const [shareOpen, setShareOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded mb-6">
      <div className="flex items-center gap-2 p-3">
        <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
          {post.author.avatarUrl ? <img src={post.author.avatarUrl} alt="avatar" /> : null}
        </div>
        <Link to={'/u/' + post.author.username} className="font-semibold">{post.author.username}</Link>
        <div className="ml-auto relative">
          {/* Three-dots options visible to post owner */}
          {user && (String(user.id || user._id) === String(post.author._id || post.author.id)) ? (
            <>
              <button
                onClick={() => setMenuOpen(v => !v)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Post options"
                title="Options"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <circle cx="5" cy="12" r="2" fill="#6b7280" />
                  <circle cx="12" cy="12" r="2" fill="#6b7280" />
                  <circle cx="19" cy="12" r="2" fill="#6b7280" />
                </svg>
              </button>
              {menuOpen ? (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-900 border dark:border-gray-800 rounded shadow-md z-10">
                  <button
                    onClick={async () => {
                      try {
                        await archivePost(post._id)
                        setMenuOpen(false)
                        onChange && onChange({ ...post, _archived: true })
                      } catch (e) {
                        alert(e?.response?.data?.message || 'Failed to archive post')
                      }
                    }}
                    className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"
                  >
                    Archive
                  </button>
                  <button
                    onClick={async () => {
                      if (!confirm('Delete this post? This cannot be undone.')) return
                      try {
                        await deletePost(post._id)
                        setMenuOpen(false)
                        onChange && onChange({ ...post, _deleted: true })
                      } catch (e) {
                        alert(e?.response?.data?.message || 'Failed to delete post')
                      }
                    }}
                    className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 text-red-600"
                  >
                    Delete
                  </button>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
      <img src={post.imageUrl} alt="post" className="w-full max-h-[600px] object-cover bg-gray-50" />
      <div className="p-3">
        <button onClick={async () => { const r = await toggleLike(post._id); setLiked(r.liked); setLikesCount(r.likesCount); onChange && onChange({ ...post, likesCount: r.likesCount }) }} className="text-sm mr-3 text-gray-900 dark:text-gray-100">{liked ? '♥' : '♡'} Like</button>
        <button onClick={() => setShareOpen(true)} className="text-sm mr-3 text-gray-900 dark:text-gray-100">⇪ Share</button>
        <span className="text-sm text-gray-600 dark:text-gray-400">{likesCount} likes</span>
        {post.caption ? <div className="mt-2 text-sm text-gray-900 dark:text-gray-100"><span className="font-semibold mr-2">{post.author.username}</span>{post.caption}</div> : null}
        <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!comment) return; await addComment(post._id, comment); setComment('') }}>
          <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment..." className="flex-1 border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
          <button className="text-sm text-blue-600 dark:text-blue-400">Post</button>
        </form>
      </div>
      {shareOpen ? <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} payload={{ type: 'post', post }} /> : null}
    </div>
  )
}
