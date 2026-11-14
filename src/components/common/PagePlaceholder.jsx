import { motion } from 'motion/react'
import Container from './Container.jsx'
export default function PagePlaceholder({ title, description = 'We are building something useful for you. This page is coming in the next phase.' }) { return <Container className="placeholder-wrap"><motion.div className="placeholder-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}><span className="eyebrow">FIXKART · PHASE 01</span><h1>{title}</h1><p>{description}</p><span className="placeholder-pill">Coming in the next phase</span></motion.div></Container> }
