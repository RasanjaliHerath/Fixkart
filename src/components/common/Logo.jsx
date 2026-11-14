import { Link } from 'react-router-dom'
import { Smartphone } from 'lucide-react'
export default function Logo({ light = false }) { return <Link className={`logo ${light ? 'logo-light' : ''}`} to="/" aria-label="FixKart home"><span className="logo-mark"><Smartphone size={20} strokeWidth={2.4} /></span><span>Fix<span className="logo-accent">Kart</span></span></Link> }
