import { useEffect, useState } from 'react'
import { quoteOffer } from '../services/promotionService.js'

export default function useCartQuotes(lines, enabled) {
  const key = enabled ? JSON.stringify(lines.map(({ product, quantity, unitPrice }) => [product.id, quantity, unitPrice])) : ''
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!key) return
    let active = true
    Promise.all(JSON.parse(key).map(([id, quantity]) => quoteOffer(id, quantity)))
      .then(quotes => { if (active) setResult({ key, quotes }) })
      .catch(error => { if (active) setResult({ key, error: error.userMessage || 'Prices could not be loaded.' }) })
    return () => { active = false }
  }, [key])
  const current = result?.key === key ? result : null
  return { quotes: current?.quotes, error: current?.error, loading: Boolean(key && !current) }
}
