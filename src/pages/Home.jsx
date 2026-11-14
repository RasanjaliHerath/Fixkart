import HeroSection from '../components/home/HeroSection.jsx'
import TrustHighlights from '../components/home/TrustHighlights.jsx'
import CategorySection from '../components/home/CategorySection.jsx'
import FeaturedProducts from '../components/home/FeaturedProducts.jsx'
import BestSellers from '../components/home/BestSellers.jsx'
import RepairServices from '../components/home/RepairServices.jsx'
import WhyChooseUs from '../components/home/WhyChooseUs.jsx'

export default function Home() {
  return <div className="homepage-phase-two"><HeroSection /><TrustHighlights /><CategorySection /><FeaturedProducts /><BestSellers /><RepairServices /><WhyChooseUs /></div>
}
