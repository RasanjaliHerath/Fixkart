import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout.jsx'
import Home from './pages/Home.jsx'
import AIAssistant from './pages/AIAssistant.jsx'
import AboutUs from './pages/AboutUs.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Profile from './pages/Profile.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import AccountLayout from './components/account/AccountLayout.jsx'
import Orders from './pages/account/Orders.jsx'
import Repairs from './pages/account/Repairs.jsx'
import Wishlist from './pages/account/Wishlist.jsx'
import Addresses from './pages/account/Addresses.jsx'
import Settings from './pages/account/Settings.jsx'
import AdminGate from './components/admin/AdminGate.jsx'
import AdminLayout from './components/admin/AdminLayout.jsx'
import AdminProducts from './pages/admin/Products.jsx'
import AdminCategories from './pages/admin/Categories.jsx'
import AdminInventory from './pages/admin/Inventory.jsx'
import AdminOrders from './pages/admin/Orders.jsx'
import AdminRepairs from './pages/admin/Repairs.jsx'
import AdminOffers from './pages/admin/Offers.jsx'
import AdminContactMessages from "./pages/admin/ContactMessages.jsx"
import AdminCustomers from './pages/admin/Customers.jsx'
import AdminAnalytics from './pages/admin/Analytics.jsx'
import AdminSettings from './pages/admin/Settings.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import NotFound from './pages/NotFound.jsx'
import ScrollToTop from './components/common/ScrollToTop.jsx'
import Preloader from './components/common/Preloader.jsx'
import ShopSkeleton from './components/shop/ShopSkeleton.jsx'

const Shop = lazy(() => import('./pages/Shop.jsx'))
const BookRepair = lazy(() => import('./pages/BookRepair.jsx'))
const Offers = lazy(() => import('./pages/Offers.jsx'))
const TrackOrder = lazy(() => import('./pages/TrackOrder.jsx'))
const ProductDetails = lazy(() => import('./pages/ProductDetails.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'))

export default function App() {
  return <BrowserRouter><ScrollToTop /><Preloader /><Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<Home />} /><Route path="/shop" element={<Suspense fallback={<div className="shop-route-loading"><ShopSkeleton /></div>}><Shop /></Suspense>} />
      <Route path="/product/:id" element={<Suspense fallback={<div className="page-route-loading">Loading product details…</div>}><ProductDetails /></Suspense>} /><Route path="/book-repair" element={<Suspense fallback={<div className="page-route-loading">Loading repair booking…</div>}><BookRepair /></Suspense>} />
      <Route path="/offers" element={<Suspense fallback={<div className="page-route-loading">Loading offers…</div>}><Offers /></Suspense>} /><Route path="/ai-assistant" element={<AIAssistant />} />
      <Route path="/track-order" element={<Suspense fallback={<div className="page-route-loading">Loading tracking…</div>}><TrackOrder /></Suspense>} /><Route path="/about" element={<AboutUs />} /><Route path="/about-us" element={<AboutUs />} />
      <Route path="/contact" element={<Contact />} /><Route path="/cart" element={<Suspense fallback={<div className="page-route-loading">Loading cart…</div>}><Cart /></Suspense>} />
      <Route path="/checkout" element={<Suspense fallback={<div className="page-route-loading">Loading checkout…</div>}><Checkout /></Suspense>} /><Route path="/order-confirmation/:reference" element={<Suspense fallback={<div className="page-route-loading">Loading order confirmation…</div>}><OrderConfirmation /></Suspense>} /><Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} /><Route path="/forgot-password" element={<ForgotPassword />} />
      <Route element={<ProtectedRoute />}><Route path="/profile" element={<AccountLayout />}><Route index element={<Profile />} /><Route path="orders" element={<Orders />} /><Route path="repairs" element={<Repairs />} /><Route path="wishlist" element={<Wishlist />} /><Route path="addresses" element={<Addresses />} /><Route path="settings" element={<Settings />} /></Route></Route>
      <Route path="*" element={<NotFound />} />
    </Route>
    <Route path="/admin" element={<AdminGate />}><Route element={<AdminLayout />}><Route index element={<Dashboard />} /><Route path="products" element={<AdminProducts />} /><Route path="categories" element={<AdminCategories />} /><Route path="inventory" element={<AdminInventory />} /><Route path="orders" element={<AdminOrders />} /><Route path="repairs" element={<AdminRepairs />} /><Route path="offers" element={<AdminOffers />} /><Route path="contact-messages" element={<AdminContactMessages />} /><Route path="customers" element={<AdminCustomers />} /><Route path="analytics" element={<AdminAnalytics />} /><Route path="settings" element={<AdminSettings />} /></Route></Route>
  </Routes></BrowserRouter>
}
