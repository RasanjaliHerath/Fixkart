import api from './api.js'

export async function getAdminOverview() { return (await api.get('/admin/overview')).data }
export async function getAdminCustomers() { return (await api.get('/admin/customers')).data }
