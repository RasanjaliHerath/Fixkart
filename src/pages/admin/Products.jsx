import ProductImage from '../../components/products/ProductImage.jsx'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Edit2, Eye, Plus, Search, Trash2 } from 'lucide-react'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import DataTable from '../../components/admin/DataTable.jsx'
import ProductForm from '../../components/admin/ProductForm.jsx'
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx'
import StatusBadge from '../../components/admin/StatusBadge.jsx'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 })
export default function Products() {
  const { products, categories, productsLoading, productsError, refreshProducts, addBackendProduct, updateBackendProduct, deleteBackendProduct, notify } = useAdminDemo()
  const [params, setParams] = useSearchParams()
  const query = params.get('search') || ''
  const [pageQuery, setPageQuery] = useState(query)
  const setQuery = value => {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('search', value)
    else next.delete('search')
    setParams(next, { replace: true })
  }
  const [category, setCategory] = useState('')
  const [brand, setBrand] = useState('')
  const [sort, setSort] = useState('name')
  const [page, setPage] = useState(1)
  if (pageQuery !== query) {
    setPageQuery(query)
    setPage(1)
  }
  const [editing, setEditing] = useState(null)
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)
  const pageSize = 10
  const brands = [...new Set(products.map((item) => item.brand).filter(Boolean))].sort()
  const filtered = useMemo(() => products.filter((item) => (!category || item.category === category) && (!brand || item.brand === brand) && `${item.name} ${item.id} ${item.brand}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === 'stock' ? a.stock - b.stock : sort === 'price' ? a.price - b.price : a.name.localeCompare(b.name)), [products, category, brand, query, sort])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pages)
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const save = async (product) => {
    setSaving(true)
    try {
      if (editing) await updateBackendProduct(editing.id, product)
      else await addBackendProduct(product)
      notify(editing ? 'Product updated in the backend catalog.' : 'Product created in the backend catalog.')
      setEditing(null); setAdding(false)
    } finally { setSaving(false) }
  }
  const remove = async () => {
    try { await deleteBackendProduct(deleting.id); notify('Product deleted from the backend catalog.'); setDeleting(null) }
    catch (error) { notify(error.response?.status === 409 ? 'This product is referenced by an order and cannot be deleted.' : error.userMessage || 'Product could not be deleted.') }
  }
  const columns = [
    { label: 'Product', key: 'product', render: (item) => <span className="admin-product-cell"><ProductImage src={item.image} alt=""/><span><strong>{item.name}</strong><small>Backend ID {item.id}</small></span></span> },
    { label: 'Category', key: 'category', render: (item) => categories.find((cat) => cat.slug === item.category)?.name || item.category },
    { label: 'Brand', key: 'brand' }, { label: 'Price', key: 'price', render: (item) => <strong>{money.format(item.price)}</strong> },
    { label: 'Stock', key: 'stock', render: (item) => <StatusBadge status={item.stock === 0 ? 'Out of stock' : 'In stock'}/> },
    { label: 'Actions', key: 'actions', render: (item) => <span className="admin-row-actions"><Link title="View product" to={`/product/${item.id}`}><Eye size={15}/></Link><button aria-label={`Edit ${item.name}`} onClick={() => setEditing(item)}><Edit2 size={15}/></button><button aria-label={`Delete ${item.name}`} onClick={() => setDeleting(item)}><Trash2 size={15}/></button></span> },
  ]
  return <div className="admin-page-content"><header className="admin-page-heading"><div><span className="admin-eyebrow">CATALOG MANAGEMENT</span><h1>Products</h1><p>Changes are saved to the Spring Boot product catalog.</p></div><button className="admin-primary-button" onClick={() => setAdding(true)}><Plus size={16}/>Add Product</button></header>
    <section className="admin-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input aria-label="Search products" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Search name, ID or brand"/></label><select aria-label="Filter by category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1) }}><option value="">All categories</option>{categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select><select aria-label="Filter by brand" value={brand} onChange={(event) => { setBrand(event.target.value); setPage(1) }}><option value="">All brands</option>{brands.map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Name A–Z</option><option value="price">Price low to high</option><option value="stock">Stock low to high</option></select><span className="admin-record-count">{filtered.length} products</span></div>
      {productsLoading ? <p role="status">Loading backend products…</p> : productsError ? <p role="alert" className="admin-form-error">{productsError} <button onClick={() => refreshProducts().catch(() => {})}>Retry</button></p> : <><DataTable columns={columns} rows={rows} rowKey={(item) => item.id} empty="No backend products match these filters."/><div className="admin-pagination"><button disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</button><span>Page {currentPage} of {pages}</span><button disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}>Next</button></div></>}</section>
    {(adding || editing) && <ProductForm product={editing} categories={categories} saving={saving} onSave={save} onCancel={() => { setAdding(false); setEditing(null) }}/ >}
    {deleting && <ConfirmDialog title={`Delete ${deleting.name}?`} description="This sends a delete request to the backend. Products referenced by orders may be protected by the database." confirmLabel="Delete product" onCancel={() => setDeleting(null)} onConfirm={remove}/>}
  </div>
}
