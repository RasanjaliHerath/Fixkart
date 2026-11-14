import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ShopSidebar from './ShopSidebar.jsx'
export default function MobileFilterDrawer({ open, onClose, filterState }) {
  const panel = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector('button, input, select')?.focus()
    const keydown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab' && panel.current) {
        const focusable = [...panel.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),[href]')]
        const first = focusable[0]; const last = focusable.at(-1)
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener('keydown', keydown)
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', keydown); previousFocus?.focus?.() }
  }, [open, onClose])
  return <AnimatePresence>{open && <div className="mobile-filter-layer"><motion.button className="filter-backdrop" aria-label="Close filters" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} /><motion.aside ref={panel} className="mobile-filter-drawer" role="dialog" aria-modal="true" aria-label="Product filters" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}><ShopSidebar filterState={filterState} mobile onClose={onClose} /></motion.aside></div>}</AnimatePresence>
}
