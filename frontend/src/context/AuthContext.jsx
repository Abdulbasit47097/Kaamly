import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => !!localStorage.getItem('kaamly_token'))

  // On page load, restore the session from the saved token
  useEffect(() => {
    const token = localStorage.getItem('kaamly_token')
    if (!token) return
    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('kaamly_token'))
      .finally(() => setLoading(false))
  }, [])

  const saveSession = ({ token, user }) => {
    localStorage.setItem('kaamly_token', token)
    setUser(user)
    return user
  }

  const login = async (email, password) =>
    saveSession((await api.post('/auth/login', { email, password })).data)

  const register = async (data) =>
    saveSession((await api.post('/auth/register', data)).data)

  const logout = () => {
    localStorage.removeItem('kaamly_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
