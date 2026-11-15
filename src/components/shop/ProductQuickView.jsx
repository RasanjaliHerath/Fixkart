import { motion, useIsPresent, useReducedMotion } from 'motion/react'
import ProductImage from '../products/ProductImage.jsx'
import { useContext, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { X, Heart, ShoppingBag, Check } from 'lucide-react'
import { CartContext } from '../../context/CartState.js'
import { WishlistContext } from '../../context/WishlistState.js'
import { devices } from '../../data/devices.js'
const price = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })
export default function ProductQuickView({ product, onClose }) {
  const present = useIsPresent()
  const reduced = useReducedMotion()
  const closeRef = useRef(null); const [quantity, setQuantity] = useState(1); const [status, setStatus] = useState(''); const cart = useContext(CartContext); const wishlist = useContext(WishlistContext); const saved = wishlist.ids.includes(product.id); const inCart = cart.items.find((item) => item.id === product.id)?.quantity || 0; const remainingStock = Math.max(0, product.stock - inCart)
  useEffect(() => {
    if (!present) return
    const previous = document.activeElement; const oldOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; closeRef.current?.focus()
    const handleKey = (event) => { if (event.key === 'Escape') onClose(); if (event.key === 'Tab') { const focusable = [...document.querySelectorAll('.quick-view-dialog button:not(:disabled),.quick-view-dialog a[href],.quick-view-dialog input:not(:disabled)')]; const first = focusable[0]; const last = focusable.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() } } }
    document.addEventListener('keydown', handleKey)
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', handleKey); previous?.focus?.() }
  }, [onClose, present])
  const add = () => { cart.addItem({ id: product.id, name: product.name, brand: product.brand, category: product.category, price: product.price, image: product.image, stock: product.stock, quantity }); setStatus(`${quantity} ${product.name} added to your cart`) }
  const compatible = (product.compatibleDevices || []).map((id) => devices.find((device) => device.id === id)).filter(Boolean)
  const backdrop = (event) => { if (event.target === event.currentTarget) onClose() }
  return <motion.div className="quick-view-backdrop" onMouseDown={backdrop} inert={!present}
    style={{ pointerEvents: present ? undefined : 'none' }}
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    transition={{ duration: reduced ? 0 : .18 }}><motion.section initial={reduced ? false : { y: 6, scale: .99 }} animate={{ y: 0, scale: 1 }} transition={{ duration: reduced ? 0 : .22 }} className="quick-view-dialog" role="dialog" aria-modal="true" aria-labelledby="quick-view-title" onMouseDown={(event) => event.stopPropagation()}><button className="quick-view-close" ref={closeRef} aria-label="Close quick view" onClick={onClose}><X size={20} /></button><div className="quick-view-image"><ProductImage src={product.image} alt={product.name} /></div><div className="quick-view-details"><span className="eyebrow">{product.category.replaceAll('-', ' ')}</span><h2 id="quick-view-title">{product.name}</h2><p className="quick-view-brand">Brand: {product.brand}</p><strong className="quick-view-price">{price.format(product.price)}</strong><p>{product.description}</p><p className={remainingStock ? 'quick-view-stock' : 'quick-view-stock out-of-stock'}>{product.stock > 0 ? remainingStock > 0 ? `In stock · ${remainingStock} remaining (demo)` : 'Stock limit already in cart' : 'Out of stock'}</p>{product.compatibilityType === 'universal' ? <p className="quick-compatibility">Compatibility: Universal accessory</p> : compatible.length > 0 && <p className="quick-compatibility">Compatible with: {compatible.map((device) => device.name).join(', ')}</p>}<div className="quick-actions"><label>Quantity<input type="number" min="1" max={Math.max(remainingStock, 1)} value={quantity} disabled={!remainingStock} onChange={(event) => setQuantity(Math.min(remainingStock, Math.max(1, Number(event.target.value) || 1)))} /></label><button className="button button-primary" disabled={!remainingStock} onClick={add}><ShoppingBag size={16} />Add to Cart</button><button className={`wishlist-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved} disabled={wishlist.busy || wishlist.loading} onClick={() => wishlist.toggle(product.id)}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button></div>{status && <p role="status" className="quick-status"><Check size={15} />{status}</p>}<Link className="quick-details-link" to={`/product/${product.id}`} onClick={onClose}>View Full Details</Link></div></motion.section></motion.div>
}
