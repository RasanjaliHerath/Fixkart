import { ArrowRight, CalendarDays, Package, Tag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '../components/common/Container.jsx'
import Reveal from '../components/home/Reveal.jsx'
import useAdminDemo from '../hooks/useAdminDemo.js'
import { listOffers, offerImageUrl } from '../services/promotionService.js'
import './Offers.css'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' })
const date = new Intl.DateTimeFormat('en-LK', { dateStyle: 'medium', timeStyle: 'short' })

function OfferPhoto({ candidates }) {
  const [index, setIndex] = useState(0)
  const product = candidates[index]

  return product
    ? <img key={index} className={product.banner ? 'store-offer-banner' : undefined}
        src={product.image} alt={product.name} loading="lazy" onError={() => setIndex(index + 1)} />
    : <Package size={56} strokeWidth={1} aria-hidden="true" />
}

function OfferCard({ offer, products, categories }) {
  const category = offer.category?.toLowerCase()
  const ids = new Set(offer.productIds.map(String))
  const eligible = products.filter(product => ids.has(product.id) || product.category.toLowerCase() === category)
  const photos = eligible.filter(product => product.imageUrl?.trim()).sort((a, b) =>
    Number(ids.has(b.id)) - Number(ids.has(a.id)) || a.id.localeCompare(b.id))
  if (offer.imageUrl) photos.unshift({ image: offerImageUrl(offer.imageUrl), name: '', banner: true })
  const photoKey = JSON.stringify(photos.map(product => [product.id, product.image]))
  const categorySlug = eligible.find(product => product.category.toLowerCase() === category)?.category
    ?? categories.find(item => item.slug.toLowerCase() === category)?.slug
  const productId = !category && ids.size === 1 ? [...ids][0] : null
  const target = categorySlug ? '/shop?category=' + encodeURIComponent(categorySlug)
    : productId ? '/product/' + encodeURIComponent(productId) : '/shop'
  const action = categorySlug ? 'Shop Category' : productId ? 'Shop This Deal' : 'Browse Shop'
  const discount = offer.discountType === 'PERCENTAGE' ? offer.discountValue + '%' : money.format(offer.discountValue)
  const expires = new Date(offer.endsAt)

  return (
    <article className="store-offer-card">
      <div className="store-offer-photo">
        <OfferPhoto key={photoKey} candidates={photos} />
        <span className="store-offer-badge">{discount} OFF</span>
      </div>
      <div className="store-offer-copy">
        <h3>{offer.title}</h3>
        {offer.description && <p>{offer.description}</p>}
        <strong>{discount} off per eligible item</strong>
        {offer.endsAt && Number.isFinite(expires.getTime()) && (
          <p className="store-offer-expiry"><CalendarDays size={16} aria-hidden="true" />
            <span>Valid until <time dateTime={offer.endsAt}>{date.format(expires)}</time></span>
          </p>
        )}
        {eligible.length > 0 && (
          <ul className="store-offer-products" aria-label="Eligible products">
            {eligible.map(product => (
              <li key={product.id}><Link to={'/product/' + product.id}>{product.name}</Link></li>
            ))}
          </ul>
        )}
        <Link className="store-offer-action" to={target}>{action}<ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </article>
  )
}

export default function Offers() {
  const { products, categories } = useAdminDemo()
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    listOffers().then(offers => { if (active) setResult({ offers }) })
      .catch(error => { if (active) setResult({ error: error.userMessage || 'Offers could not be loaded.' }) })
    return () => { active = false }
  }, [attempt])

  return (
    <div className="store-offers">
      <header className="store-offers-hero">
        <Container>
          <Reveal>
            <span className="eyebrow">EXCLUSIVE FIXKART DEALS</span>
            <h1>Big Savings. Better Tech.</h1>
            <p>Discover the latest offers on mobile accessories, spare parts, and more.</p>
            <p className="store-offers-note"><Tag size={17} aria-hidden="true" />Eligible discounts are applied automatically at checkout.</p>
          </Reveal>
        </Container>
      </header>
      <Container className="store-offers-content">
        <h2>Current offers</h2>
        {!result ? (
          <>
            <p role="status">Loading offers…</p>
            <div className="store-offers-grid" aria-hidden="true">
              {[1, 2, 3].map(key => <div className="store-offer-skeleton" key={key}><div /><span /><span /></div>)}
            </div>
          </>
        ) : result.error ? (
          <div className="store-offer-state">
            <p role="alert">{result.error}</p>
            <button className="store-offer-action" type="button" onClick={() => {
              setResult(null)
              setAttempt(value => value + 1)
            }}>Try Again</button>
          </div>
        ) : result.offers.length ? (
          <div className="store-offers-grid motion-stagger">
            {result.offers.map(offer => <OfferCard key={offer.id} offer={offer} products={products} categories={categories} />)}
          </div>
        ) : (
          <div className="store-offer-state">
            <Tag size={30} aria-hidden="true" />
            <h3>No offers available right now</h3>
            <p>You can still browse the full product catalog.</p>
            <Link className="store-offer-action" to="/shop">Browse Shop<ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        )}
      </Container>
    </div>
  )
}
