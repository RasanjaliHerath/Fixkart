import api from './api.js'

const SESSION_KEY = 'fixkart_demo_session'
export const DEMO_CUSTOMER = Object.freeze({ name: 'Demo Customer', email: 'demo@fixkart.example' })

export function readDemoSession() {
  try {
    const value = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null')
    return value?.mode === 'demo' ? DEMO_CUSTOMER : null
  } catch { return null }
}

export function startDemoSession() {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ mode: 'demo', startedAt: new Date().toISOString() })) } catch { /* The in-memory demo session still works for this tab. */ }
  return DEMO_CUSTOMER
}

export function endDemoSession() {
  try { sessionStorage.removeItem(SESSION_KEY) } catch { /* Nothing to clear in memory-only mode. */ }
}

export async function registerCustomer(details) { return (await api.post('/customer-auth/register', details)).data }
export async function loginCustomer(details) { return (await api.post('/customer-auth/login', details)).data }
export async function currentCustomer() { return (await api.get('/customer-auth/me')).data }
export async function logoutCustomer() { await api.post('/customer-auth/logout') }

export async function updateCustomerProfile(data) {
  return (await api.put('/customer-auth/settings/profile', data)).data
}
export async function getNotificationPreferences() {
  return (await api.get('/customer-auth/settings/notifications')).data
}
export async function saveNotificationPreferences(data) {
  return (await api.put('/customer-auth/settings/notifications', data)).data
}
export async function changeCustomerPassword(data) {
  await api.put('/customer-auth/settings/password', data)
}
