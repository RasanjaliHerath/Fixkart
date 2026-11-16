import cablesImage from '../assets/images/cables.webp'
import { Smartphone, BatteryCharging, Cable, Headphones, Shield, Wrench, ShieldCheck, BatteryFull, Grid2X2 } from 'lucide-react'
import displayImage from '../assets/images/displayscreen.webp'
import batteryImage from '../assets/images/batteries.webp'
import cableImage from '../assets/images/chargersandcbles.webp'
import earbudsImage from '../assets/images/earbudsaudio.jpg'
import caseImage from '../assets/images/phonecases.jpg'
import repairPartsImage from '../assets/images/phnrepairparts.webp'
import protectorImage from '../assets/images/screenprotector.jpg'
import powerBankImage from '../assets/images/powerbnk.jpg'
export const categories = [
  { name: 'All Products', slug: '', icon: Grid2X2, description: 'Explore the full FixKart collection.' },
  { name: 'Displays & Screens', slug: 'displays-screens', icon: Smartphone, image: displayImage, imageAlt: 'Smartphone screens and a replacement display assembly', description: 'Clear, responsive screens for your device.' },
  { name: 'Batteries', slug: 'batteries', icon: BatteryCharging, image: batteryImage, imageAlt: 'Assorted replacement phone batteries', description: 'Reliable power for everyday use.' },
  { name: 'Chargers & Cables', slug: 'chargers-cables', icon: Cable, image: cableImage, imageAlt: 'Charging cables connected to a row of devices', description: 'Power and connect your devices.' },
  { name: 'Earbuds & Audio', slug: 'earbuds-audio', icon: Headphones, image: earbudsImage, imageAlt: 'Wireless earbuds in open charging cases', description: 'Audio essentials for every day.' },
  { name: 'Phone Cases', slug: 'phone-cases', icon: Shield, image: caseImage, imageAlt: 'Rows of colorful phone cases', imageFit: 'cover', description: 'A little extra protection and style.' },
  { name: 'Repair Parts', slug: 'repair-parts', icon: Wrench, image: repairPartsImage, imageAlt: 'Disassembled phones and repair tools on a workbench', description: 'Parts for your next repair.' },
  { name: 'Screen Protectors', slug: 'screen-protectors', icon: ShieldCheck, image: protectorImage, imageAlt: 'Tempered glass screen protectors beside a phone', description: 'Help protect your display.' },
  { name: 'Power Banks', slug: 'power-banks', icon: BatteryFull, image: powerBankImage, imageAlt: 'Two portable power banks beside a charging phone', imageFit: 'cover', description: 'Portable power when you need it.' },
]

export const categoryImages = new Map(categories.filter(category => category.image).map(category => [category.slug, category]))
categoryImages.set('cables', { image: cablesImage, imageAlt: 'Braided charging cables with colorful USB connectors' })

const hiddenStorefrontCategories = new Set(['test', 'delivery-test', 'integrity-test'])
export const isStorefrontCategory = ({ slug }) => !hiddenStorefrontCategories.has(slug)
