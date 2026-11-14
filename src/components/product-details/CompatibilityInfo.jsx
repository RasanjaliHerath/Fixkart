import { Check, Smartphone } from 'lucide-react'
import { devices } from '../../data/devices.js'
export default function CompatibilityInfo({ product }) {
  if (product.compatibilityType==='universal') return <section className="pdp-compatibility"><span><Check size={17}/></span><div><strong>Universal accessory</strong><p>This compatibility value is from the local demo catalog.</p></div></section>
  const supported=(product.compatibleDevices||[]).map((id)=>devices.find((device)=>device.id===id)).filter(Boolean)
  return <section className="pdp-detail-section"><div className="pdp-section-heading"><span className="eyebrow">DEVICE SUPPORT</span><h2>Compatibility</h2></div>{supported.length?<div className="pdp-compatible-list">{supported.map((device)=><span key={device.id}><Smartphone size={16}/>{device.name}</span>)}</div>:<p className="pdp-muted">Device compatibility is not included in the current backend product data.</p>}</section>
}
