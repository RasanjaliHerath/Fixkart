import api from './api.js'

const KEY='fixkart_demo_addresses'
export function readDemoAddresses(){try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(value)?value:[]}catch{return[]}}
export function saveDemoAddresses(addresses){try{localStorage.setItem(KEY,JSON.stringify(addresses))}catch{throw new Error('Could not save addresses in this browser. Check available storage and try again.')};return addresses}
export const ADDRESS_STORAGE_KEY=KEY

export async function getAddresses() { return (await api.get('/customer-addresses')).data }
export async function saveAddress(address) {
  const { id, label, recipient, phone, address1, address2, city, district, postalCode } = address
  const data = { label, recipient, phone, address1, address2, city, district, postalCode }
  return (await (id ? api.put('/customer-addresses/' + id, data) : api.post('/customer-addresses', data))).data
}
export const deleteAddress = id => api.delete('/customer-addresses/' + id)
export const setDefaultAddress = id => api.patch('/customer-addresses/' + id + '/default')
