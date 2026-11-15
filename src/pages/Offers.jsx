import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '../components/common/Container.jsx'
import useAdminDemo from '../hooks/useAdminDemo.js'
import { listOffers } from '../services/promotionService.js'

export default function Offers() {
  const { products } = useAdminDemo()
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    listOffers().then(offers => { if (active) setResult({ offers }) })
      .catch(error => { if (active) setResult({ error: error.userMessage }) })
    return () => { active = false }
  }, [])
  return <Container className="listing-page">
    <h1>Offers &amp; Promotions</h1><p>Eligible discounts are applied automatically at checkout.</p>
    {!result ? <p role="status">Loading offers…</p> : result.error ? <p role="alert">{result.error}</p> :
      result.offers.length ? <div className="repair-how-grid motion-stagger">{result.offers.map(offer =>
        <article className="repair-how-item motion-offer" key={offer.id}>
          <h2>{offer.title}</h2><p>{offer.description}</p>
          <strong>{offer.discountType === 'PERCENTAGE' ? offer.discountValue + '%' : 'LKR ' + offer.discountValue} off per item</strong>
          <p>Valid until {new Date(offer.endsAt).toLocaleString()}</p>
          <ul>{products.filter(product => offer.productIds.some(id => String(id) === product.id) ||
            offer.category?.toLowerCase() === product.category.toLowerCase()).map(product =>
              <li key={product.id}><Link to={'/product/' + product.id}>{product.name}</Link></li>)}</ul>
        </article>
      )}</div> : <p>No offers are available right now.</p>}
  </Container>
}
