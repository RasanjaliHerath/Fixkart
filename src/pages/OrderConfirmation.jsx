import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getCheckoutReceipt } from '../services/orderService.js'
import { Link, useParams } from 'react-router-dom'
import { Check, ChevronRight, Home, PackageCheck } from 'lucide-react'
import { motion } from 'motion/react'
import Container from '../components/common/Container.jsx'
import OrderConfirmationDetails from '../components/orders/OrderConfirmationDetails.jsx'
import { getDemoOrder } from '../services/orderService.js'
import '../styles/phase5.css'
function DemoConfirmation(){const {reference}=useParams();const order=getDemoOrder(reference||'');return <Container className="order-confirmation-page"><nav className="pdp-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><span>Order Confirmation</span></nav>{order?<motion.section className="order-confirmation-card" initial={{opacity:0,y:9}} animate={{opacity:1,y:0}}><div className="order-success-icon"><Check size={28}/></div><span className="eyebrow">DEMO ORDER SAVED</span><h1>Demo Order Created Successfully</h1><p>Your order has been saved in this browser for demonstration purposes.</p><div className="order-reference-label">DEMO ORDER REFERENCE<strong>{order.reference}</strong></div><div className="order-status-pill"><PackageCheck size={16}/>{order.status}</div><OrderConfirmationDetails order={order}/></motion.section>:<section className="order-confirmation-missing"><span className="eyebrow">DEMO ORDER NOT FOUND</span><h1>This order is not saved in this browser</h1><p>It may have been cleared from local browser storage or the reference may be incorrect.</p><div><Link className="ro-button primary" to="/track-order">Track an Order</Link><Link className="ro-button secondary" to="/shop"><Home size={15}/>Continue Shopping</Link></div></section>}</Container>}

export default function OrderConfirmation() {
  const { reference } = useParams()
  return /^\d+$/.test(reference || '') ? <SavedReceipt key={reference} id={reference} /> : <DemoConfirmation />
}

function SavedReceipt({ id }) {
  const [receipt, setReceipt] = useState(null)
  const [error, setError] = useState(null)
  const location = useLocation()
  useEffect(() => {
    let active = true
    getCheckoutReceipt(id).then(data => { if (active) setReceipt(data) })
      .catch(err => { if (active) setError(err) })
    return () => { active = false }
  }, [id])
  return <Container className="order-confirmation-page">
    <section className="order-confirmation-card">
      {error ? <>
        <h1>Order details unavailable</h1><p role="alert">{error.userMessage}</p>
        {error.response?.status === 401 && <Link to="/login" state={{ from: location }}>Sign in to view this order</Link>}
      </> : receipt ? <>
        <div className="order-success-icon"><Check size={28}/></div>
        <h1>Order #{receipt.id}</h1>
        <p>{receipt.productName} × {receipt.quantity}</p>
        {Number(receipt.discount) > 0 && <p>Original subtotal LKR {Number(receipt.originalTotal).toFixed(2)} · Discount LKR {Number(receipt.discount).toFixed(2)}</p>}
        <p>Total {new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(receipt.totalPrice)}</p>
        <div className="order-status-pill"><PackageCheck size={16}/>{receipt.status}</div>
        {location.state?.cartWarning && <p role="alert">{location.state.cartWarning}</p>}
      </> : <p role="status">Loading your order…</p>}
      <Link className="ro-button secondary" to="/shop">Continue Shopping</Link>
    </section>
  </Container>
}
