import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Bookmark, ChevronDown, LogOut, Menu, Package, Search, ShoppingBag, ShoppingCart, UserRound, Wrench, X } from 'lucide-react'
import { CartContext } from '../../context/CartState.js'
import { isStorefrontCategory } from '../../data/categories.js'
import { navigation } from '../../data/navigation.js'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import useAuth from '../../hooks/useAuth.js'
import DrawerLayer from '../common/DrawerLayer.jsx'
import Logo from '../common/Logo.jsx'
import ThemeSwitcher from '../common/ThemeSwitcher.jsx'
import './MobileNav.css'

const accountLinks = [
  ['/profile', 'My Account', UserRound],
  ['/profile/orders', 'My Orders', Package],
  ['/profile/repairs', 'My Repairs', Wrench],
  ['/profile/wishlist', 'Wishlist', Bookmark],
]

export default function MobileNav() {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const [shopOpen, setShopOpen] = useState(false)
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const { count } = useContext(CartContext)
  const { customer, signOut } = useAuth()
  const { categories } = useAdminDemo()
  const close = useCallback(() => {
    setOpen(false)
    setShopOpen(false)
  }, [])

  useEffect(() => {
    if (!open) return
    const mobile = window.matchMedia('(max-width: 700px)')
    const handleResize = event => { if (!event.matches) close() }
    mobile.addEventListener('change', handleResize)
    return () => mobile.removeEventListener('change', handleResize)
  }, [open, close])

  return (
    <div className="mobile-header">
      <div className="mobile-top">
        <Logo />
        <button className="icon-button" aria-label="Search" onClick={() => navigate('/shop')}><Search size={20} /></button>
        <Link className="icon-button cart-action" to="/cart" aria-label={`Cart, ${count} items`}>
          <ShoppingCart size={20} />{count > 0 && <span className="cart-count">{count}</span>}
        </Link>
        <button ref={trigger} className="icon-button" aria-label="Open menu" aria-expanded={open}
          aria-controls={open ? 'mobile-navigation' : undefined}
          onClick={event => { event.currentTarget.focus({ preventScroll: true }); setOpen(true) }}><Menu size={22} /></button>
      </div>
      {createPortal(
        <AnimatePresence onExitComplete={() => {
          if (!open && document.activeElement === document.body) trigger.current?.focus({ preventScroll: true })
        }}>
          {open && <DrawerLayer className="mobile-drawer-layer" onClose={close} lockPagePosition>
            <motion.div className="drawer-backdrop" aria-hidden="true"
              initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : .2 }} onClick={close} />
            <motion.aside id="mobile-navigation" className="mobile-drawer"
              initial={reducedMotion ? false : { x: '100%' }} animate={{ x: 0 }}
              exit={reducedMotion ? {} : { x: '100%' }}
              transition={{ duration: reducedMotion ? 0 : .24, ease: [0.22, 1, 0.36, 1] }}
              role="dialog" aria-modal="true" tabIndex={-1} aria-label="Mobile navigation">
              <div className="drawer-head">
                <div onClick={close}><Logo /></div>
                <button className="icon-button" aria-label="Close menu" data-initial-focus onClick={close}><X size={21} /></button>
              </div>
              <div className="drawer-scroll">
                <nav className="drawer-links" aria-label="Mobile navigation links">
                  {navigation.map(({ label, to, icon: Icon }) => label === 'Shop' ? (
                    <div className="drawer-shop" key={label}>
                      <div className="drawer-shop-row">
                        <NavLink to={to} className="drawer-link" onClick={close}><ShoppingBag size={18} aria-hidden="true" />Shop</NavLink>
                        <button className="icon-button" aria-label="Shop categories" aria-expanded={shopOpen}
                          aria-controls={shopOpen ? 'mobile-shop-categories' : undefined}
                          onClick={() => setShopOpen(value => !value)}>
                          <ChevronDown size={18} className={shopOpen ? 'rotate' : ''} aria-hidden="true" />
                        </button>
                      </div>
                      {shopOpen && <div className="drawer-categories" id="mobile-shop-categories">
                        {categories.filter(isStorefrontCategory).map(category => (
                          <Link key={category.name} to={category.slug ? '/shop?category=' + encodeURIComponent(category.slug) : '/shop'}
                            onClick={close}>{category.name}</Link>
                        ))}
                      </div>}
                    </div>
                  ) : <NavLink key={label} to={to} end={to === '/'} className="drawer-link" onClick={close}>
                    <Icon size={18} aria-hidden="true" />{label}
                  </NavLink>)}
                </nav>
                <nav className="drawer-account" aria-label="Account">
                  {customer ? <>
                    {accountLinks.map(([to, label, Icon]) => (
                      <NavLink key={to} end to={to} className="drawer-link" onClick={close}><Icon size={18} aria-hidden="true" />{label}</NavLink>
                    ))}
                    <button className="drawer-link" onClick={() => { signOut(); close() }}><LogOut size={18} aria-hidden="true" />Sign Out</button>
                  </> : <NavLink to="/login" className="drawer-link" onClick={close}><UserRound size={18} aria-hidden="true" />Account</NavLink>}
                </nav>
                <section className="drawer-appearance" aria-labelledby="drawer-appearance-title">
                  <h2 id="drawer-appearance-title">Appearance</h2>
                  <ThemeSwitcher mobile />
                </section>
              </div>
            </motion.aside>
          </DrawerLayer>}
        </AnimatePresence>, document.body)}
    </div>
  )
}
