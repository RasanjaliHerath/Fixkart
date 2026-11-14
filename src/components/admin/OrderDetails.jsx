import { X } from 'lucide-react'
import StatusBadge from './StatusBadge.jsx'
const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })

export default function OrderDetails({ order, onClose }) {
  return <div className="admin-dialog-backdrop" role="presentation"><section className="admin-dialog admin-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="order-detail-title">
    <header><div><span className="admin-eyebrow">BACKEND ORDER</span><h2 id="order-detail-title">Order #{order.id}</h2></div><button className="admin-icon-button" aria-label="Close order details" onClick={onClose}><X size={18}/></button></header>
    <div className="admin-detail-grid"><span>Status<StatusBadge status={order.status}/></span><span>Customer<strong>{order.customer?.name || 'Not provided'}</strong></span><span>Email<strong>{order.customer?.email || 'Not provided'}</strong></span><span>Date<strong>{order.orderDate ? new Date(order.orderDate).toLocaleString() : 'Not provided'}</strong></span><span>Order type<strong>{order.type}</strong></span><span>Total<strong>{money.format(Number(order.totalPrice) || 0)}</strong></span></div>
    <p>Delivery address: {order.deliveryAddress || 'Not recorded'}</p>
    <h3>Product</h3><ul className="admin-detail-items"><li><span>{order.product?.name || 'Unavailable'} × {order.quantity}</span><strong>{money.format(Number(order.totalPrice) || 0)}</strong></li></ul>
  </section></div>
}
