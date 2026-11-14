import { useEffect, useState } from 'react'
import { ClipboardList, Package, Users, Wrench } from 'lucide-react'
import StatCard from '../../components/admin/StatCard.jsx'
import { getAdminOverview } from '../../services/adminService.js'

const metrics = [
  ['products', 'Total Products', Package],
  ['customers', 'Total Registered Customers', Users],
  ['orders', 'Total Orders', ClipboardList],
  ['repairs', 'Total Repair Bookings', Wrench],
  ['pendingOrders', 'Pending Orders', ClipboardList, 'Placed orders'],
  ['pendingRepairs', 'Pending Repairs', Wrench],
  ['lowStock', 'Low Stock Products', Package, 'Five units or fewer'],
]

export default function Dashboard() {
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState(null)
  const loading = result?.revision !== revision
  const data = loading ? null : result.data
  useEffect(() => {
    let active = true
    getAdminOverview().then(data => { if (active) setResult({ revision, data }) })
      .catch(error => { if (active) setResult({ revision, error }) })
    return () => { active = false }
  }, [revision])
  return <div className="admin-page-content">
    <header className="admin-page-heading"><div><span className="admin-eyebrow">FIXKART OVERVIEW</span><h1>Dashboard</h1></div>
      <button className="admin-button secondary" disabled={loading} onClick={() => setRevision(value => value + 1)}>Refresh</button>
    </header>
    {loading && <p role="status">Loading dashboard…</p>}
    {!loading && result.error && <p role="alert" className="admin-form-error">{result.error.userMessage}</p>}
    <div className="admin-stat-grid">{metrics.map(([key, label, icon, note]) =>
      <StatCard key={key} icon={icon} label={label} note={note} value={loading ? '…' : data?.[key] ?? 'Unavailable'} />
    )}</div>
    <Recent title="Recent Orders" rows={data?.recentOrders} loading={loading} />
    <Recent title="Recent Repair Requests" rows={data?.recentRepairs} loading={loading} />
  </div>
}

function Recent({ title, rows, loading }) {
  return <section className="admin-panel"><header className="admin-panel-heading"><h2>{title}</h2></header>
    {loading ? <p>Loading…</p> : !rows ? <p>Unavailable</p> : rows.length ?
      <ul>{rows.map(item => <li key={item.id}>#{item.id} · {item.name} · {item.status.replaceAll('_', ' ')}</li>)}</ul> :
      <p>No records yet.</p>}
  </section>
}
