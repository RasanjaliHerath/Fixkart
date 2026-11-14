import api from './api.js'

export async function createCustomer(customer) { return (await api.post('/customers', customer)).data }
export async function getAllCustomers() { return (await api.get('/customers')).data }
export async function getCustomerById(id) { return (await api.get(`/customers/${encodeURIComponent(id)}`)).data }
export async function updateCustomer(id, customer) { return (await api.put(`/customers/${encodeURIComponent(id)}`, customer)).data }
export async function deleteCustomer(id) { await api.delete(`/customers/${encodeURIComponent(id)}`) }
