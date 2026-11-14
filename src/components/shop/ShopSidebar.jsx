import { SlidersHorizontal, X } from 'lucide-react'
import CategoryFilter from './CategoryFilter.jsx'
import BrandFilter from './BrandFilter.jsx'
import PriceFilter from './PriceFilter.jsx'
import AvailabilityFilter from './AvailabilityFilter.jsx'
import CompatibilityFilter from './CompatibilityFilter.jsx'
export default function ShopSidebar({ filterState, mobile = false, onClose }) {
  const { filters, categoryCounts, brandsForCategory, setBrands, update, clearAll } = filterState
  const setDeviceBrand = (value) => update({ deviceBrand: value || null, device: null })
  return <div className={`shop-sidebar ${mobile ? 'mobile-filter-content' : ''}`}><div className="sidebar-title"><span><SlidersHorizontal size={17} />Filters</span>{mobile && <button className="shop-icon-button" aria-label="Close filters" onClick={onClose}><X size={20} /></button>}</div><button className="clear-all-sidebar" onClick={clearAll}>Clear All Filters</button><CategoryFilter categories={categoryCounts} selected={filters.category} onSelect={(value) => update({ category: value || null, brand: [] })} /><BrandFilter brands={brandsForCategory} selected={filters.brands} onChange={setBrands} /><PriceFilter key={`${filters.bounds.min}-${filters.bounds.max}-${filters.minPrice}-${filters.maxPrice}`} bounds={filters.bounds} min={filters.minPrice} max={filters.maxPrice} onApply={update} /><AvailabilityFilter value={filters.availability} onChange={(value) => update({ availability: value || null })} /><CompatibilityFilter selected={filters.device} selectedBrand={filters.deviceBrand} onBrandChange={setDeviceBrand} onChange={(value) => update({ device: value || null, deviceBrand: null })} />{mobile && <button className="button button-primary show-results" onClick={onClose}>Show {filterState.filteredProducts.length} results</button>}</div>
}
