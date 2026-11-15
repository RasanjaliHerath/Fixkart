import { Smartphone } from 'lucide-react'

export default function Preloader({ label }) {
  return <div className="page-route-loading" role="status">
    <span>{label}</span>
    <div className="preloader route-preloader" aria-hidden="true">
      <div className="preloader-content">
        <span className="preloader-icon"><Smartphone size={30}/></span>
        <strong>Fix<span>Kart</span></strong>
        <p>Best Parts. Best Repairs.</p>
        <span className="loader-line"><i/></span>
      </div>
    </div>
  </div>
}
