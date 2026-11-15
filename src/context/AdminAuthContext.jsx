import { useCallback, useEffect, useMemo, useState } from 'react'
import { authenticateAdmin, checkAdminSession, logoutAdmin, getApiErrorMessage, onAdminSessionExpired } from '../services/api.js'
import { AdminAuthContext } from './AdminAuthState.js'

export function AdminAuthProvider({ children }) {
  const [isAuthenticated, setAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    checkAdminSession().then(() => { if (active) setAuthenticated(true) })
      .catch(() => {}).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  useEffect(() => onAdminSessionExpired(() => {
    setAuthenticated(false)
    setError('Your administrator session expired. Sign in again to continue.')
  }), [])
  const login = useCallback(async (username, password) => {
    setLoading(true); setError('')
    try { await authenticateAdmin(username, password); setAuthenticated(true); return true }
    catch (err) { setError(getApiErrorMessage(err, 'Administrator sign-in failed.')); return false }
    finally { setLoading(false) }
  }, [])
  const logout = useCallback(async () => { await logoutAdmin(); setAuthenticated(false); setError('') }, [])
  const value = useMemo(() => ({ isAuthenticated, loading, error, login, logout, setError }), [isAuthenticated, loading, error, login, logout])
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
