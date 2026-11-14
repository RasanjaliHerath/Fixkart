import { useContext, useMemo } from 'react'
import { Heart } from 'lucide-react'
import { WishlistContext } from '../../context/WishlistState.js'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import ProductCard from '../../components/products/ProductCard.jsx'
import AccountEmptyState from '../../components/account/AccountEmptyState.jsx'
export default function Wishlist(){const{ids}=useContext(WishlistContext);const{products}=useAdminDemo();const saved=useMemo(()=>products.filter(product=>ids.includes(product.id)),[ids,products]);return <section className="account-subpage"><header className="account-section-heading"><div><span className="eyebrow">SAVED PRODUCTS</span><h2>My Wishlist</h2><p>Saved items use the same wishlist shared with the Shop and product pages.</p></div></header>{saved.length?<div className="account-wishlist-grid">{saved.map(product=><ProductCard key={product.id} product={product}/>)}</div>:<AccountEmptyState title="Your Wishlist Is Empty" description="Save products with the heart icon and they will appear here." action="Explore Products" to="/shop" icon={Heart}/>}</section>}
