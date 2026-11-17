import { Package } from 'lucide-react'
import { useState } from 'react'
import { offerImageUrl } from '../../services/promotionService.js'

function OfferPhoto({ candidates, bannerClass }) {
  const [index, setIndex] = useState(0)
  const product = candidates[index]

  return product
    ? <img key={index} className={product.banner ? bannerClass : undefined}
        src={product.image} alt={product.name} loading="lazy" onError={() => setIndex(index + 1)} />
    : <Package size={32} strokeWidth={1} aria-hidden="true" />
}


export default function PromotionImage({ offer, products, bannerClass }) {
  const ids = new Set(offer.productIds.map(String))
  const category = offer.category?.toLowerCase()
  const eligible = products.filter(product => ids.has(product.id) || product.category.toLowerCase() === category)
  const photos = eligible.filter(product => product.imageUrl?.trim()).sort((a, b) =>
    Number(ids.has(b.id)) - Number(ids.has(a.id)) || a.id.localeCompare(b.id))
  if (offer.imageUrl) photos.unshift({ image: offerImageUrl(offer.imageUrl), name: '', banner: true })
  const photoKey = JSON.stringify(photos.map(product => [product.id, product.image]))
  return <OfferPhoto key={photoKey} candidates={photos} bannerClass={bannerClass} />
}
