import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

export default function MainLayout() {
  const { pathname } = useLocation()
  return <><Navbar /><main className="page-main motion-page" key={pathname}><Outlet /></main><Footer /></>
}
