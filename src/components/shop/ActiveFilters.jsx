import { X } from 'lucide-react'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { phoneBrands } from '../../data/devices.js'
const money = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 })
export default function ActiveFilters({ filters, onClearOne, onClearAll }) {
  const { categories } = useAdminDemo()
  const chips = []
  if (filters.category) chips.push({ key: 'category', value: filters.category, label: categories.find((item) => item.slug === filters.category)?.name || filters.category })
  filters.brands.forEach((brand) => chips.push({ key: 'brand', value: brand, label: brand }))
  if (filters.minPrice !== filters.bounds.min || filters.maxPrice !== filters.bounds.max) chips.push({ key: 'price', value: 'price', label: `LKR ${money.format(filters.minPrice)} – ${money.format(filters.maxPrice)}` })
  if (filters.availability !== 'all') chips.push({ key: 'availability', value: filters.availability, label: filters.availability === 'in-stock' ? 'In stock' : 'Out of stock' })
  if (filters.device) chips.push({ key: 'device', value: filters.device, label: `Device: ${filters.device.replaceAll('-', ' ')}` })
  else if (filters.deviceBrand) chips.push({ key: 'deviceBrand', value: filters.deviceBrand, label: `Device brand: ${phoneBrands.find((brand) => brand.id === filters.deviceBrand)?.name || filters.deviceBrand}` })
  if (filters.search) chips.push({ key: 'search', value: filters.search, label: `Search: ${filters.search}` })
  if (!chips.length) return null
  return <div className="active-filters" aria-label="Active filters">{chips.map((chip) => <button className="filter-chip" key={`${chip.key}-${chip.value}`} onClick={() => onClearOne(chip.key === 'price' ? 'minPrice' : chip.key, chip.value)}>{chip.label}<X size={13} /></button>)}<button className="clear-chips" onClick={onClearAll}>Clear All</button></div>
}
