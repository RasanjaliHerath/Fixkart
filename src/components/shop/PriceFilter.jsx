import { useState } from 'react'
export default function PriceFilter({ bounds, min, max, onApply }) {
  const [low, setLow] = useState(min); const [high, setHigh] = useState(max)
  const clamp = (value) => Math.max(bounds.min, Math.min(bounds.max, Number(value) || bounds.min))
  const apply = () => { const first = clamp(low); const last = clamp(high); onApply({ minPrice: Math.min(first, last), maxPrice: Math.max(first, last) }) }
  const reset = () => { setLow(bounds.min); setHigh(bounds.max); onApply({ minPrice: null, maxPrice: null }) }
  return <details className="filter-section" open><summary>Price range <span className="filter-currency">LKR</span></summary><div className="price-fields"><label>Min<input type="number" min={bounds.min} max={high} value={low} onChange={(event) => setLow(event.target.value)} aria-label="Minimum price" /></label><label>Max<input type="number" min={low} max={bounds.max} value={high} onChange={(event) => setHigh(event.target.value)} aria-label="Maximum price" /></label></div><div className="range-stack"><input type="range" min={bounds.min} max={bounds.max || 1} value={clamp(low)} aria-label="Minimum price range" onChange={(event) => setLow(event.target.value)} /><input type="range" min={bounds.min} max={bounds.max || 1} value={clamp(high)} aria-label="Maximum price range" onChange={(event) => setHigh(event.target.value)} /></div><div className="price-filter-actions"><button className="filter-reset" onClick={reset}>Reset price</button><button className="filter-apply" onClick={apply}>Apply</button></div></details>
}
