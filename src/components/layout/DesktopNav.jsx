import { NavLink } from 'react-router-dom'
import { navigation } from '../../data/navigation.js'
import ShopDropdown from './ShopDropdown.jsx'
export default function DesktopNav() { return <nav className="desktop-nav" aria-label="Main navigation">{navigation.map(({ label, to, icon: Icon, emphasis, accent }) => label === 'Shop' ? <ShopDropdown key={label} /> : <NavLink key={label} to={to} className={({ isActive }) => `nav-link ${isActive && to !== '/' ? 'active' : ''} ${emphasis ? 'nav-offer' : ''} ${accent ? 'nav-ai' : ''}`} end={to === '/'}>{accent && <Icon size={15} />}{label}</NavLink>)}</nav> }
