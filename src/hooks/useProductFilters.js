import { isStorefrontCategory } from '../data/categories.js'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { devices, phoneBrands } from '../data/devices.js'
import useAdminDemo from './useAdminDemo.js'
import { filterProducts, getPriceBounds, SORT_OPTIONS } from '../utils/productFilters.js'
import { getProductsByCategory, searchProducts } from '../services/productService.js'
const validDevice = new Set(devices.map((device) => device.id))
const validDeviceBrand = new Set(phoneBrands.map((brand) => brand.id))
const validAvailability = new Set(['in-stock', 'out-of-stock'])
const validSort = new Set(SORT_OPTIONS.map((option) => option.value))
function numberParam(value, fallback) { const parsed = Number(value); return Number.isFinite(parsed) && value !== null ? parsed : fallback }

export default function useProductFilters() {
  const { products, categories, productsLoading: catalogLoading, productsError: catalogError, refreshProducts } = useAdminDemo()
  const [remoteProducts, setRemoteProducts] = useState(null)
  const [queryLoading, setQueryLoading] = useState(false)
  const [queryError, setQueryError] = useState('')
  const [params, setParams] = useSearchParams()
  const validCategory = new Set(categories.map((entry) => entry.slug).filter(Boolean))
  const knownBrands = new Set(products.map((product) => product.brand))
  const categoryParam = params.get('category') || ''
  const category = validCategory.has(categoryParam) || products.some((product) => product.category === categoryParam) ? categoryParam : ''
  const categoryProducts = useMemo(() => category ? products.filter((product) => product.category === category) : products, [category, products])
  const bounds = useMemo(() => getPriceBounds(categoryProducts), [categoryProducts])
  const rawMin = numberParam(params.get('minPrice'), bounds.min)
  const rawMax = numberParam(params.get('maxPrice'), bounds.max)
  const minPrice = Math.max(bounds.min, Math.min(bounds.max, Math.min(rawMin, rawMax)))
  const maxPrice = Math.max(bounds.min, Math.min(bounds.max, Math.max(rawMin, rawMax)))
  const brandsForCategory = useMemo(() => [...new Set(categoryProducts.map((product) => product.brand))].sort(), [categoryProducts])
  const brands = params.getAll('brand').filter((brand) => knownBrands.has(brand) && brandsForCategory.includes(brand))
  const requestedDevice = params.get('device')
  const availabilityParam = params.get('availability')
  const sortParam = params.get('sort')
  const deviceBrandParam = params.get('deviceBrand')
  const searchValue = (params.get('search') || '').trim()
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(async () => {
      if (!category && !searchValue) {
        setRemoteProducts(null)
        setQueryError('')
        setQueryLoading(false)
        return
      }
      setQueryLoading(true)
      setQueryError('')
      try {
        const [categoryRows, searchRows] = await Promise.all([
          category ? getProductsByCategory(category) : Promise.resolve(null),
          searchValue ? searchProducts(searchValue) : Promise.resolve(null),
        ])
        const result = categoryRows && searchRows
          ? categoryRows.filter((product) => searchRows.some((match) => match.id === product.id))
          : categoryRows || searchRows || []
        if (active) setRemoteProducts(result)
      } catch (error) { if (active) { setRemoteProducts([]); setQueryError(error.userMessage || 'The product filter request failed.') } }
      finally { if (active) setQueryLoading(false) }
    }, searchValue ? 220 : 0)
    return () => { active = false; window.clearTimeout(timer) }
  }, [category, searchValue, products])
  const brandKey = brands.join('\u0000')
  const filters = useMemo(() => ({
    category, brands: brandKey ? brandKey.split('\u0000') : [], minPrice, maxPrice, bounds,
    availability: validAvailability.has(availabilityParam) ? availabilityParam : 'all',
    device: validDevice.has(requestedDevice) ? requestedDevice : '',
    deviceBrand: validDeviceBrand.has(deviceBrandParam) ? deviceBrandParam : '',
    search: searchValue,
    sort: validSort.has(sortParam) ? sortParam : 'featured',
  }), [category, brandKey, minPrice, maxPrice, bounds, availabilityParam, requestedDevice, deviceBrandParam, searchValue, sortParam])
  const activeProducts = (category || searchValue) ? remoteProducts ?? products : products
  const filteredProducts = useMemo(() => filterProducts(activeProducts, filters), [activeProducts, filters])
  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / 12))
  const page = Math.min(pageCount, Math.max(1, Math.floor(numberParam(params.get('page'), 1))))
  const pageProducts = filteredProducts.slice((page - 1) * 12, page * 12)
  const update = useCallback((changes, { resetPage = true } = {}) => {
    setParams((current) => {
      const next = new URLSearchParams(current)
      Object.entries(changes).forEach(([key, value]) => {
        next.delete(key)
        if (Array.isArray(value)) value.forEach((entry) => entry && next.append(key, String(entry)))
        else if (value !== '' && value !== null && value !== undefined) next.set(key, String(value))
      })
      if (resetPage && !Object.hasOwn(changes, 'page')) next.delete('page')
      return next
    }, { preventScrollReset: true })
  }, [setParams])
  const setBrands = useCallback((nextBrands) => update({ brand: nextBrands }), [update])
  const setSearch = useCallback((value) => update({ search: value.trim() }), [update])
  const clearAll = useCallback(() => setParams(new URLSearchParams(), { preventScrollReset: true }), [setParams])
  const clearOne = useCallback((key, value) => {
    if (key === 'brand') setBrands(filters.brands.filter((brand) => brand !== value))
    else if (key === 'minPrice' || key === 'maxPrice') update({ minPrice: null, maxPrice: null })
    else if (key === 'device') update({ device: null, deviceBrand: null })
    else update({ [key]: null })
  }, [filters.brands, setBrands, update])
  const categoryCounts = useMemo(() => [{ name:'All Products',slug:'',count:products.length,description:'Explore the full FixKart collection.' },...categories.filter(isStorefrontCategory).map((entry) => ({ ...entry, count: products.filter((product) => product.category === entry.slug).length }))], [categories,products])
  return { filters, categoryProducts, brandsForCategory, categoryCounts, filteredProducts, pageProducts, page, pageCount, update, setBrands, setSearch, clearAll, clearOne, refreshProducts, loading: catalogLoading || (Boolean(category || searchValue) && queryLoading), error: catalogError || ((category || searchValue) ? queryError : '') }
}
