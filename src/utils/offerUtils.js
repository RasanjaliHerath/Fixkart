export function getOfferStatus(offer, now = Date.now()) {
  if (!offer.active) return 'expired'
  const start = Date.parse(offer.startDate)
  const end = Date.parse(offer.endDate)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'expired'
  if (now < start) return 'upcoming'
  if (now > end) return 'expired'
  return 'active'
}
export function applyDiscount(price, offer) {
  const amount = Number(price)
  const value = Number(offer?.discountValue)
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(value) || value < 0) return Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0))
  const discounted = offer.discountType === 'Percentage' ? amount * (1 - Math.min(value, 100) / 100) : offer.discountType === 'Fixed Amount' ? amount - value : amount
  return Math.max(0, Math.round(discounted))
}
export const getSavings = (price, offer) => Math.max(0, Math.round(Number(price) || 0) - applyDiscount(price, offer))
export const getOfferProductIds = (offer) => Array.isArray(offer?.productIds) ? offer.productIds : []
export const isOfferValidNow = (offer, now) => getOfferStatus(offer, now) === 'active'
