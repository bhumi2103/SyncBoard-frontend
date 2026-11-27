import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, clearToken, getToken, setToken } from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))
  const [serverError, setServerError] = useState(false)

  const restore = useCallback(async () => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    setLoading(true)
    setServerError(false)
    try {
      const { user } = await api.me()
      setUser(user)
    } catch (err) {
      if (err.status === 401) clearToken() 
      else setServerError(true) 
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    restore()
  }, [restore])

  const login = useCallback((token, nextUser) => {
    setToken(token)
    setUser(nextUser)
    setServerError(false)
  }, [])

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, serverError, retry: restore, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
