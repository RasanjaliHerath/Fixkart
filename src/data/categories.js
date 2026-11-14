import { Smartphone, BatteryCharging, Cable, Headphones, Shield, Wrench, ShieldCheck, BatteryFull, Grid2X2 } from 'lucide-react'
import displayImage from '../assets/images/display.svg'
import batteryImage from '../assets/images/battery.svg'
import cableImage from '../assets/images/cable.svg'
import earbudsImage from '../assets/images/earbuds.svg'
import caseImage from '../assets/images/phone-case.svg'
import chargerImage from '../assets/images/charger.svg'
import protectorImage from '../assets/images/screen-protector.svg'
import powerBankImage from '../assets/images/power-bank.svg'
export const categories = [
  { name: 'All Products', slug: '', icon: Grid2X2, description: 'Explore the full FixKart collection.' },
  { name: 'Displays & Screens', slug: 'displays-screens', icon: Smartphone, image: displayImage, description: 'Clear, responsive screens for your device.' },
  { name: 'Batteries', slug: 'batteries', icon: BatteryCharging, image: batteryImage, description: 'Reliable power for everyday use.' },
  { name: 'Chargers & Cables', slug: 'chargers-cables', icon: Cable, image: cableImage, description: 'Power and connect your devices.' },
  { name: 'Earbuds & Audio', slug: 'earbuds-audio', icon: Headphones, image: earbudsImage, description: 'Audio essentials for every day.' },
  { name: 'Phone Cases', slug: 'phone-cases', icon: Shield, image: caseImage, description: 'A little extra protection and style.' },
  { name: 'Repair Parts', slug: 'repair-parts', icon: Wrench, image: chargerImage, description: 'Parts for your next repair.' },
  { name: 'Screen Protectors', slug: 'screen-protectors', icon: ShieldCheck, image: protectorImage, description: 'Help protect your display.' },
  { name: 'Power Banks', slug: 'power-banks', icon: BatteryFull, image: powerBankImage, description: 'Portable power when you need it.' },
]
