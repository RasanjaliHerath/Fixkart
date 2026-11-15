import { useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { WishlistContext } from '../../context/WishlistState.js'
import useAuth from '../../hooks/useAuth.js'
import ProductCard from '../../components/products/ProductCard.jsx'
import AccountEmptyState from '../../components/account/AccountEmptyState.jsx'

export default function Wishlist() {
  const { customer } = useAuth()
  const location = useLocation()
  const { products, loading, error, refresh } = useContext(WishlistContext)
  return <section className="account-subpage">
    <header className="account-section-heading"><div><span className="eyebrow">SAVED PRODUCTS</span><h2>My Wishlist</h2>
      <p>Saved items are available across your account.</p></div></header>
    {!customer?.id ? <Link to="/login" state={{ from: location }}>Sign in to view your wishlist</Link> :
      loading ? <p role="status">Loading wishlist…</p> :
      error ? <p role="alert">{error} <button type="button" onClick={refresh}>Retry</button></p> :
      products.length ? <div className="account-wishlist-grid">{products.map(product => <ProductCard key={product.id} product={product}/>)}</div> :
      <AccountEmptyState title="Your Wishlist Is Empty" description="Save products with the heart icon and they will appear here." action="Explore Products" to="/shop" icon={Heart}/>}
  </section>
}
