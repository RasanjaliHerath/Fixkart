import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
export default function MainLayout() { const location = useLocation(); return <><Navbar /><AnimatePresence mode="wait"><motion.main key={location.pathname} className="page-main" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }}><Outlet /></motion.main></AnimatePresence><Footer /></> }
