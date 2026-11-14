import { BarChart3, Boxes, ClipboardList, TrendingUp, Wrench } from 'lucide-react'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { readOrders, readRepairs } from '../../services/demoRepository.js'
import StatCard from '../../components/admin/StatCard.jsx'

const ANALYTICS_NOW = Date.now()

function ChartBars({ title, caption, data, format = String, empty }) {
  const max = Math.max(1, ...data.map((row) => row.value))
  const hasData = data.some((row) => row.value > 0)

  return (
    <section className="admin-panel">
      <header className="admin-panel-heading"><div><h2>{title}</h2><p>{caption}</p></div></header>
      {hasData ? <div className="admin-bars" role="img" aria-label={`${title}: ${data.map((row) => `${row.label} ${format(row.value)}`).join(', ')}`}>
        {data.map((row) => <div className="admin-bar-column" key={row.label}>
          <span title={format(row.value)} style={{ height: `${Math.max(5, row.value / max * 100)}%` }} />
          <small>{row.label}</small><em>{format(row.value)}</em>
        </div>)}
      </div> : <div className="admin-chart-empty">{empty}</div>}
    </section>
  )
}

export default function Analytics() {
  const { products, config } = useAdminDemo()
  const [range, setRange] = useState('30')
  const allOrders = readOrders()
  const allRepairs = readRepairs()
  const cutoff = range === 'all' ? 0 : ANALYTICS_NOW - Number(range) * 86400000
  const orders = allOrders.filter((order) => Date.parse(order.createdAt) >= cutoff)
  const repairs = allRepairs.filter((item) => Date.parse(item.createdAt) >= cutoff)
  const revenue = orders.reduce((sum, item) => sum + (Number(item.totals?.total) || 0), 0)
  const categories = [...new Set(products.map((item) => item.category))].map((category) => ({
    label: category.replaceAll('-', ' '), value: products.filter((item) => item.category === category).length,
  }))
  const productNames = new Map(products.map((product) => [product.id, product.name]))
  const unitsByProduct = new Map()
  orders.forEach((order) => (order.items || []).forEach((item) => {
    const id = item.productId || item.name
    unitsByProduct.set(id, (unitsByProduct.get(id) || 0) + (Number(item.quantity) || 0))
  }))
  const topProducts = [...unitsByProduct.entries()].map(([id, value]) => ({
    label: productNames.get(id) || orders.flatMap((order) => order.items || []).find((item) => (item.productId || item.name) === id)?.name || id,
    value,
  })).sort((a, b) => b.value - a.value).slice(0, 6)
  const repairTypes = [...new Set(repairs.map((item) => item.repairType || item.service || 'Unspecified'))].map((label) => ({
    label, value: repairs.filter((item) => (item.repairType || item.service || 'Unspecified') === label).length,
  }))
  const low = products.filter((item) => item.stock <= Number(item.lowStockThreshold ?? config.lowStockThreshold)).length
  const dayLabel = (item) => new Date(item.createdAt).toLocaleDateString('en-LK', { month: 'short', day: 'numeric' })
  const salesByDate = [...new Set(orders.map(dayLabel))].reverse().slice(-8).map((label) => ({
    label, value: orders.filter((item) => dayLabel(item) === label).reduce((sum, item) => sum + (Number(item.totals?.total) || 0), 0),
  }))
  const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })

  return <div className="admin-page-content">
    <header className="admin-page-heading"><div><span className="admin-eyebrow">DEMO DATA INSIGHTS</span><h1>Analytics</h1><p>Charts summarize saved browser data and the current demo catalog.</p></div>
      <select aria-label="Analytics date range" value={range} onChange={(event) => setRange(event.target.value)}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="all">All time</option></select>
    </header>
    <div className="admin-stat-grid analytics-stat-grid">
      <StatCard icon={ClipboardList} label="Orders in range" value={orders.length} note="Saved demo orders" />
      <StatCard icon={TrendingUp} label="Demo revenue" value={money.format(revenue)} note="Current range total" tone="green" />
      <StatCard icon={Boxes} label="Current products" value={products.length} note={`${low} at or below low-stock threshold`} tone="amber" />
      <StatCard icon={Wrench} label="Repair requests in range" value={repairs.length} note="Saved demo requests" tone="violet" />
    </div>
    <div className="admin-dashboard-grid">
      <ChartBars title="Demo sales trend" caption="Actual order totals grouped by date" data={salesByDate} format={(value) => money.format(value)} empty="Insufficient demo order data for this range." />
      <ChartBars title="Product category distribution" caption="Products currently in the demo catalog" data={categories} empty="No products are in the demo catalog." />
    </div>
    <div className="admin-dashboard-grid">
      <ChartBars title="Top-selling products" caption="Units counted from saved demo order items" data={topProducts} empty="Insufficient order data to rank products." />
      <ChartBars title="Repair request distribution" caption="Saved requests grouped by selected repair type" data={repairTypes} empty="Insufficient repair data for this range." />
    </div>
    <section className="admin-panel admin-inventory-summary"><header className="admin-panel-heading"><div><h2><BarChart3 size={17} /> Inventory summary</h2><p>Current stock snapshot, not historical inventory performance</p></div></header>
      <div><span>Total demo units<strong>{products.reduce((sum, item) => sum + (Number(item.stock) || 0), 0)}</strong></span><span>Out of stock<strong>{products.filter((item) => item.stock <= 0).length}</strong></span><span>Low stock<strong>{low}</strong></span></div>
    </section>
  </div>
}
import { useState } from 'react'
