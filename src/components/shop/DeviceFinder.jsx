import { useState } from 'react'
import { Smartphone, ArrowRight } from 'lucide-react'
import { devices, phoneBrands } from '../../data/devices.js'
export default function DeviceFinder({ selected, selectedBrand, onFind }) {
  const existing = devices.find((device) => device.id === selected)
  const [brand, setBrand] = useState(existing?.brand || selectedBrand || '')
  const [model, setModel] = useState(existing?.id || '')
  const models = devices.filter((device) => !brand || device.brand === brand)
  const changeBrand = (value) => { setBrand(value); setModel(devices.find((device) => device.brand === value)?.id || '') }
  return <section className="device-finder"><span className="device-finder-icon"><Smartphone size={19} /></span><div className="device-finder-copy"><strong>Find Parts for My Phone</strong><p>Choose your phone model to discover compatible parts and accessories.</p></div><div className="device-finder-controls"><label><span className="sr-only">Phone brand</span><select value={brand} onChange={(event) => changeBrand(event.target.value)}><option value="">Phone brand</option>{phoneBrands.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label><span className="sr-only">Phone model</span><select value={model} onChange={(event) => setModel(event.target.value)}><option value="">Phone model</option>{models.map((device) => <option key={device.id} value={device.id}>{device.name}</option>)}</select></label><button className="button button-primary" disabled={!model} onClick={() => onFind(model, brand)}>Find compatible <ArrowRight size={15} /></button></div></section>
}
