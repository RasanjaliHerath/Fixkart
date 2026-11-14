import api from './api.js'

export const listOffers = async (admin = false) => (await api.get(admin ? '/admin/promotions' : '/promotions')).data
export const saveOffer = async (offer) => (await (offer.id ? api.put('/admin/promotions/' + offer.id, offer) : api.post('/admin/promotions', offer))).data
export const deleteOffer = id => api.delete('/admin/promotions/' + id)
export const quoteOffer = async (productId, quantity) => (await api.get('/promotions/quote', { params: { productId, quantity } })).data
