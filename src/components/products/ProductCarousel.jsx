import { useRef } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import ProductCard from './ProductCard.jsx'
export default function ProductCarousel({ products, label = 'Popular picks' }) {
  const track = useRef(null)
  const scroll = (direction) => track.current?.scrollBy({ left: direction * Math.max(260, track.current.clientWidth * .72), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  return <div className="carousel-shell"><div className="carousel-controls"><button className="carousel-control" aria-label={`Previous ${label}`} onClick={() => scroll(-1)}><ArrowLeft size={18} /></button><button className="carousel-control" aria-label={`Next ${label}`} onClick={() => scroll(1)}><ArrowRight size={18} /></button></div><div className="product-carousel" ref={track} aria-label={label} tabIndex="0">{products.map((product) => <div className="carousel-item" key={product.id}><ProductCard product={product} /></div>)}</div></div>
}
