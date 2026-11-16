import { useRef, useState } from 'react'
import ShoppingHeroVideo from './ShoppingHeroVideo.jsx'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Wrench, Sparkles } from 'lucide-react'
import Container from '../common/Container.jsx'
import Button from '../common/Button.jsx'
export default function HeroSection({ videoEnabled }) {
  const heroRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const reduceMotion = useReducedMotion()
  return <section ref={heroRef} className={`phase-hero ${playing ? "has-shopping-video" : ""}`}>{videoEnabled && <ShoppingHeroVideo heroRef={heroRef} onPlaying={setPlaying}/>}<Container className="phase-hero-inner"><motion.div className="phase-hero-copy" initial={reduceMotion ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .42 }}><span className="eyebrow"><span className="eyebrow-dot" /> YOUR COMPLETE MOBILE TECH DESTINATION</span><h1>Everything Your Phone Needs, <span>All in One Place.</span></h1><p>Discover quality mobile parts, stylish accessories and convenient repair services with FixKart.</p><div className="phase-hero-actions"><Button to="/shop">Shop Now <ArrowRight size={17} /></Button><Button to="/book-repair" variant="secondary"><Wrench size={16} />Book a Repair</Button></div><div className="phase-hero-trust"><Sparkles size={15} />Mobile Parts <i /> Accessories <i /> Repair Services</div></motion.div><motion.div className="phase-hero-art" initial={reduceMotion ? false : { opacity: 0, scale: .985, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .42, delay: .03 }}><span className="hero-art-ring ring-a" /><span className="hero-art-ring ring-b" /><span className="hero-art-glow" /><img src="/images/fixkart-hero.svg" alt="Illustration of a smartphone with mobile accessories" /><span className="hero-float-chip chip-a">Everyday essentials</span><span className="hero-float-chip chip-b">Explore repair services</span></motion.div></Container></section>
}
