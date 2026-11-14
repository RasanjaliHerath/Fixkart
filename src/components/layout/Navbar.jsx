import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, UserRound, ShoppingCart, ArrowRight } from 'lucide-react'
import Container from '../common/Container.jsx'
import Logo from '../common/Logo.jsx'
import ThemeSwitcher from '../common/ThemeSwitcher.jsx'
import DesktopNav from './DesktopNav.jsx'
import MobileNav from './MobileNav.jsx'
import { CartContext } from '../../context/CartState.js'
import useAuth from '../../hooks/useAuth.js'
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false); const [query, setQuery] = useState(''); const navigate = useNavigate(); const { count } = useContext(CartContext); const { customer } = useAuth()
  useEffect(() => { const listener = () => setScrolled(window.scrollY > 8); window.addEventListener('scroll', listener, { passive: true }); return () => window.removeEventListener('scroll', listener) }, [])
  const search = (event) => { event.preventDefault(); navigate(query.trim() ? `/shop?search=${encodeURIComponent(query.trim())}` : '/shop') }
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}><div className="announcement"><Container className="announcement-inner"><span><strong>Welcome to FixKart</strong><i />Best Parts. Best Repairs.</span><span className="announcement-copy">Discover quality mobile accessories and trusted repair services <ArrowRight size={13} /></span></Container></div><div className="main-header"><Container className="main-header-inner"><div className="desktop-logo"><Logo /></div><form className="search-box" onSubmit={search}><Search size={18} /><input aria-label="Search products" placeholder="Search parts, accessories and more..." value={query} onChange={(event) => setQuery(event.target.value)} /><button aria-label="Submit search"><ArrowRight size={17} /></button></form><div className="header-actions"><ThemeSwitcher /><Link className="icon-button" to={customer?'/profile':'/login'} aria-label={customer?'My account':'Account'}><UserRound size={19} /></Link><Link className="icon-button cart-action" to="/cart" aria-label={`Cart, ${count} items`}><ShoppingCart size={19} /><span className="cart-count">{count}</span></Link></div><MobileNav /></Container></div><div className="nav-row"><Container><DesktopNav /></Container></div></header>
}
