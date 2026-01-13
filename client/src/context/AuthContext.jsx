import { createContext, useEffect, useState } from 'react'
import { me as meApi } from '../api/auth.js'

export const AuthContext = createContext(null)

export function AuthProvider ({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!token)

  useEffect(() => {
    if (!token) return
    meApi().then(setUser).catch(() => {
      setToken(null)
      localStorage.removeItem('token')
    }).finally(() => setLoading(false))
  }, [token])

  const login = (newToken, userData) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
