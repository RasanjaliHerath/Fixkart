import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import DataTable from '../../components/admin/DataTable.jsx'
import OrderDetails from '../../components/admin/OrderDetails.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { getAllOrders, updateOrderStatus } from '../../services/orderService.js'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })
const progress = ['PLACED', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
const statuses = [...progress]
export default function Orders() {
  const { notify } = useAdminDemo()
  const [orders, setOrders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const [search, setSearch] = useState(''); const [status, setStatus] = useState('all'); const [details, setDetails] = useState(null); const [savingId, setSavingId] = useState(null)
  const load = async () => { setLoading(true); setError(''); try { setOrders(await getAllOrders()) } catch (err) { setError(err.userMessage || 'Orders could not be loaded.') } finally { setLoading(false) } }
  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [])
  const filtered = useMemo(() => orders.filter((order) => (status === 'all' || order.status === status) && `${order.id} ${order.customer?.name || ''} ${order.customer?.email || ''} ${order.product?.name || ''}`.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => Date.parse(b.orderDate) - Date.parse(a.orderDate)), [orders, status, search])
  const changeStatus = async (order, next) => {
    setSavingId(order.id)
    try {
      const saved = await updateOrderStatus(order.id, next)
      setOrders((current) => current.map((item) => item.id === saved.id ? saved : item))
      if (details?.id === saved.id) setDetails(saved)
      notify(`Order #${saved.id} status updated.`)
    } catch (err) { notify(err.userMessage || 'Order status could not be updated.') }
    finally { setSavingId(null) }
  }
  const columns = [
    { label: 'Order ID', key: 'id', render: (order) => <strong>#{order.id}</strong> },
    { label: 'Customer', key: 'customer', render: (order) => <span>{order.customer?.name || '—'}<small className="admin-cell-sub">{order.customer?.email || ''}</small></span> },
    { label: 'Product', key: 'product', render: (order) => order.product?.name || '—' },
    { label: 'Date', key: 'orderDate', render: order => new Date(order.orderDate).toLocaleString() },
    { label: 'Quantity', key: 'quantity' },
    { label: 'Total', key: 'totalPrice', render: (order) => money.format(Number(order.totalPrice) || 0) },
    { label: 'Status', key: 'status', render: (order) => <select aria-label={`Update status for order ${order.id}`} value={order.status} disabled={savingId === order.id} onChange={(event) => changeStatus(order, event.target.value)}>{[order.status, progress[progress.indexOf(order.status) + 1]].filter((value, index) => value && (index === 0 || value !== 'CANCELLED')).map(item => <option key={item}>{item}</option>)}</select> },
    { label: 'Details', key: 'details', render: (order) => <button className="admin-button secondary small" onClick={() => setDetails(order)}>View</button> },
  ]
  return <div className="admin-page-content"><header className="admin-page-heading"><div><span className="admin-eyebrow">ORDER MANAGEMENT</span><h1>Orders</h1><p>Orders and status changes come from the backend database.</p></div><button className="admin-button secondary" onClick={load} disabled={loading}>Refresh</button></header>
    <section className="admin-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input aria-label="Search backend orders" placeholder="Search customer or product" value={search} onChange={(event) => setSearch(event.target.value)}/></label><select aria-label="Filter orders by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select><span className="admin-record-count">{filtered.length} orders</span></div>
      {loading ? <p role="status">Loading backend orders…</p> : error ? <p role="alert" className="admin-form-error">{error}</p> : <DataTable rows={filtered} rowKey={(order) => order.id} columns={columns} empty="No backend orders match this search."/>}
    </section>{details&&<OrderDetails order={details} onClose={() => setDetails(null)}/ >}</div>
}
