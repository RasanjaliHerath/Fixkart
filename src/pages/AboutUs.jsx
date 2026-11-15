import Reveal from '../components/home/Reveal.jsx'
import { Link } from 'react-router-dom'
import Container from '../components/common/Container.jsx'

export default function AboutUs() {
  return <Container className="listing-page repair-page">
    <header className="repair-hero-copy">
      <span className="ro-eyebrow">ABOUT FIXKART</span>
      <h1>Best Parts. <em>Best Repairs.</em></h1>
      <p>FixKart brings mobile parts, accessories, and repair requests together in one place.</p>
      <div className="ro-actions"><Link className="ro-button primary" to="/shop">Shop products</Link><Link className="ro-button secondary" to="/book-repair">Book a repair</Link></div>
    </header>
    <Reveal><section className="section-pad"><h2>What we do</h2><p>Browse mobile phone spare parts and accessories, place orders online, or tell us what needs repairing. Your account lets you follow orders and repair requests after submission.</p></section></Reveal>
    <Reveal><section className="section-pad"><h2>Our mission and vision</h2><p>Our mission is to make it easier to find parts and request help for your device. We want keeping a phone in use to be a practical choice whenever a repair makes sense.</p></section></Reveal>
    <Reveal><section className="section-pad"><h2>Why choose FixKart?</h2><p>See current catalog prices and stock, describe a repair in your own words, and check the status of your requests from your account.</p></section></Reveal>
    <Reveal><section className="section-pad"><h2>How FixKart works</h2><ol><li>Choose a product or start a repair request.</li><li>Sign in and confirm your order or submit your repair details.</li><li>Follow the status using your order or booking ID.</li></ol><Link className="ro-button secondary" to="/contact">Contact us</Link></section></Reveal>
  </Container>
}
