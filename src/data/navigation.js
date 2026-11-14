import { Home, ShoppingBag, Wrench, PackageSearch, Info, Mail, Tag } from 'lucide-react'
export const navigation = [
  { label: 'Home', to: '/', icon: Home }, { label: 'Shop', to: '/shop', icon: ShoppingBag },
  { label: 'Book Repair', to: '/book-repair', icon: Wrench },
  { label: 'Offers', to: '/offers', icon: Tag }, { label: 'Track Order', to: '/track-order', icon: PackageSearch },
  { label: 'About Us', to: '/about', icon: Info }, { label: 'Contact', to: '/contact', icon: Mail },
]
