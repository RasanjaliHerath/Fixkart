export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'newest', label: 'Newest Arrivals' },
]

export function getPriceBounds(products) {
  const prices = products.map((product) => product.price).filter((price) => Number.isFinite(price))
  return { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 }
}

export function filterProducts(products, filters) {
  const query = filters.search.trim().toLocaleLowerCase()
  const selectedBrands = new Set(filters.brands)
  const results = products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false
    if (selectedBrands.size && !selectedBrands.has(product.brand)) return false
    if (product.price < filters.minPrice || product.price > filters.maxPrice) return false
    if (filters.availability === 'in-stock' && product.stock <= 0) return false
    if (filters.availability === 'out-of-stock' && product.stock > 0) return false
    if (filters.deviceBrand && product.compatibilityType !== 'universal' && !product.compatibleDevices?.some((id) => devices.find((device) => device.id === id)?.brand === filters.deviceBrand)) return false
    if (filters.device && product.compatibilityType !== 'universal' && !product.compatibleDevices?.includes(filters.device)) return false
    if (query) {
      const searchable = `${product.name} ${product.brand} ${product.category.replaceAll('-', ' ')} ${product.description} ${product.keywords || ''}`.toLocaleLowerCase()
      if (!searchable.includes(query)) return false
    }
    return true
  })
  return results.sort((a, b) => {
    switch (filters.sort) {
      case 'price-asc': return a.price - b.price
      case 'price-desc': return b.price - a.price
      case 'name-asc': return a.name.localeCompare(b.name)
      case 'name-desc': return b.name.localeCompare(a.name)
      case 'newest': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      default: return Number(b.featured) - Number(a.featured) || b.name.localeCompare(a.name)
    }
  })
}
import { devices } from '../data/devices.js'
