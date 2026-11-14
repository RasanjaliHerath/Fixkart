import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AdminDemoContext } from './AdminDemoState.js'
import { categories as baseCategories } from '../data/categories.js'
import { offers as baseOffers } from '../data/offers.js'
import { readAdminConfig, readCategories, readDeliveryConfig, readInventoryHistory, readOffers, resetAdminData, saveCategories, saveOffers, writeAdminConfig, writeDeliveryConfig, writeInventoryHistory } from '../services/demoRepository.js'
import { getAllProducts, createProduct as apiCreateProduct, updateProduct as apiUpdateProduct, deleteProduct as apiDeleteProduct } from '../services/productService.js'
import { demoDelivery } from '../data/deliveryConfig.js'

const ADMIN_KEY = 'fixkart_admin_demo_session'
function hasSession() { try { return sessionStorage.getItem(ADMIN_KEY) === 'demo' } catch { return false } }

export function AdminDemoProvider({ children }) {
  const [isAdminDemo, setIsAdminDemo] = useState(hasSession)
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')
  const [categories, setCategories] = useState(readCategories)
  const [offers, setOffers] = useState(readOffers)
  const [inventoryHistory, setInventoryHistory] = useState(readInventoryHistory)
  const [config, setConfig] = useState(readAdminConfig)
  const [delivery, setDelivery] = useState(readDeliveryConfig)
  const [toast, setToast] = useState('')
  const timer = useRef(0)

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true)
    try {
      const result = await getAllProducts()
      setProducts(result)
      const known = new Set(baseCategories.map((item) => item.slug))
      const found = result.map((item) => item.category).filter((category) => category && !known.has(category))
      setCategories((current) => [...current.filter((item) => !found.includes(item.slug)), ...[...new Set(found)].map((slug) => ({ name: slug.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()), slug, description: 'Product category from the backend catalog.' }))])
      setProductsError('')
      return result
    } catch (error) {
      setProductsError(error.userMessage || 'Products could not be loaded from the backend.')
      throw error
    } finally { setProductsLoading(false) }
  }, [])
  useEffect(() => {
    const timer = window.setTimeout(() => refreshProducts().catch(() => {}), 0)
    return () => window.clearTimeout(timer)
  }, [refreshProducts])

  const notify = useCallback((message) => { setToast(message); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(''), 3200) }, [])
  const enterAdminDemo = useCallback(() => { try { sessionStorage.setItem(ADMIN_KEY, 'demo') } catch { /* UI preview only. */ } setIsAdminDemo(true) }, [])
  const exitAdminDemo = useCallback(() => { try { sessionStorage.removeItem(ADMIN_KEY) } catch { /* Nothing persisted. */ } setIsAdminDemo(false) }, [])
  const persistProducts = useCallback((next) => { setProducts(next) }, [])
  const addBackendProduct = useCallback(async (product) => { const saved = await apiCreateProduct(product); setProducts((current) => [saved, ...current]); return saved }, [])
  const updateBackendProduct = useCallback(async (id, product) => { const saved = await apiUpdateProduct(id, product); setProducts((current) => current.map((item) => item.id === String(id) ? saved : item)); return saved }, [])
  const deleteBackendProduct = useCallback(async (id) => { await apiDeleteProduct(id); setProducts((current) => current.filter((item) => item.id !== String(id))) }, [])
  const persistCategories = useCallback((next) => { if (!saveCategories(next)) throw new Error('Could not save demo categories in this browser.'); setCategories(next) }, [])
  const persistOffers = useCallback((next) => { if (!saveOffers(next)) throw new Error('Could not save demo offers in this browser.'); setOffers(next) }, [])
  const updateConfig = useCallback((next) => { const value = { ...config, ...next }; if (!writeAdminConfig(value)) throw new Error('Could not save demo admin settings.'); setConfig(value) }, [config])
  const updateDelivery = useCallback((next) => { const value = { ...delivery, ...next }; if (!writeDeliveryConfig(value)) throw new Error('Could not save demo delivery configuration.'); setDelivery(value) }, [delivery])
  const recordInventory = useCallback((row) => { const next = [row, ...inventoryHistory].slice(0, 100); if (!writeInventoryHistory(next)) throw new Error('Could not save the demo inventory entry.'); setInventoryHistory(next) }, [inventoryHistory])
  const resetData = useCallback(() => { if (!resetAdminData()) throw new Error('Some demo admin data could not be cleared.'); setCategories(baseCategories.slice(1)); setOffers(baseOffers.map((offer) => ({ ...offer, productIds: [...(offer.productIds || [])] }))); setInventoryHistory([]); setConfig({ lowStockThreshold: 5 }); setDelivery(demoDelivery) }, [])
  const value = useMemo(() => ({ isAdminDemo, enterAdminDemo, exitAdminDemo, products, productsLoading, productsError, refreshProducts, addBackendProduct, updateBackendProduct, deleteBackendProduct, categories, offers, inventoryHistory, config, delivery, toast, notify, persistProducts, persistCategories, persistOffers, updateConfig, updateDelivery, recordInventory, resetData }), [isAdminDemo, enterAdminDemo, exitAdminDemo, products, productsLoading, productsError, refreshProducts, addBackendProduct, updateBackendProduct, deleteBackendProduct, categories, offers, inventoryHistory, config, delivery, toast, notify, persistProducts, persistCategories, persistOffers, updateConfig, updateDelivery, recordInventory, resetData])
  return <AdminDemoContext.Provider value={value}>{children}</AdminDemoContext.Provider>
}
