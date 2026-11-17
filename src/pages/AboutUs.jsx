import { ArrowRight, Compass, Headphones, MapPin, Package, Search, Target, UserRound, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../components/common/Container.jsx'
import Reveal from '../components/home/Reveal.jsx'
import repair from '../assets/images/fixkart.webp'
import earbuds from '../assets/images/earbudsaudio.jpg'
import chargers from '../assets/images/chargersandcbles.webp'
import powerBanks from '../assets/images/powerbnk.jpg'
import '../styles/about.css'

const photos = [
  [earbuds, 'Wireless earbuds displayed in open charging cases'],
  [chargers, 'Mobile devices connected to charging cables'],
  [powerBanks, 'Two portable power banks beside a charging phone'],
]
const features = [
  [Headphones, 'Mobile Accessories & Spare Parts', 'Explore cases, charging gear, replacement screens, batteries, and more.'],
  [Wrench, 'Convenient Repair Booking', 'Describe your device issue and submit a repair request online.'],
  [Package, 'Order Tracking', 'Find your order and check its latest status from your account.'],
  [MapPin, 'Repair Status Tracking', 'Use your booking ID to see the latest update on your repair request.'],
  [Search, 'Product Information & Availability', 'Check product details, prices, and stock before you order.'],
  [UserRound, 'Customer Account', 'Save addresses and favorites, and find your orders and repairs in one place.'],
]
const journey = [
  ['Explore', 'Browse products and accessories or start a repair request.'],
  ['Order or Book', 'Place an order or submit your device repair details.'],
  ['Stay Updated', 'Follow your order or repair status from your account.'],
]

export default function AboutUs() {
  return <div className="about-page">
    <Container>
      <header className="about-hero">
        <span className="eyebrow">GET TO KNOW FIXKART</span>
        <h1>More Than Accessories. <span>We’re Here to Keep You Connected.</span></h1>
        <p>Shop mobile accessories and spare parts, book a repair, and keep up with the requests you make along the way.</p>
      </header>
      <div className="about-collage">
        {photos.map(([src, alt]) => <img key={src} src={src} alt={alt} decoding="async"/>)}
      </div>
      <section className="about-section about-story" aria-labelledby="about-story-title">
        <Reveal className="about-story-frame"><img src={repair} alt="Opened smartphone on a repair workbench" loading="lazy" decoding="async"/></Reveal>
        <Reveal>
          <span className="eyebrow">OUR STORY</span>
          <h2 id="about-story-title">The Idea Behind FixKart</h2>
          <p>A phone can need anything from a new charging cable to a replacement screen. FixKart brings accessories, spare parts, and repair booking into one place, so you can choose the next step that makes sense for your device.</p>
          <p>Browse the catalog, tell us what needs repairing, or check an order or repair request from your account.</p>
        </Reveal>
      </section>
      <section className="about-principles" aria-label="Mission and vision">
        <Reveal className="about-card"><Target aria-hidden="true"/><h2>Our Mission</h2>
          <p>Make it easier to find phone parts and accessories and to ask for help when a device needs repair.</p></Reveal>
        <Reveal className="about-card"><Compass aria-hidden="true"/><h2>Our Vision</h2>
          <p>Make keeping a phone in use a practical choice whenever a replacement part or a repair makes sense.</p></Reveal>
      </section>
      <section className="about-section" aria-labelledby="about-features-title">
        <Reveal><h2 id="about-features-title">Why Choose FixKart?</h2></Reveal>
        <div className="about-feature-grid">
          {features.map(([Icon, title, detail]) => <Reveal className="about-card" key={title}>
            <Icon aria-hidden="true"/><h3>{title}</h3><p>{detail}</p>
          </Reveal>)}
        </div>
      </section>
      <section className="about-section" aria-labelledby="about-journey-title">
        <Reveal><h2 id="about-journey-title">How FixKart Works</h2></Reveal>
        <ol className="about-journey">
          {journey.map(([title, detail], index) => <li key={title}><Reveal>
            <span aria-hidden="true">0{index + 1}</span><h3>{title}</h3><p>{detail}</p>
          </Reveal></li>)}
        </ol>
      </section>
      <Reveal><section className="about-cta" aria-labelledby="about-cta-title">
        <h2 id="about-cta-title">Ready to Experience FixKart?</h2>
        <p>Find the accessories you need or get started with a repair request.</p>
        <div className="about-actions">
          <Link className="button button-primary" to="/shop">Explore Products <ArrowRight size={16} aria-hidden="true"/></Link>
          <Link className="button button-secondary" to="/book-repair">Book a Repair</Link>
        </div>
        <Link className="about-contact" to="/contact">Contact us</Link>
      </section></Reveal>
    </Container>
  </div>
}
