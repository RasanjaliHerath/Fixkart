import { AnimatePresence } from 'motion/react'
import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ChevronRight, X } from 'lucide-react'
import Container from '../components/common/Container.jsx'
import CartItem from '../components/cart/CartItem.jsx'
import CartSummary from '../components/cart/CartSummary.jsx'
import EmptyCart from '../components/cart/EmptyCart.jsx'
import { CartContext } from '../context/CartState.js'
import { applyServerQuotes, calculateCart, cartLineKey } from '../utils/cartUtils.js'
import useCartQuotes from '../hooks/useCartQuotes.js'
import useAdminDemo from '../hooks/useAdminDemo.js'
import '../styles/phase5.css'

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart } = useContext(CartContext)
  const { products, productsLoading, productsError, refreshProducts } = useAdminDemo()
  useEffect(() => {
    refreshProducts().catch(() => {})
  }, [refreshProducts])
  const cart = useContext(CartContext)
  const [confirmClear, setConfirmClear] = useState(false)
  const [storageError, setStorageError] = useState('')
  useEffect(() => { if (!productsLoading && !productsError) cart.syncProducts(products) }, [cart, products, productsLoading, productsError])
  const base = calculateCart(items, undefined, products, true)
  const pricing = useCartQuotes(base.lines, !productsLoading && !productsError)
  const calculation = applyServerQuotes(base, pricing.quotes)
  const blocksCheckout = calculation.warnings.some((warning)=>/stock|quantity/i.test(warning.message))
  const remove = (key) => { try { removeItem(key); setStorageError('') } catch { setStorageError('The cart could not be updated in this browser. Check local storage space and try again.') } }
  const changeQuantity = (key, value) => { try { updateQuantity(key, value); setStorageError('') } catch { setStorageError('The cart could not be updated in this browser. Check local storage space and try again.') } }
  const clear = () => { try { clearCart(); setConfirmClear(false); setStorageError('') } catch { setStorageError('The cart could not be cleared in this browser.') } }
  return <div className="cart-page-v2"><Container><nav className="pdp-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><span aria-current="page">Cart</span></nav><header className="cart-page-heading"><div><span className="eyebrow">YOUR FIXKART</span><h1>Shopping Cart</h1><p>Review your items and current catalog prices.</p></div>{items.length>0&&<button className="cart-clear-button" type="button" onClick={()=>setConfirmClear(true)}><X size={15}/>Clear Cart</button>}</header>
    {productsLoading&&<p role="status">Checking current product availability…</p>}{productsError&&<p className="cart-page-error" role="alert">{productsError}</p>}{pricing.loading && <p role="status">Checking offers…</p>}{pricing.error && <p role="alert">{pricing.error}</p>}{storageError&&<p className="cart-page-error" role="alert">{storageError}</p>}
    {calculation.warnings.length>0&&<div className="cart-warnings" role="status"><AlertTriangle size={17}/><div><strong>Cart items need attention</strong>{calculation.warnings.map((warning,index)=><p key={`${warning.key}-${index}`}>{warning.message}{items.some((item)=>cartLineKey(item)===warning.key)&&<button type="button" onClick={()=>remove(warning.key)}>Remove item</button>}</p>)}</div></div>}
    {!items.length?<EmptyCart/>:<div className="cart-layout-v2"><section className="cart-items-v2" aria-label="Cart items"><AnimatePresence>{calculation.lines.map((row)=><CartItem key={row.lineKey} row={row} warning={calculation.warnings.find((issue)=>issue.key===row.lineKey)?.message} onQuantity={(value)=>changeQuantity(row.lineKey,value)} onRemove={()=>remove(row.lineKey)}/>)}</AnimatePresence></section><CartSummary multiple={items.length > 1} calculation={calculation} disabled={pricing.loading||Boolean(pricing.error)||productsLoading||Boolean(productsError)||!calculation.lines.length||blocksCheckout||Boolean(calculation.warnings.length)}/></div>}
    </Container>
    {confirmClear&&<div className="phase5-modal-backdrop" role="presentation"><section className="phase5-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="clear-cart-title" aria-describedby="clear-cart-copy"><span className="eyebrow">CART ACTION</span><h2 id="clear-cart-title">Clear your cart?</h2><p id="clear-cart-copy">This removes all current cart items from this browser.</p><div><button type="button" className="ro-button secondary" onClick={()=>setConfirmClear(false)}>Keep Items</button><button type="button" className="ro-button primary" onClick={clear}>Clear Cart</button></div></section></div>}
  </div>
}
