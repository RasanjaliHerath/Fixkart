import { useEffect, useState } from 'react'
import useAuth from './useAuth.js'
import { getMyRepairs } from '../services/repairService.js'

export default function useMyRepairs() {
  const { customer } = useAuth()
  const customerId = customer?.id
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!customerId) return
    let active = true
    getMyRepairs().then(bookings => {
      if (active) setResult({ customerId, bookings })
    }).catch(error => {
      if (active) setResult({ customerId, error })
    })
    return () => { active = false }
  }, [customerId])

  const current = customerId && result?.customerId === customerId ? result : null
  return {
    bookings: current?.bookings ?? [],
    loading: Boolean(customerId && !current),
    signInRequired: !customerId || current?.error?.response?.status === 401,
    error: current?.error ? current.error.userMessage || 'Could not load your bookings.' : '',
  }
}
