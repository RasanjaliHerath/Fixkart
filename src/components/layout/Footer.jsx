import { Link } from 'react-router-dom'
import Container from '../common/Container.jsx'
import Logo from '../common/Logo.jsx'
const quick = [['Home', '/'], ['Shop', '/shop'], ['Book Repair', '/book-repair']]
const support = [['Track Order', '/track-order'], ['About Us', '/about'], ['Contact', '/contact']]
export default function Footer() {
  return <footer className="site-footer"><Container><div className="footer-main"><div className="footer-brand"><Logo light /><p>Best Parts. Best Repairs.</p><p className="footer-description">Mobile parts, everyday accessories and convenient repair booking in one place.</p></div><div className="footer-column"><h3>Quick Links</h3>{quick.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}</div><div className="footer-column"><h3>Customer Support</h3>{support.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}</div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} FixKart. All rights reserved.</span><span>Thoughtfully made for your everyday tech.</span></div></Container></footer>
}
