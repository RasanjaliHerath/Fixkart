import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ChevronRight, PackageSearch, Search } from 'lucide-react'
import Container from '../components/common/Container.jsx'
import OrderTrackingTimeline from '../components/orders/OrderTrackingTimeline.jsx'
import useAuth from '../hooks/useAuth.js'
import { getCheckoutReceipt } from '../services/orderService.js'
import { getMyRepair } from '../services/repairService.js'
import '../styles/repair-offers.css'
import '../styles/phase5.css'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' })
const validId = id => /^[1-9]\d{0,18}$/.test(id) && BigInt(id) <= 9223372036854775807n

export default function TrackOrder() {
  const [params, setParams] = useSearchParams()
  const { customer, loading } = useAuth()
  const location = useLocation()
  const type = params.get('type') === 'repair' ? 'repair' : 'order'
  const reference = params.get('reference') || ''
  const signIn = <Link to="/login" state={{ from: location }}>Sign in</Link>

  return <Container className="listing-page track-order-page">
    <nav className="ro-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><span>Track Order</span></nav>
    <span className="eyebrow">FIXKART REQUEST LOOKUP</span><h1>Track a request</h1>
    {loading ? <p role="status">Checking your session…</p> : !customer?.id ?
      <p className="track-not-found">{signIn} to track your orders and repair requests.</p> : <>
        <div className="track-type-tabs" role="group" aria-label="Request type">
          <button type="button" aria-pressed={type === 'order'} className={type === 'order' ? 'selected' : ''} onClick={() => setParams({ type: 'order' })}><PackageSearch size={16}/>Orders</button>
          <button type="button" aria-pressed={type === 'repair'} className={type === 'repair' ? 'selected' : ''} onClick={() => setParams({ type: 'repair' })}>Repair requests</button>
        </div>
        <TrackingForm key={type + ':' + reference} type={type} reference={reference}
          onSearch={id => setParams({ type, reference: id })} />
        {reference && (validId(reference) ?
          <TrackingResult key={customer.id + ':' + type + ':' + reference} type={type} id={reference} signIn={signIn}/> :
          <p className="track-not-found" role="alert">Enter a valid positive numeric ID.</p>)}
      </>}
    <p className="track-back"><Link to="/shop">Continue shopping</Link><span>·</span><Link to="/book-repair">Book a repair</Link><span>·</span><Link to="/">Back to home</Link></p>
  </Container>
}

function TrackingForm({ type, reference, onSearch }) {
  const [value, setValue] = useState(reference)
  const repair = type === 'repair'
  return <form className="track-reference-form" onSubmit={event => {
    event.preventDefault()
    onSearch(value.trim())
  }}>
    <label htmlFor="request-reference">{repair ? 'Repair booking ID' : 'Order ID'}</label>
    <div><Search size={18}/><input id="request-reference" value={value} inputMode="numeric" required
      onChange={event => setValue(event.target.value)} placeholder="Enter ID"/><button className="ro-button primary">Look up</button></div>
    <Link to={repair ? '/profile/repairs' : '/profile/orders'}>{repair ? 'Find your booking ID in My Repairs' : 'Find your order ID in My Orders'}</Link>
  </form>
}

function TrackingResult({ type, id, signIn }) {
  const [result, setResult] = useState(null)
  const repair = type === 'repair'
  useEffect(() => {
    let active = true
    const lookup = repair ? getMyRepair : getCheckoutReceipt
    lookup(id).then(record => { if (active) setResult({ record }) })
      .catch(error => { if (active) setResult({ error }) })
    return () => { active = false }
  }, [repair, id])

  if (!result) return <p role="status">Loading current status…</p>
  if (result.error) {
    const status = result.error.response?.status
    return <p className="track-not-found" role="alert">
      {status === 401 ? <>Your session has expired or you are signed out. {signIn} to continue.</> :
        status === 403 ? 'Access was denied. Use the customer account that placed the request.' :
        status === 404 ? 'No matching record was found in your account. Check the ID and request type.' :
        result.error.userMessage || 'Tracking is temporarily unavailable. Try again.'}
    </p>
  }
  const { record } = result
  return <section className="repair-track-result">
    <div className="repair-track-result-head">
      <span className="repair-confirmation-check"><PackageSearch size={23}/></span>
      <div><h2>{repair ? 'Booking' : 'Order'} #{id}</h2><p>{repair ? record.deviceModel : record.productName + ' × ' + record.quantity}</p></div>
    </div>
    <div className="repair-track-meta">
      {repair ? <span>Submitted<strong>{new Date(record.bookingDate).toLocaleString()}</strong></span> :
        <span>Total<strong>{money.format(record.totalPrice)}</strong></span>}
    </div>
    {repair && <p>{record.fault}</p>}
    <OrderTrackingTimeline status={record.status} />
    <Link className="track-order-link" to={repair ? '/profile/repairs' : '/order-confirmation/' + id}>
      {repair ? 'View My Repairs' : 'View order confirmation'}
    </Link>
  </section>
}
