import { Check } from 'lucide-react'

export default function OrderTrackingTimeline({ status }) {
  const label = status === 'PLACED' ? 'Order placed' : status.replaceAll('_', ' ').toLowerCase()
  return <ol className="order-timeline" aria-label="Tracking status">
    <li className="active" aria-current="step">
      <span><Check size={14}/></span><strong>{label.charAt(0).toUpperCase() + label.slice(1)}</strong>
      <small>Current status</small>
    </li>
  </ol>
}
