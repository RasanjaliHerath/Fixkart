import { Grid2X2, List, SlidersHorizontal } from 'lucide-react'
import { SORT_OPTIONS } from '../../utils/productFilters.js'
export default function ShopToolbar({ count, total, page, pageSize, sort, onSort, view, onView, onOpenFilters }) {
  const from = total ? (page - 1) * pageSize + 1 : 0
  const to = Math.min(page * pageSize, total)
  return <div className="shop-toolbar"><p aria-live="polite">Showing <strong>{from}–{to}</strong> of <strong>{total}</strong> products</p><div className="shop-toolbar-actions"><button className="mobile-filter-trigger" onClick={onOpenFilters}><SlidersHorizontal size={16} />Filters{count > 0 && <span>{count}</span>}</button><label className="sort-control"><span>Sort by</span><select value={sort} onChange={(event) => onSort(event.target.value)} aria-label="Sort products">{SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><div className="view-toggle" role="group" aria-label="Product layout"><button className={view === 'grid' ? 'active' : ''} aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => onView('grid')}><Grid2X2 size={17} /></button><button className={view === 'list' ? 'active' : ''} aria-label="List view" aria-pressed={view === 'list'} onClick={() => onView('list')}><List size={18} /></button></div></div></div>
}
