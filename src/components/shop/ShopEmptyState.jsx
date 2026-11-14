import { SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
export default function ShopEmptyState({ onClear }) { return <div className="shop-empty"><span><SearchX size={25} /></span><h2>No products found</h2><p>Try adjusting your filters or searching for something else.</p><div><button className="button button-primary" onClick={onClear}>Clear Filters</button><Link className="button button-secondary" to="/shop">Shop All Products</Link></div></div> }
