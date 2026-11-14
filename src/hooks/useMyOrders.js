import { useEffect, useState } from 'react'
import useAuth from './useAuth.js'
import { getMyOrders } from '../services/orderService.js'

export default function useMyOrders() {
  const { customer } = useAuth()
  const customerId = customer?.id
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!customerId) return
    let active = true
    getMyOrders().then(orders => {
      if (active) setResult({ customerId, orders })
    }).catch(error => {
      if (active) setResult({ customerId, error })
    })
    return () => { active = false }
  }, [customerId])

  const current = customerId && result?.customerId === customerId ? result : null
  return {
    orders: current?.orders ?? [],
    loading: Boolean(customerId && !current),
    signInRequired: !customerId || current?.error?.response?.status === 401,
    error: current?.error ? current.error.userMessage || 'Could not load your orders.' : '',
  }
}
