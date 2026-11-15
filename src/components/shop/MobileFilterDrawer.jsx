import { AnimatePresence, motion } from 'motion/react'
import DrawerLayer from '../common/DrawerLayer.jsx'
import ShopSidebar from './ShopSidebar.jsx'
export default function MobileFilterDrawer({ open, onClose, filterState }) {
  return <AnimatePresence>{open && <DrawerLayer className="mobile-filter-layer" onClose={onClose}><motion.button className="filter-backdrop" aria-hidden="true" tabIndex={-1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} /><motion.aside className="mobile-filter-drawer" role="dialog" aria-modal="true" tabIndex={-1} aria-label="Product filters" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}><ShopSidebar filterState={filterState} mobile onClose={onClose} /></motion.aside></DrawerLayer>}</AnimatePresence>
}
