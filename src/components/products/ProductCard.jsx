import ProductImage from './ProductImage.jsx'
import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Check, Eye } from 'lucide-react'
import { motion } from 'motion/react'
import { CartContext } from '../../context/CartState.js'
import { WishlistContext } from '../../context/WishlistState.js'
const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })
export default function ProductCard({ product, onQuickView, priceOverride, promotion }) {
  const { items, addItem } = useContext(CartContext)
  const wishlist = useContext(WishlistContext)
  const [message, setMessage] = useState('')
  const isSaved = wishlist.ids.includes(product.id)
  const inCart = items.filter((item) => item.id === product.id).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  const remainingStock = Math.max(0, product.stock - inCart)
  const effectivePrice = Number.isFinite(priceOverride) ? priceOverride : product.price
  const comparePrice = promotion ? product.price : product.originalPrice
  const add = () => { addItem({ id: product.id, lineId: promotion?.id ? `${product.id}::${promotion.id}` : undefined, name: product.name, brand: product.brand, category: product.category, price: effectivePrice, originalPrice: comparePrice, image: product.image, stock: product.stock, offerId: promotion?.id, offerTitle: promotion?.title }); setMessage(`${product.name} added to your cart`); window.setTimeout(() => setMessage(''), 2600) }
  return <motion.article className="product-card" whileHover={{ y: -4 }} transition={{ duration: .18 }}>
    <div className="product-image-wrap"><Link to={`/product/${product.id}`} aria-label={`View details for ${product.name}`}><ProductImage src={product.image} alt={product.name} loading="lazy" /></Link>{(promotion || comparePrice > effectivePrice) && <span className="product-badge">{promotion?.badge || 'Demo deal'}</span>}<button className={`wishlist-button ${isSaved ? 'is-saved' : ''}`} aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} aria-pressed={isSaved} disabled={wishlist.busy || wishlist.loading} onClick={() => wishlist.toggle(product.id)}><Heart size={17} fill={isSaved ? 'currentColor' : 'none'} /></button>{onQuickView && <button className="product-quick-view" onClick={() => onQuickView(product)}><Eye size={15} />Quick View</button>}</div>
    <div className="product-info"><span className="product-category">{product.category.replaceAll('-', ' ')}</span><Link className="product-name" to={`/product/${product.id}`}>{product.name}</Link><span className="product-brand">{product.brand}</span><div className="product-prices"><strong>{money.format(effectivePrice)}</strong>{comparePrice > effectivePrice && <del>{money.format(comparePrice)}</del>}</div>{promotion && comparePrice > effectivePrice && <small className="offer-savings">Save {money.format(comparePrice - effectivePrice)}</small>}<span className={`stock-status ${remainingStock > 0 ? '' : 'out-of-stock'}`}>{product.stock <= 0 ? 'Out of stock' : remainingStock > 0 ? `In stock · ${remainingStock} left` : 'Stock limit in cart'}</span><button className="product-add" onClick={add} disabled={!remainingStock}><ShoppingBag size={15} />Add to Cart</button>{message && <span className="product-status" role="status"><Check size={13} />{message}</span>}</div>
  </motion.article>
}
