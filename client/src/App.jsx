import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth } from './hooks/useAuth.js'
import Feed from './components/Feed.jsx'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import CreatePost from './components/CreatePost.jsx'
import Profile from './components/Profile.jsx'
import Navbar from './components/Navbar.jsx'
import Messages from './components/Messages.jsx'
import Search from './components/Search.jsx'
import RightRail from './components/RightRail.jsx'

function PrivateRoute ({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App () {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-black text-gray-900 dark:text-gray-100">
      <div className="flex">
        {/* Left sidebar */}
        <Navbar />
        {/* Center + Right columns */}
        <main className="flex-1">
          <div className="mx-auto max-w-[1150px] px-4 sm:px-6 lg:px-8">
            <div className="flex gap-8">
              {/* Center feed column */}
              <div className="flex-1 max-w-[700px] w-full py-6">
                <Routes>
                  <Route path="/" element={<PrivateRoute><Feed /></PrivateRoute>} />
                  <Route path="/create" element={<PrivateRoute><CreatePost /></PrivateRoute>} />
                  <Route path="/messages" element={<PrivateRoute><Messages /></PrivateRoute>} />
                  <Route path="/search" element={<PrivateRoute><Search /></PrivateRoute>} />
                  <Route path="/u/:username" element={<PrivateRoute><Profile /></PrivateRoute>} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="*" element={<div className="text-center text-gray-500 dark:text-gray-400">404 - Not Found <Link className="text-pink-600" to="/">Go Home</Link></div>} />
                </Routes>
              </div>
              {/* Right suggestions panel */}
              <aside className="hidden lg:block w-[360px] py-6">
                <RightRail />
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
