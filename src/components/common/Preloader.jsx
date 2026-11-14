import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Smartphone } from 'lucide-react'
export default function Preloader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem('fixkart-intro'))
  useEffect(() => { if (!show) return undefined; const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; const timer = window.setTimeout(() => { sessionStorage.setItem('fixkart-intro', 'seen'); setShow(false) }, reducedMotion ? 100 : 1450); return () => window.clearTimeout(timer) }, [show])
  return <AnimatePresence>{show && <motion.div className="preloader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} aria-label="Loading FixKart"><motion.div className="preloader-content" initial={{ opacity: 0, scale: 0.92, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.5 }}><span className="preloader-icon"><Smartphone size={30} /></span><strong>Fix<span>Kart</span></strong><p>Best Parts. Best Repairs.</p><span className="loader-line"><i /></span></motion.div></motion.div>}</AnimatePresence>
}
