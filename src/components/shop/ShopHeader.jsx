import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, ChevronRight, Tag } from 'lucide-react'
import Container from '../common/Container.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
export default function ShopHeader({ category }) {
  const { categories } = useAdminDemo()
  const [params, setParams] = useSearchParams()
  const searchParam = params.get('search') || ''
  const timer = useRef(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const search = (event) => { const value = event.currentTarget.value.trim(); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setParams((current) => { const next = new URLSearchParams(current); value ? next.set('search', value) : next.delete('search'); next.delete('page'); return next }, { preventScrollReset: true }), 240) }
  const current = categories.find((item) => item.slug && item.slug === category)
  return <Container><nav className="shop-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} /><Link to="/shop">Shop</Link>{current && <><ChevronRight size={14} /><span aria-current="page">{current.name}</span></>}</nav><header className="shop-page-heading"><div><span className="eyebrow">THE FIXKART COLLECTION</span><h1>{current ? `Shop ${current.name}` : 'Shop Mobile Parts & Accessories'}</h1><p>Explore quality mobile accessories, replacement parts and everyday tech essentials.</p></div><span className="shop-demo-label">Demo catalog · Prices and stock are illustrative</span></header><section className="shop-promo"><span className="shop-promo-icon"><Tag size={19} /></span><div><strong>Discover the latest at FixKart</strong><p>Explore our offers page for promotional updates.</p></div><Link to="/offers">Explore Offers <ChevronRight size={15} /></Link></section><form className="shop-search" role="search" onSubmit={(event) => event.preventDefault()}><Search size={19} /><label className="sr-only" htmlFor="shop-search-input">Search products, brands or accessories</label><input key={searchParam} id="shop-search-input" defaultValue={searchParam} onChange={search} placeholder="Search products, brands or accessories..." /><kbd>Search</kbd></form></Container>
}
