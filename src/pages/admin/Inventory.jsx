import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import DataTable from '../../components/admin/DataTable.jsx'
import StatusBadge from '../../components/admin/StatusBadge.jsx'
import ProductImage from '../../components/products/ProductImage.jsx'
import { adjustProductStock } from '../../services/productService.js'

const stockStatus = stock => stock === 0 ? 'Out of stock' : stock <= 5 ? 'Low stock' : 'In stock'

export default function Inventory() {
  const { products, productsLoading, productsError, refreshProducts, notify } = useAdminDemo()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [product, setProduct] = useState(null)
  const [delta, setDelta] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const pending = useRef(false)

  useEffect(() => { refreshProducts().catch(() => {}) }, [refreshProducts])
  const rows = products.filter(item => (!filter || stockStatus(item.stock) === filter) &&
    (item.name + ' ' + item.id + ' ' + item.brand).toLowerCase().includes(query.trim().toLowerCase()))

  const save = async event => {
    event.preventDefault()
    if (pending.current) return
    const units = Number(delta)
    if (!Number.isInteger(units) || units === 0 || Math.abs(units) > 2147483647) {
      setError('Enter a nonzero whole number of units.')
      return
    }
    pending.current = true
    setSaving(true)
    setError('')
    try {
      const saved = await adjustProductStock(product.id, units)
      setProduct(null)
      notify('Stock saved. Current quantity: ' + saved.stock)
      await refreshProducts().catch(() => {})
    } catch (err) {
      setError(err.response?.status === 400 ? 'This adjustment would make stock negative or exceed the stock limit.' :
        err.response ? err.userMessage : 'The server did not confirm this adjustment. Close this dialog and refresh stock before retrying.')
    } finally {
      pending.current = false
      setSaving(false)
    }
  }
  const columns = [
    { label: 'Product', key: 'name', render: item => <span className="admin-product-cell"><ProductImage src={item.image}/><strong>{item.name}</strong></span> },
    { label: 'Brand', key: 'brand' }, { label: 'Current Stock', key: 'stock' },
    { label: 'Stock Status', key: 'status', render: item => <StatusBadge status={stockStatus(item.stock)}/> },
    { label: 'Actions', key: 'actions', render: item => <button className="admin-button secondary small" onClick={() => {
      setProduct(item); setDelta(''); setError('')
    }}>Adjust stock</button> },
  ]
  return <div className="admin-page-content">
    <header className="admin-page-heading"><div><span className="admin-eyebrow">STOCK CONTROL</span><h1>Inventory</h1><p>Low stock means five units or fewer.</p></div>
      <button className="admin-button secondary" disabled={productsLoading} onClick={() => refreshProducts().catch(() => {})}>Refresh</button>
    </header>
    <section className="admin-panel"><div className="admin-toolbar">
      <label className="admin-search"><Search size={16}/><input aria-label="Search inventory" placeholder="Search products" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <select aria-label="Filter stock status" value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">All stock</option><option>Low stock</option><option>Out of stock</option>
      </select>
    </div>{productsLoading ? <p role="status">Loading stock…</p> : productsError ? <p role="alert">{productsError}</p> :
      <DataTable rows={rows} rowKey={item => item.id} columns={columns} empty="No products match this view."/>}</section>
    {product && <div className="admin-dialog-backdrop"><section className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="stock-dialog-title">
      <h2 id="stock-dialog-title">Adjust {product.name}</h2><p>Last loaded stock {product.stock}</p>
      <form className="admin-adjust-form" onSubmit={save}>
        <label>Units to add or subtract<input type="number" step="1" required disabled={saving} value={delta} onChange={event => setDelta(event.target.value)}/></label>
        {error && <p role="alert" className="admin-form-error">{error}</p>}
        <footer><button type="button" className="admin-button secondary" onClick={() => setProduct(null)} disabled={saving}>Cancel</button>
          <button className="admin-button primary" disabled={saving}>{saving ? 'Saving…' : 'Save adjustment'}</button></footer>
      </form>
    </section></div>}
  </div>
}
