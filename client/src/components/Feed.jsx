import { useEffect, useState } from 'react'
import { getFeed } from '../api/posts.js'
import PostCard from './PostCard.jsx'
import StoryTray from './StoryTray.jsx'

export default function Feed () {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getFeed().then((data) => setPosts(data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center text-gray-500">Loading feed...</div>

  return (
    <div>
      <StoryTray />
      {posts.length === 0 ? <div className="text-center text-gray-500">No posts yet</div> : null}
      {posts.map(p => (
        <PostCard key={p._id} post={p} onChange={(np) => setPosts(ps => (np._deleted || np._archived) ? ps.filter(x => x._id !== p._id) : ps.map(x => x._id === np._id ? np : x))} />
      ))}
    </div>
  )
}
