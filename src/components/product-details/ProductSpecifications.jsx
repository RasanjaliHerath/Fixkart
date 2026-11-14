import useAdminDemo from '../../hooks/useAdminDemo.js'
import { devices } from '../../data/devices.js'
export default function ProductSpecifications({ product }) {
  const { categories } = useAdminDemo()
  const category = categories.find((item)=>item.slug===product.category)?.name || product.category
  const compatible = (product.compatibleDevices||[]).map((id)=>devices.find((device)=>device.id===id)?.name).filter(Boolean)
  const specifications = [['Brand',product.brand],['Category',category],['Compatibility',product.compatibilityType==='universal'?'Universal':compatible.length?compatible.join(', '):'Not included in the backend catalog'],['Product ID',product.id]]
  return <section className="pdp-detail-section"><div className="pdp-section-heading"><span className="eyebrow">PRODUCT INFORMATION</span><h2>Specifications</h2></div><dl className="pdp-spec-table">{specifications.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
}
