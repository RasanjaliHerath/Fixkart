import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' })

export default function CartSummary({ calculation, disabled, multiple }) {
  return <aside className="cart-summary-card">
    <span className="eyebrow">ORDER SUMMARY</span><h2>Cart totals</h2>
    {!disabled && calculation.discounts > 0 && <>
      <div className="cart-summary-row"><span>Original subtotal</span><strong>{money.format(calculation.subtotal)}</strong></div>
      <div className="cart-summary-row"><span>Promotion discount</span><strong>−{money.format(calculation.discounts)}</strong></div>
    </>}
    <div className="cart-summary-row cart-total-row"><span>Items total</span>
      <strong>{disabled ? 'Unavailable' : money.format(calculation.total)}</strong></div>
    {multiple && <p>Checkout handles one cart line per order. Use Buy Now on the product you want to order.</p>}
    {multiple || disabled ? <button className="ro-button primary cart-checkout" type="button" disabled>Proceed to Checkout</button> :
      <Link className="ro-button primary cart-checkout" to="/checkout">Proceed to Checkout <ArrowRight size={16}/></Link>}
    <Link to="/shop" className="cart-continue">Continue shopping</Link>
  </aside>
}
