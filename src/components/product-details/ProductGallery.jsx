import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ImageOff, Maximize2, X } from 'lucide-react'

export default function ProductGallery({ product }) {
  const [zoomed, setZoomed] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => { if (!zoomed) return undefined; const onKey=(event)=>event.key==='Escape'&&setZoomed(false); window.addEventListener('keydown',onKey); return()=>window.removeEventListener('keydown',onKey) }, [zoomed])
  return <>
    <div className="pdp-gallery"><div className="pdp-gallery-thumbs"><button type="button" className="active" aria-label={`Show ${product.name} image`} aria-pressed="true"><img src={product.image} alt="" /></button></div><div className="pdp-main-image">{failed ? <div className="pdp-image-fallback"><ImageOff size={34}/><span>Product image unavailable</span></div> : <img src={product.image} alt={product.name} onError={()=>setFailed(true)} />}{!failed&&<button type="button" className="pdp-zoom-button" onClick={()=>setZoomed(true)} aria-label="Enlarge product image"><Maximize2 size={17}/></button>}</div><div className="pdp-gallery-caption">One product image is available from the current catalog.</div></div>
    <AnimatePresence>{zoomed&&!failed&&<motion.div className="pdp-zoom-backdrop" role="dialog" aria-modal="true" aria-label={`Enlarged image of ${product.name}`} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setZoomed(false)}><button type="button" className="pdp-zoom-close" aria-label="Close enlarged image" onClick={()=>setZoomed(false)}><X size={21}/></button><motion.img src={product.image} alt={product.name} initial={{scale:.96}} animate={{scale:1}} onClick={(event)=>event.stopPropagation()}/></motion.div>}</AnimatePresence>
  </>
}
