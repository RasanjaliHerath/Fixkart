import fallbackImage from '../assets/images/display.svg'
import api, { imageForm, mediaUrl } from './api.js'

export function fromApi(product) {
  const id = String(product.id)
  const category = product.category || 'uncategorized'
  return {
    ...product,
    id,
    description: product.description || '',
    slug: product.slug || product.name?.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || id,
    price: Number(product.price) || 0,
    stock: Number(product.stock) || 0,
    category,
    image: product.imageUrl?.startsWith('/products/media/') ? mediaUrl(product.imageUrl) : product.imageUrl || fallbackImage,
    originalPrice: null,
    featured: false,
    bestSeller: false,
  }
}

function toApi(product) {
  return {
    name: product.name?.trim(),
    description: product.description?.trim() || '',
    price: Number(product.price),
    stock: Number(product.stock),
    category: product.category,
    brand: product.brand?.trim(),
    imageUrl: product.imageUrl || product.image || null,
  }
}

const mapList = (response) => response.data.map(fromApi)
export async function getAllProducts() { return mapList(await api.get('/products')) }
export async function getProductById(id) { return fromApi((await api.get(`/products/${encodeURIComponent(id)}`)).data) }
export async function searchProducts(name) { return mapList(await api.get('/products/search', { params: { name } })) }
export async function getProductsByCategory(category) { return mapList(await api.get(`/products/category/${encodeURIComponent(category)}`)) }
export async function createProduct(product) { return fromApi((await api.post('/products', imageForm('product', toApi(product), product.imageFile ? [product.imageFile] : [], 'image'), { headers: { 'Content-Type': undefined } })).data) }
export async function updateProduct(id, product) { return fromApi((await api.put(`/products/${encodeURIComponent(id)}`, imageForm('product', toApi(product), product.imageFile ? [product.imageFile] : [], 'image'), { params: { expectedStock: product.expectedStock }, headers: { 'Content-Type': undefined } })).data) }
export async function deleteProduct(id) { await api.delete(`/products/${encodeURIComponent(id)}`) }

export async function adjustProductStock(id, delta) {
  return fromApi((await api.patch('/products/' + encodeURIComponent(id) + '/stock', { delta })).data)
}
