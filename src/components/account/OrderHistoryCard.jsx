import { Link } from 'react-router-dom'
import { ArrowUpRight, Package } from 'lucide-react'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' })

export default function OrderHistoryCard({ order }) {
  return <article className="history-card">
    <header className="history-card-head">
      <span className="history-type-icon"><Package size={18}/></span>
      <div><small>{new Date(order.orderDate).toLocaleDateString()}</small><h3>Order #{order.id}</h3></div>
      <span className="history-status">{order.status.replaceAll('_', ' ')}</span>
    </header>
    <div className="history-card-summary">
      <span>{order.quantity} {order.quantity === 1 ? 'item' : 'items'}</span>
      <strong>{money.format(order.totalPrice)}</strong>
    </div>
    {Number(order.discount) > 0 && <p>Original {money.format(order.originalTotal)} · Discount {money.format(order.discount)}</p>}
    <p className="history-product-preview">{order.productName} × {order.quantity}</p>
    <footer><Link to={`/order-confirmation/${order.id}`}>View Details <ArrowUpRight size={14}/></Link></footer>
  </article>
}
