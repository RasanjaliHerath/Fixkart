import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { WishlistContext } from './WishlistState.js'
import useAuth from '../hooks/useAuth.js'
import { addWishlistProduct, getWishlist, removeWishlistProduct } from '../services/wishlistService.js'

export function WishlistProvider({ children }) {
  const { customer, loading } = useAuth()
  return <CustomerWishlist key={customer?.id ?? 'guest'} customerId={customer?.id} sessionLoading={loading}>
    {children}
  </CustomerWishlist>
}

function CustomerWishlist({ children, customerId, sessionLoading }) {
  const location = useLocation()
  const wishlistPage = location.pathname === '/profile/wishlist'
  const navigate = useNavigate()
  const [products, setProducts] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const version = useRef(0)
  const signIn = () => navigate('/login', { state: { from: location } })

  useEffect(() => {
    if (!customerId || pending.current) return
    let active = true
    const requestedVersion = version.current
    getWishlist().then(items => { if (active && requestedVersion === version.current) setProducts(items) })
      .catch(error => { if (active && requestedVersion === version.current) setLoadError(error.userMessage || 'Wishlist could not be loaded.') })
    return () => { active = false }
  }, [customerId, revision, wishlistPage])

  const refresh = useCallback(() => {
    if (pending.current) return
    setProducts(null)
    setLoadError('')
    setRevision(current => current + 1)
  }, [])

  async function toggle(id) {
    if (sessionLoading || pending.current) return
    if (!customerId) { signIn(); return }
    if (!products) { refresh(); return }
    pending.current = true
    version.current += 1
    setBusy(true)
    setFeedback(null)
    const key = String(id)
    const exists = products.some(product => product.id === key)
    try {
      if (exists) {
        await removeWishlistProduct(key)
        setProducts(previous => previous.filter(product => product.id !== key))
      } else {
        const product = await addWishlistProduct(key)
        setProducts(previous => [product, ...previous.filter(item => item.id !== key)])
      }
      setFeedback({ text: exists ? 'Removed from your wishlist.' : 'Saved to your wishlist.' })
    } catch (error) {
      if (error.response?.status === 401) { signIn(); return }
      setFeedback({ error: true, text: error.userMessage || 'Wishlist could not be updated.' })
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  const loading = sessionLoading || Boolean(customerId && !products && !loadError)
  return <WishlistContext.Provider value={{
    ids: products?.map(product => product.id) ?? [], products: products ?? [], loading,
    error: loadError, busy, toggle, refresh,
  }}>
    {feedback && <p className="account-inline-message" role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
    {children}
  </WishlistContext.Provider>
}
