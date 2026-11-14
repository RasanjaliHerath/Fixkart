import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
export default function EmptyCart() { return <div className="cart-empty-v2"><span><ShoppingBag size={26}/></span><h2>Your cart is empty</h2><p>Explore the FixKart catalog and add something useful for your device.</p><Link className="ro-button primary" to="/shop">Browse Products</Link></div> }
