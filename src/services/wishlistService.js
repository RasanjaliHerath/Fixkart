import api from './api.js'
import { fromApi } from './productService.js'

export async function getWishlist() {
  return (await api.get('/wishlist')).data.map(fromApi)
}
export async function addWishlistProduct(id) {
  return fromApi((await api.post('/wishlist', { productId: id })).data)
}
export async function removeWishlistProduct(id) {
  await api.delete('/wishlist/' + encodeURIComponent(id))
}
