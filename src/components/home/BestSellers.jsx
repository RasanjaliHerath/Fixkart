import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../common/Container.jsx'
import ProductCarousel from '../products/ProductCarousel.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
export default function BestSellers() { const {products,productsLoading,productsError}=useAdminDemo();return <Container><section className="home-section best-sellers"><div className="home-section-head"><div><span className="eyebrow">FIXKART CATALOG</span><h2>Popular Picks</h2><p>Browse available mobile parts and accessories.</p></div><span className="demo-note">Current catalog · not a sales ranking</span></div>{productsLoading?<p role="status">Loading products…</p>:productsError?<p role="alert">{productsError}</p>:<ProductCarousel products={products.slice(0,8)} label="Catalog products" />}<div className="carousel-view-all"><Link className="section-action" to="/shop">Browse the shop <ArrowRight size={16} /></Link></div></section></Container> }
