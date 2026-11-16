import { useEffect, useState } from 'react'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { deleteOffer, listOffers, offerImageUrl, saveOffer } from '../../services/promotionService.js'

const blank = { title: '', description: '', discountType: 'PERCENTAGE', discountValue: '', startsAt: '', endsAt: '', active: false, productIds: [], category: '' }
const localTime = value => {
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function Offers() {
  const { products, categories } = useAdminDemo()
  const [offers, setOffers] = useState(null)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [image, setImage] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)

  useEffect(() => {
    if (image) return () => URL.revokeObjectURL(image.preview)
  }, [image])

  const open = offer => {
    setImage(null)
    setRemoveImage(false)
    setError('')
    setForm(offer)
  }
  useEffect(() => {
    let active = true
    listOffers(true).then(rows => { if (active) setOffers(rows) })
      .catch(err => { if (active) setError(err.userMessage) })
    return () => { active = false }
  }, [])
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const run = async action => {
    if (busy) return
    setBusy(true)
    setError('')
    try { await action(); open(null); setOffers(await listOffers(true)) }
    catch (err) { setError(err.response?.data?.message || err.userMessage || err.message) }
    finally { setBusy(false) }
  }
  return <div className="admin-page-content">
    <header className="admin-page-heading"><h1>Offers &amp; Promotions</h1><button disabled={busy} className="admin-primary-button" onClick={() => open(blank)}>Create offer</button></header>
    {error && <p role="alert">{error}</p>}
    <section className="admin-panel">
      {!offers && !error && <p role="status">Loading offers…</p>}
      {offers?.length === 0 && <p>No offers yet.</p>}
      {offers?.map(offer => <article key={offer.id} className="history-card">
        <h2>{offer.title}</h2><p>{offer.active ? 'Enabled' : 'Inactive'} · {new Date(offer.startsAt).toLocaleString()} to {new Date(offer.endsAt).toLocaleString()}</p>
        <button className="admin-button secondary" disabled={busy} onClick={() => open({ ...offer, startsAt: localTime(offer.startsAt), endsAt: localTime(offer.endsAt) })}>Edit</button>
        <button className="admin-button secondary" disabled={busy} onClick={() => run(() => saveOffer({ ...offer, active: !offer.active }))}>{offer.active ? 'Deactivate' : 'Activate'}</button>
        <button className="admin-button secondary" disabled={busy} onClick={() => { if (window.confirm('Delete this offer?')) run(() => deleteOffer(offer.id)) }}>Delete</button>
      </article>)}
    </section>
    {form && <section className="admin-panel"><form className="admin-form-grid" onSubmit={event => {
      event.preventDefault()
      run(() => saveOffer({ ...form, startsAt: new Date(form.startsAt).toISOString(), endsAt: new Date(form.endsAt).toISOString() },
        { image: image?.file, removeImage }))
    }}>
      <label>Title<input required maxLength={160} value={form.title} onChange={event => update('title', event.target.value)}/></label>
      <label>Description<textarea maxLength={1000} value={form.description || ''} onChange={event => update('description', event.target.value)}/></label>
      <label>Discount type<select value={form.discountType} onChange={event => update('discountType', event.target.value)}><option>PERCENTAGE</option><option value="FIXED">Fixed amount (LKR)</option></select></label>
      <label>Discount per item<input required type="number" min="0.01" step="0.01" value={form.discountValue} onChange={event => update('discountValue', event.target.value)}/></label>
      <label>Start<input required type="datetime-local" value={form.startsAt} onChange={event => update('startsAt', event.target.value)}/></label>
      <label>End<input required type="datetime-local" value={form.endsAt} onChange={event => update('endsAt', event.target.value)}/></label>
      <label>Category<select value={form.category || ''} onChange={event => update('category', event.target.value)}><option value="">Select category</option>{categories.filter(item => item.slug).map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
      <label>Eligible products<select multiple value={form.productIds.map(String)} onChange={event => update('productIds', Array.from(event.target.selectedOptions, option => Number(option.value)))}>{products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
      <label><input type="checkbox" checked={form.active} onChange={event => update('active', event.target.checked)}/> Active</label>
      <div className="admin-wide-field">
        <label>Offer Image (optional)
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => {
            const file = event.target.files[0]
            event.target.value = ''
            if (!file) return
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
              setError('Select a JPG, PNG or WebP image up to 5 MB.')
              return
            }
            setError('')
            setImage({ file, preview: URL.createObjectURL(file) })
            setRemoveImage(false)
          }}/>
        </label>
        {(image || (form.imageUrl && !removeImage)) && <>
          <img src={image?.preview || offerImageUrl(form.imageUrl)} alt="Offer banner preview" style={{ maxWidth: '100%', maxHeight: 160, objectFit: 'contain' }}/>
          <button type="button" className="admin-button secondary" disabled={busy} onClick={() => {
            setImage(null)
            setRemoveImage(Boolean(form.imageUrl))
          }}>Remove image</button>
        </>}
        {removeImage && <button type="button" className="admin-button secondary" disabled={busy} onClick={() => setRemoveImage(false)}>Keep saved image</button>}
      </div>
      <footer><button type="button" disabled={busy} onClick={() => open(null)}>Cancel</button><button className="admin-primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save offer'}</button></footer>
    </form></section>}
  </div>
}
