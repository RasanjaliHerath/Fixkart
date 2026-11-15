import axios from 'axios'

const backendUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '')

const api = axios.create({
  baseURL: backendUrl.endsWith('/api') ? backendUrl : `${backendUrl}/api`,
  timeout: 12000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
})

export function getApiErrorMessage(error, fallback = 'The request could not be completed.') {
  const status = error?.response?.status
  const serverMessage = error?.response?.data?.message || error?.response?.data?.detail
  if (status === 401) return 'Sign-in is required or the supplied credentials were rejected.'
  if (status === 403) return 'The server rejected this request. Check your access and try again.'
  if (status === 413) return 'The upload is too large for the server. Use images under 5 MB each and try again.'
  if (status === 404) return serverMessage || 'The requested record was not found.'
  if (status >= 500) return fallback
  if (status === 409) return serverMessage || 'This request conflicts with the current product or customer data.'
  if (status === 400) return serverMessage || 'Some submitted information is invalid. Review the form and try again.'
  if (error?.request && !error.response) return 'FixKart could not reach the backend. Check that Spring Boot is running.'
  return serverMessage || error?.message || fallback
}

export async function initializeCsrf() {
  return (await api.get('/csrf')).data
}

const adminExpiryListeners = new Set()
let adminSessionGeneration = 0

export function onAdminSessionExpired(listener) {
  adminExpiryListeners.add(listener)
  return () => adminExpiryListeners.delete(listener)
}

function requiresAdmin(config) {
  const path = String(config?.url || '').split('?')[0].replace(/\/+$/, '')
  const method = (config?.method || 'get').toLowerCase()
  if (path === '/orders/my') return false
  if (/^\/(admin|orders|repairs|customers)(\/|$)/.test(path)) return true
  return /^\/products(\/|$)/.test(path) && ['post', 'put', 'patch', 'delete'].includes(method)
}

export async function authenticateAdmin(username, password) {
  await api.post('/admin-auth/login', { username, password })
  adminSessionGeneration += 1
}

export async function checkAdminSession() { await api.get('/admin-auth/me') }
export async function logoutAdmin() { await api.post('/admin-auth/logout') }

api.interceptors.request.use(async (config) => {
  if (requiresAdmin(config)) config.adminSessionGeneration = adminSessionGeneration
  const method = (config.method || 'get').toLowerCase()
  if (['post', 'put', 'patch', 'delete'].includes(method) && !String(config.url || '').includes('/csrf') && typeof document !== 'undefined' && !document.cookie.includes('XSRF-TOKEN=')) {
    await api.get('/csrf')
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.adminSessionGeneration === adminSessionGeneration) {
      adminSessionGeneration += 1
      adminExpiryListeners.forEach(listener => listener())
    }
    return Promise.reject(Object.assign(error, { userMessage: getApiErrorMessage(error) }))
  },
)

export function mediaUrl(path) { return api.defaults.baseURL + path }

export function imageForm(part, data, files, field) {
  const form = new FormData()
  form.append(part, new Blob([JSON.stringify(data)], { type: 'application/json' }))
  for (const file of files) form.append(field, file)
  return form
}

export default api
