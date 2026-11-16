import { isStorefrontCategory } from '../../data/categories.js'
import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X, Search, ShoppingCart, ChevronDown, UserRound } from 'lucide-react'
import { navigation } from '../../data/navigation.js'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { useNavigate } from 'react-router-dom'
import { useContext } from 'react'
import { CartContext } from '../../context/CartState.js'
import useAuth from '../../hooks/useAuth.js'
import DrawerLayer from '../common/DrawerLayer.jsx'
import Logo from '../common/Logo.jsx'
import ThemeSwitcher from '../common/ThemeSwitcher.jsx'
export default function MobileNav() {
  const [open, setOpen] = useState(false); const [shopOpen, setShopOpen] = useState(false); const navigate = useNavigate(); const { count } = useContext(CartContext); const { customer, signOut } = useAuth(); const { categories } = useAdminDemo()
  const close = useCallback(() => setOpen(false), [])
  useEffect(() => {
    if (!open) return
    const mobile = window.matchMedia('(max-width: 700px)')
    const handleResize = event => { if (!event.matches) close() }
    mobile.addEventListener('change', handleResize)
    return () => mobile.removeEventListener('change', handleResize)
  }, [open, close])
  return <div className="mobile-header"><div className="mobile-top"><Logo /><button className="icon-button" aria-label="Search" onClick={() => navigate('/shop')}><Search size={20} /></button><Link className="icon-button cart-action" to="/cart" aria-label={`Cart, ${count} items`}><ShoppingCart size={20} />{count > 0 && <span className="cart-count">{count}</span>}</Link><button className="icon-button" aria-label="Open menu" aria-expanded={open} onClick={event => { event.currentTarget.focus(); setOpen(true) }}><Menu size={22} /></button></div><AnimatePresence>{open && <DrawerLayer onClose={close}><motion.button className="drawer-backdrop" aria-hidden="true" tabIndex={-1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} /><motion.aside className="mobile-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }} role="dialog" aria-modal="true" tabIndex={-1} aria-label="Mobile navigation"><div className="drawer-head"><Logo /><button className="icon-button" aria-label="Close menu" data-initial-focus onClick={close}><X size={21} /></button></div><nav className="drawer-links" aria-label="Mobile navigation links">{navigation.map(({ label, to, icon: Icon, accent }) => label === 'Shop' ? <div className="drawer-shop" key={label}><button className="drawer-link" aria-expanded={shopOpen} onClick={() => setShopOpen(!shopOpen)}><Icon size={18} />Shop <ChevronDown size={16} className={shopOpen ? 'rotate' : ''} /></button>{shopOpen && <div className="drawer-categories">{categories.filter(isStorefrontCategory).map((category) => <Link key={category.name} to={category.slug ? `/shop?category=${category.slug}` : '/shop'} onClick={close}>{category.name}</Link>)}</div>}</div> : <NavLink key={label} to={to} className="drawer-link" onClick={close}><Icon size={18} className={accent ? 'accent-icon' : ''} />{label}</NavLink>)}</nav><div className="drawer-bottom">{customer?<><Link className="drawer-link" to="/profile" onClick={()=>setOpen(false)}><UserRound size={18}/>My Account</Link><Link className="drawer-link" to="/profile/orders" onClick={()=>setOpen(false)}>My Orders</Link><Link className="drawer-link" to="/profile/repairs" onClick={()=>setOpen(false)}>My Repairs</Link><Link className="drawer-link" to="/profile/wishlist" onClick={()=>setOpen(false)}>Wishlist</Link><button className="drawer-link" onClick={()=>{signOut();setOpen(false)}}><UserRound size={18}/>Sign Out</button></>:<Link className="drawer-link" to="/login" onClick={()=>setOpen(false)}><UserRound size={18}/>Account</Link>}<ThemeSwitcher mobile /></div></motion.aside></DrawerLayer>}</AnimatePresence></div>
}
