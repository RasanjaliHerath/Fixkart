import { useOutletContext } from 'react-router-dom'
import Reveal from '../components/home/Reveal.jsx'
import HeroSection from '../components/home/HeroSection.jsx'
import TrustHighlights from '../components/home/TrustHighlights.jsx'
import CategorySection from '../components/home/CategorySection.jsx'
import FeaturedProducts from '../components/home/FeaturedProducts.jsx'
import BestSellers from '../components/home/BestSellers.jsx'
import RepairServices from '../components/home/RepairServices.jsx'
import WhyChooseUs from '../components/home/WhyChooseUs.jsx'

export default function Home() {
  const introActive = useOutletContext()
  return <div className="homepage-phase-two"><HeroSection videoEnabled={!introActive} /><TrustHighlights /><Reveal><CategorySection /></Reveal><Reveal><FeaturedProducts /></Reveal><Reveal><BestSellers /></Reveal><RepairServices /><Reveal><WhyChooseUs /></Reveal></div>
}
