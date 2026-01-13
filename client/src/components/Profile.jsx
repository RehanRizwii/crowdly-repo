import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getUserPosts, getPost, getComments, toggleLike, addComment } from '../api/posts.js'
import api from '../api/axios.js'
import { useAuth } from '../hooks/useAuth.js'
import PostArchiveModal from './PostArchiveModal.jsx'
import EditProfileModal from './EditProfileModal.jsx'

export default function Profile () {
  const { username } = useParams()
  const { user: me } = useAuth()
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const isOwner = useMemo(() => Boolean(me && profile && me.username === profile.username), [me, profile])

  // Edit state
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Followers/Following drawer
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerType, setDrawerType] = useState('followers') // 'followers' | 'following'
  function openDrawer (type) { setDrawerType(type); setDrawerOpen(true) }
  function closeDrawer () { setDrawerOpen(false) }

  // Profile page UI state
  const [editOpen, setEditOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [postArchiveOpen, setPostArchiveOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('posts')

  // Post modal state and actions
  const [modalOpen, setModalOpen] = useState(false)
  const [viewingPost, setViewingPost] = useState(null)
  const [modalComments, setModalComments] = useState([])
  const [newComment, setNewComment] = useState('')

  async function openPost (postId) {
    try {
      setModalOpen(true)
      const p = await getPost(postId)
      setViewingPost(p)
      const cs = await getComments(postId)
      setModalComments(cs)
    } catch (e) {
      // fallback
      setModalOpen(false)
    }
  }
  function closeModal () {
    setModalOpen(false)
    setViewingPost(null)
    setModalComments([])
    setNewComment('')
  }
  async function onToggleLike () {
    if (!viewingPost) return
    const r = await toggleLike(viewingPost._id)
    setViewingPost(v => {
      if (!v) return v
      const my = myId
      let likes = Array.isArray(v.likes) ? [...v.likes] : []
      const idx = likes.findIndex(x => String(x) === String(my))
      if (r.liked) { if (idx === -1) likes.push(my) } else { if (idx !== -1) likes.splice(idx, 1) }
      return { ...v, likes, likesCount: r.likesCount }
    })
  }
  async function onAddComment (e) {
    e.preventDefault()
    if (!newComment.trim() || !viewingPost) return
    const c = await addComment(viewingPost._id, newComment.trim())
    setModalComments(prev => [c, ...prev])
    setNewComment('')
  }

  const myId = me?.id || me?._id
  const isFollowing = Array.isArray(profile?.followers) && profile.followers.some(f => String(f._id) === String(myId))
  const followsMe = Array.isArray(profile?.following) && profile.following.some(f => String(f._id) === String(myId))
  const followersCount = Array.isArray(profile?.followers) ? profile.followers.length : 0
  const followingCount = Array.isArray(profile?.following) ? profile.following.length : 0

  async function toggleFollow () {
    if (!profile) return
    try {
      if (isFollowing) {
        await api.post(`/users/${username}/unfollow`)
        setProfile(p => ({ ...p, followers: (p.followers || []).filter(f => String(f._id) !== String(myId)) }))
      } else {
        await api.post(`/users/${username}/follow`)
        setProfile(p => ({ ...p, followers: [ ...(p.followers || []), { _id: myId, username: me?.username, name: me?.name, avatarUrl: me?.avatarUrl } ] }))
      }
    } catch (e) {
      // no-op for now
    }
  }

  async function startMessage () {
    try {
      await api.post('/messages', { toUserId: profile._id })
      window.location.href = '/messages'
    } catch (e) {}
  }

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([
      api.get('/users/' + username).then(r => r.data),
      getUserPosts(username)
    ]).then(([p, ps]) => {
      if (!mounted) return
      setProfile(p)
      setPosts(ps)
      setName(p.name || '')
      setBio(p.bio || '')
    }).finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [username])

  async function saveProfile (e) {
    e.preventDefault()
    setError('')
    const form = new FormData()
    if (avatarFile) form.append('avatar', avatarFile)
    form.append('name', name)
    form.append('bio', bio)
    try {
      setSaving(true)
      const r = await api.put('/users', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setProfile(r.data)
      // reset selected file
      setAvatarFile(null)
    } catch (e) {
      const msg = e?.response?.data?.message || 'Failed to update profile'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="text-center text-gray-500">Loading...</div>
  if (!profile) return <div className="text-center text-red-600">Profile not found</div>

  return (
    <div>
      <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded p-4 mb-6 text-gray-900 dark:text-gray-100">
        <div className="flex items-start gap-6">
          <label className="w-28 h-28 rounded-full bg-gray-200 overflow-hidden shrink-0 relative group cursor-pointer">
            {profile.avatarUrl ? <img src={profile.avatarUrl} alt="avatar" className="w-full h-full object-cover" /> : null}
            {isOwner ? (
              <>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition" />
              </>
            ) : null}
          </label>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div className="text-2xl font-semibold break-all text-gray-900 dark:text-gray-100">{profile.username}</div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <path d="M9 12l2 2 4-4" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="9" stroke="#22c55e" strokeWidth="2" fill="none"/>
              </svg>
            </div>
            <div className="mt-2 flex items-center gap-6 text-sm text-gray-900 dark:text-gray-100">
              <div><span className="font-semibold">{posts.length}</span> posts</div>
              <div><span className="font-semibold">{followersCount}</span> <button onClick={() => openDrawer('followers')} className="underline hover:no-underline">followers</button></div>
              <div><span className="font-semibold">{followingCount}</span> <button onClick={() => openDrawer('following')} className="underline hover:no-underline">following</button></div>
            </div>
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">{profile.name || ''}</div>
            <div className="text-sm text-gray-900 dark:text-gray-100">{profile.bio || ''}</div>
            {isOwner ? (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                <button onClick={() => setEditModalOpen(true)} className="px-4 py-2 rounded bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100">Edit profile</button>
                <button onClick={() => setPostArchiveOpen(true)} className="px-4 py-2 rounded bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100">View archive</button>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2">
                <button onClick={toggleFollow} className={`${isFollowing ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100' : 'bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 text-white'} text-sm px-3 py-1 rounded`}>
                  {isFollowing ? 'Following' : (followsMe ? 'Follow back' : 'Follow')}
                </button>
                <button onClick={startMessage} className="text-sm px-3 py-1 rounded border dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">Message</button>
              </div>
            )}
          </div>
        </div>
        {(isOwner && editOpen) ? (
          <form onSubmit={saveProfile} className="mt-4 grid gap-3">
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Display Name</label>
                <input value={name} onChange={e => setName(e.target.value)} className="w-full border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" placeholder="Your name" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Bio</label>
                <input value={bio} onChange={e => setBio(e.target.value)} className="w-full border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" placeholder="Your bio" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-xs text-gray-600 dark:text-gray-400 flex-1">{avatarFile ? `Selected: ${avatarFile.name}` : 'You can upload a new profile picture.'}</div>
              <label className="text-sm bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 rounded cursor-pointer border dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
                Change Photo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
              </label>
              <button disabled={saving} className="text-sm bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 text-white px-4 py-2 rounded disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
            </div>
            {error ? <div className="text-red-600 text-sm">{error}</div> : null}
          </form>
        ) : null}
      </div>

      {/* Highlights */}
      <div className="mt-6 flex items-center gap-6 overflow-x-auto pb-3">
        {(posts && posts.length > 0 ? posts.slice(0, 8) : []).map(p => (
          <div key={p._id} className="flex flex-col items-center gap-2 shrink-0">
            <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden ring-2 ring-gray-300 dark:ring-gray-700">
              <img src={p.imageUrl} alt="highlight" className="w-full h-full object-cover" />
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 max-w-[64px] truncate">Highlight</div>
          </div>
        ))}
        {posts.length === 0 ? (
          <div className="text-sm text-gray-500">No highlights</div>
        ) : null}
      </div>

      {modalOpen && viewingPost && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/60" onClick={closeModal}></div>
          <div className="absolute inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[900px] bg-white dark:bg-gray-900 border dark:border-gray-800 rounded overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 h-[80vh]">
              <div className="bg-black flex items-center justify-center">
                {viewingPost.imageUrl ? <img src={viewingPost.imageUrl} className="max-w-full max-h-full object-contain" /> : null}
              </div>
              <div className="flex flex-col">
                <div className="p-3 border-b dark:border-gray-800 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                    {viewingPost.author?.avatarUrl ? <img src={viewingPost.author.avatarUrl} alt="avatar" /> : null}
                  </div>
                  <div className="text-sm text-gray-900 dark:text-gray-100">{viewingPost.author?.username}</div>
                  <button onClick={closeModal} className="ml-auto text-gray-600 dark:text-gray-300">✕</button>
                </div>
                <div className="p-3 flex-1 overflow-auto space-y-2">
                  {viewingPost.caption ? <div className="text-sm text-gray-900 dark:text-gray-100"><span className="font-semibold mr-2">{viewingPost.author?.username}</span>{viewingPost.caption}</div> : null}
                  <div className="space-y-2">
                    {modalComments.map(c => (
                      <div key={c._id} className="text-sm text-gray-900 dark:text-gray-100">
                        <span className="font-semibold mr-2">{c.author?.username}</span>{c.text}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-3 border-t dark:border-gray-800">
                  <div className="flex items-center justify-between mb-2">
                    <button onClick={onToggleLike} className="text-sm text-gray-900 dark:text-gray-100">{Array.isArray(viewingPost.likes) && viewingPost.likes.some(id => String(id) === String(myId)) ? '♥ Liked' : '♡ Like'}</button>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{Array.isArray(viewingPost.likes) ? viewingPost.likes.length : (viewingPost.likesCount || 0)} likes</div>
                  </div>
                  <form onSubmit={onAddComment} className="flex gap-2">
                    <input value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Add a comment..." className="flex-1 border dark:border-gray-800 rounded px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100" />
                    <button className="text-sm text-pink-600">Post</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {drawerOpen && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/40" onClick={closeDrawer}></div>
          <div className="absolute right-0 top-0 h-full w-full sm:w-[380px] bg-white dark:bg-gray-900 border-l dark:border-gray-800 shadow-xl">
            <div className="p-4 border-b dark:border-gray-800 flex items-center justify-between">
              <div className="font-semibold text-gray-900 dark:text-gray-100 capitalize">{drawerType}</div>
              <button onClick={closeDrawer} className="text-gray-600 dark:text-gray-300">✕</button>
            </div>
            <div className="p-3 space-y-2 overflow-auto h-[calc(100%-56px)]">
              {((drawerType === 'followers' ? (profile.followers || []) : (profile.following || []))).map(u => (
                <div key={u._id} className="flex items-center justify-between p-2 border dark:border-gray-800 rounded hover:bg-gray-50 dark:hover:bg-gray-800">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                      {u.avatarUrl ? <img src={u.avatarUrl} alt="avatar" /> : null}
                    </div>
                    <div className="truncate text-sm text-gray-900 dark:text-gray-100">{u.username}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a href={'/u/' + u.username} className="text-xs px-2 py-1 rounded border dark:border-gray-800">View</a>
                    <button onClick={async () => { try { await api.post('/messages', { toUserId: u._id }); window.location.href = '/messages' } catch (e) {} }} className="text-xs px-2 py-1 rounded border dark:border-gray-800">Message</button>
                  </div>
                </div>
              ))}
              {((drawerType === 'followers' ? (profile.followers || []) : (profile.following || []))).length === 0 ? (
                <div className="text-sm text-gray-500">No users</div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Tabs + content */}
      <div className="mt-6 border-t dark:border-gray-800">
        <div className="flex items-center justify-center gap-10 -mt-[1px]">
          <button onClick={() => setActiveTab('posts')} className={`${activeTab === 'posts' ? 'border-t-2 border-gray-900 dark:border-gray-100 text-gray-900 dark:text-gray-100' : 'text-gray-500'} px-3 py-3 text-sm inline-flex items-center gap-2`}>
            <span>▦</span> Posts
          </button>
          <button onClick={() => setActiveTab('saved')} className={`${activeTab === 'saved' ? 'border-t-2 border-gray-900 dark:border-gray-100 text-gray-900 dark:text-gray-100' : 'text-gray-500'} px-3 py-3 text-sm inline-flex items-center gap-2`}>
            <span>★</span> Saved
          </button>
          <button onClick={() => setActiveTab('tagged')} className={`${activeTab === 'tagged' ? 'border-t-2 border-gray-900 dark:border-gray-100 text-gray-900 dark:text-gray-100' : 'text-gray-500'} px-3 py-3 text-sm inline-flex items-center gap-2`}>
            <span>@</span> Tagged
          </button>
        </div>
      </div>

      {activeTab === 'posts' ? (
        posts.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto w-16 h-16 rounded-full border-2 border-gray-400 flex items-center justify-center mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M3 15l4-4 4 4 6-6 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="text-xl font-semibold mb-1">Share Photos</div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">When you share photos, they will appear on your profile.</div>
            {isOwner ? <a href="/create" className="text-sm text-pink-600 dark:text-pink-500">Share your first photo</a> : null}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {posts.map(p => (
              <img key={p._id} src={p.imageUrl} onClick={() => openPost(p._id)} className="w-full aspect-square object-cover bg-gray-50 cursor-pointer" />
            ))}
          </div>
        )
      ) : (
        <div className="py-16 text-center text-sm text-gray-600 dark:text-gray-400">Nothing here yet.</div>
      )}

      {postArchiveOpen ? (
        <PostArchiveModal open={postArchiveOpen} onClose={() => setPostArchiveOpen(false)} />
      ) : null}

      {isOwner && editModalOpen ? (
        <EditProfileModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          initialName={profile?.name || ''}
          initialBio={profile?.bio || ''}
          initialAvatarUrl={profile?.avatarUrl || ''}
          onSaved={(updated) => { setProfile(updated); setEditModalOpen(false) }}
        />
      ) : null}
    </div>
  )
}
