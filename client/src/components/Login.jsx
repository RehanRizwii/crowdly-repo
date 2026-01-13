import { useState } from 'react'
import { login as loginApi } from '../api/auth.js'
import { useAuth } from '../hooks/useAuth.js'
import { Link, useNavigate } from 'react-router-dom'

export default function Login () {
  const { login } = useAuth()
  const [form, setForm] = useState({ emailOrUsername: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function submit (e) {
    e.preventDefault()
    setError('')
    try {
      setSubmitting(true)
      const res = await loginApi(form)
      login(res.token, res.user)
      navigate('/')
    } catch (e) {
      const msg = e?.response?.data?.message || 'Invalid credentials'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 bg-gray-50 dark:bg-black">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:block">
          <div className="rounded-2xl overflow-hidden shadow-xl border dark:border-gray-800">
            <img src="https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop" alt="Visual 1" className="object-cover w-full aspect-[4/5]" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://picsum.photos/800/1000?random=1' }} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <img src="https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=600&auto=format&fit=crop" alt="Visual 2" className="rounded-xl object-cover w-full aspect-square" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://picsum.photos/600?random=2' }} />
            <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=600&auto=format&fit=crop" alt="Visual 3" className="rounded-xl object-cover w-full aspect-square" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://picsum.photos/600?random=3' }} />
            <img src="https://images.unsplash.com/photo-1514791148394-eac2b88e5231?q=80&w=600&auto=format&fit=crop" alt="Visual 4" className="rounded-xl object-cover w-full aspect-square" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://picsum.photos/600?random=4' }} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border dark:border-gray-800 p-8">
          <div className="flex items-center justify-center mb-6 select-none">
            <InstaLogo className="w-10 h-10 mr-2" />
            <div className="text-3xl font-black bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 bg-clip-text text-transparent font-[cursive] italic tracking-wide">Crowdly</div>
          </div>
          <h1 className="text-center text-gray-700 dark:text-gray-100 font-semibold mb-2">Welcome back</h1>
          <p className="text-center text-sm text-gray-500 mb-6">Login to continue.</p>
          <form onSubmit={submit} className="space-y-3">
            <input className="w-full border dark:border-gray-800 bg-white dark:bg-gray-800 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400" placeholder="Email or username" value={form.emailOrUsername} onChange={e => setForm({ ...form, emailOrUsername: e.target.value })} />
            <input type="password" className="w-full border dark:border-gray-800 bg-white dark:bg-gray-800 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            {error ? <div className="text-red-600 text-sm">{error}</div> : null}
            <button disabled={submitting} className="w-full py-2 rounded text-white font-semibold bg-gradient-to-r from-pink-500 via-purple-600 to-yellow-500 shadow hover:opacity-95 disabled:opacity-60">{submitting ? 'Signing in...' : 'Login'}</button>
          </form>
          <div className="text-sm text-center mt-4 text-gray-600">Don't have an account? <Link to="/register" className="text-pink-600 hover:underline">Register</Link></div>
        </div>
      </div>
    </div>
  )
}

function InstaLogo ({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <linearGradient id="ig2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f9a8d4"/>
          <stop offset="50%" stopColor="#f472b6"/>
          <stop offset="100%" stopColor="#be185d"/>
        </linearGradient>
      </defs>
      <rect x="64" y="64" width="384" height="384" rx="96" fill="url(#ig2)"/>
      <circle cx="352" cy="160" r="24" fill="#fff"/>
      <circle cx="256" cy="256" r="96" fill="none" stroke="#fff" strokeWidth="32"/>
    </svg>
  )
}
