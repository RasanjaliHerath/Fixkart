import { useEffect, useMemo, useState } from 'react'
import { Archive, RotateCcw, Search } from 'lucide-react'
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import OrderDetails from '../../components/admin/OrderDetails.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { correctOrderStatus, getAllOrders, setOrderArchived, updateOrderStatus } from '../../services/orderService.js'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })
const progress = ['PLACED', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
const statuses = [...progress]
export default function Orders() {
  const { notify } = useAdminDemo()
  const [archived, setArchived] = useState(false)
  const [archiveTarget, setArchiveTarget] = useState(null)
  const [change, setChange] = useState(null)
  const [orders, setOrders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const [search, setSearch] = useState(''); const [status, setStatus] = useState('all'); const [details, setDetails] = useState(null); const [savingId, setSavingId] = useState(null)
  const load = async () => { setLoading(true); setError(''); try { setOrders(await getAllOrders()) } catch (err) { setError(err.userMessage || 'Orders could not be loaded.') } finally { setLoading(false) } }
  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [])
  const filtered = useMemo(() => orders.filter((order) => Boolean(order.archivedAt) === archived && (status === 'all' || order.status === status) && `${order.id} ${order.customer?.name || ''} ${order.customer?.email || ''} ${order.product?.name || ''}`.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => Date.parse(b.orderDate) - Date.parse(a.orderDate)), [orders, archived, status, search])
  async function changeArchive(order) {
    try {
      const saved = await setOrderArchived(order.id, !order.archivedAt)
      setOrders(current => current.map(item => item.id === saved.id ? saved : item))
      notify(order.archivedAt ? 'Order restored.' : 'Order archived.')
    } catch (error) {
      notify(error.userMessage || 'The order could not be updated.')
    } finally { setArchiveTarget(null) }
  }
  const changeStatus = async () => {
    const { order, next, reason, correction, terminalConfirmed } = change
    setSavingId(order.id)
    try {
      const body = { status: next, expectedRevision: order.statusRevision }
      const saved = correction
        ? await correctOrderStatus(order.id, { ...body, reason: reason.trim(), terminalConfirmed })
        : await updateOrderStatus(order.id, body)
      setOrders((current) => current.map((item) => item.id === saved.id ? saved : item))
      if (details?.id === saved.id) setDetails(saved)
      notify(`Order #${saved.id} status updated.`)
    } catch (err) {
      notify(err.response?.status === 409 ? 'Status update rejected. Review the current order before trying again.' : err.userMessage || 'Order status could not be updated.')
      if (err.response?.status === 409) await load()
    }
    finally { setSavingId(null); setChange(null) }
  }
  const columns = [
    { label: 'Order ID', key: 'id', render: (order) => <strong>#{order.id}</strong> },
    { label: 'Actions', key: 'actions', render: order => (order.archivedAt || order.status === 'DELIVERED') ? (
      <button className="admin-button secondary small" onClick={() => setArchiveTarget(order)}>
        {order.archivedAt ? <RotateCcw size={15} aria-hidden="true" /> : <Archive size={15} aria-hidden="true" />}
        {order.archivedAt ? 'Restore Order' : 'Archive Order'}
      </button>
    ) : <small>Available after delivery</small> },
    { label: 'Customer', key: 'customer', render: (order) => <span>{order.customer?.name || '—'}<small className="admin-cell-sub">{order.customer?.email || ''}</small></span> },
    { label: 'Product', key: 'product', render: (order) => order.product?.name || '—' },
    { label: 'Date', key: 'orderDate', render: order => new Date(order.orderDate).toLocaleString() },
    { label: 'Quantity', key: 'quantity' },
    { label: 'Total', key: 'totalPrice', render: (order) => money.format(Number(order.totalPrice) || 0) },
    { label: 'Status', key: 'status', render: order => {
      const stage = progress.indexOf(order.status)
      const next = stage >= 0 && stage < progress.indexOf('DELIVERED') ? progress[stage + 1] : null
      return <div>
        <select aria-label={`Update status for order ${order.id}`} value={order.status} disabled={savingId === order.id || !next}
          onChange={event => setChange({ order, next: event.target.value, step: 'review' })}>
          <option>{order.status}</option>{next && <option>{next}</option>}
        </select>
        {stage > 0 && order.status !== 'CANCELLED' &&
          <button type="button" className="admin-button secondary small" onClick={() => setChange({
            order, next: progress[stage - 1], correction: true, reason: '', step: 'reason',
          })}>Correct Status</button>}
      </div>
    } },
    { label: 'Details', key: 'details', render: (order) => <button className="admin-button secondary small" onClick={() => setDetails(order)}>View</button> },
  ]
  return <div className="admin-page-content"><header className="admin-page-heading"><div><span className="admin-eyebrow">ORDER MANAGEMENT</span><h1>Orders</h1><p>Orders and status changes come from the backend database.</p></div><button className="admin-button secondary" onClick={load} disabled={loading}>Refresh</button></header>
    <section className="admin-panel">
      <div className="admin-toolbar" role="group" aria-label="Order history">
        <button type="button" className={archived ? 'admin-button secondary' : 'admin-primary-button'}
          aria-pressed={!archived} onClick={() => setArchived(false)}>Active Orders</button>
        <button type="button" className={archived ? 'admin-primary-button' : 'admin-button secondary'}
          aria-pressed={archived} onClick={() => { setArchived(true); setStatus('all') }}>
          <Archive size={16} aria-hidden="true" /> Archived Orders
        </button>
      </div>
      {!archived && <p className="admin-panel-note">Archive Order is available once an order is delivered.</p>}
      <div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input aria-label="Search backend orders" placeholder="Search customer or product" value={search} onChange={(event) => setSearch(event.target.value)}/></label><select aria-label="Filter orders by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select><span className="admin-record-count">{filtered.length} orders</span></div>
      {loading ? <p role="status">Loading backend orders…</p> : error ? <p role="alert" className="admin-form-error">{error}</p> : <DataTable rows={filtered} rowKey={(order) => order.id} columns={columns} empty="No backend orders match this search."/>}
    </section>{details&&<OrderDetails order={details} onClose={() => setDetails(null)}/ >}
    {change?.step === 'reason' && (
      <section className="admin-panel" aria-labelledby="order-correction-title">
        <h2 id="order-correction-title">Correct order #{change.order.id}</h2>
        <p>{change.order.status} → {change.next}</p>
        <form className="admin-form-grid" onSubmit={event => {
          event.preventDefault()
          if (change.reason.trim()) setChange(current => ({ ...current, step: 'review' }))
        }}>
          <label className="admin-wide-field">Correction reason
            <textarea autoFocus required maxLength={500} rows={3} value={change.reason}
              onChange={event => setChange(current => ({ ...current, reason: event.target.value }))} />
          </label>
          <footer>
            <button type="button" className="admin-button secondary" onClick={() => setChange(null)}>Cancel</button>
            <button className="admin-primary-button" disabled={!change.reason.trim()}>Review Correction</button>
          </footer>
        </form>
      </section>
    )}
    {change && change.step !== 'reason' && (
      <ConfirmDialog key={change.step} title={change.step === 'terminal' ? 'Confirm delivered status correction' : `Confirm status change for #${change.order.id}`}
        description={`${change.order.status} → ${change.next}.${change.step === 'terminal' ? ' This changes the customer’s delivery status. Stock and payment records are preserved.' : ''}`}
        confirmLabel={change.correction && change.order.status === 'DELIVERED' && change.step === 'review' ? 'Continue' : 'Save Status'}
        danger={change.step === 'terminal'} onCancel={() => setChange(null)}
        onConfirm={() => {
          if (change.correction && change.order.status === 'DELIVERED' && change.step === 'review') {
            setChange(current => ({ ...current, step: 'terminal', terminalConfirmed: true }))
            return
          }
          return changeStatus()
        }} />
    )}
    {archiveTarget && <ConfirmDialog title={`${archiveTarget.archivedAt ? 'Restore' : 'Archive'} order #${archiveTarget.id}?`}
      description={archiveTarget.archivedAt ? 'Return this order to the active admin list.' : 'Move this delivered order to Archived Orders. Customer receipts and tracking remain available.'}
      confirmLabel={archiveTarget.archivedAt ? 'Restore Order' : 'Archive Order'} danger={false}
      onCancel={() => setArchiveTarget(null)} onConfirm={() => changeArchive(archiveTarget)} />}
    </div>
}
