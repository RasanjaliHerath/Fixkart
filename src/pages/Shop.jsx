import { AnimatePresence } from 'motion/react'
import { useCallback, useState } from 'react'
import Container from '../components/common/Container.jsx'
import ProductCard from '../components/products/ProductCard.jsx'
import ProductListItem from '../components/products/ProductListItem.jsx'
import ShopHeader from '../components/shop/ShopHeader.jsx'
import ShopSidebar from '../components/shop/ShopSidebar.jsx'
import DeviceFinder from '../components/shop/DeviceFinder.jsx'
import ShopToolbar from '../components/shop/ShopToolbar.jsx'
import ActiveFilters from '../components/shop/ActiveFilters.jsx'
import MobileFilterDrawer from '../components/shop/MobileFilterDrawer.jsx'
import ProductQuickView from '../components/shop/ProductQuickView.jsx'
import ShopPagination from '../components/shop/ShopPagination.jsx'
import ShopEmptyState from '../components/shop/ShopEmptyState.jsx'
import ShopSkeleton from '../components/shop/ShopSkeleton.jsx'
import useProductFilters from '../hooks/useProductFilters.js'

export default function Shop() {
  const filterState = useProductFilters()
  const [view, setView] = useState('grid')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const closeQuickView = useCallback(() => setQuickViewProduct(null), [])
  const { filters, filteredProducts, pageProducts, page, pageCount, update, clearOne, clearAll, refreshProducts, loading, error } = filterState
  const activeCount = Number(Boolean(filters.category)) + filters.brands.length + Number(filters.minPrice !== filters.bounds.min || filters.maxPrice !== filters.bounds.max) + Number(filters.availability !== 'all') + Number(Boolean(filters.device || filters.deviceBrand)) + Number(Boolean(filters.search))
  return <div className="shop-page"><ShopHeader category={filters.category} /><Container>
    <DeviceFinder key={`${filters.deviceBrand}:${filters.device}`} selected={filters.device} selectedBrand={filters.deviceBrand} onFind={(device, deviceBrand) => update({ device, deviceBrand })} />
    <div className="shop-layout"><aside className="desktop-filter"><ShopSidebar filterState={filterState} /></aside><section className="shop-results" aria-label="Shop products"><ShopToolbar count={activeCount} total={filteredProducts.length} page={page} pageSize={12} sort={filters.sort} onSort={(sort) => update({ sort })} view={view} onView={setView} onOpenFilters={() => setDrawerOpen(true)} /><ActiveFilters filters={filters} onClearOne={clearOne} onClearAll={clearAll} />{loading ? <ShopSkeleton /> : error ? <div role="alert" className="shop-api-error"><h2>Products could not be loaded</h2><p>{error}</p><button className="button button-primary" onClick={() => refreshProducts().catch(() => {})}>Try again</button></div> : filteredProducts.length ? <div className={view === 'grid' ? 'shop-product-grid' : 'shop-product-list'}>{pageProducts.map((product) => view === 'grid' ? <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} /> : <ProductListItem key={product.id} product={product} onQuickView={setQuickViewProduct} />)}</div> : <ShopEmptyState onClear={clearAll} />}<ShopPagination page={page} pageCount={pageCount} onPage={(nextPage) => update({ page: nextPage }, { resetPage: false })} /><p className="shop-demo-footnote">Catalog, product names, prices and stock are loaded from the FixKart backend. Filters run on the complete catalog returned by this API.</p></section></div>
  </Container><MobileFilterDrawer open={drawerOpen} onClose={closeDrawer} filterState={filterState} /><AnimatePresence>{quickViewProduct && <ProductQuickView key={quickViewProduct.id} product={quickViewProduct} onClose={closeQuickView} />}</AnimatePresence></div>
}
