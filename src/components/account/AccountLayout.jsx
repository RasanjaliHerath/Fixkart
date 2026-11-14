import { Outlet } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../common/Container.jsx'
import AccountSidebar from './AccountSidebar.jsx'
export default function AccountLayout(){return <Container className="account-page"><nav className="pdp-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><span>My Account</span></nav><header className="account-page-heading"><span className="eyebrow">FIXKART CUSTOMER SPACE</span><h1>My FixKart Account</h1><p>Review your demo activity and manage saved account preferences.</p></header><div className="account-layout"><AccountSidebar/><section className="account-content"><Outlet/></section></div></Container>}
