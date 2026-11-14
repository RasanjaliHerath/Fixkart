import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../common/Container.jsx'
import ProductCard from '../products/ProductCard.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
export default function FeaturedProducts() { const {products,productsLoading,productsError}=useAdminDemo();return <Container><section className="home-section featured-section"><div className="home-section-head"><div><span className="eyebrow">MOBILE ESSENTIALS</span><h2>Featured Products</h2><p>Explore products currently available in the FixKart catalog.</p></div><span className="demo-note">Live backend catalog</span></div>{productsLoading?<p role="status">Loading products…</p>:productsError?<p role="alert">{productsError}</p>:<div className="product-grid">{products.slice(0,4).map((product) => <ProductCard key={product.id} product={product} />)}</div>}<div className="center-action"><Link className="button button-secondary" to="/shop">View All Products <ArrowRight size={16} /></Link></div></section></Container> }
