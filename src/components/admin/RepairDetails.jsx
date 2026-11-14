import { mediaUrl } from '../../services/api.js'
import { X } from 'lucide-react'
import StatusBadge from './StatusBadge.jsx'

export default function RepairDetails({ booking, onClose }) {
  return <div className="admin-dialog-backdrop" role="presentation"><section className="admin-dialog admin-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="repair-detail-title">
    <header><div><span className="admin-eyebrow">BACKEND REPAIR BOOKING</span><h2 id="repair-detail-title">Booking #{booking.id}</h2></div><button className="admin-icon-button" aria-label="Close repair details" onClick={onClose}><X size={18}/></button></header>
    <div className="admin-detail-grid"><span>Status<StatusBadge status={booking.status}/></span><span>Customer<strong>{booking.customerName}</strong></span><span>Email<strong>{booking.email}</strong></span><span>Phone<strong>{booking.phone}</strong></span><span>Device model<strong>{booking.deviceModel}</strong></span><span>Submitted<strong>{booking.bookingDate ? new Date(booking.bookingDate).toLocaleString() : 'Not provided'}</strong></span></div>
    <h3>Reported fault</h3><p>{booking.fault}</p>
<div className="repair-photo-preview">{booking.photos?.map(name => {
      const url = mediaUrl('/repairs/' + booking.id + '/photos/' + encodeURIComponent(name))
      return <a key={name} href={url} target="_blank" rel="noreferrer"><img width="100" src={url} alt="Repair photo"/></a>
    })}</div>
  </section></div>
}
