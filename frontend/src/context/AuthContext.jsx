import React, { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('dsh_user')
      if (saved) setUser(JSON.parse(saved))
    } catch {
      localStorage.removeItem('dsh_user')
      localStorage.removeItem('dsh_token')
    }
    setLoading(false)
  }, [])

  const register = async ({ name, email, password }) => {
    const res = await api.post('/api/auth/register', { name, email, password })
    const { token, user: u } = res.data
    localStorage.setItem('dsh_token', token)
    localStorage.setItem('dsh_user', JSON.stringify(u))
    setUser(u)
    return res.data
  }

  const login = async ({ email, password }) => {
    const res = await api.post('/api/auth/login', { email, password })
    const { token, user: u } = res.data
    localStorage.setItem('dsh_token', token)
    localStorage.setItem('dsh_user', JSON.stringify(u))
    setUser(u)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('dsh_token')
    localStorage.removeItem('dsh_user')
    setUser(null)
  }

  const value = { user, loading, register, login, logout, isAuthenticated: !!user }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
export const useRequireAuth = () => {
  const { user, loading } = useAuth()
  // eslint-disable-next-line no-unused-expressions
  user
  return { user, loading }
}
