import api, { imageForm } from './api.js'

const STORAGE_KEY = 'fixkart_demo_repair_bookings'
export function readDemoBookings() { try { const rows = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(rows) ? rows : [] } catch { return [] } }
export function saveDemoRepairBooking(booking) {
  const reference = `DEMO-REP-${(globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`).replaceAll('-', '').slice(0, 8).toUpperCase()}`
  const record = { ...booking, reference, createdAt: new Date().toISOString(), status: 'Request Submitted (Demo)' }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...readDemoBookings()])) }
  catch { throw new Error('This browser could not save the demo request. Check available local storage and try again.') }
  return record
}
export const getDemoRepairBooking = (reference) => readDemoBookings().find((booking) => booking.reference === reference)

export async function createRepairBooking(data, photos = []) { return (await api.post('/repair-bookings', imageForm('booking', data, photos, 'photos'), { headers: { 'Content-Type': undefined } })).data }
export async function getAllRepairBookings() { return (await api.get('/repairs')).data }
export async function getRepairBookingById(id) { return (await api.get(`/repairs/${encodeURIComponent(id)}`)).data }
export async function updateRepairBooking(id, data) { return (await api.put(`/repairs/${encodeURIComponent(id)}`, data)).data }
export async function deleteRepairBooking(id) { await api.delete(`/repairs/${encodeURIComponent(id)}`) }

export async function getMyRepairs() { return (await api.get('/repair-bookings/my')).data }

export async function updateRepairStatus(id, status, expectedStatus) { return (await api.patch('/repairs/' + encodeURIComponent(id) + '/status', { status, expectedStatus })).data }

export async function getMyRepair(id) {
  return (await api.get('/repair-bookings/my/' + encodeURIComponent(id))).data
}
