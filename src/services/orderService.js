import api from './api.js'

// Customer demo history remains separate until the backend supports customer login/ownership.
const STORAGE_KEY = 'fixkart_demo_orders'
export function readDemoOrders() { try { const rows = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(rows) ? rows : [] } catch { return [] } }
export function getDemoOrder(reference) { return readDemoOrders().find((order) => order.reference === reference) || null }
export function createDemoOrder(details) {
  const reference = `DEMO-ORD-${(globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`).replaceAll('-', '').slice(0, 8).toUpperCase()}`
  const order = { ...details, reference, createdAt: new Date().toISOString(), status: 'Order Placed (Demo)' }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([order, ...readDemoOrders()])) }
  catch { throw new Error('This browser could not save the demo order. Check available local storage and try again.') }
  return order
}

export async function createOrder(orderData) { return (await api.post('/orders', orderData)).data }
export async function getOrderById(id) { return (await api.get(`/orders/${encodeURIComponent(id)}`)).data }
export async function getOrdersByCustomer(customerId) { return (await api.get(`/orders/customer/${encodeURIComponent(customerId)}`)).data }
export async function getAllOrders() { return (await api.get('/orders')).data }
export async function setOrderArchived(id, archived) {
  return (await api.patch('/orders/' + id + '/archive', { archived })).data
}
export async function updateOrderStatus(id, change) { return (await api.patch(`/orders/${encodeURIComponent(id)}/status`, change)).data }
export async function correctOrderStatus(id, correction) {
  return (await api.patch(`/orders/${encodeURIComponent(id)}/status-correction`, correction)).data
}
export async function getOrderStatusHistory(id) {
  return (await api.get(`/orders/${encodeURIComponent(id)}/status-history`)).data
}
export async function cancelOrder(id, expectedRevision) {
  return (await api.patch(`/orders/${encodeURIComponent(id)}/cancel`, { expectedRevision })).data
}

export async function submitCheckout(details) { return (await api.post('/checkout', details)).data }
export async function getCheckoutReceipt(id) { return (await api.get('/checkout/' + encodeURIComponent(id))).data }

export async function getMyOrders() { return (await api.get('/orders/my')).data }

export async function recoverCheckout(key) {
  return (await api.get('/checkout/attempts/' + encodeURIComponent(key))).data
}
