import { isStorefrontCategory } from '../../data/categories.js'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ArrowUpRight, Grid2X2 } from 'lucide-react'
import useAdminDemo from '../../hooks/useAdminDemo.js'
export default function ShopDropdown() {
  const { categories } = useAdminDemo()
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useEffect(() => { const onKey = (event) => { if (event.key === 'Escape') setOpen(false) }; const onClick = (event) => { if (!root.current?.contains(event.target)) setOpen(false) }; document.addEventListener('keydown', onKey); document.addEventListener('pointerdown', onClick); return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onClick) } }, [])
  return <div className="shop-dropdown" ref={root} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}><Link to="/shop" className="nav-link" aria-haspopup="true" aria-expanded={open} onClick={(event) => { if (!open) { event.preventDefault(); setOpen(true) } }}>Shop <ChevronDown size={14} /></Link>{open && <div className="shop-menu" role="menu" onKeyDown={(event) => { if (event.key === 'ArrowDown') { event.preventDefault(); root.current?.querySelector('[role="menuitem"]')?.focus() } }}><div className="shop-menu-heading"><div><span className="eyebrow">FIND YOUR FIT</span><h3>Shop by category</h3></div><Link to="/shop" onClick={() => setOpen(false)}>View all <ArrowUpRight size={15} /></Link></div><div className="shop-menu-grid">{categories.filter(isStorefrontCategory).map(({ name, slug, icon: Icon = Grid2X2 }) => <Link role="menuitem" key={name} to={slug ? `/shop?category=${slug}` : '/shop'} onClick={() => setOpen(false)}><span className="category-icon"><Icon size={18} /></span><span>{name}</span></Link>)}</div></div>}</div>
}
