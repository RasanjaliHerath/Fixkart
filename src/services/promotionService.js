import api, { imageForm, mediaUrl } from './api.js'

export const listOffers = async (admin = false) => (await api.get(admin ? '/admin/promotions' : '/promotions')).data
export const offerImageUrl = reference => reference?.startsWith('/promotions/media/') ? mediaUrl(reference) : reference
export async function saveOffer(offer, { image, removeImage } = {}) {
  const data = image || removeImage ? imageForm('offer', offer, image ? [image] : [], 'image') : offer
  if (removeImage) data.append('removeImage', 'true')
  const config = data instanceof FormData ? { headers: { 'Content-Type': undefined } } : undefined
  return (await (offer.id ? api.put('/admin/promotions/' + offer.id, data, config) : api.post('/admin/promotions', data, config))).data
}
export const deleteOffer = id => api.delete('/admin/promotions/' + id)
export const quoteOffer = async (productId, quantity) => (await api.get('/promotions/quote', { params: { productId, quantity } })).data
