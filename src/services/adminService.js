import api from './api.js'

export async function getAdminOverview() { return (await api.get('/admin/overview')).data }
export async function getAdminCustomers(deactivated) {
  return (await api.get('/admin/customers', { params: { deactivated } })).data
}
export async function setCustomerDeactivated(id, deactivated) {
  await api.patch('/customers/' + id + '/account-status', { deactivated })
}
