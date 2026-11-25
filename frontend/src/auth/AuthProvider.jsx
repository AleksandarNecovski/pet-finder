import { useState, useCallback, useMemo } from 'react'
import { api } from '../api'
import { AuthContext } from './authContext'

function readStoredUser() {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem('token') ? readStoredUser() : null,
  )

  const login = useCallback(async (credentials) => {
    const data = await api.login(credentials)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
  }, [])

  // Registers, then logs in right away
  const register = useCallback(
    async (form) => {
      await api.register(form)
      await login({ email: form.email, password: form.password })
    },
    [login],
  )

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, register, logout }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}