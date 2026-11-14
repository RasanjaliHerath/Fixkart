import ProductImage from '../products/ProductImage.jsx'
import { useEffect, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import { validateRepairImage } from '../../utils/repairValidation.js'

function initial(product) {
  return product ? { ...product, imageUrl: product.imageUrl || product.image || '' }
    : { name: '', category: '', brand: '', price: '', stock: '0', description: '', imageUrl: '' }
}

export default function ProductForm({ product, categories, onSave, onCancel, saving = false }) {
  const [values, setValues] = useState(() => initial(product))
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState(null)
  const pending = useRef(false)
  useEffect(() => () => { if (selected) URL.revokeObjectURL(selected.url) }, [selected])
  const chooseImage = event => {
    const file = event.target.files?.[0]
    const error = validateRepairImage(file)
    setNotice(error)
    if (!error && file) setSelected({ file, url: URL.createObjectURL(file) })
    event.target.value = ''
  }
  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }))
  const submit = async (event) => {
    event.preventDefault(); if (pending.current) return; setNotice('')
    const next = {}
    if (!values.name.trim()) next.name = 'Enter a product name.'
    if (!values.category) next.category = 'Choose a category.'
    if (!values.brand.trim()) next.brand = 'Enter a brand.'
    if (!Number.isFinite(Number(values.price)) || Number(values.price) < 0) next.price = 'Enter a valid non-negative price.'
    if (!Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) next.stock = 'Stock must be a non-negative whole number.'
    if (!values.description.trim()) next.description = 'Enter a short description.'
    setErrors(next); if (Object.keys(next).length) return
    pending.current = true
    try {
      await onSave({ name: values.name.trim(), description: values.description.trim(), category: values.category,
        brand: values.brand.trim(), price: Number(values.price), stock: Number(values.stock), imageFile: selected?.file, expectedStock: product?.stock })
    } catch (error) { setNotice(error.userMessage || error.message || 'Product could not be saved.') } finally { pending.current = false }
  }
  return <div className="admin-dialog-backdrop" role="presentation"><section className="admin-dialog admin-form-dialog" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
    <header><div><span className="admin-eyebrow">CATALOG MANAGEMENT</span><h2 id="product-form-title">{product ? 'Edit product' : 'Add product'}</h2></div><button className="admin-icon-button" aria-label="Close product form" onClick={onCancel}><X size={18}/></button></header>
    <form className="admin-form-grid" onSubmit={submit} noValidate>
      <label>Product name *<input value={values.name} maxLength={150} onChange={(event) => update('name', event.target.value)}/>{errors.name&&<small>{errors.name}</small>}</label>
      <label>Category *<select value={values.category} onChange={(event) => update('category', event.target.value)}><option value="">Select category</option>{categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select>{errors.category&&<small>{errors.category}</small>}</label>
      <label>Brand *<input value={values.brand} maxLength={80} onChange={(event) => update('brand', event.target.value)}/>{errors.brand&&<small>{errors.brand}</small>}</label>
      <label>Price (LKR) *<input type="number" min="0" step="0.01" value={values.price} onChange={(event) => update('price', event.target.value)}/>{errors.price&&<small>{errors.price}</small>}</label>
      <label>Stock *<input type="number" min="0" step="1" value={values.stock} onChange={(event) => update('stock', event.target.value)}/>{errors.stock&&<small>{errors.stock}</small>}</label>
      <label>Product image (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} disabled={saving}/><em>JPG, PNG or WebP up to 5 MB.</em></label>
      {(selected || product) && <div><ProductImage src={selected?.url || product.image} alt="Product preview" width="100" />
        {selected && <button type="button" disabled={saving} onClick={() => setSelected(null)}>Remove selection</button>}</div>}
      <label className="admin-wide-field">Description *<textarea value={values.description} maxLength={5000} rows={3} onChange={(event) => update('description', event.target.value)}/>{errors.description&&<small>{errors.description}</small>}</label>
      {notice&&<p role="alert" className="admin-form-error admin-wide-field">{notice}</p>}
      <footer className="admin-wide-field"><button type="button" className="admin-button secondary" onClick={onCancel}>Cancel</button><button type="submit" className="admin-button primary" disabled={saving}><Check size={15}/>{saving?'Saving…':'Save product'}</button></footer>
    </form>
  </section></div>
}
