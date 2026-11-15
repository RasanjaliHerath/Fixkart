import { useCallback, useMemo, useState } from 'react'
import { CartContext } from './CartState.js'
const CART_KEY = 'fixkart-cart'
function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    if (Array.isArray(value)) return { items: value, recoveredOrders: [] }
    if (Array.isArray(value?.items) && Array.isArray(value.recoveredOrders)) return value
  } catch { /* An unreadable cart starts empty. */ }
  return { items: [], recoveredOrders: [] }
}
const lineKey = (item) => item.lineId || item.id
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readCart().items)
  const update = useCallback((next) => { localStorage.setItem(CART_KEY, JSON.stringify({ ...readCart(), items: next })); setItems(next) }, [])
  const addItem = useCallback((item) => {
    const existing = items.find((entry) => lineKey(entry) === lineKey(item))
    const requested = Number(item.quantity) || 1
    const stock = Number(item.stock ?? existing?.stock)
    const currentProductQuantity = items.filter((entry) => entry.id === item.id).reduce((sum, entry) => sum + (Number(entry.quantity) || 0), 0)
    const addition = Number.isFinite(stock) && stock >= 0 ? Math.min(requested, Math.max(0, stock - currentProductQuantity)) : requested
    const quantity = (Number(existing?.quantity) || 0) + addition
    if (existing) update(items.map((entry) => lineKey(entry) === lineKey(item) ? { ...entry, ...item, quantity } : entry))
    else if (quantity > 0) update([...items, { ...item, quantity }])
  }, [items, update])
  const addItems = useCallback((newItems) => {
    const next = [...items]
    for (const item of newItems) {
      const existingIndex = next.findIndex((entry) => lineKey(entry) === lineKey(item))
      const existing = existingIndex >= 0 ? next[existingIndex] : null
      const requested = Number(item.quantity) || 1
      const stock = Number(item.stock ?? existing?.stock)
      const currentProductQuantity = next.filter((entry) => entry.id === item.id).reduce((sum, entry) => sum + (Number(entry.quantity) || 0), 0)
      const addition = Number.isFinite(stock) && stock >= 0 ? Math.min(requested, Math.max(0, stock - currentProductQuantity)) : requested
      const quantity = (Number(existing?.quantity) || 0) + addition
      if (existing) next[existingIndex] = { ...existing, ...item, quantity }
      else if (quantity > 0) next.push({ ...item, quantity })
    }
    update(next)
  }, [items, update])
  const consumeItems = useCallback((consumedItems, orderId) => {
    const cart = readCart()
    const receiptId = String(orderId)
    if (cart.recoveredOrders.includes(receiptId)) {
      setItems(cart.items)
      return
    }
    const consumed = new Map(consumedItems.map((item) => [item.lineKey || item.lineId || item.id, Math.max(0, Number(item.quantity) || 0)]))
    const next = cart.items.flatMap((item) => {
      const key = lineKey(item)
      const remaining = (Number(item.quantity) || 0) - (consumed.get(key) || 0)
      if (remaining <= 0) return []
      consumed.delete(key)
      return [{ ...item, quantity: remaining }]
    })
    localStorage.setItem(CART_KEY, JSON.stringify({
      items: next, recoveredOrders: [...cart.recoveredOrders, receiptId],
    }))
    setItems(next)
  }, [])
  const syncProducts = useCallback((products) => {
    const byId = new Map(products.map((product) => [String(product.id), product]))
    const next = items.map((item) => {
      const current = byId.get(String(item.id))
      return current ? { ...item, name: current.name, brand: current.brand, category: current.category, price: current.price, image: current.image, stock: current.stock } : item
    })
    if (next.some((item, index) => item.name !== items[index].name || item.brand !== items[index].brand || item.category !== items[index].category || item.price !== items[index].price || item.stock !== items[index].stock || item.image !== items[index].image)) update(next)
  }, [items, update])
  const value = useMemo(() => ({ items, count: items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
    addItem, addItems, consumeItems, syncProducts,
    removeItem: (id) => {
      const target = items.find((item) => lineKey(item) === id)
      update(items.filter((item) => target?.bundleTitle ? item.offerId !== target.offerId || !item.bundleTitle : lineKey(item) !== id))
    },
    updateQuantity: (id, quantity) => {
      const target = items.find((item) => lineKey(item) === id)
      if (!target) return
      const otherQuantity = items.filter((item) => item.id === target.id && lineKey(item) !== id).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
      const stock = Number(target.stock)
      const available = Number.isFinite(stock) ? Math.max(0, stock - otherQuantity) : Infinity
      if (available === 0) update(items.filter((item) => lineKey(item) !== id))
      else update(items.map((item) => lineKey(item) === id ? { ...item, quantity: Math.min(available, Math.max(1, Number(quantity) || 1)) } : item))
    },
    clearCart: () => update([]),
  }), [items, addItem, addItems, consumeItems, syncProducts, update])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
