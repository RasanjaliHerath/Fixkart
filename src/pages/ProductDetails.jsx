import { useContext, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, Heart, ShoppingBag, Truck } from 'lucide-react'
import { motion } from 'motion/react'
import Container from '../components/common/Container.jsx'
import ProductGallery from '../components/product-details/ProductGallery.jsx'
import ProductSpecifications from '../components/product-details/ProductSpecifications.jsx'
import CompatibilityInfo from '../components/product-details/CompatibilityInfo.jsx'
import ProductReviews from '../components/product-details/ProductReviews.jsx'
import RelatedProducts from '../components/product-details/RelatedProducts.jsx'
import QuantitySelector from '../components/product-details/QuantitySelector.jsx'
import useAdminDemo from '../hooks/useAdminDemo.js'
import { CartContext } from '../context/CartState.js'
import { WishlistContext } from '../context/WishlistState.js'
import { getProductById } from '../services/productService.js'
import '../styles/phase5.css'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })
export default function ProductDetails() {
  const { id } = useParams()
  return <ProductDetailsContent key={id} id={id} />
}

function ProductDetailsContent({ id }) {
  const navigate = useNavigate()
  const { products, categories } = useAdminDemo()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    let active = true
    getProductById(id).then((result) => { if (active) setProduct(result) }).catch((error) => {
      if (active) { setProduct(null); setLoadError(error.userMessage || 'Product details could not be loaded.') }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])
  const { items, addItem } = useContext(CartContext)
  const wishlist = useContext(WishlistContext)
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const inCart = items.filter((item) => item.id === product?.id).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  const remainingStock = Math.max(0, (Number(product?.stock) || 0) - inCart)
  const category = categories.find((item) => item.slug === product?.category)?.name || product?.category
  const related = useMemo(() => product ? products.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 4) : [], [product, products])
  if (loading) return <Container className="listing-page"><div className="pdp-error" role="status"><span className="eyebrow">PRODUCT DETAILS</span><h1>Loading product…</h1></div></Container>
  if (!product) return <Container className="listing-page"><div className="pdp-error" role="alert"><span className="eyebrow">{loadError.includes('not found') ? 'PRODUCT NOT FOUND' : 'PRODUCT UNAVAILABLE'}</span><h1>We couldn’t load that product.</h1><p>{loadError || 'The product may have been removed from the catalog.'}</p><Link className="button button-primary" to="/shop">Back to Shop</Link></div></Container>
  const saved = wishlist.ids.includes(product.id)
  const add = (buyNow = false) => {
    const selectedQuantity = Math.min(quantity, remainingStock)
    if (!selectedQuantity) return
    const lineId = buyNow ? `buy-now-${product.id}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`}` : undefined
    try { addItem({ id: product.id, lineId, name: product.name, brand: product.brand, price: product.price, originalPrice: product.originalPrice, image: product.image, stock: product.stock, quantity:selectedQuantity }); setMessage(`${selectedQuantity} × ${product.name} ${buyNow ? 'ready for checkout' : 'added to your cart'}`); if (buyNow) navigate(`/checkout?scope=buy-now&line=${encodeURIComponent(lineId)}`); else window.setTimeout(() => setMessage(''), 2800) } catch { setMessage('The cart could not be updated in this browser. Check local storage space and try again.') }
  }
  return <div className="product-detail-page-v2"><Container>
    <nav className="pdp-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><Link to="/shop">Shop</Link><ChevronRight size={14}/><Link to={`/shop?category=${encodeURIComponent(product.category)}`}>{category}</Link><ChevronRight size={14}/><span aria-current="page">{product.name}</span></nav>
    <motion.section className="pdp-top" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.24}}>
      <ProductGallery product={product}/>
      <div className="pdp-info"><div className="pdp-label-row"><span className="eyebrow">{category}</span><button className={`pdp-wishlist ${saved?'saved':''}`} type="button" aria-label={saved?'Remove from wishlist':`Save ${product.name} to wishlist`} aria-pressed={saved} disabled={wishlist.busy || wishlist.loading} onClick={() => wishlist.toggle(product.id)}><Heart size={17} fill={saved?'currentColor':'none'}/></button></div><h1>{product.name}</h1><p className="pdp-brand">{product.brand}</p><p className="pdp-short-description">{product.description}</p><div className="pdp-price-block"><strong>{money.format(product.price)}</strong></div><div className={`pdp-stock ${remainingStock>0?'available':'unavailable'}`}><span/>{product.stock<=0?'Out of stock':remainingStock>0?`In stock · ${remainingStock} available`:'No additional stock available'}</div>{remainingStock>0&&<div className="pdp-purchase-controls"><div><span className="pdp-control-label">Quantity</span><QuantitySelector value={quantity} max={remainingStock} onChange={setQuantity}/></div><div className="pdp-cta-row"><button type="button" className="ro-button primary" onClick={()=>add(false)} disabled={!remainingStock}><ShoppingBag size={16}/>Add to Cart</button><button type="button" className="ro-button secondary" onClick={()=>add(true)} disabled={!remainingStock}>Buy Now <ArrowRight size={16}/></button></div></div>}{remainingStock===0&&<p className="pdp-out-note">This product is currently out of stock.</p>}{message&&<p className="pdp-cart-message" role="status"><Check size={15}/>{message}</p>}<p className="pdp-delivery-note"><Truck size={16}/>Delivery estimates will be confirmed by the store.</p><div className="pdp-demo-note">Product details and current stock are from the FixKart backend.</div></div>
    </motion.section>
    <div className="pdp-detail-grid"><div><ProductSpecifications product={product}/><CompatibilityInfo product={product}/><section className="pdp-detail-section"><div className="pdp-section-heading"><span className="eyebrow">ABOUT THIS ITEM</span><h2>Description</h2></div><p className="pdp-description">{product.description}</p></section><ProductReviews/></div><aside className="pdp-aside-note"><span className="eyebrow">PRODUCT INFORMATION</span><h3>Catalog details</h3><p>Price, description and stock are loaded from the backend. Compatibility and customer reviews remain demonstration content.</p><Link to="/shop" className="pdp-shop-link">Continue shopping <ArrowRight size={15}/></Link></aside></div>
    <RelatedProducts products={related}/>
  </Container></div>
}
