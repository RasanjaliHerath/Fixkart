import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../common/Container.jsx'
import Reveal from './Reveal.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
export default function CategorySection() { const {categories}=useAdminDemo();return <Container><section className="home-section category-showcase"><div className="home-section-head"><div><span className="eyebrow">FIND WHAT YOU NEED</span><h2>Explore Our Categories</h2><p>Find the parts and accessories your device needs.</p></div><Link className="section-action" to="/shop">View all categories <ArrowRight size={16} /></Link></div><div className="visual-category-grid">{categories.map(({ name, slug, image }) => <Reveal className="visual-category-reveal" key={slug}><Link className="visual-category-card" to={`/shop?category=${slug}`}><img src={image||'/images/fixkart-hero.svg'} loading="lazy" alt={`${name} illustration`} /><span><strong>{name}</strong><ArrowRight size={16} /></span></Link></Reveal>)}</div></section></Container> }
