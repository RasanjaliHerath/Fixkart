import { CalendarClock, CircleCheck, Clock, Edit3, Plus, Search, Tag, Trash2 } from 'lucide-react'
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx'
import PromotionImage from '../../components/products/PromotionImage.jsx'
import './Offers.css'
import { useEffect, useState } from 'react'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { deleteOffer, listOffers, offerImageUrl, saveOffer } from '../../services/promotionService.js'

const blank = { title: '', description: '', discountType: 'PERCENTAGE', discountValue: '', startsAt: '', endsAt: '', active: false, productIds: [], category: '' }
const localTime = value => {
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

const filters = ['All Offers', 'Active', 'Scheduled', 'Expired', 'Disabled']
const metrics = [
  ['Total Offers', Tag, 'All Offers'],
  ['Active Now', CircleCheck, 'Active'],
  ['Scheduled Offers', CalendarClock, 'Scheduled'],
  ['Expired Offers', Clock, 'Expired'],
]
const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' })
const date = new Intl.DateTimeFormat('en-LK', { dateStyle: 'medium', timeStyle: 'short' })

function promotionStatus(offer, now) {
  if (!offer.active) return 'Disabled'
  if (Date.parse(offer.endsAt) <= now) return 'Expired'
  return Date.parse(offer.startsAt) > now ? 'Scheduled' : 'Active'
}

export default function Offers() {
  const { products, categories } = useAdminDemo()
  const [offers, setOffers] = useState(null)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState(filters[0])
  const [now, setNow] = useState(Date.now)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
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
      .catch(err => { if (active) setLoadError(err.userMessage || "Offers could not be loaded.") })
    return () => { active = false }
  }, [attempt])
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const run = async action => {
    if (busy) return
    setBusy(true)
    setError('')
    try { await action(); open(null); setOffers(await listOffers(true)); setNow(Date.now()) }
    catch (err) { setError(err.response?.data?.message || err.userMessage || err.message) }
    finally { setBusy(false) }
  }
  const rows = (offers || []).map(offer => ({ offer, status: promotionStatus(offer, now) }))
  const search = query.trim().toLowerCase()
  const visible = rows.filter(({ offer, status }) => (filter === filters[0] || status === filter) &&
    [offer.title, offer.description].some(value => value?.toLowerCase().includes(search)))
  const reset = () => { setQuery(''); setFilter(filters[0]) }

  return <div className="admin-page-content admin-offers">
    <header className="admin-page-heading">
      <div><h1>Offers &amp; Promotions</h1><p>Create, manage and track promotional campaigns.</p></div>
      <button disabled={busy} className="admin-primary-button" onClick={() => open(blank)}><Plus size={18} aria-hidden="true"/> Create Offer</button>
    </header>
    {!form && error && <p className="admin-offer-error" role="alert">{error}</p>}
    {offers && <div className="admin-offer-metrics motion-stagger">
      {metrics.map(([label, Icon, key]) => <div className="admin-panel admin-offer-stat" key={key}>
        <span className="admin-offer-icon"><Icon size={20} aria-hidden="true"/></span>
        <span>{label}<strong>{key === filters[0] ? rows.length : rows.filter(row => row.status === key).length}</strong></span>
      </div>)}
    </div>}
    <section className="admin-panel admin-offer-list" aria-labelledby="admin-offer-list-title">
      <div className="admin-offer-toolbar">
        <h2 id="admin-offer-list-title">Campaigns</h2>
        {offers && <div className="admin-offer-filters">
          <label><Search size={17} aria-hidden="true"/><input type="search" aria-label="Search offers" placeholder="Search offers" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <select aria-label="Filter by status" value={filter} onChange={event => setFilter(event.target.value)}>
            {filters.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>}
      </div>
      {!offers && !loadError && <p className="admin-offer-state" role="status">Loading offers…</p>}
      {loadError && <div className="admin-offer-state"><p role="alert">{loadError}</p>
        <button type="button" className="admin-button secondary" onClick={() => { setLoadError(''); setAttempt(value => value + 1) }}>Try again</button>
      </div>}
      {offers && !visible.length && <div className="admin-offer-state">
        <Tag size={24} aria-hidden="true"/>
        <strong>{query || filter !== filters[0] ? 'No matching offers' : 'No offers yet'}</strong>
        {(query || filter !== filters[0]) && <button className="admin-button secondary" onClick={reset}>Reset filters</button>}
      </div>}
      <div className="admin-offer-rows motion-stagger">
        {visible.map(({ offer, status }) => <article key={offer.id} className="admin-offer-row">
          <div className="admin-offer-thumb"><PromotionImage offer={offer} products={products} bannerClass="admin-offer-banner"/></div>
          <div className="admin-offer-summary">
            <h3>{offer.title}</h3>
            {offer.description && <p>{offer.description}</p>}
            <div className="admin-offer-badges">
              <span>{offer.discountType === 'PERCENTAGE' ? offer.discountValue + '%' : money.format(offer.discountValue)} OFF</span>
              <span data-status={status}>{status}</span>
            </div>
          </div>
          <dl className="admin-offer-meta">
            <div><dt>Eligibility</dt><dd>{[
              offer.category && (categories.find(item => item.slug === offer.category)?.name || offer.category),
              offer.productIds.length ? offer.productIds.length + ' selected product(s)' : null,
            ].filter(Boolean).join(' · ') || 'No eligible products'}</dd></div>
            <div><dt>Schedule</dt><dd><time dateTime={offer.startsAt}>{date.format(new Date(offer.startsAt))}</time> – <time dateTime={offer.endsAt}>{date.format(new Date(offer.endsAt))}</time></dd></div>
          </dl>
          <div className="admin-offer-actions" aria-label={offer.title + ' actions'}>
            <button className="admin-button secondary" disabled={busy} onClick={() => open({ ...offer, startsAt: localTime(offer.startsAt), endsAt: localTime(offer.endsAt) })}><Edit3 size={15} aria-hidden="true"/> Edit<span className="admin-offer-sr"> {offer.title}</span></button>
            <button className="admin-button secondary" disabled={busy || !offer.active && Date.parse(offer.endsAt) <= now} onClick={() => run(() => saveOffer({ ...offer, active: !offer.active }))}>{offer.active ? 'Deactivate' : 'Activate'}<span className="admin-offer-sr"> {offer.title}</span></button>
            <button className="admin-button danger-outline" disabled={busy} onClick={() => setDeleting(offer)}><Trash2 size={15} aria-hidden="true"/> Delete<span className="admin-offer-sr"> {offer.title}</span></button>
          </div>
        </article>)}
      </div>
    </section>
    {deleting && <ConfirmDialog title={`Delete ${deleting.title}?`} description="This permanently removes the offer." confirmLabel="Delete offer"
      onCancel={() => setDeleting(null)} onConfirm={() => { const id = deleting.id; setDeleting(null); return run(() => deleteOffer(id)) }}/>}
    {form && <section className="admin-panel admin-offer-editor" aria-labelledby="offer-editor-title"><h2 id="offer-editor-title">{form.id ? 'Edit offer' : 'Create offer'}</h2><form onSubmit={event => {
      event.preventDefault()
      if (new Date(form.startsAt) >= new Date(form.endsAt)) {
        setError('The end date must be after the start date.')
        return
      }
      if (!form.category && !form.productIds.length) {
        setError('Choose a category or at least one eligible product.')
        return
      }
      run(() => saveOffer({ ...form, startsAt: new Date(form.startsAt).toISOString(), endsAt: new Date(form.endsAt).toISOString() },
        { image: image?.file, removeImage }))
    }}>
      <fieldset className="admin-offer-fieldset" disabled={busy}><legend>Basic Information</legend><div className="admin-form-grid">
      <label>Offer title<input required autoFocus maxLength={160} value={form.title} onChange={event => update('title', event.target.value)}/></label>
      <label className="admin-wide-field">Description<textarea maxLength={1000} value={form.description || ''} onChange={event => update('description', event.target.value)}/></label>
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
      </div></fieldset>
      <fieldset className="admin-offer-fieldset" disabled={busy}><legend>Discount Configuration</legend><div className="admin-form-grid">
      <label>Discount type<select value={form.discountType} onChange={event => update('discountType', event.target.value)}><option>PERCENTAGE</option><option value="FIXED">Fixed amount (LKR)</option></select></label>
      <label>Discount per item<input required type="number" min="0.01" max={form.discountType === 'PERCENTAGE' ? 100 : 99999999.99} step="0.01" value={form.discountValue} onChange={event => update('discountValue', event.target.value)}/></label>
      </div></fieldset>
      <fieldset className="admin-offer-fieldset" disabled={busy}><legend>Eligibility</legend><div className="admin-form-grid">
      <label>Category<select value={form.category || ''} onChange={event => update('category', event.target.value)}><option value="">Select category</option>{categories.filter(item => item.slug).map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
      <label>Eligible products<select multiple value={form.productIds.map(String)} onChange={event => update('productIds', Array.from(event.target.selectedOptions, option => Number(option.value)))}>{products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
      </div></fieldset>
      <fieldset className="admin-offer-fieldset" disabled={busy}><legend>Schedule</legend><div className="admin-form-grid">
      <label>Start<input required type="datetime-local" value={form.startsAt} onChange={event => update('startsAt', event.target.value)}/></label>
      <label>End<input required type="datetime-local" value={form.endsAt} onChange={event => update('endsAt', event.target.value)}/></label>
      <label><input type="checkbox" checked={form.active} onChange={event => update('active', event.target.checked)}/> Active</label>
      </div></fieldset>
      {error && <p className="admin-offer-error" role="alert">{error}</p>}
      <footer><button className="admin-button secondary" type="button" disabled={busy} onClick={() => open(null)}>Cancel</button><button className="admin-primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save offer'}</button></footer>
    </form></section>}
  </div>
}
