import { useEffect, useState } from 'react'
import useAuth from './useAuth.js'
import { getAddresses } from '../services/addressService.js'

export default function useSavedAddresses() {
  const { customer } = useAuth()
  const customerId = customer?.id
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!customerId) return
    let active = true
    getAddresses().then(addresses => {
      if (active) setResult({ customerId, addresses })
    }).catch(error => {
      if (active) setResult({ customerId, error })
    })
    return () => { active = false }
  }, [customerId])

  const current = customerId && result?.customerId === customerId ? result : null
  return {
    addresses: current?.addresses ?? [],
    loading: Boolean(customerId && !current),
    signInRequired: !customerId || current?.error?.response?.status === 401,
    error: current?.error ? current.error.userMessage || 'Could not load your addresses.' : '',
  }
}
