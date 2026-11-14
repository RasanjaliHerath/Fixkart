import { mediaUrl } from '../../services/api.js'
import { Wrench } from 'lucide-react'

export default function RepairHistoryCard({ booking }) {
  return <article className="history-card">
    <header className="history-card-head">
      <span className="history-type-icon"><Wrench size={18}/></span>
      <div><small>{new Date(booking.bookingDate).toLocaleDateString()}</small><h3>Booking #{booking.id}</h3></div>
      <span className="history-status">{booking.status.replaceAll('_', ' ')}</span>
    </header>
    <div className="history-card-summary"><strong>{booking.deviceModel}</strong></div>
    <p className="history-product-preview">{booking.fault}</p>
<div className="repair-photo-preview">{booking.photos?.map(name => {
      const url = mediaUrl('/repair-bookings/my/' + booking.id + '/photos/' + encodeURIComponent(name))
      return <a key={name} href={url} target="_blank" rel="noreferrer"><img width="100" src={url} alt="Repair photo"/></a>
    })}</div>
  </article>
}
