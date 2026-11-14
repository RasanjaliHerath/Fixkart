import { useCallback, useMemo, useState } from 'react'
import { WishlistContext } from './WishlistState.js'
function loadWishlist() { try { return JSON.parse(localStorage.getItem('fixkart-wishlist')) || [] } catch { return [] } }
export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(loadWishlist)
  const toggle = useCallback((id) => setIds((current) => {
    const next = current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]
    localStorage.setItem('fixkart-wishlist', JSON.stringify(next))
    return next
  }), [])
  const clear = useCallback(() => { try { localStorage.removeItem('fixkart-wishlist') } catch { /* Keep the live UI usable in storage-restricted browsers. */ }; setIds([]) }, [])
  const value = useMemo(() => ({ ids, toggle, clear }), [ids, toggle, clear])
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}
