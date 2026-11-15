import { useCallback, useEffect, useMemo, useState } from 'react'
import { currentCustomer, endDemoSession, loginCustomer, logoutCustomer, readDemoSession, startDemoSession, updateCustomerProfile } from '../services/authService.js'
import { AuthContext } from './AuthState.js'
export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(readDemoSession)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  useEffect(() => {
    let active = true
    currentCustomer().then(profile => { if (active) setCustomer(profile) })
      .catch(() => {}).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  const signIn = useCallback(async credentials => {
    const profile = await loginCustomer(credentials)
    endDemoSession()
    setAuthError('')
    setCustomer(profile)
  }, [])
  const startDemo = useCallback(() => setCustomer(startDemoSession()), [])
  const signOut = useCallback(async () => {
    try {
      await logoutCustomer()
      endDemoSession()
      setCustomer(null)
      setAuthError('')
    } catch (error) { setAuthError(error.userMessage || 'Sign-out failed. Try again.') }
  }, [])
  const saveProfile = useCallback(async data => {
    const profile = await updateCustomerProfile(data)
    setCustomer(current => current?.id === profile.id ? profile : current)
  }, [])
  const value = useMemo(() => ({ customer, loading, authError, isDemoSession: Boolean(customer && !customer.id), startDemo, signIn, signOut, saveProfile }), [customer, loading, authError, startDemo, signIn, signOut, saveProfile])
  return <AuthContext.Provider value={value}>{authError && <p role="alert">{authError}</p>}{children}</AuthContext.Provider>
}

